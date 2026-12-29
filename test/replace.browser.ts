import assert from "node:assert/strict";
import { cp, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner, TEST_MODEL_PROVIDER } from "@earendil-works/pi-roam/v1/testing";
import { openConversation } from "./conversation.ts";
import { root, shown, workSection } from "./page.ts";

test("Replacing Prism in place keeps the new Layout controls usable", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage(
		{ ownServer: "Replace live Prism web scripts", plugins: [TEST_MODEL_PROVIDER], as: owner, viewport: DESKTOP },
		ctx,
	);
	try {
		const dest = join(page.server.userRoot, "prism");
		await cp(root, dest, { recursive: true });
		await page.server.apply(ctx);
		await openConversation(page, "native");
		const b = page.browser;
		const file = join(dest, "src/messages.ts");
		const source = await readFile(file, "utf8");
		await b.click("[data-account]");
		await b.click('[data-me-section="prism"]');
		await b.click(workSection);
		await b.click("[data-prism-island-enable]");
		await b.wait(shown("[data-prism-clear]"));
		for (const revision of ["A", "B", "C"]) {
			await writeFile(file, source.replace('islands: "Îlots"', `islands: "Îlots ${revision}"`));
			await page.server.apply(ctx);
			await b.wait(shown(`[data-prism-island-panel][aria-label="Îlots ${revision}"]`));
			await b.wait(shown("[data-prism-island-enable]"));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		}
		await b.click("[data-me-close]");
		await b.wait(shown('[data-prism-focus="off"]'));
		assert.equal(
			await b.evaluate(`document.querySelector('[data-message]').textContent`),
			"Et pour les randonnées ?",
		);
	} finally {
		await page.close(ctx);
	}
});
