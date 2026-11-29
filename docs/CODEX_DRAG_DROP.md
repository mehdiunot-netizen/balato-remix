# Mission Codex — commandes entièrement en glisser-déposer

Instruction directe du propriétaire, 29 novembre 2026. GPT est responsable du graphisme; Codex est responsable des interactions et du moteur. Travailler sur la branche commune codex/remix-engine, récupérer son dernier état avant toute modification et ne pas toucher au déploiement stable.

## Règle obligatoire
Toutes les actions de jeu doivent se déclencher par glisser-déposer, sauf la sélection/désélection des cartes de poker de la main, qui reste au toucher simple. Le toucher d'un joker peut montrer ses informations sans déclencher d'action. Les gestes système, la saisie d'une seed et les fonctions d'accessibilité ne sont pas des actions de jeu.

- Faire glisser la sélection de cartes vers Jouer ou Défausser; une sélection multiple se déplace en bloc. Une carte non sélectionnée ne doit pas devenir sélectionnée par erreur pendant un drag.
- Déplacer les jokers et les consommables pour les réordonner; déposer sur Vendre ou Utiliser. Pour un consommable ciblé, déposer sur la carte ou l'ensemble de cartes autorisé. Les ventes ne doivent jamais partir au simple toucher.
- Boutique : glisser une offre vers Achat ou vers son inventaire compatible, et les packs vers Ouvrir. Choisir le contenu d'un pack par dépôt vers la zone correspondante. Relances, tickets, sortie et progression par geste de dépôt sur une cible claire.
- Casino et blindes : glisser le jeton de choix sur une salle, une blinde, un bonus ou la cible de skip. Les autres actions (nouvelle partie, reprise, choix de deck/personnage/difficulté, confirmations) doivent disposer de commandes de dépôt explicites; les champs de texte restent éditables.
- Inventorier TOUTES les actions existantes, y compris celles des dialogues, afin de ne pas conserver un chemin de jeu tactile direct par inadvertance.

## Technique et validation
Utiliser Pointer Events compatibles Safari iOS, pointer capture, seuil de mouvement, gestion de pointercancel, hit testing après déplacement, fantôme de carte et surbrillance des cibles compatibles. Aucun changement d'état avant le drop valide; annulation hors cible sans achat, perte de carte, dépense ni consommation de seed. Verrouiller les doubles déclenchements. Préserver le défilement hors zone de drag, les identifiants des jokers, sauvegardes et RNG, règles et limites existantes. Garder une alternative accessible au clavier/lecteur d'écran. Réutiliser les commandes du moteur plutôt que de dupliquer ses règles.

GPT fournit les illustrations et styles; demander les nouveaux éléments visuels dans le journal de liaison et éviter de remplacer les assets graphiques. Coordonne les versions app/service worker/cache après intégration des illustrations. Tester tous les gestes (valides, invalides, annulation, sélection multiple, réordonnancement, reprise hors ligne), les tests moteur et un navigateur tactile en paysage 896 × 414. Signaler explicitement ce qui n'a pas été testé sur iPhone physique. Ne pas déployer sur la version stable sans validation.