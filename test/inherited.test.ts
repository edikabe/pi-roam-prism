import assert from "node:assert/strict";
import { test } from "node:test";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { inheritedGroups } from "../src/islands/inherited.ts";

const path = ["Global", "Space", "Project"].map((name) => ({ name, workspace: ids.workspace(name) }));
const panel = {
	thing: ids.thing("one"),
	kind: ids.kind("fixture.panel"),
	name: "Monitor",
	from: path[0].workspace,
	available: true,
	letIn: true,
	blocked: null,
	hidden: false,
	fixed: false,
};
test("Group by path, not title; keep local and open tabs out of inherited groups", () => {
	const second = { ...panel, from: path[2].workspace, thing: ids.thing("two") };
	const local = { ...panel, thing: ids.thing("local") };
	const opened = { ...panel, thing: ids.thing("open") };
	assert.deepEqual(
		inheritedGroups([second, local, opened, panel, panel], path, [local], ["thing:open"], () => true),
		[
			{ ...path[0], panels: [panel] },
			{ ...path[2], panels: [second] },
		],
	);
});
test("No hidden, unauthorized, blocked, fixed, unregistered or off-path panels", () => {
	for (const change of [
		{ hidden: true },
		{ letIn: false },
		{ available: false },
		{ blocked: { reason: "locked" } },
		{ fixed: true },
		{ from: null },
		{ from: ids.workspace("outside") },
	] as const) {
		assert.deepEqual(
			inheritedGroups([{ ...panel, ...change }], path, [], [], () => true),
			[],
		);
	}
	assert.deepEqual(
		inheritedGroups([panel], path, [], [], () => false),
		[],
	);
});
