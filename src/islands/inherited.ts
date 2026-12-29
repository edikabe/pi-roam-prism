import type { KindName, PathRow, ThingListRow, WorkspaceId } from "@earendil-works/pi-roam/v1";

export type Panel = Pick<ThingListRow, "thing" | "name" | "kind">;
type Candidate = Panel & Pick<ThingListRow, "from" | "hidden" | "available" | "letIn" | "blocked" | "fixed">;

export function inheritedGroups(
	rows: readonly Candidate[],
	ancestors: readonly Pick<PathRow, "workspace" | "name">[],
	local: readonly Panel[],
	open: readonly string[],
	hasView: (kind: KindName) => boolean,
) {
	const seen = new Set(local.map((row) => row.thing));
	const panes = new Set(open);
	const groups = new Map<WorkspaceId, Panel[]>();
	for (const row of rows) {
		const { thing, from } = row;
		// Coding's area-grid uses thing:<id> even for inactive tabs. Titles need not be unique.
		if (
			!from ||
			row.hidden ||
			!row.available ||
			!row.letIn ||
			row.blocked ||
			row.fixed ||
			seen.has(thing) ||
			panes.has(`thing:${thing}`) ||
			!hasView(row.kind)
		)
			continue;
		seen.add(thing);
		const group = groups.get(from) ?? [];
		group.push(row);
		groups.set(from, group);
	}
	return ancestors.flatMap(({ workspace, name }) => {
		const panels = groups.get(workspace);
		return panels ? [{ workspace, name, panels }] : [];
	});
}
