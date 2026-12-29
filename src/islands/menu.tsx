import {
	AddIcon,
	AppsIcon,
	Popover,
	useKindIcon,
	useMessages,
	usePageView,
	usePopup,
	ViewAgendaIcon,
	ViewColumn2Icon,
} from "@earendil-works/pi-roam/v1/web";
import type { SessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import { useState } from "react";
import { messages } from "../messages.ts";
import { Chooser } from "../mosaic/chooser.tsx";
import { useMosaic } from "../mosaic/use-mosaic.ts";
import { type Choice, menuState, sessionPlace } from "./creation.ts";
import type { Panel } from "./inherited.ts";
import { InheritedPanels } from "./inherited-panels.tsx";
import styles from "./menu.module.css";
import type { Placement } from "./placement.ts";
import type { Controls } from "./use-composition.ts";
import type { useCreation } from "./use-creation.tsx";

function TileIcon() {
	return (
		<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
			<rect x="2" y="2.5" width="16" height="15" rx="2.5" />
			<path d="M9 3v14m0-7h9m-4.5 0v7" />
		</svg>
	);
}
const choices = [
	["island", AppsIcon],
	["right", ViewColumn2Icon],
	["bottom", ViewAgendaIcon],
	["tab", AddIcon],
	["mosaic", TileIcon],
] as const;
const joinKeys = { left: "joinLeft", right: "joinRight", top: "joinTop", bottom: "joinBottom" } as const;
export function IslandMenu({
	controls,
	tabs,
	create,
}: {
	controls: Controls;
	tabs: SessionTabs;
	create: ReturnType<typeof useCreation>["create"];
}) {
	const popup = usePopup(),
		{ t } = useMessages(messages);
	const [placement, setPlacement] = useState<(typeof choices)[number][0]>("island");
	const iconOf = useKindIcon();
	const page = usePageView();
	const path = page.kind === "app" ? page.path : [];
	const workspace = sessionPlace(path.at(-1));
	function renderPanel({ thing, name, kind }: Panel) {
		const Icon = iconOf(kind);
		return (
			<button type="button" key={thing} title={name} data-prism-thing={thing} {...row({ kind: "thing", thing })}>
				<Icon />
				{name}
			</button>
		);
	}
	const { things, entries } = tabs;
	const { unopened, empty, mayMake } = menuState(things, entries.length, tabs.make);
	const label = t(unopened ? "composeUnopened" : "compose");
	const destination = controls.frame && placement === "mosaic" ? "island" : placement;
	const mosaic = useMosaic(controls.id, controls.targets, popup.open && destination === "mosaic", (dock, pick) =>
		choose(dock, pick),
	);
	function choose(where: Placement, pick: Choice) {
		run(() => {
			if (pick.kind !== "new") controls.open(where, pick);
			else if (create) create(controls.id, where);
			else tabs.make?.();
		});
	}
	function row(pick: Choice) {
		if (destination === "mosaic") return mosaic.row(pick);
		const where = destination;
		return { onClick: () => choose(where, pick) };
	}
	function run(action: () => void) {
		popup.onOpenChange(false);
		action();
	}
	return (
		<Popover.Root popup={popup}>
			{!controls.frame && <span hidden ref={mosaic.register} />}
			<Popover.Trigger
				className={styles.trigger}
				aria-label={label}
				title={label}
				data-prism-compose=""
				onClick={() => setPlacement("island")}
			>
				<svg
					width="19"
					height="19"
					aria-hidden="true"
					viewBox="0 0 20 20"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeLinecap="round"
				>
					<path d="M16.5 8V5a2 2 0 0 0-2-2h-10a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2H10M9 3v14M15.5 11v7M12 14.5h7" />
				</svg>
				{unopened && <span className={styles.dot} data-prism-unopened="" aria-hidden="true" />}
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Positioner align="start" sideOffset={6}>
					<Popover.Popup
						className={styles.menu}
						data-prism-dragging={mosaic.dragging || undefined}
						data-prism-composer={popup.open ? "" : undefined}
						aria-label={t("compose")}
					>
						{controls.frame && (
							<button type="button" data-prism-unpair="" onClick={() => run(controls.unpair)}>
								{t("detachPane")}
							</button>
						)}
						{controls.options.map((option) => (
							<button
								type="button"
								key={option.side}
								data-prism-join={option.side}
								onClick={() => run(option.join)}
							>
								{t(joinKeys[option.side])}
							</button>
						))}
						{controls.extract && (
							<button type="button" data-prism-extract="" onClick={() => run(() => controls.extract?.())}>
								{t("extract")}
							</button>
						)}
						<fieldset className={styles.placements}>
							<legend>{t("openAs")}</legend>
							{choices.map(([key, Icon]) =>
								controls.frame && key === "mosaic" ? null : (
									<button
										type="button"
										key={key}
										data-prism-place={key}
										onClick={() => setPlacement(key)}
										aria-pressed={key === destination}
									>
										<Icon />
										{t(key)}
									</button>
								),
							)}
						</fieldset>
						{destination === "mosaic" && <Chooser mosaic={mosaic} />}
						<div className={styles.list} data-prism-views={destination}>
							{entries.map(({ part, title, icon: Icon }) => (
								<button type="button" data-prism-add={part} key={part} {...row({ kind: "part", part })}>
									<Icon />
									{title}
								</button>
							))}
							{things.kind === "ready" && things.rows.map(renderPanel)}
							{things.kind === "failed" && (
								<p aria-live="polite">
									{t("listFailed")} {things.error}
								</p>
							)}
							{!workspace && empty && <p>{t("noViews")}</p>}
							{mayMake && (
								<button type="button" data-prism-new="" {...row({ kind: "new" })}>
									<AddIcon />
									{t("newThing")}
								</button>
							)}
							{workspace && popup.open && (
								<InheritedPanels
									key={workspace}
									workspace={workspace}
									ancestors={path.slice(0, -1)}
									tabs={tabs}
									renderPanel={renderPanel}
									empty={empty}
								/>
							)}
						</div>
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}
