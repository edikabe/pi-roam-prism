import assert from "node:assert/strict";
import { cp, rm } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	BROWSER_SKIP,
	ids,
	type OpenedPage,
	openPage,
	owner,
	TEST_MODEL_PROVIDER,
	testModelProvider,
} from "@earendil-works/pi-roam/v1/testing";
import { pref, root, shot, shown, stage, toggle } from "./page.ts";

const tuning = process.env.PRISM_TUNING;
const other = join(import.meta.dirname, "fixtures/other");
const query = (selector: string) => `document.querySelector('${selector}')`;
for (const variant of [
	"native",
	"nested",
	"grouped",
	"existing provider",
	"incoming provider",
	"navigation",
] as const) {
	const grouped = variant === "grouped";
	const width = variant === "nested" ? 820 : 1180;
	const nested = variant === "nested";
	test(
		`Focus · ${variant}`,
		{ skip: BROWSER_SKIP || (grouped && !tuning && "Set PRISM_TUNING to a trusted Tuning checkout") },
		async () => {
			const page = await openPage(
				{
					ownServer: "Isolated Focus hot unload test",
					plugins: [
						TEST_MODEL_PROVIDER,
						...(variant === "navigation" ? [join(import.meta.dirname, "fixtures/active")] : []),
						...(nested ? [join(import.meta.dirname, "fixtures/nested")] : []),
						...(variant === "existing provider" ? [other] : []),
						...(grouped && tuning ? [await stage(tuning)] : []),
					],
					as: owner,
					viewport: { width, height: 768, phone: false },
				},
				ctx,
			);
			try {
				const dest = join(page.server.userRoot, "prism");
				await cp(root, dest, { recursive: true });
				await page.server.apply(ctx);
				const { session, next } = await openConversation(page, variant);
				if (next) await switchSessions(page, session, next);
				else if (variant === "existing provider" || variant === "incoming provider") await conflict(page, variant);
				else await exercise(page, variant, dest, width);

				assert.deepEqual(page.browser.errors, []);
				assert.deepEqual(page.server.errors, []);
			} finally {
				await page.close(ctx);
			}
		},
	);
}
async function openConversation(page: OpenedPage, variant: string) {
	const b = page.browser;
	const grouped = variant === "grouped";
	const workspace = await page.server.host.root(async (host) => (await host.get(Things, {})).pi({}, host), ctx);
	const provider = await testModelProvider(
		page.server,
		{
			workspace,
			by: page.as,
			script:
				variant === "navigation"
					? [Array.from({ length: 80 }, (_, i) => `${i + 1}. Unstad · randonnée`).join("\n")]
					: [
							"**Cap sur les îles Lofoten.** Je te propose trois étapes :\n\n1. Reine pour les cabanes de pêcheurs.\n2. Haukland pour la plage au coucher du soleil.\n3. Unstad pour observer les aurores boréales.",
						],
		},
		ctx,
	);
	const model = { provider, model: ids.model("faux-1"), thinking: "off" } as const;
	const create = (name: string) =>
		page.server.host.root(
			async (host) =>
				(
					await makeWorkspace(
						await host.get(Things, {}),
						SessionWorkspace,
						{
							workspace,
							name,
							by: { kind: "person", person: page.as.person },
							input: { model },
						},
						host,
					)
				).workspace,
			ctx,
		);
	const session = await create("🏔️ Escapade en Norvège");
	const next = variant === "navigation" ? await create("Next session") : undefined;
	await pref(page, "language", "fr");
	await pref(page, "theme", "dark");
	await page.open(`/at/w/${session}?app=pi.coding.app&modal=pi.chrome.me/prism`);
	await b.wait(shown(toggle));
	if (grouped) {
		await b.click('[data-me-section="tuning"]');
		await b.click('[data-tuning-tab="sidebar"]');
		await b.click('[data-tuning-mode="grouped"]');
		await b.click("[data-tuning-apply-layout]");
		await b.wait(shown("[data-tuning-grouped]"));
		await b.click('[data-me-section="prism"]');
	}
	await b.click(toggle);
	await b.click('[data-prism-theme="tokyo"]');
	await b.click("[data-prism-icons]");
	if (next) await b.click("[data-prism-keep-rail]");
	await b.click("[data-me-close]");
	await b.wait(shown("[data-message]"));
	await b.type("[data-message]", "Que voir aux Lofoten en trois jours ?");
	if (next) {
		// Exit via the button as soon as the real composer offers Stop; leave the active run alone.
		await b.click("[data-prism-focus]");
		await b.wait(shown('[data-prism-focus="on"]'));
	}
	await b.enter();
	if (next) {
		await b.wait(shown("[data-composer-stop]"));
		await b.click("[data-prism-focus]");
		await b.wait(shown('[data-prism-focus="off"]'));
		assert.equal(await b.evaluate(shown("[data-composer-stop]")), true);
		await b.wait(`document.querySelectorAll('[data-transcript-markdown] li').length===80`);
	}
	await b.wait(shown("[data-transcript-markdown] li"));

	await b.type("[data-message]", "Et pour les randonnées ?");
	await b.settled("[data-message]");
	assert.match(
		await b.evaluate<string>(
			`document.querySelector('[data-message]').value ?? document.querySelector('[data-message]').textContent`,
		),
		/randonnées/,
	);
	assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism]').length`), 1);
	await b.wait(`document.querySelector('[data-transcript-markdown]').textContent.includes('Unstad')`);
	await b.wait(shown("[data-transcript-answer-foot]"));
	return { session, next };
}
async function switchSessions(page: OpenedPage, session: string, next: string) {
	const b = page.browser;
	assert.equal(await b.evaluate(shown('[data-prism-focus="off"]')), true);
	await b.click("[data-prism-focus]");
	await b.wait(shown('[data-prism-focus="on"]'));
	const go = async (id: string) => {
		await b.click(`[data-coding-row="${id}"]`);
		await b.wait(shown(`[data-coding-row="${id}"][aria-current="page"]`));
		await b.wait(shown('[data-prism-focus="off"]'));
		await b.settled("[data-message]");
	};
	await go(next);
	assert.equal(await b.evaluate(`document.querySelector('[data-message]').textContent.includes('randonnées')`), false);
	// An empty composer gives the native Stop binding priority over exiting Focus.
	await b.type("[data-message]", "Test Escape");
	await b.click("[data-prism-focus]");
	await b.wait(shown('[data-prism-focus="on"]'));
	await b.enter();
	await b.wait(shown("[data-composer-stop]"));
	for (const type of ["keyDown", "keyUp"])
		await b.call("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
	await b.wait(`!document.querySelector('[data-composer-stop]')`);
	assert.equal(await b.evaluate(shown('[data-prism-focus="on"]')), true);
	assert.equal(await b.evaluate(`document.querySelectorAll('[data-transcript-markdown] li').length`), 0);
	await go(session);
	await b.wait(`document.querySelector('[data-message]').textContent.includes('randonnées')`);
	assert.equal(await b.evaluate(`document.querySelectorAll('[data-transcript-markdown] li').length`), 80);
}
async function conflict(page: OpenedPage, variant: string) {
	const b = page.browser;
	if (variant !== "existing provider") {
		await b.click("[data-prism-focus]");
		await b.wait(shown('[data-prism-focus="on"]'));
		await cp(other, join(page.server.userRoot, "other"), {
			recursive: true,
		});
		await page.server.apply(ctx);
	}
	await b.wait(shown("[data-other-layout]"));
	await b.settled("[data-message]");
	assert.equal(await b.evaluate(`!!document.querySelector('[data-prism-focus]')`), false);
	assert.equal(await b.evaluate(shown("[data-coding-sidebar]")), true);
	assert.equal(await b.evaluate(`document.querySelector('[data-message]').textContent`), "Et pour les randonnées ?");
	await b.click("[data-account]");
	await b.click('[data-me-section="prism"]');
	await b.wait(shown("[data-prism-layout]"));
	assert.equal(await b.evaluate(shown("[data-prism-keep-rail]")), false);
	await b.click(toggle);
	await b.wait(`!document.querySelector('[data-prism]')`);
	await b.click("[data-me-close]");
	if (variant === "incoming provider") {
		await rm(join(page.server.userRoot, "other"), { recursive: true });
		await page.server.apply(ctx);
		await b.wait(shown('[data-prism-focus="off"]'));
	}
}
async function accessibility(b: OpenedPage["browser"]) {
	for (const selector of [
		"[data-coding-sidebar] button",
		"[data-coding-splitter]",
		"[data-coding-view] button",
		"[data-account]",
	]) {
		const doc = (await b.call("DOM.getDocument", {})) as { root: { nodeId: number } };
		const id = (await b.call("DOM.querySelector", { nodeId: doc.root.nodeId, selector })) as {
			nodeId: number;
		};
		assert.ok(id.nodeId, selector);
		const ax = (await b.call("Accessibility.getPartialAXTree", {
			nodeId: id.nodeId,
			fetchRelatives: false,
		})) as { nodes: { role?: { value: string }; name?: { value: string }; ignored: boolean }[] };
		assert.ok(ax.nodes.length > 0);
		assert.equal(ax.nodes[0].ignored, selector !== "[data-account]");
		if (selector !== "[data-account]")
			assert.equal(
				await b.evaluate(`(()=>{const e=${query(selector)};e.focus();return document.activeElement===e})()`),
				false,
			);
	}
}
async function exercise(page: OpenedPage, variant: string, dest: string, width: number) {
	const b = page.browser;
	const nested = variant === "nested",
		grouped = variant === "grouped";
	await b.click("[data-coding-add]");
	await b.wait(shown("[data-coding-add-item]"));
	await b.click(
		nested ? '[data-coding-add-item="edikabe.nested.witness"]' : '[data-coding-add-item="pi.debug.session-info"]',
	);
	await b.wait(shown("[data-coding-view]"));
	await b.click("[data-message]");
	await b.settled("[data-message]");
	assert.ok(await b.evaluate(shown("[data-prism-focus]")));

	const key = async (key: string, code: string, vk: number, modifiers = 0) => {
		for (const type of ["keyDown", "keyUp"])
			await b.call("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: vk, modifiers });
	};
	const esc = () => key("Escape", "Escape", 27);
	const snapshot = `(()=>{const q=s=>document.querySelector(s);return {width:['[data-transcript]','[data-coding-view]','[data-coding-sidebar]'].map(s=>Math.round(q(s)?.getBoundingClientRect().width)),mode:q('[data-prism-focus]')?.dataset.prismFocus,same:window.nodes?.map(e=>e.isConnected),draft:q('[data-message]')?.textContent}})()`;
	await b.evaluate(
		`(window.nodes=['[data-pane-layout]','[data-message]','[data-coding-view]','[data-coding-sidebar]','[data-transcript-markdown]','[data-coding-view] *'].map(s=>document.querySelector(s)),true)`,
	);
	const enter = async () => {
		await b.click("[data-prism-focus]");
		await b.wait(shown('[data-prism-focus="on"]'));
		await b.settled("[data-message]");
	};
	const base = await b.evaluate<string>(`location.href`);
	const signature = `JSON.stringify([...document.querySelectorAll('[data-coding-sidebar] :is(button,a,[data-coding-row],[data-tuning-group])')].map(e=>[e.textContent,e.getAttribute('aria-expanded'),...['x','y','width','height'].map(p=>e.getBoundingClientRect()[p])]))`;
	const before = await b.evaluate<string>(signature);
	const baseline = await b.evaluate<{ width: number[] }>(snapshot);
	const check = async (active: boolean) => {
		await b.settled("[data-message]");
		const state = await b.evaluate<{ width: number[]; mode?: string; same: boolean[]; draft: string }>(snapshot);
		assert.equal(state.mode, active ? "on" : "off");
		assert.deepEqual(state.same, Array(6).fill(true));
		if (nested)
			assert.equal(
				await b.evaluate(`document.querySelector('[data-shown]')?.dataset.shown`),
				String(!active),
				"PaneShown matches visibility",
			);
		assert.equal(state.draft, "Et pour les randonnées ?");
		assert.equal(await b.evaluate(`location.href`), base);
		assert.deepEqual(state.width, active ? [width, 0, 0] : baseline.width);
		if (!active) assert.equal(await b.evaluate(signature), before);
	};
	const suffix = `${nested ? "witness" : "info"}-${width}-${grouped ? "grouped" : "native"}`;
	if (nested) {
		await b.wait(shown("[data-inner]"));
		assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-focus]').length`), 1);
	}
	// Ambiguous landmarks: do not touch the navigation or splitter.
	await b.evaluate(
		`(()=>{const extra=document.createElement('aside'); extra.hidden=true;extra.id='extra';document.querySelector('[data-coding-sidebar]').after(extra);return true})()`,
	);
	await enter();
	assert.equal(await b.evaluate(shown("[data-coding-sidebar]")), true);
	assert.equal(await b.evaluate(shown("[data-coding-splitter]")), true);
	await esc();
	await b.evaluate(`(document.querySelector('#extra').remove(),true)`);
	await check(false);
	const mod = (await b.evaluate<boolean>(`navigator.platform.startsWith("Mac")`)) ? 4 : 2;
	const shortcut = async () => key("F", "KeyF", 70, mod | 8);
	await shortcut();
	await check(true);
	await shortcut();
	await check(false);
	const settings = async () => {
		await b.click("[data-account]");
		await b.click('[data-me-section="prism"]');
		await b.wait(shown("[data-prism-keep-rail]"));
		await pref(page, "language", "en");
		await b.wait(shown('[data-prism-layout][aria-label="Layout · Focus"]'));
		await pref(page, "language", "fr");
		await b.wait(shown('[data-prism-layout][aria-label="Disposition · Focus"]'));
		await b.click("[data-prism-keep-rail]");
		await b.click("[data-prism-minimal]");
		await b.settled("[data-prism-minimal]");
		await b.evaluate(
			`(document.querySelector('[data-prism-layout]').scrollIntoView({block:'end',behavior:'instant'}),true)`,
		);
		await shot(page, `settings-${suffix}`);
		await b.click("[data-me-close]");
		await b.wait(`!document.querySelector('[data-prism-panel]')`);
		await b.settled("[data-message]");
	};
	await settings();
	await enter();
	const expected = width - baseline.width[2];
	assert.deepEqual((await b.evaluate<{ width: number[] }>(snapshot)).width, [expected, 0, baseline.width[2]]);
	assert.equal(await b.evaluate(shown("[data-coding-add]")), false);
	assert.equal(await b.evaluate(shown("[data-account]")), true);
	await shot(page, `minimal-${suffix}`);
	await settings();
	await check(true);
	await b.click("[data-prism-focus]");
	await check(false);
	await shot(page, `before-${suffix}`);
	await enter();
	await shot(page, `on-${suffix}`);
	await check(true);
	assert.equal(await b.evaluate(`!!document.querySelector('[data-pane-divider]')`), false);
	await accessibility(b);
	await esc();
	await b.settled("[data-message]");
	assert.equal(await b.evaluate(signature), before);
	// Pi Roam 1.12.0 lacks pi.keys.waitingForKey in fr. Keep the two native leader shortcuts in English.
	const command = async (right = false) => {
		await pref(page, "language", "en");
		await b.wait(shown('[data-prism-focus]:is([aria-label="Focus conversation"],[aria-label="Exit focus"])'));
		await b.click("[data-message]");
		await key(";", "Semicolon", 186, mod);
		if (right) await key("ArrowRight", "ArrowRight", 39);
		else await key("z", "KeyZ", 90);
		await b.wait(`!document.querySelector('[data-key-pending]')`);
		await pref(page, "language", "fr");
		await b.wait(shown('[data-account][aria-label*="paramètres"]'));
		await b.settled("[data-message]");
	};
	const clickEdit = async () => {
		await b.click("[data-message]");
		await b.settled("[data-message]");
	};
	const editor = "[data-message]";
	await enter();
	const hidden = "[data-coding-sidebar], [data-coding-splitter], [data-pane-divider], [data-coding-view]";
	await b.evaluate(
		`(window.leaks=0,document.addEventListener('focusin',event=>{if(document.querySelector('[data-prism-focus="on"]') && event.target.closest('${hidden}'))window.leaks++},true),true)`,
	);
	for (const shift of [0, 8]) {
		const steps = [];
		for (let i = 0; i < 36; i++) {
			await key("Tab", "Tab", 9, shift);
			steps.push(await b.evaluate(`document.activeElement?.outerHTML.slice(0,110) ?? ''`));
		}
		assert.ok(new Set(steps).size > 8);
		assert.equal(await b.evaluate("window.leaks"), 0);
	}
	await b.click("[data-coding-add]");
	await b.wait(shown("[data-coding-add-item]"));
	await key("ArrowDown", "ArrowDown", 40);
	await esc();
	await b.wait(`!${query("[data-coding-add-menu]")}`);
	await check(true);
	await clickEdit();
	await esc();
	await check(false);
	await b.evaluate(`(${query("[data-prism-focus]")}.focus(),true)`);
	await b.enter();
	await check(true);
	await esc();
	await check(false);
	assert.equal(await b.evaluate(`document.activeElement===${query("[data-prism-focus]")}`), true);
	await enter();
	await pref(page, "language", "en");
	await b.wait(shown('[data-prism-focus][aria-label="Exit focus"]'));
	await check(true);
	await pref(page, "language", "fr");
	await b.wait(shown('[data-prism-focus][aria-label="Quitter le focus"]'));
	await b.click("[data-prism-focus]");
	await check(false);
	await command();
	await b.wait(`!(${shown("[data-coding-view]")})`);
	await enter();
	await esc();
	await b.settled(editor);
	assert.equal(await b.evaluate(shown("[data-coding-view]")), false);
	await command();
	await check(false);
	await enter();
	await command(true);
	await b.wait(shown("[data-coding-view]"));
	await clickEdit();
	await check(false);
	await enter();
	await b.click("[data-account]");
	await b.click('[data-me-section="prism"]');
	await b.click(toggle);
	await b.wait(`!document.querySelector('[data-prism]')`);
	await b.click("[data-me-close]");
	await b.settled(editor);
	await check(true);
	await b.click("[data-prism-focus]");
	await check(false);
	await b.click("[data-coding-rail-collapse]");
	await b.wait(`!document.querySelector('[data-coding-splitter]')`);
	await b.settled(editor);
	const compact = await b.evaluate<{ width: number[] }>(snapshot);
	await enter();
	await check(true);
	await esc();
	await b.settled(editor);
	assert.deepEqual((await b.evaluate<{ width: number[] }>(snapshot)).width, compact.width);
	await b.click("[data-coding-rail-collapse]");
	await b.wait(shown("[data-coding-splitter]"));
	await check(false);
	// Pi Roam 1.12.0 docs/page.md:445-452. An apply that changes client scripts replaces the whole UI, unlike entering/exiting Focus.
	const reload = async (installed: boolean) => {
		await b.wait(shown("[data-coding-view]"));
		await b.wait(shown("[data-transcript-markdown] li"));
		await b.settled(editor);
		const state = await b.evaluate<{ mode?: string; width: number[]; draft: string; same: boolean[] }>(snapshot);
		assert.equal(state.mode, installed ? "off" : undefined);
		assert.deepEqual(state.same, Array(6).fill(false));
		assert.equal(state.draft, "Et pour les randonnées ?");
		assert.equal(await b.evaluate(`location.href`), base);
		assert.deepEqual(state.width, baseline.width);
		assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism],[data-prism-focus="on"]').length`), 0);
	};
	await enter();
	await check(true);
	if (variant !== "native") return;
	await rm(dest, { recursive: true });
	await page.server.apply(ctx);
	await b.wait(`!document.querySelector('[data-prism-focus]')`);
	await b.settled(editor);
	await reload(false);
	await cp(root, dest, { recursive: true });
	await page.server.apply(ctx);
	await b.wait(shown('[data-prism-focus="off"]'));
	await reload(true);
}
