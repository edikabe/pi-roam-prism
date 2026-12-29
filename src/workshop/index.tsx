import { ArrowBackIcon, useMessages } from "@earendil-works/pi-roam/v1/web";
import { useLayoutEffect, useRef, useState } from "react";
import gallery from "../gallery/gallery.module.css";
import { messages } from "../messages.ts";
import type { Creation } from "./album.ts";
import { Editor } from "./editor.tsx";
import { geometry } from "./geometry.ts";
import { createImporter, type PhotoError, release, type Source } from "./importer.ts";
import type { Studio } from "./studio.ts";
import styles from "./workshop.module.css";

export function Workshop({ studio, close }: { studio: Studio; close: () => void }) {
	const { t } = useMessages(messages);
	const [importer] = useState(() => createImporter());
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<PhotoError>();
	const [editing, setEditing] = useState<Creation | Source>();
	const input = useRef<HTMLInputElement>(null);
	const back = useRef<HTMLButtonElement>(null);
	const pick = useRef<HTMLButtonElement>(null);
	const previous = useRef<string | null>(null);
	useLayoutEffect(() => () => importer.cancel(), [importer]);
	useLayoutEffect(() => {
		if (editing) {
			previous.current = "id" in editing ? editing.id : "";
			back.current?.focus();
			if ("canvas" in editing) return () => release(editing.canvas);
		} else if (previous.current !== null) {
			const tile = pick.current
				?.closest("section")
				?.querySelector<HTMLButtonElement>(`[data-creation="${previous.current}"]`);
			(tile ?? pick.current)?.focus();
			previous.current = null;
		}
	}, [editing]);
	async function open(file: File) {
		setBusy(true);
		setError(undefined);
		const result = await importer.load(file);
		if (!result) return;
		setBusy(false);
		if (typeof result === "string") setError(result);
		else setEditing(result);
	}
	return (
		<>
			<div className={gallery.bar}>
				<button
					type="button"
					className={gallery.back}
					data-photo-back=""
					ref={back}
					onClick={() => (editing ? setEditing(undefined) : close())}
				>
					<ArrowBackIcon />
					{t(editing ? "creations" : "gallery")}
				</button>
				<strong>{t(editing ? "workshop" : "creations")}</strong>
			</div>
			{studio.unsaved && <output className={styles.note}>{t("memoryOnly")}</output>}
			{editing ? (
				<Editor studio={studio} editing={editing} done={() => setEditing(undefined)} close={close} />
			) : (
				<>
					<fieldset
						aria-label={t("workshop")}
						className={styles.drop}
						data-photo-drop=""
						aria-busy={busy}
						onDragOver={(event) => {
							event.preventDefault();
							event.stopPropagation();
							event.dataTransfer.dropEffect = "copy";
						}}
						onDrop={(event) => {
							event.preventDefault();
							event.stopPropagation();
							const file = event.dataTransfer.files[0];
							if (file && !busy) void open(file);
						}}
					>
						<input
							hidden
							ref={input}
							type="file"
							accept="image/jpeg,image/png,image/webp"
							data-photo-file=""
							aria-label={t("choosePhoto")}
							onChange={(event) => {
								const file = event.currentTarget.files?.[0];
								event.currentTarget.value = "";
								if (file && !busy) void open(file);
							}}
						/>
						<span className={styles.poster} aria-hidden="true" />
						<h3>{t("workshop")}</h3>
						<p className={styles.note}>{t("photoIntro")}</p>
						<button
							type="button"
							className={styles.primary}
							ref={pick}
							data-photo-pick=""
							disabled={busy}
							onClick={() => input.current?.click()}
						>
							{t(busy ? "processing" : "choosePhoto")}
						</button>
						<p className={styles.note}>{t("dropPhoto")}</p>
						{error && (
							<p role="alert" className={styles.notice}>
								{t(error)} {t("formatLimit")}
							</p>
						)}
					</fieldset>
					<p className={styles.note}>{t("privacy")}</p>
					{studio.album.items.length > 0 && (
						<>
							<strong>{t("savedCreations")}</strong>
							<div className={styles.saved}>
								{studio.album.items.map((item) => (
									<button
										type="button"
										key={item.id}
										className={styles.design}
										data-creation={item.id}
										aria-label={t("editCreation", item.name)}
										aria-current={
											(studio.look?.theme === "creation" &&
												studio.look.kind === "geometry" &&
												studio.look.id === item.id) ||
											undefined
										}
										disabled={busy}
										onClick={() => setEditing(item)}
									>
										<span
											style={{ backgroundImage: `url("${geometry(item.colors, item.accent)}")` }}
											aria-hidden="true"
										/>
										{item.name}
									</button>
								))}
							</div>
						</>
					)}
				</>
			)}
		</>
	);
}
