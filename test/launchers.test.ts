import assert from "node:assert/strict";
import { test } from "node:test";
import { createLaunchers } from "../src/links/launchers.ts";
import { currentLink } from "../src/links/policy.ts";

test("A native launcher belongs to one link and one module generation, even for the same URL", () => {
	const { register, resolve } = createLaunchers();
	const first = { href: "http://127.0.0.1:5173" } as HTMLAnchorElement;
	const second = { ...first };
	const old = register(first, () => assert.fail("retired launcher"));
	let opens = 0;
	const dispose = register(first, () => opens++);
	old();
	assert.equal(resolve(second), undefined);
	assert.equal(createLaunchers().resolve(first), undefined);
	resolve(first)?.();
	assert.equal(opens, 1);
	dispose();
	dispose();
	assert.equal(resolve(first), undefined);
});

test("A project menu cannot reopen a retired address", () => {
	const url = new URL("http://127.0.0.1:5173");
	assert.ok(currentLink({ href: url.href, isConnected: true }, url));
	assert.equal(currentLink({ href: url.href, isConnected: false }, url), false);
	assert.equal(currentLink({ href: "http://127.0.0.1:5174/", isConnected: true }, url), false);
});
