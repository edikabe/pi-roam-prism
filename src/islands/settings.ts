import { bool, obj } from "@earendil-works/pi-roam/v1";
import { slotOf, useHost } from "@earendil-works/pi-roam/v1/web";
import { optionStore } from "../options.ts";
import { prism } from "../plugin.ts";
export type Islands = Readonly<{ enabled: boolean; clear: boolean }>;
export const defaults: Islands = { enabled: false, clear: false };
const slot = prism.pageSlot<Islands>("islands", {
	initial: defaults,
	stored: { version: 1, schema: obj({ enabled: bool(), clear: bool() }) },
});
export function useIslandsStore() {
	return optionStore(slotOf(useHost(), slot));
}
