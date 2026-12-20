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

## 3. Ton profil, pour retrouver la même bibliothèque partout

Sans profil, tes livres restent dans le navigateur de chaque appareil. Avec un profil, ils se mettent à jour tout seuls entre ton ordinateur, ton téléphone et ta tablette.

**Une seule fois, sur le premier appareil :**

1. Dans l'application, ouvre **Réglages**, puis **Créer mon profil**.
2. Clique sur **Ouvrir GitHub**. Le formulaire est déjà rempli (nom « Tournepage », sans expiration, autorisation « Gists » seulement). En bas de la page, clique sur **Generate token**, confirme, puis copie la clé.
3. Colle la clé dans l'application, choisis un nom de profil et un mot de passe d'au moins 12 caractères.

**Sur chaque autre appareil :** ouvre l'application, **Réglages**, **Me connecter**, puis le nom du profil et le mot de passe. C'est tout.

La synchronisation se fait à l'ouverture, après chaque changement, au retour du réseau et toutes les 45 secondes tant que l'application est affichée. Sans connexion, tu peux continuer : tout part au retour du réseau. Si tu modifies la même fiche ou la même liste sur deux appareils, la modification la plus récente est gardée.

**À savoir**

- Ton compte GitHub contient alors deux petits fichiers (« gists ») : ne les supprime pas. Leur contenu est chiffré avant l'envoi.
- Le gist du profil est public, sinon tes autres appareils ne pourraient pas le trouver. Son nom est visible, pas son contenu. Choisis donc un mot de passe long et qui ne sert nulle part ailleurs.
- Mot de passe oublié : un appareil encore connecté peut le changer (**Gérer mon profil**). Sinon, personne ne peut le retrouver ; tu peux créer un nouveau profil depuis un appareil qui contient encore tes livres.
- Appareil perdu : supprime la clé « Tournepage » dans GitHub (**Settings**, **Developer settings**, **Fine-grained tokens**), puis donne une nouvelle clé au profil.
- GitHub supprime les clés restées un an sans servir.

Fais quand même une sauvegarde de temps en temps : **Réglages**, puis **Sauvegarder**. Sur iPhone, Safari peut effacer les données d'un site resté longtemps sans visite ; l'installer sur l'écran d'accueil l'évite en grande partie.

## 4. D'où viennent les livres

- **Catalogue général de la BnF** : source principale, mise à jour chaque semaine.
- **Open Library** et **Inventaire.io** : compléments.
- **Google Books** (facultatif) : pratique pour les livres sortis ces dernières semaines. Crée une clé gratuite dans la [console Google Cloud](https://console.cloud.google.com/apis/library/books.googleapis.com) (active « Books API », puis **Identifiants**, **Créer une clé API**). Limite-la à l'API Books et à l'adresse de ton site, puis colle-la dans **Réglages**.

## 5. Personnaliser

- `donnees.js` : les livres utilisés pour les conseils, les prix littéraires, les repères de la pile. Une ligne par élément. Les nouveaux prix s’ajoutent tout seuls : l’application lit une fois par jour la page « Prix littéraires » de l’année sur Wikipédia en français.
- `sagas.js` : le visuel unique de chaque saga (Harry Potter, Dune, Fondation…) et les titres auxquels il s'applique. Une saga de plus = un bloc de plus.
- `etageres.js` : la vue étagères et l'ordre personnalisé de la bibliothèque.
- `bd.js` : les visuels des grandes séries de bande dessinée (Lucky Luke, Tintin, Astérix…).
- `genres.js` : la couverture de chaque genre, pour les livres sans édition dessinée et hors des sagas.
- `themes.js` : les thèmes des grilles de bingo et les livres suggérés pour chacun. Une ligne par thème.
- `couvertures.js` : le dessin de chaque maison d'édition et de chaque collection de poche (papier, cadre, couleurs et place du texte, décor). Ce sont des clins d'œil simplifiés, sans logo. Une maison de plus = un bloc de plus.
- `style.css` : les couleurs sont tout en haut.

Après une modification, envoie le fichier changé sur GitHub de la même façon (**Add file**, **Upload files**). L'application se met à jour à l'ouverture suivante.

## Crédits

Notices : Bibliothèque nationale de France, Open Library, Inventaire.io. Polices : Caprasimo, Onest, GFS Didot, Cinzel et Anton (licence OFL). Lecture des codes-barres : ZXing (licence Apache 2.0).
