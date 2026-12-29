import assert from "node:assert/strict";
import { test } from "node:test";
import { createLanguage } from "@earendil-works/pi-roam/v1";
import { messages } from "../src/messages.ts";
import { preferencePath, preferenceView, sections } from "../src/preferences.ts";

test("Themes stays at the original route, with Workspace one level away", () => {
	assert.deepEqual(sections, ["themes", "workspace"]);
	assert.deepEqual(preferencePath("themes"), []);
	assert.deepEqual(preferencePath("workspace"), ["workspace"]);
	for (const id of sections) assert.equal(preferenceView(preferencePath(id), false).active, id);
});

test("Phones go straight to themes, explaining only explicit Workspace requests", () => {
	const path = preferencePath("workspace");
	const mobile = { active: "themes", navigation: false, explainWidth: false };
	assert.deepEqual(preferenceView([], true), mobile);
	assert.deepEqual(preferenceView(["unknown"], true), mobile);
	assert.deepEqual(preferenceView(path, true), { ...mobile, explainWidth: true });
	assert.deepEqual(preferenceView(path, false), { active: "workspace", navigation: true, explainWidth: false });
});

test("Unknown, localized and extra path segments fall back to Themes", () => {
	for (const piece of [
		[""],
		["Workspace"],
		["Espace de travail"],
		["workspace", "unknown"],
		["__proto__"],
		["other", "workspace"],
	]) {
		assert.equal(preferenceView(piece, false).active, "themes");
	}
});

test("Navigation, help, settings and the reset warning use the current language", () => {
	let locale = "en";
	const t = messages.reading(() =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {}),
	);
	const read = () => [
		t("navigation"),
		t("gallery"),
		t("workspace"),
		t("islands"),
		t("layout"),
		t("clear"),
		t("icons"),
		t("islandHelp"),
		t("focusHelp"),
	];
	const english = [
		"Prism preferences",
		"Themes",
		"Workspace",
		"Islands",
		"Focus mode",
		"Sharp background",
		"Tint icons",
		"How to arrange an island",
		"Using Focus and keyboard shortcuts",
	];
	assert.deepEqual(read(), english);
	assert.match(t("resetHint"), /resets intensity and icon tint/);
	locale = "fr-CA";
	assert.deepEqual(read(), [
		"Préférences de Prism",
		"Thèmes",
		"Espace de travail",
		"Îlots",
		"Mode Focus",
		"Fond net",
		"Teinter les icônes",
		"Comment composer un îlot",
		"Utiliser Focus et ses raccourcis",
	]);
	assert.match(t("resetHint"), /réinitialise l’intensité et la teinte/);
	locale = "de";
	assert.deepEqual(read(), english);
});
