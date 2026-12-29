import { OpenInNewIcon, PublicIcon, useMe, useMessages } from "@earendil-works/pi-roam/v1/web";
import { type SidePartProps, sidePart } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect, useLayoutEffect, useRef } from "react";
import { messages } from "../messages.ts";
import { prism } from "../plugin.ts";
import { previewPath, previewPort } from "./frame.ts";
import styles from "./pane.module.css";
import { refusesPreview } from "./policy.ts";
import { visitRoute, visits } from "./visits.ts";

export const webPane = prism.sidePart<string | undefined>("web");
function useVisit(session: string, id: string | undefined) {
	const me = useMe();
	return me?.kind === "person" ? visits(me.person, session).read(id, location.origin) : undefined;
}

function Preview({ href, title }: { href: string; title: string }) {
	const frame = useRef<HTMLIFrameElement>(null);
	useLayoutEffect(() => {
		function connect(e: MessageEvent) {
			const port = previewPort(frame.current?.contentWindow ?? null, e);
			port?.postMessage({ href, title });
			port?.close();
		}
		window.addEventListener("message", connect);
		return () => window.removeEventListener("message", connect);
	}, [href, title]);
	return (
		<iframe
			ref={frame}
			title={title}
			src={previewPath}
			sandbox="allow-scripts allow-forms"
			referrerPolicy="no-referrer"
		/>
	);
}

function WebPane({ session, route }: SidePartProps<string | undefined>) {
	const { t } = useMessages(messages);
	const url = useVisit(session, route.value);
	if (!url) return <p className={styles.missing}>{t("visitMissing")}</p>;
	if (refusesPreview(url))
		return (
			<div className={styles.view} data-prism-web="">
				<div className={styles.blocked} data-prism-blocked="">
					<strong dir="ltr">
						{url.host}
						{url.pathname}
					</strong>
					<p>{t("githubBlocked")}</p>
					<a data-prism-external="" href={url.href} target="_blank" rel="noopener noreferrer">
						<OpenInNewIcon />
						{t("external")}
					</a>
				</div>
			</div>
		);
	return (
		<div className={styles.view} data-prism-web="">
			<div className={styles.bar}>
				<span dir="ltr" title={t("originalLink", url.origin + url.pathname)}>
					{url.origin}
					{url.pathname}
				</span>
				<a
					data-prism-external=""
					href={url.href}
					target="_blank"
					rel="noopener noreferrer"
					title={t("webFallback")}
					aria-label={t("external")}
				>
					<OpenInNewIcon />
					{t("browser")}
				</a>
			</div>
			<Preview key={url.href} title={t("webPreview", url.host)} href={url.href} />
		</div>
	);
}

export const webEntry = sidePart({
	token: webPane,
	title: messages.message("web"),
	icon: PublicIcon,
	component: WebPane,
	route: visitRoute,
	opens: "open",
	tabs: "each",
	keepMounted: true,
	tabName: function VisitName({ session, value, onName }) {
		const host = useVisit(session, value)?.host;
		useEffect(() => onName(host), [host, onName]);
		return null;
	},
});
