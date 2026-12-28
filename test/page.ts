import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { MyPreferences } from "@earendil-works/pi-roam/v1/preferences";
import type { OpenedPage } from "@earendil-works/pi-roam/v1/testing";
export const route = "/?app=pi.coding.app&modal=pi.chrome.me/prism";
export const toggle = "[data-prism-enable]";
export const shown = (q: string) => `document.querySelector('${q}')?.getClientRects().length > 0`;
export let root: string;
const temps: string[] = [];
export async function stage(source: string) {
	const dest = await mkdtemp(join(tmpdir(), "prism-test-"));
	temps.push(dest);
	for (const name of ["src", "plugin.json", "README.md", "README.fr.md"])
		await cp(join(source, name), join(dest, name), { recursive: true });
	return dest;
}
before(async () => {
	root = await stage(join(import.meta.dirname, ".."));
});
after(async () => {
	for (const temp of temps) await rm(temp, { recursive: true, force: true });
});
export async function pref(page: OpenedPage, key: "theme" | "language", value: string) {
	const client = await page.server.client(page.as, ctx);
	await client.root(
		async (host) => (await host.get(MyPreferences, { key: `pi.chrome.${key}` })).set({ version: 1, value }, host),
		ctx,
	);
}
export async function shot(page: OpenedPage, name: string) {
	const dest = process.env.PRISM_SHOTS;
	if (!dest) return;
	// Wait for Pi’s own fade-in; never wait for an infinite activity animation.
	await page.browser.evaluate(
		`Promise.allSettled(document.getAnimations().filter(a=>a.effect?.getTiming().iterations===1).map(a=>a.finished)).then(()=>true)`,
	);
	await page.browser.screenshot(join(dest, `${name}.png`));
}
