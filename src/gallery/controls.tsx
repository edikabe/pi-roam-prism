import { ChevronLeftIcon, ChevronRightIcon, useMessages } from "@earendil-works/pi-roam/v1/web";
import type { Theme } from "../collections.ts";
import { messages } from "../messages.ts";
import styles from "./gallery.module.css";

export function Heart() {
	return (
		<svg
			viewBox="0 0 24 24"
			stroke="currentColor"
			strokeWidth="1.8"
			fill="none"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M12 21 3.8 13C-2 7.3 5.9-1 12 5.6 18.1-1 26 7.3 20.2 13Z" />
		</svg>
	);
}
export function Favorite({ theme, saved, onToggle }: { theme: Theme; saved: boolean; onToggle: () => void }) {
	const { t } = useMessages(messages);
	const label = t(saved ? "removeFavorite" : "addFavorite", t(theme));
	return (
		<button
			type="button"
			className={styles.heart}
			data-prism-favorite={theme}
			aria-label={label}
			title={label}
			aria-pressed={saved}
			onClick={onToggle}
		>
			<Heart />
		</button>
	);
}
export function Steps({ kind, step }: { kind: "theme" | "collection"; step: (direction: -1 | 1) => void }) {
	const { t } = useMessages(messages);
	return (
		<div className={styles.steps}>
			<button
				type="button"
				data-prism-previous={kind}
				aria-label={t(kind === "theme" ? "previousTheme" : "previousCollection")}
				onClick={() => step(-1)}
			>
				<ChevronLeftIcon />
			</button>
			<button
				type="button"
				data-prism-next={kind}
				aria-label={t(kind === "theme" ? "nextTheme" : "nextCollection")}
				onClick={() => step(1)}
			>
				<ChevronRightIcon />
			</button>
		</div>
	);
}
