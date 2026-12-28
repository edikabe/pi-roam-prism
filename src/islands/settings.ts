export type Islands = Readonly<{ enabled: boolean; clear: boolean }>;
export const defaults: Islands = { enabled: false, clear: false };

// Keep the landscape choice while suspended, including when Focus or the system hides the effect.
export function createIslands() {
	let state = defaults;
	const listeners = new Set<() => void>();
	return {
		snapshot: () => state,
		subscribe(listener: () => void) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		set<K extends keyof Islands>(key: K, value: Islands[K]) {
			if (state[key] === value) return;
			state = { ...state, [key]: value };
			for (const listener of listeners) listener();
		},
	};
}
export type IslandStore = ReturnType<typeof createIslands>;
