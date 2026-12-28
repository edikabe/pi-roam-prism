import {
	type PaneGroupId,
	type PaneId,
	type PaneLayoutProps,
	type PaneNode,
	zoomedGroup,
	zoomPane,
} from "@earendil-works/pi-roam/v1/web/layout";

// The projection is never sent to Coding. A native unzoom consumes only our temporary zoom unless
// the original tree was already zoomed. Explicit edits still belong to Coding, not to a saved snapshot.
export function project<T extends Pick<PaneLayoutProps, "tree" | "onChange">>(
	props: T,
	pane: PaneId | undefined,
	leave: () => void,
): T {
	if (pane === undefined) return props;
	return {
		...props,
		tree: zoomPane(props.tree, pane),
		onChange(edit) {
			if (edit.kind === "zoom") {
				leave();
				if (edit.pane === null && !zoomedGroup(props.tree)) return;
			}
			props.onChange(edit);
		},
	};
}

// A projection only: keep every group, child index and portal parent. Hidden
// branches still need a positive share in a valid Pi tree. Give them a weight
// below pixel precision; CSS removes their boxes and adjoining separators.
export function islandTree(tree: PaneNode, visible: ReadonlySet<PaneGroupId>): PaneNode {
	function visit(node: PaneNode): PaneNode | undefined {
		if (node.kind === "group") return visible.has(node.paneGroup) ? node : undefined;
		const kept = node.children.map(visit);
		if (!kept.some(Boolean)) return;
		const weights = node.sizes.map((size, i) => (kept[i] ? size : Number.EPSILON));
		const total = weights.reduce((sum, w) => sum + w, 0);
		return {
			...node,
			children: node.children.map((child, i) => kept[i] ?? child),
			sizes: weights.map((w) => w / total),
		};
	}
	return visit(zoomPane(tree, null)) ?? tree;
}
