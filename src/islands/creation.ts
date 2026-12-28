import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import type { SessionTabPick, SessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import type { PaneGroupId } from "@earendil-works/pi-roam/v1/web/layout";
import type { Placement } from "./placement.ts";

export type Choice = SessionTabPick | { kind: "new" };
export type Creation = { workspace: WorkspaceId; area: SessionTabs["area"]; from: PaneGroupId; placement: Placement };

export function sessionPlace(last: { kind: string; workspace: WorkspaceId } | undefined) {
	return last?.kind === SessionWorkspace.name ? last.workspace : undefined;
}

export function menuState(
	things: { kind: "ready"; rows: readonly unknown[] } | { kind: "failed" | "loading" },
	entries: number,
	make: SessionTabs["make"],
) {
	const unopened = things.kind === "ready" && things.rows.length > 0;
	return {
		unopened,
		mayMake: make !== undefined,
		empty: things.kind === "ready" && !unopened && entries === 0 && !make,
	};
}

// Creation is asynchronous. Do not retain a tree or a placement request in
// useComposition while the native sheet can still be cancelled or refused.
export function destination(
	request: Creation,
	workspace: WorkspaceId | undefined,
	area: SessionTabs["area"] | undefined,
	available: boolean,
) {
	if (request.workspace !== workspace || request.area !== area) return;
	return available ? request.placement : "native";
}
