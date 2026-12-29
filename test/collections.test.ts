import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkValue } from "@earendil-works/pi-roam/v1";
import {
	adjacent,
	collections,
	previewDirection,
	readFavorites,
	type Theme,
	themes,
	toggleFavorite,
} from "../src/collections.ts";
import { createStore, favoritesSlot, themeSlot } from "../src/store.ts";
import { defaultTheme, type State } from "../src/theme.ts";
import { memorySlot } from "./memory-slot.ts";

const legacy = ["aurora", "espresso", "tokyo", "kyoto", "palm", "orbital", "burgundy", "riviera"];
test("The four covers open the expected series; each ID is owned exactly once", () => {
	assert.deepEqual(
		collections.map(({ id, items }) => [id, items[0], items.length]),
		[
			["geometry", "contretemps", 8],
			["astrology", "gemini", 8],
			["cooking", "egg", 8],
			["landscapes", defaultTheme, 8],
		],
	);
	assert.deepEqual(collections[3].items, legacy);
	assert.equal(new Set(themes).size, 32);
});
test("The first 24 IDs and covers keep their order and the eight new favorites survive a round trip", () => {
	const signs = ["leo", "libra", "cancer", "aquarius"];
	const food = ["cherries", "croissant", "ramen", "pistachio"];
	assert.deepEqual(collections[1].items, ["gemini", "aries", "taurus", "pisces", ...signs]);
	assert.deepEqual(collections[2].items, ["egg", "orange", "farfalle", "maki", ...food]);
	const old = ["phase", "pisces", "maki", "kyoto"];
	assert.deepEqual(readFavorites(old), old);
	const saved = readFavorites(["maki", "aries", ...food, ...signs, "leo", "obsolete"]);
	assert.deepEqual(saved, ["aries", ...signs, "maki", ...food]);
	assert.deepEqual(readFavorites(JSON.parse(JSON.stringify(saved))), saved);
});
test("Each tile, preview and live marker shares a complete local palette and static artwork", () => {
	const dir = new URL("../src/scenes/", import.meta.url);
	const css = readFileSync(new URL("../src/themes.module.css", import.meta.url), "utf8");
	const assets = themes.map((id) => `${id}.${id === "aurora" ? "webp" : "svg"}`);
	assert.deepEqual(
		readdirSync(dir)
			.filter((name) => /\.(svg|webp)$/.test(name))
			.sort(),
		assets.sort(),
	);
	for (const name of assets) {
		const id = name.split(".")[0];
		const [before, block] = css.split(`:root:has(.marker[data-prism="${id}"]),\n.picture[data-scene="${id}"] {`);
		assert.ok(before && block, id);
		const palette = block.split("}")[0];
		assert.ok(palette.includes(`--prism-image: url("./scenes/${name}")`), id);
		for (const key of ["base", "panel", "ink", "swatch", "glow", "gleam"])
			assert.ok(palette.includes(`--prism-${key}:`), id);
		if (legacy.includes(id)) continue;
		const svg = readFileSync(new URL(name, dir), "utf8");
		assert.match(svg, /viewBox="0 0 1600 900"/);
		assert.doesNotMatch(svg, /<(?:script|image|foreignObject|animate|text)\b|\bhref=|url\((?!#)|%[0-9]/i);
	}
});
test("Navigation wraps within a shelf or favorites; no stale item or empty list yields undefined", () => {
	assert.equal(adjacent(collections, collections[0], -1), collections[3]);
	assert.equal(adjacent(collections, collections[3], 1), collections[0]);
	for (const { items } of collections) {
		for (const id of items) assert.equal(adjacent<Theme>(items, adjacent<Theme>(items, id, 1), -1), id);
	}
	assert.equal(adjacent(["egg"], "egg", 1), "egg");
	assert.equal(adjacent([], "gemini", 1), "gemini");
	assert.equal(adjacent(["egg"], "gemini", -1), "gemini");
});
test("Favorites keep catalog order across collections, never mutate an earlier snapshot and accept only known IDs", () => {
	const a = toggleFavorite([], "egg");
	const b = toggleFavorite(a, "aries");
	const c = toggleFavorite(b, "phase");
	assert.deepEqual(a, ["egg"]);
	assert.deepEqual(b, ["aries", "egg"]);
	assert.deepEqual(c, ["phase", "aries", "egg"]);
	assert.deepEqual(toggleFavorite(c, "aries"), ["phase", "egg"]);
	assert.deepEqual(toggleFavorite(a, "egg"), []);
	// @ts-expect-error test an untyped action
	assert.equal(toggleFavorite(a, "toString"), a);
	assert.deepEqual(
		themes.reduceRight<Theme[]>((list, id) => toggleFavorite(list, id), []),
		themes,
	);
});
test("Favorites v1 tolerates bad or stale entries, duplicate IDs and invalid records", () => {
	assert.equal(favoritesSlot.stored?.version, 1);
	assert.deepEqual(favoritesSlot.initial, []);
	assert.equal(favoritesSlot.stored?.parse, readFavorites);
	for (const input of [null, false, 3, {}, "egg"]) assert.equal(readFavorites(input), undefined);
	assert.deepEqual(readFavorites(["tokyo", "egg", "egg", "Gémeaux", null, {}, "__proto__", "removed", "pisces"]), [
		"pisces",
		"egg",
		"tokyo",
	]);
	assert.deepEqual(readFavorites(["invalid"]), []);
});
test("Theme v1 accepts pre-collections looks unchanged. Disabling only removes that slot, not favorites", () => {
	const stored = themeSlot.stored;
	assert.equal(stored?.version, 1);
	assert.ok(stored?.schema);
	assert.notEqual(favoritesSlot.name, themeSlot.name);
	const favorites = memorySlot<Theme[]>([]);
	favorites.set(["gemini"]);
	for (const id of themes) {
		const look = { theme: id, intensity: "vivid", icons: true } as const;
		assert.equal(checkValue(stored.schema, look), undefined);
		const slot = memorySlot<State>(look, true, null);
		const store = createStore(slot);
		assert.deepEqual(store.snapshot(), look);
		store.dispatch({ type: "enable", enabled: false });
		assert.equal(slot.saved(), null);
		assert.deepEqual(favorites.saved(), ["gemini"]);
	}
	for (const invalid of [
		{ theme: "removed", intensity: "vivid", icons: true },
		{ theme: "gemini", intensity: "invalid", icons: true },
		{},
	])
		assert.ok(checkValue(stored.schema, invalid));
});

test("Preview shortcuts use plain horizontal arrows, never modified or unrelated keys", () => {
	const arrow = { key: "ArrowRight", altKey: false, ctrlKey: false, shiftKey: false, metaKey: false };
	assert.equal(previewDirection(arrow), 1);
	assert.equal(previewDirection({ ...arrow, key: "ArrowLeft" }), -1);
	for (const mod of ["ctrlKey", "altKey", "shiftKey", "metaKey"])
		assert.equal(previewDirection({ ...arrow, [mod]: true }), undefined);
	for (const key of ["Escape", "ArrowDown", "Enter", "Tab"])
		assert.equal(previewDirection({ ...arrow, key }), undefined);
});
