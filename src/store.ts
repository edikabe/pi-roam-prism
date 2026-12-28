import { bool, nullable, obj, oneOf } from "@earendil-works/pi-roam/v1";
import { type SlotHandle, slotOf, useHost } from "@earendil-works/pi-roam/v1/web";
import { prism } from "./plugin.ts";
import { type Action, change, levels, type State, themes } from "./theme.ts";

export const themeSlot = prism.pageSlot<State>("theme", {
	initial: null,
	stored: {
		version: 1,
		schema: nullable(obj({ theme: oneOf(...themes), intensity: oneOf(...levels), icons: bool() })),
	},
});

export function createStore(slot: Pick<SlotHandle<State>, "read" | "subscribe" | "set" | "remove">) {
	return {
		snapshot: slot.read,
		subscribe: slot.subscribe,
		dispatch(action: Action) {
			const current = slot.read();
			const next = change(current, action);
			if (next === current) return;
			if (next === null) slot.remove();
			else slot.set(next);
		},
	};
}
export function useThemeStore() {
	return createStore(slotOf(useHost(), themeSlot));
}
