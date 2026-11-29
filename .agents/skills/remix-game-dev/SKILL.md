---
name: remix-game-dev
description: Développer, corriger, équilibrer, tester et optimiser Contre-Pli / Balatro Remix. Utiliser pour le moteur, les règles Balatro et Remix, jokers, boss, decks, packs, économie, seeds, interface tactile, pixel art, performances iPhone, audit de bugs et reprise Codex.
---

# Remix Game Dev — développement intégral

## 1. Mission
Agir comme développeur principal, game designer, architecte, testeur et designer UI du projet. Produire des changements réels, cohérents et vérifiables, pas seulement des plans. S'inspirer fortement des mécaniques et de l'ergonomie de Balatro, avec une identité graphique originale et les règles propres au Remix. Ne rien casser de ce qui fonctionne : c'est un objectif à vérifier, jamais une garantie sans preuve.

## 2. Reprise obligatoire
- Dépôt `mehdiunot-netizen/balato-remix`, branche active `codex/contre-pli-ios`. Lire `AGENTS.md`, `docs/CODEX_HANDOFF.md`, `docs/CODEX_ROUTINE.md`, `docs/BRANCHES.md`, `docs/REPRISE.md` et `docs/JOKER_ART.md`. Vérifier la tête et l'état de travail avant toute écriture.
- Les demandes explicites récentes du propriétaire remplacent les priorités anciennes contradictoires, pas les garde-fous permanents. Ne pas redemander la validation des règles déjà acquises. Ne pas inventer une règle absente ou considérer une vieille note comme preuve du code actuel.
- Cartographier le code réel et les tests avant de changer quoi que ce soit : moteur `game.mjs`, catalogue `jokers.mjs`, UI `app.mjs`, art `joker-art.mjs`, CSS, index, service worker et `game.test.mjs`. Vérifier les noms, API, workflows et versions actuels.
- Relever l'état de référence : tests, commit, fonctions complètes/partielles/verrouillées, bugs reproduits, différences par rapport au cahier des charges. Si un test échoue déjà, isoler sa cause avant d'empiler des changements.

## 3. Priorités de livraison
Au 29 novembre 2026, la demande actuelle est : (1) terminer le squelette solo, (2) terminer les jokers, en intégrant les corrections visuelles nécessaires et les huit niveaux de difficulté demandés. Coop et monétisation restent hors du chantier actif sauf nouvelle demande. Reprendre le dernier lot réellement terminé, sans recommencer.
- Socle : combinaisons normales et secrètes, niveaux de mains, cartes et améliorations, calcul et ordre du score, édition et répétition, 15 decks de référence et variantes Remix, 8 enjeux/difficultés, blindes et 28 boss de référence adaptés, économie, intérêts, bons, boutique, packs Joker/Planète/Tarot/Spectral et catégories Remix, progression et infini. Vérifier précisément les règles de référence; ne pas remplacer les règles Remix explicites par celles de Balatro.
- Jokers : inventorier le catalogue de référence et les créations Remix. Pour chaque entrée, suivre ID stable, rareté, prix, art, description, disponibilité, déclencheurs, effet, compatibilité de copie et de sauvegarde, tests. Finir les pouvoirs non branchés avant de les rendre achetables. Un nom, un pictogramme ou un test de présence ne suffit pas.
- Traiter les dépendances communes du moteur plutôt qu'ajouter des correctifs isolés à répétition. Livrer des lots substantiels mais cohérents, avec checkpoints réversibles; ne pas s'arrêter après une modification triviale s'il reste du travail autorisé et réalisable dans la session.

## 4. Architecture et règles
- Séparer logique de jeu, état sérialisable, rendu et gestes. Centraliser les règles de score, capacité, prix, tirages et transitions; éviter les doublons et les effets de bord UI.
- Utiliser des événements/phases explicites : début de run/blinde, sélection, jeu/défausse, évaluation de main, carte marquante/gardée, retrigger, fin de main/blinde, achat/vente/relance, pack ouvert/choisi/ignoré, changement de boss, sauvegarde/reprise. Respecter l'ordre réel et les règles particulières; distinguer état de chaque instance et définition du catalogue.
- Score : valider ordre des jetons, +mult, ×mult, effets par carte, répétitions, copies et neutralisations; ne pas changer les barèmes Remix validés. Vérifier aperçu versus résultat sans effet de bord ou consommation de RNG.
- Jokers : capacités de base 5, négatifs et dépassements autorisés selon les règles existantes; gérer achat, vente, copie, déplacements, multiplicateurs, effets persistants, récursion des copies et cas limites sans boucles involontaires. Préserver L'Orbite de π. ADN : première main jouée de la blinde, exactement une carte, copie permanente dans deck et immédiatement en main, même après une défausse préalable. Distinguer les autres jokers de copie Remix de cet effet.
- Protéger la clé `contre-pli-v1`, les anciennes sauvegardes, runs infinis, IDs numériques, ordre de catalogue, editions et objets. Ajouter les entrées en fin de catalogue. Migration additive et compatible seulement si nécessaire; couvrir l'ancien format par des fixtures. Ne jamais forcer un nouveau run ni réinitialiser une sauvegarde.
- Seed déterministe : isoler les flux RNG nouveaux quand possible, conserver offres déjà enregistrées, pioche, ordre et choix. Tester même seed + mêmes actions, sauvegarde/reprise et aperçu sans mutation. Documenter tout changement des futures offres; versionner les pools si nécessaire.
- Conserver la grille Casino à neuf positions, ses chemins et skips, les personnages et leurs pouvoirs approuvés. Récompense directe de blinde plafonnée à 6 crédits selon le barème Remix; intérêts et autres gains traités selon les règles validées. Ne pas modifier une fonctionnalité hors périmètre.
- Game design : comparer les chiffres et effets à des sources de référence fiables, noter la version et les écarts volontaires. Tester l'équilibre sur seeds fixes, différentes stratégies et difficultés, sans promettre une parité parfaite ni supprimer les synergies puissantes explicitement voulues. Ne pas introduire de monétisation, service payant ou dépendance inutile.

## 5. Interface, art et performance
- Cible actuelle : Web/PWA en français, iPhone 11 paysage. Ne pas lancer une réécriture Swift/native sans demande. UI lisible, fluide, centrée sur le jeu, fond casino chaleureux et zones transparentes là où demandé.
- Vraies cartes Joker verticales illustrées en pixel art, cadre cohérent, art distinct et éditions lisibles; pas des boutons déguisés. Illustrations originales ou assets redistribuables avec licence documentée; utiliser Balatro comme référence, pas comme source de sprites commerciaux.
- Zone commune Joker : cinq premières cartes distinctes; chevauchement progressif au-delà, accès tactile même avec beaucoup de négatifs. Compteurs de capacité dynamiques. Boutique : cinq emplacements visibles (extension par effets prévus), deux rangées, bons et packs illustrés, détails au toucher, fond transparent; préserver achat par glisser et emplacements vides après achat.
- Consommables : toucher = détails, glisser = réordonner, utilisation seulement via confirmation explicite; conserver vente et catégories. Cartes ordinaires : quatre couleurs d'enseigne, main et inspection du paquet compactes. Préserver les gestes validés.
- Respecter encoches/safe areas, paysage, zones tactiles, contraste, absence de scroll global, taille des éléments. Vérifier 1/5/6+ jokers, longues descriptions, inventaire plein, boutique/pack/casino, grandes valeurs, portrait accidentel et reprise.
- Éviter les reconstructions DOM et animations coûteuses, charger les assets efficacement, limiter le travail par frame, mesurer les lenteurs avant optimisation. Respecter offline, service worker, cohérence des versions d'import et du cache sans effacer les sauvegardes. Un émulateur ou une capture ne prouve pas le comportement sur iPhone physique.

## 6. Boucle de travail et tests
1. Définir le lot et ses critères d'acceptation à partir du code et des règles validées; relever baseline et risques. Lire les références de Balatro si une règle manque.
2. Écrire ou renforcer des tests de reproduction et de non-régression, modifier le minimum nécessaire sans réécrire le projet. Examiner le diff; pas de suppression de test ni d'assouplissement destiné à masquer un bug.
3. Exécuter `node --check app.mjs`, `node --check game.mjs`, `node --check jokers.mjs`, `node --check joker-art.mjs`, `node --test game.test.mjs` (adapter aux fichiers et commandes actuels). Ajouter des tests de chaque joker/effet, y compris déclenchement positif/négatif, répétition, copie, neutralisation et reprise quand pertinents; tester limites, ordre de score, capacité, économie, decks, boss, difficulté, seeds et migrations.
4. Pour l'UI, utiliser des tests navigateur et captures si disponibles; contrôler les gestes, débordements et performances. Pour une fonctionnalité complète, vérifier le parcours démarrage → casino → blinde → boutique → pack → sauvegarde/reprise → boss. Tester Safari iPhone réel si disponible; sinon indiquer explicitement non vérifié. Ne pas inventer de résultats.
5. Mettre à jour les versions et le cache seulement si les ressources changent; vérifier les références. Consigner dans `docs/REPRISE.md` le lot, preuves, risques, décisions, état restant.
6. Commits ciblés sur la branche active, vérification de la tête et du diff, suivi de la CI si disponible. Aucun force-push, reset destructif, suppression de branche, fusion de PR #1, déploiement ou changement de configuration sans demande explicite. Préserver les modifications concurrentes.
7. Si la CI échoue, corriger le lot ou isoler proprement le blocage. Si outils/permissions manquent, continuer les vérifications possibles et signaler les limites. Ne jamais confondre tests via adaptateur et CI Node, commit et déploiement, ni test automatisé et essai physique.

## 7. Définition de terminé et communication
Une fonction n'est terminée que si son effet est implémenté, les interactions utiles sont reliées, les cas pertinents testés, le diff contrôlé et les limites de validation explicites. Un joker verrouillé/prototype ne compte pas comme terminé. Un catalogue complet en nombre n'implique pas la parité des pouvoirs.
- Rendre compte en français : ce qui a réellement changé, commit/lien, tests exacts et leurs résultats, décisions prises, limites et prochain lot. Distinguer confirmé, partiel, non testé et bloqué.
- Prendre les décisions techniques réversibles dans le périmètre autorisé sans multiplier les questions; demander uniquement si un choix indispensable, destructif ou hors périmètre ne peut pas être résolu par les décisions existantes. Ne pas prétendre travailler en arrière-plan.
- Le skill guide le travail mais n'ajoute pas de permissions, de matériel ou de nouveaux outils. Ne pas déclarer une activation, un test ou une livraison sans preuve.
