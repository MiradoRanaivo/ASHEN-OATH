# ASHEN OATH — réseau des cinq mondes

Cette carte est la référence de conception pour `client/src/data/WorldNetwork.ts`.
Elle définit les connexions logiques, pas encore la géométrie finale des salles.

## Progression principale

1. The Forsaken Kingdom → vaincre The Ashen Colossus → activer l'Autel des Cendres.
2. The Blighted Forest → vaincre The Hollow Abomination → activer l'Autel du Cœur Vert.
3. The Sunken Depths → vaincre The Fallen Warden → activer l'Autel des Marées Noires.
4. The Fallen Cathedral → vaincre The Abyssal Devourer → activer l'Autel du Dernier Glas.
5. The End of Ashes → vaincre The Last Judgment.

La victoire du boss et l'activation de l'autel sont deux états distincts. La victoire ouvre l'accès à l'autel ; le joueur doit ensuite l'activer pour ouvrir le passage principal vers le monde suivant.

## Carte logique

```text
I — THE FORSAKEN KINGDOM
Porte des Cendres — Cour du Royaume Mort
  ├─ Chapelle scellée (secret)
  └─ Catacombes royales — Bastion / Boss 1
       └─ Autel des Cendres
            ↓ passage d'autel
II — THE BLIGHTED FOREST
Lisière — Carrefour du Cœur Malade
  ├─ Haut : Sanctuaires suspendus — Arbre des Murmures (secret)
  ├─ Bas : Gouffre des Racines
  │          └─ faille naturelle vers le Rivage Englouti (monde 3)
  └─ Nid / Boss 2 — Autel du Cœur Vert
       ↓ passage d'autel
III — THE SUNKEN DEPTHS
Rivage Englouti — Nécropole immergée
  ├─ Bibliothèque noyée (secret)
  ├─ Puits abyssal — conduit naturel vers la crypte du monde 4
  └─ Prison / Boss 3 — Autel des Marées Noires
       ↓ passage d'autel
IV — THE FALLEN CATHEDRAL
Crypte des Cloches — Nef sans fidèles
  ├─ Haut : Tour du Dernier Glas
  ├─ Ossuaire des Saints (secret)
  └─ Chœur / Boss 4 — Autel du Dernier Glas
       ↓ passage d'autel
V — THE END OF ASHES
Seuil du Néant — Faille du Monde
  ├─ Jardin des Cendres (secret)
  └─ Trône Fracturé / Boss final
```

## Exploration anticipée et verrous

- Les passages physiques peuvent mener aux zones-frontières des mondes 3 et 4 avant la progression principale. Depuis les hauteurs du monde 2, la Porte des pèlerins permet également une incursion dans la crypte du monde 4 avant le boss 2 ; les secteurs critiques restent verrouillés.
- Ces incursions ne donnent pas accès aux salles de boss ni aux secteurs critiques.
- Le boss d'un monde reste verrouillé tant que le boss du monde précédent n'a pas été vaincu.
- Les passages d'autel vers le monde suivant exigent la victoire du boss local ET l'activation manuelle de son autel.
- Les raccourcis, salles visitées, boss vaincus et autels activés sont des données persistantes à sauvegarder.
- Les passages secrets et les raccourcis seront matérialisés dans les cartes Tiled par des objets portant l'identifiant stable du passage.

## Implémentation Phaser

- `WorldNetwork.ts` est la source de vérité pour les salles, liens et conditions.
- Chaque salle aura plus tard un identifiant Tiled stable correspondant à `WorldRoom.id`.
- Les objets de transition des cartes Tiled référenceront `WorldPassage.id`.
- Le gestionnaire de progression devra charger/sauvegarder `WorldProgress`.
- Les scènes Phaser chargeront les cartes et appliqueront les sorties permises par `getAvailablePassages`.
- La carte du joueur pourra révéler les salles à partir de `visitedRooms`.

## Prototype jouable du Monde 1

- `WorldOneLayout.ts` définit les limites des quatre zones du monde 1 et les quatre plateformes de la branche verticale.
- `GameScene` ajoute la montée vers la Chapelle Scellée, enregistre sa découverte, et dessine son décor.
- Après la mort de The Ashen Colossus, le joueur peut rejoindre l'autel à l'extrémité de l'arène et appuyer sur **E** pour l'activer puis entrer dans `WorldTwoScene`.
- `WorldProgressStore.ts` sauvegarde les boss vaincus, autels activés et salles visitées dans le stockage local du navigateur. Un boss déjà vaincu est restauré comme mort au rechargement.

Ce prototype ne constitue pas encore la carte finale complète : les ascenseurs/raccourcis physiques, les transitions de retour, les scènes jouables des mondes 3 à 5, les cartes Tiled et les portes secrètes avec collisions restent à construire. `WorldTwoScene` reste une première zone de test, pas encore le labyrinthe final du monde 2.


## Prototype d'implémentation — Monde 1

Le premier morceau jouable de la carte est défini dans
`client/src/data/WorldOneLayout.ts` et consommé par `GameScene`.

- La route principale conserve le parcours existant et son arène de boss.
- Une branche verticale de quatre plateformes mène à la Chapelle Scellée.
- La chapelle est un point d'exploration secondaire, sans bloquer le chemin principal.
- Les plateformes utilisent les collisions Arcade existantes ; le décor de la chapelle est purement visuel.
- Les identifiants des salles correspondent à ceux de `WorldNetwork.ts`.

### Ce qui reste à intégrer

1. Des limites et portes physiques entre les salles, avec collisions et conditions de progression.
2. L'ascenseur raccourci de la zone des catacombes.
3. L'autel activable après la victoire du boss et la transition vers le monde 2.
4. La persistance de `WorldProgress` entre les scènes et après fermeture du jeu.
5. Les transitions de chute/ascension vers les mondes 3 et 4.

Ce prototype ne prétend pas encore matérialiser les 30 salles : il valide d'abord le langage de niveau (route principale, branche verticale et lieu secret) dans la scène existante.

## Règles de construction du terrain — nouvelle passe

Le placement des blocs suit désormais une logique de géographie avant une logique de saut :

- **Sol principal continu et lisible** : le joueur doit pouvoir traverser naturellement les zones sans devoir sauter de dalle en dalle.
- **Corniches en groupes** : les hauteurs sont regroupées autour d'un élément du décor (mur effondré, racine maîtresse, galerie, contrefort), avec des espacements et largeurs variés.
- **Massif sous la corniche** : une plateforme visible doit être soutenue par une masse de pierre/racine courte, plutôt que par un pilier artificiel qui descend systématiquement jusqu'au sol.
- **Fonction de chaque relief** : détour, observation, accès à un secret, combat ou raccourci. Une plateforme sans fonction de navigation ou de composition est à supprimer.
- **Lecture du parcours** : la route principale reste identifiable au premier regard ; les passages secondaires se distinguent par leur hauteur, leur cadrage et leurs repères visuels.
- **Décor et collision séparés** : les atlas de décor ne doivent pas être utilisés comme des tilesets de collision sans métadonnées vérifiées.

### État de la passe terrain

- Monde 1 : les quatre corniches de la montée vers la Chapelle Scellée ont des dimensions et des supports définis dans `WorldOneLayout.ts`. Les plateformes génériques répétitives ont été retirées ; deux reliefs complémentaires structurent l'approche des catacombes et du bastion.
- Monde 2 : les treize petites plateformes régulièrement espacées ont été remplacées par sept corniches regroupées en trois ensembles (racines d'entrée, montée de la cime, galerie des sous-racines / approche du nid). Le sol conserve un relief irrégulier et les éléments de décor déjà chargés depuis les atlas Undead.
- Les images `world2-undead-ground` et `world2-cursed-ground` sont bien déclarées dans le manifeste, mais leurs milliers de frames ne constituent pas automatiquement un tileset side-scroller ordonné. Elles ne sont donc pas transformées arbitrairement en collisions. Les atlas d'objets Undead sont déjà chargés et leurs frames confirmées sont utilisées pour les arbres morts, ruines et rochers du monde 2. Les profils colorimétriques des cinq mondes existent ; les autres packs de monde ne sont pas encore intégrés aux scènes jouables.

### Travail de géométrie restant

Cette passe améliore la silhouette et la cohérence du relief dans les deux scènes existantes ; elle ne prétend pas avoir matérialisé les 30 salles du réseau. La prochaine étape de construction doit remplacer les longs couloirs de test par des salles physiques reliées : cour ouverte, puits vertical, galerie basse, salle secrète, porte verrouillée et raccourci qui revient vers une zone déjà visitée. Les mondes 3 à 5 n'ont pas encore leurs scènes de terrain jouables.


## Intégration des packs définitifs des cinq mondes et cinq boss

Les deux archives remises pour ASHEN OATH ont été retrouvées et inspectées :
- ASHEN_OATH_WORLD_ASSETS.zip : 100 fichiers, cinq environnements complets, chacun avec trois plans de fond, un tileset 32×32, architecture, végétation, éléments interactifs, effets, cartes d'exploration/combat/transition et arène de boss.
- ASHEN_OATH_BOSS_ASSETS.zip : 40 fichiers, sept spritesheets et un metadata.json par boss. Les boss 1 à 4 utilisent des frames 256×256 ; The Last Judgment utilise des frames 384×384.

Les fichiers binaires ne sont pas encore présents dans le dépôt GitHub. Le script scripts/import-ashen-assets.ps1 les installe depuis les deux ZIP et intègre les tilesets externes dans les JSON Tiled afin que Phaser puisse les charger.

Les deux ZIP doivent être placés à la racine du dépôt, puis cette commande doit être exécutée depuis cette racine :

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\import-ashen-assets.ps1
```

Le script installe les cinq dossiers de monde dans client/public/assets/worlds et les cinq dossiers de boss dans client/public/assets/bosses.

### Répartition des boss

| Monde | Salle de boss | Boss |
|---|---|---|
| I — The Forsaken Kingdom | w1-bastion | The Ashen Colossus |
| II — The Blighted Forest | w2-hollow | The Hollow Abomination |
| III — The Sunken Depths | w3-warden | The Fallen Warden |
| IV — The Fallen Cathedral | w4-devourer | The Abyssal Devourer |
| V — The End of Ashes | w5-throne | The Last Judgment |

WorldBossManifest.ts centralise les cinq identités, les salles d'arène, les répertoires d'assets et les dimensions de sprites. WorldLabyrinthLayout.ts associe les 30 salles logiques aux morceaux de cartes Tiled (exploration, combat, transition et arène) ; WorldNetwork.ts reste la source de vérité pour les passages et leurs conditions de déblocage.

**État réel :** l'importeur et les données de placement sont ajoutés au dépôt. Les scènes Phaser n'ont pas encore été raccordées à l'ensemble des cartes Tiled ni aux cinq animations de boss ; il ne faut donc pas considérer les cinq mondes comme déjà jouables à ce stade.
