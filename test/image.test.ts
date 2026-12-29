import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import { importPhoto, renderPhoto } from "../src/workshop/image.ts";

// Header fixtures only. The native decoder is a separate, fallible boundary.
function png(width: number, height: number) {
	const bytes = new Uint8Array(33);
	bytes.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
	const view = new DataView(bytes.buffer);
	view.setUint32(16, width);
	view.setUint32(20, height);
	return bytes;
}
function jpeg(width: number, height: number, marker = 0xc2) {
	const app = [0xff, 0xe1, 0, 6, 0xff, 0xc0, 0, 0]; // A false SOF inside metadata.
	const frame = [0xff, 0xff, marker, 0, 11, 8, height >> 8, height, width >> 8, width, 1, 1, 0x11, 0];
	return Uint8Array.of(0xff, 0xd8, ...app, ...frame);
}
function webp(kind: string, ...chunk: number[]) {
	const bytes = new Uint8Array(20 + chunk.length + (chunk.length % 2));
	const ascii = new TextEncoder();
	bytes.set(ascii.encode("RIFF"));
	bytes[4] = bytes.length - 8;
	bytes.set(ascii.encode(`WEBP${kind}`), 8);
	bytes[16] = chunk.length;
	bytes.set(chunk, 20);
	return bytes;
}
const lossy = webp("VP8 ", 0x10, 0, 0, 0x9d, 1, 0x2a, 44, 1, 30, 0);
const lossless = webp("VP8L", 0x2f, 8, 0, 4, 0);
const extended = webp("VP8X", 0x10, 0, 0, 0, 88, 2, 0, 43, 1, 0);
const file = (bytes: BlobPart) => new File([bytes], "private.gif", { type: "image/gif" });

function stub(t: TestContext, key: string, value: unknown) {
	const previous = Object.getOwnPropertyDescriptor(globalThis, key);
	Object.defineProperty(globalThis, key, { value, configurable: true });
	t.after(() => {
		if (previous) Object.defineProperty(globalThis, key, previous);
		else Reflect.deleteProperty(globalThis, key);
	});
}

class Surface {
	width = 0;
	height = 0;
	canvas = this;
	filter = "";
	fillStyle = "";
	fill: number[] = [];
	draw: unknown[] = [];
	read: number[] = [];
	printed: number[] = [];
	encoded: number[] = [];
	getContext() {
		return this;
	}
	fillRect(...args: number[]) {
		this.fill = args;
	}
	drawImage(...args: unknown[]) {
		this.draw = args;
	}
	getImageData(...args: number[]) {
		this.read = args;
		return { data: Uint8ClampedArray.of(this.width === 80 ? 160 : 158, 60, 30, 255) };
	}
	putImageData(image: ImageData) {
		this.printed = Array.from(image.data);
	}
	toDataURL(type: string) {
		this.encoded = [this.width, this.height];
		return `data:${type};base64,AA==`;
	}
}
function surfaces(t: TestContext) {
	const all: Surface[] = [];
	stub(t, "document", {
		createElement() {
			const canvas = new Surface();
			all.push(canvas);
			return canvas;
		},
	});
	return all;
}

test("Sniff bytes, not file hints; respect EXIF axes, fit within 2200 px and close before resolving", async (t) => {
	const all = surfaces(t);
	let closed = 0;
	let decoded: [Blob, ImageBitmapOptions] | undefined;
	let bitmap = {
		width: 0,
		height: 0,
		close() {
			closed++;
		},
	};
	stub(t, "createImageBitmap", async (blob: Blob, options: ImageBitmapOptions) => {
		decoded = [blob, options];
		return bitmap;
	});
	for (const [bytes, type, width, height, w, h] of [
		[jpeg(4000, 3000), "jpeg", 3000, 4000, 1650, 2200],
		[jpeg(1, 14000, 0xc0), "jpeg", 1, 14000, 1, 2200],
		[png(6000, 6000), "png", 6000, 6000, 2200, 2200],
		[lossy, "webp", 300, 30, 300, 30],
		[lossless, "webp", 9, 17, 9, 17],
		[extended, "webp", 601, 300, 601, 300],
	] as const) {
		bitmap = { ...bitmap, width, height };
		const source = await importPhoto(file(bytes));
		assert.ok(decoded);
		assert.equal(decoded[0].type, `image/${type}`);
		assert.equal("name" in decoded[0], false);
		assert.equal(decoded[1].imageOrientation, "from-image");
		assert.deepEqual([source.width, source.height], [w, h]);
		assert.deepEqual(all.at(-1)?.draw, [bitmap, 0, 0, w, h]);
		assert.equal(closed, all.length);
	}
});

test("Reject excessive bytes or declared dimensions before calling the decoder", async (t) => {
	let calls = 0;
	stub(t, "createImageBitmap", () => {
		calls++;
	});
	class HugeFile extends File {
		get size() {
			return 15_000_001;
		}
		async arrayBuffer(): Promise<ArrayBuffer> {
			throw new Error("must not read");
		}
	}
	await assert.rejects(importPhoto(new HugeFile([], "private")), { message: "size" });
	const atLimit = Object.defineProperty(file(png(1, 1)), "size", { value: 15_000_000 });
	// The limit is inclusive, but a short read is still invalid.
	await assert.rejects(importPhoto(atLimit), { message: "invalid" });
	for (const data of [png(14001, 1), png(1, 0xffffffff), jpeg(6001, 6000), webp("VP8X", 0, 0, 0, 0, 0, 0, 0, 0, 0, 1)])
		await assert.rejects(importPhoto(file(data)), { message: "size" });
	assert.equal(calls, 0);
});

test("Reject malformed signatures, segment/chunk lengths, zero dimensions and truncated headers before decoding", async (t) => {
	let calls = 0;
	stub(t, "createImageBitmap", () => {
		calls++;
	});
	const invalid = (bytes: BlobPart) => assert.rejects(importPhoto(file(bytes)), { message: "invalid" });
	for (const bytes of [jpeg(2, 3), png(3, 5), lossy, lossless, extended]) {
		for (let i = 0; i < bytes.length; i++) await invalid(bytes.slice(0, i));
	}
	for (const bytes of [
		"GIF89a",
		"<svg></svg>",
		png(0, 1),
		png(1, 1).fill(0, 12, 16),
		jpeg(1, 0),
		jpeg(2, 3, 0xda),
		jpeg(1, 2).fill(0, 4, 6),
		jpeg(1, 2).fill(3, 20, 21),
		lossy.slice().fill(0, 23, 26),
		lossless.slice().fill(0, 20),
		lossless.slice().fill(255, 24, 25),
		extended.slice().fill(0, 16, 20),
		extended.slice().fill(0xff, 16, 20),
		webp("EXIF", 0, 1),
	])
		await invalid(bytes);
	assert.equal(calls, 0);
});

test("Sanitize native failures, recheck decoded dimensions and close even if drawing fails", async (t) => {
	const input = file(png(12, 24));
	const fail = () => {
		throw new Error(`${input.name}: private metadata`);
	};
	const invalid = (error: unknown) => error instanceof Error && error.message === "invalid" && !error.cause;
	await assert.rejects(importPhoto(Object.assign(file("test"), { arrayBuffer: fail })), invalid);
	let closed = 0;
	let bitmap: ImageBitmap | undefined;
	stub(t, "createImageBitmap", async () => bitmap ?? fail());
	stub(t, "document", { createElement: () => ({ getContext: () => ({ canvas: {}, drawImage: fail }) }) });
	await assert.rejects(importPhoto(input), invalid);
	for (const [width, message] of [
		[0, "invalid"],
		[13, "invalid"],
		[14001, "size"],
		[12, "invalid"],
	] as const) {
		bitmap = {
			width,
			height: 24,
			close() {
				closed++;
			},
		};
		await assert.rejects(importPhoto(input), { message });
	}
	assert.equal(closed, 4);
});

test("One centered, opaque crop drives palette, JPEG and blurred flat-color PNG; release only scratch canvases", (t) => {
	const all = surfaces(t);
	const source = document.createElement("canvas");
	source.width = 1600;
	source.height = 1800;
	const result = renderPhoto(source, 50);
	const [, photo, sample, reduced, print] = all;
	assert.equal(photo.fillStyle, "#efece6");
	assert.deepEqual(photo.fill, [0, 0, 1440, 810]);
	assert.deepEqual(photo.draw, [source, 0, 450, 1600, 900, 0, 0, 1440, 810]);
	assert.deepEqual(sample.draw, [photo, 0, 0, 80, 45]);
	assert.deepEqual(sample.read, [0, 0, 80, 45]);
	assert.equal(result.colors.length, 5);
	assert.ok(result.colors.includes("#a03c1e"));
	assert.ok(result.colors[result.accent]);
	assert.deepEqual(reduced.draw, [photo, 0, 0, 384, 216]);
	assert.equal(print.filter, "blur(3px)");
	assert.deepEqual(print.draw, [reduced, -6, -6, 780, 444]);
	assert.deepEqual(print.read, [0, 0, 768, 432]);
	assert.deepEqual(print.printed, [160, 60, 30, 255]);
	assert.deepEqual(photo.encoded, [1440, 810]);
	assert.deepEqual(print.encoded, [768, 432]);
	assert.equal(result.photo, "data:image/jpeg;base64,AA==");
	assert.equal(result.print, "data:image/png;base64,AA==");
	assert.deepEqual(
		all.map((c) => c.width),
		[1600, 0, 0, 0, 0],
	);
});

test("Cover moves only along the overflowing axis; clamp offsets and center bad values", (t) => {
	const all = surfaces(t);
	const source = document.createElement("canvas");
	for (const [width, height, offset, x, y] of [
		[2000, 810, -1, 0, 0],
		[2000, 810, 100, 560, 0],
		[2000, 810, NaN, 280, 0],
		[1440, 1200, 0, 0, 0],
		[1440, 1200, 101, 0, 390],
		[1440, 810, 100, 0, 0],
	]) {
		source.width = width;
		source.height = height;
		const i = all.length;
		renderPhoto(source, offset);
		assert.deepEqual(all[i].draw, [source, x, y, 1440, 810, 0, 0, 1440, 810]);
	}
});

test("Reject disposed or excessive sources and a missing drawing context", (t) => {
	const all = surfaces(t);
	const source = document.createElement("canvas");
	const render = () => renderPhoto(source, 50);
	assert.throws(render, { message: "invalid" });
	source.width = source.height = 6001;
	assert.throws(render, { message: "size" });
	assert.equal(all.length, 1);
	source.width = source.height = 1;
	t.mock.method(Surface.prototype, "getContext", () => null);
	assert.throws(render, { message: "invalid" });
});

test("A failed export cannot yield a CSS URL or leak a native error", (t) => {
	const all = surfaces(t);
	const source = document.createElement("canvas");
	source.width = source.height = 1;
	let output = "data:,";
	t.mock.method(Surface.prototype, "toDataURL", () => {
		if (!output) throw new Error("private metadata");
		return output;
	});
	for (output of ["data:,", "data:image/jpeg;base64,", ""]) {
		assert.throws(() => renderPhoto(source, 50), { message: "invalid" });
		assert.ok(all.slice(1).every((canvas) => canvas.width === 0));
	}
});
