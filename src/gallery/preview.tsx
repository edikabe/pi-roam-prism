import { CheckIcon, useMessages } from "@earendil-works/pi-roam/v1/web";
import { type ReactNode, useState } from "react";
import { adjacent, type Theme } from "../collections.ts";
import { messages } from "../messages.ts";
import type { Appearance } from "../workshop/album.ts";
import { Favorite, Steps } from "./controls.tsx";
import styles from "./gallery.module.css";
import paint from "./preview.module.css";
import { type Mode, PreviewModes, Sample } from "./sample.tsx";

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
	look: Appearance;
	saved: boolean;
	onFavorite: () => void;
	select: (theme: Theme) => void;
	apply: () => void;
}) {
	const { t, locale } = useMessages(messages);
	const [mode, setMode] = useState<Mode>("artwork");
	const active = look?.theme === theme;
	return (
		<>
			<div className={`${styles.bar} ${paint.toolbar}`}>
				{back}
				<PreviewModes mode={mode} setMode={setMode} />
				<Favorite theme={theme} saved={saved} onToggle={onFavorite} />
			</div>
			<Sample theme={theme} label={t(theme)} intensity={look?.intensity ?? "balanced"} mode={mode} />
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
