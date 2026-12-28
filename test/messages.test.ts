import assert from "node:assert/strict";
import { test } from "node:test";
import { createLanguage } from "@earendil-works/pi-roam/v1";
import { messages } from "../src/messages.ts";
import { themes } from "../src/theme.ts";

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
	assert.equal(t("enable", t("aurora")), "Enable Aurora");
	current = language("fr-CA");
	assert.equal(t("enable", t("aurora")), "Activer Aurora");
	current = language("de");
	assert.equal(t("enable", t("aurora")), "Enable Aurora");
});

test("gallery names and activation labels resolve in both languages and fallback", () => {
	const language = (locale: string) =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {});
	for (const [locale, heading, prefix] of [
		["en", "Themes", "Enable"],
		["fr", "Thèmes", "Activer"],
		["de", "Themes", "Enable"],
	]) {
		const t = messages.reading(() => language(locale));
		assert.equal(t("gallery"), heading);
		assert.equal(new Set(themes.map((id) => t(id))).size, themes.length);
		for (const id of themes) assert.equal(t("enable", t(id)), `${prefix} ${t(id)}`);
	}
});
