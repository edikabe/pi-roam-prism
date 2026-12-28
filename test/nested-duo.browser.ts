import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, openPage, owner, TEST_MODEL_PROVIDER } from "@earendil-works/pi-roam/v1/testing";
import { openConversation } from "./conversation.ts";
import { pref, root, shot, shown, stage } from "./page.ts";

test(
	"A Duo can split again on either side while keeping its contour, draft, sidebar and Focus",
	{ skip: BROWSER_SKIP },
	async () => {
		const tuning = process.env.PRISM_TUNING;
		const page = await openPage(
			{
				plugins: [
					root,
					TEST_MODEL_PROVIDER,
					join(import.meta.dirname, "fixtures/nested"),
					...(tuning ? [await stage(tuning)] : []),
				],
				as: owner,
				viewport: { width: 1580, height: 910, phone: false },
			},
			ctx,
		);
		const b = page.browser;
		try {
			await openConversation(page, tuning ? "grouped" : "native");
			await b.click("[data-account]");
			await b.click('[data-me-section="prism"]');
			await b.click("[data-prism-island-enable]");
			await b.click("[data-me-close]");
			const chat = "[data-message]",
				map = '[data-witness="map"]',
				book = '[data-witness="book"]',
				pic = '[data-witness="pic"]';
			const group = (selector: string) => `section[data-pane-group]:has(${selector})`;
			const menu = async (selector: string) => {
				await b.click(`${group(selector)} > [data-pane-tabs] [data-prism-compose]`);
				await b.wait(shown("[data-prism-composer]"));
			};
			// Wait for the shared borders, not every unrelated animation in the transcript.
			const linked = (count: number) => b.wait(`document.querySelectorAll('[data-prism-seam]').length===${count}`);
			const open = async (from: string, where: string, name: string, count: number) => {
				await menu(from);
				await b.click(`[data-prism-composer] [data-prism-place="${where}"]`);
				await b.click(`[data-prism-composer] [data-prism-add="edikabe.nested.${name}"]`);
				await b.wait(shown(`[data-witness="${name}"]`));
				await linked(count);
			};
			const sides = async (selector: string) =>
				b.evaluate<string[]>(
					`(document.querySelector('${group(selector)} > [data-pane-tabs] [data-prism-seam]')?.dataset.prismSeam??'').split(' ').filter(Boolean).sort()`,
				);
			const contour = async () => {
				const left = await b.box(group(chat)),
					mid = await b.box(group(pic)),
					top = await b.box(group(map)),
					bottom = await b.box(group(book));
				assert.ok(Math.abs(mid.x - left.x - left.width) < 2);
				assert.ok(Math.abs(top.x - mid.x - mid.width) < 2);
				assert.ok(Math.abs(bottom.y - top.y - top.height) < 2);
				assert.equal(top.x, bottom.x);
				assert.equal(top.y, left.y);
				assert.equal(bottom.y + bottom.height, left.y + left.height);
				assert.deepEqual(await sides(chat), ["right"]);
				assert.deepEqual(await sides(pic), ["left", "right"]);
				assert.deepEqual(await sides(map), ["bottom", "left"]);
				assert.deepEqual(await sides(book), ["left", "top"]);
				const corners = await b.evaluate(
					`['${chat}','${pic}','${map}','${book}'].map(s=>{const style=getComputedStyle(document.querySelector(s).closest('section[data-pane-group]'));return [style.borderTopLeftRadius,style.borderTopRightRadius,style.borderBottomRightRadius,style.borderBottomLeftRadius].map(x=>parseFloat(x)>0)})`,
				);
				assert.deepEqual(corners, [
					[true, false, false, true],
					[false, false, false, false],
					[false, true, false, false],
					[false, false, true, false],
				]);
			};
			await b.wait(shown("[data-prism-compose]"));
			await b.evaluate(`(window.chat=document.querySelector('[data-message]'), true)`);
			const rail = await b.box("aside[aria-label]");
			await open(chat, "right", "map", 2);
			await open(map, "bottom", "book", 3);
			assert.deepEqual(await sides(chat), ["right"]);
			assert.deepEqual(await sides(map), ["bottom", "left"]);
			assert.deepEqual(await sides(book), ["left", "top"]);
			await open(chat, "right", "pic", 4);
			await contour();
			await shot(page, "nested-duo");
			await b.click(chat);
			await b.click("[data-prism-focus]");
			await b.wait(shown('[data-prism-focus="on"]'));
			await b.click("[data-prism-focus]");
			await b.wait(shown('[data-prism-focus="off"]'));
			await linked(4);
			await contour();
			const divider = 'main [role="separator"][aria-orientation="horizontal"]';
			const before = (await b.box(group(map))).height;
			await b.evaluate(`document.querySelector('${divider}').focus()`);
			for (const type of ["keyDown", "keyUp"])
				await b.call("Input.dispatchKeyEvent", {
					type,
					key: "ArrowDown",
					code: "ArrowDown",
					windowsVirtualKeyCode: 40,
				});
			await b.wait(`document.querySelector('${group(map)}').getBoundingClientRect().height!==${before}`);
			assert.notEqual((await b.box(group(map))).height, before);
			await contour();
			await menu(chat);
			await pref(page, "language", "en");
			await b.wait(
				`document.querySelector('[data-prism-unpair]').textContent==='Separate this pane from the island'`,
			);
			await pref(page, "language", "fr");
			await b.wait(`document.querySelector('[data-prism-unpair]').textContent==='Détacher ce panneau de l’îlot'`);
			await b.click("[data-prism-unpair]");
			await linked(3);
			assert.deepEqual(await sides(chat), []);
			assert.deepEqual(await sides(pic), ["right"]);
			assert.deepEqual(await sides(map), ["bottom", "left"]);
			const left = await b.box(group(chat));
			assert.ok((await b.box(group(pic))).x - left.x - left.width >= 8);
			assert.deepEqual(await b.box("aside[aria-label]"), rail);
			assert.ok(await b.evaluate(`window.chat.isConnected && window.chat.textContent==='Et pour les randonnées ?'`));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
