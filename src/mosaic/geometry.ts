import type { PaneEdge, PaneGroupId } from "@earendil-works/pi-roam/v1/web/layout";

export type Zone = PaneEdge | "auto";
export type Box = Pick<DOMRect, "left" | "top" | "width" | "height">;
export type Dock = { paneGroup: PaneGroupId; edge: PaneEdge };

// A split should leave room for each band's controls and a usable body. Do not
// silently substitute a different edge for an explicit choice.
export function direction({ width, height }: Box, zone: Zone): PaneEdge | undefined {
	if (![width, height].every(Number.isFinite) || width < 240 || height < 160) return;
	const across = width >= 480,
		down = height >= 320;
	if (zone === "auto") {
		if (across && (!down || width >= height)) return "right";
		return down ? "bottom" : undefined;
	}
	return (zone === "left" || zone === "right" ? across : down) ? zone : undefined;
}

// Compare distances in fractions of the target, not pixels. The central half
// on each axis chooses the longer side, even after a native resize.
export function hit(box: Box, x: number, y: number) {
	const u = (x - box.left) / box.width,
		v = (y - box.top) / box.height;
	if (!(u >= 0 && u < 1 && v >= 0 && v < 1)) return;
	const d = Math.min(u, 1 - u, v, 1 - v);
	const zone = d >= 0.25 ? "auto" : d === u ? "left" : d === 1 - u ? "right" : d === v ? "top" : "bottom";
	return direction(box, zone);
}
export function sameDock(a: Dock | undefined, b: Dock | undefined) {
	return a?.paneGroup === b?.paneGroup && a?.edge === b?.edge;
}
