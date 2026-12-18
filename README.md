# Tournepage

Mon carnet de lecture : bibliothèque, listes, challenge, statistiques et conseils.
Aucune installation, aucun compte obligatoire : ce sont de simples fichiers, prêts pour GitHub Pages.

## 1. Mettre en ligne sur GitHub Pages (5 minutes, depuis un ordinateur)

1. Décompresse `tournepage.zip`.
2. Sur [github.com](https://github.com), clique sur **+** puis **New repository**. Donne un nom, par exemple `tournepage`, laisse **Public**, puis **Create repository**.
3. Sur la page du dépôt, clique sur **uploading an existing file**. Fais glisser **tout le contenu** du dossier décompressé (les fichiers **et** les dossiers `icones` et `polices`), puis **Commit changes**.
4. Va dans **Settings**, puis **Pages**. Dans **Branch**, choisis `main` et `/ (root)`, puis **Save**.
5. Après une à deux minutes, l'application est à l'adresse `https://TON-PSEUDO.github.io/tournepage/`.

Le dépôt est public, mais il ne contient que l'application. Tes livres et tes notes n'y sont pas.

## 2. L'installer comme une vraie application

- **iPhone, iPad** : ouvre l'adresse dans Safari, bouton Partager, **Sur l'écran d'accueil**.
- **Android** : dans Chrome, menu ⋮, **Ajouter à l'écran d'accueil**.
- **Ordinateur** : dans Chrome ou Edge, icône d'installation à droite de la barre d'adresse.

Elle s'ouvre ensuite même sans connexion. Seule la recherche de livres a besoin d'Internet.

## 3. Tes données

Tout est enregistré dans le navigateur de chaque appareil. Pense à faire une sauvegarde de temps en temps : **Réglages**, puis **Sauvegarder**.
Sur iPhone, Safari peut effacer les données d'un site resté longtemps sans visite : installe l'application sur l'écran d'accueil.

### Retrouver la même bibliothèque sur ordinateur et téléphone (facultatif)

1. Ouvre <https://github.com/settings/tokens/new>.
2. Note : `Tournepage`. Expiration : à ton choix. Coche **uniquement** la case **gist**. Clique sur **Generate token** et copie le jeton (`ghp_…`).
3. Dans l'application : **Réglages**, **Ordinateur et téléphone**, colle le jeton, **Activer**. Fais la même chose sur chaque appareil.

Le jeton reste dans ton navigateur. Ne le mets jamais dans les fichiers du dépôt. La copie est rangée dans un Gist « secret » : il n'est listé nulle part, mais quiconque aurait son adresse exacte pourrait le lire.

## 4. D'où viennent les livres

- **Catalogue général de la BnF** : source principale, mise à jour chaque semaine.
- **Open Library** et **Inventaire.io** : compléments.
- **Google Books** (facultatif) : pratique pour les livres sortis ces dernières semaines. Crée une clé gratuite dans la [console Google Cloud](https://console.cloud.google.com/apis/library/books.googleapis.com) (active « Books API », puis **Identifiants**, **Créer une clé API**). Limite-la à l'API Books et à l'adresse de ton site, puis colle-la dans **Réglages**.

## 5. Personnaliser

- `donnees.js` : les livres utilisés pour les conseils, les prix littéraires, les repères de la pile, les thèmes du bingo. Une ligne par élément.
- `couvertures.js` : le dessin de chaque maison d'édition (papier, cadre, couleurs et place du texte, décor). Ce sont des clins d'œil simplifiés, sans logo. Une maison de plus = un bloc de plus.
- `style.css` : les couleurs sont tout en haut.

Après une modification, envoie le fichier changé sur GitHub de la même façon (**Add file**, **Upload files**). L'application se met à jour à l'ouverture suivante.

## Crédits

Notices : Bibliothèque nationale de France, Open Library, Inventaire.io. Polices : Caprasimo et Onest (licence OFL). Lecture des codes-barres : ZXing (licence Apache 2.0).
