import assert from "node:assert/strict";
import type { OpenedPage } from "@earendil-works/pi-roam/v1/testing";

// A real primary click with Meta, even in a Linux CI browser. Check that
// Prism consumed it instead of relying on the browser's modified-click rule.
export async function commandClick(page: OpenedPage, link: string) {
	const b = page.browser;
	await b.evaluate(`Object.defineProperty(navigator,'platform',{value:'MacIntel',configurable:true});
		document.addEventListener('click',e=>{window.commandHandled=e.metaKey && e.defaultPrevented},{once:true});true`);
	try {
		await b.settled(link);
		const box = await b.box(link);
		for (const type of ["mousePressed", "mouseReleased"])
			await b.call("Input.dispatchMouseEvent", {
				type,
				x: box.x + box.width / 2,
				y: box.y + box.height / 2,
				button: "left",
				buttons: type === "mousePressed" ? 1 : 0,
				clickCount: 1,
				modifiers: 4,
			});
		assert.equal(await b.evaluate("window.commandHandled"), true);
	} finally {
		await b.evaluate(`delete navigator.platform`);
	}
}
