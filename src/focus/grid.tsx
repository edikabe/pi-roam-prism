import { useSessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import { groupOf, type PaneLayoutProps } from "@earendil-works/pi-roam/v1/web/layout";
import { type ComponentType, createContext, type Dispatch, type SetStateAction, useContext, useState } from "react";
import { useIslands } from "../islands/bands.tsx";
import type { IslandStore } from "../islands/settings.ts";
import { sessionGrid } from "./policy.ts";
import { project } from "./projection.ts";

const Nested = createContext(false);
export const Lens = createContext<{
	single: boolean;
	owner: symbol | null;
	setOwner: Dispatch<SetStateAction<symbol | null>>;
} | null>(null);
// Contributor labels vary with the source folder. The actual component identity is authoritative.
const delegates = new WeakSet<object>();
export function isDelegate(component: object | undefined) {
	return component !== undefined && delegates.has(component);
}
export function decorate(Native: ComponentType<PaneLayoutProps>, islands: IslandStore) {
	function Frame(props: PaneLayoutProps) {
		const nested = useContext(Nested),
			tabs = useSessionTabs();
		const session = sessionGrid(nested, props.extendIntoTitleBar, props.focused, props.panes, tabs?.views);
		const chat = session ? tabs?.views.find((v) => v.kind === "transcript")?.pane : undefined;
		const eligible = chat !== undefined && chat === props.focused && groupOf(props.tree, chat)?.active === chat;
		const single = eligible && groupOf(props.tree, chat)?.tabs.length === 1;
		const [owner, setOwner] = useState<symbol | null>(null);
		const active = eligible && owner !== null;
		const projected = project(props, active ? chat : undefined, () => setOwner(null));
		const layout = useIslands(islands, projected, chat, active);
		return (
			<Nested.Provider value={true}>
				<Lens.Provider value={eligible ? { owner, setOwner, single } : null}>
					{layout.spacer}
					<Native {...layout.props} />
				</Lens.Provider>
			</Nested.Provider>
		);
	}
	delegates.add(Frame);
	return Frame;
}
