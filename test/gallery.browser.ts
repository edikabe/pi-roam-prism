import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import { collections, themes } from "../src/collections.ts";
import { apply, back, chooseTheme, collection, pref, root, route, shot, shown, tile, toggle } from "./page.ts";

const panelText = (text: string) => `document.querySelector('[data-prism-panel]').textContent.includes('${text}')`;
const effect = `(()=>{const s=getComputedStyle(document.body);return [getComputedStyle(document.querySelector('main')).backgroundImage,...['--prism-image','--prism-base','--prism-depth','--semantic-color-background-canvas','--semantic-color-background-surface','--semantic-color-background-fill-secondary','--semantic-color-icon-secondary'].map(k=>s.getPropertyValue(k))]})()`;
const favorite = (id: string) => `[data-prism-favorite="${id}"]`;
const fits = `Array.from(document.querySelectorAll('[data-prism-panel],[data-prism-theme],[data-prism-collection],[data-prism-apply]')).every(e=>e.scrollWidth<=e.clientWidth+1)`;
const favorites = "[data-prism-favorites]";
for (const viewport of [DESKTOP, { width: 390, height: 844, phone: true }])
	test(`Collections · ${viewport.width} · browse, preview, switch, reset`, { skip: BROWSER_SKIP }, async () => {
		const page = await openPage({ plugins: [root], as: owner, viewport }, ctx);
		const b = page.browser;
		try {
			await pref(page, "language", "en");
			await pref(page, "theme", "dark");
			await page.open(route);
			await b.wait(shown(toggle));
			await b.wait(`document.documentElement.dataset.colorScheme==='dark'`);
			if (viewport.width === 390) {
				assert.equal(await b.evaluate(shown("[data-prism-section]")), false);
				assert.equal(await b.evaluate(shown("[data-prism-keep-rail]")), false);
				assert.equal(await b.evaluate(shown("[data-prism-island-enable]")), false);
				assert.equal(await b.evaluate(shown("[data-prism-wide-only]")), false);
			}
			const before = await b.evaluate(effect);
			for (const c of collections) assert.ok(await b.evaluate(shown(collection(c.id))));
			assert.ok(await b.evaluate(fits));
			await shot(page, `collections-${viewport.width}-en`);
			await b.click(collection("geometry"));
			await b.click('[data-prism-previous="collection"]');
			await b.wait(shown(tile("aurora")));
			await b.evaluate(`document.querySelector('${tile("tokyo")}').focus()`);
			await b.enter();
			await b.wait(panelText("Enable Tokyo After Dark"));
			assert.deepEqual(await b.evaluate(effect), before);
			await pref(page, "language", "fr");
			await b.wait(panelText("Activer Tokyo After Dark"));
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism]').length`), 0);
			await b.click(apply);
			await b.wait(`!!document.querySelector('[data-prism="tokyo"]')`);
			await b.click('[data-prism-level="vivid"]');
			await b.click("[data-prism-icons]");
			await b.click(back);
			await shot(page, `collections-${viewport.width}-fr`);
			const images = new Set<string>();
			for (const c of collections) {
				await b.click(collection(c.id));
				assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-theme]').length`), c.items.length);
				if (c.id === "cooking" || c.id === "astrology") await shot(page, `${c.id}-${viewport.width}`);
				for (const theme of c.items) {
					const current = await b.evaluate(effect);
					await b.click(tile(theme));
					await b.wait(shown(`[data-preview][data-scene="${theme}"]`));
					assert.deepEqual(await b.evaluate(effect), current);
					const preview = await b.evaluate<string>(
						`getComputedStyle(document.querySelector('[data-preview]')).backgroundImage`,
					);
					assert.match(preview, /^url\(/);
					images.add(preview);
					assert.equal(
						await b.evaluate(
							`(async()=>{const img=new Image();img.src=(${JSON.stringify(preview)}).slice(5,-2);await img.decode();return img.naturalWidth>0})()`,
						),
						true,
					);
					assert.ok(await b.evaluate(fits), theme);
					await b.click(apply);
					await b.wait(`!!document.querySelector('[data-prism="${theme}"][data-icons][data-light="vivid"]')`);
					assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism]').length`), 1);
					assert.equal(
						await b.evaluate(`document.querySelectorAll('[data-prism-theme][aria-current=true]').length`),
						1,
					);
					const [bg] = await b.evaluate<string[]>(effect);
					assert.ok(bg.includes(preview), theme);
					assert.ok(await b.evaluate(fits), theme);
				}
				await b.click(back);
			}
			assert.equal(images.size, themes.length);
			if (viewport.width === 1280) {
				await pref(page, "theme", "light");
				await b.wait(`document.documentElement.dataset.colorScheme==='light'`);
				for (const theme of themes) {
					await chooseTheme(page, theme);
					await b.wait(`!!document.querySelector('[data-prism="${theme}"]')`);
					const [background] = await b.evaluate<string[]>(effect);
					assert.ok(background.includes("url("));
				}
				await pref(page, "theme", "dark");
				await b.wait(`document.documentElement.dataset.colorScheme==='dark'`);
			}
			await b.click(toggle);
			await b.wait(`!document.querySelector('[data-prism]')`);
			await b.wait(panelText("Activer Aurora"));
			assert.deepEqual(await b.evaluate(effect), before);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	});
test(
	"Favorites and glass previews are independent of activation, browser reload and language",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins: [root], as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await pref(page, "language", "fr");
			await pref(page, "theme", "dark");
			await page.open(route);
			await b.wait(shown(toggle));
			await b.wait(panelText("Géométrie"));
			await b.click(favorites);
			await b.wait(panelText("Utilisez les cœurs"));
			await b.click(back);
			await b.click(collection("astrology"));
			await b.click(favorite("gemini"));
			await b.click(tile("gemini"));
			await b.click('[data-prism-mode="light"]');
			await shot(page, "gemini-light-fr");
			await b.wait(
				`getComputedStyle(document.querySelector('[data-preview]')).colorScheme==='light'&&document.documentElement.dataset.colorScheme==='dark'`,
			);
			await b.click('[data-prism-previous="theme"]');
			await b.wait(panelText("8 / 8"));
			await b.wait(panelText("Activer Verseau"));
			for (const type of ["keyDown", "keyUp"])
				await b.call("Input.dispatchKeyEvent", {
					type,
					key: "ArrowRight",
					code: "ArrowRight",
					windowsVirtualKeyCode: 39,
				});
			await b.wait(panelText("1 / 8"));
			await b.wait(panelText("Activer Gémeaux"));
			await pref(page, "language", "en");
			await b.wait(panelText("Enable Gemini"));
			await b.wait(shown(`${favorite("gemini")}[aria-label="Remove Gemini from favorites"]`));
			await b.click('[data-prism-mode="dark"]');
			await shot(page, "gemini-dark-en");
			await b.click(back);
			await b.wait(`document.activeElement.matches('${tile("gemini")}')`);
			await b.click('[data-prism-next="collection"]');
			await b.click(tile("egg"));
			await b.click(favorite("egg"));
			await b.click(back);
			await b.click(favorite("ramen"));
			await b.click(tile("egg"));
			assert.equal(await b.evaluate(`!!document.querySelector('[data-prism]')`), false);
			await b.click(apply);
			await b.click('[data-prism-level="soft"]');
			await b.click("[data-prism-icons]");
			await b.reload();
			await b.wait(shown(toggle));
			await b.wait(`!!document.querySelector('[data-prism="egg"][data-icons][data-light="soft"]')`);
			await b.wait(panelText("Active theme: Fried egg"));
			const before = await b.evaluate(effect);
			await b.click(favorites);
			await b.wait(shown(tile("gemini")));
			assert.ok(await b.evaluate(shown(tile("egg"))));
			assert.ok(await b.evaluate(shown(tile("ramen"))));
			await b.click(favorite("ramen"));
			assert.equal(await b.evaluate(shown(tile("ramen"))), false);
			await b.click(tile("gemini"));
			await b.click('[data-prism-mode="light"]');
			assert.deepEqual(await b.evaluate(effect), before);
			await b.evaluate(`document.querySelector('${apply}').focus()`);
			for (const type of ["keyDown", "keyUp"])
				await b.call("Input.dispatchKeyEvent", {
					type,
					key: "ArrowLeft",
					code: "ArrowLeft",
					windowsVirtualKeyCode: 37,
				});
			await b.wait(
				`document.activeElement.matches('[data-prism-previous="theme"]')&&document.querySelector('${apply}').disabled`,
			);
			await b.click('[data-prism-next="theme"]');
			await b.wait(shown(`${apply}[data-prism-apply="gemini"]`));
			await b.click(favorite("gemini"));
			await b.wait(`document.activeElement.matches('${favorite("egg")}')`);
			await b.wait(shown(tile("egg")));
			assert.equal(await b.evaluate(shown(tile("gemini"))), false);
			await b.click(toggle);
			await b.reload();
			await b.wait(shown(toggle));
			await b.click(favorites);
			await b.wait(shown(tile("egg")));
			await b.click(favorite("egg"));
			await b.wait(panelText("Use the hearts"));
			await b.wait(`document.activeElement.matches('${back}')`);
			assert.equal(await b.evaluate(`!!document.querySelector('[data-prism]')`), false);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"At 320px the preview stays inside the panel and respects display preferences",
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
			await page.open(route);
			await b.wait(shown(toggle));
			await b.wait(`document.documentElement.dataset.colorScheme==='light'`);
			await b.click(collection("cooking"));
			await b.click(tile("orange"));
			await b.click(apply);
			await b.click(tile("egg"));
			await b.click('[data-prism-mode="dark"]');
			await b.wait(`getComputedStyle(document.querySelector('[data-preview]')).colorScheme==='dark'`);
			assert.ok(await b.evaluate(fits));
			await shot(page, "preview-narrow");
			const active = `!!document.querySelector('[data-prism="orange"]')`;
			for (const [name, value] of [
				["forced-colors", "active"],
				["prefers-contrast", "more"],
			]) {
				await b.call("Emulation.setEmulatedMedia", { features: [{ name, value }] });
				await b.wait(`matchMedia('(${name}: ${value})').matches`);
				assert.ok(await b.evaluate(active));
				assert.ok(await b.evaluate(fits));
				assert.equal(
					await b.evaluate(
						`getComputedStyle(document.querySelector('[data-preview] > div > div')).backdropFilter`,
					),
					"none",
				);
				assert.equal(
					await b.evaluate(
						`getComputedStyle(document.querySelector('[data-prism-mode="dark"]')).textDecorationLine`,
					),
					"underline",
				);
				assert.equal(await b.evaluate(`getComputedStyle(document.body).getPropertyValue('--prism-power')`), "");
			}
			await b.call("Emulation.setEmulatedMedia", { features: [] });
			await b.wait(`!!getComputedStyle(document.body).getPropertyValue('--prism-power')`);
			await b.click(back);
			assert.ok(await b.evaluate(active));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
