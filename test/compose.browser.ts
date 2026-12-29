import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, openPage, owner, TEST_MODEL_PROVIDER } from "@earendil-works/pi-roam/v1/testing";
import { openConversation } from "./conversation.ts";
import { pref, root, shot, shown, workSection } from "./page.ts";

test(
	"One session mixes side-by-side and stacked pairs, independent islands and tabs",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage(
			{
				plugins: [root, TEST_MODEL_PROVIDER, join(import.meta.dirname, "fixtures/nested")],
				as: owner,
				viewport: { width: 1680, height: 912, phone: false },
			},
			ctx,
		);
		const b = page.browser;
		try {
			await openConversation(page, "native");
			await b.click("[data-account]");
			await b.click('[data-me-section="prism"]');
			await b.click(workSection);
			await b.click("[data-prism-island-enable]");
			await b.click("[data-me-close]");
			const chat = "[data-message]",
				map = '[data-witness="map"]',
				book = '[data-witness="book"]',
				pic = '[data-witness="pic"]';
			await b.wait(shown("[data-prism-compose]"));
			await b.evaluate(`(window.chat=document.querySelector('[data-message]'),true)`);
			const menu = async (anchor: string) => {
				await b.click(`section[data-pane-group]:has(${anchor}) > [data-pane-tabs] [data-prism-compose]`);
				await b.wait(shown("[data-prism-composer]"));
			};
			const check = async (count: number) => {
				await b.settled("[data-prism-compose]");
				assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-seam]').length`), count * 2);
				assert.ok(
					await b.evaluate(`window.chat.isConnected && window.chat.textContent==='Et pour les randonnées ?'`),
				);
			};
			const gap = async (first: string, second: string, vertical = false) =>
				b.evaluate<number>(
					`(()=>{const rect=s=>document.querySelector(s).closest('section[data-pane-group]').getBoundingClientRect();const a=rect('${first}'),b=rect('${second}');return ${vertical} ? b.top-a.bottom : b.left-a.right})()`,
				);
			const open = async (from: string, where: string, name: string) => {
				await menu(from);
				await b.click(`[data-prism-place="${where}"]`);
				await b.click(`[data-prism-add="edikabe.nested.${name}"]`);
				await b.wait(shown(`[data-witness="${name}"]`));
			};
			await menu(chat);
			await shot(page, "compose");
			await pref(page, "language", "en");
			await b.wait(shown('[data-prism-compose][aria-label="Arrange this island"]'));
			await b.wait(`document.querySelector('[data-prism-place="bottom"]').textContent==='Split below'`);
			assert.equal(
				await b.evaluate(`document.querySelector('[data-prism-place="right"]').textContent`),
				"Split right",
			);
			await pref(page, "language", "fr");
			await b.wait(shown('[data-prism-compose][aria-label="Composer cet îlot"]'));
			await b.wait(`document.querySelector('[data-prism-place="bottom"]').textContent==='Split · dessous'`);
			assert.equal(
				await b.evaluate(`document.querySelector('[data-prism-place="right"]').textContent`),
				"Split · à droite",
			);
			await b.click("[data-prism-compose]");
			await open(chat, "island", "map");
			await check(0);
			assert.ok((await gap(chat, map)) >= 8);
			await b.evaluate(`(window.mapNode=document.querySelector('${map}'),true)`);
			await open(chat, "right", "book");
			await check(1);
			assert.ok((await gap(chat, book)) <= 2);
			assert.ok((await gap(book, map)) >= 8);
			assert.ok(await b.evaluate(`window.mapNode.isConnected`));
			await open(map, "bottom", "pic");
			await check(2);
			assert.ok((await gap(map, pic, true)) <= 2);
			assert.ok((await gap(chat, book)) <= 2);
			assert.ok((await gap(book, map)) >= 8);
			await shot(page, "multi");
			await menu(pic);
			await b.wait(`document.querySelector('[data-prism-unpair]').textContent==='Détacher ce panneau'`);
			await pref(page, "language", "en");
			await b.wait(`document.querySelector('[data-prism-unpair]').textContent==='Detach this pane'`);
			await pref(page, "language", "fr");
			await b.wait(`document.querySelector('[data-prism-unpair]').textContent==='Détacher ce panneau'`);
			await b.click("[data-prism-unpair]");
			await check(1);
			assert.ok((await gap(map, pic, true)) >= 8);
			assert.ok((await gap(chat, book)) <= 2);
			await menu(map);
			await b.wait(
				`document.querySelector('[data-prism-join="bottom"]').textContent==='Associer au panneau du dessous'`,
			);
			await b.click('[data-prism-join="bottom"]');
			await check(2);
			await menu(book);
			await b.click('[data-prism-place="tab"]');
			await b.click('[data-prism-add="edikabe.nested.witness"]');
			await b.wait(shown("[data-inner]"));
			await check(2);
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-compose]').length`), 4);
			await menu("[data-inner]");
			await b.click("[data-prism-extract]");
			await b.wait(shown(book));
			await check(2);
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-compose]').length`), 5);
			await b.click("[data-account]");
			await b.click('[data-me-section="prism"]');
			await b.click(workSection);
			await b.click("[data-prism-island-enable]");
			await b.click("[data-me-close]");
			await b.wait(`!document.querySelector('[data-prism-compose]')`);
			for (const view of [map, pic, book, chat, "[data-inner]"]) assert.ok(await b.evaluate(shown(view)));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test("Opening a tab over the conversation and extracting it keeps the draft", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage(
		{
			plugins: [root, TEST_MODEL_PROVIDER, join(import.meta.dirname, "fixtures/nested")],
			as: owner,
			viewport: { width: 1250, height: 840, phone: false },
		},
		ctx,
	);
	const b = page.browser;
	try {
		await openConversation(page, "native");
		await b.click("[data-account]");
		await b.click('[data-me-section="prism"]');
		await b.click(workSection);
		await b.click("[data-prism-island-enable]");
		await b.click("[data-me-close]");
		await b.evaluate(`(window.chat=document.querySelector('[data-message]'),true)`);
		await b.click("[data-prism-compose]");
		await b.click('[data-prism-place="tab"]');
		await b.click('[data-prism-add="edikabe.nested.map"]');
		await b.wait(shown('[data-witness="map"]'));
		await b.settled("[data-prism-compose]");
		assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-compose]').length`), 1);
		await b.click("[data-prism-compose]");
		await b.click("[data-prism-extract]");
		await b.wait(shown("[data-message]"));
		await b.settled("[data-message]");
		assert.equal(
			await b.evaluate(`document.querySelector('[data-message]').textContent`),
			"Et pour les randonnées ?",
		);
		assert.ok(await b.evaluate(`window.chat.isConnected`));
		assert.deepEqual(b.errors, []);
		assert.deepEqual(page.server.errors, []);
	} finally {
		await page.close(ctx);
	}
});
