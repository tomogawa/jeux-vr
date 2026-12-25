# Jeux VR pour Meta Quest 3

Onze jeux WebXR originaux, chacun dans un seul fichier HTML, jouables dans le navigateur du Quest 3 sans installation.

| Fichier | Jeu | Principe |
|---|---|---|
| `stase.html` | STASE | Le temps n'avance que si tu bouges (18 niveaux + infini, mode salon) |
| `lames.html` | Lames Néon | Jeu de rythme à deux sabres, 5 musiques générées + tes MP3 |
| `runes.html` | Mage des runes | Trace des symboles dans l'air pour lancer des sorts (12 niveaux + infini, mode salon) |
| `echo.html` | Écho | Tir rythmique : un tir sur le temps fait double dégâts |
| `rembobine.html` | Rembobine | Boucles de 10 s, ton écho rejoue tes gestes |
| `parade.html` | Parade | Duel à l'épée, parade parfaite = ralenti |
| `ballet.html` | Bullet Ballet | Esquive de chorégraphies de balles, temps lié au mouvement |
| `archer.html` | Archer des tours | Défense de château à l'arc physique |
| `ricochet.html` | Ricochet | Casse-briques 3D avec boucliers |
| `chute.html` | Chute libre | Chute dans une tour, pilotage au corps |
| `drone.html` | Drone de salon | Pilotage de drone en réalité mixte |

`index.html` est la page d'accueil qui liste tous les jeux.

## Mettre en ligne sur GitHub Pages

1. Crée un dépôt **public** sur github.com (par exemple `jeux-vr`).
2. Envoie tout le contenu de ce dossier à la racine du dépôt (glisser-déposer dans « Add file → Upload files », ou `git push`).
3. Dans le dépôt : **Settings → Pages → Branch : `main`, dossier `/ (root)` → Save**.
4. Après 1 à 2 minutes, le site est disponible à l'adresse `https://TON-PSEUDO.github.io/jeux-vr/`.

Avec `git` depuis ce dossier :

```bash
git init
git add .
git commit -m "Jeux VR"
git branch -M main
git remote add origin https://github.com/TON-PSEUDO/jeux-vr.git
git push -u origin main
```

## Jouer

- Dans le casque, ouvre l'adresse du site dans le **navigateur Meta Quest**, choisis un jeu, puis « Entrer en VR » ou « Mode salon ».
- Sur ordinateur, « Jouer sur ordinateur » permet d'essayer chaque jeu à la souris et au clavier.
- La progression est enregistrée dans le navigateur, liée à l'adresse du site.

## Continuer le développement

Lis **`CLAUDE.md`** : il décrit la structure, les conventions, les préférences et les pistes de suite. Il est lu automatiquement par Claude Code si tu ouvres ce dossier avec lui.
