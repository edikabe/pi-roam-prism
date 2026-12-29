import {
	AppsIcon,
	Menu,
	OpenInNewIcon,
	useMe,
	useMessages,
	usePopup,
	ViewAgendaIcon,
	ViewColumn2Icon,
} from "@earendil-works/pi-roam/v1/web";
import { useSessionSide } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { isDesktop } from "../islands/environment.ts";
import type { Controls } from "../islands/use-composition.ts";
import { messages } from "../messages.ts";
import { launchers } from "./context.ts";
import { browserLink, openBrowser } from "./external.ts";
import { webPane } from "./pane.tsx";
import { action, currentLink, destination, type LinkPlacement } from "./policy.ts";
import { visits } from "./visits.ts";

const choices = [
	["island", AppsIcon],
	["right", ViewColumn2Icon],
	["bottom", ViewAgendaIcon],
] as const;

type Target = { link: HTMLAnchorElement; url: URL; anchor: { getBoundingClientRect: () => DOMRect } };

// A pane's content is portalled. Listen on this group's DOM boundary, not on
// the whole document, and let the content's own handlers run first.
export function WebLinks({ session, controls }: { session: string; controls: Controls }) {
	const marker = useRef<HTMLSpanElement>(null);
	const side = useSessionSide();
	const me = useMe();
	const { t } = useMessages(messages);
	const popup = usePopup();
	const [target, setTarget] = useState<Target>();
	function open(link: HTMLAnchorElement, url: URL, placement: LinkPlacement) {
		if (!side || me?.kind !== "person") return false;
		const launch = launchers.resolve(link);
		if (launch) {
			controls.open(placement, { kind: "part", launch });
			return true;
		}
		const id = visits(me.person, session).add(url);
		if (!id) return false;
		controls.open(placement, { kind: "part", launch: () => side.open(webPane, id) });
		return true;
	}
	const handle = useEffectEvent((e: MouseEvent) => {
		const group = marker.current?.closest("[data-pane-tabs]")?.parentElement;
		// Pointer changes can precede React unmounting this listener.
		if (!group || !side || me?.kind !== "person" || !isDesktop()) return;
		const intent = action(e, navigator.platform.startsWith("Mac"));
		if (!intent || !(e.target instanceof Element)) return;
		const link = e.target.closest("a[href]");
		if (
			!(link instanceof HTMLAnchorElement) ||
			link.isContentEditable ||
			link.matches("[download], [data-prism-external]") ||
			link.closest("[data-pane-body]")?.parentElement !== group
		)
			return;
		const url = destination(link.getAttribute("href"), location.origin);
		if (!url) return;
		if (intent === "external") {
			e.preventDefault();
			openBrowser(url);
			return;
		}
		if (intent === "menu") {
			const point = new DOMRect(e.clientX, e.clientY);
			setTarget({
				link,
				url,
				anchor: { getBoundingClientRect: () => (point.x || point.y ? point : link.getBoundingClientRect()) },
			});
			popup.onOpenChange(true, { event: e });
		} else if (!open(link, url, intent)) return;
		e.preventDefault();
	});
	useLayoutEffect(() => {
		const group = marker.current?.closest("[data-pane-tabs]")?.parentElement;
		if (!group) return;
		group.addEventListener("click", handle);
		group.addEventListener("contextmenu", handle);
		return () => {
			group.removeEventListener("click", handle);
			group.removeEventListener("contextmenu", handle);
		};
	}, []);
	return (
		<>
			<span hidden ref={marker} />
			<Menu.Root popup={popup}>
				{target && (
					<Menu.Portal>
						<Menu.Positioner anchor={target.anchor} align="start" sideOffset={3}>
							<Menu.Popup data-prism-links="" aria-label={t("web")} finalFocus={() => target.link}>
								<Menu.LinkItem
									closeOnClick
									icon={<OpenInNewIcon />}
									data-prism-link="external"
									data-prism-external=""
									{...browserLink(target.url)}
									onClick={(e) => {
										if (!isDesktop() || !currentLink(target.link, target.url)) e.preventDefault();
									}}
								>
									{t("external")}
								</Menu.LinkItem>
								{choices.map(([key, Icon]) => (
									<Menu.Item
										key={key}
										icon={<Icon />}
										data-prism-link={key}
										onClick={() => {
											if (!isDesktop() || !currentLink(target.link, target.url)) return;
											if (!open(target.link, target.url, key)) openBrowser(target.url);
										}}
									>
										{t(key)}
									</Menu.Item>
								))}
							</Menu.Popup>
						</Menu.Positioner>
					</Menu.Portal>
				)}
			</Menu.Root>
		</>
	);
}
