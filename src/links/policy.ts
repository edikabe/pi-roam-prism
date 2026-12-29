export type LinkPlacement = "island" | "right" | "bottom";

// Only explicit web destinations. Pi routes, downloads, editors and other
// protocols keep their own handlers, including their native context menus.
export function destination(raw: string | null, origin: string) {
	if (!raw || !/^https?:\/\//i.test(raw.trim())) return;
	try {
		const url = new URL(raw);
		if (url.origin !== origin && !url.username && !url.password) return url;
	} catch {
		return undefined;
	}
}

type Gesture = Pick<MouseEvent, "type" | "button" | "defaultPrevented" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">;
export function action(e: Gesture, mac: boolean) {
	if (e.defaultPrevented || e.altKey || e.shiftKey) return;
	if (e.metaKey) return mac && e.type === "click" && e.button === 0 && !e.ctrlKey ? "external" : undefined;
	if (e.type === "contextmenu") return "menu"; // Includes macOS Control-click.
	if (e.type === "click" && e.button === 0 && !e.ctrlKey) return "island";
}

// github.com sends X-Frame-Options: DENY and frame-ancestors 'none'.
// A cross-origin iframe's load event cannot tell success from refusal.
// This does not apply to GitHub Pages or unrelated subdomains.
export function refusesPreview(url: URL) {
	const host = url.hostname.replace(/\.$/, "");
	return host === "github.com" || host === "www.github.com";
}

// A menu can outlive a project link when its server stops or changes ports.
export function currentLink(link: Pick<HTMLAnchorElement, "isConnected" | "href">, url: URL) {
	return link.isConnected && link.href === url.href;
}
