import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, openPage, owner, TEST_MODEL_PROVIDER } from "@earendil-works/pi-roam/v1/testing";
import { commandClick } from "./command-click.ts";
import { openConversation } from "./conversation.ts";
import { pref, root, shot, shown, workSection } from "./page.ts";

test(
	"Web links in a real answer: new island, browser and repeated splits from the source",
	{ skip: BROWSER_SKIP },
	async (t) => {
		const requests: (string | undefined)[] = [];
		const documents: string[] = [];
		const site = createServer((req, res) => {
			if (req.headers["sec-fetch-dest"] === "document") documents.push(req.url ?? "");
			if (req.url?.startsWith("/map?")) requests.push(req.headers.referer);
			res.writeHead(200, { "Content-Type": "text/html" });
			res.end('<h1>Carte</h1><script>top.postMessage("prism-map", "*")</script>');
		});
		await new Promise<void>((resolve) => site.listen(0, "127.0.0.1", resolve));
		t.after(() => site.close());
		const address = site.address();
		assert.ok(address && typeof address !== "string");
		const url = `http://127.0.0.1:${address.port}/map?point=Unstad#route`;
		const page = await openPage(
			{ plugins: [root, TEST_MODEL_PROVIDER], as: owner, viewport: { width: 1680, height: 960, phone: false } },
			ctx,
		);
		const b = page.browser;
		try {
			await openConversation(page, "native", url);
			const link = "[data-transcript-markdown] a strong";
			const web = "[data-prism-web] iframe";
			const count = (s: string) => b.evaluate<number>(`document.querySelectorAll('${s}').length`);
			const context = async () => {
				await b.evaluate(`document.querySelector('${link}').scrollIntoView({block:'nearest'})`);
				await b.settled(link);
				const box = await b.box(link);
				for (const type of ["mousePressed", "mouseReleased"])
					await b.call("Input.dispatchMouseEvent", {
						type,
						x: box.x + box.width / 2,
						y: box.y + box.height / 2,
						button: "right",
						buttons: type === "mousePressed" ? 2 : 0,
						clickCount: 1,
					});
			};
			await b.wait(shown(link));
			await context();
			assert.equal(await count("[data-prism-links]"), 0);
			await b.click("[data-account]");
			await b.click('[data-me-section="prism"]');
			await b.click(workSection);
			await b.click("[data-prism-island-enable]");
			const size = (width: number, phone = false) => b.size({ width, height: 960, phone });
			const hint = "[data-prism-links-hint]";
			await b.wait(shown(hint));
			await size(1023);
			await b.wait(`!document.querySelector('${hint}')`);
			assert.ok(await b.evaluate(shown("[data-prism-island-enable]")));
			await size(1024);
			await b.wait(shown(hint));
			await b.click("[data-me-close]");
			await b.wait(shown("[data-prism-compose]"));
			await b.evaluate(
				`(window.chat=document.querySelector('[data-message]'),window.open=()=>null,window.addEventListener('message',e=>{if(e.data==='prism-map')window.loaded=true}),true)`,
			);
			await b.click("[data-prism-focus]");
			await b.wait(shown('[data-prism-focus="on"]'));
			await context();
			assert.equal(await count("[data-prism-links]"), 0);
			await b.click("[data-prism-focus]");
			await b.wait(shown("[data-prism-compose]"));
			await context();
			await b.wait(shown("[data-prism-links]"));
			await size(1023);
			await b.wait("!document.querySelector('[data-prism-links]')");
			const native = async () => {
				await b.settled(link);
				// Observe cancellation at document level, then suppress the actual native navigation.
				for (const type of ["click", "contextmenu"]) {
					assert.equal(
						await b.evaluate(`(()=>{
						let native;
						document.addEventListener('${type}', e=>{native=!e.defaultPrevented;e.preventDefault()},{once:true});
						document.querySelector('${link}').dispatchEvent(new MouseEvent('${type}',{bubbles:true,cancelable:true}));
						return native;
					})()`),
						true,
					);
				}
				assert.equal(await count(web), 0);
				assert.equal(await count("[data-prism-links]"), 0);
			};
			await native();
			assert.ok(await b.evaluate("window.chat.isConnected"));
			await size(1280, true);
			await b.wait("matchMedia('(pointer: coarse)').matches");
			await native();
			await size(390, true);
			await native();
			await size(1680);
			await b.wait(shown("[data-prism-compose]"));
			// Coding swaps the phone strip for the desktop grid. Check the draft
			// across that change, then identity throughout all link placements.
			await b.wait(`document.querySelector('[data-message]')?.textContent==='Et pour les randonnées ?'`);
			await b.evaluate(`(window.chat=document.querySelector('[data-message]'), true)`);
			await context();
			await b.wait(shown("[data-prism-links]"));
			await b.escape();
			await b.wait("!document.querySelector('[data-prism-links]')");
			assert.equal(await count(web), 0);
			await b.click(link);
			await b.wait(shown(web));
			await b.wait("window.loaded===true");
			assert.ok(requests.length && requests.every((r) => r === undefined));
			assert.equal(await count("[data-prism-compose]"), 2);
			assert.equal(await count("[data-prism-seam]"), 0);
			assert.equal(
				await b.evaluate(`document.querySelector('${web}').getAttribute("src")`),
				"/x/edikabe.prism/preview",
			);
			assert.equal(await b.evaluate(`document.querySelector('[data-prism-external]').href`), url);
			assert.equal(await b.evaluate(`location.href.includes('Unstad')`), false);
			const external = '[data-prism-link="external"]';
			await context();
			await b.wait(shown(external));
			assert.equal(
				await b.evaluate(`document.querySelector('${external}').textContent`),
				"Ouvrir dans le navigateur par défaut",
			);
			assert.deepEqual(
				await b.evaluate(`Array.from(document.querySelectorAll('[data-prism-link]'),e=>e.dataset.prismLink)`),
				["external", "island", "right", "bottom"],
			);
			assert.deepEqual(
				await b.evaluate(
					`(()=>{const a=document.querySelector('${external}');return [a.tagName,a.href,a.target,a.rel]})()`,
				),
				["A", url, "_blank", "noopener noreferrer"],
			);
			await shot(page, "links-fr");
			await pref(page, "language", "en");
			await b.wait(`document.querySelector('${external}').textContent==='Open in default browser'`);
			await b.wait(`document.querySelector('[data-prism-external]').textContent==='Browser'`);
			await b.click(external);
			await b.wait(`!document.querySelector('[data-prism-links]')`);
			// Even when script popups are blocked, the original address must reach a real, separate document.
			const path = "/map?point=Unstad";
			await t.waitFor(() => assert.deepEqual(documents, [path]), { timeout: 3000 });
			await commandClick(page, link);
			await t.waitFor(() => assert.deepEqual(documents, [path, path]), { timeout: 3000 });
			assert.equal(await count("[data-prism-links]"), 0);
			assert.equal(await count(web), 1);
			await context();
			await b.wait(shown(external));
			await b.evaluate(`document.querySelector('${external}').focus()`);
			await b.enter();
			await b.wait(`!document.querySelector('[data-prism-links]')`);
			await t.waitFor(() => assert.deepEqual(documents, [path, path, path]), { timeout: 3000 });
			assert.ok(requests.every((r) => r === undefined));
			// Simulate a project changing port between contextmenu and activation.
			await context();
			await b.wait(shown(external));
			await b.evaluate(
				`(()=>{const a=document.querySelector('${link}').closest('a');a.href+="-retired";document.addEventListener('click',e=>{window.staleBlocked=e.defaultPrevented;e.preventDefault()},{once:true})})()`,
			);
			await b.click(external);
			assert.equal(await b.evaluate("window.staleBlocked"), true);
			await b.evaluate(`document.querySelector('${link}').closest('a').href=${JSON.stringify(url)}`);
			await b.wait(`!document.querySelector('[data-prism-links]')`);
			assert.equal(await count(web), 1);
			for (const [i, edge] of ["right", "bottom"].entries()) {
				await context();
				await b.click(`[data-prism-link="${edge}"]`);
				await b.wait(`document.querySelectorAll('${web}').length===${i + 2}`);
				await b.settled(web);
				assert.equal(await count("[data-prism-seam]"), i + 2);
				assert.equal(
					await count(`section:has(> [data-pane-tabs] [data-prism-seam~="${edge}"]):has([data-message])`),
					1,
				);
			}
			await shot(page, "links-en");
			assert.ok(await b.evaluate(`window.chat.isConnected && window.chat.textContent==='Et pour les randonnées ?'`));
			await b.reload();
			await b.wait(`document.querySelectorAll('${web}').length===3`);
			assert.equal(await b.evaluate(`document.querySelector('[data-prism-external]').href`), url);
			await b.evaluate(
				`Object.keys(sessionStorage).filter(k=>k.startsWith('edikabe.prism.web:')).forEach(k=>sessionStorage.removeItem(k))`,
			);
			await b.reload();
			await b.wait(`document.body.innerText.includes('This link is no longer available')`);
			assert.equal(await count(web), 0);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"A GitHub profile cannot be framed: show the reason and the real external link instead of a blank frame",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage(
			{ plugins: [root, TEST_MODEL_PROVIDER], as: owner, viewport: { width: 1360, height: 900, phone: false } },
			ctx,
		);
		const b = page.browser;
		try {
			const url = "https://github.com/edikabe";
			await openConversation(page, "native", url);
			await b.click("[data-account]");
			await b.click('[data-me-section="prism"]');
			await b.click(workSection);
			await b.click("[data-prism-island-enable]");
			await b.click("[data-me-close]");
			await b.wait(shown("[data-prism-compose]"));
			await b.click("[data-transcript-markdown] a strong");
			await b.wait(shown("[data-prism-web]"));
			await b.settled("[data-prism-web]");
			assert.equal(
				await b.evaluate(`!!document.querySelector('[data-prism-web] iframe')`),
				false,
				"Blank embedded GitHub page instead of an explanation",
			);
			assert.ok(await b.evaluate(shown("[data-prism-blocked]")));
			const button = "[data-prism-blocked] a";
			assert.equal(await b.evaluate(`document.querySelector('${button}').href`), url);
			assert.equal(await b.evaluate(`document.querySelector('${button}').target`), "_blank");
			assert.equal(
				await b.evaluate(`document.querySelector('${button}').textContent`),
				"Ouvrir dans le navigateur par défaut",
			);
			assert.match(
				await b.evaluate<string>(`document.querySelector('[data-prism-blocked] p').textContent`),
				/GitHub n’autorise pas/,
			);
			await shot(page, "github-fr");
			await pref(page, "language", "en");
			await b.wait(`document.querySelector('${button}').textContent==='Open in default browser'`);
			assert.match(
				await b.evaluate<string>(`document.querySelector('[data-prism-blocked] p').textContent`),
				/GitHub doesn’t allow/,
			);
			// Confirm the action leaves Prism rather than opening a second island.
			await b.evaluate(
				`document.addEventListener('click',e=>{window.browserAction=!e.defaultPrevented;e.preventDefault()},{once:true})`,
			);
			await b.click(button);
			assert.equal(await b.evaluate("window.browserAction"), true);
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-web]').length`), 1);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
