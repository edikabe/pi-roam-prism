import { isChordError, type Writable } from "@earendil-works/pi-roam/v1";

// During an in-place web script update an old Gate can commit after Pi has
// ended its writable. Only the new Gate owns the replacement; never retry.
export function publishLayout<T>(out: Pick<Writable<T>, "set">, entries: T) {
	try {
		out.set(entries);
	} catch (error) {
		if (!isChordError(error, "released") || error.reason !== "ended") throw error;
	}
}
