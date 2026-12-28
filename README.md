# Prism

[Français](README.fr.md) · [Roadmap](https://github.com/edikabe/pi-roam-prism/blob/main/ROADMAP.md)

Prism adds Aurora, a reversible theme for Pi Roam. Go to **Your preferences → Prism → Enable Aurora**. It starts off. It only applies to this tab until reloaded or disabled. Turn it off to remove all effects and reset the controls.

## Appearance

**Light intensity** offers Soft, Balanced (default) or Vivid. The static gradients follow Pi’s light and dark modes. The mountain illustration and glass effect appear only on the preview tile. The page itself keeps the native panels. Opaque surfaces can cover the gradients. No wallpaper, animation or network request is needed.

**Adaptive icons** is off by default. It tints secondary icons, including access marks, but does not replace drawings, emojis or custom Tuning folder colors. Tuning is optional. Prism recognizes its public preferences section but never takes over navigation, regardless of detection. Changes made to Tuning while Aurora is on still apply afterwards.

Requires Pi Roam 1.12.0-compatible APIs and CSS `:has()`, `light-dark()` and `color-mix()`. The page effects are suppressed in forced colors or increased contrast. No preference is persisted. Reapplying the plugin may also clear its state.

## Local development

Use a current Node.js version compatible with Pi Roam. Run `npm ci`, `npm test`, `npm run check` and `npm run test:page` (Chrome or Chromium). Set `PRISM_TUNING` to a trusted Tuning checkout with grouped layout to include the optional interoperability case. For screenshots set `PRISM_SHOTS` to an existing output directory. Tests use isolated instances, not your personal profile.
