import { useMessages, useNarrowViewport } from "@earendil-works/pi-roam/v1/web";
import type { PreferenceSectionProps } from "@earendil-works/pi-roam/v1/web/preferences";
import { useSyncExternalStore } from "react";
import { LayoutPanel } from "./focus/panel.tsx";
import { Adjustments } from "./gallery/adjustments.tsx";
import { Gallery } from "./gallery/index.tsx";
import { IslandPanel } from "./islands/panel.tsx";
import { messages } from "./messages.ts";
import styles from "./panel.module.css";
import { preferencePath, preferenceView, sections } from "./preferences.ts";
import { useThemeStore } from "./store.ts";

export function Panel({ piece, onPiece }: PreferenceSectionProps) {
	const store = useThemeStore();
	const { t } = useMessages(messages);
	const state = useSyncExternalStore(store.subscribe, store.snapshot);
	const { active, navigation, explainWidth } = preferenceView(piece, useNarrowViewport());
	return (
		<div className={styles.panel} data-prism-panel="">
			{navigation && (
				<nav className={styles.sections} aria-label={t("navigation")}>
					{sections.map((section) => (
						<button
							type="button"
							key={section}
							data-prism-section={section}
							aria-current={section === active ? "page" : undefined}
							onClick={() => {
								if (section !== active) onPiece(preferencePath(section), "replace");
							}}
						>
							{t(section === "themes" ? "gallery" : "workspace")}
						</button>
					))}
				</nav>
			)}
			{explainWidth && (
				<p className={styles.widthHint} data-prism-wide-only="">
					{t("wideOnly")}
				</p>
			)}
			{/* Keep the current shelf and preview when visiting Workspace. */}
			<div hidden={active !== "themes"}>
				<div className={styles.controls}>
					<Gallery
						look={state}
						enable={(enabled) => store.dispatch({ type: "enable", enabled })}
						apply={(theme) =>
							store.dispatch(state ? { type: "theme", value: theme } : { type: "enable", enabled: true, theme })
						}
					>
						<Adjustments look={state} dispatch={store.dispatch} />
					</Gallery>
				</div>
				<p className={styles.unsupported}>{t("unsupported")}</p>
			</div>
			{active === "workspace" && (
				<div className={styles.workspace}>
					<IslandPanel theme={state?.theme} />
					<LayoutPanel />
				</div>
			)}
		</div>
	);
}
