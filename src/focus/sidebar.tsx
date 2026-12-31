import { useMessages, useNarrowViewport, usePageView } from "@earendil-works/pi-roam/v1/web";
import { useHostedView } from "@earendil-works/pi-roam/v1/web/kit";
import { useLayoutEffect, useRef, useState } from "react";
import { sessionPlace } from "../islands/creation.ts";
import { messages } from "../messages.ts";
import { Corners } from "./button.tsx";
import styles from "./lens.module.css";
import { allowsSidebarFocus, dismiss } from "./policy.ts";

export function SidebarFocus() {
	const page = usePageView(),
		narrow = useNarrowViewport(),
		hosted = useHostedView();
	const session = page.kind === "app" ? sessionPlace(page.path.at(-1)) : undefined;
	if (
		!allowsSidebarFocus({
			session: !!session,
			narrow,
			hosted: !!hosted,
			supported: CSS.supports("selector(:has(*))"),
		})
	)
		return null;
	return <SidebarButton key={session} />;
}
function SidebarButton() {
	const { t } = useMessages(messages);
	const button = useRef<HTMLButtonElement>(null);
	const [active, setActive] = useState(false);
	useLayoutEffect(() => {
		if (!active) return;
		const rail = button.current?.closest("aside");
		if (!rail) return;
		const leave = () => setActive(false);
		const key = (e: KeyboardEvent) => {
			if (dismiss(e) && e.target instanceof Node && rail.contains(e.target)) leave();
		};
		// Pi retains the header when collapsed. Don't re-enter on expansion.
		const observer = new MutationObserver(() => {
			if (rail.hasAttribute("data-collapsed")) leave();
		});
		observer.observe(rail, { attributes: true, attributeFilter: ["data-collapsed"] });
		window.addEventListener("keydown", key);
		return () => {
			observer.disconnect();
			window.removeEventListener("keydown", key);
		};
	}, [active]);
	const label = t(active ? "exit" : "focusSidebar");
	return (
		<span className={`${styles.controls} ${styles.sidebar}`}>
			<button
				type="button"
				className={styles.lens}
				ref={button}
				data-prism-sidebar-focus={active ? "on" : "off"}
				aria-label={label}
				title={label}
				onClick={(event) => {
					event.currentTarget.focus({ preventScroll: true });
					setActive(!active);
				}}
			>
				<Corners restore={active} />
			</button>
		</span>
	);
}
