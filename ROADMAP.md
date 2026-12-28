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

### Layout — feasibility, not a feature commitment

- [x] Validate the standalone hybrid workspace concept with Julien. Compare Coding with an unlisted app using real session panes in isolated instances; see the [study in French](docs/dispositions.md).
- [x] Experiment with temporary full-width focus and two live pane contents in tiled, scrolling and floating positions.
- [x] Isolated Focus follow-up: try a stable wrapper at startup, Tab / Shift+Tab navigation, Escape and focus return. No focus feature shipped.
- [ ] **Blocked:** hidden navigation remains reachable via assistive technology or programmatic focus. Check safe fallback with the rail visible, conflicts, nested grids and reloads before any live integration.
- [ ] Only after that gate: evaluate drag, docking, scratchpads, command routing, actual terminals and embedded views. Check macOS and iPadOS separately.

## Unscheduled suggestions

- Further palettes: Interstellar, Zen and Liquid Glass.
- Optional icon families where a public contract preserves every existing action and user choice.
- Explore broader glass effects only if the host offers a suitable surface.
