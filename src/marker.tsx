import { useLayoutEffect } from "react";
import styles from "./themes.module.css";
import { artwork, installArtwork } from "./workshop/artwork.ts";
import { useStudio } from "./workshop/studio.ts";

// The marker owns every page effect. Removing it also exposes any newer Tuning choices.
export function Marker() {
	const { look } = useStudio();
	useLayoutEffect(() => {
		if (look?.theme === "creation") return installArtwork(document, artwork(look));
	}, [look]);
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
