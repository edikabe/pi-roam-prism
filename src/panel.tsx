import {
	AppsIcon,
	AutoAwesomeIcon,
	RowList,
	SwitchRow,
	useMessages,
	useRegistry,
} from "@earendil-works/pi-roam/v1/web";
import { PreferenceSections } from "@earendil-works/pi-roam/v1/web/preferences";
import { useSyncExternalStore } from "react";
import { messages } from "./messages.ts";
import styles from "./panel.module.css";
import type { Store } from "./store.ts";
import { levels, tuningVisible } from "./theme.ts";

export function Panel({ store }: { store: Store }) {
	const { t } = useMessages(messages);
	const state = useSyncExternalStore(store.subscribe, store.snapshot);
	const tuning = tuningVisible(useRegistry(PreferenceSections));
	return (
		<div className={styles.panel} data-prism-panel="">
			<div className={styles.landscape} data-preview={state?.intensity ?? "balanced"}>
				<div className={styles.glass}>
					<span>{t("theme")}</span>
					<span className={styles.swatches} aria-hidden="true">
						<i />
						<i />
						<i />
					</span>
				</div>
			</div>
			<div className={styles.controls}>
				<RowList>
					<SwitchRow
						data={{ "data-prism-enable": "" }}
						Icon={AutoAwesomeIcon}
						label={t("enable")}
						description={t("hint")}
						checked={!!state}
						onChange={(enabled) => store.dispatch({ type: "enable", enabled })}
					/>
				</RowList>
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
		</div>
	);
}
