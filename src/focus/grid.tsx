import { useSessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import { groupOf, type PaneLayoutProps } from "@earendil-works/pi-roam/v1/web/layout";
import { type ComponentType, createContext, type Dispatch, type SetStateAction, useContext, useState } from "react";
import { ownsGrid } from "./policy.ts";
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
export function decorate(Native: ComponentType<PaneLayoutProps>) {
	function Frame(props: PaneLayoutProps) {
		const nested = useContext(Nested),
			tabs = useSessionTabs();
		const chat = props.focused;
		const eligible =
			chat !== undefined &&
			ownsGrid(nested, props.extendIntoTitleBar, chat, props.panes, tabs?.views) &&
			groupOf(props.tree, chat)?.active === chat;
		const single = eligible && groupOf(props.tree, chat)?.tabs.length === 1;
		const [owner, setOwner] = useState<symbol | null>(null);
		const active = eligible && owner !== null;
		const projected = project(props, active ? chat : undefined, () => setOwner(null));
		return (
			<Nested.Provider value={true}>
				<Lens.Provider value={eligible ? { owner, setOwner, single } : null}>
					<Native {...projected} />
				</Lens.Provider>
			</Nested.Provider>
		);
	}
	delegates.add(Frame);
	return Frame;
}
