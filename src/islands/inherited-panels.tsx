import type { PathRow, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { useMessages, useRegistry, useThings } from "@earendil-works/pi-roam/v1/web";
import type { SessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import { ThingPages } from "@earendil-works/pi-roam/v1/web/kit";
import type { ReactNode } from "react";
import { messages } from "../messages.ts";
import { inheritedGroups, type Panel } from "./inherited.ts";

const above = { from: "above" } as const;
export function InheritedPanels({
	workspace,
	ancestors,
	tabs,
	renderPanel,
	empty,
}: {
	workspace: WorkspaceId;
	ancestors: readonly PathRow[];
	tabs: SessionTabs;
	renderPanel: (row: Panel) => ReactNode;
	empty: boolean;
}) {
	const { t } = useMessages(messages);
	const list = useThings(workspace, above);
	const pages = useRegistry(ThingPages);
	if (list.kind === "failed") return <p aria-live="polite">{t("inheritedFailed")}</p>;
	if (list.kind === "loading" || !pages) return null;
	const groups =
		list.kind === "ready"
			? inheritedGroups(
					list.rows,
					ancestors,
					tabs.things.kind === "ready" ? tabs.things.rows : [],
					tabs.views.filter((v) => v.kind === "thing").map((v) => v.pane),
					(kind) => !!pages.get(kind)?.value.views.length,
				)
			: [];
	if (!groups.length) return empty ? <p>{t("noViews")}</p> : null;
	return groups.map(({ workspace, name, panels }) => (
		<section key={workspace} data-prism-source={workspace} aria-label={t("inheritedFrom", name)}>
			<p>{t("inheritedFrom", name)}</p>
			{panels.map(renderPanel)}
		</section>
	));
}
