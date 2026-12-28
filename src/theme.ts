export const themes = ["aurora", "espresso", "tokyo", "kyoto", "palm", "orbital", "burgundy", "riviera"] as const;
export type Theme = (typeof themes)[number];
export const defaultTheme: Theme = "aurora";
export const levels = ["soft", "balanced", "vivid"] as const;
export type Intensity = (typeof levels)[number];
export type Look = Readonly<{ theme: Theme; intensity: Intensity; icons: boolean }>;
export type State = Look | null;
export type Action =
	| { type: "enable"; enabled: boolean; theme?: Theme }
	| { type: "theme"; value: Theme }
	| { type: "intensity"; value: Intensity }
	| { type: "icons"; value: boolean };

// A preview isn't a theme activation. Late control events can't re-enable a disabled page.
export function change(state: State, action: Action): State {
	if (action.type === "enable") {
		if (!action.enabled) return null;
		const theme = action.theme ?? defaultTheme;
		if (state || !themes.includes(theme)) return state;
		return { theme, intensity: "balanced", icons: false };
	}
	if (!state) return null;
	switch (action.type) {
		case "theme":
			if (!themes.includes(action.value) || action.value === state.theme) return state;
			return { ...state, theme: action.value };
		case "intensity":
			if (!levels.includes(action.value) || action.value === state.intensity) return state;
			return { ...state, intensity: action.value };
		case "icons":
			return action.value === state.icons ? state : { ...state, icons: action.value };
	}
}

// A public contribution is a presence hint, not permission to change sidebar contents.
export function tuningVisible(sections: readonly { readonly name: string }[] | undefined): boolean {
	return sections?.some(({ name }) => name === "tuning") ?? false;
}
