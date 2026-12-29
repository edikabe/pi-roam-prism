import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import { apply, collection, pref, root, route, shot, shown, themeSection, tile, toggle, workSection } from "./page.ts";

const current = (selector: string) => shown(`${selector}[aria-current="page"]`);
const fits = `Array.from(document.querySelectorAll('[data-prism-panel], [data-prism-panel] button, [data-prism-panel] summary')).every(el=>el.scrollWidth<=el.clientWidth+1)`;
const inView = (selector: string) =>
	`(()=>{const e=document.querySelector('${selector}'); const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint((r.left+r.right)/2,r.bottom-3))})()`;
const islands = "[data-prism-island-enable]";
const focusHelp = "[data-prism-layout] summary";
const islandHelp = "[data-prism-island-panel] summary";

test(
	"Preferences · two keyboard destinations, live help and an undisturbed preview",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins: [root], as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await pref(page, "language", "fr");
			await pref(page, "theme", "dark");
			await page.open(route);
			await b.wait(current(themeSection));
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-section]').length`), 2);
			assert.equal(await b.evaluate(shown(islands)), false);
			assert.equal(await b.evaluate(shown("[data-prism-icons]")), false);
			await b.click(toggle);
			await b.wait(shown("[data-prism-icons]"));
			await b.settled(toggle);
			assert.ok(await b.evaluate(inView("[data-prism-icons]")));
			assert.equal(
				await b.evaluate(
					`new Set([...document.querySelectorAll('[data-prism-collection]')].map(e=>e.offsetTop)).size`,
				),
				1,
			);
			await b.click(collection("cooking"));
			await b.click(tile("orange"));
			await b.click('[data-prism-mode="light"]');
			assert.equal(await b.evaluate(shown("[data-prism-icons]")), false);
			assert.ok(await b.evaluate(inView(apply)));
			const arrow = '[data-prism-previous="theme"]';
			const position = await b.box(arrow);
			await b.click(arrow);
			await b.wait(shown('[data-preview][data-scene="egg"]'));
			assert.equal((await b.box(arrow)).x, position.x);
			await b.click('[data-prism-next="theme"]');
			await b.evaluate(`document.querySelector('${themeSection}').focus()`);
			for (const type of ["keyDown", "keyUp"])
				await b.call("Input.dispatchKeyEvent", { type, key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
			assert.ok(await b.evaluate(`document.activeElement.matches('${workSection}')`));
			await b.enter();
			await b.wait(current(workSection));
			await b.wait(shown(islands));
			assert.equal(await b.evaluate(shown(apply)), false);
			assert.equal(await b.evaluate(shown(islandHelp)), false);
			await b.click(islands);
			await b.wait(shown(islandHelp));
			await b.settled(focusHelp);
			assert.ok(await b.evaluate(inView(focusHelp)));
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-panel] details[open]').length`), 0);
			await shot(page, "workspace-fr");
			for (const selector of [islandHelp, focusHelp]) {
				await b.evaluate(`document.querySelector('${selector}').focus()`);
				await b.enter();
				assert.ok(await b.evaluate(`document.querySelector('${selector}').parentElement.open`));
			}
			await pref(page, "language", "en");
			await b.wait(`document.querySelector('${workSection}').textContent==='Workspace'`);
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-panel] details[open]').length`), 2);
			assert.ok(await b.evaluate(shown("[data-prism-layout] details kbd")));
			await b.click(themeSection);
			await b.wait(current(themeSection));
			assert.ok(await b.evaluate(shown('[data-preview][data-scene="orange"][data-mode="light"]')));
			assert.ok(await b.evaluate(`!!document.querySelector('[data-prism="aurora"]')`));
			assert.ok(await b.evaluate(fits));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Preferences · mobile deep links, no unavailable switches, forced colors and resize",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage(
			{ plugins: [root], as: owner, viewport: { width: 320, height: 680, phone: true } },
			ctx,
		);
		const b = page.browser;
		try {
			await pref(page, "language", "fr");
			await pref(page, "theme", "light");
			await page.open(`${route}/workspace`);
			await b.wait(shown(toggle));
			assert.ok(await b.evaluate(shown("[data-prism-wide-only]")));
			assert.equal(await b.evaluate(shown(workSection)), false);
			assert.equal(await b.evaluate(shown(islands)), false);
			assert.ok(await b.evaluate(fits));
			await b.click(toggle);
			assert.ok(await b.evaluate(fits));
			await shot(page, "themes-small");
			await b.call("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
			await b.size({ width: 1280, height: 900, phone: false });
			await b.wait(current(workSection));
			assert.equal(await b.evaluate(shown("[data-prism-wide-only]")), false);
			assert.equal(
				await b.evaluate(`getComputedStyle(document.querySelector('${workSection}')).textDecorationLine`),
				"underline",
			);
			await b.wait(`document.querySelector('[data-prism-island-panel] p').textContent.includes('couleurs forcées')`);
			assert.equal(await b.evaluate(shown(islands)), false);
			await b.call("Emulation.setEmulatedMedia", { features: [] });
			await b.wait(shown(islands));
			await b.wait(shown("[data-prism-keep-rail]"));
			assert.ok(await b.evaluate(fits));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
