# Prism

[English](README.md) · [Feuille de route](https://github.com/edikabe/pi-roam-prism/blob/main/ROADMAP.md)

Prism habille Pi Roam avec huit paysages réversibles : **Aurora, Espresso Sunset, Tokyo After Dark, Kyoto Garden, Palm Springs, Orbital, Burgundy Club et Riviera 76**. Les panneaux et la navigation restent ceux de Pi Roam. Les expériences de disposition de l’Atelier ne font pas partie de cette version.

## Essayer un thème

1. Ouvrez **Vos préférences → Prism**. Aucun thème n’est actif par défaut. Sélectionnez une vignette pour voir son aperçu sans modifier la page.
2. Utilisez **Activer** avec le nom du paysage choisi. La sélection des autres vignettes change ensuite le thème immédiatement, sans réinitialiser l’intensité ni les icônes.
3. Désactivez le thème pour retirer ses effets et réinitialiser les réglages. L’aperçu revient à Aurora. Rien n’est enregistré : le thème ne concerne que cet onglet et un rechargement le désactive.

## Apparence

**Intensité lumineuse** propose Douce, Équilibrée (par défaut) ou Vive. Les paysages intégrés et les teintes des surfaces suivent les modes clair et sombre de Pi. Un voile protège la lisibilité du texte. Les surfaces natives opaques peuvent masquer le décor. Le verre dépoli est limité au bandeau d’aperçu. Aucun fond externe, aucune animation ni requête vers un service tiers.

**Icônes adaptatives** est désactivé par défaut. Cette option nuance les icônes secondaires, y compris les cadenas, sans remplacer les dessins, les emojis ou les couleurs personnalisées des dossiers Tuning. Tuning est facultatif. Prism reconnaît sa section publique de préférences mais ne prend jamais la main sur la navigation. Les réglages de Tuning modifiés pendant l’utilisation d’un thème restent effectifs après sa désactivation.

Nécessite des API compatibles avec Pi Roam 1.12.0 et les fonctions CSS `:has()`, `light-dark()` et `color-mix()`. Les effets sur la page sont suspendus en couleurs forcées ou en contraste renforcé.

Captures de sessions de test : [galerie](docs/screenshots/preferences-fr.png) · [Aurora](docs/screenshots/aurora-fr.png) · [Tokyo After Dark](docs/screenshots/tokyo-fr.png) · [Riviera 76](docs/screenshots/riviera-fr.png).

## Développement local

Avec une version récente de Node.js compatible avec Pi Roam, exécutez `npm ci`, `npm test`, `npm run check` et `npm run test:page` (Chrome ou Chromium). Pour inclure le test facultatif de coexistence, indiquez dans `PRISM_TUNING` le chemin d’une copie locale de confiance de Tuning avec regroupement. Pour les captures, indiquez dans `PRISM_SHOTS` un dossier de sortie existant. Les tests utilisent des instances isolées et non votre profil personnel.
