import assert from "node:assert/strict";
import { test } from "node:test";
import { groupsOf, type PaneNode, parsePaneTree } from "@earendil-works/pi-roam/v1/web/layout";
import { connections, detach, frameAt, outside } from "../src/islands/frames.ts";
import { available, neighbours, side, touches } from "../src/islands/pairs.ts";
import { newPane, openedPane, plan, type Request } from "../src/islands/placement.ts";

function group(id: string, ...tabs: string[]) {
	return { kind: "group", paneGroup: id, tabs: tabs.length ? tabs : [id], active: tabs.at(-1) ?? id };
}
function split(direction: string, ...children: unknown[]) {
	return { kind: "split", direction, children, sizes: children.map(() => 1 / children.length) };
}
function tree(node: unknown) {
	const result = parsePaneTree(node);
	assert.ok(result);
	return result;
}
function pick(node: PaneNode) {
	const pane = groupsOf(node).find((g) => g.active === "new")?.active;
	assert.ok(pane);
	return pane;
}
const row = tree(split("row", group("a"), group("b"), group("c")));
const [a, b, c] = groupsOf(row).map((g) => g.paneGroup);
const request: Request = { tree: row, from: a, placement: "right", kind: "part" };

test("Full edges form independent horizontal and vertical pairs, not T-junctions", () => {
	const mixed = tree(split("row", group("a"), group("b"), split("column", group("c"), group("d"))));
	const edges = neighbours(mixed);
	assert.equal(edges.length, 2);
	assert.equal(side(edges[0], a), "right");
	assert.equal(side(edges[0], b), "left");
	assert.equal(side(edges[1], c), "bottom");
	assert.equal(side(edges[1], edges[1].second), "top");
	assert.deepEqual(available(edges, [edges[0]], c), [edges[1]]);
	assert.deepEqual(available(neighbours(row), [edges[0]], c), []);
	assert.equal(touches(edges, b), edges[0]);
	assert.equal(touches([edges[0]], c), undefined);
	assert.equal(connections(mixed, edges), edges);
	assert.deepEqual(connections(row, edges), [edges[0]]);
	assert.deepEqual(connections(tree(group("a")), edges), []);
	assert.deepEqual(neighbours(tree(group("a"))), []);
	assert.deepEqual(outside(mixed, edges, a), { paneGroup: b, edge: "right" });
	assert.deepEqual(outside(mixed, edges, c), { paneGroup: edges[1].second, edge: "bottom" });
});
test("Only a single new focused pane of the requested kind in the original groups can be placed", () => {
	const after = tree(split("row", group("a"), group("b", "b", "new"), group("c")));
	const pane = pick(after);
	assert.equal(newPane(request, after, pane, "part"), pane);
	assert.equal(newPane(request, after, pane, "thing"), undefined);
	assert.equal(newPane(request, after, undefined, "part"), undefined);
	assert.equal(newPane(request, after, groupsOf(row)[0].active ?? undefined, "part"), undefined);
	for (const changed of [
		row,
		tree(split("row", group("a"), group("b", "b", "new", "other"), group("c"))),
		tree(split("row", group("a", "a", "b"), group("b", "new"), group("c"))),
		tree(split("row", group("a"), group("b"), group("c"), group("other"))),
	])
		assert.equal(newPane(request, changed, pane, "part"), undefined);
});
test("Honor native placement, split in either direction, and never insert into another pair", () => {
	const right = tree(split("row", group("a"), group("new"), group("b"), group("c")));
	const pane = pick(right);
	assert.deepEqual(plan(request, right, pane, []), []);
	assert.deepEqual(plan({ ...request, placement: "bottom" }, right, pane, []), [
		{ kind: "split", pane, paneGroup: a, edge: "bottom" },
	]);
	assert.deepEqual(plan({ ...request, placement: "tab" }, right, pane, []), [
		{ kind: "move", pane, paneGroup: a, before: null },
	]);
	assert.deepEqual(plan({ ...request, placement: "island" }, right, pane, [neighbours(row)[0]]), [
		{ kind: "split", pane, paneGroup: b, edge: "right" },
	]);
	assert.deepEqual(plan(request, row, pane, []), []);
	assert.deepEqual(plan(request, tree(group("b", "new")), pane, []), []);
	const into = tree(split("row", group("a", "a", "new"), group("b"), group("c")));
	assert.deepEqual(plan({ ...request, placement: "tab" }, into, pane, []), []);
	assert.deepEqual(plan(request, into, pane, []), [{ kind: "split", pane, paneGroup: a, edge: "right" }]);
});
test("Preserve the previous active tab of a multi-tab intermediate destination", () => {
	const before = tree(split("row", group("a"), { ...group("b", "b", "old"), active: "b" }));
	const after = tree(split("row", group("a"), group("b", "b", "old", "new")));
	assert.deepEqual(plan({ ...request, tree: before }, after, pick(after), []), [
		{ kind: "split", pane: "new", paneGroup: a, edge: "right" },
		{ kind: "activate", pane: "b" },
	]);
});

test("Splitting either branch creates a T inside one frame, even when Pi flattens the next row", () => {
	const t = tree(split("row", group("a"), split("column", group("b"), group("c"))));
	const links = connections(t, [neighbours(row)[0], ...neighbours(t)]);
	assert.equal(links.length, 3);
	assert.deepEqual(frameAt(links, a), { seams: "right" });
	assert.deepEqual(frameAt(links, b), { seams: "left bottom" });
	assert.deepEqual(frameAt(links, c), { seams: "left top" });
	const four = tree(split("row", group("a"), group("d"), split("column", group("b"), group("c"))));
	const d = groupsOf(four)[1].paneGroup;
	const extended = connections(four, [...links, neighbours(four)[0]]);
	assert.equal(extended.length, 4);
	assert.deepEqual(frameAt(extended, d), { seams: "left right" });
	assert.deepEqual(frameAt(extended, c), { seams: "left top" });
	assert.equal(connections(four, extended), extended);
	assert.equal(outside(four, extended, a).paneGroup, c);
	assert.deepEqual(connections(t, extended), links);
	const rest = detach(extended, a);
	assert.equal(frameAt(rest, a), undefined);
	assert.deepEqual(frameAt(rest, d), { seams: "right" });
	assert.deepEqual(frameAt(detach(rest, c), d), { seams: "right" });
});
test("Two stacked branches share only actual sides: no corner link, and a resize adds the overlapping edge", () => {
	const grid = (weight: number) =>
		tree(
			split("row", split("column", group("a"), group("b")), {
				...split("column", group("c"), group("d")),
				sizes: [weight, 1 - weight],
			}),
		);
	const equal = grid(0.5);
	const links = connections(equal, [...neighbours(equal), { first: a, second: c, direction: "row" }]);
	assert.equal(links.length, 4);
	assert.ok(!links.some((link) => link.first === b && link.second === c));
	const resized = connections(grid(0.72), links);
	assert.equal(resized.length, 5);
	assert.equal(frameAt(resized, b)?.seams, "top right");
	assert.deepEqual(connections(equal, resized), links);
	assert.deepEqual(connections(equal, detach(detach(links, a), groupsOf(equal)[3].paneGroup)), []);
});
test("A removed middle pane reconnects its neighbours, but detaching or inserting an outside island separates them", () => {
	const links = neighbours(row);
	assert.deepEqual(detach(links, b), []);
	assert.deepEqual(connections(tree(split("row", group("a"), group("c"))), links), [
		{ first: a, second: c, direction: "row" },
	]);
	const separate = tree(split("row", group("a"), group("other"), group("b"), group("c")));
	assert.deepEqual(connections(separate, links), [links[1]]);
	assert.deepEqual(outside(row, links, a), { paneGroup: c, edge: "right" });
	assert.deepEqual(outside(row, [], a), { paneGroup: a, edge: "right" });
});

test("Only creation tolerates a delayed focus on the single new thing in the same commit", () => {
	const after = tree(split("row", group("a"), group("b", "b", "new"), group("c")));
	const previous = groupsOf(row)[0].active;
	const other = groupsOf(row)[1].active;
	assert.ok(previous && other);
	const pane = pick(after);
	const created: Request = { ...request, kind: "thing", createdFrom: previous };
	const views = [
		{ pane: previous, kind: "transcript" },
		{ pane: other, kind: "thing" },
		{ pane, kind: "thing" },
	];
	assert.equal(openedPane(created, after, previous, views), pane);
	assert.equal(openedPane(created, after, pane, views), pane);
	assert.equal(openedPane({ ...created, createdFrom: undefined }, after, previous, views), undefined);
	assert.equal(openedPane(created, after, other, views), undefined);
	assert.equal(openedPane(created, after, undefined, views), undefined);
	assert.equal(openedPane(created, after, previous, [{ pane, kind: "part" }]), undefined);
	assert.equal(openedPane(created, row, previous, views), undefined);
	const ambiguous = tree(split("row", group("a"), group("b", "b", "new", "second"), group("c")));
	assert.equal(openedPane(created, ambiguous, previous, views), undefined);
});
