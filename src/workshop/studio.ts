import { type SlotHandle, slotOf, useHost } from "@earendil-works/pi-roam/v1/web";
import { useMemo, useSyncExternalStore } from "react";
import { prism } from "../plugin.ts";
import { useThemeStore } from "../store.ts";
import { type Album, appearance, empty, parseAlbum } from "./album.ts";
import { createController } from "./controller.ts";

const creations = prism.pageSlot<Album>("creations", { initial: empty, stored: { version: 1, parse: parseAlbum } });
// Slot handles are stable per page host. Keep the raster only with the live
// controller, outside Pi's slots, so a new host or plugin loses the image.
const controllers = new WeakMap<SlotHandle<Album>, ReturnType<typeof createController>>();
export function useStudio() {
	const base = useThemeStore();
	const slot = slotOf(useHost(), creations);
	let controller = controllers.get(slot);
	if (!controller) {
		controller = createController(slot, base);
		controllers.set(slot, controller);
	}
	const native = useSyncExternalStore(base.subscribe, base.snapshot);
	const album = useSyncExternalStore(slot.subscribe, slot.read);
	const ready = useSyncExternalStore(slot.subscribe, slot.ready);
	const { temporary, unsaved } = useSyncExternalStore(controller.subscribe, controller.snapshot);
	const look = useMemo(() => appearance(native, album, temporary), [native, album, temporary]);
	return { look, album, ready, unsaved, controller };
}
export type Studio = ReturnType<typeof useStudio>;
