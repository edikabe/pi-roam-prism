# Prism

[English](README.md) · [Feuille de route](https://github.com/edikabe/pi-roam-prism/blob/main/ROADMAP.md)

Prism habille Pi Roam avec huit paysages réversibles : **Aurora, Espresso Sunset, Tokyo After Dark, Kyoto Garden, Palm Springs, Orbital, Burgundy Club et Riviera 76**. Les panneaux et la navigation restent ceux de Pi Roam. Focus et les îlots sont indépendants des thèmes et désactivés au départ.

## Démarrage

Utilisez la [version v0.1.0](https://github.com/edikabe/pi-roam-prism/releases/tag/v0.1.0) avec Pi Roam 1.12.0. Pour une installation locale existante, utilisez **Plugins → Prism → Vérifier à nouveau**. Pas besoin de Tuning ni de migration de données.

## Essayer un thème

1. Ouvrez **Vos préférences → Prism**. Aucun thème n’est actif par défaut. Sélectionnez une vignette pour voir son aperçu sans modifier la page.
2. Utilisez **Activer** avec le nom du paysage choisi. La sélection des autres vignettes change ensuite le thème immédiatement, sans réinitialiser l’intensité ni les icônes.
3. Désactivez le thème pour retirer ses effets et réinitialiser les réglages. L’aperçu revient à Aurora. Dans la version locale, le paysage actif, l’intensité et la teinte des icônes sont mémorisés pour votre compte dans ce navigateur et restaurés au rechargement. Désactiver le thème efface ce choix.

## Isoler une discussion

Dans une fenêtre large de Coding, cliquez dans la discussion, puis utilisez les flèches à côté d’Envoyer ou **⌘⇧F** sur Mac (**Ctrl+Maj+F** ailleurs). La combinaison se modifie dans **Raccourcis clavier**. Focus agrandit le groupe de la discussion dans la fenêtre, sans passer en plein écran système. Réutilisez le bouton ou le raccourci pour retrouver la disposition en cours, y compris le zoom préalable et l’état de repli de la barre latérale.

**Échap** quitte Focus si Pi ne l’utilise pas d’abord. Un menu peut intercepter la touche. Pendant une réponse, si le champ est vide, Pi peut l’utiliser pour arrêter l’agent. **Pour sortir sans interrompre une réponse, utilisez les flèches ou le raccourci.** Changer de session quitte Focus.

Dans **Vos préférences → Prism → Disposition · Focus**, vous pouvez garder la barre latérale visible ou masquer la barre d’onglets native quand la discussion est seule dans son groupe. Les deux options sont mémorisées dans ce navigateur indépendamment du thème, mais pas le panneau agrandi. Le compte reste accessible. Si un autre plugin gère la grille ou si Prism ne peut pas identifier la discussion active avec certitude, le bouton est absent et les thèmes restent disponibles. En cas de doute sur la structure de la navigation, celle-ci reste visible.

[Focus](docs/screenshots/focus-on-fr.png) · [Barre latérale visible, onglets masqués](docs/screenshots/focus-minimal-fr.png) · [Réglages](docs/screenshots/focus-settings-fr.png).

## Composer des îlots dans une session Coding

Activez **Vos préférences → Prism → Disposition · Îlots → Activer les îlots**. Dans une barre d’onglets, cliquez sur **Composer cet îlot** (le rectangle divisé à côté du **+** de Pi). Choisissez d’abord une destination, puis une vue proposée par la session :

- **Nouvel îlot** (par défaut) ouvre un cadre séparé dans la grille, pas une fenêtre flottante.
- **Duo · à droite** ou **Duo · dessous** divise le panneau choisi dans le même cadre. Répétez depuis n’importe quel panneau, même s’il fait déjà partie d’un duo. Par exemple, ouvrez Fichiers à droite de la discussion, puis Infos de session sous Fichiers. Les trois panneaux partagent un seul contour et les séparateurs restent redimensionnables.
- **Nouvel onglet** ouvre la vue dans ce groupe. Utilisez **Détacher l’onglet actif dans un nouvel îlot** pour l’en extraire.

À deux panneaux, **Séparer les deux panneaux** rétablit l’espace entre eux. À partir de trois, **Détacher ce panneau de l’îlot** isole le panneau choisi avec tous ses onglets, sans le déplacer. Les panneaux qui restent en contact gardent leur cadre commun. [Exemple à trois panneaux](docs/screenshots/duo-nested-fr.png).

Vous pouvez aussi associer deux voisins libres qui partagent un bord entier dans la même rangée ou colonne. Le **+** de Pi conserve son menu natif, y compris la création si elle est disponible. Pi gère les glissements, redimensionnements, ouvertures et déplacements d’onglets. Ces changements restent en place à la désactivation des îlots. Prism ne garde les associations que tant que la grille reste affichée et les panneaux voisins compatibles. Focus suspend les îlots puis les rétablit à la sortie. Le zoom natif masque le bouton de composition.

**Paysage net** est désactivé par défaut pour un effet de verre dépoli. Activez-le pour voir le paysage net derrière la discussion. Sans thème, les îlots reprennent les couleurs de Pi. Les deux options sont mémorisées dans ce navigateur. Désactiver les îlots conserve le choix de netteté.

Les marges extérieures réduisent la hauteur disponible pour la navigation, mais conservent sa largeur et ses commandes. Les îlots nécessitent une grille et des onglets natifs, au moins 48rem de largeur et 36rem de hauteur de fenêtre. Les couleurs forcées et le contraste renforcé suspendent les îlots. Quand le navigateur signale une réduction de transparence, les îlots restent disponibles avec des fonds opaques et conservent le choix de netteté. Une préférence non reconnue ne bloque pas les commandes.

[Composer cet îlot](docs/screenshots/composer-fr.png) · [Duo et Fichiers séparé](docs/screenshots/mixed-fr.png) · [Îlots séparés · paysage net](docs/screenshots/archipelago-fr.png) · [Duo · verre dépoli](docs/screenshots/duo-fr.png) · [Réglages](docs/screenshots/islands-settings-fr.png). Captures de test avec Tuning et un carnet de démonstration non fourni avec Prism.

### Mosaïque : prévisualiser une division

Dans **Composer cet îlot → Mosaïque**, **Auto** propose la moitié droite d’un îlot large ou la moitié basse d’un îlot haut. Les flèches permettent de changer de côté. Le cadre coloré indique l’emplacement proposé. Choisissez ensuite une nouvelle vue, à la souris ou avec Tab et Entrée. Les côtés trop étroits sont désactivés.

À la souris, vous pouvez aussi **glisser une vue depuis la liste** vers n’importe quel îlot hors duo de la même grille. Visez le centre pour le choix automatique, ou un bord pour imposer le côté. Relâchez sur la zone colorée pour ouvrir la vue. Sans zone colorée, rien ne s’ouvre. Répétez sur l’une des nouvelles tuiles pour subdiviser uniquement celle-ci.

Pour utiliser Mosaïque sur un panneau déjà associé, détachez-le d’abord. Pour rester dans le même cadre, utilisez de nouveau Duo. Si la vue est déjà ouverte, Pi peut simplement l’activer. Pour déplacer un onglet existant, utilisez le glisser-déposer de Pi. Mosaïque ne réorganise pas les autres panneaux en continu.

[Choix du côté](docs/screenshots/mosaic-fr.png) · [Ancrage dans un autre îlot](docs/screenshots/docking-fr.png) · [Résultat](docs/screenshots/tiled-fr.png).

## Apparence

Avec un thème ou les îlots actifs, une demande de droits administrateur en attente dans la discussion ressort sur un fond opaque avec un liseré ambre. Les commandes de décision restent celles de Pi. [Aperçu sombre](docs/screenshots/permissions-dark.png) · [Aperçu clair](docs/screenshots/permissions-light.png).

**Intensité lumineuse** propose Douce, Équilibrée (par défaut) ou Vive. Les paysages intégrés et les teintes des surfaces suivent les modes clair et sombre de Pi. Un voile protège la lisibilité du texte. Les surfaces natives opaques peuvent masquer le décor. Un thème seul n’ajoute ni marges ni verre dépoli à l’espace de travail. Aucun fond externe, aucune animation ni requête vers un service tiers.

**Icônes adaptatives** est désactivé par défaut. Cette option nuance les icônes secondaires, y compris les cadenas, sans remplacer les dessins, les emojis ou les couleurs personnalisées des dossiers Tuning. Tuning est facultatif. Prism reconnaît sa section publique de préférences mais ne prend jamais la main sur la navigation. Les réglages de Tuning modifiés pendant l’utilisation d’un thème restent effectifs après sa désactivation.

Nécessite des API compatibles avec Pi Roam 1.12.0 et les fonctions CSS `:has()`, `light-dark()` et `color-mix()`. Les effets sur la page sont suspendus en couleurs forcées ou en contraste renforcé.

Captures de sessions de test : [galerie](docs/screenshots/preferences-fr.png) · [Aurora](docs/screenshots/aurora-fr.png) · [Tokyo After Dark](docs/screenshots/tokyo-fr.png) · [Riviera 76](docs/screenshots/riviera-fr.png).

## Développement local

Avec une version récente de Node.js compatible avec Pi Roam, exécutez `npm ci`, `npm test`, `npm run check` et `npm run test:page` (Chrome ou Chromium). Pour inclure les tests facultatifs de coexistence, indiquez dans `PRISM_TUNING` le chemin d’une copie locale de confiance de Tuning avec regroupement. Pour les captures, indiquez dans `PRISM_SHOTS` un dossier de sortie existant. Les tests utilisent des instances isolées et non votre profil personnel.
