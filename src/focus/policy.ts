export function allowsSidebarFocus(state: { hosted: boolean; narrow: boolean; session: boolean; supported: boolean }) {
	return !state.hosted && !state.narrow && state.session && state.supported;
}
export function allowsFocus(state: Parameters<typeof allowsSidebarFocus>[0] & { coding: boolean }) {
	return state.coding && allowsSidebarFocus(state);
}
export function dismiss(
	e: Pick<
		KeyboardEvent,
		"key" | "keyCode" | "isComposing" | "repeat" | "defaultPrevented" | "altKey" | "ctrlKey" | "metaKey" | "shiftKey"
	>,
) {
	return (
		e.key === "Escape" &&
		e.keyCode !== 229 &&
		!(e.isComposing || e.repeat || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
	);
}

export function nativeProvider(
	item: { readonly plugin: string; readonly value: { readonly replaces?: true } } | undefined,
) {
	return (item?.plugin === "layout" || item?.plugin === "pi.layout") && !item.value.replaces;
}

// A nested layout inherits Coding's context. Match the top grid and all its pane ids, never the translated tab name.
export function sessionGrid(
	nested: boolean,
	top: boolean | undefined,
	focused: string | undefined,
	panes: readonly { readonly pane: string }[],
	views: readonly { readonly pane: string; readonly kind: string; readonly shown: boolean }[] | undefined,
) {
	if (nested || !top || !focused || !views || views.length !== panes.length) return false;
	const ids = new Set(panes.map((p) => p.pane));
	return (
		ids.size === views.length &&
		views.every((v) => ids.delete(v.pane)) &&
		views.filter((v) => v.kind === "transcript").length === 1 &&
		views.filter((v) => v.shown).length === 1 &&
		views.some((v) => v.shown && v.pane === focused)
	);
}

export function presentation(
	active: boolean,
	keepRail: boolean,
	minimal: boolean,
	single: boolean,
	nativeBand: boolean,
) {
	return { hideRail: active && !keepRail, hideBand: active && minimal && single && nativeBand };
}

// A script notification can arrive after the initial page paint. Never change the renderer under
// a mounted grid (PaneTabBarProps.band), or compete with a pre-existing plugin replacement.
export function registration(
	running: string | undefined,
	revision: string,
	ours: boolean,
	native: boolean,
	gridMounted: boolean,
) {
	if (running !== undefined) return running !== revision && ours ? "withdraw" : "skip";
	return native && !gridMounted ? "install" : "skip";
}
