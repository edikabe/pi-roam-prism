import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { AddThing } from "@earendil-works/pi-roam/v1/web";
import type { SessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import type { PaneGroupId } from "@earendil-works/pi-roam/v1/web/layout";
import { useState } from "react";
import { type Creation, destination } from "./creation.ts";
import type { Placement } from "./placement.ts";
import type { Controls } from "./use-composition.ts";

export function useCreation(
	workspace: WorkspaceId | undefined,
	tabs: SessionTabs | undefined,
	controls: (id: PaneGroupId) => Controls | undefined,
) {
	const [request, setRequest] = useState<Creation>();
	const create =
		workspace && tabs?.make
			? (from: PaneGroupId, placement: Placement) => setRequest({ workspace, area: tabs.area, from, placement })
			: undefined;
	const sheet = request && (
		<AddThing
			workspace={request.workspace}
			onClose={() => setRequest(undefined)}
			onAdded={(added) => {
				setRequest(undefined);
				if (added.kind !== "thing" || !tabs) return;
				const menu = controls(request.from);
				const where = destination(request, workspace, tabs.area, !!menu && menu.accepts(request.placement));
				if (!where) return;
				const pick = { kind: "thing", thing: added.thing } as const;
				if (where === "native") tabs.open(pick);
				else menu?.open(where, pick, "created");
			}}
		/>
	);
	return { create, sheet };
}
