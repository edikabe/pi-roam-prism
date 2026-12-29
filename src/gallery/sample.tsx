import { useMessages } from "@earendil-works/pi-roam/v1/web";
import type { CSSProperties } from "react";
import { messages } from "../messages.ts";
import type { Intensity, Theme } from "../theme.ts";
import art from "../themes.module.css";
import paint from "./preview.module.css";

const modes = ["artwork", "dark", "light"] as const;
export type Mode = (typeof modes)[number];
export function PreviewModes({ mode, setMode }: { mode: Mode; setMode: (mode: Mode) => void }) {
	const { t } = useMessages(messages);
	return (
		<fieldset aria-label={t("previewMode")} className={paint.modes}>
			{modes.map((m) => (
				<button type="button" key={m} data-prism-mode={m} aria-pressed={mode === m} onClick={() => setMode(m)}>
					{t(m)}
				</button>
			))}
		</fieldset>
	);
}
export function Sample({
	theme,
	label,
	intensity,
	mode,
	style,
}: {
	theme: Theme | "creation";
	label: string;
	intensity: Intensity;
	mode: Mode;
	style?: CSSProperties;
}) {
	const { t } = useMessages(messages);
	return (
		<div
			data-preview={intensity}
			data-scene={theme}
			style={style}
			data-mode={mode}
			aria-hidden="true"
			className={`${paint.preview} ${art.picture}`}
		>
			{mode !== "artwork" && (
				<div className={paint.example}>
					<div>
						<b>{t("title")}</b>
						<span>{label}</span>
					</div>
					<div>
						<b>{t("previewChat")}</b>
						<i>{t("previewQuestion")}</i>
						<strong>{label}</strong>
						{t("previewAnswer")}
					</div>
				</div>
			)}
		</div>
	);
}
