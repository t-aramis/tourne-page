/* Tournepage : données embarquées (genres, sélection de livres pour les conseils, prix, repères).
   Tu peux ajouter tes propres livres à SELECTION, une ligne par livre :
   titre|auteur|année de première parution|genre|pays|longueur (c, m, l)|étiquettes
   Étiquettes : r rire, f frisson, e évasion, m émotion, x réflexion, a apprendre, l amour, q se dévore, g autrice */
'use strict';

const GENRES = {
  roman: 'Roman', classique: 'Classique', polar: 'Policier et thriller', sf: 'Science-fiction',
  fantasy: 'Fantasy et fantastique', bd: 'Bande dessinée', manga: 'Manga', comics: 'Comics', jeunesse: 'Jeunesse et ado',
  romance: 'Romance', histo: 'Roman historique', nouvelles: 'Nouvelles et contes', theatre: 'Théâtre',
  poesie: 'Poésie', essai: 'Essai et société', histoire: 'Histoire', bio: 'Récit de vie et biographie',
  sciences: 'Sciences et nature', psycho: 'Psycho et développement personnel', pratique: 'Cuisine, loisirs, pratique',
  art: 'Art et musique', autre: 'Autre'
};

const ENVIES = {
  r: 'Rire', f: 'Frissonner', e: 'M’évader', m: 'Être ému', x: 'Réfléchir', a: 'Apprendre',
  l: 'Une histoire d’amour', q: 'Dévorer d’une traite', g: 'Découvrir une autrice'
};

const SELECTION = `
L’Étranger|Albert Camus|1942|classique|France|c|xq
La Peste|Albert Camus|1947|classique|France|m|xm
Le Petit Prince|Antoine de Saint-Exupéry|1943|jeunesse|France|c|mxe
Vol de nuit|Antoine de Saint-Exupéry|1931|classique|France|c|e
L’Écume des jours|Boris Vian|1947|classique|France|m|lme
Bonjour tristesse|Françoise Sagan|1954|classique|France|c|lqg
Voyage au bout de la nuit|Louis-Ferdinand Céline|1932|classique|France|l|x
Du côté de chez Swann|Marcel Proust|1913|classique|France|l|lx
Madame Bovary|Gustave Flaubert|1857|classique|France|l|lx
L’Éducation sentimentale|Gustave Flaubert|1869|classique|France|l|lx
Germinal|Émile Zola|1885|classique|France|l|xm
Au bonheur des dames|Émile Zola|1883|classique|France|l|lx
Thérèse Raquin|Émile Zola|1867|classique|France|m|fq
Le Rouge et le Noir|Stendhal|1830|classique|France|l|lx
Le Père Goriot|Honoré de Balzac|1835|classique|France|m|mx
La Peau de chagrin|Honoré de Balzac|1831|classique|France|m|fx
Les Misérables|Victor Hugo|1862|classique|France|l|mx
Notre-Dame de Paris|Victor Hugo|1831|classique|France|l|le
Le Dernier Jour d’un condamné|Victor Hugo|1829|classique|France|c|mx
Le Comte de Monte-Cristo|Alexandre Dumas|1846|classique|France|l|eq
Les Trois Mousquetaires|Alexandre Dumas|1844|classique|France|l|erq
Bel-Ami|Guy de Maupassant|1885|classique|France|m|lq
Le Horla|Guy de Maupassant|1887|nouvelles|France|c|fq
Boule de suif|Guy de Maupassant|1880|nouvelles|France|c|xq
Vingt mille lieues sous les mers|Jules Verne|1870|classique|France|l|ea
Le Tour du monde en quatre-vingts jours|Jules Verne|1872|classique|France|m|eq
Candide|Voltaire|1759|classique|France|c|rxq
Les Liaisons dangereuses|Pierre Choderlos de Laclos|1782|classique|France|l|lx
La Princesse de Clèves|Madame de La Fayette|1678|classique|France|m|lg
Le Grand Meaulnes|Alain-Fournier|1913|classique|France|m|lme
Le Diable au corps|Raymond Radiguet|1923|classique|France|c|lq
Claudine à l’école|Colette|1900|classique|France|m|rg
Le Blé en herbe|Colette|1923|classique|France|c|lg
La Gloire de mon père|Marcel Pagnol|1957|bio|France|m|rme
Le Château de ma mère|Marcel Pagnol|1957|bio|France|m|rme
La Promesse de l’aube|Romain Gary|1960|bio|France|l|mr
La Vie devant soi|Romain Gary (Émile Ajar)|1975|roman|France|m|mrq
Un sac de billes|Joseph Joffo|1973|bio|France|m|mq
Le Deuxième Sexe|Simone de Beauvoir|1949|essai|France|l|xag
Mémoires d’une jeune fille rangée|Simone de Beauvoir|1958|bio|France|l|xg
Un barrage contre le Pacifique|Marguerite Duras|1950|classique|France|m|meg
L’Amant|Marguerite Duras|1984|roman|France|c|lg
Les Choses|Georges Perec|1965|roman|France|c|x
La Vie mode d’emploi|Georges Perec|1978|roman|France|l|xr
Zazie dans le métro|Raymond Queneau|1959|classique|France|m|rq
Les Fleurs bleues|Raymond Queneau|1965|classique|France|m|r
La Mort est mon métier|Robert Merle|1952|histo|France|m|xfa
Malevil|Robert Merle|1972|sf|France|l|eqx
Ravage|René Barjavel|1943|sf|France|m|xq
La Nuit des temps|René Barjavel|1968|sf|France|m|lmq
La Planète des singes|Pierre Boulle|1963|sf|France|m|xq
Le Mur invisible|Marlen Haushofer|1963|roman|Autriche|m|xeg
La Cousine Bette|Honoré de Balzac|1846|classique|France|l|x
Moderato cantabile|Marguerite Duras|1958|roman|France|c|lg
Les Années|Annie Ernaux|2008|bio|France|m|xmg
La Place|Annie Ernaux|1983|bio|France|c|mxgq
L’Événement|Annie Ernaux|2000|bio|France|c|xmg
Stupeur et tremblements|Amélie Nothomb|1999|roman|Belgique|c|rqg
Hygiène de l’assassin|Amélie Nothomb|1992|roman|Belgique|c|rfqg
Métaphysique des tubes|Amélie Nothomb|2000|roman|Belgique|c|rxg
L’Élégance du hérisson|Muriel Barbery|2006|roman|France|m|xmg
Oscar et la dame rose|Éric-Emmanuel Schmitt|2002|roman|France|c|mq
La Part de l’autre|Éric-Emmanuel Schmitt|2001|histo|France|l|xq
La Petite Fille de Monsieur Linh|Philippe Claudel|2005|roman|France|c|mq
Les Âmes grises|Philippe Claudel|2003|roman|France|m|mf
Au revoir là-haut|Pierre Lemaitre|2013|histo|France|l|qm
Le Grand Monde|Pierre Lemaitre|2022|histo|France|l|eq
Robe de marié|Pierre Lemaitre|2009|polar|France|m|fq
Alex|Pierre Lemaitre|2011|polar|France|l|fq
HHhH|Laurent Binet|2010|histo|France|l|aq
La Septième Fonction du langage|Laurent Binet|2015|polar|France|l|rx
Civilizations|Laurent Binet|2019|histo|France|l|xe
Chanson douce|Leïla Slimani|2016|roman|France|m|fqg
Le Pays des autres|Leïla Slimani|2020|histo|France|l|emg
Petit pays|Gaël Faye|2016|roman|France|m|mq
Jacaranda|Gaël Faye|2024|roman|France|m|ma
L’Anomalie|Hervé Le Tellier|2020|roman|France|m|qx
Leurs enfants après eux|Nicolas Mathieu|2018|roman|France|l|mx
Vernon Subutex, tome 1|Virginie Despentes|2015|roman|France|l|xrg
King Kong théorie|Virginie Despentes|2006|essai|France|c|xqg
Cher connard|Virginie Despentes|2022|roman|France|m|xrg
Rien ne s’oppose à la nuit|Delphine de Vigan|2011|bio|France|l|mg
D’après une histoire vraie|Delphine de Vigan|2015|roman|France|l|fqg
Changer l’eau des fleurs|Valérie Perrin|2018|roman|France|l|mlqg
Les Oubliés du dimanche|Valérie Perrin|2015|roman|France|l|mlg
Trois|Valérie Perrin|2021|roman|France|l|mqg
La Vraie Vie|Adeline Dieudonné|2018|roman|Belgique|m|fqg
Réparer les vivants|Maylis de Kerangal|2014|roman|France|m|mg
Naissance d’un pont|Maylis de Kerangal|2010|roman|France|m|xg
Veiller sur elle|Jean-Baptiste Andrea|2023|histo|France|l|lmq
Cent millions d’années et un jour|Jean-Baptiste Andrea|2019|roman|France|m|em
Triste tigre|Neige Sinno|2023|bio|France|m|xg
Vivre vite|Brigitte Giraud|2022|bio|France|m|mg
Houris|Kamel Daoud|2024|roman|France|l|mx
Meursault, contre-enquête|Kamel Daoud|2013|roman|Algérie|c|x
La Plus Secrète Mémoire des hommes|Mohamed Mbougar Sarr|2021|roman|Sénégal|l|xe
Une si longue lettre|Mariama Bâ|1979|roman|Sénégal|c|xmg
L’Enfant noir|Camara Laye|1953|bio|Guinée|m|m
Nedjma|Kateb Yacine|1956|roman|Algérie|m|x
Ce que le jour doit à la nuit|Yasmina Khadra|2008|roman|Algérie|l|lm
L’Attentat|Yasmina Khadra|2005|roman|Algérie|m|xq
La Maison vide|Laurent Mauvignier|2025|roman|France|l|mx
La Nuit au cœur|Nathacha Appanah|2025|roman|France|m|mxg
Tropique de la violence|Nathacha Appanah|2016|roman|France|m|fmg
Kolkhoze|Emmanuel Carrère|2025|bio|France|l|am
L’Adversaire|Emmanuel Carrère|2000|bio|France|m|fqx
D’autres vies que la mienne|Emmanuel Carrère|2009|bio|France|m|mx
Le Rêve du jaguar|Miguel Bonnefoy|2024|roman|France|m|em
Héritage|Miguel Bonnefoy|2020|roman|France|m|em
Vivre avec nos morts|Delphine Horvilleur|2021|essai|France|m|mxg
Le Lambeau|Philippe Lançon|2018|bio|France|l|mx
Dans les forêts de Sibérie|Sylvain Tesson|2011|bio|France|m|ex
La Panthère des neiges|Sylvain Tesson|2019|bio|France|m|ex
Les Furtifs|Alain Damasio|2019|sf|France|l|xe
La Horde du Contrevent|Alain Damasio|2004|fantasy|France|l|exm
La Zone du dehors|Alain Damasio|1999|sf|France|l|x
La Carte et le Territoire|Michel Houellebecq|2010|roman|France|l|x
99 francs|Frédéric Beigbeder|2000|roman|France|m|rx
Ensemble, c’est tout|Anna Gavalda|2004|roman|France|l|lmqg
Je voudrais que quelqu’un m’attende quelque part|Anna Gavalda|1999|nouvelles|France|c|mlg
La Délicatesse|David Foenkinos|2009|roman|France|m|lrq
Charlotte|David Foenkinos|2014|bio|France|m|m
Central Park|Guillaume Musso|2014|polar|France|m|fq
La Fille de papier|Guillaume Musso|2010|roman|France|l|lq
La Vérité sur l’affaire Harry Quebert|Joël Dicker|2012|polar|Suisse|l|fq
L’Énigme de la chambre 622|Joël Dicker|2020|polar|Suisse|l|fq
Les Fourmis|Bernard Werber|1991|sf|France|l|aq
Pars vite et reviens tard|Fred Vargas|2001|polar|France|m|frqg
L’Homme aux cercles bleus|Fred Vargas|1991|polar|France|m|frg
Debout les morts|Fred Vargas|1995|polar|France|m|rfg
Glacé|Bernard Minier|2011|polar|France|l|fq
Les Rivières pourpres|Jean-Christophe Grangé|1998|polar|France|l|fq
Nymphéas noirs|Michel Bussi|2011|polar|France|l|fq
Un avion sans elle|Michel Bussi|2012|polar|France|l|fq
Total Khéops|Jean-Claude Izzo|1995|polar|France|m|fm
Le Chien jaune|Georges Simenon|1931|polar|Belgique|c|fq
La Tête d’un homme|Georges Simenon|1931|polar|Belgique|c|fq
Arsène Lupin, gentleman-cambrioleur|Maurice Leblanc|1907|polar|France|m|rqe
Le Mystère de la chambre jaune|Gaston Leroux|1907|polar|France|m|fq
Les Vieux Fourneaux, tome 1|Wilfrid Lupano et Paul Cauuet|2014|bd|France|c|rqx
Persepolis|Marjane Satrapi|2000|bd|Iran|m|amqg
L’Arabe du futur, tome 1|Riad Sattouf|2014|bd|France|c|raq
Les Cahiers d’Esther, tome 1|Riad Sattouf|2016|bd|France|c|rq
Le Monde sans fin|Jean-Marc Jancovici et Christophe Blain|2021|bd|France|m|ax
Astérix chez les Bretons|René Goscinny et Albert Uderzo|1966|bd|France|c|rq
Astérix et Cléopâtre|René Goscinny et Albert Uderzo|1965|bd|France|c|rq
Le Petit Nicolas|René Goscinny et Jean-Jacques Sempé|1960|jeunesse|France|c|rq
Blacksad, tome 1|Juan Díaz Canales et Juanjo Guarnido|2000|bd|Espagne|c|fq
Le Chat du rabbin, tome 1|Joann Sfar|2002|bd|France|c|rx
Culottées, tome 1|Pénélope Bagieu|2016|bd|France|m|arqg
Peau d’homme|Hubert et Zanzim|2020|bd|France|m|rxl
Le Combat ordinaire, tome 1|Manu Larcenet|2003|bd|France|c|mx
La Route, en bande dessinée|Manu Larcenet|2024|bd|France|m|fm
Tintin au Tibet|Hergé|1960|bd|Belgique|c|em
Le Bleu est une couleur chaude|Jul Maroh|2010|bd|France|m|lm
Maus|Art Spiegelman|1986|bd|États-Unis|m|amx
Watchmen|Alan Moore et Dave Gibbons|1987|comics|Royaume-Uni|l|xf
Ulysse et Cyrano|Xavier Dorison, Antoine Cristau et Stéphane Servain|2024|bd|France|m|me
Fullmetal Alchemist, tome 1|Hiromu Arakawa|2001|manga|Japon|c|eqg
One Piece, tome 1|Eiichirō Oda|1997|manga|Japon|c|req
L’Attaque des Titans, tome 1|Hajime Isayama|2009|manga|Japon|c|fq
Monster, tome 1|Naoki Urasawa|1994|manga|Japon|c|fq
Quartier lointain|Jirō Taniguchi|1998|manga|Japon|m|me
Les Carnets de l’apothicaire, tome 1|Natsu Hyūga et Nekokurage|2017|manga|Japon|c|qg
Frieren, tome 1|Kanehito Yamada et Tsukasa Abe|2020|manga|Japon|c|me
Nana, tome 1|Ai Yazawa|2000|manga|Japon|c|lmg
Spy x Family, tome 1|Tatsuya Endō|2019|manga|Japon|c|rq
Les Fiancés de l’hiver|Christelle Dabos|2013|fantasy|France|l|elqg
Le Prince de la brume|Carlos Ruiz Zafón|1993|jeunesse|Espagne|m|fq
L’Assassin royal, tome 1|Robin Hobb|1995|fantasy|États-Unis|l|emg
Le Trône de fer, tome 1|George R. R. Martin|1996|fantasy|États-Unis|l|eq
Le Seigneur des anneaux : La Communauté de l’anneau|J. R. R. Tolkien|1954|fantasy|Royaume-Uni|l|e
Le Hobbit|J. R. R. Tolkien|1937|fantasy|Royaume-Uni|l|erq
Harry Potter à l’école des sorciers|J. K. Rowling|1997|jeunesse|Royaume-Uni|m|eqg
Les Royaumes du Nord|Philip Pullman|1995|jeunesse|Royaume-Uni|l|eq
Les Annales du Disque-monde : La Huitième Couleur|Terry Pratchett|1983|fantasy|Royaume-Uni|m|re
De bons présages|Terry Pratchett et Neil Gaiman|1990|fantasy|Royaume-Uni|l|rq
Le Nom du vent|Patrick Rothfuss|2007|fantasy|États-Unis|l|eq
Gagner la guerre|Jean-Philippe Jaworski|2009|fantasy|France|l|erq
La Passe-miroir : Les Disparus du Clairdelune|Christelle Dabos|2015|fantasy|France|l|elg
Le Sorceleur : Le Dernier Vœu|Andrzej Sapkowski|1993|fantasy|Pologne|m|eqr
Ça|Stephen King|1986|fantasy|États-Unis|l|fq
Shining|Stephen King|1977|fantasy|États-Unis|l|fq
22/11/63|Stephen King|2011|sf|États-Unis|l|qle
Misery|Stephen King|1987|polar|États-Unis|l|fq
Frankenstein|Mary Shelley|1818|classique|Royaume-Uni|m|fxg
Dracula|Bram Stoker|1897|classique|Irlande|l|fe
Le Portrait de Dorian Gray|Oscar Wilde|1890|classique|Irlande|m|xf
L’Étrange Cas du docteur Jekyll et de M. Hyde|Robert Louis Stevenson|1886|classique|Royaume-Uni|c|fq
L’Île au trésor|Robert Louis Stevenson|1883|classique|Royaume-Uni|m|eq
1984|George Orwell|1949|sf|Royaume-Uni|m|xf
La Ferme des animaux|George Orwell|1945|classique|Royaume-Uni|c|xq
Le Meilleur des mondes|Aldous Huxley|1932|sf|Royaume-Uni|m|x
Fahrenheit 451|Ray Bradbury|1953|sf|États-Unis|c|xq
Chroniques martiennes|Ray Bradbury|1950|sf|États-Unis|m|ex
Dune|Frank Herbert|1965|sf|États-Unis|l|ex
Fondation|Isaac Asimov|1951|sf|États-Unis|m|xa
Les Robots|Isaac Asimov|1950|sf|États-Unis|m|xq
Hypérion|Dan Simmons|1989|sf|États-Unis|l|exf
Le Guide du voyageur galactique|Douglas Adams|1979|sf|Royaume-Uni|m|rq
Des fleurs pour Algernon|Daniel Keyes|1966|sf|États-Unis|m|mxq
La Main gauche de la nuit|Ursula K. Le Guin|1969|sf|États-Unis|m|xeg
Les Dépossédés|Ursula K. Le Guin|1974|sf|États-Unis|l|xg
La Servante écarlate|Margaret Atwood|1985|sf|Canada|l|xfg
La Parabole du semeur|Octavia E. Butler|1993|sf|États-Unis|m|xfg
Liens de sang|Octavia E. Butler|1979|sf|États-Unis|l|xqg
Station Eleven|Emily St. John Mandel|2014|sf|Canada|l|meg
Le Problème à trois corps|Liu Cixin|2008|sf|Chine|l|ax
Projet Dernière Chance|Andy Weir|2021|sf|États-Unis|l|arq
Seul sur Mars|Andy Weir|2011|sf|États-Unis|l|arq
Silo|Hugh Howey|2011|sf|États-Unis|l|fq
La Route|Cormac McCarthy|2006|sf|États-Unis|m|mf
Mémoires d’Hadrien|Marguerite Yourcenar|1951|histo|France|m|xag
L’Œuvre au noir|Marguerite Yourcenar|1968|histo|France|l|xag
Le Nom de la rose|Umberto Eco|1980|histo|Italie|l|fa
Les Piliers de la terre|Ken Follett|1989|histo|Royaume-Uni|l|eaq
Le Parfum|Patrick Süskind|1985|histo|Allemagne|m|fq
La Voleuse de livres|Markus Zusak|2005|histo|Australie|l|mq
Toute la lumière que nous ne pouvons voir|Anthony Doerr|2014|histo|États-Unis|l|me
Le Chant d’Achille|Madeline Miller|2011|histo|États-Unis|l|lmg
Circé|Madeline Miller|2018|fantasy|États-Unis|l|eg
Hamnet|Maggie O’Farrell|2020|histo|Irlande|l|mg
Orgueil et Préjugés|Jane Austen|1813|classique|Royaume-Uni|l|lrg
Raison et Sentiments|Jane Austen|1811|classique|Royaume-Uni|l|lg
Emma|Jane Austen|1815|classique|Royaume-Uni|l|lrg
Jane Eyre|Charlotte Brontë|1847|classique|Royaume-Uni|l|lmg
Les Hauts de Hurlevent|Emily Brontë|1847|classique|Royaume-Uni|l|lfg
Rebecca|Daphné du Maurier|1938|classique|Royaume-Uni|l|fqg
Mrs Dalloway|Virginia Woolf|1925|classique|Royaume-Uni|m|xg
Une chambre à soi|Virginia Woolf|1929|essai|Royaume-Uni|c|xg
Gatsby le Magnifique|F. Scott Fitzgerald|1925|classique|États-Unis|m|lm
Le Vieil Homme et la Mer|Ernest Hemingway|1952|classique|États-Unis|c|em
Des souris et des hommes|John Steinbeck|1937|classique|États-Unis|c|mq
Les Raisins de la colère|John Steinbeck|1939|classique|États-Unis|l|mx
À l’est d’Éden|John Steinbeck|1952|classique|États-Unis|l|mq
L’Attrape-cœurs|J. D. Salinger|1951|classique|États-Unis|m|xr
Ne tirez pas sur l’oiseau moqueur|Harper Lee|1960|classique|États-Unis|l|mxg
Martin Eden|Jack London|1909|classique|États-Unis|l|xm
L’Appel de la forêt|Jack London|1903|classique|États-Unis|c|eq
Les Quatre Filles du docteur March|Louisa May Alcott|1868|classique|États-Unis|l|mg
Stoner|John Williams|1965|roman|États-Unis|m|mx
Beloved|Toni Morrison|1987|roman|États-Unis|l|mxg
Betty|Tiffany McDaniel|2020|roman|États-Unis|l|mqg
My Absolute Darling|Gabriel Tallent|2017|roman|États-Unis|l|f
Là où chantent les écrevisses|Delia Owens|2018|roman|États-Unis|l|qelg
Americanah|Chimamanda Ngozi Adichie|2013|roman|Nigeria|l|lxg
L’Autre Moitié du soleil|Chimamanda Ngozi Adichie|2006|histo|Nigeria|l|mag
Tout s’effondre|Chinua Achebe|1958|roman|Nigeria|m|xa
Cent ans de solitude|Gabriel García Márquez|1967|classique|Colombie|l|ex
L’Amour aux temps du choléra|Gabriel García Márquez|1985|roman|Colombie|l|lm
La Maison aux esprits|Isabel Allende|1982|roman|Chili|l|elg
Le Vieux qui lisait des romans d’amour|Luis Sepúlveda|1988|roman|Chili|c|eq
L’Alchimiste|Paulo Coelho|1988|roman|Brésil|c|xeq
L’Ombre du vent|Carlos Ruiz Zafón|2001|roman|Espagne|l|feq
L’Amie prodigieuse|Elena Ferrante|2011|roman|Italie|l|mqg
Si c’est un homme|Primo Levi|1947|bio|Italie|m|xma
Le Baron perché|Italo Calvino|1957|classique|Italie|m|rex
Si par une nuit d’hiver un voyageur|Italo Calvino|1979|roman|Italie|m|xr
Le Joueur d’échecs|Stefan Zweig|1943|nouvelles|Autriche|c|qx
Vingt-quatre heures de la vie d’une femme|Stefan Zweig|1927|nouvelles|Autriche|c|lq
Lettre d’une inconnue|Stefan Zweig|1922|nouvelles|Autriche|c|lmq
La Métamorphose|Franz Kafka|1915|classique|Tchéquie|c|xf
Le Procès|Franz Kafka|1925|classique|Tchéquie|m|x
L’Insoutenable Légèreté de l’être|Milan Kundera|1984|roman|Tchéquie|l|lx
Crime et Châtiment|Fiodor Dostoïevski|1866|classique|Russie|l|xf
Anna Karénine|Léon Tolstoï|1877|classique|Russie|l|lm
Le Maître et Marguerite|Mikhaïl Boulgakov|1967|classique|Russie|l|rex
Le Journal d’Anne Frank|Anne Frank|1947|bio|Pays-Bas|m|mag
Le Grand Cahier|Agota Kristof|1986|roman|Hongrie|c|fqg
Kafka sur le rivage|Haruki Murakami|2002|roman|Japon|l|ex
La Ballade de l’impossible|Haruki Murakami|1987|roman|Japon|l|lm
Le Restaurant de l’amour retrouvé|Ito Ogawa|2008|roman|Japon|m|emg
Les Délices de Tokyo|Durian Sukegawa|2013|roman|Japon|m|mq
La Papeterie Tsubaki|Ito Ogawa|2016|roman|Japon|m|emg
Tant que le café est encore chaud|Toshikazu Kawaguchi|2015|roman|Japon|m|mq
Pachinko|Min Jin Lee|2017|histo|États-Unis|l|maqg
La Végétarienne|Han Kang|2007|roman|Corée du Sud|m|xfg
Le Dieu des petits riens|Arundhati Roy|1997|roman|Inde|l|mg
Les Cerfs-volants de Kaboul|Khaled Hosseini|2003|roman|Afghanistan|l|mq
Ils étaient dix|Agatha Christie|1939|polar|Royaume-Uni|m|fqg
Le Crime de l’Orient-Express|Agatha Christie|1934|polar|Royaume-Uni|m|fqg
Le Meurtre de Roger Ackroyd|Agatha Christie|1926|polar|Royaume-Uni|m|fqg
Mort sur le Nil|Agatha Christie|1937|polar|Royaume-Uni|m|feg
Le Chien des Baskerville|Arthur Conan Doyle|1902|polar|Royaume-Uni|m|fq
Millénium : Les hommes qui n’aimaient pas les femmes|Stieg Larsson|2005|polar|Suède|l|fq
Le Silence des agneaux|Thomas Harris|1988|polar|États-Unis|l|fq
Shutter Island|Dennis Lehane|2003|polar|États-Unis|m|fq
Les Apparences|Gillian Flynn|2012|polar|États-Unis|l|fqg
La Femme de ménage|Freida McFadden|2022|polar|États-Unis|m|fqg
La Princesse des glaces|Camilla Läckberg|2003|polar|Suède|l|fqg
La Cité des jarres|Arnaldur Indridason|2000|polar|Islande|m|f
Le Poète|Michael Connelly|1996|polar|États-Unis|l|fq
Seul le silence|R. J. Ellory|2007|polar|Royaume-Uni|l|fm
Nos étoiles contraires|John Green|2012|jeunesse|États-Unis|m|lmq
Hunger Games|Suzanne Collins|2008|jeunesse|États-Unis|l|eqg
Le Passeur|Lois Lowry|1993|jeunesse|États-Unis|m|xqg
Charlie et la Chocolaterie|Roald Dahl|1964|jeunesse|Royaume-Uni|m|rq
Matilda|Roald Dahl|1988|jeunesse|Royaume-Uni|m|rq
Tobie Lolness|Timothée de Fombelle|2006|jeunesse|France|l|em
Vango|Timothée de Fombelle|2010|jeunesse|France|l|eq
La Rivière à l’envers|Jean-Claude Mourlevat|2000|jeunesse|France|c|eq
Alma : Le Vent se lève|Timothée de Fombelle|2020|jeunesse|France|l|em
Simple|Marie-Aude Murail|2004|jeunesse|France|m|rmg
Cyrano de Bergerac|Edmond Rostand|1897|theatre|France|m|lrm
Le Malade imaginaire|Molière|1673|theatre|France|c|rq
Le Misanthrope|Molière|1666|theatre|France|c|rx
Dom Juan|Molière|1665|theatre|France|c|rx
Phèdre|Jean Racine|1677|theatre|France|c|lm
Antigone|Jean Anouilh|1944|theatre|France|c|xq
Huis clos|Jean-Paul Sartre|1944|theatre|France|c|xq
Rhinocéros|Eugène Ionesco|1959|theatre|France|m|rx
En attendant Godot|Samuel Beckett|1952|theatre|Irlande|c|xr
« Art »|Yasmina Reza|1994|theatre|France|c|rqg
Incendies|Wajdi Mouawad|2003|theatre|Canada|c|mf
Roméo et Juliette|William Shakespeare|1597|theatre|Royaume-Uni|m|lm
Macbeth|William Shakespeare|1623|theatre|Royaume-Uni|c|f
Les Fleurs du mal|Charles Baudelaire|1857|poesie|France|m|xm
Paroles|Jacques Prévert|1946|poesie|France|m|mr
Alcools|Guillaume Apollinaire|1913|poesie|France|c|lm
Les Contemplations|Victor Hugo|1856|poesie|France|l|m
Poésies|Arthur Rimbaud|1895|poesie|France|c|xe
Capitale de la douleur|Paul Éluard|1926|poesie|France|c|l
Cahier d’un retour au pays natal|Aimé Césaire|1939|poesie|France|c|x
Sapiens|Yuval Noah Harari|2011|histoire|Israël|l|aq
Les Croisades vues par les Arabes|Amin Maalouf|1983|histoire|Liban|m|a
Léon l’Africain|Amin Maalouf|1986|histo|Liban|l|ea
Les Identités meurtrières|Amin Maalouf|1998|essai|Liban|c|x
Sorcières|Mona Chollet|2018|essai|Suisse|m|xag
Réinventer l’amour|Mona Chollet|2021|essai|Suisse|m|xg
Retour à Reims|Didier Eribon|2009|essai|France|m|xm
En finir avec Eddy Bellegueule|Édouard Louis|2014|bio|France|m|xmq
Les Luttes et les Rêves|Michelle Zancarini-Fournel|2016|histoire|France|l|ag
Indignez-vous !|Stéphane Hessel|2010|essai|France|c|xq
Comme un roman|Daniel Pennac|1992|essai|France|c|rxq
Au bonheur des ogres|Daniel Pennac|1985|polar|France|m|rq
Chagrin d’école|Daniel Pennac|2007|bio|France|m|rm
La Vie secrète des arbres|Peter Wohlleben|2015|sciences|Allemagne|m|ae
Une brève histoire du temps|Stephen Hawking|1988|sciences|Royaume-Uni|m|a
Cosmos|Carl Sagan|1980|sciences|États-Unis|l|ae
Le Charme discret de l’intestin|Giulia Enders|2014|sciences|Allemagne|m|arg
Poussières d’étoiles|Hubert Reeves|1984|sciences|Canada|m|ae
Croire aux fauves|Nastassja Martin|2019|bio|France|c|xeg
Les Quatre Accords toltèques|Don Miguel Ruiz|1997|psycho|Mexique|c|xq
Trois amis en quête de sagesse|Christophe André, Alexandre Jollien et Matthieu Ricard|2016|psycho|France|l|x
Système 1, système 2|Daniel Kahneman|2011|psycho|États-Unis|l|a
Un rien peut tout changer|James Clear|2018|psycho|États-Unis|m|aq
L’Homme qui voulait être heureux|Laurent Gounelle|2008|psycho|France|c|xq
Into the Wild|Jon Krakauer|1996|bio|États-Unis|m|exq
L’Usage du monde|Nicolas Bouvier|1963|bio|Suisse|l|e
Persuasion|Jane Austen|1817|classique|Royaume-Uni|m|lg
Avant toi|Jojo Moyes|2012|romance|Royaume-Uni|l|lmqg
Les Gens heureux lisent et boivent du café|Agnès Martin-Lugand|2013|romance|France|m|lmqg
Jamais plus|Colleen Hoover|2016|romance|États-Unis|l|lmqg
Où es-tu ?|Marc Levy|2001|romance|France|m|lmq
Et si c’était vrai…|Marc Levy|2000|romance|France|m|lrq
Normal People|Sally Rooney|2018|roman|Irlande|m|lmg
Conversations entre amis|Sally Rooney|2017|roman|Irlande|l|lxg
L’Inconnue du quai de Javel|Philippe Jaenada|2026|roman|France|l|aq
Le Palais|François-Henri Désérable|2026|roman|France|l|e
La Serpe|Philippe Jaenada|2017|polar|France|l|raf
La Petite Femelle|Philippe Jaenada|2015|bio|France|l|am
Les Habitantes|Pauline Peyrade|2026|roman|France|m|xg
Je voulais vivre|Adélaïde de Clermont-Tonnerre|2025|histo|France|l|eg
Madelaine avant l’aube|Sandrine Collette|2024|roman|France|m|mg
Et toujours les Forêts|Sandrine Collette|2020|sf|France|m|fmg
Les Onze|Pierre Michon|2009|histo|France|c|ax
Rosa candida|Auður Ava Ólafsdóttir|2007|roman|Islande|m|mlg
Là où les tigres sont chez eux|Jean-Marie Blas de Roblès|2008|roman|France|l|ex
Histoire du fils|Marie-Hélène Lafon|2020|roman|France|c|mg
`.trim().split('\n').map(l => {
  const [t, a, an, g, pays, lg, tags] = l.split('|');
  return { titre: t, auteur: a, annee: +an, genre: g, pays, longueur: lg, tags };
});

/* Grands prix littéraires récents (titre|auteur|prix|année|éditeur). Les suivants arrivent tout seuls depuis Wikipédia : voir Sources.prix */
const PRIX = `
L’Inconnue du quai de Javel|Philippe Jaenada|Goncourt|2026|Flammarion
Le Palais|François-Henri Désérable|Renaudot|2026|Gallimard
La solitude des professeurs est infinie|Yannick Haenel|Femina|2026|Gallimard
Dans les grandes lignes|Philippe Vasset|Médicis|2026|Flammarion
Je|Lilia Hassaine|Goncourt des lycéens|2026|Gallimard
Le Rappel des oiseaux|Sébastien Lapaque|Académie française|2026|Actes Sud
Les Habitantes|Pauline Peyrade|Livre Inter|2026|Éditions de Minuit
La Maison vide|Laurent Mauvignier|Goncourt|2025|Éditions de Minuit
Je voulais vivre|Adélaïde de Clermont-Tonnerre|Renaudot|2025|Grasset
La Nuit au cœur|Nathacha Appanah|Femina|2025|Gallimard
Kolkhoze|Emmanuel Carrère|Médicis|2025|P.O.L
La Nuit au cœur|Nathacha Appanah|Goncourt des lycéens|2025|Gallimard
Passagères de nuit|Yanick Lahens|Académie française|2025|Sabine Wespieser
Un perdant magnifique|Florence Seyvos|Livre Inter|2025|L’Olivier
Houris|Kamel Daoud|Goncourt|2024|Gallimard
Jacaranda|Gaël Faye|Renaudot|2024|Grasset
Le Rêve du jaguar|Miguel Bonnefoy|Femina|2024|Rivages
Ann d’Angleterre|Julia Deck|Médicis|2024|Seuil
Madelaine avant l’aube|Sandrine Collette|Goncourt des lycéens|2024|JC Lattès
Le Rêve du jaguar|Miguel Bonnefoy|Académie française|2024|Rivages
Aliène|Phœbe Hadjimarkos Clarke|Livre Inter|2024|Éditions du sous-sol
`.trim().split('\n').map(l => { const [titre, auteur, prix, annee, editeur] = l.split('|'); return { titre, auteur, prix, annee: +annee, editeur }; });

/* Rendez-vous qui reviennent chaque année (mois, nom, quand, idée) */
const RDV = [
  [1, 'Les Nuits de la lecture', 'en janvier', 'Une soirée, un livre court, téléphone rangé.'],
  [3, 'Quais du polar, à Lyon', 'au tournant de mars et avril', 'Le bon moment pour sortir un policier de ta pile.'],
  [4, 'Le Festival du livre de Paris', 'au printemps', 'Choisis un auteur vivant que tu n’as jamais lu.'],
  [6, 'Partir en livre', 'au début de l’été', 'Prépare une liste « valise » avant les vacances.'],
  [8, 'La rentrée littéraire', 'à partir de la mi-août', 'Des centaines de romans : choisis-en un seul.'],
  [11, 'La saison des grands prix', 'début novembre', 'Lis un Goncourt, celui de l’année ou un ancien.'],
  [12, 'Les cadeaux de fin d’année', 'en décembre', 'Crée une liste « Idées cadeaux » et offre un livre lu et aimé.']
];

/* Repères pour mesurer la pile, en centimètres */
const REPERES = [
  [3, 'un camembert'], [7.5, 'une boule de pétanque'], [12, 'un pot de moutarde bien garni'], [20, 'une cafetière italienne'],
  [30, 'une bouteille de vin'], [45, 'une assise de chaise'], [60, 'une baguette debout'], [75, 'une table de cuisine'],
  [90, 'un plan de travail'], [110, 'un comptoir de bistrot'], [140, 'un réfrigérateur de studio'], [170, 'une personne debout'],
  [204, 'une porte'], [250, 'un plafond'], [400, 'un abribus et demi']
];


const IDEES_LISTES = ['À emporter en vacances', 'Classiques à rattraper', 'Prix littéraires', 'Idées cadeaux', 'Club de lecture', 'À emprunter à la médiathèque', 'Séries à finir'];

/* Ouvrages très connus, proposés au démarrage pour apprendre tes goûts */
const DEMARRAGE = ['L’Étranger', 'Le Petit Prince', 'Harry Potter à l’école des sorciers', 'La Vérité sur l’affaire Harry Quebert', 'Persepolis', 'Germinal', 'Stupeur et tremblements', 'Au revoir là-haut', 'Sapiens', 'Changer l’eau des fleurs', '1984', 'L’Écume des jours', 'La Femme de ménage', 'Orgueil et Préjugés', 'Astérix et Cléopâtre', 'La Horde du Contrevent', 'Le Comte de Monte-Cristo', 'Dune', 'Petit pays', 'One Piece, tome 1', 'Nymphéas noirs', 'Les Fiancés de l’hiver', 'L’Anomalie', 'La Place', 'Le Crime de l’Orient-Express', 'Shining', 'L’Arabe du futur, tome 1', 'Antigone', 'Là où chantent les écrevisses', 'Le Seigneur des anneaux : La Communauté de l’anneau', 'L’Amie prodigieuse', 'Cyrano de Bergerac', 'Sorcières', 'Ensemble, c’est tout', 'Le Joueur d’échecs', 'Les Fourmis'];

/* Édition de référence de chaque livre de la sélection : elle donne la couverture des conseils et la notice cherchée à la BnF.
   C'est l'édition d'origine en français si sa maison a un dessin, sinon le poche le plus courant.
   Une ligne qui commence par « = » donne le nom d'une maison sans dessin attitré. Les bandes dessinées et les sagas n'en ont pas besoin. */
const EDITEURS = Object.fromEntries(`
gallimard|L’Étranger|La Peste|Le Petit Prince|Vol de nuit|Le Deuxième Sexe|Mémoires d’une jeune fille rangée|Un barrage contre le Pacifique|La Promesse de l’aube|Zazie dans le métro|Les Fleurs bleues|La Place|Les Années|L’Événement|L’Élégance du hérisson|L’Anomalie|Houris|Chanson douce|Le Pays des autres|Charlotte|La Délicatesse|Tropique de la violence|La Nuit au cœur|Rhinocéros|Huis clos|La Mort est mon métier|L’Œuvre au noir|Comme un roman|Au bonheur des ogres|Chagrin d’école|Dans les forêts de Sibérie|La Panthère des neiges|1984|Le Vieil Homme et la Mer|Des souris et des hommes|Les Raisins de la colère|Le Procès|La Métamorphose|L’Insoutenable Légèreté de l’être|L’Amie prodigieuse|Americanah|L’Autre Moitié du soleil|Le Palais|Le Lambeau|Le Dieu des petits riens
grasset|Petit pays|Jacaranda|Vernon Subutex, tome 1|King Kong théorie|Cher connard|HHhH|La Septième Fonction du langage|Civilizations|99 francs|Vivre avec nos morts|Les Identités meurtrières|Je voulais vivre|Le Diable au corps|L’Amour aux temps du choléra|Le Nom de la rose|L’Ombre du vent
seuil|Cent ans de solitude|Le Grand Cahier|En finir avec Eddy Bellegueule|Le Baron perché|Si par une nuit d’hiver un voyageur|Nedjma|Le Poète|Là où chantent les écrevisses|La Ballade de l’impossible|Poussières d’étoiles
minuit|L’Amant|Moderato cantabile|En attendant Godot|La Maison vide|Les Habitantes
actessud|Leurs enfants après eux|Meursault, contre-enquête|Millénium : Les hommes qui n’aimaient pas les femmes|Incendies|Le Mur invisible|Le Problème à trois corps|Silo|Tout s’effondre|La Princesse des glaces|« Art »|Le Charme discret de l’intestin
flammarion|La Carte et le Territoire|L’Inconnue du quai de Javel|Vivre vite|Le Blé en herbe|Une brève histoire du temps|Système 1, système 2
albinmichel|Au revoir là-haut|Alex|Stupeur et tremblements|Hygiène de l’assassin|Métaphysique des tubes|Oscar et la dame rose|La Part de l’autre|Changer l’eau des fleurs|Les Oubliés du dimanche|Trois|Les Fourmis|Sapiens|Ça|Misery|22/11/63|Les Rivières pourpres|Le Silence des agneaux|Toute la lumière que nous ne pouvons voir|Rebecca|Les Délices de Tokyo|Tant que le café est encore chaud
stock|Les Âmes grises|La Petite Fille de Monsieur Linh|Mrs Dalloway|Vingt-quatre heures de la vie d’une femme|Lettre d’une inconnue|Les Piliers de la terre
laffont|La Servante écarlate|Dune|Hypérion|Le Maître et Marguerite|L’Attrape-cœurs|La Main gauche de la nuit|Les Dépossédés|Et si c’était vrai…|Où es-tu ?|Le Prince de la brume
pol|Kolkhoze|L’Adversaire|D’autres vies que la mienne|Triste tigre
fayard|Retour à Reims|Le Chien jaune|La Tête d’un homme|Le Parfum|La Maison aux esprits
calmannlevy|Le Journal d’Anne Frank|Robe de marié|Le Grand Monde
denoel|Voyage au bout de la nuit|Ravage|Chroniques martiennes|Fahrenheit 451|Une chambre à soi|Le Guide du voyageur galactique|Le Petit Nicolas
lattes|Rien ne s’oppose à la nuit|D’après une histoire vraie|Madelaine avant l’aube|Et toujours les Forêts|Les Croisades vues par les Arabes|Léon l’Africain|Un sac de billes
verdier|Les Onze
zulma|Rosa candida|Là où les tigres sont chez eux
mercure|La Vie devant soi
bourgois|Le Seigneur des anneaux : La Communauté de l’anneau|Le Hobbit|Beloved
buchet|Histoire du fils
olivier|La Route|Normal People|Conversations entre amis
folio|Du côté de chez Swann|Madame Bovary|L’Éducation sentimentale|Le Rouge et le Noir|Le Père Goriot|La Peau de chagrin|La Cousine Bette|Les Misérables|Notre-Dame de Paris|Le Dernier Jour d’un condamné|Le Comte de Monte-Cristo|Les Trois Mousquetaires|Bel-Ami|Le Horla|Boule de suif|Candide|Les Liaisons dangereuses|La Princesse de Clèves|Malevil|Réparer les vivants|Naissance d’un pont|Croire aux fauves|Cent millions d’années et un jour|La Horde du Contrevent|La Zone du dehors|Les Furtifs|Gagner la guerre|La Ferme des animaux|Mémoires d’Hadrien|Le Portrait de Dorian Gray|Martin Eden|Anna Karénine|Cyrano de Bergerac|Le Malade imaginaire|Le Misanthrope|Dom Juan|Phèdre|Roméo et Juliette|Macbeth|Paroles
livredepoche|L’Écume des jours|Germinal|Au bonheur des dames|Thérèse Raquin|Vingt mille lieues sous les mers|Le Tour du monde en quatre-vingts jours|Le Grand Meaulnes|Claudine à l’école|La Vie mode d’emploi|La Vraie Vie|La Plus Secrète Mémoire des hommes|Arsène Lupin, gentleman-cambrioleur|Le Mystère de la chambre jaune|Shining|Frankenstein|Dracula|L’Étrange Cas du docteur Jekyll et de M. Hyde|L’Île au trésor|Jane Eyre|Les Hauts de Hurlevent|Gatsby le Magnifique|À l’est d’Éden|Ne tirez pas sur l’oiseau moqueur|L’Appel de la forêt|Les Quatre Filles du docteur March|Le Joueur d’échecs|La Végétarienne|Le Chien des Baskerville|Les Apparences|Seul le silence
pocket|Bonjour tristesse|Les Choses|La Nuit des temps|La Planète des singes|L’Enfant noir|Ce que le jour doit à la nuit|L’Attentat|Central Park|La Fille de papier|Glacé|Nymphéas noirs|Un avion sans elle|Le Meilleur des mondes|La Voleuse de livres|Le Chant d’Achille|Circé|Si c’est un homme|Nos étoiles contraires|La Rivière à l’envers|L’Homme qui voulait être heureux|Les Gens heureux lisent et boivent du café
jailu|Ensemble, c’est tout|Je voudrais que quelqu’un m’attende quelque part|De bons présages|Des fleurs pour Algernon|Stoner|L’Alchimiste|La Femme de ménage|Trois amis en quête de sagesse
hamy|Pars vite et reviens tard|L’Homme aux cercles bleus|Debout les morts
serienoire|Total Khéops
dixhuit|Hamnet|Orgueil et Préjugés|Raison et Sentiments|Emma|Persuasion|Kafka sur le rivage|Les Cerfs-volants de Kaboul|Into the Wild
totem|Betty|My Absolute Darling
points|Le Vieux qui lisait des romans d’amour|La Cité des jarres|La Serpe|La Petite Femelle
babel|Crime et Châtiment
ecoledesloisirs|Le Passeur|Simple
foliojunior|Charlie et la Chocolaterie|Matilda|Tobie Lolness|Vango|Alma : Le Vent se lève
poesie|Les Fleurs du mal|Alcools|Les Contemplations|Poésies|Capitale de la douleur
=de Fallois|La Gloire de mon père|Le Château de ma mère|La Vérité sur l’affaire Harry Quebert|L’Énigme de la chambre 622
=L’Iconoclaste|Veiller sur elle
=Les Arènes|La Vie secrète des arbres
=Le Serpent à plumes|Une si longue lettre
=Rivages|Le Rêve du jaguar|Héritage|Station Eleven|Shutter Island
=Bragelonne|Le Nom du vent|Projet Dernière Chance|Seul sur Mars
=Au diable vauvert|La Parabole du semeur|Liens de sang
=Picquier|Le Restaurant de l’amour retrouvé|La Papeterie Tsubaki
=Charleston|Pachinko
=Le Masque|Ils étaient dix|Le Crime de l’Orient-Express|Le Meurtre de Roger Ackroyd|Mort sur le Nil
=La Table ronde|Antigone
=Présence africaine|Cahier d’un retour au pays natal
=Zones|Sorcières|Réinventer l’amour|Les Luttes et les Rêves
=Indigène|Indignez-vous !
=Mazarine|Cosmos
=Jouvence|Les Quatre Accords toltèques
=Larousse|Un rien peut tout changer
=Payot|L’Usage du monde
=Milady|Avant toi
=Hugo|Jamais plus
`.trim().split('\n').map(l => { const [k, ...t] = l.split('|'); return [k, t]; }));
