import assert from "node:assert/strict";
import { test } from "node:test";
import { createLanguage } from "@earendil-works/pi-roam/v1";
import { messages } from "../src/messages.ts";
import { artwork } from "../src/workshop/artwork.ts";
import { createImporter, release } from "../src/workshop/importer.ts";

const palette = {
	colors: ["#100020", "#605080", "#c05430", "#ff9055", "#ffffe1"],
	accent: 2,
	intensity: "balanced",
} as const;
const file = new File(["synthetic"], "not-for-logs.png");
function surface(): HTMLCanvasElement {
	// Deliberately model only the backing store. No real DOM or graphics device.
	return Object.assign(Object.create(null), { width: 128, height: 72 });
}
const frame = {
	photo: "data:image/jpeg;base64,AAAA",
	print: "data:image/png;base64,BBBB",
	colors: [...palette.colors],
	accent: 2,
};

test("The importer transfers the centered frame and keeps no image on failure", async () => {
	const canvas = surface();
	const reader = createImporter(
		async () => canvas,
		(source, offset) => {
			assert.equal(source, canvas);
			assert.equal(offset, 50);
			return frame;
		},
	);
	assert.deepEqual(await reader.load(file), { canvas, frame });
	assert.equal(canvas.width, 128);
	release(canvas);
	assert.equal(canvas.width + canvas.height, 0);
	for (const [failure, label] of [
		["size", "photoLarge"],
		[file.name, "photoInvalid"],
		["invalid", "photoInvalid"],
	]) {
		const bad = createImporter(async () => {
			throw new Error(failure);
		});
		assert.equal(await bad.load(file), label);
	}
	const broken = surface();
	const invalid = createImporter(
		async () => broken,
		() => {
			throw new Error(file.name);
		},
	);
	assert.equal(await invalid.load(file), "photoInvalid");
	assert.equal(broken.width + broken.height, 0);
});
test("Late, failed and superseded decodes cannot repopulate the workshop", async () => {
	const first = surface(),
		second = surface();
	let calls = 0;
	const importer = createImporter(
		async () => (++calls === 1 ? first : second),
		() => frame,
	);
	const late = importer.load(file);
	const current = importer.load(file);
	assert.equal(await late, undefined);
	assert.equal(first.width, 0);
	assert.deepEqual(await current, { canvas: second, frame });
	const cancelled = importer.load(file);
	importer.cancel();
	assert.equal(await cancelled, undefined);
	assert.equal(second.width, 0);
	const bad = createImporter(async () => {
		throw new Error("size");
	});
	const discarded = bad.load(file);
	bad.cancel();
	assert.equal(await discarded, undefined);
});
test("A creation only paints a local generated SVG or one re-encoded raster", () => {
	const original = artwork(palette);
	assert.match(original["--prism-image"], /^url\("data:image\/svg\+xml,/);
	assert.equal(original["--prism-swatch"], palette.colors[2]);
	for (const image of [frame.photo, frame.print])
		assert.equal(artwork({ ...palette, image })["--prism-image"], `url("${image}")`);
	for (const image of [
		"",
		"url(foo)",
		"data:image/svg+xml,<svg/>",
		"blob:anything",
		"https://example.invalid/",
		`${frame.photo}")`,
	])
		assert.throws(() => artwork({ ...palette, image }));
});
test("Workshop names, accessible actions and errors follow the reader, with English fallback", () => {
	let locale = "en";
	const t = messages.reading(() =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {}),
	);
	const labels = () => [t("workshop"), t("creations"), t("photo"), t("print"), t("geometry"), t("saveApply")];
	const en = ["Photo workshop", "My creations", "Photo", "Print", "Geometry", "Save and apply"];
	assert.deepEqual(labels(), en);
	assert.match(t("editCreation", "Monts"), /Monts/);
	assert.match(t("photoLarge"), /large/);
	locale = "fr";
	assert.deepEqual(labels(), [
		"Atelier photo",
		"Mes créations",
		"Photo",
		"Estampe",
		"Géométrie",
		"Enregistrer et appliquer",
	]);
	assert.match(t("chooseAccent", "#101234"), /#101234/);
	assert.match(t("confirmDelete", "Rivage"), /Supprimer « Rivage »/);
	assert.match(t("photoInvalid"), /illisible/);
	locale = "es";
	assert.deepEqual(labels(), en);
});
