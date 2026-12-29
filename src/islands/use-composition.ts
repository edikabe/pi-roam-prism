import type { SessionTabPick, SessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import {
	groupOf,
	groupsOf,
	type PaneGroupId,
	type PaneId,
	type PaneLayoutProps,
	zoomedGroup,
} from "@earendil-works/pi-roam/v1/web/layout";
import { useLayoutEffect, useMemo, useState } from "react";
import { acceptsDock } from "../mosaic/use-mosaic.ts";
import { connections, detach, frameAt, outside } from "./frames.ts";
import { available, neighbours, type Pair, side, touches } from "./pairs.ts";
import { openedPane, type Placement, plan, type Request } from "./placement.ts";

// Bound to this native grid, never to the global theme or a saved layout.
export function useComposition(props: PaneLayoutProps, tabs: SessionTabs | undefined, enabled: boolean) {
	const { tree, focused, onChange } = props;
	const [targets] = useState(() => new Map<PaneGroupId, HTMLElement>());
	const [links, setLinks] = useState<readonly Pair[]>([]);
	const [pending, setPending] = useState<Request & { sent?: PaneId }>();
	const edges = useMemo(() => (enabled || links.length ? neighbours(tree) : []), [enabled, links, tree]);
	const canArrange = enabled && !!tabs && !zoomedGroup(tree);
	const pairs = useMemo(() => connections(tree, links), [links, tree]);
	const pane = pending && canArrange ? openedPane(pending, tree, focused, tabs.views) : undefined;
	useLayoutEffect(() => {
		if (!pending) {
			if (pairs !== links) setLinks(pairs);
			return;
		}
		// Only the commit of this open can authorize an edit. A no-op, refused
		// open or ambiguous change never arms a later native action.
		if (!pane || (pending.sent && pending.sent !== pane)) {
			setPending(undefined);
			return;
		}
		const edits = plan(pending, tree, pane, links);
		if (edits.length && !pending.sent) {
			// Wait for the real group id minted by Pi; never replay an ignored edit.
			setPending({ ...pending, sent: pane });
			for (const edit of edits) onChange(edit);
			return;
		}
		if (!edits.length && (pending.placement === "right" || pending.placement === "bottom")) {
			const target = groupOf(tree, pane)?.paneGroup;
			// Use membership from before the split, not the temporarily broken
			// seams in this commit. The newly minted group can bridge two old ones.
			const pair = edges.find(
				(edge) =>
					edge.first === pending.from && edge.second === target && side(edge, pending.from) === pending.placement,
			);
			if (pair) setLinks(connections(tree, [...links, pair]));
		}
		setPending(undefined);
	}, [pending, pane, tree, onChange, pairs, links, edges]);
	function controls(id: PaneGroupId) {
		const group = groupsOf(tree).find((g) => g.paneGroup === id);
		if (!group || !tabs || !canArrange) return;
		const frame = frameAt(pairs, id);
		const active = group.active;
		const accepts = (placement: Placement) =>
			typeof placement !== "object" || (!touches(pairs, placement.paneGroup) && acceptsDock(targets, placement));
		return {
			id,
			targets,
			frame,
			options: available(edges, pairs, id).map((edge) => ({
				side: side(edge, id),
				join: () => setLinks([...pairs, edge]),
			})),
			unpair: () => setLinks(detach(pairs, id)),
			extract:
				active && group.tabs.length > 1
					? () => onChange({ kind: "split", pane: active, ...outside(tree, pairs, id) })
					: undefined,
			accepts,
			open(placement: Placement, pick: SessionTabPick | { kind: "part"; launch: () => void }, source?: "created") {
				const from = typeof placement === "object" ? placement.paneGroup : id;
				if (!accepts(placement)) return;
				if ("launch" in pick) pick.launch();
				else tabs.open(pick);
				setPending({
					tree,
					from,
					placement,
					kind: pick.kind,
					createdFrom: source === "created" ? focused : undefined,
				});
			},
		};
	}
	// Keep the conversation mounted under a tab, and keep the previously
	// active views while Coding places a new view on its way to a split.
	const chat = enabled ? tabs?.views.find((view) => view.kind === "transcript")?.pane : undefined;
	const panes = useMemo(() => {
		const keep = new Set(pending ? groupsOf(pending.tree).map((group) => group.active) : []);
		if (chat && (groupOf(tree, chat)?.tabs.length ?? 0) > 1) keep.add(chat);
		return keep.size
			? props.panes.map((item) => (keep.has(item.pane) ? { ...item, keepMounted: true } : item))
			: props.panes;
	}, [chat, tree, props.panes, pending]);
	return { controls, panes, pairs };
}
export type Controls = NonNullable<ReturnType<ReturnType<typeof useComposition>["controls"]>>;
