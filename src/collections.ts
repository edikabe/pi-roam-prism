// The first artwork doubles as the cover. Stable IDs (not translated names or
// positions) are the only values stored in the theme and favorites slots.
export const collections = [
	{ id: "geometry", items: ["contretemps", "pupil", "mortise", "ligature", "sierra", "atrium", "fold", "phase"] },
	{ id: "astrology", items: ["gemini", "aries", "taurus", "pisces", "leo", "libra", "cancer", "aquarius"] },
	{ id: "cooking", items: ["egg", "orange", "farfalle", "maki", "cherries", "croissant", "ramen", "pistachio"] },
	{ id: "landscapes", items: ["aurora", "espresso", "tokyo", "kyoto", "palm", "orbital", "burgundy", "riviera"] },
] as const;
export type Collection = (typeof collections)[number];
export type Theme = Collection["items"][number];
export const themes: readonly Theme[] = collections.flatMap(({ items }) => [...items]);

// Restore in gallery order and ignore unknown IDs rather than losing all
// favorites if a later build changes the catalog.
export function readFavorites(value: unknown): Theme[] | undefined {
	if (!Array.isArray(value)) return undefined;
	const ids = new Set<unknown>(value);
	return themes.filter((id) => ids.has(id));
}
export function toggleFavorite(current: Theme[], theme: Theme): Theme[] {
	if (!themes.includes(theme)) return current;
	return current.includes(theme)
		? current.filter((id) => id !== theme)
		: themes.filter((id) => id === theme || current.includes(id));
}

export function adjacent<T>(items: readonly T[], current: T, direction: -1 | 1): T {
	const index = items.indexOf(current);
	return index < 0 ? current : items[(index + direction + items.length) % items.length];
}

// A plain horizontal arrow in the preview only. Leave browser, system and
// assistive-technology shortcuts to their owners.
export function previewDirection(event: Pick<KeyboardEvent, "key" | "altKey" | "ctrlKey" | "metaKey" | "shiftKey">) {
	if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
	if (event.key === "ArrowLeft") return -1;
	if (event.key === "ArrowRight") return 1;
}
