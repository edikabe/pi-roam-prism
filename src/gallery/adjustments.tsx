import { AppsIcon, RowList, SwitchRow, useMessages, useRegistry } from "@earendil-works/pi-roam/v1/web";
import { PreferenceSections } from "@earendil-works/pi-roam/v1/web/preferences";
import { messages } from "../messages.ts";
import { type Action, levels, tuningVisible } from "../theme.ts";
import type { Appearance } from "../workshop/album.ts";
import styles from "./adjustments.module.css";

export function Adjustments({ look, dispatch }: { look: Appearance; dispatch: (action: Action) => void }) {
	const { t } = useMessages(messages);
	const tuning = tuningVisible(useRegistry(PreferenceSections));
	if (!look) return null;
	return (
		<div className={styles.adjustments}>
			<fieldset className={styles.levels}>
				<legend>{t("intensity")}</legend>
				<div>
					{levels.map((value) => (
						<button
							type="button"
							key={value}
							data-prism-level={value}
							aria-pressed={look.intensity === value}
							onClick={() => dispatch({ type: "intensity", value })}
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
					checked={look.icons}
					onChange={(value) => dispatch({ type: "icons", value })}
				/>
			</RowList>
			<p className={styles.contrast}>{t("contrast")}</p>
			{tuning && <p data-prism-tuning="yes">{t("tuning")}</p>}
		</div>
	);
}
