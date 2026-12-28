import assert from "node:assert/strict";
import { test } from "node:test";
import { ChordError } from "@earendil-works/pi-roam/v1";
import { publishLayout } from "../src/focus/publish.ts";

test("The current Gate publishes both installation and withdrawal exactly once", () => {
	const writes: string[][] = [];
	const out = {
		set(entries: string[]) {
			writes.push(entries);
		},
	};
	publishLayout(out, ["layout"]);
	publishLayout(out, []);
	assert.deepEqual(writes, [["layout"], []]);
});
test("An ended Gate cannot publish into the new facet or retry", () => {
	let attempts = 0;
	const out = {
		set() {
			attempts++;
			throw new ChordError({ code: "released", reason: "ended", message: "old facet" });
		},
	};
	publishLayout(out, ["layout"]);
	publishLayout(out, []);
	assert.equal(attempts, 2);
});
test("Other failures still reach Pi even if the message looks like a lifecycle error", () => {
	for (const failure of [
		new Error("edikabe.prism.layout: ended"),
		new ChordError({ code: "released", reason: "closed", message: "closed" }),
		new ChordError({ code: "invalid", reason: "args", message: "bad layout" }),
	]) {
		assert.throws(
			() =>
				publishLayout(
					{
						set() {
							throw failure;
						},
					},
					[],
				),
			(err) => err === failure,
		);
	}
});
