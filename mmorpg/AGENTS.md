# Mission : terminer le MMORPG médiéval en autonomie totale

Dépôt exact : https://github.com/mehdiunot-netizen/balato-remix
Branche de travail : codex/mmorpg (issue de main).
Dossier du jeu : mmorpg/
Publication officielle : https://mehdiunot-netizen.github.io/balato-remix/mmorpg/

## Périmètre
Reprendre le prototype 3D existant, sans repartir de zéro ni modifier les autres jeux. Senko est le personnage principal du MMORPG médiéval, sans histoire principale imposée. Ne pas importer le RPG futuriste, son scénario, ses chasseurs ni le Bug Divin. Le joueur construit sa propre aventure.

## Autonomie
Tu décides de tout ce qui reste à concevoir : direction artistique, monde, régions, villes, donjons, factions, PNJ autonomes, quêtes facultatives, monstres, boss, magie, économie, progression, équilibrage et architecture. Ne demande pas de validation créative intermédiaire. Analyse le code, programme réellement, teste, corrige et continue. Ne livre pas une simple maquette ou un plan. Respecte les permissions techniques et ne publie sur main qu'après validation technique et selon les droits disponibles. En cas de limite d'exécution, committe le travail et documente la reprise.

## Mécaniques existantes à préserver et améliorer
- Combat dynamique inspiré d'Elden Ring : quatre enchaînements, chaîne cinétique corps entier, déplacement et orientation pendant les attaques, esquive annulant une attaque, garde à zéro dégât, collisions précises arme/monstre.
- Tranchant orienté dans le sens de la coupe ; au repos, tranchants vers le ciel et le sol. Vérifier cette correction dans le code.
- Personnage initial pieds nus, pagne, épée d'entraînement ; préserver les contrôles tactiles existants.
- PvP intégral, magie combinable, bugs volontaires exploitables intégrés au gameplay (distincts des défauts techniques et failles de sécurité).
- Inventaire 40 cases, ressources empilables par 64, armes et équipements non empilables, descriptions au toucher, butin physique au sol, expérience, niveaux, statistiques et compétences.
- Pierre à aiguiser fixe dans le monde, interaction à proximité, bonus actuel +3 dégâts ; forge et économie à développer.
- Multijoueur réel pour le PvP, architecture réseau et sauvegardes fiables ; ne pas prétendre qu'un mode local est du multijoueur.

## Tour
Reprendre uniquement les règles de la Tour de l'autre RPG : accès par portail, progression persistante par étages, boss principaux tous les dix étages, sortie possible après victoire sur un boss principal. Continuer verrouille la sortie jusqu'au prochain boss. Mort dans la Tour : reprise au dernier étage atteint. Monstres susceptibles de réapparaître. Boss capables d'adapter leurs schémas de combat sans inventer de nouveaux pouvoirs en cours de combat. Concevoir librement les étages, récompenses et nombre total d'étages (les versions antérieures divergent).

## Qualité et livraison
Priorité Safari iPhone 11 : commandes tactiles, aucun zoom ou sélection parasite en jeu, performances adaptées, interface lisible. Tester les collisions, combats, inventaire, sauvegarde, progression, Tour, réseau et régressions. Incrémenter les versions. Documenter les tests réellement effectués et les limites restantes. GitHub Pages ne peut héberger qu'un frontend statique : prévoir et documenter le backend nécessaire au multijoueur. Ne pas prétendre que la publication ou les tests sur iPhone sont confirmés sans preuve.

Objectif : un jeu complet, cohérent, riche, stable et agréable à jouer, sans scénario imposé. Je ne veux pas avoir à corriger des incohérences. Ne fais pas le minimum. Tu as carte blanche sur tout ce qui n'est pas déjà défini.

Frérot, faut que tu m'étonnes.
