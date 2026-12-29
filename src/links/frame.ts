import { plugin } from "@earendil-works/pi-roam/v1";
export const previewPath = plugin("edikabe.prism").route("preview");
export const ready = "edikabe.prism.preview";

// Only the matching opaque shell gets this pane's URL, never another preview
// or the third-party page nested inside it.
export function previewPort<T, P>(
	frame: T | null,
	event: { source: T | null; origin: string; data: unknown; ports: readonly P[] },
) {
	if (frame && event.source === frame && event.origin === "null" && event.data === ready && event.ports.length === 1)
		return event.ports[0];
}
