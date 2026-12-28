import { groupsOf, type PaneGroupId, type PaneId, type PaneNode } from "@earendil-works/pi-roam/v1/web/layout";
import { members } from "../islands/frames.ts";
import type { Pair } from "../islands/pairs.ts";

export type Level = "pane" | "island";
export type Target = { level: Level; group: PaneGroupId; host: PaneId; area: object };
export function resolve(
	tree: PaneNode,
	pairs: readonly Pair[],
	target: Target | undefined,
	focused: PaneId | undefined,
	area: object | undefined,
) {
	if (!target || target.area !== area || target.host !== focused) return;
	const pane = groupsOf(tree).find((g) => g.paneGroup === target.group)?.active;
	if (!pane) return;
	const visible = target.level === "island" ? members(pairs, target.group) : new Set([target.group]);
	if (target.level === "island" && visible.size < 2) return;
	return { ...target, pane, visible };
}
export type Active = NonNullable<ReturnType<typeof resolve>>;
export function selected(active: Active | undefined, id: PaneGroupId) {
	return active?.visible.has(id) ? active.level : undefined;
}
export function visiblePanes(tree: PaneNode, active: Active | undefined) {
	const hidden = new Set<PaneId>();
	if (active?.level === "island")
		for (const group of groupsOf(tree)) {
			if (!active.visible.has(group.paneGroup)) for (const pane of group.tabs) hidden.add(pane);
		}
	return (pane: PaneId) => !hidden.has(pane);
}
