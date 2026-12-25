# Consignes pour continuer le développement

Ce dépôt contient des jeux WebXR pour **Meta Quest 3**, publiés sur **GitHub Pages**. Lis ce fichier avant toute modification.

## Préférences du propriétaire

- **Langue** : tout en **français**, que ce soit le texte des jeux, les menus ou les explications. Le propriétaire n'est pas développeur : explications courtes et concrètes, sans jargon.
- **Initiative** : il aime qu'on prenne des initiatives et qu'on livre des jeux **complets** (niveaux, progression, menus, sons, vibrations), pas des prototypes vides.
- **Ce qu'il préfère** : les jeux **dynamiques et physiques**. STASE et Lames Néon sont ses préférés, pour leur concept fort et leur action continue. Il apprécie aussi la **réalité mixte** (mode salon).
- **Fluidité** : il a déjà signalé un manque de fluidité. La performance dans le casque passe avant tout (voir plus bas).
- **Contenu original uniquement** : pas de noms, personnages, musiques ou visuels protégés. Les musiques sont **générées par le code** (WebAudio).
- **Livraison** : un fichier par jeu, avec un nom simple sans espaces ni accents (`nom.html`), et ajout du jeu dans `index.html`. Toujours expliquer en quelques lignes comment jouer et ce qui reste incertain dans le casque.

## Règles techniques

- **Un fichier HTML autonome par jeu.** three.js `0.160.0` est chargé par importmap depuis `cdn.jsdelivr.net`. Pas de bundler.
- **Trois modes à prévoir** quand c'est pertinent :
  - « Entrer en VR » (`immersive-vr`, `local-floor`) ;
  - « Mode salon » (`immersive-ar`) ;
  - « Jouer sur ordinateur », un mode souris/clavier qui sert surtout aux tests.
- **Menus 3D** : tuiles en canvas visées au laser du contrôleur et validées à la gâchette. **B / Y** ouvre le menu, **A / X** sert d'action secondaire.
- **Vibrations** via `gamepad.hapticActuators[0].pulse()` pour chaque contact important.
- **Sauvegardes** : `localStorage` avec une clé versionnée (`nomdujeu.v1`), toujours dans un `try/catch`.
- **Confort** : pas de déplacement artificiel forcé. L'interface tête haute doit rester petite. Proposer une option confort quand il y a de la vitesse.

### Performance Quest (prioritaire)

- Ne jamais renvoyer une grande texture canvas à chaque image. Il faut la redessiner à 10–15 Hz au plus, sans mipmaps.
- Réutiliser les `Vector3` et `Quaternion`, sans `new` dans les boucles par image.
- Utiliser `InstancedMesh` dès qu'il y a beaucoup d'objets identiques (balles, particules).
- Plafonner `dt` à 0,05 s. Appeler `renderer.xr.setFoveation(1)`. Garder des matériaux simples (Lambert/Basic) et pas d'ombres portées.
- Libérer (`dispose()`) les géométries et textures créées dynamiquement.

## Structure

```
index.html          page d'accueil (liste des jeux, à mettre à jour à chaque nouveau jeu)
stase.html          fichier autonome, à modifier directement
lames.html          fichier autonome, à modifier directement
archer.html         fichier autonome, à modifier directement
drone.html          fichier autonome, à modifier directement
echo.html  rembobine.html  parade.html  chute.html  ricochet.html  ballet.html  runes.html
                    GÉNÉRÉS : ne pas les modifier à la main
src/kit.js          moteur commun des 7 jeux générés (XR, mains, menus 3D, audio, mode ordinateur)
src/games/<id>.js   code de chaque jeu généré
src/games/<id>.json page d'accueil du jeu (titre, couleurs, textes, illustration SVG)
src/build.py        assemble kit + jeu -> <id>.html à la racine
tools/smoke_test.py test automatique sur ordinateur
```

Pour reconstruire après une modification dans `src/` :

```bash
python3 src/build.py            # les 7 jeux
python3 src/build.py parade     # un seul
```

### Le kit (`src/kit.js`)

Un jeu généré définit `K.accent`, les options `K.deskLook`, `K.deskPitch`, `K.cross`, puis `K.hooks` :

- `menu` et `uiActive` ;
- `update(dt)` et `preRender` ;
- `select(h, down)`, `squeeze(h, down)`, `button(h, k)` (4 = A/X) ;
- `mouse(b, down)`, `key(code, down)`, `look(dx, dy)` ;
- `enter`, `exit`, `desk`.

Il termine par `startKit()`.

Fonctions utiles fournies par le kit :

- textes et menus : `label`, `tile`, `drawTile`, `showPanel`, `showMsg`, `menuTitle`, `menuHelp`, `openMenu` ;
- placement : `placeAtHead`, `placeInFront` ;
- son et vibrations : `sTone`, `sNoise`, `buzz`, `buzzAll` ;
- géométrie : `segDist` (distance entre segments, pour toutes les collisions) ;
- sauvegarde : `loadSave`, `storeSave`.

Chaque main (`hands`) expose : `gripW`, `posW`, `fwdW`, `vel`, `speed`, `side`, `axes`.

## Tester

```bash
pip install playwright && python3 -m playwright install chromium
python3 tools/smoke_test.py              # tous les jeux
python3 tools/smoke_test.py stase.html   # un seul
```

Le test ouvre chaque jeu, lance le mode ordinateur, attend quelques secondes et signale les erreurs JavaScript. Les jeux exposent des crochets de test dans `window.__g`, ou `window.__ln`, `window.__dr`, `window.__arc`, `window.__boxe`, `window.__stase` selon le jeu. Par exemple `window.__g.start(0)` lance le niveau 1.

**Rien n'a encore été vérifié dans un vrai casque.** Les réglages ci-dessous sont les plus susceptibles d'être ajustés :

| Jeu | Réglage à vérifier | Où |
|---|---|---|
| STASE | sensibilité du ralenti, orientation de l'arme en main | `track()` (calcul de `target`), `attach()` (`position.set`) |
| Lames Néon | décalage audio, vitesse minimale de coupe | menu « Décalage », `sp<1.1` dans `updateGame` |
| Archer | distance pour attraper la corde, longueur de traction | `tryDraw` (`.28`), `updateBow` (`(len-.12)/.58`) |
| Drone | sens et sensibilité des joysticks | `readInput()` |
| Écho | fenêtre « sur le temps » (±85 ms) | `onBeat()` |
| Parade | taille de la zone de parade, vitesse d'une parade parfaite | `swept(...,.05)`, `h.speed>1.1` dans `parried` |
| Chute libre | pilotage par inclinaison du corps et des bras | `update`, bloc `if(mode==='vr')` |
| Ricochet | orientation des boucliers sur la manette | création des boucliers (`h.grip.add(s)`), `paddle()` |
| Mage des runes | tolérance du tracé, taille minimale d'une rune, visée assistée | `recognise()` (`.42`, `.07`), `cast()` (angles passés à `aimed`) |
| Mage des runes | distances et tailles en mode salon, fréquence des tirs ennemis | `setup()` (`F`, `FS`), `TYPES` (`every`) |
| Bullet Ballet | sensibilité du temps au mouvement | `update`, calcul de `m` et `target` |

## Idées pour la suite

Ces idées ont déjà été proposées et appréciées. Il n'y a pas d'ordre imposé, mais les jeux dynamiques sont prioritaires.

- **Nouveaux jeux** :
  - Funambule : planche entre deux gratte-ciel ;
  - Ball-trap ;
  - Chef pressé ;
  - Siège : tower defense en réalité mixte sur la table ;
  - Fissure : tentacules qui sortent du sol, en réalité mixte ;
  - Labo de potions ;
  - Mini-golf de salon ;
  - Gravité zéro.
- **Améliorations** :
  - mode salon pour Lames Néon, Écho et Bullet Ballet ;
  - musiques importées (MP3) dans Écho, comme dans Lames Néon ;
  - tableau des records commun sur `index.html` ;
  - prise en charge du suivi des mains (sans manettes) là où c'est naturel (Ricochet, Bullet Ballet).
- **Pour chaque nouveau jeu** : niveaux ou vagues avec progression débloquée, page d'accueil illustrée (SVG), mode ordinateur, crochets de test `window.__g`, ajout dans `index.html` et dans ce fichier.

## Publier une mise à jour

```bash
git add .
git commit -m "Description courte du changement"
git push
```

GitHub Pages se met à jour en 1 à 2 minutes. Garde les mêmes noms de fichiers pour conserver les liens et les sauvegardes des joueurs.
