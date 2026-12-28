# Prism · Icônes de la barre latérale Coding — Pi Roam 1.12.0

Note de recherche. Pour le premier jet, la teinte secondaire est facultative et désactivée par défaut. Le réglage indique que les cadenas peuvent aussi changer de teinte. Aucun dessin n’est remplacé.

**Le contrat public permet de fournir une icône par type de ligne, pas d’appliquer un jeu d’icônes à toute la barre.** `@earendil-works/pi-roam/v1/web/coding` expose `CodingRailRows`. Pour un type sans contribution existante, renseigner uniquement `kind` et `icon` conserve le rendu natif de la ligne. Le composant reçoit `row` et peut donc distinguer les projets par identifiant. Son icône sert aussi dans l’en-tête du menu de la ligne, pas seulement dans la barre. Sources relatives à `@earendil-works/pi-roam` : `package.json:2–3,67–71`, `docs/ui-extension-points.md:84–87`, `plugins/coding/contract.web.ts:59–85,150–176`.

- **Pas de fusion.** La première contribution par type gagne en entier ; tout doublon est signalé et ignoré. Coding réserve déjà les sessions pour leur état, leur heure et le préchargement. Une seconde entrée `icon` ne peut pas les compléter. Avec une marque d’état, la ligne peut même ne pas afficher d’icône en tête. `docs/apps.md:661–667`, `plugins/coding/registries.ts:25–37`, `plugins/coding/web.tsx:87–89`, `plugins/coding/rail-model.ts:796–814`.
- **Dossier ouvert.** Coding fournit `FolderIcon` au type Projet. Le rendu natif passe à `FolderOpenIcon` uniquement pour l’icône du type, pas pour celle fournie par `CodingRailRows`. `row` ne transmet pas l’état déplié. `plugins/coding/web.tsx:64–69`, `plugins/coding/rail-row-view.tsx:58–66,116–127,193–194`.
- **Commandes et pied de barre.** Aucun point dédié aux seuls glyphes de Nouveau, Inbox ou Réglages. `RailView`, `RailRowView` et `RailFootView` remplacent des vues entières, sans `BuiltIn` à déléguer. Remplacer la ligne fait notamment perdre les actions natives Épingler/Désépingler. `plugins/coding/contract.web.ts:194–204`, `docs/apps.md:515–527`, `plugins/coding/rail-new.tsx:62,92`, `plugins/coding/rail-foot-view.tsx:43,63`.

### Coexistence avec Tuning

Tuning contribue déjà à `CodingRailRows` pour les projets et les espaces, même quand aucun symbole personnalisé n’est sélectionné. Ne pas inscrire Prism pour ces mêmes types. Tuning choisit le symbole, l’emoji ou le dossier ouvert/fermé. Une couleur choisie passe par `--tuning-tint` ; à défaut le pictogramme hérite de la couleur du parent. Une bulle de conversation peut même être un masque CSS et non un SVG. Sources relatives à `pi-roam-plugins/tuning/` : `src/web.tsx` (`registerFolders`), `src/targets.ts:5–15`, `src/folders.tsx:25–89,148–160`, `src/panel.module.css:186–231`, `src/organization/columns.module.css:87–106`.

### Expérience ponctuelle sur une page de test Pi Roam

Deux essais réussis avec `openPage`, Pi Roam 1.12.0, Tuning local et le format ordinateur : arborescence native puis disposition groupée. Projets fictifs, aucune modification du profil réel. Mesure des styles et des rectangles avant, pendant et après une surcharge temporaire de `--semantic-color-icon-secondary` limitée à la barre de test. L’accès direct à l’élément sert uniquement à l’expérience ; ce n’est pas une API proposée pour Prism.

| Cas | Observation dans les deux dispositions |
| --- | --- |
| Dossier standard et pictogramme réseau personnalisé sans teinte | Adoptent la couleur d’essai, dessin conservé. |
| Dossier personnalisé menthe | Garde sa couleur `rgb(100, 214, 161)`. |
| Emoji 🛠️ | Texte conservé. La couleur CSS du conteneur change ; les pixels du rendu emoji n’ont pas été comparés. |
| Cadenas d’accès privé | Adopte aussi la teinte : la variable ne distingue pas décoration et information. |

Aucun changement des positions et dimensions mesurées. Après retrait, les propriétés contrôlées sont revenues à leurs valeurs initiales. Le partage de la couleur est visible dans `plugins/coding/rail.module.css:247–268,692–703` de Pi Roam. Ces essais ne valident pas l’intégration publique dans Prism, le tactile ou les autres indicateurs.

### Proposition, pas une décision de livraison

Faire suivre aux pictogrammes neutres la palette des tons secondaires si la portée est maîtrisée et le contraste suffisant. Un symbole explicite reste le même ; une couleur explicite prime sur la palette. Si une marque d’accès risque de devenir un faux signal d’alerte ou si le ciblage sûr est impossible, conserver la couleur native. Éviter les filtres globaux, le remplacement des chemins SVG et tout sélecteur privé. Un jeu de dessins complet demanderait un contrat public supplémentaire, ou une coopération volontaire du fournisseur d’icônes pour ses propres pictogrammes. Aucun changement de Tuning requis pour la piste des teintes.
