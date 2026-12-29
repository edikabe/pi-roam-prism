// A media feature unknown to WebKit matches neither the feature nor its negation.
// Never put an optional preference in a compound eligibility query. A preference
// only changes the layout when the browser positively reports it.
type Media = {
	readonly matches: boolean;
	addEventListener(type: "change", listener: () => void): void;
	removeEventListener(type: "change", listener: () => void): void;
};
export function createDisplay(match: (query: string) => Media) {
	const wide = match("(min-width: 48rem)");
	const tall = match("(min-height: 36rem)");
	const forced = match("(forced-colors: active)");
	const contrast = match("(prefers-contrast: more)");
	const opaque = match("(prefers-reduced-transparency: reduce)");
	const queries = [wide, tall, forced, contrast, opaque];
	return {
		snapshot(): "ready" | "narrow" | "short" | "forced" | "islandContrast" | "opaque" {
			if (!wide.matches) return "narrow";
			if (!tall.matches) return "short";
			if (forced.matches) return "forced";
			if (contrast.matches) return "islandContrast";
			return opaque.matches ? "opaque" : "ready";
		},
		subscribe(listener: () => void) {
			for (const query of queries) query.addEventListener("change", listener);
			return () => {
				for (const query of queries) query.removeEventListener("change", listener);
			};
		},
	};
}

// Islands can still be useful on tablets. Only web navigation requires
// a desktop-sized window and a primary mouse/trackpad, not an accessory.
export function createDesktop(match: (query: string) => Media) {
	const desktop = match("(min-width: 1024px) and (pointer: fine) and (hover: hover)");
	return {
		snapshot: () => desktop.matches,
		subscribe(listener: () => void) {
			desktop.addEventListener("change", listener);
			return () => desktop.removeEventListener("change", listener);
		},
	};
}
