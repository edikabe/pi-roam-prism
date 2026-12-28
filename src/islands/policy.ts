import type { Islands } from "./settings.ts";

export function showIslands(
	settings: Islands,
	env: { session: boolean; coding: boolean; hosted: boolean; nativeTabs: boolean; room: boolean; focus: boolean },
) {
	return settings.enabled && env.session && env.coding && !env.hosted && env.nativeTabs && env.room && !env.focus;
}
