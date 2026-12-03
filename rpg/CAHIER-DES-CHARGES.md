# Les Vies du Héros — référence de conception (3 décembre 2026)

Cette note utilisateur prévaut sur les anciennes propositions contradictoires. Le jeu public reste https://mehdiunot-netizen.github.io/balato-remix/rpg/jouer.html ; ne pas modifier Contre-Pli ni les autres jeux.

## Expérience et monde
- RPG 3D de profondeur MMORPG, ergonomie et performances Safari iPhone 11.
- Ville moderne, quartiers identifiables, direction visuelle soignée, animations de combat lisibles avec impact, véritables cinématiques 3D dont l'irruption de la magie.
- Monde cible de taille d'un pays : plusieurs villes, forêts, rivières, lacs, déserts.
- Premier portail (mairie) : vraie zone jouable ; deuxième : vraie zone jouable et rencontre avec les elfes.
- Caméra de jeu à distance fixe, rotation possible, sans zoom ; commandes tactiles discrètes, transitions intuitives.

## Règles validées
- Un seul classement. Variantes démoniaques : branches cachées des classes normales, classe de base obligatoire, gameplay et pouvoirs supplémentaires, pas de deuxième rang. Exemple Assassin de départ C ou B ; Assassin démoniaque S (exemple, pas un rang universel). Pour l'Archidémon : victoire contre un Archidémon et compétence d'absorption permettant d'absorber son pouvoir.
- Un point de compétence à chaque niveau terminé, à investir dans le rang d'une classe, d'une compétence ou une statistique personnelle. Aucun gain automatique de rang par le combat. Assassin normal plafonné à Exo. La variante démoniaque bénéficie des améliorations de sa classe de base. Hauts rangs : Archimonarque → Demi-divin → Exo → Divinité.
- Mort : retour de dix ans, reconquête des pouvoirs. Dès le niveau 2, accès à l'étage négatif de la Tour pour les récupérer et rencontrer sa Constellation.
- Constellation : guide visible du héros seul, entièrement personnalisable, forme par défaut petit dragon noir et bleu. En sortant, seul un fragment de sa puissance accompagne le héros, représenté par un petit dragon sur son épaule.
- Fenêtre de statut : elle seule peut réécrire les règles pour aider ou sanctionner. Exemple : pour le prochain combat seulement, imposer la mort de l'adversaire plutôt que K.-O. ou reddition.
- Les autres mécaniques validées non contredites restent en vigueur.

## Pistes non validées
- Tranche verticale soignée : commandes/caméra, rencontre et combat animé, cinématique de la magie, reprise des commandes ; vérifier le déploiement public avant de conclure à l'absence d'une scène.
- Tester joystick gauche, glissement à droite pour la caméra, interaction contextuelle.
- Quatrième mur : règle de la Fenêtre dans le vrai menu Pause, droit révocable seulement par le joueur, choix persistant entre vies. Ne pas coder avant validation.
- Conservation des points de classe entre vies : à préciser ; ne pas fixer arbitrairement.

## Fin du jeu : arbre des vies découvertes et inconnues (validé le 4 décembre 2026)
- Le RPG doit être **à la fois une aventure librement vécue et un récit mis en scène par de vraies cinématiques 3D** : ni film purement passif, ni simple arbre de dialogues.
- **Avant la véritable fin**, la Chronique des vies ne révèle que les scènes et cinématiques réellement vécues; les chemins secrets non découverts ne sont pas dévoilés prématurément.
- **À la véritable fin de l'histoire** (pas à chaque mort ni retour dans le temps), le joueur débloque un **arbre global des embranchements**, qui représente **toutes les branches du jeu**, celles explorées comme celles jamais explorées.
- **Branches découvertes : cases visibles et actives**, avec leurs scènes, choix, conséquences et cinématiques vécues consultables ou rejouables.
- **Branches jamais découvertes : cases grisées**, non activées, sans scène, détail narratif, solution ou cinématique dévoilée. Leur place et leurs connexions dans l'arbre deviennent visibles à la fin, mais leur contenu reste à découvrir en jouant; les cases peuvent porter un titre générique ou « ??? ».
- Les états découvert/non découvert sont sauvegardés entre les vies. Le joueur peut continuer ou recommencer pour explorer de nouvelles branches et dégriser progressivement les cases.
- **Statut : règle de conception confirmée, non implémentée ni vérifiée sur iPhone**. L'arbre réel doit être dérivé des embranchements existants et de ceux que les futurs arcs ajouteront, sans inventer de faux parcours.
