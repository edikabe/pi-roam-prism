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
	assert.equal(t("newThing"), "New…");
	assert.match(t("composeUnopened"), /unopened/);
	current = language("fr-CA");
	assert.equal(t("newThing"), "Nouveau…");
	assert.match(t("composeUnopened"), /non ouverts/);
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

test("Focus actions, picker and command names follow the active reader", () => {
	const language = (locale: string) =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {});
	let current = language("en");
	const t = messages.reading(() => current);
	const labels = () => [t("focus"), t("level"), t("paneOnly"), t("wholeIsland"), t("exit")];
	const english = ["Focus pane", "Choose focus level", "This pane only", "Whole island", "Exit focus"];
	assert.deepEqual(labels(), english);
	assert.notEqual(t("toggleFocus"), t("toggleIsland"));
	current = language("fr");
	assert.deepEqual(labels(), [
		"Agrandir le panneau",
		"Choisir le niveau de Focus",
		"Ce panneau seul",
		"Tout l’îlot",
		"Quitter le focus",
	]);
	assert.notEqual(t("toggleFocus"), t("toggleIsland"));
	current = language("de");
	assert.deepEqual(labels(), english);
});

test("Split directions, grouping and a single detach action follow the reader", () => {
	let locale = "en";
	const t = messages.reading(() =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {}),
	);
	const labels = () => [
		t("right"),
		t("bottom"),
		t("detachPane"),
		t("joinLeft"),
		t("joinRight"),
		t("joinTop"),
		t("joinBottom"),
	];
	const english = [
		"Split right",
		"Split below",
		"Detach this pane",
		"Group with the left pane",
		"Group with the right pane",
		"Group with the pane above",
		"Group with the pane below",
	];
	assert.deepEqual(labels(), english);
	assert.match(t("dockHint"), /single-pane island/);
	locale = "fr";
	assert.deepEqual(labels(), [
		"Split · à droite",
		"Split · dessous",
		"Détacher ce panneau",
		"Associer au panneau de gauche",
		"Associer au panneau de droite",
		"Associer au panneau du dessus",
		"Associer au panneau du dessous",
	]);
	assert.match(t("dockHint"), /îlot à un seul panneau/);
	locale = "de";
	assert.deepEqual(labels(), english);
});

test("Collections, zodiac signs, food and accessible actions translate live without changing IDs", () => {
	let locale = "en";
	const t = messages.reading(() =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {}),
	);
	const labels = () => [
		t("geometry"),
		t("astrology"),
		t("cooking"),
		t("landscapes"),
		t("themeCount", "32"),
		t("leo"),
		t("libra"),
		t("cancer"),
		t("aquarius"),
		t("cherries"),
		t("croissant"),
		t("ramen"),
		t("pistachio"),
		t("addFavorite", t("gemini")),
		t("removeFavorite", t("egg")),
		t("replaceTheme", t("fold")),
	];
	const en = [
		"Geometry",
		"Astrology",
		"Cooking",
		"Landscapes",
		"32 themes",
		"Leo",
		"Libra",
		"Cancer",
		"Aquarius",
		"Cherries",
		"Croissant",
		"Ramen",
		"Pistachio ice cream",
		"Add Gemini to favorites",
		"Remove Fried egg from favorites",
		"Switch to Fold",
	];
	assert.deepEqual(labels(), en);
	locale = "fr-CA";
	assert.deepEqual(labels(), [
		"Géométrie",
		"Astrologie",
		"Cuisine",
		"Paysages",
		"32 thèmes",
		"Lion",
		"Balance",
		"Cancer",
		"Verseau",
		"Cerises",
		"Croissant",
		"Ramen",
		"Glace pistache",
		"Ajouter Gémeaux aux favoris",
		"Retirer Œuf au plat des favoris",
		"Passer à Pli",
	]);
	locale = "de";
	assert.deepEqual(labels(), en);
});
