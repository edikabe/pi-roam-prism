import { Popover, useCommandKeys, useMessages, usePopup, ViewColumn2Icon } from "@earendil-works/pi-roam/v1/web";
import { useRef } from "react";
import { messages } from "../messages.ts";
import styles from "./lens.module.css";
import { toggleFocus, toggleIsland } from "./shortcut.ts";
import type { Level } from "./target.ts";

export function Corners({ restore = false }: { restore?: boolean }) {
	return (
		<svg
			width="18"
			height="18"
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.9"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={restore ? "M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5" : "M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"} />
		</svg>
	);
}
export function FocusButton({
	level,
	paired,
	hideBand,
	hideRail,
	change,
	remember,
}: {
	level?: Level;
	paired: boolean;
	hideBand: boolean;
	hideRail: boolean;
	change: (level: Level) => void;
	remember: () => void;
}) {
	const { t } = useMessages(messages),
		popup = usePopup();
	const keys = useCommandKeys(toggleFocus),
		islandKeys = useCommandKeys(toggleIsland);
	const panel = level === "pane",
		island = level === "island";
	const label = t(panel ? "exit" : "focus");
	const leaving = useRef(false);
	return (
		<span
			className={styles.controls}
			data-hide-band={hideBand || undefined}
			data-hide-rail={hideRail || undefined}
			onPointerDownCapture={(e) => {
				// Popup presses bubble through the React portal, not the band.
				if (e.target instanceof Node && e.currentTarget.contains(e.target)) remember();
			}}
			onKeyDownCapture={(e) => {
				if ((e.key === "Enter" || e.key === " ") && e.target instanceof Node && e.currentTarget.contains(e.target))
					remember();
			}}
		>
			<button
				type="button"
				className={styles.lens}
				data-prism-focus={panel ? "on" : "off"}
				aria-label={label}
				title={keys ? `${label} · ${keys}` : label}
				onMouseDown={(e) => e.preventDefault()}
				onClick={(event) => {
					if (!event.currentTarget.closest("section")?.contains(document.activeElement))
						event.currentTarget.focus({ preventScroll: true });
					change("pane");
				}}
			>
				<Corners restore={panel} />
			</button>
			{paired && (
				<Popover.Root popup={popup}>
					<Popover.Trigger
						className={styles.arrow}
						onClick={() => {
							leaving.current = false;
						}}
						data-prism-focus-level={island ? "island" : "choose"}
						aria-label={t("level")}
						title={t("level")}
					>
						<svg
							width="12"
							height="12"
							aria-hidden="true"
							viewBox="0 0 12 12"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.5"
						>
							<path d="m2 4 4 4 4-4" />
						</svg>
					</Popover.Trigger>
					<Popover.Portal>
						<Popover.Positioner align="end" sideOffset={6}>
							<Popover.Popup className={styles.menu} finalFocus={() => !leaving.current} aria-label={t("level")}>
								{(["pane", "island"] as const).map((choice) => {
									const exit = level === choice;
									return (
										<button
											key={choice}
											type="button"
											data-prism-choice={choice}
											onClick={() => {
												leaving.current = exit;
												popup.onOpenChange(false);
												change(choice);
											}}
										>
											{exit || choice === "pane" ? <Corners restore={exit} /> : <ViewColumn2Icon />}
											{t(exit ? "exit" : choice === "pane" ? "paneOnly" : "wholeIsland")}
											<kbd>{choice === "pane" ? keys : islandKeys}</kbd>
										</button>
									);
								})}
							</Popover.Popup>
						</Popover.Positioner>
					</Popover.Portal>
				</Popover.Root>
			)}
			{hideBand && island && (
				<button
					className={styles.lens}
					data-prism-restore=""
					type="button"
					title={t("exit")}
					aria-label={t("exit")}
					onClick={() => change("island")}
				>
					<Corners restore />
				</button>
			)}
		</span>
	);
}
