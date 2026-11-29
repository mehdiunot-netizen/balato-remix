# Contre-Pli — premier lot de 20 Jokers jouables

Date : 29 novembre 2026. Branche `codex/contre-pli-ios`.

Les 20 jokers ci-dessous utilisent leurs IDs historiques dans `jokers.mjs` (pas de migration de sauvegarde). Ils entrent dans les offres normales de trois jokers et dans les packs Joker, aux côtés des jokers déjà jouables. Chacun possède désormais un portrait original distinct en pixel art, chargé depuis `art/joker-passive-20.css` et affiché dans la boutique, la zone équipée, les packs et le détail. Les noms, prix, effets et IDs restent identiques.

| Clé stable | Ancien nom de référence | Nom Contre-Pli | Rareté | Prix | Effet | État |
|---|---|---|---|---:|---|---|
| `balatro-joker` | Joker | **Le Saltimbanque** | common | 2 | +4 au multiplicateur. | Activé, vérifié V8 |
| `jolly` | Joker joyeux | **Rire complice** | common | 3 | +8 au multiplicateur si la main contient une paire. | Activé, vérifié V8 |
| `zany` | Joker farfelu | **Trois éclats** | common | 4 | +12 au multiplicateur si la main contient un brelan. | Activé, vérifié V8 |
| `mad` | Joker fou | **Double parade** | common | 4 | +10 au multiplicateur si la main contient deux paires. | Activé, vérifié V8 |
| `crazy` | Joker déjanté | **Marche folle** | common | 4 | +12 au multiplicateur si la main contient une suite. | Activé, vérifié V8 |
| `droll` | Joker pince-sans-rire | **La Mascarade** | common | 4 | +10 au multiplicateur si la main contient une couleur. | Activé, vérifié V8 |
| `sly` | Joker sournois | **La Petite Ruse** | common | 3 | +50 jetons avec une paire. | Activé, vérifié V8 |
| `wily` | Joker rusé | **Le Triplé** | common | 4 | +100 jetons avec un brelan. | Activé, vérifié V8 |
| `clever` | Joker malin | **L’Entente** | common | 4 | +80 jetons avec deux paires. | Activé, vérifié V8 |
| `devious` | Joker retors | **Ligne droite** | common | 4 | +100 jetons avec une suite. | Activé, vérifié V8 |
| `crafty` | Joker habile | **La Teinte** | common | 4 | +80 jetons avec une couleur. | Activé, vérifié V8 |
| `half-joker` | Demi-joker | **Le Demi-masque** | common | 5 | +20 au multiplicateur si tu joues au plus trois cartes. | Activé, vérifié V8 |
| `blackboard` | Tableau noir | **Tableau d’ombre** | uncommon | 6 | ×3 si toutes les cartes gardées sont des piques ou trèfles. | Activé, vérifié V8 |
| `flower-pot` | Pot de fleurs | **Bouquet des quatre** | uncommon | 6 | ×3 si les quatre enseignes sont présentes parmi les cartes marquantes. | Activé, vérifié V8 |
| `seeing-double` | Double vision | **Reflet vert** | uncommon | 6 | ×2 si les cartes marquantes comprennent un trèfle et une autre enseigne. | Activé, vérifié V8 |
| `duo` | Le Duo | **Les Inséparables** | rare | 8 | ×2 si la main contient une paire. | Activé, vérifié V8 |
| `trio` | Le Trio | **Le Trident** | rare | 8 | ×3 si la main contient un brelan. | Activé, vérifié V8 |
| `family` | La Famille | **La Dynastie** | rare | 8 | ×4 si la main contient un carré. | Activé, vérifié V8 |
| `order` | L’Ordre | **La File** | rare | 8 | ×3 si la main contient une suite. | Activé, vérifié V8 |
| `tribe` | La Tribu | **Le Clan** | rare | 8 | ×2 si la main contient une couleur. | Activé, vérifié V8 |

## Points techniques
- Effets de paire, brelan, double paire, carré, suite et couleur calculés aussi à l'intérieur des combinaisons plus hautes ; une quinte flush contient une suite et une couleur.
- Aucune modification de la clé `contre-pli-v1`, des IDs, des effets des personnages, des neuf cases de casino ou de l'algorithme de seed.
- Les offres dépendent de la liste éligible : une ancienne seed peut proposer d'autres jokers une fois ce lot ouvert, tout en restant reproductible sur cette version.
- Les autres prototypes (répétitions, copies, jokers évolutifs, légendaires spécifiques) sont toujours verrouillés tant qu'ils ne sont pas intégrés et testés.
- Test V8 ciblé : 36 assertions réussies, sans simulation Safari. Un contrôle `node --test game.test.mjs` et un test physique iPhone restent à effectuer.
