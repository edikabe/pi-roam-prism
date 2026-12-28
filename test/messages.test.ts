import assert from "node:assert/strict";
import { test } from "node:test";
import { createLanguage } from "@earendil-works/pi-roam/v1";
import { messages } from "../src/messages.ts";

test("English first; every Prism string has a nonempty French equivalent with the same signature", () => {
	const catalogs = messages.translations;
	assert.deepEqual(
		catalogs.map((c) => c.locale),
		["en", "fr"],
	);
	const [en, fr] = catalogs.map((c) => c.messages);
	assert.deepEqual(Object.keys(en).sort(), Object.keys(fr).sort());
	for (const [name, value] of Object.entries(en)) {
		const other = fr[name];
		assert.equal(typeof other, typeof value, name);
		if (typeof value === "function" && typeof other === "function") assert.equal(other.length, value.length, name);
		else assert.ok(typeof other === "string" && other.trim() && typeof value === "string" && value.trim(), name);
	}
});
test("a live reader switches locales and falls back to English", () => {
	const language = (locale: string) =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {});
	let current = language("en");
	const t = messages.reading(() => current);
	assert.equal(t("enable"), "Enable Aurora");
	current = language("fr-CA");
	assert.equal(t("enable"), "Activer Aurora");
	current = language("de");
	assert.equal(t("enable"), "Enable Aurora");
});
