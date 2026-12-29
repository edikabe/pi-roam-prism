import { extractPalette, posterize } from "./colors.ts";
import { imageHeader } from "./image-header.ts";

class LimitExceeded extends Error {}

// Never forward a native read, decode or canvas error, message or cause to Pi.
function imageFailure(error: unknown) {
	return new Error(error instanceof LimitExceeded ? "size" : "invalid");
}

function checkDimensions(width: number, height: number) {
	if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) throw new Error("invalid");
	if (Math.max(width, height) > 14_000 || width * height > 36_000_000) throw new LimitExceeded();
}

function surface(width: number, height: number, willReadFrequently = false) {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext("2d", { colorSpace: "srgb", willReadFrequently });
	if (!context) throw new Error("invalid");
	return context;
}

export async function importPhoto(file: File): Promise<HTMLCanvasElement> {
	try {
		if (file.size > 15_000_000) throw new LimitExceeded();
		if (!file.size) throw new Error("invalid");
		const bytes = await file.arrayBuffer();
		if (bytes.byteLength !== file.size) throw new Error("invalid");
		const { type, width, height } = imageHeader(bytes);
		checkDimensions(width, height);
		// Decode exactly the bytes checked above, with no user-provided name or MIME hint.
		const bitmap = await createImageBitmap(new Blob([bytes], { type }), { imageOrientation: "from-image" });
		try {
			const { width: w, height: h } = bitmap;
			checkDimensions(w, h);
			// EXIF orientation may exchange the two axes.
			if (!(w === width && h === height) && !(w === height && h === width)) throw new Error("invalid");
			const scale = Math.min(1, 2200 / Math.max(w, h));
			const fit = (side: number) => Math.max(1, Math.round(side * scale));
			const target = surface(fit(w), fit(h));
			target.imageSmoothingQuality = "high";
			target.drawImage(bitmap, 0, 0, target.canvas.width, target.canvas.height);
			return target.canvas;
		} finally {
			bitmap.close();
		}
	} catch (error) {
		throw imageFailure(error);
	}
}

function cover(photo: CanvasRenderingContext2D, source: HTMLCanvasElement, offset: number) {
	const { width, height } = photo.canvas;
	const scale = Math.min(source.width / width, source.height / height);
	const w = width * scale,
		h = height * scale;
	const position = Number.isFinite(offset) ? Math.min(100, Math.max(0, offset)) / 100 : 0.5;
	photo.fillStyle = "#efece6";
	photo.fillRect(0, 0, width, height);
	photo.drawImage(source, (source.width - w) * position, (source.height - h) * position, w, h, 0, 0, width, height);
}

function encode(canvas: HTMLCanvasElement, type: "image/jpeg" | "image/png") {
	const url = canvas.toDataURL(type, 0.9);
	const prefix = `data:${type};base64,`;
	if (!url.startsWith(prefix) || url.length === prefix.length) throw new Error("invalid");
	return url;
}

export function renderPhoto(
	source: HTMLCanvasElement,
	offset: number,
): {
	photo: string;
	print: string;
	colors: string[];
	accent: number;
} {
	const scratch: HTMLCanvasElement[] = [];
	function stage(width: number, height: number, read = false) {
		const context = surface(width, height, read);
		scratch.push(context.canvas);
		return context;
	}
	try {
		checkDimensions(source.width, source.height);
		const photo = stage(1440, 810);
		cover(photo, source, offset);
		const sample = stage(80, 45, true);
		sample.drawImage(photo.canvas, 0, 0, 80, 45);
		const { colors, accent } = extractPalette(sample.getImageData(0, 0, 80, 45).data);

		// Smooth small details before mapping to flat colors. Bleed past the
		// edges of the print to keep the blur from fading into transparency.
		const reduced = stage(384, 216);
		reduced.drawImage(photo.canvas, 0, 0, 384, 216);
		const print = stage(768, 432, true);
		print.filter = "blur(3px)";
		print.drawImage(reduced.canvas, -6, -6, 780, 444);
		const pixels = print.getImageData(0, 0, 768, 432);
		posterize(pixels.data, colors);
		print.putImageData(pixels, 0, 0);
		return { photo: encode(photo.canvas, "image/jpeg"), print: encode(print.canvas, "image/png"), colors, accent };
	} catch (error) {
		throw imageFailure(error);
	} finally {
		// Release intermediate backing stores between slider updates. The caller owns source.
		for (const canvas of scratch) canvas.width = 0;
	}
}
