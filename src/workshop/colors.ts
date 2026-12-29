import { checkedPalette } from "./color-palette.ts";

type RGB = [number, number, number];
const black: RGB = [0, 0, 0];
const white: RGB = [255, 255, 255];

function rgb(color: string): RGB {
	const n = Number.parseInt(color.slice(1), 16);
	return [n >> 16, (n >> 8) & 255, n & 255];
}

function hex(color: RGB): string {
	return `#${color.map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

function mix(a: RGB, b: RGB, amount: number): RGB {
	const channel = (i: number) => Math.round(a[i] * (1 - amount) + b[i] * amount);
	return [channel(0), channel(1), channel(2)];
}

function linear(byte: number): number {
	const c = byte / 255;
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance([r, g, b]: RGB): number {
	return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

// Use the same green-weighted distance when learning the palette and printing the poster.
function distance(a: RGB, b: RGB): number {
	return 2 * (a[0] - b[0]) ** 2 + 3 * (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
}

function nearest(pixel: RGB, colors: RGB[]): number {
	let best = 0;
	let min = Infinity;
	for (let i = 0; i < colors.length; i++) {
		const d = distance(pixel, colors[i]);
		if (d < min) {
			min = d;
			best = i;
		}
	}
	return best;
}

function clusters(samples: RGB[], average: RGB): RGB[] {
	// Seed from the mean and the farthest uncovered samples, not random pixels.
	let centers = [average];
	while (centers.length < 5) {
		let farthest = 0;
		let next = average;
		for (const pixel of samples) {
			const d = distance(pixel, centers[nearest(pixel, centers)]);
			if (d > farthest) {
				farthest = d;
				next = pixel;
			}
		}
		if (farthest < 130) break;
		centers.push(next);
	}
	for (let pass = 0; pass < 9; pass++) {
		const sums = centers.map(() => [0, 0, 0, 0]);
		for (const pixel of samples) {
			const sum = sums[nearest(pixel, centers)];
			sum[0] += pixel[0];
			sum[1] += pixel[1];
			sum[2] += pixel[2];
			sum[3]++;
		}
		centers = sums
			.filter((sum) => sum[3])
			.map(([r, g, b, count]) => [Math.round(r / count), Math.round(g / count), Math.round(b / count)]);
	}
	return centers;
}

function accentScore(color: RGB): number {
	return (Math.max(...color) - Math.min(...color)) * 0.9 - 100 * Math.abs(luminance(color) - 0.39);
}

export function extractPalette(pixels: Uint8ClampedArray): { colors: string[]; accent: number } {
	// The workshop samples an opaque thumbnail. Never infer colors from hidden RGB bytes.
	const samples: RGB[] = [];
	const sum: RGB = [0, 0, 0];
	for (let i = 0; i + 3 < pixels.length; i += 4) {
		if (pixels[i + 3] !== 255) continue;
		samples.push([pixels[i], pixels[i + 1], pixels[i + 2]]);
		sum[0] += pixels[i];
		sum[1] += pixels[i + 1];
		sum[2] += pixels[i + 2];
	}
	const n = samples.length;
	const mean: RGB = n ? [sum[0] / n, sum[1] / n, sum[2] / n] : [128, 128, 128];
	const colors = clusters(samples, mean);
	const mid: RGB = [Math.round(mean[0]), Math.round(mean[1]), Math.round(mean[2])];
	if (colors.length < 5) {
		// A two-tone illustration should not turn into five shades of the mean.
		// Preserve the actual inks, then fill missing tones. The neutral ramp
		// also keeps very dark or very light pictures from repeating swatches.
		const tones = [mid, mix(mean, black, 0.8), mix(mean, white, 0.83), mix(mean, black, 0.43), mix(mean, white, 0.4)];
		for (const tone of [...tones, ...[32, 96, 128, 160, 224].map((n): RGB => [n, n, n])]) {
			if (colors.length === 5) break;
			if (!colors.some((color) => distance(color, tone) === 0)) colors.push(tone);
		}
	}
	colors.sort((a, b) => luminance(a) - luminance(b));
	const accent = colors.reduce((best, color, i) => (accentScore(color) > accentScore(colors[best]) ? i : best), 0);
	return { colors: colors.map(hex), accent };
}

export function posterize(pixels: Uint8ClampedArray, colors: readonly string[]): void {
	const palette = checkedPalette(colors, 0).map(rgb);
	const pixel: RGB = [0, 0, 0];
	for (let i = 0; i + 3 < pixels.length; i += 4) {
		pixel[0] = pixels[i];
		pixel[1] = pixels[i + 1];
		pixel[2] = pixels[i + 2];
		const color = palette[nearest(pixel, palette)];
		pixels[i] = color[0];
		pixels[i + 1] = color[1];
		pixels[i + 2] = color[2];
	}
}

// Measure the actual rounded sRGB bytes, stopping at the first readable shade of the accent.
function ink(seed: RGB, base: RGB, foreground: RGB): RGB {
	const background = luminance(base);
	for (let step = 0; step < 16; step++) {
		const candidate = mix(seed, foreground, step / 16);
		const text = luminance(candidate);
		if ((Math.max(background, text) + 0.05) / (Math.min(background, text) + 0.05) >= 6.5) return candidate;
	}
	return foreground;
}

function pair(light: RGB, dark: RGB): string {
	return `light-dark(${hex(light)}, ${hex(dark)})`;
}

export function themeColors(colors: readonly string[], accent: number) {
	const palette = checkedPalette(colors, accent);
	const swatch = palette[accent];
	const seed = rgb(swatch);
	const light = mix(seed, white, 0.91);
	const dark = mix(seed, black, 0.85);
	return {
		base: pair(light, dark),
		panel: pair(mix(seed, white, 0.8), mix(seed, black, 0.7)),
		ink: pair(ink(seed, light, black), ink(seed, dark, white)),
		glow: palette[accent === 2 ? 1 : 2],
		gleam: palette[accent === 4 ? 3 : 4],
		swatch,
	};
}
