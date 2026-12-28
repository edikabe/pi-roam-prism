import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../src/store.ts";
import { type Action, change, levels, type State, tuningVisible } from "../src/theme.ts";
import { memorySlot } from "./memory-slot.ts";

const on = { type: "enable", enabled: true } as const;
const off = { type: "enable", enabled: false } as const;
const initial = change(null, on);

test("Prism starts off, has a deterministic default and never restores an old intensity", () => {
	assert.deepEqual(initial, { theme: "aurora", intensity: "balanced", icons: false });
	const look = change(change(initial, { type: "intensity", value: "vivid" }), { type: "icons", value: true });
	assert.deepEqual(look, { theme: "aurora", intensity: "vivid", icons: true });
	assert.equal(change(look, on), look);
	assert.equal(change(look, off), null);
	assert.deepEqual(change(change(look, off), on), initial);
});
test("every intensity and icon value is idempotent and ignored when inactive", () => {
	const actions: Exclude<Action, { type: "enable" }>[] = [
		{ type: "icons", value: true },
		{ type: "icons", value: false },
	];
	for (const value of levels) actions.push({ type: "intensity", value });
	for (const action of actions) {
		const state = change(initial, action);
		assert.equal(state?.[action.type], action.value);
		assert.equal(change(state, action), state);
		assert.equal(change(null, action), null);
	}
	assert.equal(change(null, off), null);
	// @ts-expect-error The runtime allowlist also rejects an unknown preset from untyped callers.
	assert.equal(change(initial, { type: "intensity", value: "extreme" }), initial);
});
test("100 activation cycles do not accumulate listeners or leak into a different page", () => {
	const a = createStore(memorySlot<State>(null)),
		b = createStore(memorySlot<State>(null));
	let updates = 0;
	assert.equal(a.snapshot(), null);
	for (let i = 1; i <= 100; i++) {
		const unsubscribe = a.subscribe(() => {
			updates++;
		});
		a.dispatch(on);
		a.dispatch(on);
		a.dispatch(off);
		a.dispatch(off);
		assert.equal(updates, i * 2);
		assert.equal(a.snapshot(), null);
		unsubscribe();
		unsubscribe();
	}
	a.dispatch(on);
	assert.equal(updates, 200);
	assert.equal(b.snapshot(), null);
});
test("only the exact public Tuning section identifies the optional integration", () => {
	assert.equal(tuningVisible(undefined), false);
	assert.equal(tuningVisible([]), false);
	assert.equal(tuningVisible([{ name: "tuning-preview" }]), false);
	assert.equal(tuningVisible([{ name: "prism" }, { name: "tuning" }]), true);
});

test("reload restores the active look, never an inactive preview or a disabled theme", () => {
	const slot = memorySlot<State>(null);
	const store = createStore(slot);
	store.dispatch({ type: "theme", value: "tokyo" });
	assert.equal(slot.saved(), null);
	store.dispatch(on);
	store.dispatch({ type: "theme", value: "kyoto" });
	store.dispatch({ type: "icons", value: true });
	store.dispatch({ type: "intensity", value: "soft" });
	const restored = memorySlot(slot.saved(), true, null);
	const next = createStore(restored);
	assert.deepEqual(next.snapshot(), { theme: "kyoto", icons: true, intensity: "soft" });
	next.dispatch(off);
	assert.equal(restored.saved(), null);
});

test("refused storage still allows theme changes on the page", () => {
	const slot = memorySlot<State>(null, false);
	const store = createStore(slot);
	store.dispatch(on);
	assert.deepEqual(store.snapshot(), initial);
	assert.equal(slot.saved(), null);
	store.dispatch(off);
	assert.equal(store.snapshot(), null);
});
