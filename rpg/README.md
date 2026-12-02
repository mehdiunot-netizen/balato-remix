# RPG fantasy 3D — premier prototype expérimental

Cette branche **ne modifie pas** les autres jeux du dépôt. Le nouveau projet se trouve dans le dossier rpg/.

## Ce qui fonctionne déjà dans cette tranche verticale

- Scène 3D légère : forêt, portail violet, donjon E et Ombres.
- Caméra à la troisième personne, joystick tactile pour iPhone, boutons attaque/pouvoir/esquive, souris/clavier.
- Combat en temps réel : dégâts, PV, vie des ennemis, esquive, cooldowns et endurance.
- Règle d'endurance : elle diminue les dégâts jusqu'à 50 % mais ne ralentit ni mouvements, ni attaques, ni esquives ; régénération après 1,5 s.
- Fenêtre de statut : dix statistiques, compétences obtenues, grades, maîtrise et sélection des compétences actives.
- Catalogue de 30 compétences de base, plus Instinct de Survie, Assimilation et Griffe d'ombre.
- Instinct de Survie : si une Ombre est proche, toutes les compétences possédées gagnent temporairement +1 rang. L'échelle comprend Monarque puis Grand Monarque, sans arrêt artificiel sur le dernier rang nommé.
- Épreuve de donjon : trois Ombres à vaincre puis sortie, récompense et récupération d'un ancien pouvoir à rang variable (E/D/C dans cette démonstration).
- Épreuve d'Assimilation de démonstration : après cinq Ombres vaincues, Griffe d'ombre devient utilisable par le héros. Ce seuil est provisoire et non une règle définitive.
- Pratique des compétences : la maîtrise augmente ; une compétence maîtrisée peut gagner un rang après un exploit de donjon.
- Retour temporel expérimental à la mort : run +1, âge -10 ans avec plancher à 10 ans, puis reconquête des pouvoirs.

## Pour jouer depuis un iPhone

Ce sont des modules JavaScript : l'ouverture du fichier local depuis l'app Fichiers ne suffit pas toujours. Il faut héberger la branche sur un serveur HTTPS, par exemple via **GitHub Pages**.

Sur GitHub : Settings > Pages > Deploy from a branch > sélectionner `chatgpt/rpg-fantasy-prototype` et le dossier `/(root)` > Save. Après publication, la scène se trouve normalement à :

`https://mehdiunot-netizen.github.io/balato-remix/rpg/`

**Attention : cette URL n'est pas annoncée comme active tant que GitHub Pages n'a pas été configuré et déployé.**

Le rendu 3D charge Three.js depuis un CDN public, donc une connexion Internet est nécessaire. Aucun achat ni abonnement n'est requis pour les fichiers.

### Commandes

- iPhone : joystick à gauche, ATTAQUER / POUVOIR / ESQUIVE à droite. Glisser sur la scène pour tourner la caméra. STATUT en haut à gauche.
- Ordinateur : flèches ou WASD/ZQSD, J attaque, K pouvoir, E portail, espace esquive, Tab statut.

Pour la première épreuve, avance jusqu'au portail violet, touche ENTRER, vaincs les trois Ombres et retourne au portail de sortie.

## Portée actuelle et limitations

C'est volontairement une **petite démo jouable**, pas encore le jeu complet. Les 30 compétences sont définies en données, mais seules Frappe concentrée, Pas vif, Analyse, Voile protecteur, Instinct de Survie et Griffe d'ombre disposent d'une interaction propre dans cette version. Certains pouvoirs s'obtiennent seulement après une ou plusieurs victoires en donjon.

Les rangs, seuils, dégâts, taux d'obtention et noms des techniques non encore validés restent provisoires. Ne pas traiter les mécaniques de test comme du canon narratif. Le héros commence à 10 ans, run 2, pour illustrer le début du grand parcours. L'arc de la Tour, Vaelthar, la princesse elfe, les véritables boss, les pouvoirs divins et les scènes à choix ne sont pas encore implémentés.

## Vérification des règles

Dans le dossier `rpg`, exécuter `npm test` (Node.js) pour les tests du moteur indépendant de Three.js.

Fichiers : `index.html`, `style.css`, `game.js`, `systems.js`, `systems.test.mjs`, `package.json`.

## Mode immersif et modèles de personnage

La branche `chatgpt/rpg-jeu-immersif` supprime du champ de vision les textes permanents, les panneaux de site, les titres et les grosses commandes de page. Le jeu garde seulement le joystick tactile, quatre actions, deux jauges et un bouton de statut. Le menu de statut reste volontairement accessible à la demande : il fait partie du monde du jeu.

Le prototype utilise maintenant des **modèles 3D GLB de personnages** à la place des avatars géométriques de secours : `Knight.glb` pour le joueur et `Skeleton_Minion.glb` pour les Ombres. Les modèles viennent de **KayKit Adventurers / KayKit Skeletons**, par Kay Lousberg, sous licence **CC0 1.0**, avec provenance vérifiable dans [PROVENANCE.md](https://github.com/euuuuuuan/hollowmere-public/blob/main/public/models/char/PROVENANCE.md). Ils sont chargés à la demande par le navigateur ; l'ancienne silhouette simplifiée reste une solution de repli quand la connexion ou les téléchargements d'assets échouent.

**Important :** ce prototype continue à fonctionner dans Safari avec Three.js et à charger les modèles depuis un CDN public. « Ne plus ressembler à un site » signifie supprimer l'habillage web de l'interface, pas rendre le projet entièrement hors-ligne. Pour un vrai jeu natif iOS, il faudrait changer ensuite de moteur et de chaîne de distribution. Ce build est encore un prototype stylisé, pas une production 3D réaliste.

## V6 — Monde humain explorable (prototype)

- **Le même lien public** : `https://mehdiunot-netizen.github.io/balato-remix/rpg/jouer.html`, maintenu via la branche `codex/contre-pli-ios`.
- **Ville principale** : environ **900 × 900 unités de jeu** (par convention : 1 unité ≈ 1 m), quartiers central, commerçant, résidentiel, aisé, ancien et industriel, routes, passage piéton, place centrale, fontaine, gare, académie, marché, Guilde et hôpital.
- **32 PNJ** d'ambiance avec prénom, rôle, déplacement simple sur trottoir et dialogues en s'approchant puis en appuyant sur l'action contextuelle.
- **Mini-carte** circulaire pour s'orienter et repérer le portail de donjon et l'entrée vers la forêt.
- **Voyages** : ville ↔ forêt, ville → donjon E → ville, forêt → donjon E → forêt.
- **Découpage des univers** : la ville moderne correspond au monde humain ; la forêt mystérieuse et Vaelthar appartiennent à l'univers fantasy elfique (la forêt actuelle n'est qu'un décor transitoire et **ne représente pas encore le royaume elfique complet**).
- **Commandes** : joystick tactile, action contextuelle, attaque, compétence, esquive, saut ; marche rapide dès que le joystick est poussé loin du centre en ville.
- **Performance visée** : sols et façades groupés en maillages instanciés, lumières limitées ; pas encore de mesures sur iPhone 11 réel.
- **Direction artistique souhaitée** : conserver les références visuelles cinématiques déjà évoquées avec l'utilisateur, sans prétendre que les textures procédurales actuelles atteignent cette qualité. Le prototype de ville reste visuellement simple, et les commerces, hôpital, gare et académie ne possèdent pas encore d'intérieurs, d'interactions métiers ou de systèmes de missions.
- **Limite majeure** : malgré l'apparence d'un jeu, cette version se joue via Safari et charge toujours Three.js depuis un CDN : la connexion est nécessaire au chargement initial. Il n'y a **pas** d'application iOS native.


## V10 — Les Vies du Héros : histoire intégrée au jeu

Le cahier des charges narratif est désormais traduit en **un premier arc jouable**, pas encore en campagne intégrale.

### Déjà présent et jouable

- **Nouveau départ** à 20 ans (première vie) : scène interactive avec un choix avant la première mort, puis réveil à 10 ans et secret de la Fenêtre de statut.
- **Compatibilité anciennes sauvegardes** : les utilisateurs ayant déjà une vie 2+ ne perdent pas leur partie ; un bouton « Chronique des vies » permet de revoir le prologue.
- **Monde elfique** : depuis le passage forestier hors de la ville, dialogue avec le roi Vaelthar (qui ignore le retour temporel du héros), le Cœur de la Forêt éternelle, choix de conservation/examen/remise et effets sur la confiance. La princesse apparaît dans la clairière et reconnaît le chiffre de la bénédiction ; le dialogue canon de la deuxième vie est conservé.
- **Souvenirs multivies** : décisions, premier donjon, rencontres, artefact et événements sont conservés dans le journal ; la confiance avec les habitants est remise à zéro après un retour, car eux n'ont pas vécu la nouvelle ligne temporelle ; la princesse peut avoir des fragments de souvenirs des vies partagées après plusieurs rencontres.
- **Mystères** : traces d'une Tour interdimensionnelle (inaccessible à ce stade), indices de l'observation divine après plusieurs vies ; scène spéciale prévue si le héros atteint la 500e vie.
- **Statistiques** : dix caractéristiques et 30 compétences de base, points attribuables dans la Fenêtre de statut à chaque passage de niveau ; condition secrète de l'anomalie de puissance ×100 récurrente, multiplier de l'âme conservé après un retour.
- **Personnages du monde** : roi et princesse représentés visuellement en 3D comme silhouettes de secours et détectés par l'interaction contextuelle.
- **Sauvegarde locale** dans le navigateur Safari du même iPhone. Les données existantes sous la clé rpg-cite-v9 sont conservées et enrichies avec histoire.

### Pas encore réalisé

La trame complète, un monde elfique immense et son château, la Tour explorable, les autres dimensions, la plupart des sorts et des métiers de PNJ, les véritables modèles cinématiques et le scénario à embranchements complets ne sont **pas encore développés**. Les nouveaux PNJ elfiques sont des silhouettes procédurales, pas des personnages finis. Les scènes de récit utilisent des dialogues interactifs, pas encore des animations de cinéma 3D.

### Tests

Depuis le dossier rpg, lancer npm test pour les règles et le récit. Ces tests couvrent les règles existantes, le prologue, la mémoire des choix, l'artefact, les retours temporels et l'anomalie ×100. La compatibilité et le rendu réels Safari/iPhone 11 restent à vérifier manuellement sur l'appareil.

La diffusion conserve l'URL :
https://mehdiunot-netizen.github.io/balato-remix/rpg/jouer.html


## V12 — Extension réelle du monde ouvert

La région humaine passe d'environ 900 × 900 unités de jeu à **3 600 × 3 600 unités** (convention 1 unité ≈ 1 m). Le quartier quadrillé central passe d'environ **480 m à 960 m de large**, avec des faubourgs peu élevés et des quartiers denses au centre.

- Cinq villages avec habitations, petits jardins et repères : Bourg d'Aubepierre, Hautes-Rives, Village des Cèdres, Vallon des Verriers et Col des Échos.
- Routes nationales et voies de desserte qui relient la cité et ces villages ; le parcours peut se faire à pied.
- Bois regroupés, collines et vallées plus éloignés ; relief partagé par le héros, les routes et les bâtiments.
- Carte générale accessible depuis le bouton de carte en haut du jeu (ou M au clavier), avec repères et sélection d'un objectif sans téléportation ni zoom de caméra.
- Nouveaux détails à hauteur des yeux : appuis de fenêtre, encadrements, volets, enseignes et vitrines dans la ville.
- Pour tenir sur mobile, bâtiments, fenêtres, arbres et mobilier urbain sont regroupés par zones de visibilité. Cela n'est **pas une preuve de performance sur un iPhone 11**, qui reste à tester.

Limites : les villages sont encore des environnements extérieurs simplifiés, sans intérieur de bâtiments ni routines complexes ; la carte est beaucoup plus grande, mais n'est pas encore un monde AAA rempli de quêtes. Les modifications portent uniquement sur le RPG et préservent les autres jeux du dépôt.


## V13 — Forêt elfique réellement explorable et gestion des détails

L'ancien décor elfique de 74 × 74 unités est désormais une forêt de **1 840 × 1 840 unités** avec relief continu (les clairières centrales restent praticables), une végétation répartie en massifs, des chemins qui mènent à la cité sylvestre d'Aeloria (x=310, z=-218), et une rivière animée à l'ouest. Aeloria possède quatorze habitations circulaires et un grand palais-arbre en décor 3D.

- Les déplacements dans la forêt ne sont plus bloqués à ±16 unités. Le personnage, les sauts et la caméra suivent le relief, sans zoom.
- La carte générale et la mini-carte prennent en charge la forêt (sentiers, rivière, Aeloria, retour à la cité et ruines), et la carte humaine garde le portail vers la forêt à sa position réelle.
- Des détails forestiers sont rendus seulement à proximité : groupes d'arbres et végétaux cullés en fonction de la distance ; dans le monde humain, les groupes de maisons, fenêtres et arbres éloignés sont également masqués.
- Les choix narratifs, la rencontre avec Vaelthar et la princesse, les statistiques et les sauvegardes sont préservés.

**Limites honnêtes :** Aeloria est pour le moment une zone extérieure décorée et explorable, pas une ville entièrement simulée avec des intérieurs et des interactions autonomes. Les bâtiments et personnages restent majoritairement procéduraux ; un véritable saut visuel vers les images de référence nécessitera des modèles et textures 3D plus travaillés. Les tests de syntaxe et les vérifications des hauteurs ne remplacent pas un test FPS/Safari sur iPhone 11.


### V13.1 — Aeloria habitée

Huit habitants elfiques aux noms et répliques différents se déplacent à proximité de la cité sylvestre ; ils sont abordables par l'action d'interaction. Ce sont encore des silhouettes 3D simplifiées et non des PNJ dotés d'un véritable emploi du temps complet.


## V14 — Ville vivante et atmosphère du monde

Cette livraison est centrée sur la sensation de monde vivant à hauteur du personnage et l'optimisation mobile, pas sur l'ajout de menus.

- Horloge locale dans le HUD, cycle de **24 minutes réelles pour 24 heures en jeu**, en commençant à 17h30 afin de découvrir rapidement le coucher du soleil. Le temps est sauvegardé avec la partie et s'arrête pendant les scènes de dialogue, la carte et la fenêtre de statut.
- Lumière solaire qui évolue, ambiance plus chaude au crépuscule, brouillard nocturne, ciel étoilé et couches de nuages animés dans la ville. Le ciel elfique affiche la lune et davantage de lucioles après la tombée du jour.
- Les fenêtres éclairées, les lampadaires et l'éclairage du centre-ville changent entre le jour et la nuit. **Quatre lumières locales maximum** sont utilisées près du héros pour les réverbères, afin de préserver les performances du GPU mobile.
- Habitudes simples des PNJ : rues animées de jour ; la plupart des citoyens rentrent chez eux la nuit ; gardes municipaux et quelques voyageurs restent dehors. Les personnages disposent de davantage de variantes de coiffures, chapeaux, sacs et accessoires.
- Ombres de contact douces sous le protagoniste, les elfes et les citadins. Pendant un saut, l'ombre du héros reste au sol et devient plus diffuse.
- Réduction du nombre de détails urbains rendus à grande distance grâce au découpage en lots visibles (façades, vitrines, toitures, routes et mobilier).
- Le donjon garde son éclairage mystérieux, indépendant de l'heure.
- Aucun changement des contrôles, du lien GitHub Pages ou de la clé de sauvegarde existante. Les anciennes sauvegardes sans heure retrouvent simplement l'heure de départ.
- Tests ajoutés dans atmosphere.test.mjs pour vérifier transitions, continuité des 24 heures et robustesse de l'horloge.

**Ce que ce lot ne fait pas encore :** remplacer les géométries simplifiées par des modèles cinématiques et des animations réalistes, implémenter des emplois du temps complets ou valider les performances réelles sur un iPhone 11. Une compilation JavaScript et une publication GitHub Pages réussie ne prouvent pas à elles seules que chaque effet graphique fonctionne sur Safari mobile.
