import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../src/store.ts";
import type { State } from "../src/theme.ts";
import {
	type Album,
	appearance,
	type Draft,
	empty,
	maxCreations,
	parseAlbum,
	removeCreation,
	saveCreation,
	validName,
} from "../src/workshop/album.ts";
import { createController } from "../src/workshop/controller.ts";
import { memorySlot } from "./memory-slot.ts";

const draft: Draft = {
	name: "Port",
	colors: ["#100020", "#605080", "#c05430", "#ff9055", "#ffffe1"],
	accent: 2,
	intensity: "soft",
};
const item = { ...draft, id: "c1" };
const book: Album = { items: [item], active: { id: "c1", icons: false } };
const previous = { theme: "kyoto", icons: true, intensity: "balanced" } as const;
const temp = { ...draft, kind: "print", image: "data:image/png;base64,AAAA" } as const;
const stop = { type: "enable", enabled: false } as const;
function setup(writable = true, ready = true) {
	const theme = memorySlot<State>(previous, true, null);
	const album = { ...memorySlot<Album>(empty, writable), ready: () => ready };
	const c = createController(album, createStore(theme));
	return { c, theme, album, live: () => appearance(theme.read(), album.read(), c.snapshot().temporary) };
}

test("Album parsing accepts only bounded geometry primitives and valid active IDs", () => {
	assert.deepEqual(parseAlbum(book), book);
	for (const raw of [null, undefined, [], true, {}, { items: "x" }, { items: Array(25).fill(item) }])
		assert.equal(parseAlbum(raw), undefined);
	for (const invalid of [
		{ name: "" },
		{ name: 2 },
		{ id: "url()" },
		{ id: 1 },
		{ colors: null },
		{ colors: Array(5) },
		{ colors: ["#fff"] },
		{ colors: [...draft.colors.slice(0, 4), "url(https://example.invalid)"] },
		{ intensity: "bad" },
		{ accent: null },
		{ accent: 1.5 },
		{ accent: -1 },
		{ accent: 5 },
		{ accent: Number.NaN },
	]) {
		assert.deepEqual(parseAlbum({ ...book, items: [{ ...item, ...invalid }] }), empty);
	}
	assert.deepEqual(
		parseAlbum({
			items: [null, { ...item, photo: "secret.jpg", image: temp.image, name: "  Port " }, item],
			active: { id: "c9", icons: true },
		}),
		{ items: [item], active: null },
	);
	assert.deepEqual(parseAlbum({ ...book, active: { id: "c1", icons: "true" } }), { items: [item], active: null });
	for (const invalid of ["\n", "\t", "\u202eabc", " ", "a".repeat(49)]) assert.equal(validName(invalid), false);
	assert.ok(validName("Été 🌅"));
	assert.ok(validName("a".repeat(48)));
});

test("Save, rename and delete are immutable; the active design requires explicit reapplication", () => {
	assert.deepEqual(saveCreation(empty, temp, true, false), book);
	assert.equal(saveCreation(empty, item, true, true), undefined);
	assert.equal(saveCreation(book, item, false, false), undefined);
	assert.equal(saveCreation(empty, { ...draft, name: " " }, false, false), undefined);
	const both = saveCreation(book, { ...draft, name: "Rock" }, false, true);
	assert.ok(both);
	assert.deepEqual(both.active, book.active);
	assert.deepEqual(
		both.items.map((c) => c.id),
		["c2", "c1"],
	);
	const updated = saveCreation(both, { ...item, name: "Acier", accent: 4 }, true, true);
	assert.equal(updated?.items[1].name, "Acier");
	assert.equal(updated?.items[1].accent, 4);
	assert.equal(updated?.active?.icons, true);
	assert.equal(book.items[0].name, "Port");
	assert.equal(removeCreation(book, "c2"), book);
	assert.deepEqual(removeCreation(book, "c1"), empty);
	assert.deepEqual(removeCreation(both, "c2"), book);
});

test("The collection limit still allows edits and reuse of a free place", () => {
	let full = empty;
	for (let i = 0; i < maxCreations; i++) {
		const next = saveCreation(full, draft, false, false);
		assert.ok(next);
		full = next;
	}
	assert.equal(saveCreation(full, draft, false, false), undefined);
	assert.equal(saveCreation(full, item, true, true)?.active?.id, "c1");
	assert.equal(saveCreation(removeCreation(full, "c7"), draft, false, false)?.items[0].id, "c7");
});

test("Temporary images never touch either stored slot; stop restores prior settings", () => {
	const { c, album, theme, live } = setup();
	let notices = 0;
	const off = c.subscribe(() => notices++);
	c.applyTemporary(temp);
	c.dispatch({ type: "intensity", value: "vivid" });
	c.dispatch({ type: "icons", value: false });
	assert.equal(live()?.theme, "creation");
	assert.equal(live()?.intensity, "vivid");
	assert.equal(live()?.icons, false);
	assert.equal(theme.saved(), previous);
	assert.equal(album.saved(), empty);
	assert.equal(appearance(theme.saved(), album.saved(), null), previous);
	c.dispatch(stop);
	assert.equal(live(), previous);
	assert.equal(c.snapshot().temporary, null);
	assert.equal(notices, 4);
	off();
	c.applyTemporary({ ...temp, kind: "photo" });
	assert.equal(notices, 4);
	c.dispatch({ type: "theme", value: "pupil" });
	assert.deepEqual(live(), { theme: "pupil", intensity: "soft", icons: true });
	assert.equal(c.snapshot().temporary, null);
});

test("Only deliberate activation replaces the live theme; switching keeps icons and intensity", () => {
	const { c, album, theme, live } = setup();
	assert.equal(c.save(draft, false), true);
	assert.equal(live(), previous);
	assert.equal(c.save(item, true), true);
	assert.equal(theme.read(), null);
	assert.deepEqual(live(), { ...item, theme: "creation", kind: "geometry", icons: true });
	c.dispatch({ type: "enable", enabled: true });
	c.dispatch({ type: "intensity", value: "vivid" });
	c.dispatch({ type: "icons", value: false });
	const active = live();
	assert.equal(active?.intensity, "vivid");
	assert.equal(active?.icons, false);
	c.applyTemporary(temp);
	assert.equal(c.snapshot().temporary?.icons, false);
	c.dispatch(stop);
	assert.deepEqual(live(), active);
	c.applyTemporary(temp);
	assert.ok(c.save({ ...item, name: "Rivage" }, true));
	assert.equal(c.snapshot().temporary, null);
	c.dispatch({ type: "theme", value: "egg" });
	assert.deepEqual(live(), { theme: "egg", intensity: "soft", icons: false });
	assert.equal(album.saved().active, null);
	assert.equal(album.saved().items[0].name, "Rivage");
	c.dispatch(stop);
	assert.equal(live(), null);
	assert.ok(c.save(item, true));
	c.dispatch(stop);
	assert.equal(live(), null);
	assert.equal(album.read().items.length, 1);
	c.save(item, true);
	c.remove("c7");
	assert.ok(live());
	c.remove("c1");
	assert.equal(live(), null);
	assert.equal(album.saved(), empty);
});

test("Waiting and denied storage are not mistaken for a durable save", () => {
	const waiting = setup(true, false);
	assert.equal(waiting.c.save(draft, true), false);
	waiting.c.remove("c1");
	assert.equal(waiting.live(), previous);
	const { c, theme, album, live } = setup(false);
	assert.equal(c.save({ ...draft, accent: 7 }, true), false);
	assert.equal(c.save(temp, true), true);
	assert.equal(c.snapshot().unsaved, true);
	assert.equal(live()?.theme, "creation");
	assert.equal(theme.saved(), previous);
	assert.equal(album.saved(), empty);
	assert.doesNotMatch(JSON.stringify(album.read()), /image|base64|data:|print/);
	c.remove("c1");
	assert.equal(c.snapshot().unsaved, false);
	assert.equal(live(), previous);
});
