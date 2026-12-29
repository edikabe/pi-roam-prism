import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, openPage, owner, TEST_MODEL_PROVIDER } from "@earendil-works/pi-roam/v1/testing";
import { openConversation } from "./conversation.ts";
import { root, shot, shown, stage, toggle, workSection } from "./page.ts";

test(
	"Universal Focus · plain Coding, Terminal, hidden live pane and optional Pulse",
	{ skip: BROWSER_SKIP },
	async () => {
		const pulse = process.env.PRISM_PULSE;
		const page = await openPage(
			{
				plugins: [
					root,
					TEST_MODEL_PROVIDER,
					join(import.meta.dirname, "fixtures/nested"),
					...(pulse ? [await stage(pulse)] : []),
				],
				as: owner,
				viewport: { width: 1440, height: 840, phone: false },
			},
			ctx,
		);
		const b = page.browser;
		try {
			await openConversation(page, "native");
			const configure = async (control: string) => {
				await b.click("[data-account]");
				await b.click('[data-me-section="prism"]');
				if (control !== toggle) await b.click(workSection);
				await b.wait(shown(control));
				await b.click(control);
				await b.click("[data-me-close]");
				await b.settled("[data-message]");
			};
			await configure(toggle);
			assert.equal(
				await b.evaluate(`!!document.querySelector('[data-prism],[data-prism-islands],[data-prism-focus-level]')`),
				false,
			);
			assert.equal(
				await b.evaluate(`!!document.querySelector('[data-prism-focus]:not([data-pane-tabs] *)')`),
				false,
			);
			if (pulse) await b.wait(shown("[data-pulse-panel]"));
			await b.click("[data-coding-add]");
			await b.click('[data-coding-add-item="pi.terminals.pane"]');
			await b.wait(shown("[data-terminals-pane]"));
			await b.wait(shown("[data-terminals-new]:not(:disabled)"));
			await b.click("[data-terminals-new]");
			await b.wait(shown("[data-terminal-screen]"));
			await b.wait(
				`location.href.includes("/pi.terminals.pane/" + document.querySelector("[data-terminal]").dataset.terminal)`,
			);
			await b.settled("[data-terminal-screen]");
			await b.evaluate(
				`(window.screenNode=document.querySelector('[data-terminal-screen]'),window.terminal=document.querySelector('[data-terminal]'),true)`,
			);
			const band = (s: string) => `section[data-pane-group]:has(${s}) > [data-pane-tabs]`;
			const focus = (s: string) => `${band(s)} [data-prism-focus]`;
			const terminal = "[data-terminals-pane]",
				chat = "[data-message]";
			await b.click(chat);
			const url = await b.evaluate("location.href");
			await b.click(focus(terminal));
			await b.wait(shown(`${focus(terminal)}[data-prism-focus="on"]`));
			assert.equal(await b.evaluate(shown(chat)), false);
			assert.equal(await b.evaluate("location.href"), url);
			await shot(page, "terminal");
			await b.click(focus(terminal));
			await b.wait(shown(chat));
			assert.equal(await b.evaluate(`document.activeElement===document.querySelector('${chat}')`), true);
			await b.click(focus(chat));
			await b.wait(shown(`${focus(chat)}[data-prism-focus="on"]`));
			assert.equal(await b.evaluate(shown(terminal)), false);
			await b.click(focus(chat));
			await b.wait(shown(terminal));
			await configure("[data-prism-island-enable]");
			await b.click(`${band(chat)} [data-prism-compose]`);
			await b.click('[data-prism-join="bottom"]');
			await b.wait(shown("[data-prism-focus-level]"));
			await b.click(`${band(terminal)} [data-prism-compose]`);
			await b.click('[data-prism-add="edikabe.nested.pic"]');
			await b.wait(shown('[data-witness="pic"]'));
			await b.wait(`document.querySelector('iframe[data-live]')?.contentDocument?.querySelector('input')`);
			await b.evaluate(`(window.doc=document.querySelector('iframe[data-live]').contentDocument,true)`);
			await configure("[data-prism-minimal]");
			await b.click(`${band(terminal)} [data-prism-focus-level]`);
			await b.click('[data-prism-choice="island"]');
			await b.wait(shown('[data-prism-focus-level="island"]'));
			assert.equal(await b.evaluate(shown("[data-witness]")), false);
			assert.equal(await b.evaluate(`document.querySelector('[data-witness]').dataset.visible`), "false");
			assert.equal(await b.evaluate(shown("[data-coding-add]")), false);
			assert.equal(await b.evaluate(shown("[data-pulse-panel]")), false);
			await b.click(`${band(terminal)} [data-prism-restore]`);
			await b.wait(shown('[data-witness][data-visible="true"]'));
			if (pulse) await b.wait(shown("[data-pulse-panel]"));
			assert.ok(
				await b.evaluate(
					`window.doc===document.querySelector('iframe[data-live]').contentDocument && window.screenNode.isConnected && window.terminal===document.querySelector('[data-terminal]')`,
				),
			);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
