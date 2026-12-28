// Pixels from an sRGB canvas, not browser-dependent strings (OKLCH, color-mix, etc.).
export type Pixel = [number, number, number, number];
function luminance([r, g, b]: Pixel) {
	function linear(byte: number) {
		const c = byte / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	}
	return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}
export function contrast(a: Pixel, b: Pixel) {
	// A transparent surface can't guarantee any contrast against a landscape.
	if (a[3] !== 255 || b[3] !== 255) return 0;
	const x = luminance(a),
		y = luminance(b);
	return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
