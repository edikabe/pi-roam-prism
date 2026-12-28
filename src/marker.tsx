import { useSyncExternalStore } from "react";
import styles from "./aurora.module.css";
import type { Store } from "./store.ts";

// The marker owns every page effect. Removing it also exposes any newer Tuning choices.
export function Marker({ store }: { store: Store }) {
	const look = useSyncExternalStore(store.subscribe, store.snapshot);
	return (
		look && (
			<span
				hidden
				className={styles.marker}
				data-prism={look.theme}
				data-light={look.intensity}
				data-icons={look.icons || undefined}
			/>
		)
	);
}
