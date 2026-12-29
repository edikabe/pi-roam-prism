import { Components, useRegistry } from "@earendil-works/pi-roam/v1/web";
import { PaneTab, PaneTabBar } from "@earendil-works/pi-roam/v1/web/layout";
import { useSyncExternalStore } from "react";
import { nativeProvider } from "../focus/policy.ts";
import { createDesktop, createDisplay } from "./display.ts";

const display = createDisplay((query) => window.matchMedia(query));
const computer = createDesktop((query) => window.matchMedia(query));
export const isDesktop = computer.snapshot;
const supported =
	CSS.supports("selector(:has(*))") &&
	CSS.supports("color: color-mix(in srgb,black,white)") &&
	CSS.supports("color: light-dark(black,white)");
function inactive() {
	return () => {};
}
export function useIslandEnvironment(listen = true) {
	const components = useRegistry(Components);
	const state = useSyncExternalStore(listen ? display.subscribe : inactive, display.snapshot);
	const desktop = useSyncExternalStore(listen ? computer.subscribe : inactive, computer.snapshot);
	const nativeTabs = nativeProvider(components?.get(PaneTabBar.name)) && nativeProvider(components?.get(PaneTab.name));
	const reason = !supported ? "islandUnsupported" : state === "ready" || state === "opaque" ? null : state;
	return { room: reason === null, reason, opaque: state === "opaque", nativeTabs, desktop } as const;
}
