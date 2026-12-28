import {
	contribute,
	type FacetHost,
	type FacetSelf,
	type PiRoamPrincipal,
	WebScripts,
	type Writable,
} from "@earendil-works/pi-roam/v1";
import {
	Components,
	command,
	componentOf,
	pageHold,
	useComponent,
	useHeld,
	useRegistry,
} from "@earendil-works/pi-roam/v1/web";
import { PaneLayout } from "@earendil-works/pi-roam/v1/web/layout";
import { composerPart } from "@earendil-works/pi-roam/v1/web/transcript";
import { useLayoutEffect, useRef } from "react";
import type { IslandStore } from "../islands/settings.ts";
import { prism } from "../plugin.ts";
import { Focus } from "./button.tsx";
import { decorate, isDelegate } from "./grid.tsx";
import { nativeProvider, registration } from "./policy.ts";
import { publishLayout } from "./publish.ts";
import { createSettings } from "./settings.ts";
import { toggleFocus } from "./shortcut.ts";

type Entries = readonly ReturnType<typeof componentOf>[];
const scripts = ["scripts"] as const;
// One decision per page mount, never on a Focus toggle. Withdraw before a new client script set can
// install a competing layout. Pi remounts page holds once it has applied the scripts (docs/page.md).
function Gate({ out, islands }: { out: Writable<Entries>; islands: IslandStore }) {
	const held = useHeld(WebScripts, {}, scripts);
	const value = held.kind === "ready" ? held.held.data.scripts : undefined;
	const revision = value?.kind === "built" ? value.set.combined : undefined;
	const firstCommit = useRef(true);
	const running = useRef<string | undefined>(undefined);
	const native = useComponent(PaneLayout);
	const provider = useRegistry(Components)?.get(PaneLayout.name);
	useLayoutEffect(() => {
		// Pi rebuilds all views and page holds together on apply. A tab band in that same
		// commit is not a prior live grid. Never attach late once a grid has been painted.
		const initial = firstCommit.current;
		firstCommit.current = false;
		if (!revision || !native || !provider) return;
		const decision = registration(
			running.current,
			revision,
			isDelegate(provider.value.component),
			nativeProvider(provider),
			!initial && running.current === undefined && document.querySelector("[data-pane-tabs]") !== null,
		);
		running.current ??= revision;
		if (decision === "withdraw") publishLayout(out, []);
		if (decision === "install" && CSS.supports("selector(:has(*))"))
			publishLayout(out, [componentOf(PaneLayout, decorate(native, islands), { replaces: true })]);
	}, [native, provider, revision, out, islands]);
	return null;
}
export function registerFocus(host: FacetHost<PiRoamPrincipal>, self: FacetSelf, islands: IslandStore) {
	const settings = createSettings();
	contribute(host, prism.id("layout"), (live) => {
		const out = live.writable<Entries>([]);
		live.contribute(Components, out);
		pageHold(live, () => <Gate out={out} islands={islands} />);
	});
	command(self, toggleFocus);
	composerPart(self, {
		slot: "controls",
		part: prism.id("focus"),
		component: (props) => <Focus {...props} settings={settings} />,
	});
	return settings;
}
