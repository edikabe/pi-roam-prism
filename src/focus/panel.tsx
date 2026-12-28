import {
	Components,
	DockToRightIcon,
	RowList,
	SwitchRow,
	useCommandKeys,
	useMessages,
	useNarrowViewport,
	useRegistry,
	ViewAgendaIcon,
} from "@earendil-works/pi-roam/v1/web";
import { PaneLayout } from "@earendil-works/pi-roam/v1/web/layout";
import { useSyncExternalStore } from "react";
import { messages } from "../messages.ts";
import { isDelegate } from "./grid.tsx";
import styles from "./lens.module.css";
import { useSettingsStore } from "./settings.ts";
import { toggleFocus } from "./shortcut.ts";
export function LayoutPanel() {
	const settings = useSettingsStore();
	const { t } = useMessages(messages);
	const state = useSyncExternalStore(settings.subscribe, settings.snapshot);
	const keys = useCommandKeys(toggleFocus);
	const provider = useRegistry(Components)?.get(PaneLayout.name);
	const narrow = useNarrowViewport();
	const enabled = isDelegate(provider?.value.component) && CSS.supports("selector(:has(*))");
	return (
		<section className={styles.layout} data-prism-layout="" aria-label={t("layout")}>
			<div className={styles.heading}>
				<h3>{t("layout")}</h3>
				{enabled && !narrow && keys && <kbd>{keys}</kbd>}
			</div>
			<p>{narrow ? t("wideOnly") : !enabled ? t("unavailable") : t("layoutHint")}</p>
			{enabled && !narrow && (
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
						description={t("minimalHint")}
						checked={state.minimal}
						onChange={(on) => settings.set("minimal", on)}
					/>
				</RowList>
			)}
		</section>
	);
}
