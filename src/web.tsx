import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { PluginTexts, pageHold } from "@earendil-works/pi-roam/v1/web";
import { preferenceSection } from "@earendil-works/pi-roam/v1/web/preferences";
import { SessionParts } from "@earendil-works/pi-roam/v1/web/transcript";
import { registerFocus } from "./focus/register.tsx";
import { PrismIcon } from "./icon.tsx";
import { webEntry } from "./links/pane.tsx";
import { Marker } from "./marker.tsx";
import { messages } from "./messages.ts";
import { Panel } from "./panel.tsx";

export default defineFacet((host, self) => {
	registerFocus(host, self);
	self.contribute(SessionParts, [webEntry]);
	self.contribute(Translations, messages.translations);
	self.contribute(PluginTexts, [
		{
			locale: "fr",
			plugins: {
				"edikabe.prism": {
					description:
						"Explorez 32 thèmes, créez des motifs à partir de photos en local et organisez Pi Roam avec Focus, les îlots redimensionnables, les divisions imbriquées et la Mosaïque.",
				},
			},
		},
	]);
	preferenceSection(self, {
		name: "prism",
		title: messages.message("title"),
		icon: PrismIcon,
		component: Panel,
	});
	pageHold(self, () => <Marker />);
});
