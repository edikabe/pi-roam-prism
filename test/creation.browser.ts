import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx, Workspace } from "@earendil-works/pi-roam/v1";
import { Things } from "@earendil-works/pi-roam/v1/server";
import { BROWSER_SKIP, ids, openPage, owner, TEST_MODEL_PROVIDER } from "@earendil-works/pi-roam/v1/testing";
import { openConversation } from "./conversation.ts";
import { pref, root, shot, shown, workSection } from "./page.ts";

test("Single picker: native creation, cancellation, placement and unopened items", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage(
		{ plugins: [root, TEST_MODEL_PROVIDER], as: owner, viewport: { width: 1440, height: 940, phone: false } },
		ctx,
	);
	const b = page.browser;
	try {
		const { session } = await openConversation(page, "native");
		await b.click("[data-account]");
		await b.click('[data-me-section="prism"]');
		await b.click(workSection);
		await b.click("[data-prism-island-enable]");
		await b.click("[data-me-close]");
		const picker = "[data-prism-compose]",
			make = "[data-prism-new]",
			sheet = `[data-things-add-thing="${session}"][data-things-held]`,
			doc = "[data-markdown-documents-view]";
		const begin = async (where: string, from = picker) => {
			await b.click(from);
			await b.click(`[data-prism-place="${where}"]`);
			if (where === "mosaic") await b.click('[data-prism-zone="left"]');
			await b.wait(shown(make));
			if (where === "right") {
				await b.evaluate(`document.querySelector('${make}').focus()`);
				await b.enter();
			} else {
				await b.evaluate(`document.querySelector('${make}').scrollIntoView({block:'nearest'})`);
				await b.click(make);
			}
			await b.wait(shown(sheet));
			assert.equal(await b.evaluate(shown("[data-prism-composer]")), false);
		};
		const add = async () => {
			await b.click('[data-things-make="pi.markdown-documents.document"]');
			await b.wait(`!document.querySelector('${sheet}')`);
			await b.wait(shown(doc));
			await b.settled(doc);
		};
		await b.wait(shown(picker));
		assert.equal(await b.evaluate(shown("[data-coding-add]")), false);
		await begin("bottom");
		await b.escape();
		await b.wait(`!document.querySelector('${sheet}')`);
		assert.equal(await b.evaluate(`document.querySelectorAll('${picker}').length`), 1);
		await begin("right");
		await add();
		assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-seam]').length`), 2);
		assert.ok((await b.box(doc)).x > (await b.box("[data-message]")).x);
		await b.click("section[data-pane-group]:has([data-markdown-documents-view]) [data-pane-close]");
		await b.wait(shown("[data-prism-unopened]"));
		await b.wait(shown('[data-prism-compose][aria-label*="non ouverts"]'));
		await b.click(picker);
		await b.wait(shown("[data-prism-thing]"));
		await shot(page, "unopened");
		await pref(page, "language", "en");
		await b.wait(shown('[data-prism-compose][aria-label*="unopened"]'));
		await b.wait(`document.querySelector('${make}').textContent==='New…'`);
		await pref(page, "language", "fr");
		await b.wait(`document.querySelector('${make}').textContent==='Nouveau…'`);
		await b.click("[data-prism-thing]");
		await b.wait(shown(doc));
		await b.wait(`!document.querySelector('[data-prism-unopened]')`);
		await b.click("section[data-pane-group]:has([data-markdown-documents-view]) [data-pane-close]");
		await b.wait(shown("[data-prism-unopened]"));
		await begin("mosaic");
		await add();
		assert.ok((await b.box(doc)).x < (await b.box("[data-message]")).x);
		assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-seam]').length`), 0);
		assert.equal(
			await b.evaluate(`document.querySelector('[data-message]').textContent`),
			"Et pour les randonnées ?",
		);
		// Choose the chat bar, not the group focused by the previous creation.
		const chatGroup = "section[data-pane-group]:has([data-message])";
		await begin("tab", `${chatGroup} > [data-pane-tabs] ${picker}`);
		await add();
		await b.wait(shown(`${chatGroup} ${doc}`));
		assert.equal(await b.evaluate(`document.querySelectorAll('${picker}').length`), 2);
		assert.equal(await b.evaluate(`document.querySelectorAll('${chatGroup} [data-pane-tab]').length`), 2);
		// An existing Global document is opened by id, not copied into the session.
		const workspace = await page.server.host.root(async (host) => (await host.get(Things, {})).pi({}, host), ctx);
		const client = await page.server.client(page.as, ctx);
		const { thing } = await client.root(async (host) => {
			const place = await host.get(Workspace, { workspace });
			assert.ok(place.makeThing);
			return place.makeThing(
				{
					kind: ids.kind("pi.markdown-documents.document"),
					name: "Shared panel",
					input: { markdown: "Shared fixture" },
				},
				host,
			);
		}, ctx);
		const source = `[data-prism-source="${workspace}"]`,
			item = `${source} [data-prism-thing="${thing}"]`;
		await b.click(picker);
		await b.wait(shown(item));
		await b.wait(`document.querySelector('${source} p').textContent.startsWith('Depuis ')`);
		await pref(page, "language", "en");
		await b.wait(`document.querySelector('${source} p').textContent.startsWith('From ')`);
		await b.evaluate(`document.querySelector('${item}').scrollIntoView({block:'nearest'})`);
		await b.click(item);
		const shared = `[data-pane-body][data-pane="thing:${thing}"] ${doc}`;
		await b.wait(shown(shared));
		await b.wait(`document.querySelectorAll('${picker}').length===3`);
		await b.click(picker);
		await b.wait(shown("[data-prism-composer]"));
		await b.settled("[data-prism-composer]");
		assert.equal(await b.evaluate(`!!document.querySelector('${item}')`), false);
		await b.escape();
		for (const placement of ["right", "bottom", "tab", "mosaic"]) {
			await b.click(`[data-pane-close="thing:${thing}"]`);
			await b.wait(`!document.querySelector('${shared}')`);
			await b.click(`${chatGroup} > [data-pane-tabs] ${picker}`);
			await b.click(`[data-prism-place="${placement}"]`);
			if (placement === "mosaic") await b.click('[data-prism-zone="left"]');
			await b.wait(shown(item));
			await b.evaluate(`document.querySelector('${item}').scrollIntoView({block:'nearest'})`);
			await b.click(item);
			await b.wait(shown(shared));
			await b.settled(shared);
			assert.equal(await b.evaluate(`document.querySelectorAll('${picker}').length`), placement === "tab" ? 2 : 3);
			assert.equal(
				await b.evaluate(`document.querySelectorAll('[data-prism-seam]').length`),
				["right", "bottom"].includes(placement) ? 2 : 0,
			);
		}
		assert.deepEqual(b.errors, []);
		assert.deepEqual(page.server.errors, []);
	} finally {
		await page.close(ctx);
	}
});
