import assert from "node:assert/strict";
import { test } from "node:test";
import { createDesktop, createDisplay } from "../src/islands/display.ts";

// WKWebView reports false for BOTH a missing feature and its negation. Any query
// containing such a feature fails, even when every other condition matches.
function screenProbe() {
	const positive = new Set(["(min-width: 48rem)", "(min-height: 36rem)"]);
	const listeners = new Map<string, Set<() => void>>();
	const display = createDisplay((query) => {
		const handlers = new Set<() => void>();
		listeners.set(query, handlers);
		return {
			get matches() {
				return positive.has(query);
			},
			addEventListener: (_, run) => {
				handlers.add(run);
			},
			removeEventListener: (_, run) => {
				handlers.delete(run);
			},
		};
	});
	return { display, positive, listeners };
}
test("Missing media preferences do not veto a large WebKit window", () => {
	const { display } = screenProbe();
	assert.equal(display.snapshot(), "ready");
});
test("Only explicit media restrictions affect islands, with a precise reason and recovery", () => {
	const { display, positive } = screenProbe();
	for (const [query, result] of [
		["(min-width: 48rem)", "narrow"],
		["(min-height: 36rem)", "short"],
	]) {
		positive.delete(query);
		assert.equal(display.snapshot(), result);
		positive.add(query);
	}
	positive.add("(prefers-reduced-transparency: reduce)");
	assert.equal(display.snapshot(), "opaque");
	for (const [query, result] of [
		["(forced-colors: active)", "forced"],
		["(prefers-contrast: more)", "islandContrast"],
	]) {
		positive.add(query);
		assert.equal(display.snapshot(), result);
		positive.delete(query);
		assert.equal(display.snapshot(), "opaque");
	}
	positive.delete("(prefers-reduced-transparency: reduce)");
	assert.equal(display.snapshot(), "ready");
});
test("All display subscriptions are released independently on exit", () => {
	const { display, listeners } = screenProbe();
	const a = display.subscribe(() => {});
	const b = display.subscribe(() => {});
	assert.equal(listeners.size, 5);
	for (const group of listeners.values()) assert.equal(group.size, 2);
	a();
	a();
	for (const group of listeners.values()) assert.equal(group.size, 1);
	b();
	for (const group of listeners.values()) assert.equal(group.size, 0);
});

test("Web actions require affirmative desktop media and stop tracking after unmount", () => {
	const listeners = new Set<() => void>();
	const media = {
		matches: false,
		addEventListener: (_: string, fn: () => void) => listeners.add(fn),
		removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
	};
	const desktop = createDesktop((query) => {
		assert.equal(query, "(min-width: 1024px) and (pointer: fine) and (hover: hover)");
		return media;
	});
	assert.equal(desktop.snapshot(), false);
	const seen: boolean[] = [];
	const stop = desktop.subscribe(() => seen.push(desktop.snapshot()));
	for (const state of [true, false]) {
		media.matches = state;
		for (const run of listeners) run();
	}
	stop();
	assert.equal(listeners.size, 0);
	assert.deepEqual(seen, [true, false]);
});
