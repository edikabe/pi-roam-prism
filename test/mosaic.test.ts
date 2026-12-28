import assert from "node:assert/strict";
import { test } from "node:test";
import { groupsOf, parsePaneTree } from "@earendil-works/pi-roam/v1/web/layout";
import { neighbours } from "../src/islands/pairs.ts";
import { plan } from "../src/islands/placement.ts";
import { direction, hit, sameDock } from "../src/mosaic/geometry.ts";

import { begin, dropped, moved } from "../src/mosaic/gesture.ts";

const box = { left: 300, top: 50, width: 800, height: 400 };
test("Automatic tiles follow the longer axis, honoring minimum dimensions and breaking ties consistently", () => {
	assert.equal(direction(box, "auto"), "right");
	assert.equal(direction({ ...box, width: 600, height: 600 }, "auto"), "right");
	assert.equal(direction({ ...box, width: 480, height: 640 }, "auto"), "bottom");
	assert.equal(direction({ ...box, width: 479 }, "auto"), "bottom");
	assert.equal(direction({ ...box, width: 479 }, "left"), undefined);
	assert.equal(direction({ ...box, height: 319 }, "top"), undefined);
	assert.equal(direction({ ...box, width: 240, height: 320 }, "top"), "top");
	assert.equal(direction({ ...box, width: 480, height: 160 }, "left"), "left");
	for (const [width, height] of [
		[479, 319],
		[239, 500],
		[800, 159],
		[Infinity, 640],
		[640, NaN],
		[0, 0],
	])
		assert.equal(direction({ ...box, width, height }, "auto"), undefined);
});
test("Hit testing uses the local rectangle, normalized corners, a central automatic zone and no outside fallback", () => {
	for (const [x, y, edge] of [
		[301, 250, "left"],
		[1099, 250, "right"],
		[700, 50, "top"],
		[700, 449, "bottom"],
		[700, 250, "right"],
		[500, 150, "right"],
		[350, 65, "top"],
		[300, 50, "left"],
		[1100, 250, undefined],
		[700, 450, undefined],
		[299, 250, undefined],
		[NaN, 250, undefined],
	] as const)
		assert.equal(hit(box, x, y), edge);
	assert.equal(hit({ ...box, width: 300 }, 301, 250), undefined);
	assert.equal(hit({ ...box, width: 300 }, 450, 250), "bottom");
});
function layout(direction: string, ...names: string[]) {
	const result = parsePaneTree({
		kind: "split",
		direction,
		sizes: names.map(() => 1),
		children: names.map((name) => ({ kind: "group", paneGroup: name, tabs: [name] })),
	});
	assert.ok(result);
	return result;
}
const tree = layout("row", "a", "b");
const [a, b] = groupsOf(tree).map((g) => g.paneGroup);
test("Dropping requires the very same group and side as the last preview", () => {
	const dock = { paneGroup: a, edge: "left" } as const;
	assert.ok(sameDock(dock, { ...dock }));
	assert.ok(!sameDock(dock, undefined));
	assert.ok(!sameDock(dock, { ...dock, paneGroup: b }));
	assert.ok(!sameDock(dock, { ...dock, edge: "right" }));
	assert.equal(dropped(undefined, undefined), undefined);
	assert.equal(dropped(undefined, dock), undefined);
	assert.equal(dropped(dock, undefined), undefined);
	assert.equal(dropped(dock, { ...dock, paneGroup: b }), undefined);
	assert.deepEqual(dropped(dock, { ...dock }), dock);
});
test("Mosaic uses one native split on any side, respecting an already placed view and protecting shared islands", () => {
	for (const edge of ["left", "right", "top", "bottom"] as const) {
		const placement = { paneGroup: a, edge };
		const req = { tree, from: a, placement, kind: "part" } as const;
		const after = layout("row", "a", "b", "new");
		const pane = groupsOf(after)[2].active;
		assert.ok(pane);
		assert.deepEqual(plan(req, after, pane, []), [{ kind: "split", pane, ...placement }]);
		assert.deepEqual(plan(req, after, pane, neighbours(tree)), []);
		assert.deepEqual(plan({ ...req, from: b }, after, pane, []), []);
		const before = edge === "top" || edge === "left";
		const placed = layout(
			edge === "top" || edge === "bottom" ? "column" : "row",
			...(before ? ["new", "a", "b"] : ["a", "new", "b"]),
		);
		assert.deepEqual(plan(req, placed, pane, []), []);
	}
});
test("The native first split can be asymmetric: only Mosaic equalizes that pair, not an in-island split or a standard opening", () => {
	const opened = layout("row", "a", "new", "b");
	assert.ok(opened.kind === "split");
	const after = { ...opened, sizes: [0.3, 0.2, 0.5] };
	const added = groupsOf(after)[1];
	const pane = added.active;
	assert.ok(pane);
	const req = { tree, from: a, kind: "part" } as const;
	assert.deepEqual(plan({ ...req, placement: { paneGroup: a, edge: "right" } }, after, pane, []), [
		{ kind: "resize", first: a, second: added.paneGroup, direction: "row", share: 0.5 },
	]);
	for (const placement of ["right", "island"] as const)
		assert.deepEqual(plan({ ...req, placement }, after, pane, []), []);
});
test("Only primary mouse or pen motion starts a drag; small jitters and other pointers do not change a click", () => {
	const p = { pointerId: 5, clientX: 10, clientY: 20, button: 0, pointerType: "mouse", isPrimary: true };
	for (const invalid of [{ button: 2 }, { pointerType: "touch" }, { isPrimary: false }])
		assert.equal(begin({ ...p, ...invalid }), undefined);
	const start = begin(p);
	assert.ok(start);
	assert.deepEqual(begin({ ...p, pointerType: "pen" }), start);
	assert.ok(!moved(start, { ...p, clientX: 13, clientY: 24 }));
	assert.ok(moved(start, { ...p, clientY: 26 }));
	assert.ok(!moved(start, { ...p, pointerId: 6, clientY: 28 }));
	assert.ok(moved({ ...start, moved: true }, p));
});
