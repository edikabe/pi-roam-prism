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
import { defaultTheme } from "../theme.ts";
import art from "../themes.module.css";
import { artwork } from "../workshop/artwork.ts";
import { Workshop } from "../workshop/index.tsx";
import type { Studio } from "../workshop/studio.ts";
import { Heart, Steps } from "./controls.tsx";
import styles from "./gallery.module.css";
import { Preview } from "./preview.tsx";
import { Covers, Tiles } from "./tiles.tsx";

type Shelf = Collection | "favorites";
export function Gallery({
	studio,
	apply,
	enable,
	children,
}: {
	children: ReactNode;
	studio: Studio;
	apply: (theme: Theme) => void;
	enable: (on: boolean) => void;
}) {
	const { t, locale } = useMessages(messages);
	const { look } = studio;
	const custom = look?.theme === "creation" ? look : null;
	const stock = look?.theme === "creation" ? undefined : look?.theme;
	const [studioOpen, setStudioOpen] = useState(false);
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
	function navigateWorkshop(next: boolean) {
		focus.current = next ? "[data-photo-back]" : "[data-prism-creations]";
		setStudioOpen(next);
	}
	if (studioOpen)
		return (
			<section className={styles.gallery} ref={gallery} aria-label={t("creations")}>
				<Workshop studio={studio} close={() => navigateWorkshop(false)} />
			</section>
		);
	const label = custom ? (custom.kind === "geometry" ? custom.name : t(custom.kind)) : t(stock ?? defaultTheme);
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
						style={custom ? artwork(custom) : undefined}
						aria-hidden="true"
					/>
					<RowList>
						<SwitchRow
							data={{ "data-prism-enable": "" }}
							label={look ? t("activeTheme", label) : t("enable", t(defaultTheme))}
							description={t(
								custom
									? custom.kind === "geometry"
										? "savedHint"
										: "temporaryHint"
									: look
										? "resetHint"
										: "hint",
							)}
							checked={!!look}
							onChange={enable}
						/>
					</RowList>
				</div>
			)}
			{!preview && (
				<div className={styles.bar}>
					{heading}
					{!shelf && (
						<button
							type="button"
							className={`${styles.favorites} ${styles.creations}`}
							data-prism-creations=""
							onClick={() => navigateWorkshop(true)}
						>
							<svg
								viewBox="0 0 24 24"
								stroke="currentColor"
								fill="none"
								strokeWidth="1.7"
								strokeLinejoin="round"
								aria-hidden="true"
							>
								<rect x="3" y="4" width="18" height="16" rx="3" />
								<circle cx="9" cy="9" r="1.6" />
								<path d="M4 17l5-4 3 2 4-5 5 6" />
							</svg>
							{t("creations")}
						</button>
					)}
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
					<Tiles items={items} activeTheme={stock} favorites={favorites} inspect={inspect} toggle={toggle} />
				</>
			)}
			{!preview && studio.unsaved && <output className={styles.empty}>{t("memoryOnly")}</output>}
			{!preview && children}
		</section>
	);
}
