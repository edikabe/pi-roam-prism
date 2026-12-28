import { CheckIcon, useMessages } from "@earendil-works/pi-roam/v1/web";
import styles from "./gallery.module.css";
import { messages } from "./messages.ts";
import { type Theme, themes } from "./theme.ts";
import art from "./themes.module.css";

export function Gallery({
	selected,
	active,
	select,
}: {
	selected: Theme;
	active: boolean;
	select: (theme: Theme) => void;
}) {
	const { t } = useMessages(messages);
	return (
		<fieldset className={styles.gallery}>
			<legend>{t("gallery")}</legend>
			<p>{t(active ? "live" : "preview")}</p>
			<div className={styles.tiles}>
				{themes.map((theme) => (
					<button
						type="button"
						key={theme}
						aria-pressed={selected === theme}
						data-prism-theme={theme}
						onClick={() => select(theme)}
					>
						<span className={art.picture} data-scene={theme} aria-hidden="true">
							{selected === theme && (
								<i>
									<CheckIcon />
								</i>
							)}
						</span>
						{t(theme)}
					</button>
				))}
			</div>
		</fieldset>
	);
}
