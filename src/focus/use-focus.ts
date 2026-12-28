import { useCommand } from "@earendil-works/pi-roam/v1/web";
import { groupOf, type PaneGroupId, type PaneLayoutProps } from "@earendil-works/pi-roam/v1/web/layout";
import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { type Pair, touches } from "../islands/pairs.ts";
import { dismiss } from "./policy.ts";
import { islandTree, project } from "./projection.ts";
import { toggleFocus, toggleIsland } from "./shortcut.ts";
import { type Level, resolve, selected, type Target } from "./target.ts";

// A button can belong to a different group than the current route. Project
// the command target too, without writing a history step or clearing host zoom.
export function useFocus(
	props: PaneLayoutProps,
	pairs: readonly Pair[],
	area: RefObject<HTMLElement | null> | undefined,
) {
	const { focused, tree } = props;
	const [target, setTarget] = useState<Target>();
	const active = resolve(tree, pairs, target, focused, area);
	const current = active?.group ?? (focused && groupOf(tree, focused)?.paneGroup);
	const origin = useRef<HTMLElement | null>(null);
	const restore = useRef(false);
	function remember() {
		const at = document.activeElement;
		if (!active) origin.current = at instanceof HTMLElement && area?.current?.contains(at) ? at : null;
	}
	function leave() {
		restore.current = true;
		setTarget(undefined);
	}
	function change(group: PaneGroupId, level: Level) {
		if (!focused || !area || (level === "island" && !touches(pairs, group))) return;
		if (selected(active, group) === level) {
			leave();
			return;
		}
		if (!active && !origin.current) remember();
		setTarget({ group, level, host: focused, area });
	}
	useLayoutEffect(() => {
		if (active) return;
		if (target) setTarget(undefined);
		if (restore.current && origin.current?.isConnected && origin.current.getClientRects().length)
			origin.current.focus({ preventScroll: true });
		restore.current = false;
		origin.current = null;
	}, [active, target]);
	useLayoutEffect(() => {
		if (!active) return;
		// Menus, IME and Stop get first refusal. Never consume a key on Pi's behalf.
		const key = (e: KeyboardEvent) => {
			if (dismiss(e) && e.target instanceof Node && area?.current?.contains(e.target)) leave();
		};
		window.addEventListener("keydown", key);
		return () => window.removeEventListener("keydown", key);
	});
	function shortcut(level: Level) {
		if (!area || !current || (level === "island" && !touches(pairs, current))) return;
		return () => {
			remember();
			change(current, level);
		};
	}
	useCommand(toggleFocus, shortcut("pane"));
	useCommand(toggleIsland, shortcut("island"));
	function render(base: PaneLayoutProps): PaneLayoutProps {
		if (!active) return base;
		const projection =
			active.level === "pane"
				? project(base, active.pane, leave)
				: { ...base, tree: islandTree(tree, active.visible) };
		return {
			...projection,
			focused: active.pane,
			onChange(edit) {
				if (edit.kind === "zoom" && active.level === "island") setTarget(undefined);
				projection.onChange(edit);
			},
			onFocus(pane, how) {
				const group = groupOf(tree, pane)?.paneGroup;
				if (group && active.visible.has(group) && how.by === "press") {
					setTarget({ group, level: active.level, host: active.host, area: active.area });
					return;
				}
				setTarget(undefined);
				base.onFocus(pane, how);
			},
		};
	}
	return { active, render, change, remember };
}
