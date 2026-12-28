# Prism

[English](README.md) · [Feuille de route](https://github.com/edikabe/pi-roam-prism/blob/main/ROADMAP.md)

Prism habille Pi Roam avec huit paysages réversibles : **Aurora, Espresso Sunset, Tokyo After Dark, Kyoto Garden, Palm Springs, Orbital, Burgundy Club et Riviera 76**. Les panneaux et la navigation restent ceux de Pi Roam. Le mode Focus est facultatif et fonctionne avec ou sans thème.

## Essayer un thème

1. Ouvrez **Vos préférences → Prism**. Aucun thème n’est actif par défaut. Sélectionnez une vignette pour voir son aperçu sans modifier la page.
2. Utilisez **Activer** avec le nom du paysage choisi. La sélection des autres vignettes change ensuite le thème immédiatement, sans réinitialiser l’intensité ni les icônes.
3. Désactivez le thème pour retirer ses effets et réinitialiser les réglages. L’aperçu revient à Aurora. Rien n’est enregistré : le thème ne concerne que cet onglet et un rechargement le désactive.

## Isoler une discussion

Dans une fenêtre large de Coding, cliquez dans la discussion, puis utilisez les flèches à côté d’Envoyer ou **⌘⇧F** sur Mac (**Ctrl+Maj+F** ailleurs). La combinaison se modifie dans **Raccourcis clavier**. Focus agrandit le groupe de la discussion dans la fenêtre, sans passer en plein écran système. Réutilisez le bouton ou le raccourci pour retrouver la disposition en cours, y compris le zoom préalable et l’état de repli de la barre latérale.

**Échap** quitte Focus si Pi ne l’utilise pas d’abord. Un menu peut intercepter la touche. Pendant une réponse, si le champ est vide, Pi peut l’utiliser pour arrêter l’agent. **Pour sortir sans interrompre une réponse, utilisez les flèches ou le raccourci.** Changer de session quitte Focus.

Dans **Vos préférences → Prism → Disposition · Focus**, vous pouvez garder la barre latérale visible ou masquer la barre d’onglets native quand la discussion est seule dans son groupe. Ces deux options sont désactivées au départ et réinitialisées au rechargement, pas au changement de thème. Le compte reste accessible. Si un autre plugin gère la grille ou si Prism ne peut pas identifier la discussion active avec certitude, le bouton est absent et les thèmes restent disponibles. En cas de doute sur la structure de la navigation, celle-ci reste visible.

[Focus](docs/screenshots/focus-on-fr.png) · [Barre latérale visible, onglets masqués](docs/screenshots/focus-minimal-fr.png) · [Réglages](docs/screenshots/focus-settings-fr.png).

## Apparence

**Intensité lumineuse** propose Douce, Équilibrée (par défaut) ou Vive. Les paysages intégrés et les teintes des surfaces suivent les modes clair et sombre de Pi. Un voile protège la lisibilité du texte. Les surfaces natives opaques peuvent masquer le décor. Le verre dépoli est limité au bandeau d’aperçu. Aucun fond externe, aucune animation ni requête vers un service tiers.

**Icônes adaptatives** est désactivé par défaut. Cette option nuance les icônes secondaires, y compris les cadenas, sans remplacer les dessins, les emojis ou les couleurs personnalisées des dossiers Tuning. Tuning est facultatif. Prism reconnaît sa section publique de préférences mais ne prend jamais la main sur la navigation. Les réglages de Tuning modifiés pendant l’utilisation d’un thème restent effectifs après sa désactivation.

Nécessite des API compatibles avec Pi Roam 1.12.0 et les fonctions CSS `:has()`, `light-dark()` et `color-mix()`. Les effets sur la page sont suspendus en couleurs forcées ou en contraste renforcé.

Captures de sessions de test : [galerie](docs/screenshots/preferences-fr.png) · [Aurora](docs/screenshots/aurora-fr.png) · [Tokyo After Dark](docs/screenshots/tokyo-fr.png) · [Riviera 76](docs/screenshots/riviera-fr.png).

## Développement local

Avec une version récente de Node.js compatible avec Pi Roam, exécutez `npm ci`, `npm test`, `npm run check` et `npm run test:page` (Chrome ou Chromium). Pour inclure les tests facultatifs de coexistence, indiquez dans `PRISM_TUNING` le chemin d’une copie locale de confiance de Tuning avec regroupement. Pour les captures, indiquez dans `PRISM_SHOTS` un dossier de sortie existant. Les tests utilisent des instances isolées et non votre profil personnel.
