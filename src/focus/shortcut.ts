import { type Command, OpenInFullIcon } from "@earendil-works/pi-roam/v1/web";
import { messages } from "../messages.ts";
import { prism } from "../plugin.ts";
export const toggleFocus: Command = {
	id: prism.id("toggle-focus"),
	title: messages.message("toggleFocus"),
	keys: ["mod+shift+f"],
	icon: OpenInFullIcon,
};
