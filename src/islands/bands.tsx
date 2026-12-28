import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import { usePageView } from "@earendil-works/pi-roam/v1/web";
import { useSessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import { useHostedView } from "@earendil-works/pi-roam/v1/web/kit";
import { groupOf, type PaneId, type PaneLayoutProps } from "@earendil-works/pi-roam/v1/web/layout";
import { useSyncExternalStore } from "react";
import { useIslandEnvironment } from "./environment.ts";
import styles from "./islands.module.css";
import { IslandMenu } from "./menu.tsx";
import { showIslands } from "./policy.ts";
import { useIslandsStore } from "./settings.ts";
import { useComposition } from "./use-composition.ts";

// Use the public groupEnd slot to tag only our bands. Never wrap, move or recreate a pane's content.
export function useIslands(props: PaneLayoutProps, chat: PaneId | undefined, focus: boolean) {
	const store = useIslandsStore();
	const settings = useSyncExternalStore(store.subscribe, store.snapshot);
	const page = usePageView(),
		hosted = useHostedView();
	const env = useIslandEnvironment(settings.enabled && chat !== undefined);
	const enabled = showIslands(settings, {
		...env,
		session: chat !== undefined,
		focus,
		coding: page.kind === "app" && page.app.id === CodingApp,
		hosted: !!hosted,
	});
	const tabs = useSessionTabs();
	const { controls, panes } = useComposition(props, tabs, enabled);
	if (!enabled || chat === undefined) return { props, spacer: null };
	const group = groupOf(props.tree, chat);
	const groupEnd: NonNullable<PaneLayoutProps["groupEnd"]> = (id) => {
		const menu = controls(id);
		return (
			<>
				{props.groupEnd?.(id)}
				{tabs && menu && <IslandMenu controls={menu} tabs={tabs} />}
				<span
					hidden
					className={styles.flag}
					data-prism-seam={menu?.frame?.seams}
					data-conversation={(group?.active === chat && group.paneGroup === id) || undefined}
					data-clear={settings.clear || undefined}
				/>
			</>
		);
	};
	// Reserve the shared title strip even if the sidebar landmarks are ambiguous. Give Pi its
	// title-bar placement back on exit. The native grid stays at the same React position throughout.
	return {
		props: { ...props, panes, extendIntoTitleBar: undefined, groupEnd },
		spacer: (
			<span
				aria-hidden="true"
				className={styles.spacer}
				data-prism-islands=""
				data-opaque={env.opaque || undefined}
			/>
		),
	};
}
