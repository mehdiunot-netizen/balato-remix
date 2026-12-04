# Les Vies du Héros : canon et suivi du RPG
Mise à jour : 3 décembre 2026. Ce dossier ne concerne que le RPG sous `rpg/`, pas les autres jeux du dépôt.

## Piliers narratifs validés
- RPG de fantasy moderne en 3D. La cité humaine mêle habitants, androïdes, Guilde et Chasseurs; des portails mènent vers des mondes, des donjons et la Tour.
- Au début, le héros a **dix ans**, sans fenêtre de statut. Il explore le marché, l'hôpital, la Guilde; ses choix influencent son caractère, ses relations et les scènes futures.
- **Son père est Chasseur. Il le perd durant l'irruption de la magie**, lors de la catastrophe de la faille au-dessus de la cité. Ce deuil est un événement fondateur, quel que soit son choix immédiat.
- La première apparition de la magie se produit pendant l'enfance : les dispositifs électroniques s'éteignent, le ciel se déchire, des racines surnaturelles apparaissent. Une rune secrète peut murmurer le nom de Vaelthar.
- Le joueur peut jouer **une run entière en restant enfant**, avec commerce, équipement, Guildes, combats, portails et donjons, sans passage forcé à vingt ans. Il peut aussi choisir de grandir.
- La mort renvoie le héros dix ans dans le passé, en conservant ses souvenirs et en devant reconquérir ses capacités. **Revenir avant la catastrophe implique que son père est encore vivant à cette date**, tandis que le héros se souvient l'avoir perdu. Les tentatives éventuelles de changer cet événement ne sont pas encore scénarisées. **Sauver son père ne provoque pas automatiquement de conséquence cosmique ou de catastrophe ailleurs** : l'effet de base est simple et humain, son père reste vivant dans cette vie. Cela change leur quotidien, leurs dialogues, les souvenirs du héros et leur relation. Toute autre conséquence doit résulter naturellement d'actions précises du joueur, et non d'une punition artificielle.
- Dans la branche adulte existante, à vingt ans, une créature sort d'un portail, le héros meurt et revient à dix ans. Une première mort en pleine enfance peut aussi déclencher la boucle.
- La **fenêtre de statut buggée** n'apparaît qu'après le premier retour temporel. Elle est normalement invisible aux autres. Les divinités observatrices et leur rapport à cette anomalie sont le cœur de l'intrigue.
- Plusieurs vies, embranchements, conséquences, rencontres et secrets : le joueur doit pouvoir explorer des possibilités très diverses. La **Chronique des vies** révèle/rejoue seulement les cinématiques réellement découvertes.
- La Tour relie des mondes et sert de théâtre aux combats de Chasseurs et de créatures sous le regard des divinités. Son grand conflit et le sens exact du bug demeurent volontairement mystérieux.

## Personnages et relations
- **Le héros** : faible au départ, mais susceptible de dépasser les plafonds ordinaires grâce aux retours et au bug.
- **Le père du héros** : Chasseur, perdu lors de la première irruption magique. Son nom, ses capacités exactes et les circonstances détaillées de sa perte restent à écrire.
- **Branche où le père est sauvé** : avec les monstres désormais présents, il est inquiet pour son fils et hésite à le laisser sortir, mais il ne le prive pas automatiquement de liberté. Il finit par lui dire : « Vas-y… mais doucement. » Il peut recommander de rester prudent, de revenir avant la nuit ou de prévenir en cas de danger. Ce sont des dialogues et conséquences familiales, pas un verrou artificiel empêchant le joueur d'explorer. Cette branche est **validée en conception, mais pas encore implémentée dans le jeu**.
- **La mère** : la relation familiale subsiste à travers les vies. Après énormément de retours, elle peut percevoir que son enfant porte des souvenirs impossibles.
- **Vaelthar** : roi elfe de la forêt éternelle; il rencontre le héros inconscient. Le Cœur de la Forêt éternelle peut lui être confié, montré ou conservé.
- **La princesse elfique** : guerrière puissante à la magie des racines et au sabre invoqué; indépendante des choix du héros, pas une romance automatique. Elle peut percevoir le chiffre des vies et, selon les relations vécues, retrouver des fragments de souvenirs.
- **Les divinités observatrices** : elles peuvent découvrir que le héros contourne les règles de leurs mondes. Aucune explication définitive de l'anomalie n'est encore validée.

## Règles de gameplay validées en conception
- À **chaque niveau**, exactement **un point libre** : soit **+1** à une statistique, soit **+1 rang** à une compétence.
- Récompense distincte : **100 crédits de la boutique buggée par créature tuée**. Cette boutique permet d'acheter des compétences de certains êtres; ce ne sont pas les pièces utilisées chez les marchands du monde.
- Les objets et armes s'achètent avec la monnaie du monde; l'équipement dépend de la **Force**, pas de l'âge. Une arme trop lourde peut être conservée jusqu'à pouvoir être équipée. L'arme portée est perdue à la mort.
- Compétence **Instinct de Survie** : lorsque le héros est en état d'alerte, toutes ses compétences gagnent temporairement un rang.
- **Assimilation/acquisition** : le héros peut accéder aux pouvoirs d'autres créatures et Chasseurs sous conditions et épreuves à détailler.
- Au seuil exceptionnel niveau 100 + statistiques et compétences au maximum, le bug de statut provoque une nouvelle boucle de progression dont les points deviennent plus puissants (multiplicateur ×100); la logique exacte du seuil doit rester cohérente entre design et code.
- Grades de Chasseurs jusqu'à S et exceptionnellement Monarque, Grand Monarque, Archimonarque; les rangs des capacités récupérées à une nouvelle vie ne sont pas garantis.
- Une bénédiction peut protéger le héros au moment d'un coup autrement létal, selon les règles de design à finaliser.

## État technique connu le 3 décembre 2026
- Fichier jouable principal sur `main` : `rpg/jouer.html` (version HTML autonome, avec scène WebGL/Three.js et système narratif).
- Le code contient 13 séquences de la Chronique, principalement **narratives**, et une séquence **3D temps réel de 12,5 s** pour l'irruption de la magie.
- Au 3 décembre, la perte du père a été intégrée dans les dialogues et légendes de cette cinématique, le prologue, la transition adulte, le journal et les retours temporels.
- **Important** : le père n'a pas encore son personnage 3D animé dans la scène; sa perte est actuellement racontée par les légendes et les textes. La mise en scène 3D complète reste à produire.
- Le commerce des armes et la vie libre à dix ans sont présents dans le code. L'achat de compétences par crédits et l'allocation exacte du point libre commun **ne sont pas encore confirmés comme implémentés** : ne pas confondre conception validée et réalisation.
- Aucune vérification de performance réelle sur l'iPhone ni de la dernière publication Pages n'est affirmée par ce document.
- Garder les branches de travail, les anciennes pages et les versions publiées distinctes; ne pas annoncer une fonctionnalité comme livrée sur iPhone sans vérification.

## Priorités de développement
1. Mettre réellement en scène le père Chasseur dans la cinématique 3D de l'irruption de la magie.
2. Tester la lecture de la scène et les sauvegardes sur l'iPhone, puis confirmer le déploiement Pages.
3. Implémenter les crédits de la fenêtre buggée, la boutique spéciale et le point libre partagé stats/compétences.
4. Écrire les conséquences familiales jouables du sauvetage du père lors des runs suivantes, sans forcer de catastrophe mondiale ni retirer au joueur sa liberté.
5. Approfondir la Tour, les divinités, les nombreuses vies et les conséquences des choix sans dévoiler tous les secrets dès le prologue.

## Fin du jeu : arbre des vies découvertes et inconnues (validé le 4 décembre 2026)
- Le RPG doit être **à la fois une aventure librement vécue et un récit mis en scène par de vraies cinématiques 3D** : ni film purement passif, ni simple arbre de dialogues.
- **Avant la véritable fin**, la Chronique des vies ne révèle que les scènes et cinématiques réellement vécues; les chemins secrets non découverts ne sont pas dévoilés prématurément.
- **À la véritable fin de l'histoire** (pas à chaque mort ni retour dans le temps), le joueur débloque un **arbre global des embranchements**, qui représente **toutes les branches du jeu**, celles explorées comme celles jamais explorées.
- **Branches découvertes : cases visibles et actives**, avec leurs scènes, choix, conséquences et cinématiques vécues consultables ou rejouables.
- **Branches jamais découvertes : cases grisées**, non activées, sans scène, détail narratif, solution ou cinématique dévoilée. Leur place et leurs connexions dans l'arbre deviennent visibles à la fin, mais leur contenu reste à découvrir en jouant; les cases peuvent porter un titre générique ou « ??? ».
- Les états découvert/non découvert sont sauvegardés entre les vies. Le joueur peut continuer ou recommencer pour explorer de nouvelles branches et dégriser progressivement les cases.
- **Statut : règle de conception confirmée, non implémentée ni vérifiée sur iPhone**. L'arbre réel doit être dérivé des embranchements existants et de ceux que les futurs arcs ajouteront, sans inventer de faux parcours.

## Déclenchement invisible des cinématiques en monde ouvert (validé le 4 décembre 2026)
- **Du point de vue du joueur**, les cinématiques surgissent naturellement, avec une impression d'imprévu pendant l'exploration libre. Le joueur ne connaît pas à l'avance quelle action, rencontre, localisation ou situation déclenchera quelle scène : aucune liste de conditions, icône de quête révélatrice ou notification « cinématique à débloquer ».
- **Du point de vue du système**, chaque scène narrative importante possède des conditions cachées cohérentes : lieux traversés, moments, personnages présents, décisions, relations, objets, événements antérieurs et souvenirs d'autres vies. Elles ne sont pas purement aléatoires et doivent répondre aux actions du joueur.
- Le hasard peut moduler **l'occasion, la variante ou le moment** d'une rencontre secondaire, mais ne doit pas supprimer arbitrairement un événement fondateur indispensable à la continuité de l'intrigue ni annuler les conséquences d'un choix.
- Les conditions peuvent se combiner : par exemple, un retour à la Guilde avec un indice connu ou une relation particulière débloque une scène différente. Ne pas présenter ces exemples comme déjà codés.
- Après déclenchement, reprendre le contrôle naturellement et enregistrer l'événement/branche dans la Chronique. Les secrets et conditions non découverts restent cachés pendant le jeu. À la véritable fin, afficher tout l'arbre, mais laisser les branches non vécues **grisées sans spoilers**.
- **Statut : règle de conception**, non déclarée comme implémentée dans le moteur.

## Une run complète : quêtes principales et secondaires dans une même vie (validé le 4 décembre 2026)
- **Une branche de vie est le parcours complet d'une run**, pas une seule quête, un seul chapitre ni une seule cinématique. Elle agrège l'histoire principale, toutes les quêtes secondaires accomplies, les rencontres, les choix, les événements libres et leurs conséquences.
- **Le joueur doit pouvoir chercher à tout faire dans une seule run** : ne pas limiter arbitrairement le nombre de quêtes secondaires, ne pas imposer d'abandonner une quête pour en accepter une autre, ne pas découper artificiellement l'histoire principale et les quêtes annexes en runs séparées.
- Toutes les quêtes et scènes **narrativement compatibles** restent accessibles dans la même vie, avec des déclencheurs cachés, un ordre flexible lorsque possible et des conséquences qui se cumulent et se répondent. Des choix réellement incompatibles peuvent naturellement produire des variantes exclusives, sans bloquer le reste du contenu ni imposer une nouvelle vie uniquement pour faire les quêtes secondaires.
- **Dans l'arbre final**, une branche principale peut donc contenir de multiples embranchements et sous-branches secondaires, tous rattachés à cette même run. Les événements accomplis sont reconnus dans la Chronique; les événements non vécus restent grisées conformément à la règle générale et ne révèlent pas leurs secrets.
- **Exemple de conception, non implémenté** : pendant une même vie, aider un habitant, enquêter à la Guilde, explorer un portail et sauver son père peut former un parcours unique, avec des dialogues et cinématiques sensibles à l'ensemble de ces événements.
- **Statut** : intention de design validée; ne pas prétendre que le moteur actuel gère déjà l'ensemble de ces combinaisons.

## Village des Cèdres : quêtes secondaires (décision du 4 décembre 2026)
- Le **Village des Cèdres**, hameau forestier de la région humaine déjà présent sur la carte, relève des **quêtes secondaires**, et non d'une étape obligatoire de la quête principale.
- L'exploration du village et ses éventuelles quêtes doivent rester facultatives et compatibles avec la possibilité de réaliser de nombreuses quêtes secondaires dans une même vie.
- **La trame précise, les personnages, les récompenses et les déclencheurs sont encore à définir.** L'idée précédente de disparitions d'habitants n'a pas été validée et ne doit pas être considérée comme canon.
- **Statut : décision narrative validée, quêtes propres au village pas encore implémentées.** Ne pas confondre la présence du village sur la carte avec une intrigue déjà jouable.

## Priorité visuelle : personnages et animation crédibles (4 décembre 2026)
- **Ordre demandé par le joueur : 1. héros, 2. vélo, 3. princesse elfique.** Hautes-Rives est repoussé après ces trois chantiers, pas supprimé du monde.
- Le réalisme visuel est une **priorité fondamentale du RPG**, et pas seulement une question de couleurs : proportions humaines/elfiques convaincantes, silhouettes et visages expressifs, mouvements articulés et interactions cohérentes avec l'environnement. Préserver un rendu jouable sur iPhone 11.
- **Héros** : départ sans équipement, en short simple; les autres vêtements s'achètent ou se débloquent. Apparence et animation de la marche à rendre crédibles.
- **Vélo électrique** : posture assise, mains au guidon, jambes reliées au pédalier; ne jamais jouer l'animation de course ou de marche pendant la conduite. Les roues tournent avec le déplacement. Ce niveau de qualité est attendu, pas encore confirmé en jeu.
- **Princesse elfique** : modèle distinct et travaillé, proportions crédibles, oreilles fines, traits du visage subtils, cheveux et vêtements à plusieurs couches, sabre de racines reconnaissable, posture d'une combattante autonome, animations de respiration, déplacement et combat naturelles. Garder son caractère, ses convictions et son indépendance; ne pas en faire un compagnon automatique ni une romance imposée.
- **État du moteur** : la princesse actuelle est encore une silhouette procédurale simple, sans animation 3D sophistiquée. Ces exigences sont validées comme direction de travail mais **ne sont pas déclarées implémentées**. La réfection de Hautes-Rives attendra.

## Direction visuelle : monde aussi naturel que possible (4 décembre 2026)
- **Exigence du joueur : le jeu doit donner le moins possible l'impression d'être un jeu vidéo.** Cible : un monde crédible, habité et proche d'environnements réels, avec de la fantasy intégrée à ce monde plutôt qu'un décor de maquette.
- Priorité globale : **arbres** aux silhouettes organiques, feuillages et écorces détaillés; **sol** en herbe et terre nuancée; **routes** crédibles, relief, chaussée et marquages cohérents; **bâtiments** variés avec volumes architecturaux plausibles, ouvertures, portes et, progressivement, de véritables intérieurs accessibles; **personnages** aux proportions et animations naturelles.
- Réalisme ne veut pas dire augmenter seulement le nombre de petits cubes, changer les couleurs ou ajouter des accessoires : privilégier de vrais modèles 3D articulés, matériaux PBR de qualité, textures/scans dont les droits sont vérifiés, éclairage cohérent, gestion des niveaux de détail (LOD) et optimisation pour iPhone 11.
- **Ne pas annoncer de photoréalisme atteint sur la base d'un simple changement de textures.** Le moteur actuel reste un prototype WebGL procédural. Les passes de textures et d'agencement sont intermédiaires; assets 3D détaillés et intérieurs jouables restent à réaliser et tester sur appareil.
- À Hautes-Rives, créer un vrai plan de bourg : voies continues et accessibles, parcelles et maisons espacées, centre identifiable. Ne pas superposer maisons et chaussées.
