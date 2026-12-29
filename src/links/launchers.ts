// A trusted pane can supply its own SessionSide opener for a concrete link.
// A URL or an HTML attribute alone can never opt into a native preview.
export type RegisterLauncher = (link: HTMLAnchorElement, launch: () => void) => () => void;
export function createLaunchers() {
	const bindings = new WeakMap<HTMLAnchorElement, () => void>();
	const register: RegisterLauncher = (link, launch) => {
		bindings.set(link, launch);
		return () => {
			if (bindings.get(link) === launch) bindings.delete(link);
		};
	};
	return { register, resolve: (link: HTMLAnchorElement) => bindings.get(link) };
}
