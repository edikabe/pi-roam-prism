import { type Action, change, type State } from "./theme.ts";

// One instance per web facet. Unlike a page slot it cannot resurrect a theme after unload.
export function createStore() {
	let current: State = null;
	const listeners = new Set<() => void>();
	return {
		snapshot: (): State => current,
		subscribe(listener: () => void) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		dispatch(action: Action) {
			const next = change(current, action);
			if (next === current) return;
			current = next;
			for (const listener of listeners) listener();
		},
	};
}
export type Store = ReturnType<typeof createStore>;
