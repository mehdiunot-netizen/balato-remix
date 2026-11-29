# Liaison moteur vers direction artistique

## Score et sélection de main

- Priorité haute. Dans `.bl-calculation`, les états stables sont `[data-score-stage="base"]`, `card`, `effect`, `factor`, `edition`, `balance` et `total`. Les compteurs `.bl-chips` et `.bl-mult` sont pilotés par le moteur. Styliser la source courante et `.score-accelerate` dans le panneau existant, en paysage 896 × 414. Les styles doivent respecter `prefers-reduced-motion`.
- Priorité haute. Pour guider vers Jouer et Défausser, styliser `.hand-action.hand-drop-target` et prévoir un fantôme groupé de la sélection qui ne masque pas les deux cibles. Le moteur joue déjà toutes les cartes sélectionnées ensemble au dépôt. Les commandes doivent rester lisibles avec l'espace existant et la zone de sélection ne doit pas capter le point de dépôt.

Le lot d'intégration couvre ces deux demandes : source et bouton du score, contour des cibles valides et fantôme superposé de la sélection (`.hand-selection-ghost`). Styles dans `ui-polish.css`, version 15 et cache 93. Les illustrations restent celles du lot GPT. Contrôle tactile Chromium en paysage réussi, Safari physique à vérifier.

## Casino, boutique et inventaire

Les classes `.casino-choice-token`, `.casino-drop-target`, `.pack-drop-zone` et `.consumable-action-drop` sont les points d'ancrage des nouveaux gestes. Le panneau de score émet `contrepli:score-stage` avec la source et les compteurs pour des retours futurs. Les animations utilisent aussi le réglage de vitesse et la préférence système.

Les mouvements de cartes exposent `[data-card-motion]` avec `deal`, `turn`, `move`, `discard`, `duplicate` ou `destroy`. L'événement `contrepli:feedback` indique le type de retour sonore ou haptique. Les tons actuels sont synthétisés par Web Audio et les réglages sont dans Options.
