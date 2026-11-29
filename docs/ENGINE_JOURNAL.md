# Journal du moteur Contre-Pli

## 29 novembre 2026 — Huit difficultés cumulatives

Base GitHub `01a7a81`. Le moteur de départ passe 90 scénarios sous Node 24. Les huit difficultés étaient absentes. Le lot ajoute un choix à la création de partie, applique les règles à la distribution et au paiement, puis conserve le choix dans la sauvegarde existante.

| Difficulté | Règle ajoutée |
| --- | --- |
| Classique | Barème existant |
| Marée basse | Aucune prime de base pour une petite blinde. Le bonus de mains restantes et les autres gains suivent leurs règles habituelles. |
| Houle | Croissance additionnelle de la cible de 4 % par mise au-delà de la première |
| Rafale | Une défausse de moins par blinde |
| Courant contraire | Intérêts plafonnés à 3 crédits |
| Tempête | Croissance additionnelle portée à 8 % par mise au-delà de la première |
| Nuit noire | Une carte de moins par main |
| Grand large | Une main jouable de moins par blinde |

Ces paramètres sont propres à Contre-Pli. Le modèle cumulatif, la prime réduite, la croissance de cible et la réduction des défausses s'inspirent des [enjeux de Balatro](https://teemo.dev/game-design/balatro/wiki/stakes/). Les huit niveaux sont sélectionnables pour tester l'équilibre. L'enjeu classique conserve les RNG, le barème et la forme de sauvegarde existants. Les niveaux supérieurs ne changent ni les neuf salles ni les chemins. Aucun passage à la difficulté suivante pendant la partie. Deux scénarios couvrent le zéro migration en classique, la persistance, le passage au Casino et la combinaison des effets de deck et de personnage. Suite Node 24 : 92 réussis, zéro échec. Contrôle sur iPhone physique à faire.

### Pour le chantier visuel GPT

Le sélecteur `#difficulty-select` et sa description `#difficulty-description` sont dans le dialogue de nouvelle partie. Ils réutilisent le conteneur `.character-picker`. Vérifier le défilement du dialogue en paysage avec les trois sélecteurs sur iPhone 11. Aucune image à générer pour ce lot. L'interface lit `difficulties`, `difficultyFor(state)` et transmet l'identifiant comme quatrième argument de `startInCasino`.

### Suite du moteur

Auditer les effets de boss et les économies de boutique contre le cahier des charges. Les huit niveaux sont jouables avec les modificateurs ci-dessus. Les éditions de difficulté propres au jeu de référence et l'équilibrage approfondi ne font pas partie de ce lot.

## Achat dans deux rayons qui proposent la même Planète

Après la fusion `3c2ff83`, le moteur distinguait les deux achats, mais le bouton de détail ne transmettait que l'identifiant de la carte. Quand les rayons affichaient la même Planète, toucher l'offre de consommables achetait celle du rayon Planète en priorité.

Le bouton transmet désormais son rayon au moteur. Seul le rayon choisi se vide après confirmation. Les appels historiques sans rayon gardent leur comportement. Pour une Planète, le prix annoncé tient compte de l'Astronome dans les deux rayons. Versions coordonnées pour le cache hors ligne.

Validation locale : 93 tests Node réussis. Chromium tactile en 896 × 414 : achat de deux exemplaires depuis les deux rayons, disparition de chaque offre au bon moment et inventaire enregistré. Safari sur iPhone physique reste à vérifier.

## Correctifs après le lot artistique du 29 novembre

- Boutique : un achat direct ou un choix dans un pack Joker laisse l'emplacement concerné vide. La reprise conserve sa position. Une ancienne boutique sans marqueur d'emplacement vide peut encore bénéficier une fois de la migration vers cinq offres.
- Surstock : le ticket ajoute immédiatement une sixième offre déterministe, en conservant les offres et emplacements vides.
- Boss Cœur : Sortilège conserve la neutralisation du Joker survivant si elle le concernait déjà. Autrement, la neutralisation disparaît avec le Joker détruit.
- PWA : import Joker art v6 et cache 89. Le lot graphique `93b364c` est ainsi chargé par une installation existante après mise à jour.

Validation : 96 tests Node réussis, syntaxe des modules vérifiée. Chromium tactile, paysage 896 × 414 : aucun remplissage à la reprise hors ligne, module artistique v6 présent dans le nouveau cache. Safari sur appareil physique reste à vérifier.

## ADN et sauvegarde des améliorations

Le premier jeu d'une seule carte, y compris après une défausse, conserve désormais l'amélioration sur la copie immédiate et dans le registre permanent du paquet. Une modification du registre par Masque de Midas pendant la même main conserve l'entrée d'ADN. Les IDs des Jokers, la seed et la clé de sauvegarde restent compatibles.

Validation locale : 97 tests Node réussis, dont copie après une défausse, sérialisation et distribution à la blinde suivante. Syntaxe JS vérifiée. Safari sur iPhone physique reste à vérifier.

## Aperçu du score, première main et cache des Jokers

- L'aperçu et le jeu utilisent la même préparation des effets avant score. L'aperçu calcule les bonus déclenchés par la main, dont les progressions utilisées par les copieurs, sans modifier l'état ni consommer la seed. Le jeu continue d'écrire les progressions après validation.
- Feu de départ suit le marqueur de première main jouée, même quand la difficulté retire une main. Les fixtures de milieu de blinde précisent désormais qu'une main a déjà été jouée.
- Import graphique v7, cache 91 : le dernier lot de scènes Joker peut être chargé sur une installation existante. Les dessins sont ceux du lot GPT.

Validation : 99 tests Node réussis. Couverture ajoutée pour Plan, Coureur et les répétitions de Pirate, avec reprise de la progression, ainsi que Feu de départ en Grand large. Syntaxe et références des modules vérifiées. Le rendu sur iPhone physique reste à valider.

## Commandes tactiles et score animé — premier lot

La main sélectionnée au toucher se joue ou se défausse en la déposant sur sa commande. Le geste emporte toute la sélection, l'annulation conserve la partie, les boutons restent activables au clavier. Glisser une carte non sélectionnée continue de permettre son réordonnancement.

Le moteur fournit `last.timeline`, avec les compteurs résultants pour la base, les cartes, les répétitions, les effets, les facteurs, les éditions et le total. L'interface affiche les compteurs transmis, avec accélération et respect de la préférence système de mouvement réduit. Ce lot conserve les calculs existants. Import artistique v8, cache 92.

Vérifié : 100 tests Node, syntaxe, Chromium paysage 896 × 414 avec événements tactiles réels pour sélection multiple, toucher d'une commande sans exécution, annulation et dépôt vers Jouer, avec une seule écriture du score. Safari physique reste à vérifier. Les autres commandes tactiles des deux missions (boutique, inventaire, casino et dialogues), ainsi que les animations de distribution, packs et gains, restent à traiter.

## Deuxième lot tactile — ouverture et choix des packs

Les packs Tarot, Joker, Planète, Astral et Éclipse s'ouvrent par dépôt sur Ouvrir. Les contrôles de choix des packs se déposent sur Choisir. Le mouvement vertical révèle la cible et le mouvement horizontal garde le défilement du rayon. Le clavier reste utilisable. Un dépôt valide appelle la commande existante une fois, sans nouvelle règle ni nouveau tirage. App v81, styles v16 et cache 94.

Validation : 100 tests Node réussis et syntaxe JS vérifiée. En Chromium tactile paysage 896 × 414, toucher et annuler laissent les crédits intacts, le dépôt ouvre le pack Joker, puis le choix par dépôt équipe un seul Joker sans deuxième paiement. Les autres familles partagent le branchement, mais leur parcours tactile n'a pas été testé individuellement. Vente et usage des consommables, tickets, relance, casino, dialogues et animations de distribution, de révélation et de gains restent à traiter. Safari physique reste à vérifier.

## Lot groupé — casino, inventaire, boutique et transitions

- Casino : jeton à déposer sur une salle accessible, Passer ou la pochette offerte. Un geste annulé ne touche pas à l'état.
- Inventaire : déposer un consommable sur Utiliser, Vendre ou un emplacement compatible. Un Joker de boutique peut être déposé sur Acheter ou l'inventaire Joker. Les bons et les offres de consommables ont un dépôt Acheter. Les confirmations, la reprise, la relance, la progression et les choix de pack concernés ont également leur geste, avec activation clavier conservée. Les listes natives de configuration restent éditables et leur choix est appliqué à la confirmation de départ.
- Révélation échelonnée des packs et des nouvelles cartes distribuées, affichage de la prime et des bonus déjà crédités, réglage normal/rapide/désactivé et respect de la préférence système. App v82, styles v17, cache 95.
- 100 tests Node réussis. Émulation tactile Chromium paysage : annulation et choix de salle, passage de colonne, jeu d'une main et score animé, ouverture et choix Joker, utilisation et vente d'un consommable, achat d'un bon. Safari réel, sons/retours haptiques et animation individuelle de chaque destruction ou retournement restent à valider ou à réaliser.

## Retours sonores, vibrations et mouvements de cartes

Les sons originaux sont synthétisés localement par Web Audio après un geste utilisateur. Les deux réglages sont indépendants, désactivés par défaut et enregistrés hors de la sauvegarde. L'option Vibrations est masquée si le navigateur n'expose pas l'API. Aucun fichier audio ni dépendance externe.

Les animations utilisent les différences entre les états déjà validés : distribution, retournement, déplacement, défausse, copie et destruction. La préférence de mouvement réduit et la vitesse contrôlent leur affichage. App v83, styles v18, cache 96.

Validation : 100 tests moteur, syntaxe et diff. Chromium tactile en 896 × 414 : casino, dépôt de main et score, animation de duplication ADN, réglages son/vibration simulés et comparaison exacte des sauvegardes avec et sans retours. Les appels Web Audio et vibration étaient instrumentés lors de la comparaison. Le son réel et les capacités de Safari sur iPhone physique restent à vérifier.

## Correctif public — reprise au toucher
Le filtre des commandes par glisser-déposer bloquait aussi le toucher du bouton Reprendre. La reprise est une action de navigation qui retrouve son activation directe au toucher et au clavier. Le jeu conserve ses gestes de dépôt. App v84, cache 97. Les 100 tests moteur et le parcours de reprise tactile en ligne puis hors ligne en émulation paysage passent.

## Correctif public — gestes de boutique et navigation
Un déplacement immédiat de Joker n'attend plus 190 ms. Le défilement horizontal commence seulement dans le rayon et s'il peut défiler dans le sens demandé. Les cibles Acheter et inventaire Joker acceptent le dépôt et s'illuminent avec une offre valide. Relancer, Manche suivante, choix de salle et départ de partie sont au toucher. App v85, cache 98. Les 100 tests moteur passent. Parcours tactile Chromium : achats Joker rapides vers les deux cibles, annulation sans achat, contrôle du pack Joker, relance, progression et choix de salle.

Les choix à l'intérieur des packs, leurs cibles et les commandes de retour acceptent aussi le toucher direct. Le geste de dépôt reste utilisable. App v86, cache 99. Les deux modes de choix du pack Joker ont été vérifiés séparément en Chromium tactile.
