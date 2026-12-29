import { defineFacet } from "@earendil-works/pi-roam/v1";
import { Http } from "@earendil-works/pi-roam/v1/server";
import { previewPath } from "./links/frame.ts";
import { preview } from "./links/preview.ts";

export default defineFacet((_host, self) => {
	self.contribute(Http, {
		csp: { "frame-src": ["'self'"] },
		routes: {
			[`GET ${previewPath}`]: { public: true, handler: async ({ nonce, framer }) => preview(nonce, framer) },
		},
	});
});
