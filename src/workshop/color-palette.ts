// Copy only the five validated primitives. Stored values must never become arbitrary CSS or SVG.
export function checkedPalette(colors: readonly string[], accent: number): string[] {
	if (!Array.isArray(colors) || colors.length !== 5 || !Number.isInteger(accent) || accent < 0 || accent >= 5) {
		throw new RangeError("palette");
	}
	const palette: string[] = [];
	for (let i = 0; i < 5; i++) {
		const color = colors[i];
		if (typeof color !== "string" || !/^#[0-9a-f]{6}$/i.test(color)) throw new TypeError("color");
		palette.push(color.toLowerCase());
	}
	return palette;
}
