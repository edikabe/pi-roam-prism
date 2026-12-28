import { defineFacet } from "@earendil-works/pi-roam/v1";
import { Components, componentOf } from "@earendil-works/pi-roam/v1/web";
import { PaneLayout } from "@earendil-works/pi-roam/v1/web/layout";
export default defineFacet((_host, self) => {
	self.contribute(Components, [
		componentOf(
			PaneLayout,
			({ panes }) => <div data-other-layout="">{panes.find((p) => !p.closable)?.content}</div>,
			{ replaces: true },
		),
	]);
});
