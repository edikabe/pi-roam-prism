import { checkedPalette } from "./color-palette.ts";

// The four quarter-circle bands overlap by one pixel to keep the poster free of seams.
export function geometry(colors: readonly string[], accent: number): string {
	const palette = checkedPalette(colors, accent);
	const swatch = palette[accent];
	const [outer, middle, inner] = [2, 1, 3, 4, 0].filter((i) => i !== accent).map((i) => palette[i]);
	const bands = [outer, swatch, middle, inner].map((stroke, i) => {
		const radius = 450 - 86 * i;
		return `<path stroke="${stroke}" d="M-50 ${622 - radius}H420A${radius} ${radius} 0 0 1 ${420 + radius} 622V900"/>`;
	});
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="810" viewBox="0 0 1440 810">
<rect width="1440" height="810" fill="${palette[0]}"/>
<circle cx="944" cy="361" r="295" fill="${palette[4]}"/>
<g fill="none" stroke-width="87">${bands.join("")}</g>
<path fill="${palette[1]}" d="M913 900V691Q913 470 1134 470H1450V900Z"/>
<path fill="${swatch}" d="M1070 900V729Q1070 590 1209 590H1450V900Z"/>
<rect x="0" y="675" width="258" height="45" fill="${palette[4]}"/>
</svg>`;
	return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
