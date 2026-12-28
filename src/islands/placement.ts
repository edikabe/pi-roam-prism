import {
	applyPaneEdit,
	groupOf,
	groupsOf,
	type PaneEdit,
	type PaneGroupId,
	type PaneId,
	type PaneNode,
	panesOf,
} from "@earendil-works/pi-roam/v1/web/layout";
import type { Dock } from "../mosaic/geometry.ts";
import { outside } from "./frames.ts";
import { neighbours, type Pair, touches } from "./pairs.ts";
export type Placement = "island" | "right" | "bottom" | "tab" | Dock;
export type Request = {
	tree: PaneNode;
	from: PaneGroupId;
	placement: Placement;
	kind: "thing" | "part";
	createdFrom?: PaneId;
};
// On return from AddThing the history step that focuses the created view may
// trail the grid update. Only in that commit, with focus still unchanged, use
// the single added thing. Never arm a later navigation or infer a private id.
export function openedPane(
	request: Request,
	tree: PaneNode,
	focused: PaneId | undefined,
	views: readonly { pane: PaneId; kind: string }[],
) {
	const candidate =
		request.createdFrom && request.createdFrom === focused && request.kind === "thing"
			? views.find((view) => !groupOf(request.tree, view.pane))?.pane
			: focused;
	return newPane(request, tree, candidate, views.find((view) => view.pane === candidate)?.kind);
}
export function newPane(request: Request, tree: PaneNode, focused: PaneId | undefined, kind: string | undefined) {
	const previous = panesOf(request.tree),
		now = panesOf(tree);
	if (
		!focused ||
		request.kind !== kind ||
		now.length !== previous.length + 1 ||
		previous.includes(focused) ||
		!now.includes(focused)
	)
		return;
	if (!groupsOf(request.tree).every((g) => g.tabs.every((pane) => groupOf(tree, pane)?.paneGroup === g.paneGroup)))
		return;
	return focused;
}
// Coding chooses its own initial destination. Only move the single new view
// requested by the user, and only if it didn't already land where requested.
export function plan(request: Request, tree: PaneNode, pane: PaneId, pairs: readonly Pair[]) {
	const edits: PaneEdit[] = [];
	const { placement, from } = request;
	const source = groupOf(tree, pane);
	if (!source || !groupsOf(tree).some((g) => g.paneGroup === from)) return edits;
	if (placement === "tab") {
		if (source.paneGroup === from) return edits;
		edits.push({ kind: "move", pane, paneGroup: from, before: null });
	} else {
		if (typeof placement === "object" && (placement.paneGroup !== from || touches(pairs, from))) return edits;
		const target =
			typeof placement === "object"
				? placement
				: placement === "island"
					? outside(request.tree, pairs, from)
					: { paneGroup: from, edge: placement };
		const before = target.edge === "left" || target.edge === "top";
		const adjacent =
			source.tabs.length === 1 &&
			neighbours(tree).find(
				(edge) =>
					edge.first === (before ? source.paneGroup : target.paneGroup) &&
					edge.second === (before ? target.paneGroup : source.paneGroup) &&
					edge.direction === (target.edge === "right" || target.edge === "left" ? "row" : "column"),
			);
		if (adjacent) {
			// Coding's first split can be asymmetric. Only Mosaic promises half
			// of the highlighted island. Never rebalance an existing neighbour.
			if (typeof placement === "object") {
				const resize: PaneEdit = { kind: "resize", ...adjacent, share: 0.5 };
				if (applyPaneEdit(tree, resize) !== tree) edits.push(resize);
			}
			return edits;
		}
		edits.push({ kind: "split", pane, ...target });
	}
	// An intermediate tab opened in another group must not change its active tab.
	const old = groupsOf(request.tree).find((g) => g.paneGroup === source.paneGroup)?.active;
	if (old && source.active === pane && source.tabs.at(-2) !== old) edits.push({ kind: "activate", pane: old });
	return edits;
}
