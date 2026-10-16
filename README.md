# L'Alchimiste — Les Éclats de l'Aube

Un **jeu d'aventure narratif en 2D entièrement jouable**, imaginé autour de Santiago, un jeune voyageur qui cherche sa propre voie. Le thème du voyage intérieur fait librement écho à *L'Alchimiste* de Paulo Coelho, mais **l'intrigue, les dialogues, les personnages secondaires, les lieux, les énigmes et les illustrations de ce jeu sont originaux**. Il ne reproduit pas le texte du roman et ne constitue pas une adaptation officielle.

## Jouer

**Méthode 1 — Python (sans installation de bibliothèque)**

```bash
python jouer.py
```

Le navigateur s'ouvre à l'adresse `http://127.0.0.1:8000/`.

**Méthode 2 — Serveur statique quelconque**

```bash
python -m http.server 8000
```

Puis ouvrir `http://localhost:8000/` dans le navigateur. L'ouverture du fichier `index.html` directement par double clic peut bloquer les modules JavaScript selon le navigateur : privilégier le serveur local.

**Méthode 3 — Hébergement statique**

Publier l'intégralité du dossier à la racine de **GitHub Pages, Netlify, Vercel**, ou de n'importe quel serveur HTTP(S) qui sait servir des fichiers `.mjs` avec un type MIME JavaScript. Le jeu ne requiert ni base de données, ni API, ni compte.

Sur GitHub Pages : **Settings → Pages → Deploy from a branch → `main` → `/ (root)`** (si Pages est disponible pour le dépôt). Le lien du jeu, une fois publié, suivra normalement la forme `https://evenson0.github.io/Lalchimiste/`. Cette adresse n'est **pas** garantie fonctionnelle avant l'activation effective de Pages.

## Le jeu

- **7 chapitres** et 7 environnements illustrés (collines, port, cité de verre, dunes, oasis, observatoire, sanctuaire).
- **Déplacements en 2D** par clavier, clic vers destination et pavé tactile.
- **Rencontres interactives**, dialogues et choix donnant différentes qualités au voyageur : courage, écoute, bonté.
- **Inventaire** avec une boussole, des artefacts et des ressources ; troc et coût de traversée.
- **Quatre énigmes** : suite mathématique, rotation de la rose des vents, mémorisation de symboles et orientation de miroirs.
- **Désert** : eau et énergie à gérer, campement pour récupérer. Aucune mort permanente.
- **Sept secrets à trouver**, **huit succès**, journal automatique, atlas, progression, indices.
- **Trois fins différentes** : exploration, transmission des savoirs ou refuge solidaire.
- **Sauvegarde automatique** dans le stockage local du navigateur ; reprise possible au prochain lancement sur le même navigateur.
- **Son optionnel** généré directement par Web Audio, sans fichiers ou bibliothèques externes.
- **Support hors ligne facultatif** via service worker après une première visite sur un hébergement HTTPS (ou `localhost`).

Une partie principale peut être achevée sans trouver les sept éclats facultatifs. Aucune connexion Internet n'est nécessaire une fois les fichiers chargés et les ressources mises en cache.

### Commandes

| Action | Clavier | Souris / mobile |
|---|---|---|
| Se déplacer | Flèches, ZQSD ou WASD | Cliquer sur le sol / pavé directionnel |
| Interagir à proximité | E, barre d'espace | Cliquer sur un personnage ou utiliser « Rencontres » |
| Carte des régions | M | Onglet « Carte » |
| Carnet | J | Onglet « Journal » |
| Inventaire | I | Onglet « Sac » |
| Fermer dialogue | Échap | Croix ou fond du dialogue |

Cliquer sur un objet de la carte ou sur sa carte de rencontre fait **marcher automatiquement Santiago** jusqu'à lui, puis ouvre la conversation lorsqu'il arrive à proximité.

### Fil de la quête principale

Parler à Alma → récupérer la toison auprès de Tomas → l'échanger au port → payer la traversée → résoudre l'énigme du prisme → retrouver la bonne direction du vent → mémoriser les symboles de l'oasis → aligner les miroirs → choisir une fin au sanctuaire.

Les énigmes peuvent être rejouées sans limite jusqu'à la bonne solution. Les ressources du désert ne bloquent jamais définitivement la progression.

## Structure

```text
index.html                 Page du jeu, interface et fenêtre d'accueil
style.css                  Design responsive et accessibilité
favicon.svg                Emblème original
icons/                     Icônes PWA
manifest.webmanifest       Métadonnées d'installation
service-worker.js          Cache hors ligne facultatif
jouer.py                   Lanceur local Python sans dépendances
src/world.mjs              Régions, personnages, objets et énigmes
src/game.mjs               Moteur de progression pur et sauvegarde
src/renderer.mjs           Dessin procédural 2D (Canvas)
src/app.mjs                Contrôles, interface, dialogues, audio
package.json               Scripts de vérification
tests/game.test.mjs         Tests automatisés du moteur
.github/workflows/quality.yml Contrôle continu des commits
```

Les anciens fichiers Python vides `personnage.py` et `environement.py` étaient des ébauches non implémentées ; ils ont été remplacés par cette architecture jouable et par `jouer.py`.

## Vérifier la qualité

Node.js 20+ suffit, **aucune installation npm n'est requise** :

```bash
npm run check
```

Le moteur est testé de bout en bout, jusqu'aux **trois fins**, avec notamment les restrictions des régions, le troc, les mauvaises réponses, les ressources, les secrets et la validation des sauvegardes. Une action GitHub lance les tests à chaque push et pull request.

Les essais manuels réalisés incluent une partie complète dans Chromium, l'ouverture des dialogues et énigmes, ainsi qu'une vérification de la mise en page sur mobile. Ils ne constituent pas une couverture exhaustive de tous les navigateurs.

## Données et confidentialité

Le jeu fonctionne **sans suivi analytique, publicité, compte ni appel à un service distant**. La sauvegarde (`localStorage`) est uniquement conservée sur l'appareil du joueur, quand l'accès au stockage est autorisé. Effacer les données locales du site supprime la progression. Il n'y a actuellement aucun mécanisme de synchronisation de sauvegarde entre appareils.

## Attribution et licence

© 2026 — Projet personnel original. Aucun texte ni illustration tiré du livre n'est distribué ici, aucune affiliation ou autorisation de l'auteur ou de l'éditeur n'est revendiquée. Les éléments originaux sont protégés par défaut en l'absence de licence explicite : leur présence dans un dépôt ne constitue pas une autorisation de réutilisation commerciale.