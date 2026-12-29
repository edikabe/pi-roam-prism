import type { CSSProperties } from "react";
import type { Palette } from "./album.ts";
import { themeColors } from "./colors.ts";
import { geometry } from "./geometry.ts";

type Paint = CSSProperties & Record<`--prism-${string}`, string>;

// Only the two canvas encoders and our escaped geometric SVG can supply an
// image. Neither filenames, names nor arbitrary URLs ever become CSS.
export function artwork(palette: Palette & { image?: string }): Paint {
	const { colors, accent, image } = palette;
	if (image !== undefined && !/^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(image))
		throw new Error("invalid");
	const { base, panel, ink, glow, gleam, swatch } = themeColors(colors, accent);
	return {
		"--prism-image": `url("${image ?? geometry(colors, accent)}")`,
		"--prism-base": base,
		"--prism-panel": panel,
		"--prism-ink": ink,
		"--prism-glow": glow,
		"--prism-gleam": gleam,
		"--prism-swatch": swatch,
	};
}

// One page-scoped rule, not a full photo in the document element's style
// attribute. Leave other sheets and any newer host choices in place.
export function installArtwork(doc: Document, properties: Paint) {
	const sheet = new CSSStyleSheet();
	sheet.insertRule(':root:has([data-prism="creation"]) {}');
	const rule = sheet.cssRules[0];
	if (!(rule instanceof CSSStyleRule)) throw new Error("invalid");
	for (const [key, value] of Object.entries(properties)) rule.style.setProperty(key, String(value));
	doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
	return () => {
		doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter((s) => s !== sheet);
	};
}
