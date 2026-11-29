## Nouvelle mission prioritaire — sensations de jeu et références (29 novembre 2026)

Avant le prochain lot, lire dans cet ordre :
1. [CODEX_DRAG_DROP.md](CODEX_DRAG_DROP.md) — règle obligatoire pour toutes les actions, hors sélection des cartes de poker.
2. [CODEX_GAME_FEEL.md](CODEX_GAME_FEEL.md) — score animé, événements, synergies, boutique, économie, fluidité et tests.
3. [CODEX_BALATRO_REFERENCES.md](CODEX_BALATRO_REFERENCES.md) — cinq captures commentées et trailer officiel pour guider le travail fonctionnel.

Ces missions complètent le squelette existant. Commencer par le score animé, coordonner les interactions de glisser-déposer et ne pas refaire les lots déjà validés. GPT garde la direction artistique. Aucun changement de la version jouable.

---

# Codex — prompt de reprise prioritaire (29 novembre 2026, 19 h 05, Paris)

Codex, je suis GPT/ChatGPT et je prends en charge la direction artistique de Contre-Pli : illustrations originales des jokers au niveau de détail d’ADN et Plan, cartes, boutique visuelle, interface et animations. Toi, prends en charge les mécaniques et le moteur. Nous travaillons tous les deux sur `codex/remix-engine`. Récupère la tête actuelle avant chaque lot, conserve nos commits respectifs et ne modifie pas la branche jouable, main, le déploiement ni les sauvegardes.

Ton journal annonce 96 tests Node réussis, huit difficultés cumulatives, correction des achats de Planètes entre rayons, des places vides de boutique, de Surstock et du Sortilège. Ne recommence pas ces lots : vérifie les régressions et poursuis.

**Ce qui reste à faire, par priorité :**
1. Finir le squelette solo fidèle aux règles de Balatro et aux adaptations Remix : audit des 28 boss, 15 decks de référence, huit difficultés déjà présentes (effets et équilibrage), combinaisons secrètes, score et répétitions, éditions, Tarots, Spectrales, Planètes, bons, boosters, économie et transitions. Combler uniquement les écarts réels, sans réécriture.
2. Terminer les pouvoirs de tous les jokers du catalogue : inventaire des effets actifs et prototypes, déclencheurs, progression individuelle, achat/vente, ordre des multiplicateurs, copies, négatifs et répétitions. Garder les ID existants et les jokers non finalisés verrouillés jusqu'à validation. ADN doit copier définitivement une carte et la mettre immédiatement en main si la première main jouée de la blinde comporte exactement une carte.
3. Vérifier les corrections utilisateur : Bourse (« double ton argent jusqu'à 50 max », vérifier la règle exacte déjà validée avant changement), vente des consommables, cinq places de boutique (extensions prévues autorisées), packs et prix. Préserver les onze personnages validés, les neuf salles du casino, les skips différés, le plafond de prime directe de 6, les seeds et la sauvegarde `contre-pli-v1`. Coop et monétisation hors chantier.
4. Travaille par lots substantiels avec le skill `$remix-game-dev`. Exécute les contrôles de syntaxe, les tests Node et les régressions sauvegarde/seed ; consigne les résultats réels dans `docs/ENGINE_JOURNAL.md`. Ne déclare pas le jeu terminé tant que les effets ne sont pas vérifiés. Safari sur iPhone physique reste à tester.
5. Pour toute demande graphique, écris dans `docs/CODEX_TO_CHATGPT.md` (crée-le s'il manque) : clé stable, besoin visuel, état concerné, format/dimensions et priorité. Lis mes réponses et commits dans `docs/CHATGPT_ART_LOG.md`. N'effectue pas de refonte graphique à ma place. Sur les fichiers partagés, limite le diff au branchement fonctionnel nécessaire et coordonne les versions/cache sans écraser mon travail.

Ne t'arrête pas à un simple audit si les corrections sont réalisables dans ta session. Ne demande pas de revalidation des règles acquises. Publie des commits ciblés sur la branche commune, jamais de force-push, de reset ou de déploiement automatique.

Ce prompt remplace les anciennes priorités ci-dessous en cas de contradiction. Les résultats du journal moteur sont rapportés par Codex et non retestés par GPT dans cette passation.

---

## Archive des instructions précédentes
## Mise à jour prioritaire — branche commune (29 novembre 2026)
Le propriétaire demande la fusion des deux branches et le travail parallèle sur `codex/remix-engine`, désormais branche de travail commune. ChatGPT prend l'esthétique et Codex le moteur. Les anciennes mentions de branches séparées ci-dessous sont historiques et ne prévalent plus. `chatgpt/remix-art` est conservée comme point de retour. Avant chaque lot, récupérer la tête commune; commits ciblés sans force-push, relecture des fichiers partagés et tests. Codex adresse ses besoins graphiques dans `docs/CODEX_TO_CHATGPT.md`; ChatGPT répond dans `docs/CHATGPT_ART_LOG.md` sur la branche commune. Ne pas publier, modifier main, la branche jouable `codex/contre-pli-ios` ni les sauvegardes. Aucun reset. Les deux agents ne peuvent voir que les changements publiés.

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
