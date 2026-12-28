import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import { themes } from "../src/theme.ts";
import { pref, root, route, shot, shown, toggle } from "./page.ts";

const tile = (id: string) => `[data-prism-theme="${id}"]`;
const panelText = (text: string) => `document.querySelector('[data-prism-panel]').textContent.includes('${text}')`;
const effect = `(()=>{const s=getComputedStyle(document.body); return [getComputedStyle(document.querySelector('main')).backgroundImage,...['--prism-image','--prism-base','--prism-depth','--semantic-color-background-canvas','--semantic-color-background-surface','--semantic-color-background-fill-secondary','--semantic-color-icon-secondary'].map(k=>s.getPropertyValue(k))]})()`;

for (const viewport of [DESKTOP, { width: 390, height: 844, phone: true }])
	test(`Gallery · ${viewport.width} · preview, live switch, reset`, { skip: BROWSER_SKIP }, async () => {
		const page = await openPage({ plugins: [root], as: owner, viewport }, ctx);
		const b = page.browser;
		try {
			await pref(page, "language", "en");
			await pref(page, "theme", "dark");
			await page.open(route);
			await b.wait(shown(toggle));
			await b.wait(`document.documentElement.dataset.colorScheme==='dark'`);
			if (viewport.width === 390) {
				assert.equal(await b.evaluate(shown("[data-prism-keep-rail]")), false);
				assert.equal(await b.evaluate(shown("[data-prism-island-enable]")), false);
				assert.ok(
					await b.evaluate(`document.querySelector('[data-prism-layout]').textContent.includes('wide Coding')`),
				);
			}
			const before = await b.evaluate(effect);
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-theme]').length`), themes.length);
			await b.evaluate(`document.querySelector('${tile("tokyo")}').focus()`);
			await b.enter();
			await b.wait(panelText("Enable Tokyo After Dark"));
			assert.deepEqual(await b.evaluate(effect), before);
			await pref(page, "language", "fr");
			await b.wait(panelText("Activer Tokyo After Dark"));
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism]').length`), 0);
			await b.click(toggle);
			await b.wait(`!!document.querySelector('[data-prism="tokyo"]')`);
			await b.click('[data-prism-level="vivid"]');
			await b.click("[data-prism-icons]");
			const images = new Set<string>();
			for (const theme of themes) {
				await b.click(tile(theme));
				await b.wait(`!!document.querySelector('[data-prism="${theme}"][data-icons][data-light="vivid"]')`);
				assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism]').length`), 1);
				assert.equal(
					await b.evaluate(`document.querySelectorAll('[data-prism-theme][aria-pressed=true]').length`),
					1,
				);
				const preview = await b.evaluate<string>(
					`getComputedStyle(document.querySelector('[data-preview][data-scene="${theme}"]')).backgroundImage`,
				);
				assert.match(preview, /^url\(/);
				const [bg] = await b.evaluate<string[]>(effect);
				assert.ok(bg.includes(preview), theme);
				images.add(preview);
				assert.equal(
					await b.evaluate(
						`(async()=>{const img=new Image();img.src=(${JSON.stringify(preview)}).slice(5,-2);await img.decode();return img.naturalWidth>0})()`,
					),
					true,
				);
				assert.equal(
					await b.evaluate(
						`Array.from(document.querySelectorAll('[data-prism-panel], [data-prism-theme]')).every(e=>e.scrollWidth<=e.clientWidth+1)`,
					),
					true,
				);
			}
			assert.equal(images.size, themes.length);
			await shot(page, `gallery-${viewport.width}`);
			if (viewport.width === 1280) {
				await pref(page, "theme", "light");
				await b.wait(`document.documentElement.dataset.colorScheme==='light'`);
				for (const theme of themes) {
					await b.click(tile(theme));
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
