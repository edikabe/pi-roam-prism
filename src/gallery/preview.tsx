import { CheckIcon, useMessages } from "@earendil-works/pi-roam/v1/web";
import { type ReactNode, useState } from "react";
import { adjacent, type Theme } from "../collections.ts";
import { messages } from "../messages.ts";
import type { State } from "../theme.ts";
import art from "../themes.module.css";
import { Favorite, Steps } from "./controls.tsx";
import styles from "./gallery.module.css";
import paint from "./preview.module.css";

const modes = ["artwork", "dark", "light"] as const;
export function Preview({
	back,
	theme,
	items,
	look,
	saved,
	onFavorite,
	select,
	apply,
}: {
	back: ReactNode;
	theme: Theme;
	items: readonly Theme[];
	look: State;
	saved: boolean;
	onFavorite: () => void;
	select: (theme: Theme) => void;
	apply: () => void;
}) {
	const { t, locale } = useMessages(messages);
	const [mode, setMode] = useState<(typeof modes)[number]>("artwork");
	const active = look?.theme === theme;
	return (
		<>
			<div className={`${styles.bar} ${paint.toolbar}`}>
				{back}
				<fieldset aria-label={t("previewMode")} className={paint.modes}>
					{modes.map((m) => (
						<button
							type="button"
							key={m}
							data-prism-mode={m}
							aria-pressed={mode === m}
							onClick={() => setMode(m)}
						>
							{t(m)}
						</button>
					))}
				</fieldset>
				<Favorite theme={theme} saved={saved} onToggle={onFavorite} />
			</div>
			<div
				data-preview={look?.intensity ?? "balanced"}
				data-scene={theme}
				data-mode={mode}
				aria-hidden="true"
				className={`${paint.preview} ${art.picture}`}
			>
				{mode !== "artwork" && (
					<div className={paint.example}>
						<div>
							<b>{t("title")}</b>
							<span>{t(theme)}</span>
						</div>
						<div>
							<b>{t("previewChat")}</b>
							<i>{t("previewQuestion")}</i>
							<strong>{t(theme)}</strong>
							{t("previewAnswer")}
						</div>
					</div>
				)}
			</div>
			<div className={`${styles.bar} ${paint.toolbar}`}>
				<strong aria-live="polite">
					{t(theme)}{" "}
					{items.length > 1 && (
						<small>
							{(items.indexOf(theme) + 1).toLocaleString(locale)} / {items.length.toLocaleString(locale)}
						</small>
					)}
				</strong>
				{items.length > 1 && <Steps kind="theme" step={(direction) => select(adjacent(items, theme, direction))} />}
				<button type="button" className={paint.apply} data-prism-apply={theme} disabled={active} onClick={apply}>
					{active ? (
						<>
							<CheckIcon />
							{t("current")}
						</>
					) : (
						t(look ? "replaceTheme" : "enable", t(theme))
					)}
				</button>
			</div>
		</>
	);
}
