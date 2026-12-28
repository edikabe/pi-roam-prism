import type { PaneEdge, PaneGroupId, PaneNode, PaneSplit } from "@earendil-works/pi-roam/v1/web/layout";

// Creating a link between existing panes requires consecutive leaves of one split.
// Once composed, a frame can also include partial edges (see frames.ts).
export type Pair = { first: PaneGroupId; second: PaneGroupId; direction: PaneSplit["direction"] };
export function neighbours(tree: PaneNode): Pair[] {
	if (tree.kind === "group") return [];
	const result: Pair[] = [];
	for (const [i, node] of tree.children.entries()) {
		const next = tree.children[i + 1];
		if (node.kind === "group" && next?.kind === "group")
			result.push({ first: node.paneGroup, second: next.paneGroup, direction: tree.direction });
		if (node.kind === "split") result.push(...neighbours(node));
	}
	return result;
}
export function includes(pair: Pair, id: PaneGroupId) {
	return pair.first === id || pair.second === id;
}
export function touches(pairs: readonly Pair[], id: PaneGroupId) {
	return pairs.find((pair) => includes(pair, id));
}
export function side(pair: Pair, id: PaneGroupId): PaneEdge {
	if (pair.direction === "row") return pair.first === id ? "right" : "left";
	return pair.first === id ? "bottom" : "top";
}
export function available(edges: readonly Pair[], pairs: readonly Pair[], id: PaneGroupId) {
	return edges.filter((edge) => includes(edge, id) && !touches(pairs, edge.first) && !touches(pairs, edge.second));
}
