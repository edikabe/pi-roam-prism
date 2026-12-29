import type { RouteShape } from "@earendil-works/pi-roam/v1/web";
import { destination } from "./policy.ts";

// Pi stores each side part's route in history and in the layout. Never put
// the target URL (possibly signed) there or load one supplied by a route.
export const visitRoute: RouteShape<string | undefined> = {
	format: (id) => (id ? [id] : []),
	parse: (parts) => {
		if (!parts.length) return { value: undefined, inner: [] };
		if (parts.length === 1 && /^[a-f0-9]{32}$/.test(parts[0])) return { value: parts[0], inner: [] };
	},
};

type Store = Pick<Storage, "getItem" | "setItem">;
export function visits(
	person: string,
	session: string,
	storage: () => Store = () => sessionStorage,
	random = () => crypto.getRandomValues(new Uint8Array(16)),
) {
	const key = (id: string) => `edikabe.prism.web:${person}:${session}:${id}`;
	return {
		add(url: URL) {
			const id = Array.from(random(), (n) => n.toString(16).padStart(2, "0")).join("");
			try {
				storage().setItem(key(id), url.href);
				return id;
			} catch {
				// Private browsing / quota: let the original link open normally.
				return undefined;
			}
		},
		read(id: string | undefined, origin: string) {
			if (!id) return;
			try {
				return destination(storage().getItem(key(id)), origin);
			} catch {
				return undefined;
			}
		},
	};
}
