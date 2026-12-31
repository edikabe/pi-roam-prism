# Prism

[English](README.md) · [Feuille de route](https://github.com/edikabe/pi-roam-prism/blob/main/ROADMAP.md)

Prism propose **32 thèmes en quatre collections** pour Pi Roam. Les panneaux et la navigation restent ceux de Pi Roam. Les thèmes, Focus et les îlots fonctionnent indépendamment et sont désactivés au départ.

## Démarrage

Installez `git:github.com/edikabe/pi-roam-prism` dans **Plugins**. Pour une installation locale existante, utilisez **Plugins → Prism → Vérifier à nouveau**. Prism nécessite des API compatibles avec Pi Roam 1.12.0. Après une mise à jour, rechargez la page de Pi. Vos réglages sont conservés. Tuning et Vite Dev Server sont facultatifs.

Ouvrez **Vos préférences → Prism**. Vous arrivez dans **Thèmes**. Sur grand écran, **Espace de travail** regroupe les îlots et le mode Focus. Dépliez l’aide sous chaque groupe pour voir le mode d’emploi et les raccourcis. Passer d’une rubrique à l’autre conserve votre aperçu sans appliquer le thème. Sur petit écran, seuls les thèmes s’affichent.

## Choisir un thème

1. Dans **Thèmes**, sélectionnez la couverture d’une collection. Utilisez les flèches pour passer d’une collection à l’autre ou **Collections** pour revenir à l’accueil.
2. Ouvrez une vignette et comparez **Fond**, **Sombre** et **Clair**. Ces aperçus ne modifient pas le mode de couleur de Pi. Parcourez les thèmes de la collection avec les flèches à l’écran ou les touches ← et →.
3. Choisissez **Activer** ou **Passer à** avec le nom du thème. Le changement conserve l’intensité et la teinte des icônes. La navigation seule ne remplace jamais le thème actif.

| Collection | Thèmes |
| --- | --- |
| Géométrie | Contretemps, Pupille, Mortaise, Ligature, Sierra, Atrium, Pli, Phase |
| Astrologie | Gémeaux, Bélier, Taureau, Poissons, Lion, Balance, Cancer, Verseau |
| Cuisine | Œuf au plat, Orange sanguine, Farfalle, Maki, Cerises, Croissant, Ramen, Glace pistache |
| Paysages | Aurora, Espresso Sunset, Tokyo After Dark, Kyoto Garden, Palm Springs, Orbital, Burgundy Club, Riviera 76 |

Le cœur sur une vignette ou un aperçu ajoute ou retire un thème des **Favoris**. Cette liste commune aux quatre collections est mémorisée pour votre compte dans ce navigateur. Retirer un favori ne désactive pas le thème.

Une fois le thème activé, réglez son intensité et la teinte des icônes sous les collections. Ces commandes disparaissent pendant un aperçu. Pour les thèmes intégrés, l’interrupteur au-dessus de la galerie désactive le thème et efface les réglages d’intensité et de teinte des icônes. Une fois désactivé, il propose Aurora en accès direct. Les favoris et les réglages de Focus et des îlots restent intacts. Les paysages déjà sélectionnés sont conservés à la mise à jour. La séparation centrale des quatre motifs bicolores de Géométrie est fixe et indépendante des séparateurs de panneaux.

[Collections](docs/screenshots/preferences-fr.png) · [Aperçu clair](docs/screenshots/preview-fr.png) · [Sur téléphone](docs/screenshots/themes-phone-fr.png)

## Créer un thème à partir d’une photo

Ouvrez **Thèmes → Mes créations → Choisir une photo** ou déposez un fichier JPEG, PNG ou WebP dans l’Atelier photo (15 Mo, 36 mégapixels et 14 000 pixels par côté au maximum). Prism traite la photo dans votre navigateur. Il ne l’envoie pas et n’enregistre ni copie, ni nom de fichier, ni métadonnées.

1. Comparez **Photo** et **Estampe** (aplats de couleur). Ajustez le cadrage 16:9 si nécessaire. Prism extrait cinq couleurs de la zone cadrée. Choisissez une couleur d’accent et une intensité lumineuse. Le thème actif ne change pas pendant vos essais.
2. Pour ces deux rendus, **Utiliser jusqu’au rechargement** applique le fond à la page en cours. Désactivez-le ou rechargez pour retrouver votre apparence précédente, réglages compris.
3. Pour conserver un thème, choisissez **Géométrie**, qui reprend les couleurs sans reproduire la photo. Nommez le motif puis choisissez **Enregistrer** pour garder le thème actuel ou **Enregistrer et appliquer** pour en changer. Rouvrez un motif pour l’activer, le modifier ou le supprimer. Pour modifier le motif actif, enregistrez et appliquez le changement. La désactivation conserve le motif. La suppression demande confirmation.

Vous pouvez garder jusqu’à 24 motifs pour votre compte dans ce navigateur, indépendamment des favoris. Prism conserve uniquement les noms des motifs, les palettes, les réglages et les identifiants de sélection. Si le stockage du navigateur est indisponible, les changements risquent d’être perdus au rechargement.

[Atelier photo](docs/screenshots/workshop-geometry-fr.png) · [Exemple d’estampe](docs/screenshots/workshop-print-fr.png)

## Agrandir un panneau ou un îlot

Dans une fenêtre large de Coding, utilisez les **quatre coins** à droite de la barre d’onglets de n’importe quel panneau, y compris Discussion. Aucun thème ni îlot requis. Le bouton agrandit ce panneau avec ses onglets, même si vous écriviez ailleurs. Cliquez à nouveau pour revenir.

Dans la **barre latérale** dépliée, cliquez sur les quatre coins en haut à droite pour agrandir l’arborescence. Cliquez à nouveau, appuyez sur **Échap** ou changez de session pour revenir. La barre retrouve sa largeur initiale.

Quand plusieurs panneaux partagent un îlot, la flèche **▾** accolée propose **Ce panneau seul** ou **Tout l’îlot**. Le second choix conserve les divisions internes et leurs proportions. Passez directement d’un niveau à l’autre ou sélectionnez **Quitter le focus** à la place du niveau actif. À la sortie, vous retrouvez la grille, le zoom préalable, la barre latérale et les associations. Les modifications explicites, comme le déplacement d’un séparateur, restent appliquées. Changer de session quitte Focus.

| Commandes configurables dans Raccourcis clavier | Mac | Autres plateformes |
| --- | --- | --- |
| Basculer le Focus sur le panneau actif | ⌘⇧F | Ctrl+Maj+F |
| Basculer le Focus sur son îlot partagé | ⌘⌥F | Ctrl+Alt+F |

**Échap** quitte Focus si Pi ne l’utilise pas d’abord. La touche peut fermer un menu ou arrêter une réponse si le champ de saisie est vide. **Pour laisser la réponse continuer, utilisez le bouton ou le raccourci.** Une page intégrée ou un terminal peut intercepter les touches.

Dans **Vos préférences → Prism → Espace de travail → Mode Focus**, gardez la barre latérale visible ou masquez les barres à un seul onglet. Les commandes de Focus et le compte restent accessibles. Les deux options sont mémorisées dans ce navigateur indépendamment du thème, mais pas le panneau agrandi. Prism laisse la navigation visible en cas de doute et s’abstient si la grille est incompatible ou déjà remplacée.

[Choix du niveau](docs/screenshots/focus-levels-fr.png) · [Focus](docs/screenshots/focus-on-fr.png) · [Barre latérale visible, onglets masqués](docs/screenshots/focus-minimal-fr.png) · [Réglages](docs/screenshots/focus-settings-fr.png).

## Composer des îlots dans une session Coding

Activez **Vos préférences → Prism → Espace de travail → Îlots → Activer les îlots**. Dans une barre d’onglets, cliquez sur **Composer cet îlot** (le rectangle divisé qui remplace le **+** de Pi). Choisissez d’abord une destination, puis une vue proposée par la session :

- **Nouvel îlot** (par défaut) ouvre un cadre séparé dans la grille, pas une fenêtre flottante.
- **Split · à droite** ou **Split · dessous** ouvre la vue à côté du panneau choisi dans le même îlot. Répétez l’opération depuis n’importe quel panneau pour imbriquer les divisions. Par exemple, ouvrez Fichiers à droite de la discussion, puis Infos de session sous Fichiers. Les trois panneaux partagent un seul contour et les séparateurs restent redimensionnables.
- **Nouvel onglet** ouvre la vue dans ce groupe. Utilisez **Détacher l’onglet actif dans un nouvel îlot** pour l’en extraire.

Un [point sur le bouton](docs/screenshots/unopened-fr.png) signale les éléments de la session qui ne sont pas ouverts. Ils figurent sous les vues. Si vous avez le droit de créer un élément, **＋ Nouveau…** ouvre la fenêtre de création de Pi. Le nouvel élément s’ouvre à la destination choisie, y compris en **Mosaïque**. Annuler ne modifie pas la disposition. Si la destination disparaît, Pi choisit où ouvrir l’élément.

Sous les éléments de la session, les rubriques **Depuis …** regroupent les panneaux disponibles par projet parent, espace ou Global. Choisissez une destination (y compris Mosaïque), puis le panneau. Vous ouvrez la même instance sans la déplacer ni changer les accès. Fermez son onglet pour le retrouver dans le menu.

**Détacher ce panneau** donne au panneau choisi et à tous ses onglets leur propre cadre, sans les déplacer. Les panneaux qui restent en contact gardent leur cadre commun. [Exemple à trois panneaux](docs/screenshots/split-nested-fr.png).

Pour réunir deux îlots à un seul panneau qui partagent un bord entier, choisissez **Associer au panneau** dans la direction du voisin. Pi gère les glissements, redimensionnements, ouvertures et déplacements d’onglets. Ces changements restent en place à la désactivation des îlots. Prism ne garde les associations que tant que la grille reste affichée et les panneaux voisins compatibles. Focus suspend l’habillage et les commandes de composition, mais conserve les associations. Quand la composition est désactivée ou suspendue (Focus ou zoom natif, par exemple), le **+** de Pi reprend sa place dans les barres visibles.

L’option **Fond net** est désactivée par défaut pour un effet de verre dépoli. Activez-la pour voir le fond sans flou derrière la discussion. Sans thème, les îlots reprennent les couleurs de Pi. Les deux options sont mémorisées dans ce navigateur. Désactiver les îlots conserve le choix de netteté.

Les marges extérieures réduisent la hauteur disponible pour la navigation, mais conservent sa largeur et ses commandes. Les îlots nécessitent une grille et des onglets natifs, au moins 48rem de largeur et 36rem de hauteur de fenêtre. Les couleurs forcées et le contraste renforcé suspendent les îlots. Quand le navigateur signale une réduction de transparence, les îlots restent disponibles avec des fonds opaques et conservent le choix de netteté. Une préférence non reconnue ne bloque pas les commandes.

[Composer cet îlot](docs/screenshots/composer-fr.png) · [Split et Fichiers dans un îlot séparé](docs/screenshots/mixed-fr.png) · [Îlots séparés · paysage net](docs/screenshots/archipelago-fr.png) · [Split · verre dépoli](docs/screenshots/split-fr.png) · [Réglages](docs/screenshots/islands-settings-fr.png). Captures de test avec Tuning et un carnet de démonstration non fourni avec Prism.

### Ouvrir un lien web

Sur ordinateur, cette fonction nécessite les **îlots actifs**, une fenêtre d’au moins **1 024 px de large** et une souris ou un trackpad comme pointeur principal avec survol. Dans une fenêtre plus petite ou sur un appareil principalement tactile, les liens gardent leur fonctionnement habituel, sans menu ni indication de Prism. Réduire la fenêtre ne ferme pas les panneaux déjà ouverts.

Cliquez sur un lien HTTP ou HTTPS externe dans un panneau Coding pour ouvrir un **nouvel îlot**. Chaque clic crée une vue distincte, même pour la même adresse. Sur Mac, **⌘ + clic** ouvre directement le lien dans le navigateur par défaut, sans menu ni nouvel îlot. Le clic droit propose en premier **Ouvrir dans le navigateur par défaut**, puis le nouvel îlot et les deux options de split. La division part du panneau qui contient le lien. Maj + clic droit conserve le menu natif si le navigateur le permet. Les autres clics avec une touche de modification, les téléchargements, les liens internes de Pi et les adresses de courriel gardent leur fonctionnement habituel. Focus et le zoom natif suspendent cette fonction.

Avec [Vite Dev Server](https://github.com/edikabe/pi-roam-vite) 1.2.0 ou une version ultérieure, les liens locaux de l’aperçu et du tableau de bord ouvrent une vue Vite plutôt qu’un aperçu web générique. Prism gère le placement. Vite conserve le serveur et le rechargement à chaud. Les liens réseau restent externes.

GitHub (`github.com`) interdit l’intégration. Son îlot affiche la destination et le bouton **Ouvrir dans le navigateur par défaut** plutôt qu’une page blanche. Ce traitement ne concerne pas GitHub Pages (`github.io`).

L’aperçu charge directement le site dans un cadre isolé. Certains sites refusent l’intégration ou nécessitent des fonctions indisponibles dans l’aperçu. Utilisez **Navigateur** au-dessus de la page pour ouvrir le lien d’origine à l’extérieur (dans un nouvel onglet si vous utilisez Pi depuis un navigateur). Les liens à l’intérieur du site restent gérés par celui-ci. Seul un identifiant aléatoire de visite figure dans l’adresse de Pi. L’URL d’origine reste dans le stockage de session de cet onglet, pour votre compte et cette discussion. Si ce stockage est effacé, rouvrez le lien depuis sa source.

### Mosaïque : prévisualiser une division

Dans **Composer cet îlot → Mosaïque**, **Auto** propose la moitié droite d’un îlot large ou la moitié basse d’un îlot haut. Les flèches permettent de changer de côté. Le cadre coloré indique l’emplacement proposé. Choisissez ensuite une nouvelle vue, à la souris ou avec Tab et Entrée. Les côtés trop étroits sont désactivés.

À la souris, vous pouvez aussi **glisser une vue depuis la liste** vers un îlot à un seul panneau de la même grille. Visez le centre pour le choix automatique, ou un bord pour imposer le côté. Relâchez sur la zone colorée pour ouvrir la vue. Sans zone colorée, rien ne s’ouvre. Répétez sur l’une des nouvelles tuiles pour subdiviser uniquement celle-ci.

Pour utiliser Mosaïque sur un panneau déjà associé, choisissez d’abord **Détacher ce panneau**. Pour rester dans le même cadre, utilisez plutôt **Split · à droite** ou **Split · dessous**. Si la vue est déjà ouverte, Pi peut simplement l’activer. Pour déplacer un onglet existant, utilisez le glisser-déposer de Pi. Mosaïque ne réorganise pas les autres panneaux en continu.

[Choix du côté](docs/screenshots/mosaic-fr.png) · [Ancrage dans un autre îlot](docs/screenshots/docking-fr.png) · [Résultat](docs/screenshots/tiled-fr.png).

## Apparence

Avec un thème ou les îlots actifs, une demande de droits administrateur en attente dans la discussion ressort sur un fond opaque avec un liseré ambre. Les commandes de décision restent celles de Pi. [Aperçu sombre](docs/screenshots/permissions-dark.png) · [Aperçu clair](docs/screenshots/permissions-light.png).

**Intensité lumineuse** propose Douce, Équilibrée (par défaut) ou Vive. Les thèmes intégrés et les teintes des surfaces suivent les modes clair et sombre de Pi. Un voile protège la lisibilité du texte. Les surfaces natives opaques peuvent masquer le décor. Un thème seul n’ajoute ni marges ni verre dépoli à l’espace de travail. Les thèmes n’utilisent aucun fond externe, aucune animation ni requête vers un service tiers.

L’option **Teinter les icônes** est désactivée par défaut. Elle nuance les icônes secondaires, y compris les cadenas, sans remplacer les dessins, les emojis ou les couleurs personnalisées des dossiers Tuning. Tuning est facultatif. Prism reconnaît sa section publique de préférences mais ne prend jamais la main sur la navigation. Les réglages de Tuning modifiés pendant l’utilisation d’un thème restent effectifs après sa désactivation.

Nécessite des API compatibles avec Pi Roam 1.12.0 et les fonctions CSS `:has()`, `light-dark()` et `color-mix()`. Les effets sur la page sont suspendus en couleurs forcées ou en contraste renforcé.

Captures de sessions de test : [Aurora](docs/screenshots/aurora-fr.png) · [Tokyo After Dark](docs/screenshots/tokyo-fr.png) · [Riviera 76](docs/screenshots/riviera-fr.png).

## Développement local

Avec une version récente de Node.js compatible avec Pi Roam, exécutez `npm ci`, `npm test`, `npm run check` et `npm run test:page` (Chrome ou Chromium). Pour inclure les tests facultatifs de coexistence, indiquez dans `PRISM_TUNING` le chemin d’une copie locale de confiance de Tuning avec regroupement. Pour vérifier la section de Pulse, indiquez le chemin de sa copie locale de confiance dans `PRISM_PULSE`. Pour les captures, indiquez dans `PRISM_SHOTS` un dossier de sortie existant. Les tests utilisent des instances isolées et non votre profil personnel.
