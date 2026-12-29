import { useMessages } from "@earendil-works/pi-roam/v1/web";
import { useEffect, useMemo, useState } from "react";
import { type Mode, PreviewModes, Sample } from "../gallery/sample.tsx";
import { messages } from "../messages.ts";
import { levels } from "../theme.ts";
import type { Creation } from "./album.ts";
import { artwork } from "./artwork.ts";
import { renderPhoto } from "./image.ts";
import type { Source } from "./importer.ts";
import { SaveDesign } from "./save-design.tsx";
import type { Studio } from "./studio.ts";
import styles from "./workshop.module.css";

const treatments = ["photo", "print", "geometry"] as const;
type Treatment = (typeof treatments)[number];

// Delay expensive encodes while the slider is moving. Don't allow an action
// to apply a previous framing while the next one is being calculated.
function useFraming(source: Source | undefined) {
	const [frame, setFrame] = useState(source?.frame);
	const [offset, setOffset] = useState(50);
	const [rendered, setRendered] = useState(50);
	const [failed, setFailed] = useState(false);
	useEffect(() => {
		if (!source || offset === rendered) return;
		const timer = window.setTimeout(() => {
			try {
				setFrame(offset === 50 ? source.frame : renderPhoto(source.canvas, offset));
				setRendered(offset);
				setFailed(false);
			} catch {
				setOffset(rendered);
				setFailed(true);
			}
		}, 100);
		return () => window.clearTimeout(timer);
	}, [source, offset, rendered]);
	return { frame, offset, setOffset, failed, pending: offset !== rendered };
}

type EditorProps = { studio: Studio; editing: Creation | Source; done: () => void; close: () => void };
export function Editor({ studio, editing, done, close }: EditorProps) {
	const { t, locale } = useMessages(messages);
	const item = "id" in editing ? editing : undefined;
	const source = "canvas" in editing ? editing : undefined;
	const { frame, offset, setOffset, failed, pending } = useFraming(source);
	const [kind, setKind] = useState<Treatment>(item ? "geometry" : "photo");
	const [mode, setMode] = useState<Mode>("artwork");
	const [intensity, setIntensity] = useState(item?.intensity ?? studio.look?.intensity ?? "balanced");
	const [selected, setSelected] = useState<number>();
	const [name, setName] = useState(item?.name ?? "");
	const palette = item ?? frame;
	const colors = palette?.colors;
	const accent = selected ?? palette?.accent ?? 0;
	const image = kind === "geometry" ? undefined : frame?.[kind];
	const paint = useMemo(
		() => (colors ? artwork({ colors, accent, intensity, image }) : undefined),
		[colors, accent, intensity, image],
	);
	if (!colors) return <p role="alert">{t("photoInvalid")}</p>;
	function applyTemporary() {
		if (!colors || !image || kind === "geometry" || pending) return;
		studio.controller.applyTemporary({ kind, colors, accent, intensity, image });
		close();
	}
	return (
		<div className={styles.editor} data-photo-editor={kind}>
			{source && (
				<fieldset className={`${styles.options} ${styles.treatments}`} aria-label={t("photoStyle")}>
					{treatments.map((v) => (
						<button
							type="button"
							data-photo-style={v}
							key={v}
							aria-pressed={kind === v}
							onClick={() => setKind(v)}
						>
							{t(v)}
						</button>
					))}
				</fieldset>
			)}
			<div className={styles.stage}>
				<Sample theme="creation" label={item?.name ?? t(kind)} mode={mode} intensity={intensity} style={paint} />
				<PreviewModes mode={mode} setMode={setMode} />
				{source && kind !== "geometry" && Math.abs(source.canvas.width / source.canvas.height - 16 / 9) > 0.01 && (
					<div className={styles.crop}>
						<label>
							{t("crop")}
							<input
								type="range"
								min={0}
								max={100}
								data-photo-crop=""
								value={offset}
								onChange={(event) => setOffset(event.currentTarget.valueAsNumber)}
							/>
						</label>
						<button type="button" onClick={() => setOffset(50)}>
							{t("center")}
						</button>
					</div>
				)}
				{failed && (
					<p role="alert" className={styles.notice}>
						{t("photoInvalid")}
					</p>
				)}
			</div>
			<div className={styles.settings}>
				<fieldset className={styles.swatches}>
					<legend>
						{t("accentColor")} <code>{colors[accent].toUpperCase()}</code>
					</legend>
					{colors.map((color, i) => (
						<button
							type="button"
							key={`${color}-${i.toLocaleString(locale)}`}
							data-photo-color={i}
							style={{ backgroundColor: color }}
							aria-pressed={i === accent}
							aria-label={t("chooseAccent", color)}
							title={color}
							onClick={() => setSelected(i)}
						/>
					))}
				</fieldset>
				<fieldset className={styles.options}>
					<legend>{t("intensity")}</legend>
					{levels.map((v) => (
						<button
							key={v}
							type="button"
							data-photo-level={v}
							aria-pressed={v === intensity}
							onClick={() => setIntensity(v)}
						>
							{t(v)}
						</button>
					))}
				</fieldset>
				{kind === "geometry" ? (
					<SaveDesign
						studio={studio}
						item={item}
						draft={{ colors, accent, intensity, name }}
						pending={pending}
						onName={setName}
						done={done}
						close={close}
					/>
				) : (
					<>
						<p className={styles.note}>{t("temporaryInfo")}</p>
						<button
							type="button"
							data-photo-temporary=""
							className={styles.primary}
							disabled={pending || !image}
							onClick={applyTemporary}
						>
							{t("temporaryUse")}
						</button>
					</>
				)}
			</div>
		</div>
	);
}
