import { groupsOf, type PaneGroupId, type PaneNode } from "@earendil-works/pi-roam/v1/web/layout";
import { includes, type Pair, side, touches } from "./pairs.ts";

// A link records membership, not a fixed cut. When Pi flattens A | B into
// A | C | B, or splits B vertically, A, B and C still share a frame.
function members(links: readonly Pair[], start: PaneGroupId) {
	const reached = new Set([start]);
	for (const id of reached) {
		for (const link of links) {
			if (link.first === id) reached.add(link.second);
			else if (link.second === id) reached.add(link.first);
		}
	}
	return reached;
}

type Bounds = { left: number; right: number; top: number; bottom: number };
// Compute in tree space, independent of pixels, gutters, zoom and sidebar size.
// Pass the exact same boundary to both siblings to avoid rounding gaps.
function measure(node: PaneNode, box: Bounds, out: Map<PaneGroupId, Bounds>) {
	if (node.kind === "group") {
		out.set(node.paneGroup, box);
		return;
	}
	const row = node.direction === "row";
	const low = row ? "left" : "top",
		high = row ? "right" : "bottom";
	let start = box[low];
	const span = box[high] - box[low];
	for (const [i, child] of node.children.entries()) {
		const end = i === node.children.length - 1 ? box[high] : start + span * node.sizes[i];
		measure(child, { ...box, [low]: start, [high]: end }, out);
		start = end;
	}
}
function contact(first: PaneGroupId, a: Bounds, second: PaneGroupId, b: Bounds): Pair | undefined {
	// A shared corner is not a shared side. Require positive overlap, including
	// along unequal branches of a T where one panel faces multiple others.
	if (a.right === b.left && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1e-9)
		return { first, second, direction: "row" };
	if (a.bottom === b.top && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1e-9)
		return { first, second, direction: "column" };
}
export function connections(tree: PaneNode, links: readonly Pair[]): readonly Pair[] {
	if (!links.length) return links;
	const boxes = new Map<PaneGroupId, Bounds>();
	measure(tree, { left: 0, top: 0, right: 1, bottom: 1 }, boxes);
	const result: Pair[] = [];
	const seen = new Set<PaneGroupId>();
	for (const { first } of links) {
		if (seen.has(first)) continue;
		const frame = members(links, first);
		for (const id of frame) seen.add(id);
		// Tree order is left-to-right or top-to-bottom for any pair of neighbours.
		const cells = [...boxes].filter(([id]) => frame.has(id));
		for (const [i, [id, a]] of cells.entries()) {
			for (let j = i + 1; j < cells.length; j++) {
				const [other, b] = cells[j];
				const edge = contact(id, a, other, b);
				if (edge) result.push(edge);
			}
		}
	}
	return result.length === links.length &&
		result.every(
			(edge, i) =>
				edge.first === links[i].first && edge.second === links[i].second && edge.direction === links[i].direction,
		)
		? links
		: result;
}
export function frameAt(links: readonly Pair[], id: PaneGroupId) {
	const edges = links.filter((link) => includes(link, id));
	if (!edges.length) return;
	const seams = new Set(edges.map((edge) => side(edge, id)));
	return { seams: [...seams].join(" "), multiple: members(links, id).size > 2 };
}
export function detach(links: readonly Pair[], id: PaneGroupId) {
	return links.filter((link) => !includes(link, id));
}
// New independent islands and extracted tabs go outside the frame. The final
// member in tree order has neither a right nor a lower neighbour in the frame.
export function outside(tree: PaneNode, links: readonly Pair[], id: PaneGroupId) {
	const frame = members(links, id);
	if (frame.size === 1) return { paneGroup: id, edge: "right" } as const;
	const last =
		groupsOf(tree)
			.filter((g) => frame.has(g.paneGroup))
			.at(-1)?.paneGroup ?? id;
	const link = touches(links, last);
	return { paneGroup: last, edge: link?.direction === "column" ? "bottom" : "right" } as const;
}
