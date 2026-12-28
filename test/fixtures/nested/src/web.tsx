import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { InfoIcon, plugin } from "@earendil-works/pi-roam/v1/web";
import { type PaneId, PaneLayout, paneTree, usePaneShown } from "@earendil-works/pi-roam/v1/web/layout";
import { SessionParts, sidePart } from "@earendil-works/pi-roam/v1/web/transcript";

const nested = plugin("edikabe.nested");
const messages = nested.messages({ en: { title: "Witness" }, fr: { title: "Témoin" } });
const pane = "inner" as PaneId;
function Inner() {
	return (
		<button type="button" data-inner={String(usePaneShown())}>
			Prism
		</button>
	);
}
function Witness() {
	return (
		<div data-shown={String(usePaneShown())} style={{ display: "flex", flex: 1 }}>
			<PaneLayout
				tree={paneTree([pane])}
				focused={pane}
				panes={[
					{
						pane,
						title: "Prism",
						closable: false,
						content: <Inner />,
					},
				]}
				onFocus={() => {}}
				onClose={() => {}}
				onChange={() => {}}
			/>
		</div>
	);
}
export default defineFacet((_host, self) => {
	self.contribute(Translations, messages.translations);
	self.contribute(SessionParts, [
		...["map", "book", "pic"].map((name) =>
			sidePart({
				token: nested.sidePart<undefined>(name),
				title: messages.message("title"),
				icon: InfoIcon,
				component: () => (
					<>
						<button type="button" data-witness={name} data-visible={String(usePaneShown())}>
							{name}
						</button>
						{name === "pic" && <iframe data-live="" title="Prism" srcDoc="<input>" style={{ width: "90%" }} />}
					</>
				),
			}),
		),
		sidePart({
			token: nested.sidePart<undefined>("witness"),
			title: messages.message("title"),
			icon: InfoIcon,
			component: Witness,
			keepMounted: true,
		}),
	]);
});
