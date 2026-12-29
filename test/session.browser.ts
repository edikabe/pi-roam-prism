import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	BROWSER_SKIP,
	DESKTOP,
	ids,
	openPage,
	owner,
	TEST_MODEL_PROVIDER,
	testModelProvider,
} from "@earendil-works/pi-roam/v1/testing";
import { chooseTheme, pref, root, shot, shown, toggle } from "./page.ts";

test(
	"Native session · switching landscapes preserves the composer, draft and transcript",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage(
			{ plugins: [root, TEST_MODEL_PROVIDER], as: owner, viewport: { ...DESKTOP, width: 1680 } },
			ctx,
		);
		const b = page.browser;
		try {
			const workspace = await page.server.host.root(async (host) => (await host.get(Things, {})).pi({}, host), ctx);
			const provider = await testModelProvider(
				page.server,
				{
					workspace,
					by: page.as,
					script: [
						"**Cap sur les îles Lofoten.** Je te propose trois étapes :\n\n1. Reine pour les cabanes de pêcheurs.\n2. Haukland pour la plage au coucher du soleil.\n3. Unstad pour observer les aurores boréales.",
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
							{
								workspace,
								name: "🏔️ Escapade en Norvège",
								by: { kind: "person", person: page.as.person },
								input: { model },
							},
							host,
						)
					).workspace,
				ctx,
			);
			await pref(page, "language", "fr");
			await pref(page, "theme", "dark");
			await page.open(`/at/w/${session}?app=pi.coding.app&modal=pi.chrome.me/prism`);
			await b.wait(shown(toggle));
			await b.click(toggle);
			await b.click("[data-prism-icons]");
			await b.click("[data-me-close]");
			await b.wait(shown("[data-message]"));
			await b.type("[data-message]", "Que voir aux Lofoten en trois jours ?");
			await b.enter();
			await b.wait(shown("[data-transcript-markdown] li"));
			await b.wait(shown(`[data-coding-row="${session}"][aria-current="page"]`));
			await b.type("[data-message]", "Et pour les randonnées ?");
			await b.settled("[data-transcript-markdown]");
			assert.match(
				await b.evaluate<string>(
					`document.querySelector('[data-message]').value ?? document.querySelector('[data-message]').textContent`,
				),
				/randonnées/,
			);
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism]').length`), 1);
			await b.wait(`document.querySelector('[data-transcript-markdown]').textContent.includes('Unstad')`);
			await b.wait(shown("[data-transcript-answer-foot]"));
			const dockFade = `getComputedStyle(document.querySelector('[data-main-foot] > div:first-child'), '::before').backgroundColor`;
			assert.equal(await b.evaluate(dockFade), "rgba(0, 0, 0, 0)");
			await shot(page, "conversation");
			await b.evaluate(
				`(window.prismNodes = ['[data-message]', '[data-transcript-markdown]', '[data-coding-rail]'].map(q => document.querySelector(q)), true)`,
			);
			for (const [theme, mode] of [
				["tokyo", "dark"],
				["palm", "light"],
				["riviera", "light"],
				["gemini", "dark"],
				["egg", "light"],
				["contretemps", "dark"],
				["leo", "dark"],
				["ramen", "light"],
			] as const) {
				await pref(page, "theme", mode);
				await b.wait(`document.documentElement.dataset.colorScheme==='${mode}'`);
				await b.click("[data-account]");
				await b.click('[data-me-section="prism"]');
				await chooseTheme(page, theme);
				await b.wait(`!!document.querySelector('[data-prism="${theme}"][data-icons]')`);
				await b.click("[data-me-close]");
				await b.wait(`!document.querySelector('[data-prism-panel]')`);
				await b.settled("[data-message]");
				assert.equal(await b.evaluate(`window.prismNodes.every(e => e?.isConnected)`), true);
				assert.equal(
					await b.evaluate(
						`document.querySelector('[data-message]').value ?? document.querySelector('[data-message]').textContent`,
					),
					"Et pour les randonnées ?",
				);
				assert.equal(await b.evaluate(dockFade), "rgba(0, 0, 0, 0)");
				await shot(page, `conversation-${theme}`);
			}
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
