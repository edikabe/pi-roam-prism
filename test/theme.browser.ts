import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import { pref, root, route, shot, shown, toggle } from "./page.ts";

const style = `(()=>{const s=getComputedStyle(document.body);return [s.backgroundColor,getComputedStyle(document.querySelector('main')).backgroundImage,s.getPropertyValue('--semantic-color-background-surface'),s.getPropertyValue('--semantic-color-icon-secondary'),s.getPropertyValue('--prism-power')]})()`;
for (const viewport of [DESKTOP, { width: 820, height: 1180, phone: true }])
	test(
		`Aurora · ${viewport.width} · controls, language, light and dark, removal`,
		{ skip: BROWSER_SKIP },
		async () => {
			const page = await openPage({ plugins: [root], as: owner, viewport }, ctx);
			const b = page.browser;
			try {
				await pref(page, "language", "en");
				await page.open(route);
				await b.wait(shown(toggle));
				await b.wait(`document.querySelector('[data-prism-panel]').textContent.includes('Enable Aurora')`);
				await pref(page, "language", "fr");
				await b.wait(`document.querySelector('[data-prism-panel]').textContent.includes('Activer Aurora')`);
				assert.equal(await b.evaluate(shown('[data-prism-tuning="no"]')), true);
				for (const mode of ["dark", "light"]) {
					await pref(page, "theme", mode);
					await b.wait(`document.documentElement.dataset.colorScheme==='${mode}'`);
					const before = await b.evaluate<string[]>(style);
					await b.click(toggle);
					await b.wait(shown('[data-prism-level="balanced"][aria-pressed="true"]'));
					const active = await b.evaluate<string[]>(style);
					assert.match(active[1], /radial-gradient/);
					assert.notEqual(before[0], active[0]);
					assert.equal(before[3], active[3]);
					await b.click('[data-prism-level="soft"]');
					assert.notEqual((await b.evaluate<string[]>(style))[1], active[1]);
					await b.click('[data-prism-level="vivid"]');
					await b.click("[data-prism-icons]");
					assert.notEqual((await b.evaluate<string[]>(style))[3], active[3]);
					// All eight cards fit on desktop; smaller preference windows scroll to the last control.
					await b.settled("[data-prism-icons]");
					assert.equal(
						await b.evaluate(
							`document.querySelector('[data-prism-panel]').scrollWidth<=document.querySelector('[data-prism-panel]').clientWidth`,
						),
						true,
					);
					await shot(page, `panel-${viewport.width}-${mode}`);
					await b.click(toggle);
					await b.wait(`!document.querySelector('[data-prism]')`);
					assert.deepEqual(await b.evaluate(style), before);
				}
				await b.click(toggle);
				if (viewport.width === 1280) {
					for (const [name, value] of [
						["prefers-contrast", "more"],
						["forced-colors", "active"],
					]) {
						await b.call("Emulation.setEmulatedMedia", { features: [{ name, value }] });
						await b.wait(`matchMedia('(${name}: ${value})').matches`);
						assert.equal((await b.evaluate<string[]>(style))[4], "");
					}
					await b.call("Emulation.setEmulatedMedia", { features: [] });
					await b.wait(`!!getComputedStyle(document.body).getPropertyValue('--prism-power')`);
				}
				await b.click("[data-me-close]");
				await b.wait(`!document.querySelector('[data-prism-panel]')`);
				await b.settled("[data-coding-rail]");
				await shot(page, `page-${viewport.width}-light`);
				await pref(page, "theme", "dark");
				await b.wait(`document.documentElement.dataset.colorScheme==='dark'`);
				await shot(page, `page-${viewport.width}-dark`);
				assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism]').length`), 1);
				await b.reload();
				await b.wait(shown("[data-coding-rail]"));
				await b.wait(`!!document.querySelector('[data-prism="aurora"]')`);
				assert.match((await b.evaluate<string[]>(style))[1], /radial-gradient/);
				await b.click("[data-account]");
				await b.click('[data-me-section="prism"]');
				await b.click('[data-prism-theme="kyoto"]');
				await b.click('[data-prism-level="soft"]');
				await b.click("[data-prism-icons]");
				await b.reload();
				await b.wait(shown(toggle));
				await b.wait(`!!document.querySelector('[data-prism="kyoto"][data-light="soft"][data-icons]')`);
				await b.click(toggle);
				await b.reload();
				await b.wait(shown('[data-prism-enable][aria-checked="false"]'));
				assert.equal(await b.evaluate(`!!document.querySelector('[data-prism]')`), false);
				assert.deepEqual(b.errors, []);
				assert.deepEqual(page.server.errors, []);
			} finally {
				await page.close(ctx);
			}
		},
	);
