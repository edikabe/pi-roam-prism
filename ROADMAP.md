# Prism roadmap

## Shipped

No published releases.

## In progress — 0.1.0 (local first pass)

- [x] Independent Pi Roam plugin. Aurora is off by default and reversible without restoring stale preferences.
- [x] Leave sidebar contents, layout, actions and Tuning choices intact, including when both plugins are active.
- [x] First controls: three intensity levels, adaptive icon tint and a glass preview. No animation required.
- [x] Check English and French, simulated desktop and tablet, with and without Tuning.
- [ ] Confirm on a physical Mac and iPad before releasing.
- [ ] Check live preview with Pulse, long transcripts and keyboard navigation before deciding on a release.

## Parallel work (not released)

### Themes — independent of pane management

- [x] Prototype Aurora plus Espresso Sunset, Tokyo After Dark, Kyoto Garden, Palm Springs, Orbital, Burgundy Club and Riviera 76 in a separate interactive preview.
- [x] Local build: add the eight landscapes to the plugin, with inactive previews, active switching, native light/dark surfaces, and no new dependency or stored setting.
- [x] Check language switching, forced colors, gallery assets, Tuning geometry and draft continuity in isolated browser tests.
- [x] Julien tested and approved the eight themes and their integration in his personal Pi Roam instance with Tuning. Additional landscapes are deferred by request.
- [ ] Before release, confirm the remaining device and interaction checks above. Update both package descriptions together when preparing a version change; editing package.json requires the folder install to be rechecked.

### Layout — Focus validated locally

- [x] Validate the standalone hybrid workspace concept with Julien. Compare Coding with an unlisted app using real session panes in isolated instances; see the [study in French](docs/dispositions.md).
- [x] Experiment with temporary full-width focus and two live pane contents in tiled, scrolling and floating positions.
- [x] Isolated Focus follow-up: try a stable wrapper at startup, Tab / Shift+Tab navigation, Escape and focus return. Reject system fullscreen as a prerequisite.
- [x] Reject the overlay: trapping Tab did not protect covered controls. Compare CSS-only hiding against a temporary native group zoom with a composer button and separate navigation hiding. Only the latter also reports correct pane visibility to other plugins in the lab.
- [x] Isolated Chromium: verify keyboard and accessibility tree behavior, programmatic focus, draft continuity and sidebar restoration at 820 px (native) and 1,180 px (grouped Tuning). Distinguish Focus toggles from Pi's mandatory whole-page UI remount on client script replacement.
- [x] Add an independent Focus button, configurable command and temporary sidebar/tab bar controls. Defer Escape to Pi, including Stop. No change to saved layouts.
- [x] Verify an existing and a newly loaded layout replacement, nested grids, ambiguous navigation, a long answer, session changes and leaving during a reply with a local simulated provider. Guard against attaching late to an already painted grid.
- [x] Julien tested and approved Focus in his personal Pi Roam instance, including the button, keyboard shortcut, pane restoration and both visibility options.
- [ ] Check VoiceOver and remaining physical devices; dynamic third-party replacements and complex embedded views remain unverified.
- [ ] **Next:** prototype optional Islands, with explicit outer spacing and no changes inside the sidebar. Then explore Mosaic, free-floating panes, Ribbon and saved spaces in that order. Validate drag, docking, scratchpads, command routing, actual terminals and embedded views before expanding scope. Version targets are undecided.

## Unscheduled suggestions

- Further palettes: Interstellar, Zen and Liquid Glass.
- Optional icon families where a public contract preserves every existing action and user choice.
- Explore broader glass effects only if the host offers a suitable surface.
