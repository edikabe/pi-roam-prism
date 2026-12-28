import assert from "node:assert/strict";
import { test } from "node:test";
import { groupsOf, parsePaneTree, zoomedGroup, zoomPane } from "@earendil-works/pi-roam/v1/web/layout";
import { islandTree } from "../src/focus/projection.ts";
import { resolve, selected, visiblePanes } from "../src/focus/target.ts";
import type { Pair } from "../src/islands/pairs.ts";

function sample() {
	const group = (id: string) => ({ kind: "group", paneGroup: id, tabs: [id, `${id}2`], active: id, pending: null });
	const tree = parsePaneTree({
		kind: "split",
		direction: "row",
		sizes: [0.4, 0.2, 0.4],
		children: [
			group("other"),
			group("left"),
			{ kind: "split", direction: "column", sizes: [0.7, 0.3], children: [group("top"), group("bottom")] },
		],
	});
	assert.ok(tree?.kind === "split");
	const [other, left, top, bottom] = groupsOf(tree);
	const pairs: Pair[] = [
		{ first: left.paneGroup, second: top.paneGroup, direction: "row" },
		{ first: top.paneGroup, second: bottom.paneGroup, direction: "column" },
	];
	const area = {};
	const host = other.tabs[0];
	const target = { group: top.paneGroup, host, area, level: "island" } as const;
	return { tree, other, left, top, bottom, pairs, area, host, target };
}
test("The clicked side group wins over the route; every connected member shares the island action", () => {
	const { tree, other, left, top, bottom, pairs, area, host, target } = sample();
	const active = resolve(tree, pairs, target, host, area);
	assert.equal(active?.pane, top.active);
	assert.equal(selected(active, other.paneGroup), undefined);
	for (const group of [left, top, bottom]) assert.equal(selected(active, group.paneGroup), "island");
	const visible = visiblePanes(tree, active);
	for (const pane of other.tabs) assert.equal(visible(pane), false);
	for (const pane of [...left.tabs, ...top.tabs, ...bottom.tabs]) assert.equal(visible(pane), true);
	const solo = resolve(tree, [], { ...target, level: "pane" }, host, area);
	assert.equal(selected(solo, top.paneGroup), "pane");
	assert.equal(selected(solo, left.paneGroup), undefined);
	// The native renderer owns visibility for a single zoom.
	assert.ok(visiblePanes(tree, solo)(host));
	assert.ok(visiblePanes(tree, undefined)(host));
});
test("Never carry Focus into a new session, changed host selection, missing pane or dissolved island", () => {
	const { tree, other, top, pairs, area, host, target } = sample();
	assert.equal(resolve(tree, pairs, undefined, host, area), undefined);
	assert.equal(resolve(tree, pairs, target, host, {}), undefined);
	assert.equal(resolve(tree, pairs, target, top.tabs[0], area), undefined);
	assert.equal(resolve(other, pairs, target, host, area), undefined);
	assert.equal(resolve(tree, [], target, host, area), undefined);
	assert.equal(resolve(tree, pairs, { ...target, group: other.paneGroup }, host, area), undefined);
});
test("Island projection preserves tree shape, positive weights, nested ratios and the original zoom", () => {
	const { tree, host, left, top, bottom } = sample();
	const zoomed = zoomPane(tree, host);
	const original = structuredClone(zoomed);
	const result = islandTree(zoomed, new Set([left.paneGroup, top.paneGroup, bottom.paneGroup]));
	assert.deepEqual(zoomed, original);
	assert.equal(zoomedGroup(result), undefined);
	assert.deepEqual(groupsOf(result), groupsOf(tree));
	assert.ok(result.kind === "split" && result.children[2].kind === "split");
	assert.ok(parsePaneTree(result));
	assert.ok(result.sizes[0] > 0 && result.sizes[0] < 1e-12);
	assert.ok(Math.abs(result.sizes[1] - 1 / 3) < 1e-12);
	assert.equal(result.sizes[2] / result.sizes[1], 2);
	assert.deepEqual(result.children[2].sizes, [0.7, 0.3]);
	assert.equal(islandTree(zoomed, new Set()), zoomed);
	const partial = islandTree(tree, new Set([left.paneGroup, bottom.paneGroup]));
	assert.ok(partial.kind === "split" && partial.children[2].kind === "split");
	assert.ok(partial.children[2].sizes[1] > 0.99999);
});
