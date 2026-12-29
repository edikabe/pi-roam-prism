import assert from "node:assert/strict";
import { test } from "node:test";
import { geometry } from "../src/workshop/geometry.ts";

const colors = ["#101010", "#202020", "#303030", "#404040", "#505050"];
const prefix = "data:image/svg+xml,";

test("Geometry is an encoded self-contained 16:9 poster with four arcs, a sun and two rounded blocks", () => {
	const url = geometry(colors, 1);
	assert.ok(url.startsWith(prefix));
	assert.equal(url, geometry(colors, 1));
	assert.doesNotMatch(url, /[<>#"'\s()]/);
	const svg = decodeURIComponent(url.slice(prefix.length));
	assert.match(svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" .*viewBox="0 0 1440 810">/);
	assert.doesNotMatch(svg, /href|script|url\(|<image|<use|<foreignObject/i);
	assert.ok(svg.includes('<rect width="1440" height="810" fill="#101010"/>'));
	assert.ok(svg.includes('<circle cx="944" cy="361" r="295" fill="#505050"/>'));
	assert.ok(svg.includes('stroke-width="87"'));
	assert.deepEqual(
		Array.from(svg.matchAll(/d="(M-50 [^"]+)"/g), (match) => match[1]),
		[
			"M-50 172H420A450 450 0 0 1 870 622V900",
			"M-50 258H420A364 364 0 0 1 784 622V900",
			"M-50 344H420A278 278 0 0 1 698 622V900",
			"M-50 430H420A192 192 0 0 1 612 622V900",
		],
	);
	assert.ok(svg.includes('d="M913 900V691Q913 470 1134 470H1450V900Z"'));
	assert.ok(svg.includes('d="M1070 900V729Q1070 590 1209 590H1450V900Z"'));
	assert.ok(svg.includes('<rect x="0" y="675" width="258" height="45" fill="#505050"/>'));
});

test("Each accent gets the second band and the foreground block, keeping the other bands in order", () => {
	const expected = [
		[2, 0, 1, 3],
		[2, 1, 3, 4],
		[1, 2, 3, 4],
		[2, 3, 1, 4],
		[2, 4, 1, 3],
	];
	for (const [accent, order] of expected.entries()) {
		const svg = decodeURIComponent(geometry(colors, accent));
		assert.deepEqual(
			Array.from(svg.matchAll(/stroke="([^"]+)"/g), (match) => match[1]),
			order.map((i) => colors[i]),
		);
		assert.deepEqual(
			Array.from(svg.matchAll(/<path fill="([^"]+)"/g), (match) => match[1]),
			[colors[1], colors[accent]],
		);
	}
});

test("Geometry rejects unsafe strings, missing swatches and invalid indices without quoting input", () => {
	for (const value of ["#abc", "#112233ff", "#112233\n", '"/><image href="https://example.invalid"/>', "url(x)"]) {
		assert.throws(() => geometry([...colors.slice(0, 4), value], 1), { name: "TypeError", message: "color" });
	}
	assert.throws(() => geometry(colors.slice(1), 0), RangeError);
	for (const accent of [-1, 2.5, 5, Number.NaN, Infinity]) assert.throws(() => geometry(colors, accent), RangeError);
});
