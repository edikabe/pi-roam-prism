import { namedContext } from "@earendil-works/pi-roam/v1/web";
import { createLaunchers, type RegisterLauncher } from "./launchers.ts";

// Optional page contract: only present when this grid handles web links.
export const LinkLaunchers = namedContext<RegisterLauncher | undefined>("edikabe.prism.link-launcher-v1", undefined);
export const launchers = createLaunchers();
