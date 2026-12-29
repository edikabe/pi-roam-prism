import { CheckIcon, ChevronRightIcon, useMessages } from "@earendil-works/pi-roam/v1/web";
import { type Collection, collections, type Theme } from "../collections.ts";
import { messages } from "../messages.ts";
import art from "../themes.module.css";
import { Favorite } from "./controls.tsx";
import styles from "./gallery.module.css";

export function Covers({ open }: { open: (collection: Collection) => void }) {
	const { t, locale } = useMessages(messages);
	return (
		<div className={styles.covers}>
			{collections.map((collection) => {
				const { id, items } = collection;
				return (
					<button
						type="button"
						key={id}
						className={styles.cover}
						data-prism-collection={id}
						onClick={() => open(collection)}
					>
						<span className={`${art.picture} ${styles.coverArt}`} data-scene={items[0]} aria-hidden="true" />
						<span className={styles.caption}>
							{t(id)} <small>{t("themeCount", items.length.toLocaleString(locale))}</small>
							<ChevronRightIcon />
						</span>
					</button>
				);
			})}
		</div>
	);
}
export function Tiles({
	items,
	activeTheme,
	favorites,
	inspect,
	toggle,
}: {
	items: readonly Theme[];
	activeTheme: Theme | undefined;
	favorites: readonly Theme[];
	inspect: (id: Theme) => void;
	toggle: (id: Theme) => void;
}) {
	const { t } = useMessages(messages);
	return items.length === 0 ? (
		<p className={styles.empty}>{t("noFavorites")}</p>
	) : (
		<div className={styles.tiles}>
			{items.map((theme) => {
				const active = activeTheme === theme;
				return (
					<div key={theme} className={styles.tile}>
						<button
							type="button"
							className={styles.choose}
							data-prism-theme={theme}
							aria-label={t("previewTheme", t(theme))}
							aria-current={active || undefined}
							onClick={() => inspect(theme)}
						>
							<span className={`${art.picture} ${styles.thumb}`} data-scene={theme} aria-hidden="true">
								{active && (
									<i>
										<CheckIcon />
									</i>
								)}
							</span>
							{t(theme)}
						</button>
						<Favorite theme={theme} saved={favorites.includes(theme)} onToggle={() => toggle(theme)} />
					</div>
				);
			})}
		</div>
	);
}
