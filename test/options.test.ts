import assert from "node:assert/strict";
import { test } from "node:test";
import { defaults as focus } from "../src/focus/settings.ts";
import { defaults as islands } from "../src/islands/settings.ts";
import { optionStore } from "../src/options.ts";
import { memorySlot } from "./memory-slot.ts";

test("Reload preserves each independent combination of Focus and Islands switches", () => {
	for (let mask = 0; mask < 16; mask++) {
		const a = memorySlot(focus),
			b = memorySlot(islands);
		const settings = optionStore(a),
			layout = optionStore(b);
		settings.set("keepRail", !!(mask & 1));
		settings.set("minimal", !!(mask & 2));
		layout.set("clear", !!(mask & 4));
		layout.set("enabled", !!(mask & 8));
		assert.deepEqual(optionStore(memorySlot(a.saved())).snapshot(), {
			keepRail: !!(mask & 1),
			minimal: !!(mask & 2),
		});
		assert.deepEqual(optionStore(memorySlot(b.saved())).snapshot(), { clear: !!(mask & 4), enabled: !!(mask & 8) });
	}
});
test("Unavailable storage leaves the switches usable without overwriting saved options", () => {
	const slot = memorySlot(islands, false);
	const layout = optionStore(slot);
	layout.set("enabled", true);
	assert.equal(layout.snapshot().enabled, true);
	assert.equal(slot.saved(), islands);
});
