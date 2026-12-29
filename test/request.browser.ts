import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	BROWSER_SKIP,
	callAnswer,
	ids,
	openPage,
	owner,
	TEST_MODEL_PROVIDER,
	testModelProvider,
} from "@earendil-works/pi-roam/v1/testing";
import { themes } from "../src/theme.ts";
import { contrast, type Pixel } from "./contrast.ts";
import { chooseTheme, pref, root, shot, shown, toggle, workSection } from "./page.ts";

const beneficiary = "[data-role-request-beneficiary]";
test("Prism isolates the native permission decision from the landscape", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage(
		{ plugins: [root, TEST_MODEL_PROVIDER], as: owner, viewport: { width: 1380, height: 850, phone: false } },
		ctx,
	);
	const b = page.browser;
	try {
		const workspace = await page.server.host.root(async (host) => (await host.get(Things, {})).pi({}, host), ctx);
		const why =
			"Organiser les documents de la session de démonstration et rendre les droits dès la fin du classement.";
		const provider = await testModelProvider(
			page.server,
			{
				workspace,
				by: page.as,
				script: [
					callAnswer("codemode", {
						code: `return await tools.pi__things__workspace__ask_elevation(${JSON.stringify({ workspace, why })})`,
					}),
					"Demande en attente.",
				],
			},
			ctx,
		);
		const model = { provider, model: ids.model("faux-1"), thinking: "off" } as const;
		const session = await page.server.host.root(
			async (host) =>
				(
					await makeWorkspace(
						await host.get(Things, {}),
						SessionWorkspace,
						{ workspace, name: "Atelier", by: { kind: "person", person: page.as.person }, input: { model } },
						host,
					)
				).workspace,
			ctx,
		);
		await pref(page, "language", "en");
		await pref(page, "theme", "dark");
		await page.open(`/at/w/${session}?app=pi.coding.app&modal=pi.chrome.me/prism`);
		await b.wait(shown(toggle));
		await b.settled(toggle);
		await b.click(toggle);
		await chooseTheme(page, "riviera");
		await b.click('[data-prism-level="vivid"]');
		await b.click(workSection);
		await b.click("[data-prism-island-enable]");
		await b.click("[data-me-close]");
		await b.wait(shown("[data-message]"));
		await b.type("[data-message]", "Organise les documents de démonstration.");
		await b.enter();
		await b.wait(shown("[data-transcript-answer-foot]"));
		await b.settled("[data-message]");
		await b.wait(shown(beneficiary));
		await b.evaluate(
			`(window.card=document.querySelector('${beneficiary}').closest('[data-reveal-border]'),window.actions=[...window.card.querySelectorAll('button')],true)`,
		);
		const measure = async () =>
			b.evaluate<{ bg: Pixel; ink: Pixel[]; same: boolean; frame: string }>(`(()=>{
 const el=window.card,style=getComputedStyle(el);
 const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
 function pixel(color){
   ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);
   return Array.from(ctx.getImageData(0,0,1,1).data);
 }
 const ink=Array.from(el.querySelectorAll('h3,p,span')).filter(n=>n.textContent.trim()).map(n=>pixel(getComputedStyle(n).color));
 return {bg:pixel(style.backgroundColor),ink,frame:style.boxShadow,
 same:el.isConnected&&window.actions.length===2&&window.actions.every(b=>b.isConnected&&!b.disabled)};
 })()`);
		const verify = async (label: string) => {
			const actual = await measure();
			assert.ok(actual.same, label);
			assert.ok(actual.bg[3] === 255, `transparent: ${label}`);
			assert.ok(actual.ink.length >= 5);
			for (const color of actual.ink) assert.ok(contrast(color, actual.bg) >= 4.5, label);
			assert.notEqual(actual.frame, "none");
		};
		const prefs = async (...selectors: string[]) => {
			await b.click("[data-account]");
			await b.click('[data-me-section="prism"]');
			if (selectors[0] !== toggle) await b.click(workSection);
			for (const selector of selectors) await b.click(selector);
			await b.click("[data-me-close]");
			await b.wait(`!document.querySelector('[data-prism-panel]')`);
		};
		await verify("Riviera 76 · frosted by default");
		await prefs("[data-prism-clear]");
		await verify("Riviera 76 · sharp");
		await shot(page, "permissions-dark");
		await prefs("[data-prism-clear]");
		await verify("frosted");
		await prefs("[data-prism-island-enable]");
		await verify("theme only");
		await prefs(toggle);
		const off = await measure();
		assert.ok(off.bg[3] === 0 && off.same);
		await prefs("[data-prism-island-enable]");
		await verify("islands only");
		await prefs(toggle);
		await b.click("[data-account]");
		await b.click('[data-me-section="prism"]');
		for (const scheme of ["dark", "light"]) {
			await pref(page, "theme", scheme);
			await b.wait(`document.documentElement.dataset.colorScheme==='${scheme}'`);
			for (const theme of themes) {
				await chooseTheme(page, theme);
				await b.wait(`!!document.querySelector('[data-prism="${theme}"]')`);
				await verify(`${theme} ${scheme}`);
			}
		}
		await b.click("[data-me-close]");
		await b.wait(`!document.querySelector('[data-prism-panel]')`);
		await pref(page, "language", "fr");
		await b.wait(`window.actions[1].innerText!=='Review…'`);
		await verify("fr");
		await shot(page, "permissions-light");
		await b.click("[data-reveal-border]:has([data-role-request-beneficiary]) button:last-child");
		await b.wait(shown("[data-elevation-ends]"));
		await b.click("[data-sheet-close]");
		await b.wait(`!document.querySelector('[data-elevation-ends]')`);
		await verify("review dismissed");
		// Decline only the faux provider's request in this disposable test server.
		await b.click("[data-reveal-border]:has([data-role-request-beneficiary]) button:first-child");
		await b.wait(`window.card.isConnected && !window.card.querySelector('button')`);
		assert.equal((await measure()).frame, "none");
		assert.deepEqual(b.errors, []);
		assert.deepEqual(page.server.errors, []);
	} finally {
		await page.close(ctx);
	}
});
