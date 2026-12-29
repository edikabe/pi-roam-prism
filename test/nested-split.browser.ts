import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, openPage, owner, TEST_MODEL_PROVIDER } from "@earendil-works/pi-roam/v1/testing";
import { openConversation } from "./conversation.ts";
import { pref, root, shot, shown, stage, workSection } from "./page.ts";

test(
	"An island can split again on either side while keeping its contour, draft, sidebar and Focus",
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
			await b.click(workSection);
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
			await shot(page, "nested-split");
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
			await b.wait(`document.querySelector('[data-prism-unpair]').textContent==='Detach this pane'`);
			await pref(page, "language", "fr");
			await b.wait(`document.querySelector('[data-prism-unpair]').textContent==='Détacher ce panneau'`);
			await b.click("[data-prism-unpair]");
			await linked(3);
			assert.deepEqual(await sides(chat), []);
			assert.deepEqual(await sides(pic), ["right"]);
			assert.deepEqual(await sides(map), ["bottom", "left"]);
			const left = await b.box(group(chat));
			assert.ok((await b.box(group(pic))).x - left.x - left.width >= 8);
			assert.deepEqual(await b.box("aside[aria-label]"), rail);
			assert.ok(await b.evaluate(`window.chat.isConnected && window.chat.textContent==='Et pour les randonnées ?'`));
			// Focus a side pane from its band, not the current route. Preserve the T
			// and the live document through both levels and the return to Islands.
			await b.click(chat);
			const route = await b.evaluate("location.href");
			const band = (s: string) => `${group(s)} > [data-pane-tabs]`;
			const expand = (s: string) => `${band(s)} [data-prism-focus]`;
			const arrow = (s: string) => `${band(s)} [data-prism-focus-level]`;
			const whole = '[data-prism-choice="island"]';
			const solo = '[data-prism-choice="pane"]';
			assert.equal(await b.evaluate(shown(arrow(chat))), false);
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-focus-level]').length`), 3);
			const geometry = () => Promise.all([chat, pic, map, book].map((s) => b.box(group(s))));
			const original = await geometry();
			await b.wait(`document.querySelector('iframe[data-live]')?.contentDocument?.querySelector('input')`);
			await b.evaluate(
				`(()=>{window.live=document.querySelector('iframe[data-live]').contentDocument;window.live.querySelector('input').value='keep';return true})()`,
			);
			const restored = async () => {
				await linked(3);
				await b.settled(chat);
				assert.equal(await b.evaluate(`document.activeElement===window.chat`), true);
				assert.deepEqual(await geometry(), original);
				assert.equal(await b.evaluate("location.href"), route);
				assert.deepEqual(await b.box("aside[aria-label]"), rail);
				assert.ok(
					await b.evaluate(
						`window.live===document.querySelector('iframe[data-live]').contentDocument && window.live.querySelector('input').value==='keep' && window.chat.isConnected`,
					),
				);
			};
			await b.click(expand(map));
			await b.wait(shown(`${expand(map)}[data-prism-focus="on"]`));
			assert.equal(await b.evaluate(shown(chat)), false);
			assert.equal(await b.evaluate(shown(pic)), false);
			await b.click(arrow(map));
			await b.wait(shown(whole));
			await pref(page, "language", "en");
			await b.wait(`document.querySelector('${whole}').textContent.includes('Whole island')`);
			await pref(page, "language", "fr");
			await b.wait(`document.querySelector('${whole}').textContent.includes('Tout l’îlot')`);
			await b.click(whole);
			const island = async () => {
				await b.wait(shown(`${band(map)} [data-prism-focus-level="island"]`));
				assert.equal(await b.evaluate(shown(chat)), false);
				assert.equal(await b.evaluate(`(window.chat.focus(),document.activeElement===window.chat)`), false);
				assert.equal(await b.evaluate(shown("aside[aria-label]")), false);
				assert.equal(
					await b.evaluate(
						`Array.from(document.querySelectorAll('main [role="separator"]')).filter(e=>e.getClientRects().length).length`,
					),
					2,
				);
				const mid = await b.box(group(pic)),
					top = await b.box(group(map)),
					bottom = await b.box(group(book));
				assert.equal(mid.x, 0);
				assert.equal(top.x, bottom.x);
				assert.equal(top.width, bottom.width);
				assert.ok(Math.abs(mid.width / top.width - original[1].width / original[2].width) < 0.04);
				assert.ok(Math.abs(top.height / bottom.height - original[2].height / original[3].height) < 0.04);
				assert.equal(top.x + top.width, 1580);
			};
			await island();
			await shot(page, "focus-island");
			await b.click(arrow(map));
			await b.wait(shown(whole));
			for (const type of ["keyDown", "keyUp"])
				await b.call("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
			await b.wait(`!document.querySelector('${whole}')`);
			await island();
			await b.click(arrow(book));
			await b.wait(shown(solo));
			await b.click(solo);
			await b.wait(shown(`${expand(book)}[data-prism-focus="on"]`));
			assert.equal(await b.evaluate(shown(map)), false);
			await b.click(expand(book));
			await restored();
			await b.click(arrow(pic));
			await b.wait(shown(whole));
			await shot(page, "focus-levels");
			await b.click(whole);
			await island();
			await b.click(arrow(pic));
			await b.wait(shown(whole));
			await b.click(whole);
			await restored();
			await b.click(`${band(map)} [role="tab"]`);
			const mod = (await b.evaluate(`navigator.platform.startsWith("Mac")`)) ? 4 : 2;
			const shortcut = async () => {
				for (const type of ["keyDown", "keyUp"])
					await b.call("Input.dispatchKeyEvent", {
						type,
						key: mod === 4 ? "ƒ" : "f",
						code: "KeyF",
						windowsVirtualKeyCode: 70,
						modifiers: mod | 1,
					});
			};
			await shortcut();
			await island();
			await shortcut();
			await linked(3);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
