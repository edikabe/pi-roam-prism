# Prism roadmap

## 0.6.0 — Sidebar Focus (validated locally)

- [x] Pi (`feat/sidebar-focus`): expand the existing desktop sidebar, restore on exit or session change. Unit and isolated browser checks passed with native and grouped navigation.
- [x] Julien tested and approved Sidebar Focus on `integration` (`27eeea6`).
- [ ] Pi: retain the mission worktree pending authorization for the final local commit on `main`.

## 0.5.0 — inherited panels

- [x] Offer visible, openable ancestor panels by source in Arrange this island, reusing existing instances and placements.
- [x] Test access filters, hidden and open items, English/French switching and all placements with an isolated Global document.
- [x] Julien tested and approved inherited panels in his local installation.

## Versions

- [0.5.0](https://github.com/edikabe/pi-roam-prism/releases/tag/v0.5.0) · 2026-12-29 — Inherited panels in the island composer.
- [0.4.0](https://github.com/edikabe/pi-roam-prism/releases/tag/v0.4.0) · 2026-12-29 — Theme collections, photo workshop, simpler preferences and default browser action.
- [0.3.0](https://github.com/edikabe/pi-roam-prism/releases/tag/v0.3.0) · 2026-12-29 — Desktop web links and optional Vite placement.
- [0.2.1](https://github.com/edikabe/pi-roam-prism/releases/tag/v0.2.1) · 2026-12-29 — Clear the composer backdrop in wide desktop conversations.
- [0.2.0](https://github.com/edikabe/pi-roam-prism/releases/tag/v0.2.0) · 2026-12-29 — Pane and island Focus, unified picker and saved preferences.
- [0.1.0](https://github.com/edikabe/pi-roam-prism/releases/tag/v0.1.0) · 2026-12-28 — Eight themes, Focus, frosted Islands, nested splits and Mosaic placement.

## 0.4.0 — default browser action

- [x] Fix the desktop context menu’s browser action and put it first, without changing primary-click placement.
- [x] Add Command-click to open the browser directly for eligible links on Mac.
- [x] Check ordinary links, Vite, keyboard access and stale links. Verify a separate document loads even when scripted popups are blocked.
- [x] Julien tested and approved the default browser action in Pi Roam on Mac.

## 0.3.0 — web links in Islands

- [x] Open a new island for each external web link. Offer the default browser and right/below splits relative to the source pane. Leave Pi navigation, modified clicks and suspended layouts alone.
- [x] Desktop only at Julien’s request: hide the hint and suspend link handling below 1,024 px or without a primary fine, hovering pointer. Verify live resizing and emulated tablet and phone input without changing the general Islands rules.
- [x] Keep external framing isolated from the Pi page. Give each preview a direct browser action and a tab-local target instead of storing the URL in Pi’s address.
- [x] Check a real Markdown answer in isolated Chromium, repeated opens, menu cancellation, nested geometry, live English/French labels, reload and a missing visit.
- [x] Reproduce the blank GitHub profile, confirm framing denial and test the explicit browser action for github.com without changing GitHub Pages.
- [x] Provide optional native link placement to Vite without a hard dependency. Check the real Alto preview, server list, browser fallback and server shutdown.
- [x] Julien tested and approved the optional Vite integration.
- [x] Julien tested and approved desktop web links, including the GitHub fallback to the default browser.

## 0.4.0 — simpler preferences

- [x] Put Themes first, with compact covers and a separate Workspace for Islands and Focus. Show instructions and shortcuts on demand. Skip unavailable workspace controls on narrow screens.
- [x] Check navigation by keyboard, preview continuity, English/French switching, contrast, direct links and resizing in isolated Chromium. Keep all existing settings and defaults.
- [x] Julien tested and approved the new preference layout, with Themes and Workspace separated.

## 0.4.0 — theme collections

- [x] Group the 24 designs from Julien’s chosen mockup into Geometry, Astrology, Cooking and Landscapes. Keep the eight original IDs and artwork. Use the mockup’s fixed midpoint for the four split designs.
- [x] Add covers, browsing, cross-collection favorites, and artwork, light and dark previews. Require an explicit action to change the live theme.
- [x] Verify existing v1 records on upgrade from 0.2.1. Keep favorites in their own v1 browser slot, independent of deactivation and layout settings.
- [x] Julien tested and approved the 24-theme gallery in his installation.
- [x] Add Leo, Libra, Cancer, Aquarius, Cherries, Croissant, Ramen and Pistachio ice cream to reach eight themes per collection (32 in total).
- [x] Julien tested and approved the eight additions (32 themes in all).
- [x] Refresh both manifest descriptions (`package.json` and `plugin.json`) and the French plugin listing together with version metadata.

## 0.1.0 — initial scope

- [x] Independent Pi Roam plugin. Aurora is off by default and reversible without restoring stale preferences.
- [x] Leave sidebar contents, layout, actions and Tuning choices intact, including when both plugins are active.
- [x] First controls: three intensity levels, adaptive icon tint and a glass preview. No animation required.
- [x] Check English and French, simulated desktop and tablet, with and without Tuning.
- [x] Check Focus, Islands, nested splits and Mosaic controls in isolated macOS WebKit sessions.
- [x] Exercise keyboard navigation, long replies and draft continuity in isolated browser tests.

## Implementation history

### Themes — independent of pane management

- [x] Prototype Aurora plus Espresso Sunset, Tokyo After Dark, Kyoto Garden, Palm Springs, Orbital, Burgundy Club and Riviera 76 in a separate interactive preview.
- [x] Local build: add the eight landscapes to the plugin, with inactive previews, active switching, native light/dark surfaces, and no new dependency or stored setting.
- [x] Check language switching, forced colors, gallery assets, Tuning geometry and draft continuity in isolated browser tests.
- [x] Julien tested and approved the eight themes and their integration in his personal Pi Roam instance with Tuning. Additional landscapes are deferred by request.
- [x] Align the package and plugin descriptions with the initial release scope. A folder install needs rechecking when the manifest changes.

### Layout — Focus, Islands, nested splits and Mosaic

- [x] Validate the standalone hybrid workspace concept with Julien. Compare Coding with an unlisted app using real session panes in isolated instances; see the [study in French](docs/dispositions.md).
- [x] Experiment with temporary full-width focus and two live pane contents in tiled, scrolling and floating positions.
- [x] Isolated Focus follow-up: try a stable wrapper at startup, Tab / Shift+Tab navigation, Escape and focus return. Reject system fullscreen as a prerequisite.
- [x] Reject the overlay: trapping Tab did not protect covered controls. Compare CSS-only hiding against a temporary native group zoom with a composer button and separate navigation hiding. Only the latter also reports correct pane visibility to other plugins in the lab.
- [x] Isolated Chromium: verify keyboard and accessibility tree behavior, programmatic focus, draft continuity and sidebar restoration at 820 px (native) and 1,180 px (grouped Tuning). Distinguish Focus toggles from Pi's mandatory whole-page UI remount on client script replacement.
- [x] Add an independent Focus button, configurable command and temporary sidebar/tab bar controls. Defer Escape to Pi, including Stop. No change to saved layouts.
- [x] Verify an existing and a newly loaded layout replacement, nested grids, ambiguous navigation, a long answer, session changes and leaving during a reply with a local simulated provider. Guard against attaching late to an already painted grid.
- [x] Julien tested and approved Focus in his personal Pi Roam instance, including the button, keyboard shortcut, pane restoration and both visibility options.
- [x] Compare three isolated workspace prototypes. Julien chose Archipelago first, optional in-island splits and a shared sharp/frosted landscape switch. Exclude Panorama.
- [x] Local build: opt-in Islands on the native Coding grid. Verify Tuning, nested groups, native resizing, collapsed navigation, Focus suspension, accessibility fallbacks and live English/French labels.
- [x] Reproduce the missing switch in macOS WKWebView with grouped Tuning. Separate unsupported media features from explicit preferences and verify Archipelago, Split and the landscape toggle on WebKit.
- [x] Handle a retired Layout contribution during an in-place Prism update. Check three consecutive script replacements with a live conversation, its draft and the Islands controls.
- [x] Julien clarified the design: no global split mode. Add a per-group placement picker alongside the native +, local horizontal or vertical pairs, tab extraction and separate islands. Check two simultaneous pairs, tab and draft continuity, and macOS WebKit with Tuning.
- [x] Isolate pending Admin decisions from the landscape. Verify the native request in a disposable session, both color schemes across eight themes, WebKit and review dismissal.
- [x] Julien confirmed the Admin card now stands out and the current Islands layout suits him for now. No claim of exhaustive gesture or device testing.
- [x] First Mosaic pass: preview a new view in half an unpaired island, choose the longer axis automatically or specify an edge, and drag from the picker across eligible islands. Keep native tab drags, existing shared islands and sidebar controls. Check the keyboard path, cancellation and nested splits in isolation.
- [x] Julien prioritized nested splits before testing Mosaic. Repeat right/below from any member of an island. Recompute shared sides across T-junctions and flat splits, keep native resizing and allow individual detachment. Check in isolated Chromium and macOS WebKit with Tuning.
- [x] Start with Sharp landscape off for frosted glass. Keep the existing switch and rendering modes.
- [x] Julien approved the initial release and deferred physical iPad, VoiceOver and Pulse checks.

## 0.2.0 — Focus, unified picker and saved preferences

- [x] Local build of Julien’s variant B: replace the composer button with a pane action in every top-level Coding tab bar. Offer a level picker only in shared islands. Keep pane Focus independent of themes and Islands.
- [x] Project a whole island with its nested splits and shares. Preserve the host tree, zoom, links, sidebar, content mounts and logical visibility. Allow direct switching, repeat to restore, and keep an exit with single-tab bars hidden.
- [x] Keep the configurable pane binding and add an island binding. Defer Escape to menus, text composition and Stop.
- [x] Exercise English/French labels, nested geometry, the keyboard, return focus, a native terminal, an embedded test document and Pulse sidebar visibility in isolated Chromium sessions.
- [x] Align the Focus button and attached arrow at the right of each tab bar, keeping the add action beside the tabs.
- [x] Combine Arrange and the native + while composition is available. Preserve unopened items and their indicator, permissions, native creation, cancellation and placement. Restore the native + on suspension.
- [x] Julien confirmed the single picker works. Use Split for repeatable in-island divisions and Detach this pane for any shared island, regardless of pane count.
- [x] Julien validated Split and Detach this pane, including nested splits.

### Saved preferences

- [x] Restore the active landscape, intensity and icon tint per person in this browser on reload. Turning the theme off clears the saved look.
- [x] Julien confirmed theme persistence. Save both Focus switches and both Islands switches independently of the theme.
- [x] Julien verified that all four layout settings survive a reload.

## Follow-up validation

- [ ] Check physical iPad and touch interactions, VoiceOver, and Pulse shortcuts and reading reminders on Focus exit. Repeat the two-level workflow in macOS WebKit. Check small windows and real-world embedded views. Fix confirmed regressions as needed.

## 0.4.0 — Photo workshop

Included with collections and preferences in the same minor release.

- [x] Julien approved the standalone [photo workshop](docs/research/photo-themes.md) concept: Photo, Estampe and Géométrie, then requested integration.
- [x] Add My creations inside Themes, with local import, five colors, framing and explicit previews and activation.
- [x] Keep identifiable images in page memory only. Save named geometric palettes on request; support editing and deletion. Leave the existing gallery, favorites and settings intact.
- [x] Exercise synthetic files in isolated Chromium: EXIF orientation, storage refusal, reload, deletion, keyboard, contrast, English/French at runtime, 320–1280 px, Focus, Islands, Tuning and live replacement. Check PNG import, Print, deactivation and Geometry reload separately in a disposable macOS WKWebView.
- [x] Julien tested and approved the integrated photo workshop in Pi Roam.
- [ ] Follow up on large-photo memory pressure and physical touch devices separately.

## Planned — version targets to decide with Julien

- [ ] Review Mosaic feedback before deciding on exchange gestures for existing panes.
- [ ] Explore free-floating panes, docking and scratchpads. Validate command routing, actual terminals and embedded views.
- [ ] Explore a scrolling Ribbon, then saved spaces.

## Unscheduled suggestions

### Sidebar Focus — deferred by Julien, outside 0.6.0

- [ ] Add a configurable keyboard shortcut after checking for conflicts (candidate: ⌘⇧S).
- [ ] Explore an optional Explorer view. Keep the current simple Focus as the default. Check which native actions and data Pi Roam exposes before designing resizable, sortable columns for model, last activity and agent status. Prism could handle presentation while Tuning supplies optional metadata and filters.
- [ ] Other ideas to revisit: half-width mode, expand/collapse all, filtering that preserves ancestor rows, and staying in Focus across session changes.

### Other ideas

- **Julien’s follow-up, separate from the photo workshop:** improve how a theme looks in context before the user confirms it. Explore a more faithful preview of the applied interface, with an explicit confirm action and cancellation that leaves the active theme and settings untouched.

- Complete all twelve zodiac signs, expand Cooking and Geometry, then consider more collections.
- Explore separately installable collections.
- Further palettes: Interstellar, Zen and Liquid Glass.
- Optional icon families where a public contract preserves every existing action and user choice.
- Explore broader glass effects only if the host offers a suitable surface.
