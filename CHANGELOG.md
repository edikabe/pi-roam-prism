# Changelog

## [0.6.0] - 2026-12-31 — Sidebar Focus

### English

- Use the four corners in the expanded desktop sidebar to give the navigation tree the full workspace, with or without Islands. Click again, press **Escape** or switch sessions to return to the previous sidebar width.
- Focus is temporary. No new settings or data migration are required.

### Français

- Sur grand écran, cliquez sur les quatre coins de la barre latérale dépliée pour agrandir l’arborescence, avec ou sans îlots. Cliquez à nouveau, appuyez sur **Échap** ou changez de session pour retrouver la largeur précédente.
- Le Focus est temporaire. Aucun nouveau réglage ni aucune migration de données ne sont nécessaires.

## [0.5.0] - 2026-12-29 — Inherited panels in islands

### English

- In **Arrange this island**, find panels from Global, parent spaces and projects grouped by source below the session items. Open the existing panel in a new island, a split, a tab or Mosaic without moving it or changing permissions.
- Hidden, inaccessible and already open panels stay out of the list. Close a panel’s tab to offer it again. No settings migration is needed.

### Français

- Dans **Composer cet îlot**, retrouvez les panneaux de Global, des espaces et des projets parents regroupés par provenance sous les éléments de la session. Ouvrez le panneau existant dans un nouvel îlot, un split, un onglet ou en mosaïque, sans le déplacer ni modifier les droits.
- Les panneaux masqués, inaccessibles ou déjà ouverts ne figurent pas dans la liste. Fermez l’onglet d’un panneau pour le retrouver. Aucune migration des réglages n’est nécessaire.

## [0.4.0] - 2026-12-29 — Theme collections and photo workshop

### English

- Put **Open in default browser** first in the link menu and use a real link instead of a scripted popup. On Mac, ⌘-click opens the browser directly. Plain clicks still create islands, including for Vite projects.
- Import JPEG, PNG or WebP locally in Themes → My creations. Preview Photo, Print and Geometry with five extracted colors, adjustable framing, accent and intensity. Apply only on request.
- Keep recognizable images in page memory only. Restore the previous look on deactivation or reload. Save, edit and delete up to 24 named geometric designs in a separate per-person browser slot. No image, file name or metadata is stored by Prism.
- Separate Themes from Workspace. Show four compact covers across on wide screens, keep the current preview when changing sections, and hide live adjustments in previews. Narrow screens open Themes directly.
- Group Islands and Focus in Workspace, with shorter labels, expandable instructions and keyboard shortcuts. No stored preferences or default values change.
- Browse 32 themes, eight each in Geometry, Astrology, Cooking and Landscapes. Keep all eight previous landscapes and add 24 local SVG designs.
- Preview the artwork and simulated dark or light glass before explicitly enabling or switching themes. Opening a thumbnail no longer changes a live theme.
- Remember favorites across collections per person in this browser, separately from the active look. Keep existing theme, icon, intensity and layout settings on upgrade.

### Français

- Parcourez 32 thèmes répartis en quatre collections et retrouvez vos favoris. Comparez les aperçus clair et sombre avant d’appliquer un thème. Vos réglages restent inchangés.
- Dans **Thèmes → Mes créations**, importez une photo en local et comparez Photo, Estampe et Géométrie. Seuls les motifs géométriques enregistrés sur demande persistent (24 maximum). Prism ne conserve ni le fichier, ni son nom, ni ses métadonnées.
- Les préférences s’ouvrent sur **Thèmes**. Sur grand écran, **Espace de travail** regroupe les îlots, Focus et leurs raccourcis.
- **Ouvrir dans le navigateur par défaut** passe en tête du menu et utilise un lien natif à la place d’une fenêtre ouverte par script. Sur Mac, ⌘ + clic ouvre directement le navigateur. Un clic simple crée toujours un îlot, y compris pour les projets Vite.

## [0.3.0] - 2026-12-29 — Web links in desktop islands

### English

- On desktop (at least 1,024 px wide with a fine, hovering pointer), open external web links in new islands by default while Islands are active. Smaller and touch-first devices keep native links. Right-click to open in the default browser or split right or below the source pane. Keep an external action above each sandboxed preview, including for sites that refuse embedding.
- Let compatible plugins such as Vite Dev Server use the same placements with their own live previews. No plugin dependency is required.
- Show a browser action and an explanation instead of a blank frame for github.com links. Keep GitHub Pages eligible for previews.

### Français

- Sur ordinateur, avec les îlots actifs, ouvrez un lien web externe dans un nouvel îlot. Clic droit pour l’ouvrir dans le navigateur ou en split à droite ou en dessous du panneau source. Les fenêtres de moins de 1 024 px et les appareils principalement tactiles conservent le comportement habituel.
- Avec Vite Dev Server 1.2.0, les liens locaux ouvrent un aperçu Vite avec rechargement à chaud. Aucun plugin supplémentaire n’est requis pour les liens web ordinaires.
- Pour github.com, affichez une explication et un bouton vers le navigateur plutôt qu’un cadre vide. Les aperçus GitHub Pages restent disponibles.

## [0.2.1] - 2026-12-29 — Cleaner desktop conversations

- Remove the rectangular fade above the composer when a Prism landscape is active and the conversation is wider than 832 px on a fine-pointer device. Narrow views and touch-first devices keep the native fade.

## [0.2.0] - 2026-12-29 — Pane and island Focus, unified picker and saved preferences

- Remember the active theme, intensity, icon tint, Focus options and Islands switches per person in this browser across reloads. Turning off the theme clears only the theme settings.
- Rename Duo to Split for both directions and use “Detach this pane” for any shared island. Existing pane layouts and placement behaviour are unchanged.
- Combine Arrange and Pi’s + while Islands are available. Show unopened session items and offer New… where permitted, with Pi’s creation dialog and the selected placement.
- Move Focus from the composer to every Coding pane’s tab bar. Keep the existing pane shortcut and add a separate configurable shortcut for shared islands.
- Switch between one pane and its whole island without rebuilding the grid. Preserve nested proportions, pane visibility and an accessible exit with tabs hidden.

## [0.1.0] - 2026-12-28 — Initial release

- Add eight optional, tab-local landscape themes with three intensity levels, a glass preview and an adaptive icon tint.
- Preview before activation and switch live without resetting controls or changing the native pane layout.
- Follow light and dark modes, preserve sidebar layout and Tuning choices, and clear the theme on deactivation.
- Add opt-in conversation Focus in wide Coding windows, with a composer button, remappable shortcut, unconsumed Escape and temporary visibility controls. Delegate to the native grid without saving a new layout or replacing navigation.
- Add opt-in Islands for Coding: open a separate island, a tab or a local Duo to the right or below. Pair and separate existing neighbours independently, with a shared sharp/frosted landscape setting. Preserve native resizing and suspend during Focus or when display preferences require it.
- Start with Sharp landscape off (frosted glass).
- Repeat Duo splits inside a shared island, including stacked and side-by-side branches. Separate one pane with its tabs while keeping its connected neighbours together.
- Preview new Mosaic tiles in unpaired islands. Select a side or use automatic placement, with keyboard controls and drag-to-dock from the view picker.
- Fix Islands availability on WebKit when reduced transparency is unknown. Use solid backgrounds when explicitly requested and explain individual availability constraints.
- Avoid a stale Layout registration error when Pi replaces Prism in place.
- Keep the pending Admin card legible over landscapes and frosted surfaces without changing the native decision controls.
- Provide English and French settings, documentation and isolated browser checks.
