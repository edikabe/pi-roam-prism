import { useMessages } from "@earendil-works/pi-roam/v1/web";
import { messages } from "../messages.ts";
import { direction } from "./geometry.ts";
import styles from "./mosaic.module.css";
import type { useMosaic } from "./use-mosaic.ts";

const labels = {
	left: "dockLeft",
	right: "dockRight",
	top: "dockTop",
	bottom: "dockBottom",
	auto: "dockAuto",
} as const;
const choices = [
	["auto", ""],
	["left", "←"],
	["top", "↑"],
	["bottom", "↓"],
	["right", "→"],
] as const;
export function Chooser({ mosaic: m }: { mosaic: ReturnType<typeof useMosaic> }) {
	const { t } = useMessages(messages);
	return (
		<fieldset className={styles.chooser}>
			<legend>{t("anchor")}</legend>
			{choices.map(([key, icon]) => (
				<button
					type="button"
					key={key}
					aria-pressed={key === m.zone}
					aria-label={t(labels[key])}
					title={t(labels[key])}
					data-prism-zone={key}
					disabled={!m.box || !direction(m.box, key)}
					onClick={() => m.setZone(key)}
				>
					{icon || t("dockAuto")}
				</button>
			))}
			<output>{m.edge ? `${t(labels[m.edge])} · ${t("dockHint")}` : t("dockSmall")}</output>
		</fieldset>
	);
}
