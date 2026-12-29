import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, openPage, owner, TEST_MODEL_PROVIDER } from "@earendil-works/pi-roam/v1/testing";
import { openConversation } from "./conversation.ts";
import { pref, root, shot, shown, stage, workSection } from "./page.ts";

test(
	"Mosaic: preview, keyboard, native split, drag across islands and cancellation",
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
				viewport: { width: 1540, height: 940, phone: false },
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
				book = '[data-witness="book"]';
			const group = (selector: string) => `section[data-pane-group]:has(${selector})`;
			const preview = (selector: string, edge: string) =>
				`${group(selector)} > [data-pane-tabs] [data-prism-preview="${edge}"]`;
			const row = (name: string) => `[data-prism-composer] [data-prism-add="edikabe.nested.${name}"]`;
			const open = async (selector: string) => {
				await b.click(`${group(selector)} > [data-pane-tabs] [data-prism-compose]`);
				await b.click('[data-prism-composer] [data-prism-place="mosaic"]');
				await b.wait(`!!document.querySelector('[data-prism-preview]')`);
			};
			const waitPreview = async (selector: string, edge: string) =>
				b.wait(`!!document.querySelector('${preview(selector, edge)}')`);
			await b.wait(shown("[data-prism-compose]"));
			await b.evaluate(`(window.chat=document.querySelector('[data-message]'), true)`);
			const rail = await b.box("aside[aria-label]");
			await open(chat);
			await waitPreview(chat, "right");
			await shot(page, "mosaic-menu");
			await pref(page, "language", "en");
			await b.wait(shown('[data-prism-zone="top"][aria-label="Above"]'));
			await pref(page, "language", "fr");
			await b.wait(shown('[data-prism-zone="top"][aria-label="Au-dessus"]'));
			await b.evaluate(`document.querySelector('[data-prism-zone="left"]').focus()`);
			await b.enter();
			await waitPreview(chat, "left");
			await b.escape();
			await b.wait(`!document.querySelector('[data-prism-preview]')`);
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-compose]').length`), 1);
			await open(chat);
			await waitPreview(chat, "right");
			await b.evaluate(`document.querySelector('${row("map")}').focus()`);
			await b.enter();
			await b.wait(shown(map));
			await b.settled(group(map));
			const a = await b.box(group(chat)),
				m = await b.box(group(map));
			assert.ok(m.x > a.x + a.width + 6);
			assert.ok(Math.abs(a.width - m.width) < 2);
			await open(map);
			await waitPreview(map, "bottom");
			await b.click('[data-prism-zone="top"]');
			await waitPreview(map, "top");
			await b.click('[data-prism-zone="auto"]');
			await waitPreview(map, "bottom");
			const drag = async (x: number, y: number, held: () => Promise<void>) => {
				await b.evaluate(`document.querySelector('${row("book")}').scrollIntoView({block:'nearest'})`);
				await b.settled(row("book"));
				await b.drag(row("book"), x, y, held);
			};
			await drag(rail.x + 20, rail.y + 180, async () => {
				assert.equal(await b.evaluate(`!!document.querySelector('[data-prism-preview]')`), false);
			});
			await waitPreview(map, "bottom");
			assert.ok(!(await b.evaluate(shown(book))));
			await drag(a.x + a.width / 2, a.y + 18, async () => {
				await waitPreview(chat, "top");
				await b.escape();
				await b.wait(`!document.querySelector('[data-prism-preview]')`);
			});
			assert.ok(!(await b.evaluate(shown(book))));
			await open(map);
			await waitPreview(map, "bottom");
			await drag(a.x + a.width / 2, a.y + 18, async () => {
				await waitPreview(chat, "top");
				assert.ok(!(await b.evaluate(shown(book))));
				await shot(page, "mosaic-drag");
			});
			await b.wait(shown(book));
			await b.settled(group(book));
			const tile = await b.box(group(book)),
				after = await b.box(group(chat));
			assert.ok(tile.y + tile.height + 6 < after.y);
			assert.equal(tile.x, after.x);
			assert.equal(
				await b.evaluate(`document.querySelectorAll('[data-prism-seam],[data-prism-preview]').length`),
				0,
			);
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-compose]').length`), 3);
			assert.deepEqual(await b.box("aside[aria-label]"), rail);
			assert.ok(await b.evaluate(`window.chat.isConnected && window.chat.textContent==='Et pour les randonnées ?'`));
			await b.click(`${group(book)} > [data-pane-tabs] [data-prism-compose]`);
			await b.click('[data-prism-composer] [data-prism-join="bottom"]');
			await b.wait(`document.querySelectorAll('[data-prism-seam]').length===2`);
			await b.click(`${group(book)} > [data-pane-tabs] [data-prism-compose]`);
			await b.wait(shown("[data-prism-unpair]"));
			assert.ok(!(await b.evaluate(shown('[data-prism-composer] [data-prism-place="mosaic"]'))));
			await b.escape();
			await open(map);
			await b.click(row("pic"));
			await b.wait(shown('[data-witness="pic"]'));
			await b.settled(group(map));
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-seam]').length`), 2);
			assert.equal((await b.box(group(book))).width, tile.width);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
