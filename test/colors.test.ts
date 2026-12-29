import assert from "node:assert/strict";
import { test } from "node:test";
import { extractPalette, posterize, themeColors } from "../src/workshop/colors.ts";
import { contrast, type Pixel } from "./contrast.ts";

const monochrome = ["#1a1a1a", "#494949", "#808080", "#b3b3b3", "#e9e9e9"];
const primary = ["#000000", "#0000ff", "#ff0000", "#00ff00", "#ffffff"];

function pixel(color: string): Pixel {
	return [
		Number.parseInt(color.slice(1, 3), 16),
		Number.parseInt(color.slice(3, 5), 16),
		Number.parseInt(color.slice(5), 16),
		255,
	];
}

function pair(css: string): Pixel[] {
	const match = /^light-dark\((#[0-9a-f]{6}), (#[0-9a-f]{6})\)$/.exec(css);
	assert.ok(match);
	return [pixel(match[1]), pixel(match[2])];
}

test("A gradient yields the same five luminance-ordered inks and accent without changing the thumbnail", () => {
	const samples = new Uint8ClampedArray(80 * 45 * 4);
	for (let y = 0; y < 45; y++) {
		for (let x = 0; x < 80; x++) samples.set([3 * x, 5 * y, x + y, 255], 4 * (80 * y + x));
	}
	const original = samples.slice();
	const result = { colors: ["#342f1b", "#b92e47", "#776e3e", "#34ae34", "#b9ad60"], accent: 3 };
	assert.deepEqual(extractPalette(samples), result);
	assert.deepEqual(extractPalette(samples), result);
	assert.deepEqual(samples, original);
});

test("Four clusters keep their colors and gain a fifth tone even if the mean cluster empties", () => {
	const samples = new Uint8ClampedArray(primary.slice(0, 4).flatMap(pixel));
	assert.deepEqual(extractPalette(samples), {
		colors: ["#000000", "#404040", "#0000ff", "#ff0000", "#00ff00"],
		accent: 3,
	});
});

test("Two- and three-tone prints keep their original colors, including black and white", () => {
	for (const colors of [
		["#ff0000", "#0000ff"],
		["#000000", "#808080", "#ffffff"],
		["#010203", "#febae0", "#00ff00"],
	]) {
		const pixels = new Uint8ClampedArray(colors.flatMap(pixel));
		const palette = extractPalette(pixels).colors;
		assert.equal(new Set(palette).size, 5);
		for (const color of colors) assert.ok(palette.includes(color));
		const print = pixels.slice();
		posterize(print, palette);
		assert.deepEqual(print, pixels);
	}
});

test("Uniform tones get a tonal ramp; empty, incomplete and hidden samples reveal no hidden RGB", () => {
	for (const bytes of [[], [128, 128, 128, 255], [255, 0, 0, 0, 255, 255, 0, 254, 1, 2]]) {
		assert.deepEqual(extractPalette(new Uint8ClampedArray(bytes)), { colors: monochrome, accent: 3 });
	}
	const visible = new Uint8ClampedArray([120, 12, 10, 255, 55, 22, 111, 0]);
	assert.deepEqual(extractPalette(visible), {
		colors: ["#180202", "#440706", "#780c0a", "#ae6d6c", "#e8d6d5"],
		accent: 2,
	});
	for (const color of ["#000000", "#ffffff"]) {
		const { colors, accent } = extractPalette(new Uint8ClampedArray(pixel(color)));
		assert.equal(colors.length, 5);
		assert.equal(new Set(colors).size, 5);
		assert.ok(colors.includes(color));
		assert.ok(colors.every((value) => /^#[0-9a-f]{6}$/.test(value)));
		assert.ok(Number.isInteger(accent) && accent >= 0 && accent < 5);
	}
});

test("Posterization weights green above blue, picks the first tie and preserves alpha and incomplete bytes", () => {
	const palette = ["#00001e", "#001400", "#ff0000", "#ffffff", "#000064"];
	const pixels = new Uint8ClampedArray([0, 0, 0, 80, 0, 0, 65, 0, 230, 15, 5, 255, 1, 2]);
	posterize(pixels, palette);
	assert.deepEqual([...pixels], [0, 0, 30, 80, 0, 0, 30, 0, 255, 0, 0, 255, 1, 2]);
	const printed = pixels.slice();
	posterize(pixels, palette);
	assert.deepEqual(pixels, printed);
});

test("The selected accent drives the theme without replacing the other decorations", () => {
	assert.deepEqual(themeColors(primary, 2), {
		base: "light-dark(#ffe8e8, #260000)",
		panel: "light-dark(#ffcccc, #4d0000)",
		ink: "light-dark(#9f0000, #ff6060)",
		glow: "#0000ff",
		gleam: "#ffffff",
		swatch: "#ff0000",
	});
	for (const [index, color] of primary.entries()) {
		const { glow, gleam, swatch } = themeColors(primary, index);
		assert.equal(swatch, color);
		assert.ok(primary.includes(glow) && primary.includes(gleam));
		assert.equal(new Set([glow, gleam, swatch]).size, 3);
	}
});

test("Ink reaches 6.5:1 on both bases and 4.5:1 on both panels, including extreme and saturated accents", () => {
	const levels = ["00", "0a", "20", "40", "60", "80", "a0", "c0", "e0", "ff"];
	for (const red of levels) {
		for (const green of levels) {
			for (const blue of levels) {
				const accent = `#${red}${green}${blue}`;
				const css = themeColors([...primary.slice(0, 4), accent], 4);
				const base = pair(css.base);
				const panel = pair(css.panel);
				assert.ok(base[0].slice(0, 3).every((channel) => channel >= 230));
				assert.ok(base[1].slice(0, 3).every((channel) => channel <= 39));
				for (const [i, ink] of pair(css.ink).entries()) {
					assert.ok(contrast(ink, base[i]) >= 6.5, accent);
					assert.ok(contrast(ink, panel[i]) >= 4.5, accent);
				}
			}
		}
	}
});

test("At the minimum workshop veil, main text survives white and black pixels under a sharp island", () => {
	// The browser test checks this minimum on the most vivid setting.
	const veil = 0.71;
	function blend(channel: number, pixel: number) {
		const v = Math.round(veil * channel + (1 - veil) * pixel);
		return [v, v, v, 255] satisfies Pixel;
	}
	assert.ok(contrast(pixel("#111111"), blend(230, 0)) >= 4.5);
	assert.ok(contrast(pixel("#eeeeee"), blend(39, 255)) >= 4.5);
});

test("Invalid palettes fail before touching pixels or forming any CSS", () => {
	const pixels = new Uint8ClampedArray([10, 20, 30, 255]);
	for (const palette of [[], new Array<string>(5), [...primary, "#000000"], [...primary.slice(0, 4), "url(x)"]]) {
		assert.throws(() => themeColors(palette, 0));
		assert.throws(() => posterize(pixels, palette));
		assert.deepEqual([...pixels], [10, 20, 30, 255]);
	}
	for (const accent of [-1, 1.5, 5, Number.NaN]) assert.throws(() => themeColors(primary, accent), RangeError);
});
