import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, openPage, owner, TEST_MODEL_PROVIDER } from "@earendil-works/pi-roam/v1/testing";
import { openConversation } from "./conversation.ts";
import { apply, collection, pref, root, shot, shown, stage, themeSection, toggle, workSection } from "./page.ts";

const tuning = process.env.PRISM_TUNING;
const enable = "[data-prism-island-enable]",
	clear = "[data-prism-clear]";
// Host probes are deliberately confined to tests. Compare horizontal insets relative to the
// sidebar, not the page: the entire sidebar is allowed to move, its children are not restyled.
const shape = `(()=>{
 const q=s=>document.querySelector(s),rail=q('aside');
 const rect=e=>{const {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height]};
 const [x]=rect(rail),group=q('[data-message]').closest('section[data-pane-group]');
 const aside=q('[data-coding-view]')?.closest('section[data-pane-group]');
 const rows=[...rail.querySelectorAll('button,a,[data-tuning-group],[data-coding-row]')].map(e=>{
 const [l,,w,h]=rect(e);return [e.textContent,e.getAttribute('aria-expanded'),l-x,w,h]});
 return {rail:rect(rail),rows,mode:!q('[data-prism-islands]')?null:q('[data-prism-seam]')?'split':'archipelago',
 chat:rect(group),side:aside?rect(aside):null,filter:getComputedStyle(group,'::before').backdropFilter,
 other:aside?getComputedStyle(aside,'::before').backdropFilter:null,
 draft:q('[data-message]').textContent,same:window.probes.every(e=>e.isConnected),url:location.href}
})()`;
type Snapshot = {
	rail: number[];
	rows: unknown[];
	chat: number[];
	side: number[] | null;
	mode: string | null;
	filter: string;
	other: string | null;
	draft: string;
	same: boolean;
	url: string;
};
for (const grouped of [false, true])
	test(
		`Islands · ${grouped ? "grouped" : "native"}`,
		{ skip: BROWSER_SKIP || (grouped && !tuning && "Set PRISM_TUNING to a trusted checkout") },
		async () => {
			const page = await openPage(
				{
					plugins: [
						root,
						TEST_MODEL_PROVIDER,
						join(import.meta.dirname, "fixtures/nested"),
						...(grouped && tuning ? [await stage(tuning)] : []),
					],
					as: owner,
					viewport: { width: grouped ? 1380 : 920, height: 832, phone: false },
				},
				ctx,
			);
			const b = page.browser;
			try {
				await openConversation(page, grouped ? "grouped" : "native");
				const configure = async (...selectors: string[]) => {
					await b.click("[data-account]");
					await b.click('[data-me-section="prism"]');
					if (selectors[0] === enable || selectors[0] === clear) await b.click(workSection);
					for (const selector of selectors) await b.click(selector);
					await b.click("[data-me-close]");
					await b.wait(`!document.querySelector('[data-prism-panel]')`);
					await b.settled("[data-message]");
				};
				const checkAlignment = async (paired: boolean) => {
					const bands = await b.evaluate<
						{ right: number; gap: number; duplicate: boolean; attached: number | null }[]
					>(`[...document.querySelectorAll('[data-pane-tabs]')].filter(band=>band.querySelector('[data-prism-focus]')).map(band=>{
                        const rect=s=>band.querySelector(s)?.getBoundingClientRect();
                        const focus=rect('[data-prism-focus]'), arrow=rect('[data-prism-focus-level]'), menu=rect('[data-pane-group-menu]');
                        const compose=rect('[data-prism-compose]'),add=rect('[data-coding-add]');
                        return {right:(menu?.left??band.getBoundingClientRect().right)-(arrow??focus).right,gap:focus.left-compose.right,duplicate:!!add?.width,attached:arrow?arrow.left-focus.right:null};
                    })`);
					assert.ok(bands.length);
					for (const band of bands) {
						assert.ok(band.right >= 0 && band.right <= 12, JSON.stringify(band));
						assert.ok(band.gap >= 0 && !band.duplicate, JSON.stringify(band));
						assert.equal(band.attached, paired ? 0 : null);
					}
				};
				const read = async () => {
					await b.settled("[data-message]");
					return b.evaluate<Snapshot>(shape);
				};
				await b.evaluate(
					`(window.probes=['[data-transcript]','[data-message]','[data-coding-sidebar]','[data-pane-layout]','[data-coding-add]'].map(q=>document.querySelector(q)),true)`,
				);
				const single = await read();
				assert.equal(single.mode, null);
				await configure(enable);
				const first = await read();
				assert.equal(first.mode, "archipelago");
				assert.equal(first.filter, "blur(20px)");
				assert.ok(first.rail[0] > 0);
				assert.ok(first.same);
				await checkAlignment(false);
				await shot(page, `single-${grouped}`);
				await b.click('[data-prism-sidebar-focus="off"]');
				await b.wait(shown('[data-prism-sidebar-focus="on"]'));
				assert.ok(await b.evaluate(`document.querySelector('aside').getBoundingClientRect().width>innerWidth*0.9`));
				await b.settled('[data-prism-sidebar-focus="on"]');
				await b.click('[data-prism-sidebar-focus="on"]');
				const restored = await read();
				assert.deepEqual(restored.rail, first.rail);
				assert.equal(restored.draft, first.draft);
				assert.ok(restored.same);
				await b.click("[data-account]");
				await b.click('[data-me-section="prism"]');
				await b.click(workSection);
				await b.wait(shown(clear));
				assert.equal(
					await b.evaluate(`document.querySelector('[data-prism-clear]').getAttribute('aria-checked')`),
					"false",
				);
				await pref(page, "language", "en");
				await b.wait(shown('[data-prism-island-panel][aria-label="Islands"]'));
				await b.wait(
					`document.querySelector('[data-prism-island-panel]').textContent.includes('Sharp background')`,
				);
				await pref(page, "language", "fr");
				await b.wait(shown('[data-prism-island-panel][aria-label="Îlots"]'));
				await b.evaluate(
					`(document.querySelector('[data-prism-island-panel]').scrollIntoView({block:'end',behavior:'instant'}),true)`,
				);
				assert.equal(await b.evaluate(`document.querySelectorAll('[data-prism-mode]').length`), 0);
				await shot(page, `islands-settings-${grouped}`);
				await b.click("[data-me-close]");
				await b.wait(`!document.querySelector('[data-prism-panel]')`);
				await b.click("[data-prism-compose]");
				await b.click('[data-prism-add="edikabe.nested.witness"]');
				await b.wait(shown("[data-inner]"));
				assert.equal((await read()).mode, "archipelago");
				// Pi replaces the single group bar when it splits the tree. Track the new buttons
				// from that point, in addition to the original input, transcript, sidebar and grid.
				await b.click("[data-message]");
				await b.evaluate(
					`(window.probes.splice(4,1,document.querySelector("[data-coding-add]"),document.querySelector("[data-inner]")),true)`,
				);
				await configure(enable);
				const before = await read();
				assert.ok(before.same);
				assert.equal(before.mode, null);
				assert.ok(await b.evaluate(shown("[data-coding-add]")));
				const check = async (mode: string, sharp: boolean) => {
					const s = await read();
					assert.equal(s.mode, mode);
					assert.ok(s.same);
					assert.equal(s.url, before.url);
					assert.equal(s.draft, before.draft);
					assert.deepEqual(s.rows, before.rows);
					assert.equal(s.rail[2], before.rail[2]);
					assert.ok(s.rail[0] > 0);
					assert.ok(Math.abs(s.rail[1] - s.chat[1]) < 1);
					assert.equal(s.filter, sharp ? "none" : "blur(20px)");
					assert.equal(s.other, "blur(20px)");
					assert.ok(s.side);
					assert.equal(s.chat[1], s.side[1]);
					const gap = s.side[0] - s.chat[0] - s.chat[2];
					assert.ok(mode === "split" ? gap <= 2 : gap >= 8);
					assert.equal(
						await b.evaluate(
							`getComputedStyle(document.querySelector('[data-inner]').closest('section'),'::before').content`,
						),
						"none",
					);
				};
				await configure(enable);
				await check("archipelago", false);
				await configure(clear);
				await check("archipelago", true);
				await shot(page, `archipelago-${grouped}`);
				await configure(clear);
				await check("archipelago", false);
				await b.click("[data-prism-compose]");
				await b.click('[data-prism-join="right"]');
				await b.wait(shown("[data-prism-compose]"));
				await check("split", false);
				await checkAlignment(true);
				await shot(page, `split-${grouped}`);
				await configure(clear);
				await check("split", true);
				await b.click("[data-prism-focus]");
				await b.wait(shown('[data-prism-focus="on"]'));
				assert.equal((await read()).mode, null);
				assert.ok(await b.evaluate(shown("[data-coding-add]")));
				await b.click("[data-coding-add]");
				await b.wait(shown("[data-coding-add-new]"));
				await b.escape();
				await b.wait(`!document.querySelector('[data-coding-add-menu]')`);
				await b.click("[data-prism-focus]");
				await b.wait(shown('[data-prism-focus="off"]'));
				await check("split", true);
				await configure(toggle);
				await check("split", true);
				assert.equal(await b.evaluate(`!!document.querySelector('[data-prism]')`), false);
				await configure(toggle, collection("landscapes"), '[data-prism-theme="kyoto"]', apply);
				await pref(page, "theme", "light");
				await b.wait(`document.documentElement.dataset.colorScheme==='light'`);
				await check("split", true);
				await shot(page, `kyoto-${grouped}`);
				await b.click("[data-prism-compose]");
				await b.click("[data-prism-unpair]");
				await check("archipelago", true);
				for (const [name, value] of [
					["forced-colors", "active"],
					["prefers-contrast", "more"],
				]) {
					await b.call("Emulation.setEmulatedMedia", { features: [{ name, value }] });
					await b.wait(`matchMedia('(${name}: ${value})').matches`);
					await b.wait(`!document.querySelector('[data-prism-islands]')`);
					assert.equal((await read()).rail[0], 0);
				}
				// Reduction of transparency must not hide the switch or disable a usable layout.
				await b.call("Emulation.setEmulatedMedia", {
					features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
				});
				await b.wait(`matchMedia('(prefers-reduced-transparency: reduce)').matches`);
				// matchMedia can change before React has committed the new surface.
				await b.wait(`!!document.querySelector('[data-prism-islands][data-opaque]')`);
				const opaque = await read();
				assert.equal(opaque.mode, "archipelago");
				assert.equal(opaque.other, "none");
				assert.equal(opaque.filter, "none");
				assert.ok(opaque.same);
				assert.ok(opaque.rail[0] > 0);
				assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('aside')).backdropFilter`), "none");
				assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('aside')).backgroundImage`), "none");
				await configure(enable);
				assert.equal((await read()).mode, null);
				await configure(enable);
				await b.call("Emulation.setEmulatedMedia", { features: [] });
				await b.wait(`!!document.querySelector('[data-prism-islands]:not([data-opaque])')`);
				await check("archipelago", true);
				await b.evaluate(
					`(()=>{const a=document.createElement('aside');a.id='extra';a.hidden=true;document.querySelector('aside').after(a);return true})()`,
				);
				assert.equal((await read()).rail[0], 0);
				await b.evaluate(`(document.querySelector('#extra').remove(),true)`);
				await check("archipelago", true);
				await b.call("Emulation.setDeviceMetricsOverride", {
					width: grouped ? 1380 : 920,
					height: 520,
					deviceScaleFactor: 1,
					mobile: false,
				});
				await b.wait(`!document.querySelector('[data-prism-islands]')`);
				assert.equal((await read()).rail[0], 0);
				await b.call("Emulation.setDeviceMetricsOverride", {
					width: grouped ? 1380 : 920,
					height: 832,
					deviceScaleFactor: 1,
					mobile: false,
				});
				await b.wait(`!!document.querySelector('[data-prism-islands]')`);
				await check("archipelago", true);
				await b.click("[data-coding-rail-collapse]");
				await b.wait(`!document.querySelector('[data-coding-splitter]')`);
				const compact = await read();
				assert.ok(compact.rail[2] < before.rail[2]);
				assert.ok(compact.rail[0] > 0);
				await configure(enable);
				const nativeCompact = await read();
				assert.equal(nativeCompact.rail[0], 0);
				assert.equal(nativeCompact.rail[2], compact.rail[2]);
				await b.click("[data-coding-rail-collapse]");
				await b.wait(shown("[data-coding-splitter]"));
				await pref(page, "theme", "dark");
				await configure(collection("landscapes"), '[data-prism-theme="tokyo"]', apply);
				assert.deepEqual(await read(), before);
				// An explicit change during Islands belongs to Pi. It must survive the removal of Prism spacing.
				await configure(enable);
				const resize = async (selector: string) => {
					await b.evaluate(`(document.querySelector('${selector}').focus(),true)`);
					for (const type of ["keyDown", "keyUp"])
						await b.call("Input.dispatchKeyEvent", {
							type,
							key: "ArrowRight",
							code: "ArrowRight",
							windowsVirtualKeyCode: 39,
						});
				};
				await resize("[data-coding-splitter]");
				await b.wait(`document.querySelector('aside').getBoundingClientRect().width>${before.rail[2]}`);
				const resized = await read();
				await resize("[data-pane-divider]");
				await b.wait(`(${shape}).chat[2]>${resized.chat[2]}`);
				await configure(enable);
				const after = await read();
				assert.equal(after.rail[2], resized.rail[2]);
				assert.equal(after.rail[0], 0);
				assert.ok(after.same);
				assert.ok(after.side && before.side && after.side[2] < before.side[2]);
				assert.equal(after.draft, before.draft);
				assert.equal(
					await b.evaluate(`getComputedStyle(document.querySelector('aside')).getPropertyValue('--isle-gap')`),
					"",
				);
				assert.deepEqual(b.errors, []);
				assert.deepEqual(page.server.errors, []);
			} finally {
				await page.close(ctx);
			}
		},
	);

test("Reload restores Islands and Focus options independently of the theme", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage(
		{ plugins: [root, TEST_MODEL_PROVIDER], as: owner, viewport: { width: 1280, height: 832, phone: false } },
		ctx,
	);
	const b = page.browser;
	try {
		await openConversation(page, "native");
		await b.click("[data-account]");
		await b.click('[data-me-section="prism"]');
		const rail = "[data-prism-keep-rail]",
			minimal = "[data-prism-minimal]";
		const checked = async () =>
			b.evaluate(
				`Array.from(document.querySelectorAll('${enable},${clear},${rail},${minimal}'),e=>e.getAttribute('aria-checked'))`,
			);
		for (const q of [toggle, workSection, enable, clear, rail, minimal, themeSection, toggle, workSection])
			await b.click(q);
		await b.reload();
		await b.wait(shown(enable));
		assert.deepEqual(await checked(), ["true", "true", "true", "true"]);
		await b.click("[data-me-close]");
		await b.wait(
			`!!document.querySelector('[data-prism-islands]') && !!document.querySelector('[data-conversation][data-clear]')`,
		);
		await b.click("[data-account]");
		await b.click('[data-me-section="prism"]');
		for (const q of [workSection, enable, rail, minimal]) await b.click(q);
		await b.reload();
		await b.wait(shown(enable));
		assert.deepEqual(await checked(), ["false", "false", "false"]);
		await b.click(enable);
		await b.wait(shown(`${clear}[aria-checked="true"]`));
		assert.deepEqual(b.errors, []);
	} finally {
		await page.close(ctx);
	}
});
