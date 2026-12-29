import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, openPage, owner, TEST_MODEL_PROVIDER } from "@earendil-works/pi-roam/v1/testing";
import { commandClick } from "./command-click.ts";
import { openConversation } from "./conversation.ts";
import { pref, root, shot, shown, workSection } from "./page.ts";

const vite = process.env.PRISM_VITE;
test(
	"Native Vite project links and Prism placement share one running demo",
	{ skip: BROWSER_SKIP || (!vite && "Set PRISM_VITE to a trusted Vite checkout") },
	async () => {
		if (!vite) return;
		const page = await openPage(
			{
				plugins: [root, TEST_MODEL_PROVIDER, vite],
				as: owner,
				viewport: { width: 1700, height: 950, phone: false },
			},
			ctx,
		);
		const b = page.browser;
		try {
			await openConversation(page, "native");
			const press = async (label: string) => {
				const button = `[...document.querySelectorAll('button')].find(e=>e.getClientRects().length && e.textContent.trim()===${JSON.stringify(label)})`;
				await b.wait(`!!${button}`);
				await b.evaluate(`${button}.click()`);
			};
			const toggle = async () => {
				await b.click("[data-account]");
				await b.click('[data-me-section="prism"]');
				await b.click(workSection);
				await b.click("[data-prism-island-enable]");
				await b.click("[data-me-close]");
			};
			await toggle();
			await b.click("[data-prism-compose]");
			await b.click("[data-prism-new]");
			await b.click('[data-things-make="edikabe.vite.server"]');
			await press("Essayer Alto");
			const local = '[data-vite-project="island"]';
			const island = "[data-vite-island] iframe";
			await b.wait(shown(local));
			await b.evaluate("(window.original=document.querySelector('iframe[title*=Alto]'),true)");
			await commandClick(page, local);
			assert.equal(
				await b.evaluate(
					`document.querySelectorAll('[data-prism-links],[data-prism-web],[data-vite-island]').length`,
				),
				0,
			);
			await b.click(local);
			await b.wait(shown(island));
			await b.settled(island);
			await shot(page, "vite-island");
			assert.equal(
				await b.evaluate(
					`document.querySelector('${island}').src===window.original.src && window.original.isConnected`,
				),
				true,
			);
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-web]').length`), 0);
			const external = "[data-vite-island] a[data-prism-external]";
			await b.evaluate(
				`document.addEventListener('click',e=>{window.browserAction=!e.defaultPrevented;e.preventDefault()},{once:true})`,
			);
			await b.click(external);
			assert.equal(await b.evaluate("window.browserAction"), true);
			await b.size({ width: 1280, height: 950, phone: true });
			await b.wait(shown('[data-vite-project="browser"][data-prism-external]'));
			await b.size({ width: 980, height: 950, phone: false });
			await b.wait(shown('[data-vite-project="browser"][data-prism-external]'));
			await b.size({ width: 1700, height: 950, phone: false });
			await b.wait(shown(local));
			await toggle();
			await b.wait(shown('[data-vite-project="browser"][data-prism-external]'));
			await toggle();
			await b.wait(shown(local));
			await press("Serveurs");
			const row = `article ${local}`;
			await b.wait(shown(row));
			await b.evaluate(
				`document.querySelector('${row}').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))`,
			);
			await b.wait(shown("[data-prism-links]"));
			assert.ok(
				await b.evaluate(
					`(()=>{const item=document.querySelector('[data-prism-link]');return item.dataset.prismLink==='external' && item.href===document.querySelector('${row}').href && item.target==='_blank'})()`,
				),
			);
			await b.click('[data-prism-link="bottom"]');
			await b.wait(`document.querySelectorAll('${island}').length===2`);
			await b.settled(island);
			assert.ok(
				await b.evaluate(
					`!!document.querySelector('section:has(> [data-pane-tabs] [data-prism-seam~="bottom"]):has(${row})')`,
				),
			);
			await pref(page, "language", "en");
			await b.wait(`document.querySelector('${row}').title.includes('new Prism island')`);
			await b.wait(`[...document.querySelectorAll('${island}')].every(e=>e.src.includes('lang=en'))`);
			await press("Stop");
			await b.wait(`!document.querySelector('${island}') && document.body.innerText.includes('Vite has stopped.')`);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
