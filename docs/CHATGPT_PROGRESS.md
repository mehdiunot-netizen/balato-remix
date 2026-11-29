# Chantier ChatGPT — 29 novembre 2026

Le propriétaire a demandé que ChatGPT travaille aussi sur le socle et les jokers, en parallèle de Codex. Les branches restent isolées, sans publication ni fusion. Les consignes précédentes de séparation stricte par métier sont donc dépassées pour ce chantier. Coordonner les correctifs par diff avant toute intégration.

## Lot boutique
- game.mjs : achat d'une Planète dans le rayon consommable marque le rayon réellement utilisé, plutôt que de bloquer systématiquement le rayon Planète. Deux offres identiques sont achetables une fois chacune, en priorité dans le rayon dédié. Aucun changement de pool, seed, prix ni format de sauvegarde.
- game.test.mjs : test des offres distinctes et identiques, achat, utilisation et refus des répétitions.
- Commits ba5374b et 3195db0. Adaptateur JS : avant 89 scénarios réussis, 1 ancien bloqué par Web Crypto indisponible et nouveau test en échec ; après 90 réussis, 1 ancien toujours bloqué. Suite Node native et Safari physique non exécutés. Ne pas assimiler ces résultats à la CI.
- Intégration : vérifier le diff Codex sur buyConsumable, conserver les deux rayons indépendants et leurs tests, coordonner les versions du cache à la fusion. Ne pas déployer sans contrôle.
