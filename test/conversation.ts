import assert from "node:assert/strict";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { ids, type OpenedPage, testModelProvider } from "@earendil-works/pi-roam/v1/testing";
import { chooseTheme, pref, shown, toggle, workSection } from "./page.ts";
export async function openConversation(page: OpenedPage, variant: string, link?: string) {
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
							"**Cap sur les îles Lofoten.** Je te propose trois étapes :\n\n1. Reine pour les cabanes de pêcheurs.\n2. Haukland pour la plage au coucher du soleil.\n3. Unstad pour observer les aurores boréales." +
								(link ? `\n\n[**Carte**](${link})` : ""),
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
	// Open the target section directly: the initial locale update can move
	// the preferences list between pointer down and up.
	const section = grouped ? "tuning/sidebar" : "prism";
	await page.open(`/at/w/${session}?app=pi.coding.app&modal=pi.chrome.me/${section}`);
	if (grouped) {
		await b.wait(shown('[data-tuning-status="off"]'));
		await b.settled('[data-tuning-mode="grouped"]');
		await b.click('[data-tuning-mode="grouped"]');
		await b.click("[data-tuning-apply-layout]");
		await b.wait(shown("[data-tuning-grouped]"));
		await b.click('[data-me-section="prism"]');
	}
	await b.wait(shown(toggle));
	await b.settled(toggle);
	await b.click(toggle);
	await chooseTheme(page, "tokyo");
	await b.click("[data-prism-icons]");
	if (next) {
		await b.click(workSection);
		await b.click("[data-prism-keep-rail]");
	}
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
