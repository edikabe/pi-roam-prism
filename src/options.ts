import type { SlotHandle } from "@earendil-works/pi-roam/v1/web";

export function optionStore<T extends Record<string, boolean>>(
	slot: Pick<SlotHandle<T>, "read" | "subscribe" | "set">,
) {
	return {
		snapshot: slot.read,
		subscribe: slot.subscribe,
		set(key: keyof T, value: boolean) {
			const current = slot.read();
			if (current[key] !== value) slot.set({ ...current, [key]: value });
		},
	};
}
