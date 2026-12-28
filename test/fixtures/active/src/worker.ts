import { defineFacet } from "@earendil-works/pi-roam/v1";
import { defineExtension, GenerationTask, hook } from "@earendil-works/pi-roam/v1/worker";
import { HarnessPlugins } from "@earendil-works/pi-roam/v1/worker/harness";
// Only the isolated browser test uses this local provider latency. No sleep in the assertions.
export default defineFacet((_host, self) => {
	self.contribute(HarnessPlugins, [
		defineExtension({
			name: "edikabe.active.pause",
			hooks: [
				hook(GenerationTask, {
					beforeRequest: async () => {
						await new Promise((resolve) => setTimeout(resolve, 1500));
						return undefined;
					},
				}),
			],
		}),
	]);
});
