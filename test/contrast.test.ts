import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { contrast, type Pixel } from "./contrast.ts";

const white: Pixel = [255, 255, 255, 255],
	black: Pixel = [0, 0, 0, 255];
test("A transparent card or text never passes, even with nominal black on white", () => {
	assert.equal(contrast(white, black), 21);
	assert.equal(contrast(black, white), 21);
	assert.equal(contrast(white, white), 1);
	assert.equal(contrast(white, [0, 0, 0, 254]), 0);
	assert.equal(contrast([255, 255, 255, 0], black), 0);
});
test("Both attention colors remain readable against the light and dark canvas families", () => {
	const css = readFileSync(new URL("../src/themes.module.css", import.meta.url), "utf8");
	const colors = css.match(/--prism-attention:\s*light-dark\(#([0-9a-f]{6}),\s*#([0-9a-f]{6})\)/i);
	assert.ok(colors);
	const pixel = (hex: string): Pixel => [
		Number.parseInt(hex.slice(0, 2), 16),
		Number.parseInt(hex.slice(2, 4), 16),
		Number.parseInt(hex.slice(4), 16),
		255,
	];
	assert.ok(contrast(pixel(colors[1]), [240, 240, 240, 255]) >= 4.5);
	assert.ok(contrast(pixel(colors[2]), [40, 40, 40, 255]) >= 4.5);
});

test("The dock override only clears the backdrop in wide, fine-pointer Prism conversations", () => {
	const css = readFileSync(new URL("../src/themes.module.css", import.meta.url), "utf8");
	const rule = css.replace(/\s+/g, " ");
	assert.ok(
		rule.includes(
			"@media (pointer: fine) { @container (inline-size > 832px) { body:has(.marker) main [data-main-foot] > div:first-child:has(+ [data-composer])::before { background-color: transparent; }",
		),
	);
});
