# Contre-Pli — suivi des tâches restantes
**Dernière mise à jour : 29 novembre 2026 — version de code v63, branche `codex/contre-pli-ios`.**

Ce document distingue **fait en code**, **testé automatiquement**, **à tester sur iPhone** et **non développé**. Ne pas convertir une présence de nom en état « jouable ». Les anciennes notes et les captures peuvent représenter des versions antérieures.

## Acquis (à protéger)
- [x] Jeu solo 2D/PWA en français, iPhone paysage, seed et reprise `contre-pli-v1`.
- [x] Carte de casino de **neuf blindes** (3×3), parcours, routes et Skip triple.
- [x] Huit mises et passage au mode infini.
- [x] Onze personnages définis, chacun avec ses pouvoirs prévus dans le code.
- [x] Cinq jokers équipables hors négatifs, affichage compact et copies.
- [x] Cinq offres de jokers par boutique ; 106 définitions, dont **39 actives et 67 prototypes**.
- [x] Deux plans de portraits Joker et plusieurs œuvres individuelles et SVG originales.
- [x] Trois packs Tarot, deux packs Joker, effets d'Augure et consommables de départ.
- [x] **Deux packs Astral originaux** avec six effets testés : Ombre céleste, Aurore, Reflet astral, Comète, Météorite, Trésor stellaire.
- [x] **Quatre Bons permanents** testés : remise des prix, relance moins chère, +1 main par blinde, +1 slot de consommable.
- [x] Correction des vieux indicateurs de packs réutilisés à tort dans les boutiques Casino.
- [x] Correction des répétitions involontaires d'offres Joker entre deux magasins.
- [x] Compatibilité de forme des sauvegardes récentes après restauration.
- [x] Workflow GitHub Actions **Node 22** sur la branche : vérification syntaxique et `node --test game.test.mjs`.
- [x] **56 tests natifs passés** dans la dernière exécution vérifiée avant la publication de cette note.

## P0 — à contrôler sur l'iPhone réel, dans l'ordre
- [ ] Vérifier que GitHub Pages sert réellement le cache `contre-pli-63`, avec `app.mjs?v=53`, `game.mjs?v=36` et `ui-polish.css?v=5` ; laisser Safari mettre à jour le service worker.
- [ ] Rouvrir **la partie existante**, vérifier crédits, neuf blindes, portraits et ordre des Jokers, seeds et effets négatifs.
- [ ] Vérifier présence des packs **Tarot / Joker / Astral** et du Bon dans la boutique, et leur image.
- [ ] Ouvrir les deux packs Astral (petit et grand), choisir un effet et sa cible, tester annulation et rechargement au milieu du choix.
- [ ] Tester les quatre Bons et vérifier que leurs bénéfices persistent après plusieurs blindes.
- [ ] Vérifier tactile, défilement de la seule étagère boutique, et absence de déplacement de la page entière.
- [ ] Test des dix Jokers négatifs ou plus : 5 séparés, puis recouvrement progressif ; pouvoir déplacer et vendre.
- [ ] Vérifier le rendu des consommables, des mains, du paquet consultable et des boss sur petit écran paysage.

## P1 — graphique et interface non terminés
- [ ] Harmoniser les portraits de tous les Jokers actifs puis des nouveaux.
- [ ] Intégrer l'enseigne ♥♦♣♠ dans l'illustration des Jokers liés à une enseigne.
- [ ] Dessiner des cartes individuelles pour tous les Tarots/Astrals, pas seulement leurs enveloppes de pack.
- [ ] Dessiner une vraie collection de Bons plus détaillée si besoin.
- [ ] Terminer les cartes ordinaires en éventails par enseigne dans l'inspection du deck.
- [ ] Reprendre la mise en page iPhone de la boutique et du tableau de score si les captures récentes signalent des recadrages.
- [ ] Compléter les animations/sons/accessibilité sans nuire à la performance de l'iPhone 11.

## P2 — fondations du jeu incomplètes
- [ ] Jouer et tester les **67 prototypes de Joker**, un par un, sans changer leurs indices numériques sauvegardés.
- [ ] Adapter les **28 boss prévus** (3 contraintes originales seulement dans le moteur au 29/11).
- [ ] Étendre les Tarots/Astrals, consommables, raretés, packs et éditions vers l'ensemble des règles validées.
- [ ] Compléter et équilibrer les types de mains, jokers en chaîne, copies, scoring et ordre des déclenchements.
- [ ] Compléter la boutique/économie d'origine : intérêts, récompense de victoire, limites, skips différés, événements.
- [ ] Vérifier les onze personnages en conditions extrêmes.
- [ ] Vérifier les seeds complètes de magasins et de boss sur toutes les mises, y compris en mode infini.
- [ ] Ajouter des tests pour les cas de sauvegarde corrompue, cache, offline, grands decks et très gros scores.

## P3 — fonctionnalités Remix ultérieures
- [ ] Coopération de 1–4 joueurs : mains révélées simultanément après choix de tous.
- [ ] Inventaires, monnaie, boutiques et decks séparés par joueur.
- [ ] Échanges de cartes/jokers entre équipiers ; prix d'échange accepté par le cahier des charges.
- [ ] Score collectif, difficulté des blindes, boss et reprise après coupure réseau.
- [ ] Étudier une méthode de distribution iPhone compatible avec **coût initial nul** ; la PWA installable ne constitue pas un fichier IPA.
- [ ] Monétisation facultative plus tard, selon consignes du propriétaire.

## Contraintes de sécurité technique
1. Une seule branche de développement : `codex/contre-pli-ios`. **Ne pas créer de nouvelle branche ni fusionner `main` ou la PR #1** sans instruction.
2. Conserver `contre-pli-v1`, tous les identifiants de Joker, personnages, seed, paquet, monnaie et partie infinie.
3. Les neuf positions de blindes et le système de Skip triple **ne sont pas à refondre**.
4. Une feature est « terminée » seulement si elle est codée, testée automatiquement, puis validée visuellement/tactilement lorsque c'est nécessaire.
5. Graphismes originaux : ne pas redistribuer les sprites du jeu commercial sans autorisation.
6. Ne pas annoncer un déploiement sur le site public sans vérifier le résultat du workflow GitHub Pages.

## Test et liens
- GitHub Actions : `https://github.com/mehdiunot-netizen/balato-remix/actions`
- Commande native : `node --test game.test.mjs`
- Branche : `https://github.com/mehdiunot-netizen/balato-remix/tree/codex/contre-pli-ios`
- Journal détaillé : `docs/REPRISE.md`
