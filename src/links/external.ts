// Keep the native link activation path used by Pi’s desktop host, not a
// scripted popup. Only pass a destination already accepted by the link policy.
export function browserLink(url: URL) {
	return { href: url.href, target: "_blank", rel: "noopener noreferrer" } as const;
}

// Command-click and the no-storage fallback must not call the source
// pane’s handler twice or change its target for subsequent clicks.
export function openBrowser(
	url: URL,
	create: () => Pick<HTMLAnchorElement, "href" | "target" | "rel" | "click"> = () => document.createElement("a"),
) {
	const link = Object.assign(create(), browserLink(url));
	link.click();
}
