// Preflight the encoded dimensions, not the extension, MIME hint or EXIF
// thumbnail. Truncated reads throw; importPhoto treats them as invalid input.
function jpeg(view: DataView) {
	let offset = 2;
	while (view.getUint8(offset++) === 0xff) {
		while (view.getUint8(offset) === 0xff) offset++;
		const marker = view.getUint8(offset++);
		// No frame before restart, end-of-image or start-of-scan.
		if (marker < 0xc0 || (marker >= 0xd0 && marker <= 0xda)) break;
		const length = view.getUint16(offset);
		if (length < 2 || offset + length > view.byteLength) break;
		// SOF markers, excluding the Huffman, extension and arithmetic tables.
		if (marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
			if (length < 11 || length !== 8 + 3 * view.getUint8(offset + 7)) break;
			return { type: "image/jpeg", width: view.getUint16(offset + 5), height: view.getUint16(offset + 3) };
		}
		offset += length;
	}
	throw new Error("invalid");
}

function tag(view: DataView, offset: number) {
	return String.fromCharCode(...new Uint8Array(view.buffer, offset, 4));
}

function webp(view: DataView) {
	// RIFF chunks are little-endian and padded to an even byte length.
	const length = view.getUint32(16, true);
	if (view.getUint32(4, true) !== view.byteLength - 8 || 20 + length + (length % 2) > view.byteLength)
		throw new Error("invalid");
	const type = "image/webp";
	switch (tag(view, 12)) {
		case "VP8 ": {
			// A lossy key frame starts with the 9d 01 2a sync code after its frame tag.
			if (length < 10 || view.getUint8(20) & 1 || (view.getUint32(22) & 0xffffff) !== 0x9d012a) break;
			return { type, width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
		}
		case "VP8L": {
			if (length < 5 || view.getUint8(20) !== 0x2f) break;
			const bits = view.getUint32(21, true);
			if (bits >>> 29) break;
			return { type, width: 1 + (bits & 0x3fff), height: 1 + ((bits >>> 14) & 0x3fff) };
		}
		case "VP8X": {
			// Extended files declare the overall canvas before metadata or frame chunks.
			if (length !== 10) break;
			const side = (at: number) => 1 + view.getUint16(at, true) + (view.getUint8(at + 2) << 16);
			return { type, width: side(24), height: side(27) };
		}
	}
	throw new Error("invalid");
}

export function imageHeader(bytes: ArrayBuffer) {
	const view = new DataView(bytes);
	if (view.getUint16(0) === 0xffd8) return jpeg(view);
	if (tag(view, 0) === "RIFF" && tag(view, 8) === "WEBP") return webp(view);
	if (
		view.byteLength >= 33 &&
		tag(view, 0) === "\x89PNG" &&
		view.getUint32(4) === 0x0d0a1a0a &&
		view.getUint32(8) === 13 &&
		tag(view, 12) === "IHDR"
	)
		return { type: "image/png", width: view.getUint32(16), height: view.getUint32(20) };
	throw new Error("invalid");
}
