# Prism

[Français](README.fr.md) · [Roadmap](https://github.com/edikabe/pi-roam-prism/blob/main/ROADMAP.md)

Prism adds eight reversible landscapes to Pi Roam: **Aurora, Espresso Sunset, Tokyo After Dark, Kyoto Garden, Palm Springs, Orbital, Burgundy Club and Riviera 76**. It keeps Pi Roam’s own panes and navigation. Focus and Islands are independent of themes and start off.

## Getting started

The [v0.1.0 release](https://github.com/edikabe/pi-roam-prism/releases/tag/v0.1.0) for Pi Roam 1.12.0 has conversation Focus beside Send. The two levels below are in the local development build only. For an existing folder installation, recheck Prism alone under **Plugins**. No Tuning installation or data migration is required.

## Try a theme

1. Open **Your preferences → Prism**. Themes start off. Pick a thumbnail to preview it without changing the page.
2. Use **Enable** with the selected landscape’s name. Picking another thumbnail now switches themes immediately without resetting intensity or icon tint.
3. Turn the theme off to remove its effects and reset the controls. The preview returns to Aurora. In the local build, the active landscape, intensity and icon tint are saved for your account in this browser and restored on reload. Turning the theme off clears that choice.

## Focus on a pane or island

In a wide Coding session, use the **four corners** on the right of any pane’s tab bar, including the conversation. You don’t need a theme or Islands. The button enlarges this pane with its tabs, even if you were typing elsewhere. Press it again to return.

When panes share an island, use the attached **▾** to choose **This pane only** or **Whole island**. The second keeps the internal splits and their proportions. Switch levels directly or select **Exit focus** in place of the active level. The native grid, previous zoom, sidebar and island links return on exit. Explicit changes such as resizing a divider still apply. Switching sessions ends Focus.

| Configurable under Keyboard shortcuts | Mac | Other platforms |
| --- | --- | --- |
| Toggle the current pane | ⌘⇧F | Ctrl+Shift+F |
| Toggle its shared island | ⌘⌥F | Ctrl+Alt+F |

**Escape** exits if Pi hasn’t used it first. It may close a menu or stop a reply with an empty composer. **Use the button or shortcut to keep a reply running.** An embedded page or terminal may handle its own keys.

Under **Your preferences → Prism → Layout · Focus**, keep the sidebar visible or hide single-tab bars. Focus controls and the account stay accessible. Both settings are saved in this browser independently of the theme. The focused pane is not saved. Prism leaves ambiguous navigation visible and skips unsupported or competing layouts.

[Level picker](docs/screenshots/focus-levels-fr.png) · [Focus](docs/screenshots/focus-on-fr.png) · [Sidebar kept, tabs hidden](docs/screenshots/focus-minimal-fr.png) · [Settings](docs/screenshots/focus-settings-fr.png) (French test session).

## Compose islands in a Coding session

Turn on **Your preferences → Prism → Layout · Islands → Enable islands**. In a tab bar, use **Arrange this island** (the split rectangle that replaces Pi’s **+**). First choose a destination, then a view offered by the session:

- **New island** (default) opens a separate frame in the grid, not a floating window.
- **Split right** or **Split below** opens the view next to the selected pane inside the same island. Repeat from any pane to create nested splits. For example, open Files to the right of the conversation, then Session info below Files. All three panes share one outline and the dividers remain resizable.
- **New tab** opens in this group. Use **Move active tab to its own island** to split it off again.

A [dot on the button](docs/screenshots/unopened-fr.png) marks unopened session items. Find them below the views. If you have permission to create an item, **＋ New…** opens Pi’s creation dialog. The item opens at the chosen destination, including in **Mosaic**. Cancelling leaves the layout unchanged. If the destination disappears, Pi chooses where to open the item.

**Detach this pane** gives the selected pane and all its tabs their own frame without moving them. Remaining panes that still touch keep their shared frame. [Three-pane example](docs/screenshots/split-nested-fr.png).

To group two existing single-pane islands that share a full edge, choose **Group with** and the neighbouring pane. Pi manages dragging, resizing, opening and moving tabs. Those changes survive turning off Islands. Prism only remembers these links while the grid stays mounted and neighbours remain eligible. Focus pauses island styling and arrangement, not the links between panes. When arrangement is off or paused (for example during Focus or native zoom), Pi’s **+** returns to visible tab bars.

**Sharp landscape** starts off for frosted glass. Turn it on to see the landscape sharply behind the conversation. Without a theme, islands use Pi’s colors. Both switches are saved in this browser. Turning Islands off preserves the sharpness setting.

The outer margins reduce the height available for navigation but keep the sidebar width and controls. Islands require the native layout and tabs, at least 48rem of window width and 36rem of height. Forced colors and increased contrast suspend them. When the browser reports reduced transparency, the islands stay available with solid backgrounds and remember the sharpness choice. An unrecognized preference does not block the controls.

[Arrange this island](docs/screenshots/composer-fr.png) · [Split with Files in a separate island](docs/screenshots/mixed-fr.png) · [Separate islands · sharp](docs/screenshots/archipelago-fr.png) · [Split · frosted](docs/screenshots/split-fr.png) · [Settings](docs/screenshots/islands-settings-fr.png). French test session with Tuning and a sample notes pane, not a bundled notebook.

### Mosaic: preview a split

In **Arrange this island → Mosaic**, **Auto** suggests the right half of a wide island or the bottom half of a tall one. Use the arrow buttons to choose a different side. The highlighted area previews the placement. Pick a new view with the mouse or with Tab and Enter. Sides without enough room are disabled.

With a mouse, you can also **drag a view from the list** to any single-pane island in the same grid. Aim at the center for automatic placement or at an edge to choose the side. Release over the highlight to open the view. Releasing without a highlight opens nothing. Repeat on either new tile to subdivide just that tile.

Choose **Detach this pane** before using Mosaic on a pane in a shared island. To keep the same frame, use **Split right** or **Split below** instead. If the view is already open, Pi may simply activate it. To move an existing tab, use Pi’s own drag gesture. Mosaic does not continuously rearrange other panes.

[Choose a side](docs/screenshots/mosaic-fr.png) · [Dock in another island](docs/screenshots/docking-fr.png) · [Result](docs/screenshots/tiled-fr.png).

## Appearance

With a theme or Islands active, a pending Admin request in the conversation stands out on an opaque background with an amber edge. The native decision controls stay unchanged. [Dark preview](docs/screenshots/permissions-dark.png) · [Light preview](docs/screenshots/permissions-light.png).

**Light intensity** offers Soft, Balanced (default) or Vivid. Built-in landscapes and surface tints follow Pi’s light and dark modes. A veil helps keep text readable. Opaque native surfaces can cover the artwork. Themes alone do not add margins or frost the workspace. No external wallpaper, animation or third-party requests.

**Adaptive icons** is off by default. It tints secondary icons, including access marks, but does not replace drawings, emojis or custom Tuning folder colors. Tuning is optional. Prism recognizes its public preferences section but never takes over navigation. Changes made to Tuning while a theme is on still apply afterwards.

Requires Pi Roam 1.12.0-compatible APIs and CSS `:has()`, `light-dark()` and `color-mix()`. The page effects are suppressed in forced colors or increased contrast.

Test session screenshots (French): [gallery](docs/screenshots/preferences-fr.png) · [Aurora](docs/screenshots/aurora-fr.png) · [Tokyo After Dark](docs/screenshots/tokyo-fr.png) · [Riviera 76](docs/screenshots/riviera-fr.png).

## Local development

Use a current Node.js version compatible with Pi Roam. Run `npm ci`, `npm test`, `npm run check` and `npm run test:page` (Chrome or Chromium). Set `PRISM_TUNING` to a trusted Tuning checkout with grouped layout to include the optional interoperability cases. Set `PRISM_PULSE` to a trusted Pulse checkout to check its sidebar section. For screenshots set `PRISM_SHOTS` to an existing output directory. Tests use isolated instances, not your personal profile.
