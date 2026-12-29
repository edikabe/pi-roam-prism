import { useMessages } from "@earendil-works/pi-roam/v1/web";
import { useLayoutEffect, useRef, useState } from "react";
import { messages } from "../messages.ts";
import { type Creation, type Draft, maxCreations, maxName, validName } from "./album.ts";
import type { Studio } from "./studio.ts";
import styles from "./workshop.module.css";

type Props = {
	studio: Studio;
	item?: Creation;
	draft: Draft;
	pending: boolean;
	onName: (name: string) => void;
	done: () => void;
	close: () => void;
};
// Only the generated design reaches this form. Keep the draft name in the
// editor so changing treatments and coming back doesn't lose it.
export function SaveDesign({ studio, item, draft, pending, onName, done, close }: Props) {
	const { t } = useMessages(messages);
	const { name, intensity, accent } = draft;
	const [problem, setProblem] = useState<"nameError" | "saveError">();
	const [confirm, setConfirm] = useState(false);
	const field = useRef<HTMLInputElement>(null);
	const cancel = useRef<HTMLButtonElement>(null);
	const remove = useRef<HTMLButtonElement>(null);
	const confirming = useRef(false);
	useLayoutEffect(() => {
		if (confirm) cancel.current?.focus();
		else if (confirming.current) remove.current?.focus();
		confirming.current = confirm;
	}, [confirm]);
	const full = !item && studio.album.items.length >= maxCreations;
	const active = item && item.id === studio.album.active?.id;
	const same = item && name.trim() === item.name && intensity === item.intensity && accent === item.accent;
	const applied =
		same &&
		!studio.unsaved &&
		studio.look?.theme === "creation" &&
		studio.look.kind === "geometry" &&
		studio.look.id === item?.id;
	function save(apply: boolean) {
		if (pending) return;
		if (!validName(name)) {
			setProblem("nameError");
			field.current?.focus();
			return;
		}
		if (!studio.controller.save({ ...draft, id: item?.id }, apply)) {
			setProblem("saveError");
			return;
		}
		if (apply) close();
		else done();
	}
	if (full) return <output className={styles.notice}>{t("creationLimit")}</output>;
	return (
		<>
			<label className={styles.name}>
				{t("creationName")}
				<input
					type="text"
					ref={field}
					data-photo-name=""
					autoComplete="off"
					placeholder={t("creationExample")}
					value={name}
					maxLength={maxName}
					aria-invalid={problem === "nameError"}
					onChange={(event) => {
						onName(event.currentTarget.value);
						setProblem(undefined);
					}}
				/>
			</label>
			<p className={styles.note}>{t("saveInfo")}</p>
			{problem && (
				<p role="alert" className={styles.notice}>
					{t(problem)}
				</p>
			)}
			{confirm && item ? (
				<div className={styles.confirm}>
					<p role="alert">{t("confirmDelete", item.name)}</p>
					<button type="button" ref={cancel} data-photo-cancel="" onClick={() => setConfirm(false)}>
						{t("cancelDelete")}
					</button>
					<button
						type="button"
						data-photo-confirm=""
						onClick={() => {
							studio.controller.remove(item.id);
							done();
						}}
					>
						{t("deleteCreation")}
					</button>
				</div>
			) : (
				<>
					<button
						type="button"
						className={styles.primary}
						data-photo-save-apply=""
						disabled={pending || !studio.ready || applied}
						onClick={() => save(true)}
					>
						{t(applied ? "current" : same ? "applyCreation" : "saveApply")}
					</button>
					<div className={styles.actions}>
						{!active && !same && (
							<button
								type="button"
								data-photo-save=""
								disabled={pending || !studio.ready}
								onClick={() => save(false)}
							>
								{t("saveOnly")}
							</button>
						)}
						{item && (
							<button
								type="button"
								ref={remove}
								data-photo-delete=""
								disabled={!studio.ready}
								onClick={() => setConfirm(true)}
							>
								{t("deleteCreation")}
							</button>
						)}
					</div>
				</>
			)}
		</>
	);
}
