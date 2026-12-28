import { type Command, OpenInFullIcon, ViewColumn2Icon } from "@earendil-works/pi-roam/v1/web";
import { messages } from "../messages.ts";
import { prism } from "../plugin.ts";
export const toggleFocus: Command = {
	id: prism.id("toggle-focus"),
	title: messages.message("toggleFocus"),
	keys: ["mod+shift+f"],
	icon: OpenInFullIcon,
};
export const toggleIsland: Command = {
	id: prism.id("toggle-island-focus"),
	title: messages.message("toggleIsland"),
	keys: ["mod+alt+f"],
	icon: ViewColumn2Icon,
};
