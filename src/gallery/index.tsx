import { ArrowBackIcon, RowList, SwitchRow, useMessages, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import {
	adjacent,
	type Collection,
	collections,
	previewDirection,
	type Theme,
	themes,
	toggleFavorite,
} from "../collections.ts";
import { messages } from "../messages.ts";
import { favoritesSlot } from "../store.ts";
import { defaultTheme, type State } from "../theme.ts";
import art from "../themes.module.css";
import { Heart, Steps } from "./controls.tsx";
import styles from "./gallery.module.css";
import { Preview } from "./preview.tsx";
import { Covers, Tiles } from "./tiles.tsx";

type Shelf = Collection | "favorites";
export function Gallery({
	look,
	apply,
	enable,
	children,
}: {
	children: ReactNode;
	look: State;
	apply: (theme: Theme) => void;
	enable: (on: boolean) => void;
}) {
	const { t, locale } = useMessages(messages);
	const [favorites, setFavorites] = usePageSlot(favoritesSlot);
	const [shelf, setShelf] = useState<Shelf | null>(null);
	const [preview, setPreview] = useState<Theme | null>(null);
	const gallery = useRef<HTMLElement>(null);
	const focus = useRef<string | null>(null);
	// Move focus only after explicit navigation. A translation or a restored slot
	// should never steal focus from another control in Preferences.
	useLayoutEffect(() => {
		const target = focus.current;
		if (!target) return;
		focus.current = null;
		gallery.current?.querySelector<HTMLButtonElement>(target)?.focus();
	});
	const title = shelf === "favorites" ? "favorites" : (shelf?.id ?? "collections");
	const items = shelf === "favorites" ? favorites : (shelf?.items ?? themes);
	function open(next: Shelf | null) {
		focus.current = next
			? "[data-prism-back]"
			: title === "favorites"
				? "[data-prism-favorites]"
				: `[data-prism-collection="${title}"]`;
		setShelf(next);
	}
	function inspect(theme: Theme) {
		focus.current = "[data-prism-back]";
		setPreview(theme);
	}
	function closePreview() {
		focus.current = `[data-prism-theme="${preview}"]`;
		setPreview(null);
	}
	function toggle(theme: Theme) {
		if (shelf === "favorites") {
			const next = adjacent(favorites, theme, 1);
			focus.current = next === theme ? "[data-prism-back]" : `[data-prism-favorite="${next}"]`;
			setPreview(null);
		}
		setFavorites((current) => toggleFavorite(current, theme));
	}
	const count = (length: number) => t("themeCount", length.toLocaleString(locale));
	const heading = shelf ? (
		<button
			type="button"
			data-prism-back=""
			className={styles.back}
			aria-label={t("backTo", t(preview ? title : "collections"))}
			onClick={() => (preview ? closePreview() : open(null))}
		>
			<ArrowBackIcon />
			{t(preview ? title : "collections")}
		</button>
	) : (
		<strong>
			{t("collections")} <small>{count(themes.length)}</small>
		</strong>
	);
	return (
		<section
			ref={gallery}
			className={styles.gallery}
			aria-label={t("gallery")}
			onKeyDown={(event) => {
				if (!preview || items.length < 2 || event.defaultPrevented) return;
				const direction = previewDirection(event);
				if (!direction) return;
				event.preventDefault();
				if (event.target instanceof HTMLButtonElement && event.target.hasAttribute("data-prism-apply")) {
					// The next preview may disable the action. Keep the keyboard in the gallery.
					focus.current = direction === 1 ? '[data-prism-next="theme"]' : '[data-prism-previous="theme"]';
				}
				setPreview(adjacent(items, preview, direction));
			}}
		>
			{!preview && (
				<div className={styles.current}>
					<span
						className={`${art.picture} ${styles.swatch}`}
						data-scene={look?.theme ?? defaultTheme}
						aria-hidden="true"
					/>
					<RowList>
						<SwitchRow
							data={{ "data-prism-enable": "" }}
							label={look ? t("activeTheme", t(look.theme)) : t("enable", t(defaultTheme))}
							description={t(look ? "resetHint" : "hint")}
							checked={!!look}
							onChange={enable}
						/>
					</RowList>
				</div>
			)}
			{!preview && (
				<div className={styles.bar}>
					{heading}
					{shelf !== "favorites" && (
						<button
							type="button"
							className={styles.favorites}
							data-prism-favorites=""
							data-saved={favorites.length > 0 || undefined}
							onClick={() => open("favorites")}
						>
							<Heart />
							{t("favorites")} {favorites.length > 0 && favorites.length.toLocaleString(locale)}
						</button>
					)}
				</div>
			)}
			{preview ? (
				<Preview
					back={heading}
					theme={preview}
					look={look}
					items={items}
					select={setPreview}
					saved={favorites.includes(preview)}
					onFavorite={() => toggle(preview)}
					apply={() => {
						apply(preview);
						closePreview();
					}}
				/>
			) : !shelf ? (
				<Covers open={open} />
			) : (
				<>
					<div className={styles.bar}>
						<strong aria-live="polite">
							{t(title)} <small>{items.length.toLocaleString(locale)}</small>
						</strong>
						{shelf !== "favorites" && (
							<Steps kind="collection" step={(direction) => setShelf(adjacent(collections, shelf, direction))} />
						)}
					</div>
					<Tiles items={items} activeTheme={look?.theme} favorites={favorites} inspect={inspect} toggle={toggle} />
				</>
			)}
			{!preview && children}
		</section>
	);
}
