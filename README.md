# Prism

[Français](README.fr.md) · [Roadmap](https://github.com/edikabe/pi-roam-prism/blob/main/ROADMAP.md)

Prism adds **32 themes in four collections** to Pi Roam. It keeps Pi Roam’s own panes and navigation. Focus and Islands work independently of themes. All three start off.

## Getting started

Install `git:github.com/edikabe/pi-roam-prism` under **Plugins**. For an existing local folder installation, use **Plugins → Prism → Check again**. Requires Pi Roam 1.12.0-compatible APIs. Reload Pi after an update. Your settings are preserved. Tuning and Vite Dev Server are optional.

Open **Your preferences → Prism**. **Themes** opens first. On wide screens, **Workspace** groups Islands and Focus. Open the help below each group for instructions and shortcuts. Switching sections keeps your preview open without applying it. Narrow windows go straight to themes.

## Choose a theme

1. In **Themes**, select a collection cover. Use the arrows to move between collections, or **Collections** to go back.
2. Open a thumbnail and compare **Artwork**, **Dark** and **Light**. These are local previews, not changes to Pi’s color scheme. Use the arrow buttons or the ← and → keys to browse themes within this collection.
3. Choose **Enable** or **Switch to** with the theme’s name. Switching preserves intensity and icon tint. Browsing never replaces the active theme.

| Collection | Themes |
| --- | --- |
| Geometry | Contretemps, Pupil, Mortise, Ligature, Sierra, Atrium, Fold, Phase |
| Astrology | Gemini, Aries, Taurus, Pisces, Leo, Libra, Cancer, Aquarius |
| Cooking | Fried egg, Blood orange, Farfalle, Maki, Cherries, Croissant, Ramen, Pistachio ice cream |
| Landscapes | Aurora, Espresso Sunset, Tokyo After Dark, Kyoto Garden, Palm Springs, Orbital, Burgundy Club, Riviera 76 |

Use the heart on a thumbnail or preview to add or remove a theme from **Favorites**, shared across collections for your account in this browser. Removing a favorite does not turn off its theme.

When a theme is active, adjust its intensity and icon tint below the collections. These controls are hidden while previewing another design. For built-in themes, the switch above the gallery turns off the theme and clears its saved intensity and icon tint. When off, it offers Aurora as a shortcut. Favorites, Focus and Islands settings remain intact. Existing landscape choices carry over. The four split designs in Geometry have a fixed center seam, independent of pane dividers.

[Collections](docs/screenshots/collections-en.png) · [Dark preview](docs/screenshots/preview-en.png) · [Phone layout](docs/screenshots/themes-phone-fr.png) (French)

## Make a theme from a photo

Open **Themes → My creations → Choose a photo** or drop a JPEG, PNG or WebP on the workshop (up to 15 MB, 36 megapixels and 14,000 pixels per side). Prism processes it in your browser. It does not upload the image or save a copy, the file name or its metadata.

1. Compare **Photo** and **Print** (flat colors). Adjust the 16:9 framing if needed. Prism extracts five colors from the crop. Pick an accent and a light intensity. Switching styles or previewing a design leaves your current theme alone.
2. For either image, **Use until reload** applies it to this page only. Turn it off or reload to return to the previous appearance, including its settings.
3. For a lasting theme, select **Geometry**, which uses the colors rather than the picture. Give it a name and choose **Save** to keep the current theme or **Save and apply** to switch immediately. Reopen a design to apply, edit or delete it. Editing the active design requires saving and applying the change. Turning it off keeps the design; deleting it requires confirmation.

Up to 24 designs are stored for your account in this browser, separately from favorites. Prism saves only the design name, palette, settings and selection identifiers. If browser storage is unavailable, changes may be lost on reload.

[Photo workshop](docs/screenshots/workshop-geometry-en.png) · [Print example (French)](docs/screenshots/workshop-print-fr.png)

## Focus on a pane or island

In a wide Coding session, use the **four corners** on the right of any pane’s tab bar, including the conversation. You don’t need a theme or Islands. The button enlarges this pane with its tabs, even if you were typing elsewhere. Press it again to return.

In the expanded **sidebar**, use the same four corners beside **New** to fill the workspace with the tree. Click again, press **Escape** or switch sessions to return. The sidebar keeps its previous width.

When panes share an island, use the attached **▾** to choose **This pane only** or **Whole island**. The second keeps the internal splits and their proportions. Switch levels directly or select **Exit focus** in place of the active level. The native grid, previous zoom, sidebar and island links return on exit. Explicit changes such as resizing a divider still apply. Switching sessions ends Focus.

| Configurable under Keyboard shortcuts | Mac | Other platforms |
| --- | --- | --- |
| Toggle the current pane | ⌘⇧F | Ctrl+Shift+F |
| Toggle its shared island | ⌘⌥F | Ctrl+Alt+F |

**Escape** exits if Pi hasn’t used it first. It may close a menu or stop a reply with an empty composer. **Use the button or shortcut to keep a reply running.** An embedded page or terminal may handle its own keys.

Under **Your preferences → Prism → Workspace → Focus mode**, keep the sidebar visible or hide single-tab bars. Focus controls and the account stay accessible. Both settings are saved in this browser independently of the theme. The focused pane is not saved. Prism leaves ambiguous navigation visible and skips unsupported or competing layouts.

[Level picker](docs/screenshots/focus-levels-fr.png) · [Focus](docs/screenshots/focus-on-fr.png) · [Sidebar kept, tabs hidden](docs/screenshots/focus-minimal-fr.png) · [Settings](docs/screenshots/focus-settings-fr.png) (French test session).

## Compose islands in a Coding session

Turn on **Your preferences → Prism → Workspace → Islands → Enable islands**. In a tab bar, use **Arrange this island** (the split rectangle that replaces Pi’s **+**). First choose a destination, then a view offered by the session:

- **New island** (default) opens a separate frame in the grid, not a floating window.
- **Split right** or **Split below** opens the view next to the selected pane inside the same island. Repeat from any pane to create nested splits. For example, open Files to the right of the conversation, then Session info below Files. All three panes share one outline and the dividers remain resizable.
- **New tab** opens in this group. Use **Move active tab to its own island** to split it off again.

A [dot on the button](docs/screenshots/unopened-fr.png) marks unopened session items. Find them below the views. If you have permission to create an item, **＋ New…** opens Pi’s creation dialog. The item opens at the chosen destination, including in **Mosaic**. Cancelling leaves the layout unchanged. If the destination disappears, Pi chooses where to open the item.

Below the session items, **From …** groups available panels by parent project, space or Global. Pick a destination (including Mosaic), then the panel. This opens the same instance without moving it or changing access. Close its tab to offer it here again.

**Detach this pane** gives the selected pane and all its tabs their own frame without moving them. Remaining panes that still touch keep their shared frame. [Three-pane example](docs/screenshots/split-nested-fr.png).

To group two existing single-pane islands that share a full edge, choose **Group with** and the neighbouring pane. Pi manages dragging, resizing, opening and moving tabs. Those changes survive turning off Islands. Prism only remembers these links while the grid stays mounted and neighbours remain eligible. Focus pauses island styling and arrangement, not the links between panes. When arrangement is off or paused (for example during Focus or native zoom), Pi’s **+** returns to visible tab bars.

**Sharp background** starts off for frosted glass. Turn it on to see the landscape sharply behind the conversation. Without a theme, islands use Pi’s colors. Both switches are saved in this browser. Turning Islands off preserves the sharpness setting.

The outer margins reduce the height available for navigation but keep the sidebar width and controls. Islands require the native layout and tabs, at least 48rem of window width and 36rem of height. Forced colors and increased contrast suspend them. When the browser reports reduced transparency, the islands stay available with solid backgrounds and remember the sharpness choice. An unrecognized preference does not block the controls.

[Arrange this island](docs/screenshots/composer-fr.png) · [Split with Files in a separate island](docs/screenshots/mixed-fr.png) · [Separate islands · sharp](docs/screenshots/archipelago-fr.png) · [Split · frosted](docs/screenshots/split-fr.png) · [Settings](docs/screenshots/islands-settings-fr.png). French test session with Tuning and a sample notes pane, not a bundled notebook.

### Open a web link

On desktop, this feature requires **Islands**, a window at least **1,024 px wide** and a primary fine pointer with hover (mouse or trackpad). Smaller windows and touch-first devices keep their usual link behavior, without the Prism menu or hint. Resizing does not close existing panes.

Click an external HTTP or HTTPS link in a Coding pane to open it in a **new island**. Each click creates a separate view, even for the same address. On Mac, **⌘-click** to open the link directly in the default browser, without a menu or an island. Right-click for **Open in default browser** first, followed by a new island and the two split options. Splits start at the pane containing the link. Shift-right-click keeps the native menu where available. Other modified clicks, downloads, Pi links and mail links keep their normal behavior. Focus and native zoom pause this feature.

With [Vite Dev Server](https://github.com/edikabe/pi-roam-vite) 1.2.0 or later, local project links in the preview and dashboard open a live Vite view, not a generic web frame. Prism chooses the placement. Vite keeps the same server and hot updates. Network links stay external.

GitHub (`github.com`) does not allow embedding. Its island shows the destination and **Open in default browser** instead of a blank page. This does not affect GitHub Pages (`github.io`).

The preview loads the site directly in a sandbox. Some sites block embedding or require capabilities the preview does not grant. Use **Browser** above the preview to open the original link externally (a new tab when using Pi in a browser). Links inside a site belong to that site. Pi’s address contains only a random visit ID. The original URL stays in this tab’s session storage, scoped to your account and session. If the tab loses that storage, reopen the link from its source.

### Mosaic: preview a split

In **Arrange this island → Mosaic**, **Auto** suggests the right half of a wide island or the bottom half of a tall one. Use the arrow buttons to choose a different side. The highlighted area previews the placement. Pick a new view with the mouse or with Tab and Enter. Sides without enough room are disabled.

With a mouse, you can also **drag a view from the list** to any single-pane island in the same grid. Aim at the center for automatic placement or at an edge to choose the side. Release over the highlight to open the view. Releasing without a highlight opens nothing. Repeat on either new tile to subdivide just that tile.

Choose **Detach this pane** before using Mosaic on a pane in a shared island. To keep the same frame, use **Split right** or **Split below** instead. If the view is already open, Pi may simply activate it. To move an existing tab, use Pi’s own drag gesture. Mosaic does not continuously rearrange other panes.

[Choose a side](docs/screenshots/mosaic-fr.png) · [Dock in another island](docs/screenshots/docking-fr.png) · [Result](docs/screenshots/tiled-fr.png).

## Appearance

With a theme or Islands active, a pending Admin request in the conversation stands out on an opaque background with an amber edge. The native decision controls stay unchanged. [Dark preview](docs/screenshots/permissions-dark.png) · [Light preview](docs/screenshots/permissions-light.png).

**Light intensity** offers Soft, Balanced (default) or Vivid. Built-in themes and surface tints follow Pi’s light and dark modes. A veil helps keep text readable. Opaque native surfaces can cover the artwork. Themes alone do not add margins or frost the workspace. Themes use no external wallpaper, animation or third-party requests.

**Tint icons** is off by default. It tints secondary icons, including access marks, but does not replace drawings, emojis or custom Tuning folder colors. Tuning is optional. Prism recognizes its public preferences section but never takes over navigation. Changes made to Tuning while a theme is on still apply afterwards.

Requires Pi Roam 1.12.0-compatible APIs and CSS `:has()`, `light-dark()` and `color-mix()`. The page effects are suppressed in forced colors or increased contrast.

Test session screenshots (French): [Aurora](docs/screenshots/aurora-fr.png) · [Tokyo After Dark](docs/screenshots/tokyo-fr.png) · [Riviera 76](docs/screenshots/riviera-fr.png).

## Local development

Use a current Node.js version compatible with Pi Roam. Run `npm ci`, `npm test`, `npm run check` and `npm run test:page` (Chrome or Chromium). Set `PRISM_TUNING` to a trusted Tuning checkout with grouped layout to include the optional interoperability cases. Set `PRISM_PULSE` to a trusted Pulse checkout to check its sidebar section. For screenshots set `PRISM_SHOTS` to an existing output directory. Tests use isolated instances, not your personal profile.
