import assert from "node:assert/strict";
import { test } from "node:test";
import { createDisplay } from "../src/islands/display.ts";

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
