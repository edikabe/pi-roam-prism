import assert from "node:assert/strict";
import { test } from "node:test";
import { sessionGrid } from "../src/focus/policy.ts";
import { showIslands } from "../src/islands/policy.ts";
import { defaults } from "../src/islands/settings.ts";
import { optionStore } from "../src/options.ts";
import { memorySlot } from "./memory-slot.ts";

const ready = { session: true, coding: true, hosted: false, nativeTabs: true, room: true, focus: false };
test("Islands start off. The first activation chooses Archipelago and frosted glass", () => {
	const a = optionStore(memorySlot(defaults));
	assert.equal(showIslands(a.snapshot(), ready), false);
	a.set("enabled", true);
	assert.equal(showIslands(a.snapshot(), ready), true);
	assert.equal(a.snapshot().clear, false);
	assert.deepEqual(optionStore(memorySlot(defaults)).snapshot(), { enabled: false, clear: false });
});
test("Disabling and suspending islands preserve the landscape choice", () => {
	const store = optionStore(memorySlot(defaults));
	let changes = 0;
	const remove = store.subscribe(() => changes++);
	store.set("enabled", true);
	store.set("clear", true);
	store.set("enabled", false);
	store.set("enabled", true);
	assert.deepEqual(store.snapshot(), { enabled: true, clear: true });
	const prior = store.snapshot();
	store.set("clear", true);
	store.set("enabled", true);
	assert.equal(prior, store.snapshot());
	assert.equal(changes, 4);
	remove();
	store.set("enabled", false);
	assert.equal(store.snapshot().clear, true);
	assert.equal(changes, 4);
});
test("Focus, unsupported tabs, viewport, accessibility or host suspend islands without changing the selection", () => {
	for (const clear of [false, true]) {
		const settings = { ...defaults, enabled: true, clear };
		for (const [key, value] of Object.entries(ready))
			assert.equal(showIslands(settings, { ...ready, [key]: !value }), false, key);
		assert.equal(showIslands(settings, ready), true);
	}
});
test("The same session still owns the grid when a side pane takes focus, but not a nested or unknown grid", () => {
	const views = [
		{ pane: "a", kind: "transcript", shown: false },
		{ pane: "b", kind: "thing", shown: true },
	];
	assert.ok(sessionGrid(false, true, "b", views, views));
	assert.ok(!sessionGrid(false, true, "a", views, views));
	assert.ok(!sessionGrid(true, true, "b", views, views));
	assert.ok(
		!sessionGrid(
			false,
			true,
			"b",
			views,
			views.map((v) => ({ ...v, kind: "thing" })),
		),
	);
});
