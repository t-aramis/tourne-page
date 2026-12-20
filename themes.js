/* Tournepage : les thèmes des grilles de bingo, rangés par familles.
   Une ligne = famille | thème | critères | titres.
   Critères (séparés par ;) : g genre, p pays, np pas ces pays, a années, l longueur (c, m, l), t envies, r mots du titre, au auteur,
     n auteur jamais lu, e genre jamais lu, pile déjà dans la pile, relu livre aimé, tout n'importe quel livre, prix prix récents, ini initiale du prénom, mots nombre de mots du titre.
   Titres (séparés par ;) : tels quels s'ils sont dans donnees.js, sinon « Titre~Auteur ». Ils s'ajoutent aux livres trouvés par les critères. */
'use strict';
const FAMILLES = { prix: 'Prix et distinctions', epoque: 'Époques', genre: 'Genres', forme: 'Formes et formats', plume: 'Autrices et auteurs', pays: 'Tour du monde', sujet: 'Sujets', decor: 'Décors', titre: 'Titres', perso: 'Personnages', humeur: 'Humeurs', recit: 'Façons de raconter', ecran: 'Écrans et célébrité', vie: 'Dans ta vie de lecteur' };
const THEMES = `
prix|Un prix Goncourt||L’Anomalie; Leurs enfants après eux; Chanson douce; Au revoir là-haut; Veiller sur elle; Houris; La Carte et le Territoire; L’Amant; La Vie devant soi; La Plus Secrète Mémoire des hommes; Vivre vite; La Maison vide
prix|Un prix Renaudot||Jacaranda; D’après une histoire vraie; Les Âmes grises; La Panthère des neiges; Histoire du fils; Chagrin d’école; Les Choses; Voyage au bout de la nuit
prix|Un prix Femina||Triste tigre; La Serpe; Le Lambeau; L’Œuvre au noir; Vol de nuit; Le Rêve du jaguar
prix|Un prix Médicis||La Vie mode d’emploi; Naissance d’un pont; Là où les tigres sont chez eux; Kolkhoze
prix|Un Goncourt des lycéens||Petit pays; D’après une histoire vraie; Charlotte; La Vérité sur l’affaire Harry Quebert; Madelaine avant l’aube; Triste tigre
prix|Un prix Pulitzer||La Route; Beloved; Les Raisins de la colère; Ne tirez pas sur l’oiseau moqueur; Le Vieil Homme et la Mer; Toute la lumière que nous ne pouvons voir; Maus
prix|Écrit par un prix Nobel|au=Camus,Ernaux,Morrison,García Márquez,Hemingway,Steinbeck,Han Kang,Beckett|Les Vestiges du jour~Kazuo Ishiguro; Neige~Orhan Pamuk
prix|Un prix Hugo ou Nebula||Dune; Hypérion; La Main gauche de la nuit; Les Dépossédés; Le Problème à trois corps; Des fleurs pour Algernon
prix|Un Booker Prize||Le Dieu des petits riens; La Végétarienne; Les Vestiges du jour~Kazuo Ishiguro; L’Histoire de Pi~Yann Martel
prix|Une BD primée à Angoulême||Le Combat ordinaire, tome 1; Maus; Persepolis; Quartier lointain; Peau d’homme
prix|Un livre primé récemment|prix|
epoque|Un classique du XIXe siècle|a=1800-1899;g=classique,nouvelles,poesie|
epoque|Un classique du XXe siècle|a=1900-1999;g=classique|
epoque|Écrit avant 1800|a=-3000-1799|L’Odyssée~Homère; Essais~Montaigne; Don Quichotte~Miguel de Cervantès
epoque|Un texte de l’Antiquité||L’Odyssée~Homère; Les Métamorphoses~Ovide; Pensées pour moi-même~Marc Aurèle; Antigone~Sophocle; L’Art d’aimer~Ovide; Médée~Sénèque
epoque|Un texte du Moyen Âge||Yvain ou le Chevalier au lion~Chrétien de Troyes; Perceval ou le Conte du Graal~Chrétien de Troyes; Lais~Marie de France; La Divine Comédie~Dante Alighieri; Le Décaméron~Boccace
epoque|Un livre des Lumières|a=1700-1799|Lettres persanes~Montesquieu; Jacques le Fataliste et son maître~Denis Diderot; Manon Lescaut~Abbé Prévost; Les Confessions~Jean-Jacques Rousseau
epoque|Publié entre les deux guerres|a=1919-1938|
epoque|Un livre des années 1940|a=1940-1949|
epoque|Un livre des années 1950|a=1950-1959|
epoque|Un livre des années 1960|a=1960-1969|
epoque|Un livre des années 1970|a=1970-1979|
epoque|Un livre des années 1980|a=1980-1989|
epoque|Un livre des années 1990|a=1990-1999|
epoque|Un livre des années 2000|a=2000-2009|
epoque|Un livre qui a plus de cent ans|a=-3000-1925|
epoque|Publié avant ta naissance|a=1900-1965|
epoque|Paru cette année|a=Y-Y|
epoque|Paru il y a moins de deux ans|a=Z-Y|
genre|Une BD ou un roman graphique|g=bd,comics|
genre|Un manga|g=manga|
genre|Une pièce de théâtre|g=theatre|
genre|De la poésie|g=poesie|
genre|Un recueil de nouvelles|g=nouvelles|Le K~Dino Buzzati; Fictions~Jorge Luis Borges; Nouvelles orientales~Marguerite Yourcenar; Les Robots
genre|Un polar français|g=polar;p=France|
genre|Un polar venu du froid|g=polar;p=Suède,Islande|Le Bonhomme de neige~Jo Nesbø; Meurtriers sans visage~Henning Mankell
genre|Un roman à énigme|au=Christie,Conan Doyle,Leroux,Simenon|L’Énigme de la chambre 622; Un avion sans elle
genre|Un thriller psychologique||Les Apparences; Shutter Island; Misery; Chanson douce; La Femme de ménage; D’après une histoire vraie; Robe de marié; La Fille du train~Paula Hawkins
genre|De la science-fiction|g=sf|
genre|De la fantasy|g=fantasy|
genre|Une dystopie||1984; Le Meilleur des mondes; Fahrenheit 451; La Servante écarlate; Hunger Games; Le Passeur; Les Furtifs; La Zone du dehors; Silo; La Parabole du semeur
genre|Un récit d’après la fin du monde||La Route; Station Eleven; Malevil; Ravage; Et toujours les Forêts; Le Mur invisible; Silo; La Parabole du semeur
genre|Un roman d’horreur||Ça; Shining; Dracula; Frankenstein; Le Silence des agneaux; Simetierre~Stephen King; La Maison hantée~Shirley Jackson
genre|Un essai ou un documentaire|g=essai,sciences,histoire|
genre|Un livre de sciences ou de nature|g=sciences|
genre|Un livre d’histoire|g=histoire|Les Croisades vues par les Arabes; HHhH
genre|Une biographie ou des mémoires|g=bio|
genre|Un roman historique|g=histo|
genre|Un roman jeunesse ou ado|g=jeunesse|
genre|Une romance|g=romance|Orgueil et Préjugés; Persuasion; La Délicatesse
genre|Un récit de voyage||L’Usage du monde; Dans les forêts de Sibérie; Into the Wild; La Panthère des neiges; Voyage avec un âne dans les Cévennes~Robert Louis Stevenson; En Patagonie~Bruce Chatwin
genre|Une affaire criminelle vraie||L’Adversaire; La Petite Femelle; La Serpe; De sang-froid~Truman Capote; Laëtitia~Ivan Jablonka
genre|Du réalisme magique||Cent ans de solitude; La Maison aux esprits; Kafka sur le rivage; Le Maître et Marguerite; Le Baron perché; Le Rêve du jaguar
genre|Une uchronie ou un voyage dans le temps||22/11/63; Civilizations; Liens de sang; Quartier lointain; Le Maître du Haut Château~Philip K. Dick; La Machine à explorer le temps~H. G. Wells
genre|Un conte, ancien ou revisité||Contes~Charles Perrault; Contes~Hans Christian Andersen; Contes merveilleux~Jacob Grimm; Le Petit Prince; Peau d’homme
genre|Un livre pour mieux vivre|g=psycho|
forme|Moins de 150 pages||La Place; Boule de suif; La Métamorphose; Le Joueur d’échecs; Indignez-vous !; L’Événement; Inconnu à cette adresse~Kathrine Kressmann Taylor; Matin brun~Franck Pavloff
forme|Moins de 200 pages|l=c|
forme|Plus de 500 pages||Les Misérables; Le Comte de Monte-Cristo; Ça; 22/11/63; Anna Karénine; Les Piliers de la terre; Le Nom de la rose; La Horde du Contrevent; La Vérité sur l’affaire Harry Quebert; Là où les tigres sont chez eux; Crime et Châtiment; Pachinko
forme|Un livre à lire en une journée|l=c;t=q|
forme|Le premier tome d’une série|r=tome 1|Les Fiancés de l’hiver; Hunger Games; Le Nom du vent; Les Royaumes du Nord; Alma : Le Vent se lève
forme|Une trilogie à commencer||Hunger Games; Le Problème à trois corps; Les Royaumes du Nord; Au revoir là-haut; Le Pays des autres; Vernon Subutex, tome 1; Le Seigneur des anneaux : La Communauté de l’anneau
forme|Un roman par lettres||Les Liaisons dangereuses; Une si longue lettre; Dracula; Inconnu à cette adresse~Kathrine Kressmann Taylor; Le Cercle littéraire des amateurs d’épluchures de patates~Mary Ann Shaffer; Lettres persanes~Montesquieu; La Couleur pourpre~Alice Walker
forme|Un journal intime, vrai ou inventé||Le Journal d’Anne Frank; Le Horla; Des fleurs pour Algernon; Le Journal d’une femme de chambre~Octave Mirbeau; Le Mur invisible
forme|Un livre avec des images|g=bd,manga,comics|Le Petit Prince; Le Petit Nicolas
forme|Un livre à écouter en audio|t=q;l=m,l|
forme|Dans une autre langue, même un petit||Charlie et la Chocolaterie; Matilda; La Ferme des animaux; Le Vieil Homme et la Mer; Des souris et des hommes; Harry Potter à l’école des sorciers
forme|Un roman en vers ou très poétique||Charlotte; Cahier d’un retour au pays natal; Cyrano de Bergerac; Songe à la douceur~Clémentine Beauvais; L’Écume des jours
forme|Un livre à picorer|g=poesie,nouvelles|Culottées, tome 1; Pensées pour moi-même~Marc Aurèle; La Première Gorgée de bière~Philippe Delerm
plume|Une autrice francophone|t=g;p=France,Belgique,Suisse,Sénégal|
plume|Une autrice étrangère|t=g;np=France,Belgique,Suisse,Sénégal|
plume|Une autrice d’avant 1900|t=g;a=-3000-1900|
plume|Quelqu’un que tu n’as jamais lu|n|
plume|Un premier roman||Bonjour tristesse; Hygiène de l’assassin; Petit pays; La Vraie Vie; Frankenstein; My Absolute Darling; Là où chantent les écrevisses; Conversations entre amis; Le Dieu des petits riens; Ne tirez pas sur l’oiseau moqueur; La Princesse des glaces; Harry Potter à l’école des sorciers
plume|Écrit avant ses 30 ans||Bonjour tristesse; Frankenstein; Le Diable au corps; En finir avec Eddy Bellegueule; Conversations entre amis; Normal People; La Vérité sur l’affaire Harry Quebert; L’Étranger; Les Hauts de Hurlevent
plume|Écrit à deux||De bons présages; Les Vieux Fourneaux, tome 1; Astérix et Cléopâtre; Frieren, tome 1; Watchmen; Le Monde sans fin; Peau d’homme
plume|Publié sous un pseudonyme||La Vie devant soi; 1984; Candide; Le Rouge et le Noir; L’Amie prodigieuse; Le Grand Meaulnes; L’Attentat; Le Malade imaginaire; La Femme de ménage
plume|Un autre livre d’un auteur que tu aimes|aime|
plume|Son unique roman, ou presque||Les Hauts de Hurlevent; Le Portrait de Dorian Gray; L’Attrape-cœurs; Le Grand Meaulnes; Ne tirez pas sur l’oiseau moqueur
plume|Une voix afro-américaine||Beloved; Liens de sang; La Parabole du semeur; La Prochaine Fois, le feu~James Baldwin; Je sais pourquoi chante l’oiseau en cage~Maya Angelou
plume|Une philosophe, un philosophe||Le Deuxième Sexe; Huis clos; Candide; Le Mythe de Sisyphe~Albert Camus; Pensées pour moi-même~Marc Aurèle; La Nausée~Jean-Paul Sartre
plume|Une ou un journaliste||Le Lambeau; Into the Wild; Sorcières; De sang-froid~Truman Capote; Le Quai de Ouistreham~Florence Aubenas
plume|Une plume du Grand Siècle|a=1600-1715|Fables~Jean de La Fontaine; Les Caractères~Jean de La Bruyère
pays|Un auteur d’Afrique|p=Algérie,Sénégal,Guinée,Nigeria|Allah n’est pas obligé~Ahmadou Kourouma; Disgrâce~J. M. Coetzee
pays|Un auteur d’Asie|p=Japon,Chine,Corée du Sud,Inde;g=roman,sf,manga,histo|
pays|Un roman japonais|p=Japon;g=roman|Neige~Maxence Fermine; Je suis un chat~Natsume Sōseki; Pays de neige~Yasunari Kawabata
pays|Un auteur d’Amérique latine|p=Colombie,Chili,Brésil,Mexique|Fictions~Jorge Luis Borges; La Ville et les Chiens~Mario Vargas Llosa
pays|Un auteur italien|p=Italie|Le Nom de la rose; Le Désert des Tartares~Dino Buzzati; Les Huit Montagnes~Paolo Cognetti
pays|Un auteur espagnol ou portugais|p=Espagne|Don Quichotte~Miguel de Cervantès; L’Aveuglement~José Saramago; Le Livre de l’intranquillité~Fernando Pessoa
pays|Un auteur allemand ou autrichien|p=Allemagne,Autriche|Le Liseur~Bernhard Schlink; À l’Ouest, rien de nouveau~Erich Maria Remarque
pays|Un auteur d’Europe de l’Est|p=Tchéquie,Russie,Pologne,Hongrie|
pays|Un classique russe|p=Russie|La Dame de pique~Alexandre Pouchkine; Le Nez~Nicolas Gogol; Les Nuits blanches~Fiodor Dostoïevski
pays|Un auteur du Grand Nord|p=Suède,Islande|Le Vieux qui ne voulait pas fêter son anniversaire~Jonas Jonasson; La Maison de poupée~Henrik Ibsen; La Cloche d’Islande~Halldór Laxness
pays|Un auteur irlandais|p=Irlande|Gens de Dublin~James Joyce; Ce genre de petites choses~Claire Keegan
pays|Un classique britannique|p=Royaume-Uni;g=classique|
pays|Un grand roman américain|p=États-Unis;g=classique,roman|
pays|Un auteur belge|p=Belgique|
pays|Un auteur suisse|p=Suisse|
pays|Un auteur canadien ou québécois|p=Canada|Kukum~Michel Jean; Bonheur d’occasion~Gabrielle Roy; Maria Chapdelaine~Louis Hémon
pays|Un auteur des Caraïbes||Cahier d’un retour au pays natal; Texaco~Patrick Chamoiseau; Gouverneurs de la rosée~Jacques Roumain; Pluie et vent sur Télumée Miracle~Simone Schwarz-Bart; Moi, Tituba sorcière~Maryse Condé
pays|Un auteur du Maghreb|p=Algérie|Le Pain nu~Mohamed Choukri; La Nuit sacrée~Tahar Ben Jelloun; Le Pays des autres
pays|Un auteur du Moyen-Orient|p=Iran,Liban,Israël,Afghanistan|Le Prophète~Khalil Gibran
pays|Un auteur d’Océanie|p=Australie|Les Luminaires~Eleanor Catton; La Garden-Party~Katherine Mansfield
pays|Une langue que tu lis peu|np=France,Belgique,Suisse,Canada,Royaume-Uni,États-Unis,Irlande,Sénégal,Australie,Nigeria,Algérie,Guinée,Liban|
sujet|Une histoire d’amitié||L’Amie prodigieuse; Des souris et des hommes; Le Petit Prince; Tintin au Tibet; Le Grand Meaulnes; Quand sort la recluse~Fred Vargas; L’Ami retrouvé~Fred Uhlman
sujet|Une saga familiale||Cent ans de solitude; La Maison aux esprits; Pachinko; Le Pays des autres; La Maison vide; Héritage; Le Rêve du jaguar; Le Grand Monde
sujet|Un secret de famille||Rien ne s’oppose à la nuit; Histoire du fils; Incendies; Les Oubliés du dimanche; Kolkhoze; Un secret~Philippe Grimbert
sujet|Le deuil, avec douceur||Vivre avec nos morts; Vivre vite; Hamnet; Changer l’eau des fleurs; D’autres vies que la mienne; Oscar et la dame rose
sujet|L’exil ou l’immigration||Americanah; Léon l’Africain; Persepolis; Pachinko; La Petite Fille de Monsieur Linh; Les Raisins de la colère; Petit pays
sujet|La guerre||Au revoir là-haut; La Voleuse de livres; L’Autre Moitié du soleil; Toute la lumière que nous ne pouvons voir; Voyage au bout de la nuit; Si c’est un homme; À l’Ouest, rien de nouveau~Erich Maria Remarque
sujet|La justice ou un procès||Le Procès; Ne tirez pas sur l’oiseau moqueur; Le Dernier Jour d’un condamné; L’Étranger; La Serpe; Douze hommes en colère~Reginald Rose
sujet|Le monde du travail||Stupeur et tremblements; Germinal; Au bonheur des dames; 99 francs; À la ligne~Joseph Ponthus; Le Quai de Ouistreham~Florence Aubenas
sujet|Le corps, la santé, la médecine||Réparer les vivants; Le Lambeau; Le Charme discret de l’intestin; Nos étoiles contraires; La Végétarienne; La Maladie de Sachs~Martin Winckler
sujet|L’écologie ou le vivant||Le Monde sans fin; La Vie secrète des arbres; Croire aux fauves; La Panthère des neiges; Printemps silencieux~Rachel Carson; L’Homme qui plantait des arbres~Jean Giono
sujet|La cuisine et la gourmandise||Les Délices de Tokyo; Le Restaurant de l’amour retrouvé; Charlie et la Chocolaterie; Chocolat~Joanne Harris; Une gourmandise~Muriel Barbery
sujet|La musique||Vernon Subutex, tome 1; Nana, tome 1; Novecento : pianiste~Alessandro Baricco; Tous les matins du monde~Pascal Quignard; L’Écume des jours
sujet|La peinture ou la sculpture||Charlotte; Veiller sur elle; Les Onze; La Part de l’autre; Nymphéas noirs; La Jeune Fille à la perle~Tracy Chevalier; La Carte et le Territoire
sujet|Les livres et les bibliothèques||L’Ombre du vent; Fahrenheit 451; La Voleuse de livres; Si par une nuit d’hiver un voyageur; Comme un roman; Le Nom de la rose; Les Gens heureux lisent et boivent du café
sujet|L’école||Chagrin d’école; Matilda; Claudine à l’école; Stoner; Le Petit Nicolas; Harry Potter à l’école des sorciers; Le Cercle des poètes disparus~N. H. Kleinbaum
sujet|Le sport ou l’effort||Courir~Jean Echenoz; La Petite Communiste qui ne souriait jamais~Lola Lafon; Autoportrait de l’auteur en coureur de fond~Haruki Murakami; Into the Wild; Le Vieil Homme et la Mer
sujet|Les droits des femmes||Le Deuxième Sexe; Une chambre à soi; King Kong théorie; Sorcières; L’Événement; La Servante écarlate; Culottées, tome 1; Réinventer l’amour
sujet|La mythologie||Circé; Le Chant d’Achille; Antigone; Phèdre; L’Odyssée~Homère; Les Métamorphoses~Ovide
sujet|La vieillesse||Les Vieux Fourneaux, tome 1; Les Oubliés du dimanche; Le Vieil Homme et la Mer; Le Vieux qui lisait des romans d’amour; Le Vieux qui ne voulait pas fêter son anniversaire~Jonas Jonasson
sujet|L’adolescence||L’Attrape-cœurs; Leurs enfants après eux; Nos étoiles contraires; Le Diable au corps; Le Blé en herbe; Betty; Le Bleu est une couleur chaude; Normal People
sujet|La mémoire et le temps||Les Années; Du côté de chez Swann; Des fleurs pour Algernon; Le Passeur; Mémoires d’Hadrien; Rue des boutiques obscures~Patrick Modiano
sujet|Le racisme||Ne tirez pas sur l’oiseau moqueur; Beloved; Americanah; Liens de sang; La Prochaine Fois, le feu~James Baldwin; Cahier d’un retour au pays natal
sujet|La foi ou la spiritualité||Vivre avec nos morts; L’Alchimiste; Le Chat du rabbin, tome 1; Trois amis en quête de sagesse; Le Nom de la rose; Siddhartha~Hermann Hesse
sujet|La lutte sociale||Germinal; Les Raisins de la colère; Retour à Reims; Les Luttes et les Rêves; Indignez-vous !; Les Misérables
sujet|Le pouvoir et la politique||1984; La Ferme des animaux; Gagner la guerre; Le Trône de fer, tome 1; Macbeth; Rhinocéros; Le Prince~Nicolas Machiavel
sujet|L’argent et l’ambition||Le Père Goriot; Bel-Ami; Gatsby le Magnifique; Le Rouge et le Noir; Les Choses; 99 francs; Martin Eden
sujet|Un jeu ou un pari||Le Joueur d’échecs; Hunger Games; Le Tour du monde en quatre-vingts jours; La Peau de chagrin; Le Joueur~Fiodor Dostoïevski
decor|Au bord ou au fond de la mer||Vingt mille lieues sous les mers; Le Vieil Homme et la Mer; L’Île au trésor; One Piece, tome 1; Moby Dick~Herman Melville; Pêcheur d’Islande~Pierre Loti
decor|En montagne||Tintin au Tibet; La Panthère des neiges; Les Huit Montagnes~Paolo Cognetti; Premier de cordée~Roger Frison-Roche; Le Mur invisible
decor|Dans la forêt||Dans les forêts de Sibérie; Le Baron perché; La Vie secrète des arbres; Et toujours les Forêts; L’Appel de la forêt; Walden ou la Vie dans les bois~Henry David Thoreau
decor|Dans le désert||Dune; L’Alchimiste; Terre des hommes~Antoine de Saint-Exupéry; Désert~J. M. G. Le Clézio; Le Désert des Tartares~Dino Buzzati
decor|Sur une île||Ils étaient dix; Shutter Island; L’Île au trésor; Robinson Crusoé~Daniel Defoe; Vendredi ou les Limbes du Pacifique~Michel Tournier; Sa Majesté des Mouches~William Golding
decor|À Paris||Notre-Dame de Paris; Le Père Goriot; Zazie dans le métro; L’Élégance du hérisson; Vernon Subutex, tome 1; Au bonheur des dames; Pars vite et reviens tard
decor|À Londres||L’Étrange Cas du docteur Jekyll et de M. Hyde; Mrs Dalloway; Oliver Twist~Charles Dickens; Le Portrait de Dorian Gray; 1984
decor|À New York||L’Attrape-cœurs; Gatsby le Magnifique; Central Park; Trilogie new-yorkaise~Paul Auster; Manhattan Transfer~John Dos Passos
decor|Dans le Sud de la France||Total Khéops; La Gloire de mon père; Le Château de ma mère; Jean de Florette~Marcel Pagnol; Regain~Jean Giono
decor|Dans un village||La Maison vide; Madelaine avant l’aube; Les Âmes grises; Histoire du fils; Nymphéas noirs; Regain~Jean Giono
decor|Dans un train ou sur un bateau||Le Crime de l’Orient-Express; Mort sur le Nil; Le Joueur d’échecs; L’Inconnu du Nord-Express~Patricia Highsmith; La Bête humaine~Émile Zola; L’Histoire de Pi~Yann Martel
decor|Dans un hôtel ou un restaurant||Shining; L’Énigme de la chambre 622; Le Restaurant de l’amour retrouvé; Tant que le café est encore chaud; Un gentleman à Moscou~Amor Towles
decor|Dans une grande maison inquiétante||Rebecca; Les Hauts de Hurlevent; Jane Eyre; Dracula; La Femme de ménage; Le Tour d’écrou~Henry James
decor|Enfermés ensemble||Huis clos; Ils étaient dix; Misery; Silo; Le Journal d’Anne Frank; Shining
decor|En prison ou à l’asile||Le Dernier Jour d’un condamné; Shutter Island; Le Silence des agneaux; Vol au-dessus d’un nid de coucou~Ken Kesey; Papillon~Henri Charrière
decor|Dans l’espace||Hypérion; Seul sur Mars; Projet Dernière Chance; Fondation; Le Guide du voyageur galactique; Dune; Chroniques martiennes
decor|Sous la neige||La Panthère des neiges; Les Royaumes du Nord; Glacé; L’Appel de la forêt; Neige~Maxence Fermine
decor|Dans la jungle ou la savane||Le Vieux qui lisait des romans d’amour; Là où les tigres sont chez eux; Le Livre de la jungle~Rudyard Kipling; Le Lion~Joseph Kessel; Au cœur des ténèbres~Joseph Conrad
decor|Au bord d’un fleuve ou d’un marais||Là où chantent les écrevisses; Un barrage contre le Pacifique; L’Amant; Mort sur le Nil; Les Aventures de Huckleberry Finn~Mark Twain
decor|Dans un château, à la cour||La Princesse de Clèves; Gagner la guerre; Les Fiancés de l’hiver; Les Trois Mousquetaires; Macbeth; Le Trône de fer, tome 1
decor|Dans un monde inventé|g=fantasy|
titre|Une couleur dans le titre|r=bleu,bleue,bleues,rouge,noir,noire,noirs,blanc,blanche,jaune,vert,verte,écarlate,pourpres,grises,gris,violet|
titre|Un lieu dans le titre|r=Paris,Reims,Tokyo,Orient,Nil,Tibet,Sibérie,Pacifique,Kaboul,Londres,Mars,Baskerville,Central Park|
titre|Une ville dans le titre|r=Paris,Reims,Tokyo,Kaboul|Gens de Dublin~James Joyce; Un gentleman à Moscou~Amor Towles
titre|Un prénom dans le titre||Emma; Jane Eyre; Charlotte; Betty; Alex; Martin Eden; Cyrano de Bergerac; Circé; Anna Karénine; Antigone; Phèdre; Matilda; Rebecca; Madelaine avant l’aube
titre|Un animal dans le titre||Les Fourmis; L’Élégance du hérisson; Le Chien jaune; La Planète des singes; Le Chat du rabbin, tome 1; Le Silence des agneaux; La Ferme des animaux; Des souris et des hommes; Le Rêve du jaguar; Là où les tigres sont chez eux; La Panthère des neiges
titre|Un nombre dans le titre||1984; 99 francs; 22/11/63; Trois; Cent ans de solitude; Les Trois Mousquetaires; Vingt mille lieues sous les mers; Ils étaient dix; Les Quatre Filles du docteur March; Les Onze; Fahrenheit 451; Le Problème à trois corps
titre|Un titre d’un seul mot|mots=1|
titre|Un titre de plus de six mots|mots=7|
titre|Un titre en forme de question||Où es-tu ?; Les androïdes rêvent-ils de moutons électriques ?~Philip K. Dick; Aimez-vous Brahms..~Françoise Sagan; Et si c’était vrai…; Qui a tué mon père~Édouard Louis
titre|Le jour, la nuit ou l’aube dans le titre|r=nuit,jour,soir,aube,matin|
titre|Le ciel ou la météo dans le titre|r=vent,neige,neiges,brume,étoile,étoiles,soleil,ciel,nuages,orage,pluie,glacé|
titre|Une fleur ou un arbre dans le titre||Les Fleurs du mal; Changer l’eau des fleurs; Des fleurs pour Algernon; Rosa candida; Le Nom de la rose; Les Fleurs bleues; Nymphéas noirs; La Vie secrète des arbres
titre|Une partie du corps dans le titre|r=cœur,cœurs,main,intestin,peau,oreille,yeux,œil|
titre|La famille dans le titre|r=père,mère,fils,fille,frère,sœur,filles,cousine,famille|
titre|L’amour ou la mort dans le titre|r=amour,amoureux,mort,morts,amant,aimaient|
titre|La vie dans le titre|r=vie,vies,vivre,vivants|
titre|Un lieu de vie dans le titre|r=maison,château,restaurant,papeterie,chambre,hôtel,chocolaterie,école|
titre|Un métier ou un titre de noblesse||Le Comte de Monte-Cristo; Le Petit Prince; La Princesse de Clèves; L’Assassin royal, tome 1; Le Passeur; L’Alchimiste; La Femme de ménage; Les Trois Mousquetaires; Le Poète; Les Carnets de l’apothicaire, tome 1
titre|La même initiale que ton prénom|ini|
titre|Un titre qui te fait sourire||Le Guide du voyageur galactique; Les Gens heureux lisent et boivent du café; Le Charme discret de l’intestin; De bons présages; Le Vieux qui ne voulait pas fêter son anniversaire~Jonas Jonasson; Astérix chez les Bretons
perso|Un enfant raconte||La Vie devant soi; Petit pays; Ne tirez pas sur l’oiseau moqueur; Métaphysique des tubes; Le Petit Nicolas; Oscar et la dame rose; Un sac de billes; La Vraie Vie
perso|Un détective légendaire||Le Chien des Baskerville; Le Crime de l’Orient-Express; Le Chien jaune; L’Homme aux cercles bleus; Le Mystère de la chambre jaune; Debout les morts; La Cité des jarres
perso|Une héroïne qui ne se laisse pas faire||Jane Eyre; Orgueil et Préjugés; Hunger Games; Circé; Betty; Je voulais vivre; Millénium : Les hommes qui n’aimaient pas les femmes; Les Fiancés de l’hiver; La Servante écarlate
perso|Un héros peu recommandable||Le Parfum; Bel-Ami; Arsène Lupin, gentleman-cambrioleur; Gagner la guerre; Les Liaisons dangereuses; Crime et Châtiment; Monsieur Ripley~Patricia Highsmith
perso|Un méchant inoubliable||Le Silence des agneaux; Ça; Dracula; Misery; Les Misérables; Monster, tome 1; Les Liaisons dangereuses
perso|Un animal au premier plan||L’Appel de la forêt; La Ferme des animaux; Blacksad, tome 1; Le Chat du rabbin, tome 1; Les Fourmis; Maus; Croc-Blanc~Jack London; Je suis un chat~Natsume Sōseki
perso|Une personne qui a existé||HHhH; Mémoires d’Hadrien; Charlotte; La Part de l’autre; Hamnet; La Petite Femelle; Culottées, tome 1; Limonov~Emmanuel Carrère
perso|Un écrivain ou une écrivaine||Misery; La Vérité sur l’affaire Harry Quebert; D’après une histoire vraie; La Plus Secrète Mémoire des hommes; Martin Eden; Hygiène de l’assassin; L’Ombre du vent; Le Maître et Marguerite
perso|Un monstre ou une créature||Frankenstein; Dracula; La Métamorphose; Ça; L’Étrange Cas du docteur Jekyll et de M. Hyde; L’Attaque des Titans, tome 1; Le Hobbit
perso|Une sorcière ou un magicien||Circé; Harry Potter à l’école des sorciers; Frieren, tome 1; Les Annales du Disque-monde : La Huitième Couleur; Le Nom du vent; Le Maître et Marguerite; Moi, Tituba sorcière~Maryse Condé
perso|Un robot ou une intelligence artificielle||Les Robots; Klara et le Soleil~Kazuo Ishiguro; Le Guide du voyageur galactique; Hypérion; Les androïdes rêvent-ils de moutons électriques ?~Philip K. Dick
perso|Un duo mémorable||Des souris et des hommes; De bons présages; Le Chien des Baskerville; Astérix et Cléopâtre; Le Chant d’Achille; Don Quichotte~Miguel de Cervantès; Le Vieux qui lisait des romans d’amour
perso|Une bande||Ça; One Piece, tome 1; Les Trois Mousquetaires; La Horde du Contrevent; Ensemble, c’est tout; Les Quatre Filles du docteur March; Le Seigneur des anneaux : La Communauté de l’anneau
perso|Un voleur ou un imposteur||Arsène Lupin, gentleman-cambrioleur; Au revoir là-haut; L’Adversaire; La Voleuse de livres; Le Nom du vent; Monsieur Ripley~Patricia Highsmith
perso|Quelqu’un qui part tout quitter||Into the Wild; Dans les forêts de Sibérie; L’Usage du monde; Le Baron perché; L’Alchimiste; Martin Eden; Le Hobbit
perso|Un personnage solitaire||Le Mur invisible; Seul sur Mars; Stoner; L’Étranger; Le Vieil Homme et la Mer; Kafka sur le rivage; Là où chantent les écrevisses
humeur|Pour rire|t=r|
humeur|Pour frissonner|t=f|
humeur|Pour pleurer un bon coup|t=m;g=roman,histo,jeunesse,romance,nouvelles,sf|
humeur|Pour s’évader|t=e|
humeur|Pour réfléchir|t=x|
humeur|Pour apprendre quelque chose|t=a|
humeur|Impossible à lâcher|t=q;l=m,l|
humeur|Une grande histoire d’amour|t=l|
humeur|Doux comme un plaid||La Papeterie Tsubaki; Tant que le café est encore chaud; Les Délices de Tokyo; Le Restaurant de l’amour retrouvé; Rosa candida; L’Élégance du hérisson; Ensemble, c’est tout
humeur|Une fin qui surprend||Le Meurtre de Roger Ackroyd; Robe de marié; Shutter Island; Nymphéas noirs; Alex; Ils étaient dix; Les Apparences; Un avion sans elle
humeur|Pour se mettre en colère||King Kong théorie; Indignez-vous !; Les Raisins de la colère; Le Dernier Jour d’un condamné; Triste tigre; L’Événement; Les Luttes et les Rêves
humeur|Pour Halloween||Dracula; Frankenstein; Shining; Le Horla; L’Étrange Cas du docteur Jekyll et de M. Hyde; Macbeth; Sorcières
humeur|Pour les longues soirées d’hiver|l=l;t=e|Un chant de Noël~Charles Dickens
humeur|Pour lire au soleil||Bonjour tristesse; La Gloire de mon père; Mort sur le Nil; La Femme de ménage; Le Blé en herbe; L’Amour aux temps du choléra; Central Park
humeur|Absurde et réjouissant||Le Guide du voyageur galactique; Rhinocéros; En attendant Godot; Zazie dans le métro; Les Fleurs bleues; La Métamorphose; L’Arrache-cœur~Boris Vian
humeur|Nostalgique||La Gloire de mon père; Quartier lointain; Les Années; Le Grand Meaulnes; La Ballade de l’impossible; Du côté de chez Swann; Petit pays
recit|Plusieurs voix||La Horde du Contrevent; Le Trône de fer, tome 1; La Plus Secrète Mémoire des hommes; Dracula; Station Eleven; Tandis que j’agonise~William Faulkner; Cartographie des nuages~David Mitchell
recit|Deux époques qui se répondent||Les Oubliés du dimanche; Liens de sang; Elle s’appelait Sarah~Tatiana de Rosnay; 22/11/63; Incendies; L’Ombre du vent
recit|Tout en une journée||Mrs Dalloway; Réparer les vivants; Vingt-quatre heures de la vie d’une femme; Une journée d’Ivan Denissovitch~Alexandre Soljenitsyne; Phèdre
recit|Un livre dans le livre||Si par une nuit d’hiver un voyageur; La Vérité sur l’affaire Harry Quebert; L’Ombre du vent; Misery; La Fille de papier; La Plus Secrète Mémoire des hommes; L’Anomalie
recit|Inspiré d’une histoire vraie||L’Adversaire; Into the Wild; HHhH; La Petite Femelle; Betty; L’Inconnue du quai de Javel
recit|La réécriture d’un classique ou d’un mythe||Meursault, contre-enquête; Circé; Le Chant d’Achille; Antigone; Je voulais vivre; James~Percival Everett
recit|Un narrateur à qui on ne peut pas se fier||Le Meurtre de Roger Ackroyd; Les Apparences; Shutter Island; Le Horla; D’après une histoire vraie; Robe de marié; Les Vestiges du jour~Kazuo Ishiguro
recit|Un texte qui joue avec la langue||Zazie dans le métro; Les Fleurs bleues; L’Écume des jours; La Horde du Contrevent; Voyage au bout de la nuit; La Disparition~Georges Perec; Exercices de style~Raymond Queneau
recit|Une construction étonnante||La Vie mode d’emploi; Si par une nuit d’hiver un voyageur; L’Anomalie; Les Furtifs; La Maison des feuilles~Mark Z. Danielewski; Cartographie des nuages~David Mitchell
recit|Un auteur se raconte||La Promesse de l’aube; L’Amant; La Place; Stupeur et tremblements; Le Lambeau; En finir avec Eddy Bellegueule; Chagrin d’école; Le Château de ma mère
recit|Une satire||Candide; La Ferme des animaux; 99 francs; Les Choses; Le Meilleur des mondes; Cher connard; Le Malade imaginaire
recit|Raconté par la mort, un objet ou un animal||La Voleuse de livres; Je suis un chat~Natsume Sōseki; Mémoires d’un âne~Comtesse de Ségur; Mon nom est Rouge~Orhan Pamuk
recit|Joué sur scène||Cyrano de Bergerac; « Art »; Incendies; Des souris et des hommes; Le Joueur d’échecs; Oscar et la dame rose; Novecento : pianiste~Alessandro Baricco
recit|Une épopée||Le Seigneur des anneaux : La Communauté de l’anneau; Les Trois Mousquetaires; La Horde du Contrevent; Les Piliers de la terre; Dune; L’Odyssée~Homère; Le Comte de Monte-Cristo
ecran|Adapté au cinéma||Au revoir là-haut; Le Nom de la rose; Shining; Le Silence des agneaux; Into the Wild; Orgueil et Préjugés; Le Parfum; Dune; Gatsby le Magnifique; Shutter Island; La Planète des singes; Réparer les vivants
ecran|Adapté en série||La Servante écarlate; Normal People; Le Trône de fer, tome 1; Arsène Lupin, gentleman-cambrioleur; Silo; Station Eleven; Pachinko; L’Amie prodigieuse; La Vérité sur l’affaire Harry Quebert
ecran|Adapté en dessin animé|g=manga|Persepolis; Le Petit Prince; Le Petit Nicolas; Le Chat du rabbin, tome 1; Le Tour du monde en quatre-vingts jours
ecran|Devenu une comédie musicale ou un opéra||Notre-Dame de Paris; Les Misérables; Roméo et Juliette; Le Fantôme de l’Opéra~Gaston Leroux; Carmen~Prosper Mérimée; Charlie et la Chocolaterie; Matilda
ecran|Devenu un jeu vidéo||Le Sorceleur : Le Dernier Vœu; Le Seigneur des anneaux : La Communauté de l’anneau; Dune; L’Attaque des Titans, tome 1; Métro 2033~Dmitri Gloukhovski
ecran|Un classique que tout le monde cite||À la recherche du temps perdu~Marcel Proust; Les Misérables; 1984; Don Quichotte~Miguel de Cervantès; Madame Bovary; Crime et Châtiment; Orgueil et Préjugés; Candide
ecran|Un énorme succès||L’Alchimiste; Harry Potter à l’école des sorciers; Millénium : Les hommes qui n’aimaient pas les femmes; La Femme de ménage; Là où chantent les écrevisses; Changer l’eau des fleurs; Sapiens
ecran|Un succès des réseaux||Jamais plus; La Femme de ménage; Le Chant d’Achille; Normal People; Les Carnets de l’apothicaire, tome 1; Avant toi
ecran|Interdit ou censuré un jour||Madame Bovary; Les Fleurs du mal; 1984; Maus; Persepolis; La Servante écarlate; La Ferme des animaux; Le Maître et Marguerite
ecran|Un livre qu’on lit souvent au lycée||Candide; Germinal; Cyrano de Bergerac; Antigone; L’Étranger; Les Fleurs du mal; La Princesse de Clèves; Alcools; Le Malade imaginaire
ecran|Un livre culte||Le Guide du voyageur galactique; L’Attrape-cœurs; Watchmen; La Horde du Contrevent; Le Maître et Marguerite; Sur la route~Jack Kerouac
vie|Emprunté à la médiathèque|tout|
vie|Trouvé en boîte à livres|tout|
vie|Acheté d’occasion|tout|
vie|Conseillé par ton libraire|tout|
vie|Conseillé par un proche|tout|
vie|Offert par un proche|tout|
vie|Choisi pour sa couverture|tout|
vie|Choisi les yeux fermés|tout|
vie|Oublié dans ta pile|pile|
vie|Une relecture|relu|
vie|Un genre que tu évites|e|
vie|À lire à voix haute|g=poesie,theatre|Contes~Charles Perrault; Fables~Jean de La Fontaine
vie|À lire dans les transports|l=c,m;t=q|
vie|À lire à deux, chacun son exemplaire||L’Anomalie; Normal People; Changer l’eau des fleurs; Ils étaient dix; La Femme de ménage; Le Joueur d’échecs; L’Élégance du hérisson
vie|À offrir après l’avoir lu||Le Petit Prince; La Petite Fille de Monsieur Linh; Les Délices de Tokyo; Le Vieux qui lisait des romans d’amour; Oscar et la dame rose; La Vie devant soi
vie|Un titre que tu repousses depuis longtemps|l=l;g=classique|Ulysse~James Joyce; Guerre et Paix~Léon Tolstoï; Moby Dick~Herman Melville
`.trim().split('\n').map(x => { const [famille, theme, c, t] = x.split('|'); return { famille, theme, criteres: Object.fromEntries(c.split(';').filter(Boolean).map(y => { const i = y.indexOf('='); return i < 0 ? [y, true] : [y.slice(0, i), y.slice(i + 1).split(',')]; })), titres: t.split('; ').map(y => y.trim()).filter(Boolean) }; });
const THEME = new Map(THEMES.map(t => [t.theme, t]));
