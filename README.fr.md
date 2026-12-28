# Prism

[English](README.md) · [Feuille de route](https://github.com/edikabe/pi-roam-prism/blob/main/ROADMAP.md)

Prism ajoute Aurora, un thème réversible pour Pi Roam. Ouvrez **Vos préférences → Prism → Activer Aurora**. Le thème est désactivé par défaut. Il reste actif dans cet onglet jusqu’au rechargement ou à sa désactivation. Désactivez-le pour retirer les effets et réinitialiser ses réglages.

## Apparence

**Intensité lumineuse** propose Douce, Équilibrée (par défaut) ou Vive. Les dégradés statiques suivent les modes clair et sombre de Pi. L’illustration de montagne et l’effet de verre sont réservés à la vignette. La page conserve ses panneaux natifs. Les surfaces opaques peuvent masquer les dégradés. Aucun fond d’écran externe, aucune animation ni requête réseau ne sont nécessaires.

**Icônes adaptatives** est désactivé par défaut. Cette option nuance les icônes secondaires, y compris les cadenas, sans remplacer les dessins, les emojis ou les couleurs personnalisées des dossiers Tuning. Tuning est facultatif. Prism reconnaît sa section publique de préférences, mais ne prend jamais la main sur la navigation, avec ou sans détection. Les réglages de Tuning modifiés pendant l’utilisation d’Aurora restent effectifs après sa désactivation.

Nécessite des API compatibles avec Pi Roam 1.12.0 et les fonctions CSS `:has()`, `light-dark()` et `color-mix()`. Les effets sur la page sont suspendus en couleurs forcées ou en contraste renforcé. Aucune préférence n’est enregistrée. Réappliquer le plugin peut aussi réinitialiser son état.

## Développement local

Avec une version récente de Node.js compatible avec Pi Roam, exécutez `npm ci`, `npm test`, `npm run check` et `npm run test:page` (Chrome ou Chromium). Pour inclure le test facultatif de coexistence, indiquez dans `PRISM_TUNING` le chemin d’une copie locale de confiance de Tuning avec regroupement. Pour les captures, indiquez dans `PRISM_SHOTS` un dossier de sortie existant. Les tests utilisent des instances isolées et non votre profil personnel.
