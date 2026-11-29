# Codex — dernières instructions du propriétaire (29 novembre 2026)
## Mission
Travailler uniquement sur codex/remix-engine. ChatGPT s'occupe de l'esthétique sur chatgpt/remix-art. Ne pas toucher à main, au déploiement, à la PR #1 ou aux sauvegardes. Lire AGENTS.md, COORDINATION.md, le skill Remix Game Dev et les notes historiques REPRISE.md; l'état réel du code prime sur les anciennes notes.

## Priorité 1 : finir le squelette du jeu solo
S'inspirer fortement de Balatro, avec les règles Remix validées. Auditer ce qui est déjà fonctionnel avant d'ajouter quoi que ce soit. La base v86 comporte 28 boss en nombre (parité à auditer), 15 decks de référence et un classique, niveaux et packs Planète, économie et boutique cinq places; les huit difficultés ne sont pas encore implémentées selon le dernier journal. Compléter les difficultés, les Tarots, Spectrales, bons, boosters, éditions, score/retriggers, effets des boss/decks et transitions. Préserver les neuf salles du casino, skips différés, les 11 personnages et pouvoirs approuvés, l'infini, les seeds déterministes et le plafond de récompense directe de 6. Coop et monétisation hors chantier actuel.

## Priorité 2 : finir tous les jokers
Inventorier les entrées et effets réellement actifs, compléter les prototypes avec leurs déclencheurs et interactions, puis débloquer après tests. Ne pas confondre présence du catalogue et pouvoir terminé. Conserver les ID, capacité de base cinq, négatifs et copies autorisées, effets par instance, ordre des multiplicateurs, ADN et autres copieurs distincts. Vérifier vente/achat, revente des consommables et Bourse (double l'argent avec gain plafonné à 50 selon la règle de référence du projet, vérifier la formulation exacte dans le code/décisions avant modification). Ne pas refaire les portraits ni la boutique visuelle. Signaler à ChatGPT toute donnée supplémentaire nécessaire au rendu.

## Méthode
Activer le skill $remix-game-dev dans le contexte du dépôt; les frontières de COORDINATION.md prévalent. Travailler par lots significatifs et réversibles, sans redemander les décisions acquises. Tests Node et CI à chaque lot, notamment sauvegarde contre-pli-v1, seed et ID stables; rapporter le nombre exact de tests passés et les limites. Les 90 scénarios mentionnés pour v86 utilisent un adaptateur JS; ce n'est pas une confirmation CI Node ou Safari physique. Documenter le nouveau lot dans un journal de branche, sans modifier l'historique commun de façon concurrente. Ne pas marquer complet un effet non testé. Aucune publication ni fusion automatique.

## Lancement
Dans une session Codex reliée au dépôt, sélectionner codex/remix-engine et demander : « Lis docs/CODEX_NEXT.md et docs/COORDINATION.md, applique $remix-game-dev, audite la tête actuelle puis poursuis le moteur et les jokers selon ces consignes. »
