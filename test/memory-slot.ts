export function memorySlot<T extends object | null>(initial: T, writable = true, reset: T = initial) {
	let current = initial;
	let saved = initial;
	const listeners = new Set<() => void>();
	function set(value: T | ((before: T) => T)) {
		current = typeof value === "function" ? value(current) : value;
		if (writable) saved = current;
		for (const listener of listeners) listener();
		return writable;
	}
	return {
		read: () => current,
		saved: () => saved,
		subscribe(listener: () => void) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		set,
		remove: () => set(reset),
	};
}
