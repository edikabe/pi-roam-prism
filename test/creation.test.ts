import assert from "node:assert/strict";
import { test } from "node:test";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { parsePaneTree } from "@earendil-works/pi-roam/v1/web/layout";
import { type Creation, destination, menuState, sessionPlace } from "../src/islands/creation.ts";

test("Offer New only with Coding's permission; a side entry never lights the dot", () => {
	const ready = { kind: "ready", rows: [] } as const;
	const make = () => assert.fail("describing the menu must not make anything");
	assert.deepEqual(menuState(ready, 0, undefined), { mayMake: false, unopened: false, empty: true });
	assert.deepEqual(menuState(ready, 1, undefined), { mayMake: false, unopened: false, empty: false });
	assert.deepEqual(menuState(ready, 0, make), { mayMake: true, unopened: false, empty: false });
	assert.deepEqual(menuState({ kind: "ready", rows: [{}] }, 0, undefined), {
		mayMake: false,
		unopened: true,
		empty: false,
	});
	for (const kind of ["loading", "failed"] as const) {
		assert.deepEqual(menuState({ kind }, 0, undefined), { mayMake: false, unopened: false, empty: false });
		assert.deepEqual(menuState({ kind }, 0, make), { mayMake: true, unopened: false, empty: false });
	}
});

test("Only a session path can bind the creation sheet", () => {
	const workspace = ids.workspace("session");
	assert.equal(sessionPlace({ kind: SessionWorkspace.name, workspace }), workspace);
	assert.equal(sessionPlace({ kind: "project", workspace }), undefined);
	assert.equal(sessionPlace(undefined), undefined);
});

test("A creation keeps the chosen placement, defers to Pi on target loss, never crosses sessions", () => {
	const group = parsePaneTree({ kind: "group", paneGroup: "a", tabs: ["chat"], active: "chat" });
	assert.ok(group?.kind === "group");
	const workspace = ids.workspace("session"),
		area = { current: null },
		from = group.paneGroup;
	for (const placement of ["tab", "bottom", "island", "right", { paneGroup: from, edge: "left" }] as const) {
		const request: Creation = { workspace, area, from, placement };
		assert.equal(destination(request, workspace, area, true), placement);
		assert.equal(destination(request, workspace, area, false), "native");
		assert.equal(destination(request, ids.workspace("other"), area, true), undefined);
		assert.equal(destination(request, workspace, { current: null }, true), undefined);
		assert.equal(destination(request, undefined, undefined, false), undefined);
	}
});
