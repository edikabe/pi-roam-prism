import { type Intensity, levels, type State } from "../theme.ts";
import { checkedPalette } from "./color-palette.ts";

// Raster data belongs to a single live page, never to an Album. Even when
// saving from a photo draft, construct the record from these fields only.
export type Palette = { colors: readonly string[]; accent: number; intensity: Intensity };
export type Creation = Palette & { id: string; name: string };
export type Album = { items: readonly Creation[]; active: { id: string; icons: boolean } | null };
export type Temporary = Palette & { kind: "photo" | "print"; image: string; icons: boolean };
export type Custom = (Temporary | (Creation & { kind: "geometry"; icons: boolean })) & { theme: "creation" };
export type Appearance = State | Custom;
export const empty: Album = { items: [], active: null };
export const maxCreations = 24;
export const maxName = 48;

function object(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && !!value && !Array.isArray(value);
}
function level(value: unknown): value is Intensity {
	return levels.some((l) => l === value);
}
export function validName(name: string) {
	return name.trim().length > 0 && name.length <= maxName && !/[\p{Cc}\p{Bidi_Control}]/u.test(name);
}
function creation(raw: unknown): Creation | undefined {
	if (!object(raw)) return;
	const { id, name, colors, accent, intensity } = raw;
	if (
		typeof id !== "string" ||
		!/^c[1-9]\d?$/.test(id) ||
		typeof name !== "string" ||
		!validName(name) ||
		!level(intensity)
	)
		return;
	if (!Array.isArray(colors) || typeof accent !== "number") return;
	try {
		return { id, name: name.trim(), colors: checkedPalette(colors, accent), accent, intensity };
	} catch {
		return;
	}
}
export function parseAlbum(raw: unknown): Album | undefined {
	if (!object(raw) || !Array.isArray(raw.items) || raw.items.length > maxCreations) return;
	const items: Creation[] = [];
	for (const entry of raw.items) {
		const item = creation(entry);
		if (item && !items.some((other) => other.id === item.id)) items.push(item);
	}
	const a = raw.active;
	const active =
		object(a) && typeof a.id === "string" && typeof a.icons === "boolean" && items.some((c) => c.id === a.id)
			? { id: a.id, icons: a.icons }
			: null;
	return { items, active };
}

export type Draft = Palette & { name: string; id?: string };
export function saveCreation(album: Album, draft: Draft, apply: boolean, icons: boolean): Album | undefined {
	const update = draft.id !== undefined;
	if (update ? !album.items.some((c) => c.id === draft.id) : album.items.length >= maxCreations) return;
	let next = 1;
	while (album.items.some((c) => c.id === `c${next}`)) next++;
	const item = creation({ ...draft, id: draft.id ?? `c${next}` });
	if (!item || (!apply && item.id === album.active?.id)) return;
	const items = update ? album.items.map((c) => (c.id === item.id ? item : c)) : [item, ...album.items];
	return { items, active: apply ? { id: item.id, icons } : album.active };
}
export function removeCreation(album: Album, id: string): Album {
	const items = album.items.filter((c) => c.id !== id);
	if (items.length === album.items.length) return album;
	return { items, active: album.active?.id === id ? null : album.active };
}
export function appearance(base: State, album: Album, temp: Temporary | null): Appearance {
	if (temp) return { ...temp, theme: "creation" };
	const { active } = album;
	const item = active && album.items.find((c) => c.id === active.id);
	return item && active ? { ...item, theme: "creation", kind: "geometry", icons: active.icons } : base;
}
