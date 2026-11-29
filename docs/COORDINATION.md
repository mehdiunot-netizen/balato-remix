## Mise à jour prioritaire — branche commune (29 novembre 2026)
Le propriétaire demande la fusion des deux branches et le travail parallèle sur `codex/remix-engine`, désormais branche de travail commune. ChatGPT prend l'esthétique et Codex le moteur. Les anciennes mentions de branches séparées ci-dessous sont historiques et ne prévalent plus. `chatgpt/remix-art` est conservée comme point de retour. Avant chaque lot, récupérer la tête commune; commits ciblés sans force-push, relecture des fichiers partagés et tests. Codex adresse ses besoins graphiques dans `docs/CODEX_TO_CHATGPT.md`; ChatGPT répond dans `docs/CHATGPT_ART_LOG.md` sur la branche commune. Ne pas publier, modifier main, la branche jouable `codex/contre-pli-ios` ni les sauvegardes. Aucun reset. Les deux agents ne peuvent voir que les changements publiés.

# Organisation à deux — 29 novembre 2026
Décision propriétaire : ChatGPT réalise l'esthétique, Codex réalise les mécaniques. La version jouable et les sauvegardes restent intactes.

## Branches et responsabilités
- chatgpt/remix-art : style.css, joker-art.mjs, art/ et ressources visuelles. ChatGPT travaille sur cartes, HUD, boutique, packs, effets visuels, lisibilité et fluidité sur iPhone 11 paysage.
- codex/remix-engine : game.mjs, jokers.mjs, game.test.mjs et tests du moteur. Codex termine le socle et les pouvoirs des jokers, y compris huit difficultés.
- codex/contre-pli-ios : base commune et cible de rapprochement, pas de développement concurrent direct.
- main : inchangée. PR #1 reste brouillon. Aucun changement GitHub Pages ni publication sans accord.

## Fichiers partagés
app.mjs : ChatGPT peut modifier le rendu pur et les classes; Codex peut modifier les branchements fonctionnels. Noter les fonctions touchées dans le journal de branche, ne pas réécrire le fichier en bloc. index.html et sw.js : coordonner versions et cache au rapprochement, conserver la sauvegarde contre-pli-v1. Toute modification à la frontière des deux périmètres doit être signalée avant intégration. Pas de modification des règles du moteur par le graphiste; pas de refonte visuelle par Codex.

## Transmission
Chaque chantier note dans un journal propre à sa branche les commits, fichiers touchés, contrat UI/moteur, tests exacts, limites et prochaines étapes. Pour commencer : lire AGENTS.md, docs/CODEX_NEXT.md et le skill .agents/skills/remix-game-dev/SKILL.md. Les documents anciens restent des archives techniques, pas les priorités actuelles.
 
## Intégration
1. Comparer les deux branches à la tête commune; revoir les changements et conflits, y compris app.mjs et cache. Préserver les interfaces publiques et ID stables.
2. Préparer une PR de chaque chantier vers codex/contre-pli-ios, jamais vers main. Ne pas fusionner automatiquement; tester le résultat combiné, et conserver les commits de référence pour retour arrière.
3. Exécuter la suite Node, syntaxe JS, régression de sauvegarde/seed, parcours boutique/pack/blindes, puis contrôle réel Safari iPhone si disponible. Aucun échec masqué. Signaler l'absence de test physique.
4. Ne déployer qu'après accord et contrôle. Aucune suppression de branche, purge de sauvegarde, reset ou force-push.

GitHub est le canal de transmission; ce document ne déclenche pas une session Codex et ne prétend pas que deux agents tournent en arrière-plan.
