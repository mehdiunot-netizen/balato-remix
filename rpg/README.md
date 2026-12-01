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
