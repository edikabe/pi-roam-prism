import { type PaneId, type PaneLayoutProps, zoomedGroup, zoomPane } from "@earendil-works/pi-roam/v1/web/layout";

// The projection is never sent to Coding. A native unzoom consumes only our temporary zoom unless
// the original tree was already zoomed. Explicit edits still belong to Coding, not to a saved snapshot.
export function project<T extends Pick<PaneLayoutProps, "tree" | "onChange">>(
	props: T,
	chat: PaneId | undefined,
	leave: () => void,
): T {
	if (chat === undefined) return props;
	return {
		...props,
		tree: zoomPane(props.tree, chat),
		onChange(edit) {
			if (edit.kind === "zoom") {
				leave();
				if (edit.pane === null && !zoomedGroup(props.tree)) return;
			}
			props.onChange(edit);
		},
	};
}
