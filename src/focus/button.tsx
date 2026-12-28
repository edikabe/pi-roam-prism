import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import {
	Components,
	OpenInFullIcon,
	useCommand,
	useCommandKeys,
	useMessages,
	useNarrowViewport,
	usePageView,
	useRegistry,
} from "@earendil-works/pi-roam/v1/web";
import { useSessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import { useHostedView } from "@earendil-works/pi-roam/v1/web/kit";
import { PaneTabBar } from "@earendil-works/pi-roam/v1/web/layout";
import type { ComposerButtonProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { type ContextType, useContext, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { messages } from "../messages.ts";
import { Lens } from "./grid.tsx";
import styles from "./lens.module.css";
import { allowsFocus, dismiss, nativeProvider, presentation } from "./policy.ts";
import type { Settings } from "./settings.ts";
import { toggleFocus } from "./shortcut.ts";
export function Focus(props: ComposerButtonProps & { settings: Settings }) {
	const tabs = useSessionTabs(),
		hosted = useHostedView(),
		narrow = useNarrowViewport(),
		page = usePageView();
	const { where } = props;
	const lens = useContext(Lens);
	if (
		!tabs ||
		!lens ||
		!allowsFocus({
			coding: page.kind === "app" && page.app.id === CodingApp,
			hosted: !!hosted,
			narrow,
			conversation: !!where.session && !!where.conversation,
			selected: tabs.views.some((v) => v.kind === "transcript" && v.shown),
			supported: CSS.supports("selector(:has(*))"),
		})
	)
		return null;
	return <Button settings={props.settings} lens={lens} key={where.session} area={tabs.area} focus={props.focus} />;
}
function Button({
	area,
	settings,
	focus,
	lens,
}: {
	settings: Settings;
	lens: NonNullable<ContextType<typeof Lens>>;
	area: { readonly current: HTMLElement | null };
	focus: () => void;
}) {
	const { t } = useMessages(messages),
		[id] = useState(() => Symbol()),
		{ owner, setOwner } = lens,
		active = owner === id,
		keyboard = useRef(false),
		button = useRef<HTMLButtonElement>(null);
	useLayoutEffect(
		() => () => {
			setOwner((current) => (current === id ? null : current));
		},
		[id, setOwner],
	);
	function leave() {
		setOwner(null);
		if (keyboard.current) button.current?.focus({ preventScroll: true });
		else focus();
	}
	useLayoutEffect(() => {
		if (!active) return;
		// Let native menus, IME and Stop handle Escape first. Never stop or synthesize a keystroke.
		const handler = (event: KeyboardEvent) => {
			if (dismiss(event) && event.target instanceof Node && area.current?.contains(event.target)) leave();
		};
		window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	});
	function toggle(fromButton: boolean) {
		if (active) {
			leave();
			return;
		}
		if (!area.current?.contains(button.current) || !button.current?.getClientRects().length) return;
		keyboard.current = fromButton;
		setOwner(id);
		if (!fromButton) focus();
	}
	useCommand(toggleFocus, () => toggle(false));
	const keys = useCommandKeys(toggleFocus);
	const { keepRail, minimal } = useSyncExternalStore(settings.subscribe, settings.snapshot);
	const band = useRegistry(Components)?.get(PaneTabBar.name);
	const { hideRail, hideBand } = presentation(active, keepRail, minimal, lens.single, nativeProvider(band));
	const label = t(active ? "exit" : "focus");
	return (
		<button
			ref={button}
			type="button"
			className={styles.lens}
			data-prism-focus={active ? "on" : "off"}
			data-hide-rail={hideRail || undefined}
			data-hide-band={hideBand || undefined}
			title={keys ? `${label} · ${keys}` : label}
			aria-label={label}
			onClick={(event) => toggle(event.detail === 0)}
		>
			{active ? (
				<svg
					width="20"
					height="20"
					aria-hidden="true"
					viewBox="0 0 20 20"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.6"
				>
					<path d="M2 12h6v6M8 12l-6 6M18 8h-6V2M12 8l6-6" />
				</svg>
			) : (
				<OpenInFullIcon />
			)}
		</button>
	);
}
