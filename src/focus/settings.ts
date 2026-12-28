import { bool, obj } from "@earendil-works/pi-roam/v1";
import { slotOf, useHost } from "@earendil-works/pi-roam/v1/web";
import { optionStore } from "../options.ts";
import { prism } from "../plugin.ts";
export type Options = Readonly<{ keepRail: boolean; minimal: boolean }>;
export const defaults: Options = { keepRail: false, minimal: false };
const slot = prism.pageSlot<Options>("focus", {
	initial: defaults,
	stored: { version: 1, schema: obj({ keepRail: bool(), minimal: bool() }) },
});
export function useSettingsStore() {
	return optionStore(slotOf(useHost(), slot));
}
