// A facet-local preference, not part of any theme or saved session layout.
export type Options = { readonly keepRail: boolean; readonly minimal: boolean };
export function createSettings() {
	let current: Options = { keepRail: false, minimal: false };
	const listeners = new Set<() => void>();
	return {
		snapshot: () => current,
		subscribe(listener: () => void) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		set(key: keyof Options, value: boolean) {
			if (current[key] === value) return;
			current = { ...current, [key]: value };
			for (const listener of listeners) listener();
		},
	};
}
export type Settings = ReturnType<typeof createSettings>;
