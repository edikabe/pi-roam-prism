import { AppsIcon, RowList, SwitchRow, useMessages, useRegistry } from "@earendil-works/pi-roam/v1/web";
import { PreferenceSections } from "@earendil-works/pi-roam/v1/web/preferences";
import { useSyncExternalStore } from "react";
import { LayoutPanel } from "./focus/panel.tsx";
import { Gallery } from "./gallery/index.tsx";
import { IslandPanel } from "./islands/panel.tsx";
import { messages } from "./messages.ts";
import styles from "./panel.module.css";
import { useThemeStore } from "./store.ts";
import { levels, tuningVisible } from "./theme.ts";

export function Panel() {
	const store = useThemeStore();
	const { t } = useMessages(messages);
	const state = useSyncExternalStore(store.subscribe, store.snapshot);
	const tuning = tuningVisible(useRegistry(PreferenceSections));
	return (
		<div className={styles.panel} data-prism-panel="">
			<div className={styles.controls}>
				<Gallery
					look={state}
					enable={(enabled) => store.dispatch({ type: "enable", enabled })}
					apply={(theme) =>
						store.dispatch(state ? { type: "theme", value: theme } : { type: "enable", enabled: true, theme })
					}
				/>
				{state && (
					<>
						<fieldset className={styles.levels}>
							<legend>{t("intensity")}</legend>
							<div>
								{levels.map((value) => (
									<button
										type="button"
										key={value}
										data-prism-level={value}
										aria-pressed={state.intensity === value}
										onClick={() => store.dispatch({ type: "intensity", value })}
									>
										{t(value)}
									</button>
								))}
							</div>
						</fieldset>
						<RowList>
							<SwitchRow
								data={{ "data-prism-icons": "" }}
								Icon={AppsIcon}
								label={t("icons")}
								description={t("iconsHint")}
								checked={state.icons}
								onChange={(value) => store.dispatch({ type: "icons", value })}
							/>
						</RowList>
						<p className={styles.contrast}>{t("contrast")}</p>
					</>
				)}
			</div>
			<p className={styles.unsupported}>{t("unsupported")}</p>
			<p className={styles.note} data-prism-tuning={tuning ? "yes" : "no"}>
				{t(tuning ? "tuning" : "safe")}
			</p>
			<LayoutPanel />
			<IslandPanel theme={state?.theme} />
		</div>
	);
}
