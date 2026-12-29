import type { SlotHandle } from "@earendil-works/pi-roam/v1/web";
import type { createStore } from "../store.ts";
import { type Action, levels, themes } from "../theme.ts";
import { type Album, appearance, type Draft, removeCreation, saveCreation, type Temporary } from "./album.ts";

type Memory = { temporary: Temporary | null; unsaved: boolean };
export function createController(album: SlotHandle<Album>, base: ReturnType<typeof createStore>) {
	const listeners = new Set<() => void>();
	let memory: Memory = { temporary: null, unsaved: false };
	function update(patch: Partial<Memory>) {
		memory = { ...memory, ...patch };
		for (const notify of listeners) notify();
	}
	function write(value: Album) {
		if (value.items.length === 0) {
			album.remove();
			update({ unsaved: false });
			return;
		}
		update({ unsaved: !album.set(value) });
	}
	const current = () => appearance(base.snapshot(), album.read(), memory.temporary);
	function dispatch(action: Action) {
		const look = current();
		if (look?.theme !== "creation") {
			base.dispatch(action);
			return;
		}
		const book = album.read();
		const temp = memory.temporary;
		if (action.type === "enable") {
			if (action.enabled) return;
			// Stopping a session image reveals the original, untouched selection.
			if (temp) {
				update({ temporary: null });
				return;
			}
			base.dispatch(action);
			write({ ...book, active: null });
		} else if (action.type === "theme") {
			if (!themes.includes(action.value)) return;
			base.dispatch(base.snapshot() ? action : { type: "enable", enabled: true, theme: action.value });
			base.dispatch({ type: "intensity", value: look.intensity });
			base.dispatch({ type: "icons", value: look.icons });
			if (book.active) write({ ...book, active: null });
			update({ temporary: null });
		} else if (action.type === "intensity" && !levels.includes(action.value)) return;
		else if (temp) update({ temporary: { ...temp, [action.type]: action.value } });
		else if (book.active) {
			if (action.type === "icons") write({ ...book, active: { ...book.active, icons: action.value } });
			else
				write({
					...book,
					items: book.items.map((c) => (c.id === book.active?.id ? { ...c, intensity: action.value } : c)),
				});
		}
	}
	return {
		subscribe(listener: () => void) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		snapshot: () => memory,
		dispatch,
		applyTemporary(picture: Omit<Temporary, "icons">) {
			update({ temporary: { ...picture, icons: current()?.icons ?? false } });
		},
		save(draft: Draft, apply: boolean) {
			if (!album.ready()) return false;
			const next = saveCreation(album.read(), draft, apply, current()?.icons ?? false);
			if (!next) return false;
			write(next);
			if (apply) {
				// Don't erase the prior built-in preference if the device refused storage.
				if (!memory.unsaved) base.dispatch({ type: "enable", enabled: false });
				update({ temporary: null });
			}
			return true;
		},
		remove(id: string) {
			if (!album.ready()) return;
			const book = album.read();
			const next = removeCreation(book, id);
			if (next !== book) write(next);
		},
	};
}
