import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { PluginTexts, pageHold } from "@earendil-works/pi-roam/v1/web";
import { preferenceSection } from "@earendil-works/pi-roam/v1/web/preferences";
import { PrismIcon } from "./icon.tsx";
import { Marker } from "./marker.tsx";
import { messages } from "./messages.ts";
import { Panel } from "./panel.tsx";
import { createStore } from "./store.ts";

export default defineFacet((_host, self) => {
	const store = createStore();
	self.contribute(Translations, messages.translations);
	self.contribute(PluginTexts, [
		{
			locale: "fr",
			plugins: {
				"edikabe.prism": {
					description: "Applique le thème réversible Aurora à Pi Roam sans réorganiser la barre latérale.",
				},
			},
		},
	]);
	preferenceSection(self, {
		name: "prism",
		title: messages.message("title"),
		icon: PrismIcon,
		component: () => <Panel store={store} />,
	});
	pageHold(self, () => <Marker store={store} />);
});
