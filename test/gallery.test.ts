import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../src/store.ts";
import { change, defaultTheme, type State, type Theme, themes } from "../src/theme.ts";
import { memorySlot } from "./memory-slot.ts";

test("all eight landscapes can be the first choice, and switching keeps intensity and icon settings", () => {
	assert.equal(themes.length, 8);
	assert.equal(new Set(themes).size, 8);
	for (const theme of themes) {
		const store = createStore(memorySlot<State>(null));
		const pick = { type: "theme", value: theme } as const;
		store.dispatch(pick);
		assert.equal(store.snapshot(), null);
		store.dispatch({ type: "enable", enabled: true, theme });
		assert.deepEqual(store.snapshot(), { theme, intensity: "balanced", icons: false });
		store.dispatch({ type: "icons", value: true });
		store.dispatch({ type: "intensity", value: "vivid" });
		let changes = 0;
		const unsubscribe = store.subscribe(() => changes++);
		for (const value of themes) {
			const before = store.snapshot();
			const count = changes;
			store.dispatch({ type: "theme", value });
			const after = store.snapshot();
			assert.deepEqual(after, { theme: value, intensity: "vivid", icons: true });
			store.dispatch({ type: "theme", value });
			store.dispatch({ type: "enable", enabled: true, theme });
			assert.equal(store.snapshot(), after);
			assert.equal(changes, count + (before?.theme === value ? 0 : 1));
		}
		unsubscribe();
		store.dispatch({ type: "enable", enabled: false });
		store.dispatch(pick);
		assert.equal(store.snapshot(), null);
		store.dispatch({ type: "enable", enabled: true });
		assert.deepEqual(store.snapshot(), { theme: defaultTheme, intensity: "balanced", icons: false });
	}
});

test("invalid theme ids cannot activate the page or replace the current theme", () => {
	const current = change(null, { type: "enable", enabled: true, theme: "tokyo" });
	for (const raw of ["", "Aurora", "__proto__", "url(https://example.invalid)"]) {
		// @ts-expect-error Simulate invalid data from an untyped caller.
		const theme: Theme = raw;
		assert.equal(change(null, { type: "enable", enabled: true, theme }), null);
		assert.equal(change(current, { type: "theme", value: theme }), current);
	}
});
