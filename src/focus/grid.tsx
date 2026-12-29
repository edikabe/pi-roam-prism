import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import { Components, useNarrowViewport, usePageView, useRegistry } from "@earendil-works/pi-roam/v1/web";
import { useSessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import { useHostedView } from "@earendil-works/pi-roam/v1/web/kit";
import {
	groupsOf,
	type PaneLayoutProps,
	PaneShown,
	PaneTabBar,
	usePaneShown,
} from "@earendil-works/pi-roam/v1/web/layout";
import { type ComponentType, createContext, type ReactNode, useContext, useSyncExternalStore } from "react";
import { useIslands } from "../islands/bands.tsx";
import { touches } from "../islands/pairs.ts";
import { LinkLaunchers, launchers } from "../links/context.ts";
import { FocusButton } from "./button.tsx";
import styles from "./lens.module.css";
import { allowsFocus, nativeProvider, presentation, sessionGrid } from "./policy.ts";
import { useSettingsStore } from "./settings.ts";
import { selected, visiblePanes } from "./target.ts";
import { useFocus } from "./use-focus.ts";

const Nested = createContext(false);
// Keep the provider at the same position even outside Focus. Never make an
// inactive tab visible just because its group belongs to the selected island.
function Visibility({ inside, children }: { inside: boolean; children: ReactNode }) {
	const shown = usePaneShown();
	return <PaneShown value={shown && inside}>{children}</PaneShown>;
}
// Contributor labels vary with the source folder. The actual component identity is authoritative.
const delegates = new WeakSet<object>();
export function isDelegate(component: object | undefined) {
	return component !== undefined && delegates.has(component);
}
export function decorate(Native: ComponentType<PaneLayoutProps>) {
	function Frame(props: PaneLayoutProps) {
		const nested = useContext(Nested),
			tabs = useSessionTabs(),
			page = usePageView();
		const session = sessionGrid(nested, props.extendIntoTitleBar, props.focused, props.panes, tabs?.views);
		const eligible = allowsFocus({
			session,
			coding: page.kind === "app" && page.app.id === CodingApp,
			hosted: !!useHostedView(),
			narrow: useNarrowViewport(),
			supported: CSS.supports("selector(:has(*))"),
		});
		const chat = session ? tabs?.views.find((v) => v.kind === "transcript")?.pane : undefined;
		// Associations are always computed on the real tree, never the projected one.
		const layout = useIslands(props, chat);
		const { active, render, change, remember } = useFocus(props, layout.pairs, eligible ? tabs?.area : undefined);
		const settings = useSettingsStore();
		const { keepRail, minimal } = useSyncExternalStore(settings.subscribe, settings.snapshot);
		const native = nativeProvider(useRegistry(Components)?.get(PaneTabBar.name));
		const islandsVisible = !active && !!layout.extras;
		const visible = visiblePanes(props.tree, active);
		const parentShown = usePaneShown();
		const panes =
			tabs && (nested || props.extendIntoTitleBar)
				? layout.panes.map((item) => ({
						...item,
						content: <Visibility inside={parentShown && visible(item.pane)}>{item.content}</Visibility>,
					}))
				: layout.panes;
		const decorated: PaneLayoutProps = {
			...props,
			extendIntoTitleBar: islandsVisible ? undefined : props.extendIntoTitleBar,
			panes,
			groupEnd: eligible
				? (id) => {
						const group = groupsOf(props.tree).find((g) => g.paneGroup === id);
						const level = selected(active, id);
						const flags = presentation(!!level, keepRail, minimal, group?.tabs.length === 1, native);
						return (
							<>
								{/* The native + must retain its parent and slot across both toggles. */}
								{props.groupEnd && <span className={styles.nativeAdd}>{props.groupEnd(id)}</span>}
								{islandsVisible && layout.extras?.(id)}
								{active?.level === "island" && (
									<span hidden className={level ? styles.inside : styles.outside} />
								)}
								{group?.active && (
									<FocusButton
										level={level}
										paired={!!touches(layout.pairs, id)}
										{...flags}
										change={(choice) => change(id, choice)}
										remember={remember}
									/>
								)}
							</>
						);
					}
				: props.groupEnd,
		};
		return (
			<Nested.Provider value={true}>
				{islandsVisible && layout.spacer}
				<LinkLaunchers.Provider value={eligible && islandsVisible && layout.web ? launchers.register : undefined}>
					<Native {...render(decorated)} />
				</LinkLaunchers.Provider>
				{layout.sheet}
			</Nested.Provider>
		);
	}
	delegates.add(Frame);
	return Frame;
}
