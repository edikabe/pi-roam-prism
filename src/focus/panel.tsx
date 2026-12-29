import {
	Components,
	DockToRightIcon,
	RowList,
	SwitchRow,
	useCommandKeys,
	useMessages,
	useRegistry,
	ViewAgendaIcon,
} from "@earendil-works/pi-roam/v1/web";
import { PaneLayout } from "@earendil-works/pi-roam/v1/web/layout";
import { useSyncExternalStore } from "react";
import { messages } from "../messages.ts";
import { isDelegate } from "./grid.tsx";
import { useSettingsStore } from "./settings.ts";
import { toggleFocus, toggleIsland } from "./shortcut.ts";
export function LayoutPanel() {
	const settings = useSettingsStore();
	const { t } = useMessages(messages);
	const state = useSyncExternalStore(settings.subscribe, settings.snapshot);
	const keys = useCommandKeys(toggleFocus),
		islandKeys = useCommandKeys(toggleIsland);
	const provider = useRegistry(Components)?.get(PaneLayout.name);
	const enabled = isDelegate(provider?.value.component) && CSS.supports("selector(:has(*))");
	return (
		<section data-prism-layout="" aria-label={t("layout")}>
			<h3>{t("layout")}</h3>
			{!enabled ? (
				<p>{t("unavailable")}</p>
			) : (
				<>
					<p>{t("focusHint")}</p>
					<RowList>
						<SwitchRow
							Icon={DockToRightIcon}
							data={{ "data-prism-keep-rail": "" }}
							label={t("keepRail")}
							checked={state.keepRail}
							onChange={(on) => settings.set("keepRail", on)}
						/>
						<SwitchRow
							Icon={ViewAgendaIcon}
							data={{ "data-prism-minimal": "" }}
							label={t("minimal")}
							checked={state.minimal}
							onChange={(on) => settings.set("minimal", on)}
						/>
					</RowList>
					<details>
						<summary>{t("focusHelp")}</summary>
						<p>{t("layoutHint")}</p>
						{keys && (
							<p>
								{t("paneOnly")}
								<kbd>{keys}</kbd>
							</p>
						)}
						{islandKeys && (
							<p>
								{t("wholeIsland")}
								<kbd>{islandKeys}</kbd>
							</p>
						)}
						<p>{t("focusExit")}</p>
					</details>
				</>
			)}
		</section>
	);
}
