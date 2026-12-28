import { type Dock, sameDock } from "./geometry.ts";

type Point = Pick<PointerEvent, "pointerId" | "clientX" | "clientY">;
export type Press = Point & { moved: boolean };
// Leave touch scrolling and tap selection to the native button. A small
// amount of mouse movement while clicking should not change the placement.
export function begin(e: Point & Pick<PointerEvent, "pointerType" | "isPrimary" | "button">): Press | undefined {
	if (!e.isPrimary || e.button !== 0 || e.pointerType === "touch") return;
	return { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, moved: false };
}
export function moved(press: Press, at: Point) {
	return (
		press.pointerId === at.pointerId &&
		(press.moved || Math.hypot(at.clientX - press.clientX, at.clientY - press.clientY) >= 6)
	);
}
export function dropped(preview: Dock | undefined, at: Dock | undefined) {
	return at && sameDock(preview, at) ? at : undefined;
}
