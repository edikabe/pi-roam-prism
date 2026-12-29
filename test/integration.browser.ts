import assert from "node:assert/strict";
import { cp, rm } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { BROWSER_SKIP, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import { themes } from "../src/theme.ts";
import { chooseTheme, pref, root, route, shot, shown, stage, toggle, workSection } from "./page.ts";

const marker = '[data-prism="aurora"]';
const clean = `!document.querySelector('${marker}') && !getComputedStyle(document.body).getPropertyValue('--prism-power')`;

test(
	"removing the web facet while active drops its effects and reinstalling restores the theme and island settings",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage(
			{ plugins: [], as: owner, viewport: DESKTOP, ownServer: "Uninstall Prism in an isolated user root" },
			ctx,
		);
		const b = page.browser;
		try {
			const dest = join(page.server.userRoot, "prism");
			await cp(root, dest, { recursive: true });
			await page.server.apply(ctx);
			await page.open(route);
			await b.wait(shown(toggle));
			await b.click(toggle);
			await b.wait(`!!document.querySelector('${marker}')`);
			await b.click(workSection);
			await b.click("[data-prism-island-enable]");

			await b.click("[data-prism-clear]");
			await b.click("[data-me-close]");
			await rm(dest, { recursive: true });
			await page.server.apply(ctx);
			await b.wait(clean);
			await b.wait(shown("[data-coding-rail]"));
			await cp(root, dest, { recursive: true });
			await page.server.apply(ctx);
			await page.open(route);
			await b.wait(shown(toggle));
			await b.wait(`!!document.querySelector('${marker}')`);
			await b.click(workSection);
			await b.wait(shown("[data-prism-island-enable]"));
			await b.wait(shown('[data-prism-clear][aria-checked="true"]'));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

const tuning = process.env.PRISM_TUNING;
test(
	"Tuning · grouped rows and custom colors survive, including a new accent chosen under Aurora",
	{ skip: BROWSER_SKIP || (!tuning && "Set PRISM_TUNING to a trusted Tuning checkout with grouped layout") },
	async () => {
		if (!tuning) return;
		const page = await openPage({ plugins: [root, await stage(tuning)], as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const id = await page.server.host.root(async (host) => {
				const things = await host.get(Things, {});
				return (
					await makeWorkspace(
						things,
						Project,
						{
							workspace: await things.pi({}, host),
							name: "Homelab",
							input: { folder: root, private: false },
							by: { kind: "person", person: page.as.person },
						},
						host,
					)
				).workspace;
			}, ctx);
			await pref(page, "language", "fr");
			await page.open("/?app=pi.coding.app&modal=pi.chrome.me/tuning/sidebar");
			await b.wait(shown('[data-tuning-status="off"]'));
			await b.click('button[data-tuning-color="mint"]');
			await b.click('[data-tuning-icon="line-lan"]');
			await b.click('[data-tuning-mode="grouped"]');
			await b.wait(shown("[data-tuning-apply-layout]"));
			await b.click("[data-tuning-apply-layout]");
			const glyph = `[data-coding-fold="${id}"] [data-tuning-color="mint"] svg`;
			await b.wait(shown("[data-tuning-grouped]"));
			await b.wait(shown(glyph));
			await b.click('[data-me-section="prism"]');
			await b.wait(shown(toggle));
			await b.settled(toggle);
			const capture = `(()=>{const rail=document.querySelector('[data-coding-rail]');const icon=document.querySelector('${glyph}');return {entries:[...rail.querySelectorAll('button,a,[data-tuning-group]')].map(e=>[e.textContent,e.getAttribute('aria-expanded'),...['x','y','width','height'].map(p=>e.getBoundingClientRect()[p])]),icon:icon.outerHTML,color:getComputedStyle(icon).color}})()`;
			const before = await b.evaluate(capture);
			await b.click(toggle);
			await b.wait(shown('[data-prism-tuning="yes"]'));
			await b.click("[data-prism-icons]");
			await b.click('[data-prism-level="vivid"]');
			for (const theme of themes) {
				await chooseTheme(page, theme);
				await b.wait(`!!document.querySelector('[data-prism="${theme}"][data-light="vivid"][data-icons]')`);
				assert.deepEqual(await b.evaluate(capture), before, theme);
			}
			await chooseTheme(page, "aurora");
			await b.settled(toggle);
			assert.deepEqual(await b.evaluate(capture), before);
			await shot(page, "tuning");
			await b.click('[data-me-section="tuning"]');
			await b.wait(shown('[data-tuning-tab="appearance"]'));
			await b.click('[data-tuning-tab="appearance"]');
			await b.wait(shown('[data-swatch="iris"]'));
			await b.click('[data-swatch="iris"]');
			await b.wait(`!!document.querySelector('[data-tuning-appearance][data-accent="iris"]')`);
			await b.click('[data-me-section="prism"]');
			await b.wait(shown('[data-prism-enable][aria-checked="true"]'));
			await b.click(toggle);
			await b.wait(clean);
			assert.equal(
				await b.evaluate(`!!document.querySelector('[data-tuning-appearance][data-accent="iris"]')`),
				true,
			);
			assert.deepEqual(await b.evaluate(capture), before);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
