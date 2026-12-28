# Prism

[Français](README.fr.md) · [Roadmap](https://github.com/edikabe/pi-roam-prism/blob/main/ROADMAP.md)

Prism adds eight reversible landscapes to Pi Roam: **Aurora, Espresso Sunset, Tokyo After Dark, Kyoto Garden, Palm Springs, Orbital, Burgundy Club and Riviera 76**. It keeps Pi Roam’s own panes and navigation. The experimental layouts from the interactive prototype are not part of this build.

## Try a theme

1. Open **Your preferences → Prism**. Themes start off. Pick a thumbnail to preview it without changing the page.
2. Use **Enable** with the selected landscape’s name. Picking another thumbnail now switches themes immediately without resetting intensity or icon tint.
3. Turn the theme off to remove its effects and reset the controls. The preview returns to Aurora. Nothing is saved: this tab alone is themed, and a reload turns the theme off.

## Appearance

**Light intensity** offers Soft, Balanced (default) or Vivid. Built-in landscapes and surface tints follow Pi’s light and dark modes. A veil helps keep text readable. Opaque native surfaces can cover the artwork. Frosted glass is limited to the preview banner. No external wallpaper, animation or third-party requests.

**Adaptive icons** is off by default. It tints secondary icons, including access marks, but does not replace drawings, emojis or custom Tuning folder colors. Tuning is optional. Prism recognizes its public preferences section but never takes over navigation. Changes made to Tuning while a theme is on still apply afterwards.

Requires Pi Roam 1.12.0-compatible APIs and CSS `:has()`, `light-dark()` and `color-mix()`. The page effects are suppressed in forced colors or increased contrast.

Test session screenshots (French): [gallery](docs/screenshots/preferences-fr.png) · [Aurora](docs/screenshots/aurora-fr.png) · [Tokyo After Dark](docs/screenshots/tokyo-fr.png) · [Riviera 76](docs/screenshots/riviera-fr.png).

## Local development

Use a current Node.js version compatible with Pi Roam. Run `npm ci`, `npm test`, `npm run check` and `npm run test:page` (Chrome or Chromium). Set `PRISM_TUNING` to a trusted Tuning checkout with grouped layout to include the optional interoperability case. For screenshots set `PRISM_SHOTS` to an existing output directory. Tests use isolated instances, not your personal profile.
