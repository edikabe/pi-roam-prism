import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { type PaneEdit, parsePaneTree, zoomedGroup, zoomPane } from "@earendil-works/pi-roam/v1/web/layout";
import {
	allowsFocus,
	allowsSidebarFocus,
	dismiss,
	nativeProvider,
	presentation,
	registration,
	sessionGrid,
} from "../src/focus/policy.ts";
import { project } from "../src/focus/projection.ts";
import { defaults } from "../src/focus/settings.ts";
import { optionStore } from "../src/options.ts";
import { memorySlot } from "./memory-slot.ts";

const eligible = { coding: true, narrow: false, hosted: false, supported: true, session: true };
test("Focus only applies to the desktop session in Coding", () => {
	assert.ok(allowsFocus(eligible));
	for (const [key, value] of Object.entries(eligible))
		assert.equal(allowsFocus({ ...eligible, [key]: !value }), false, key);
});
test("Respect consumed, composing, modified, held and unrelated keys", () => {
	const sample = {
		key: "Escape",
		keyCode: 27,
		isComposing: false,
		repeat: false,
		defaultPrevented: false,
		altKey: false,
		metaKey: false,
		ctrlKey: false,
		shiftKey: false,
	};
	assert.ok(dismiss(sample));
	assert.ok(!dismiss({ ...sample, keyCode: 229 }));
	assert.ok(!dismiss({ ...sample, key: "Tab" }));
	for (const k of Object.keys(sample).filter((k) => k !== "key" && k !== "keyCode"))
		assert.ok(!dismiss({ ...sample, [k]: true }), k);
});

test("Never delegate to another plugin or to a replacement", () => {
	assert.ok(nativeProvider({ plugin: "layout", value: {} }));
	assert.ok(nativeProvider({ plugin: "pi.layout", value: {} }));
	assert.ok(!nativeProvider(undefined));
	assert.ok(!nativeProvider({ plugin: "layout", value: { replaces: true } }));
	assert.ok(!nativeProvider({ plugin: "other", value: {} }));
});
test("Only the complete, focused, top-level Coding grid belongs to Prism", () => {
	const views = [
		{ pane: "a", kind: "transcript", shown: true },
		{ pane: "b", kind: "thing", shown: false },
	];
	assert.ok(sessionGrid(false, true, "a", views.toReversed(), views));
	assert.ok(
		!sessionGrid(
			false,
			true,
			"a",
			views,
			views.map((v) => ({ ...v, kind: "transcript" })),
		),
	);
	assert.ok(
		!sessionGrid(
			false,
			true,
			"a",
			views,
			views.map((v) => ({ ...v, shown: true })),
		),
	);
	for (const panes of [[], [views[0]], [views[0], views[0]], [views[0], { pane: "c" }]])
		assert.ok(!sessionGrid(false, true, "a", panes, views));
	assert.ok(!sessionGrid(true, true, "a", views, views));
	assert.ok(!sessionGrid(false, undefined, "a", views, views));
	assert.ok(!sessionGrid(false, true, "b", views, views));
	assert.ok(!sessionGrid(false, true, undefined, views, views));
	assert.ok(!sessionGrid(false, true, "a", views, undefined));
	assert.ok(!sessionGrid(false, true, "a", views, [views[0], views[0]]));
	assert.ok(
		!sessionGrid(
			false,
			true,
			"a",
			views,
			views.map((v) => ({ ...v, shown: false })),
		),
	);
});
test("Focus options are independent, idempotent and initially disabled for a new user", () => {
	const a = optionStore(memorySlot(defaults));
	let calls = 0;
	const remove = a.subscribe(() => calls++);
	const initial = a.snapshot();
	a.set("keepRail", false);
	assert.equal(initial, a.snapshot());
	a.set("keepRail", true);
	a.set("keepRail", true);
	assert.equal(calls, 1);
	remove();
	a.set("minimal", true);
	assert.equal(calls, 1);
	assert.deepEqual(a.snapshot(), { keepRail: true, minimal: true });
	assert.deepEqual(optionStore(memorySlot(defaults)).snapshot(), initial);
});
test("Hiding is opt-in. Never hide a shared tab bar or another provider’s bar", () => {
	for (const active of [false, true])
		for (const keep of [false, true])
			for (const minimal of [false, true])
				for (const single of [false, true])
					for (const native of [false, true]) {
						const view = presentation(active, keep, minimal, single, native);
						assert.equal(view.hideRail, active && !keep);
						assert.equal(view.hideBand, [active, minimal, single, native].every(Boolean));
					}
});

test("Native edits survive the transient projection of a multi-level split; no zoom is saved", () => {
	const group = (name: string) => ({ kind: "group", paneGroup: name, tabs: [name], active: name, pending: null });
	const tree = parsePaneTree({
		kind: "split",
		direction: "row",
		sizes: [0.6, 0.4],
		children: [
			group("chat"),
			{ kind: "split", direction: "column", sizes: [0.5, 0.5], children: [group("a"), group("b")] },
		],
	});
	assert.ok(tree?.kind === "split" && tree.children[0].kind === "group");
	const chat = tree.children[0].active;
	assert.ok(chat);
	const original = structuredClone(tree);
	const changes: PaneEdit[] = [];
	let exits = 0;
	const leave = () => {
		exits++;
	};
	const props = {
		tree,
		onChange: (edit: PaneEdit) => {
			changes.push(edit);
		},
	};
	assert.equal(project(props, undefined, leave), props);
	const focused = project(props, chat, leave);
	assert.equal(zoomedGroup(focused.tree)?.active, chat);
	assert.deepEqual(tree, original);
	assert.equal(changes.length, 0);
	focused.onChange({ kind: "keep", pane: chat });
	assert.deepEqual(changes, [{ kind: "keep", pane: chat }]);
	assert.equal(exits, 0);
	focused.onChange({ kind: "zoom", pane: null });
	assert.equal(exits, 1);
	assert.equal(changes.length, 1);
	const prior = { ...props, tree: zoomPane(tree, chat) };
	const already = project(prior, chat, leave);
	assert.equal(already.tree, prior.tree);
	already.onChange({ kind: "zoom", pane: null });
	assert.equal(exits, 2);
	assert.deepEqual(changes.at(-1), { kind: "zoom", pane: null });
});

test("Installation is one-shot and fails closed on late startup, rechecks and competing providers", () => {
	assert.equal(registration(undefined, "v1", false, true, false), "install");
	assert.equal(registration(undefined, "v1", false, true, true), "skip");
	assert.equal(registration(undefined, "v1", false, false, false), "skip");
	assert.equal(registration("v1", "v1", true, false, true), "skip");
	assert.equal(registration("v1", "v2", true, false, true), "withdraw");
	assert.equal(registration("v1", "v2", false, false, true), "skip");
	assert.equal(registration("v1", "v2", false, true, false), "skip");
});

test("The existing pane binding keeps its id; the island has an independent command", async () => {
	const { toggleFocus, toggleIsland } = await import("../src/focus/shortcut.ts");
	assert.equal(toggleFocus.id, "edikabe.prism.toggle-focus");
	assert.deepEqual(toggleFocus.keys, ["mod+shift+f"]);
	assert.notEqual(toggleIsland.id, toggleFocus.id);
	assert.deepEqual(toggleIsland.keys, ["mod+alt+f"]);
});

test("Focus alignment uses the public band and pushes only the complete control to the end", () => {
	const css = readFileSync(new URL("../src/focus/lens.module.css", import.meta.url), "utf8");
	assert.match(css, /\[data-pane-tabs\] > :has\(> \.controls\)\s*\{[^}]*flex-grow:\s*1;/);
	assert.match(css, /\n\.controls\s*\{[^}]*margin-inline:\s*auto\s+[\d.]+rem;/);
	assert.doesNotMatch(css, /data-pane-group-(end|menu)/);
});

test("Sidebar Focus requires a supported full desktop session", () => {
	const ok = { session: true, narrow: false, hosted: false, supported: true };
	assert.ok(allowsSidebarFocus(ok));
	for (const key of Object.keys(ok) as (keyof typeof ok)[])
		assert.equal(allowsSidebarFocus({ ...ok, [key]: !ok[key] }), false, key);
});
