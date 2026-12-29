import {
	AppsIcon,
	AutoAwesomeIcon,
	Components,
	RowList,
	SwitchRow,
	useMessages,
	useRegistry,
} from "@earendil-works/pi-roam/v1/web";
import { PaneLayout } from "@earendil-works/pi-roam/v1/web/layout";
import { useSyncExternalStore } from "react";
import { isDelegate } from "../focus/grid.tsx";
import { messages } from "../messages.ts";
import type { Theme } from "../theme.ts";
import { useIslandEnvironment } from "./environment.ts";
import styles from "./panel.module.css";
import { useIslandsStore } from "./settings.ts";
export function IslandPanel({ theme }: { theme: Theme | undefined }) {
	const store = useIslandsStore();
	const { t } = useMessages(messages),
		state = useSyncExternalStore(store.subscribe, store.snapshot);
	const { reason, opaque, nativeTabs, desktop } = useIslandEnvironment();
	const provider = useRegistry(Components)?.get(PaneLayout.name);
	const available = nativeTabs && isDelegate(provider?.value.component);
	return (
		<section className={styles.panel} data-prism-island-panel="" aria-label={t("islands")}>
			<h3>{t("islands")}</h3>
			{reason || !available ? (
				<p>{t(reason ?? "islandUnavailable")}</p>
			) : (
				<>
					<RowList>
						<SwitchRow
							data={{ "data-prism-island-enable": "" }}
							Icon={AppsIcon}
							label={t("islandEnable")}
							description={t("islandHint")}
							checked={state.enabled}
							onChange={(on) => store.set("enabled", on)}
						/>
					</RowList>
					{state.enabled && (
						<>
							<p>{t("composeHint")}</p>
							{desktop && <p data-prism-links-hint="">{t("linksHint")}</p>}
							{opaque ? (
								<p>{t("islandOpaque")}</p>
							) : (
								<RowList>
									<SwitchRow
										data={{ "data-prism-clear": "" }}
										Icon={AutoAwesomeIcon}
										label={t("clear")}
										description={t(theme ? "clearHint" : "clearNoTheme")}
										checked={state.clear}
										onChange={(on) => store.set("clear", on)}
									/>
								</RowList>
							)}
						</>
					)}
				</>
			)}
		</section>
	);
}
