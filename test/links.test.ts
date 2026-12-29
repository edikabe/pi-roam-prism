import assert from "node:assert/strict";
import { test } from "node:test";
import { createLanguage } from "@earendil-works/pi-roam/v1";
import { browserLink, openBrowser } from "../src/links/external.ts";
import { previewPort, ready } from "../src/links/frame.ts";
import { action, destination, refusesPreview } from "../src/links/policy.ts";
import { preview } from "../src/links/preview.ts";
import { visitRoute, visits } from "../src/links/visits.ts";
import { messages } from "../src/messages.ts";

const origin = "https://pi.example";
const url = new URL("https://example.org/guide?token=private#read");
test("Only external web URLs are eligible; preserve signed paths and fragments", () => {
	assert.equal(destination(url.href, origin)?.href, url.href);
	assert.equal(destination(" HTTP://Localhost:5173/ ", origin)?.href, "http://localhost:5173/");
	for (const input of [
		null,
		"",
		"//example.org",
		"/w/test",
		"#local",
		"?app=pi.coding.app",
		"https://PI.example:443/a",
		"mailto:me@example.com",
		"file:///a",
		"javascript:void(0)",
		"data:text/html,test",
		"https://",
		"https://user:pass@example.org/",
		"https://host name",
	])
		assert.equal(destination(input, origin), undefined, input ?? "null");
});
test("Primary clicks and context menus only, including Mac Control-click and keyboard context menus", () => {
	const click = {
		type: "click",
		button: 0,
		ctrlKey: false,
		metaKey: false,
		altKey: false,
		shiftKey: false,
		defaultPrevented: false,
	};
	const mac = (gesture: typeof click) => action(gesture, true);
	assert.equal(mac(click), "island");
	assert.equal(action(click, false), "island");
	const cmd = { ...click, metaKey: true };
	assert.equal(mac(cmd), "external");
	assert.equal(action(cmd, false), undefined);
	for (const key of ["ctrlKey", "altKey", "shiftKey", "defaultPrevented"]) {
		assert.equal(mac({ ...click, [key]: true }), undefined, key);
		assert.equal(mac({ ...cmd, [key]: true }), undefined, key);
	}
	for (const e of [click, cmd]) {
		for (const button of [1, 2]) assert.equal(mac({ ...e, button }), undefined);
		assert.equal(mac({ ...e, type: "auxclick" }), undefined);
	}
	const menu = { ...click, type: "contextmenu" };
	assert.equal(mac(menu), "menu");
	assert.equal(mac({ ...menu, button: 2, ctrlKey: true }), "menu");
	assert.equal(mac({ ...menu, metaKey: true }), undefined);
	assert.equal(mac({ ...menu, shiftKey: true }), undefined);
	assert.equal(mac({ ...menu, defaultPrevented: true }), undefined);
});
test("Browser handoff activates one link immediately with the full URL and no opener or referrer", () => {
	const expected = { href: url.href, target: "_blank", rel: "noopener noreferrer" };
	assert.deepEqual(browserLink(url), expected);
	let clicks = 0;
	openBrowser(url, () => ({
		href: "",
		target: "",
		rel: "",
		click() {
			clicks++;
			assert.deepEqual({ href: this.href, target: this.target, rel: this.rel }, expected);
		},
	}));
	assert.equal(clicks, 1);
});
test("Repeated visits have distinct opaque routes, scoped to the reader and session; refuse invalid or lost targets", () => {
	const map = new Map<string, string>();
	const store = () => ({
		setItem: (k: string, v: string) => map.set(k, v),
		getItem: (k: string) => map.get(k) ?? null,
	});
	let n = 0;
	const tabs = visits("a", "chat", store, () => new Uint8Array(16).fill(++n));
	const first = tabs.add(url),
		second = tabs.add(url);
	assert.equal(first, "01".repeat(16));
	assert.equal(second, "02".repeat(16));
	assert.deepEqual(visitRoute.format(first), [first]);
	assert.deepEqual(visitRoute.parse([first]), { value: first, inner: [] });
	assert.deepEqual(visitRoute.parse(visitRoute.format(undefined)), { value: undefined, inner: [] });
	for (const parts of [[url.href], [""], [first, second], ["g".repeat(32)]])
		assert.equal(visitRoute.parse(parts), undefined);
	assert.equal(tabs.read(first, origin)?.href, url.href);
	assert.equal(tabs.read(undefined, origin), undefined);
	assert.equal(visits("b", "chat", store).read(first, origin), undefined);
	assert.equal(visits("a", "next", store).read(first, origin), undefined);
	for (const key of map.keys()) map.set(key, "javascript:void(0)");
	assert.equal(tabs.read(second, origin), undefined);
	map.clear();
	assert.equal(tabs.read(first, origin), undefined);
});
test("No usable storage: fall back to the original action, never fabricate a pane", () => {
	const unavailable = () => {
		throw new Error("denied");
	};
	for (const access of [unavailable, () => ({ getItem: unavailable, setItem: unavailable })]) {
		const tabs = visits("a", "chat", access, () => new Uint8Array(16));
		assert.equal(tabs.add(url), undefined);
		assert.equal(tabs.read("0".repeat(32), origin), undefined);
	}
});
test("The sandbox gets exactly its own private reply channel", () => {
	const frame = {},
		port = {};
	const event = { source: frame, data: ready, origin: "null", ports: [port] };
	assert.equal(previewPort(frame, event), port);
	for (const change of [
		{ source: {} },
		{ source: null },
		{ data: "unrelated" },
		{ origin },
		{ ports: [] },
		{ ports: [port, {}] },
	])
		assert.equal(previewPort(frame, { ...event, ...change }), undefined);
	assert.equal(previewPort(null, { ...event, source: null }), undefined);
});
test("The isolated preview has no Pi access and only its generated script can run", () => {
	const page = preview("abc");
	assert.equal(page.headers["X-Frame-Options"], "SAMEORIGIN");
	assert.equal(page.headers["Referrer-Policy"], "no-referrer");
	const policy = page.headers["Content-Security-Policy"];
	for (const rule of [
		"frame-ancestors 'self'",
		"default-src 'none'",
		"script-src 'nonce-abc'",
		"sandbox allow-scripts allow-forms",
		"frame-src https: http:",
	])
		assert.ok(policy.split("; ").includes(rule), rule);
	assert.match(page.body, /<script nonce="abc">/);
	assert.doesNotMatch(
		policy + page.body,
		/allow-same-origin|allow-popups|allow-top-navigation|unsafe-inline|unsafe-eval/,
	);
	const hosted = preview("abc", "https://shell.example");
	assert.equal(hosted.headers["X-Frame-Options"], undefined);
	assert.ok(hosted.headers["Content-Security-Policy"].endsWith("frame-ancestors 'self' https://shell.example"));
});
test("The external action, preview and recovery labels switch languages with the reader", () => {
	let locale = "en";
	const t = messages.reading(() =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {}),
	);
	const labels = () => [t("external"), t("browser"), t("webPreview", "example.org")];
	const english = ["Open in default browser", "Browser", "Web preview: example.org"];
	assert.deepEqual(labels(), english);
	assert.match(t("visitMissing"), /no longer/);
	locale = "fr";
	assert.deepEqual(labels(), ["Ouvrir dans le navigateur par défaut", "Navigateur", "Aperçu web : example.org"]);
	assert.match(t("visitMissing"), /plus disponible/);
	locale = "de";
	assert.deepEqual(labels(), english);
});

test("GitHub pages with a framing denial get an external action, not GitHub Pages or lookalike domains", () => {
	for (const name of ["github.com/edikabe", "www.github.com/edikabe", "GITHUB.COM./org/project?tab=readme#usage"]) {
		assert.ok(refusesPreview(new URL(`https://${name}`)), name);
	}
	for (const name of [
		"edikabe.github.io",
		"docs.github.com",
		"github.com.example.org",
		"notgithub.com",
		"example.org/github.com",
	]) {
		assert.equal(refusesPreview(new URL(`https://${name}`)), false, name);
	}
});
