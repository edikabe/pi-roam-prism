import type { PaneGroupId } from "@earendil-works/pi-roam/v1/web/layout";
import { type PointerEvent, useCallback, useLayoutEffect, useRef, useState } from "react";
import type { Choice } from "../islands/creation.ts";
import { type Box, type Dock, direction, hit, sameDock, type Zone } from "./geometry.ts";

import { begin, dropped, moved, type Press } from "./gesture.ts";

type Targets = Map<PaneGroupId, HTMLElement>;

// The public band's direct parent is the group. Register only our own marker,
// never another layout's bands, the sidebar, or a pane in a shared island.
function frame(marker: HTMLElement | undefined) {
	const group = marker?.closest("[data-pane-tabs]")?.parentElement;
	return group?.matches("section") && group.isConnected ? group : undefined;
}
export function acceptsDock(targets: Targets, dock: Dock) {
	const box = frame(targets.get(dock.paneGroup))?.getBoundingClientRect();
	return !!box && direction(box, dock.edge) === dock.edge;
}
function at(targets: Targets, x: number, y: number): Dock | undefined {
	for (const [paneGroup, marker] of targets) {
		const box = frame(marker)?.getBoundingClientRect();
		const edge = box && hit(box, x, y);
		if (edge) return { paneGroup, edge };
	}
}
export function useMosaic(
	id: PaneGroupId,
	targets: Targets,
	active: boolean,
	place: (dock: Dock, pick: Choice) => void,
) {
	const register = useCallback(
		(marker: HTMLSpanElement | null) => {
			if (!marker) return;
			targets.set(id, marker);
			return () => {
				if (targets.get(id) === marker) targets.delete(id);
			};
		},
		[id, targets],
	);
	const [zone, setZone] = useState<Zone>("auto");
	const [box, setBox] = useState<Box>();
	const press = useRef<Press | undefined>(undefined);
	const blockClick = useRef(false);
	const [drag, setDrag] = useState<{ dock?: Dock }>();
	useLayoutEffect(() => {
		if (!active) return;
		const element = frame(targets.get(id));
		if (!element) return;
		const measure = () => setBox(element.getBoundingClientRect());
		const observer = new ResizeObserver(measure);
		measure();
		observer.observe(element);
		function cancel() {
			if (press.current) blockClick.current = true;
			press.current = undefined;
			setDrag(undefined);
		}
		window.addEventListener("blur", cancel);
		return () => {
			window.removeEventListener("blur", cancel);
			observer.disconnect();
			cancel();
			setZone("auto");
			setBox(undefined);
		};
	}, [active, id, targets]);
	const edge = box && direction(box, zone);
	const preview = drag ? drag.dock : edge ? { paneGroup: id, edge } : undefined;
	const group = preview?.paneGroup,
		side = preview?.edge;
	useLayoutEffect(() => {
		if (!active || !group || !side) return;
		const marker = targets.get(group);
		if (!marker) return;
		marker.dataset.prismPreview = side;
		return () => {
			delete marker.dataset.prismPreview;
		};
	}, [active, group, side, targets]);
	function row(pick: Choice) {
		function cancel(e: PointerEvent) {
			if (press.current?.pointerId === e.pointerId) {
				press.current = undefined;
				setDrag(undefined);
			}
		}
		return {
			onPointerDown(e: PointerEvent<HTMLButtonElement>) {
				if (!active || press.current) return;
				blockClick.current = false;
				const start = begin(e);
				if (!start) return;
				e.currentTarget.setPointerCapture(e.pointerId);
				press.current = start;
			},
			onPointerMove(e: PointerEvent) {
				const start = press.current;
				if (!start || !moved(start, e)) return;
				start.moved = true;
				blockClick.current = true;
				const dock = at(targets, e.clientX, e.clientY);
				if (!drag || !sameDock(drag.dock, dock)) setDrag({ dock });
			},
			onPointerCancel: cancel,
			onLostPointerCapture: cancel,
			onPointerUp(e: PointerEvent) {
				const start = press.current;
				if (!start || start.pointerId !== e.pointerId) return;
				cancel(e);
				if (!start.moved) return;
				const dock = at(targets, e.clientX, e.clientY);
				// Never open on release outside, over a vanished group, or on an edge
				// that did not have a preview. Ignore the click synthesized after a drag.
				const accepted = dropped(drag?.dock, dock);
				if (active && accepted) place(accepted, pick);
			},
			onClick(e: { detail: number }) {
				if (!active || press.current?.moved) return;
				if (e.detail && blockClick.current) {
					blockClick.current = false;
					return;
				}
				const current = frame(targets.get(id))?.getBoundingClientRect();
				if (edge && current && direction(current, zone) === edge) place({ paneGroup: id, edge }, pick);
			},
		};
	}
	return { register, dragging: !!drag, box, zone, setZone, edge, row };
}
