// Use Pi's preferences route for navigation, never a saved setting. Unknown or
// obsolete deep links land on the gallery without changing the current theme.
export const sections = ["themes", "workspace"] as const;
export type Section = (typeof sections)[number];

export function preferenceView(piece: readonly string[], narrow: boolean) {
	const workspace = piece.length === 1 && piece[0] === "workspace";
	// Both workspace tools need a wide Coding window. Do not rewrite the
	// requested route: widening the window should restore that exact view.
	return {
		active: workspace && !narrow ? "workspace" : "themes",
		navigation: !narrow,
		explainWidth: workspace && narrow,
	} as const;
}

export function preferencePath(section: Section): string[] {
	return section === "themes" ? [] : [section];
}
