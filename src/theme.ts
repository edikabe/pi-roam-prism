export const levels = ["soft", "balanced", "vivid"] as const;
export type Intensity = (typeof levels)[number];
export type Look = Readonly<{ theme: "aurora"; intensity: Intensity; icons: boolean }>;
export type State = Look | null;
export type Action =
	| { type: "enable"; enabled: boolean }
	| { type: "intensity"; value: Intensity }
	| { type: "icons"; value: boolean };

const initial: Look = { theme: "aurora", intensity: "balanced", icons: false };

// Set a desired value rather than toggling: retries and late control events are harmless.
export function change(state: State, action: Action): State {
	if (action.type === "enable") return action.enabled ? (state ?? initial) : null;
	if (!state) return null;
	if (action.type === "intensity") {
		if (!levels.includes(action.value) || action.value === state.intensity) return state;
		return { ...state, intensity: action.value };
	}
	return action.value === state.icons ? state : { ...state, icons: action.value };
}

// A public contribution is a presence hint, not permission to change sidebar contents.
export function tuningVisible(sections: readonly { readonly name: string }[] | undefined): boolean {
	return sections?.some(({ name }) => name === "tuning") ?? false;
}
