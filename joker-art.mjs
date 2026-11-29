import { signatureSheet, signaturePositions } from './art/joker-signatures.mjs?v=1';

// Distinct portraits for the first 20 playable Balatro-inspired Jokers.
// Key-based so saved numeric Joker IDs do not need to migrate.
const PASSIVE_POSITIONS = {
  'balatro-joker': [0, 0], // Le Saltimbanque
  'jolly': [33.333333333333336, 0], // Rire complice
  'zany': [66.66666666666667, 0], // Trois éclats
  'mad': [100, 0], // Double parade
  'crazy': [0, 25], // Marche folle
  'droll': [33.333333333333336, 25], // La Mascarade
  'sly': [66.66666666666667, 25], // La Petite Ruse
  'wily': [100, 25], // Le Triplé
  'clever': [0, 50], // L’Entente
  'devious': [33.333333333333336, 50], // Ligne droite
  'crafty': [66.66666666666667, 50], // La Teinte
  'half-joker': [100, 50], // Le Demi-masque
  'blackboard': [0, 75], // Tableau d’ombre
  'flower-pot': [33.333333333333336, 75], // Bouquet des quatre
  'seeing-double': [66.66666666666667, 75], // Reflet vert
  'duo': [100, 75], // Les Inséparables
  'trio': [0, 100], // Le Trident
  'family': [33.333333333333336, 100], // La Dynastie
  'order': [66.66666666666667, 100], // La File
  'tribe': [100, 100], // Le Clan
};

/*
 * Contre-Pli pixel Joker illustrations.
 * An original 50 × 75 pixel-card layout, based on the CC0 blank-card format
 * published by Jfred ("Pixel Cards", https://jfredd.itch.io/pixel-cards).
 * No Balatro character artwork or sprites have been imported.
 * The artwork is presentation-only; Joker numeric IDs and effects are untouched.
 */
const PALETTES = [
  ['#102b3d','#376f85','#f9dc85','#f3b96b','#d65d65'],
  ['#30203e','#72578b','#fbe6b2','#e698d1','#ee727c'],
  ['#163a37','#3a8074','#fde2a7','#b2e6bd','#d6aa5c'],
  ['#3a2936','#956074','#ffe3a8','#ecb676','#ee7855'],
  ['#202d50','#576eae','#f8e2ae','#9bd4f4','#dca4da'],
  ['#3d3028','#9c7550','#f6dfae','#e6ba76','#ad83a4']
];
const rect = (x,y,w,h,fill,stroke) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="1"':'')+'/>';
const path = (d,fill,stroke,width=2) => '<path d="'+d+'" fill="'+(fill||'none')+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="square" stroke-linejoin="miter"':'')+'/>';
const circle = (x,y,r,fill,stroke,width=2) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(fill||'none')+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+width+'"':'')+'/>';
function scene(kind, A, B, C, D) {
  const ink='#152439', hi='#ffedd0';
  switch (kind) {
    case 0: // Boussole
      return circle(21,27,17,ink,A,2)+circle(21,27,12,B,C,2)+path('M21 10L26 27 21 44 16 27Z',A,ink)+path('M21 14L25 27 21 24Z',C)+circle(21,27,3,hi,ink);
    case 1: // Cerf-volant
      return path('M21 6L36 27 21 37 6 27Z',A,ink)+path('M21 6V37M6 27H36','none',C,2)+path('M21 37Q3 44 13 54T20 68','none',hi,2)+path('M10 48L5 43 15 45Z',D)+path('M17 59L13 55 23 57Z',D);
    case 2: // Fleur des vents
      return path('M21 3L26 17 38 9 31 23 42 28 29 33 36 45 23 39 20 51 16 38 3 43 10 30 1 23 14 19Z',A,ink)+circle(21,27,9,C,ink)+circle(21,27,4,B);
    case 3: // Girouette
      return path('M20 5H24V51H20Z',B,ink)+path('M5 18L28 12 39 19 28 26Z',C,ink)+path('M8 19L28 19','none',ink)+path('M9 52H35L30 57H14Z',A,ink)+path('M22 6L26 13H18Z',D,ink);
    case 4: // Ancre
      return circle(21,12,6,'none',C,3)+path('M21 18V49M12 25H30M7 37Q9 55 21 55T35 37','none',A,4)+path('M7 36L4 44 12 42Z',C)+path('M35 36L38 44 30 42Z',C)+circle(21,31,4,hi,ink);
    case 5: // Fanion
      return path('M12 7V61','none',C,3)+path('M14 9L38 13 30 25 38 35 14 31Z',A,ink)+path('M18 14L28 19 18 27Z',B)+path('M4 60H24','none',C,3);
    case 6: // L'orbite
      return circle(21,30,11,A,ink)+path('M1 40Q12 9 40 22Q32 52 1 40Z','none',C,3)+circle(37,22,5,D,ink)+circle(21,30,3,hi)+path('M21 11V6M2 24L5 21M34 46L38 50','none',hi,2);
    case 7: // Balise et phare
      return path('M15 52L18 18H27L31 52Z',C,ink)+path('M18 18L16 11 29 11 27 18Z',A,ink)+rect(19,25,8,8,hi,ink)+rect(13,51,20,5,B,ink)+path('M14 25L2 15M31 25L40 15','none',D,3)+path('M5 63Q12 60 20 63T39 63','none',A,2);
    case 8: // Quai lunaire
      return path('M29 6A11 11 0 1 0 36 20A10 10 0 0 1 29 6Z',C)+path('M5 40H39L32 50H12Z',A,ink)+path('M10 33H29V40H10Z',B,ink)+rect(14,26,9,7,D,ink)+path('M3 56Q9 52 15 56T28 56T41 56M3 63Q9 59 15 63T28 63T41 63','none',C,2);
    case 9: // Veilleuse
      return path('M13 20H29L34 51H8Z',A,ink)+path('M17 20V12H25V20','none',C,3)+path('M12 28H30V45H12Z',D,ink)+path('M21 41Q8 34 21 24Q34 34 21 41Z',C,ink)+circle(21,32,3,hi);
    case 10: // Echo
      return circle(21,29,5,C,ink)+path('M13 17Q3 29 13 41M29 17Q39 29 29 41M8 10Q-5 29 8 48M34 10Q47 29 34 48','none',A,4)+path('M10 54H32M15 60H27','none',D,2);
    case 11: // Fusée et départ
      return path('M21 3Q8 17 13 42H29Q34 17 21 3Z',A,ink)+rect(15,41,12,8,C,ink)+circle(21,24,5,hi,ink)+path('M15 49L11 63 19 56 21 67 24 56 33 63 27 49Z',D,ink)+path('M13 35L5 42 13 44M29 35L37 42 29 44',B,ink);
    case 12: // Lest et coffre
      return path('M9 17H33L38 47H4Z',A,ink)+rect(12,11,18,6,C,ink)+rect(15,26,12,9,ink,C)+rect(19,27,4,7,hi)+path('M7 53L14 49 22 53 29 49 36 53','none',D,3);
    case 13: // Chambre prisme
      return path('M21 3L38 21 35 48 21 59 7 48 4 21Z',A,ink)+path('M21 8L30 27 21 50 12 27Z',C,ink)+circle(21,28,6,B,hi)+path('M6 20L36 48M36 20L6 48','none',hi,2);
    case 14: // ADN
      return path('M12 5C37 20 5 35 30 55M30 5C5 20 37 35 12 55','none',A,4)+path('M14 10H28M10 20H32M13 30H29M10 40H32M14 50H28','none',C,3)+circle(12,5,3,D)+circle(30,55,3,D);
    case 15: // Plan
      return path('M4 15L14 9 27 14 38 9V51L27 57 14 52 4 57Z',A,ink)+path('M14 9V52M27 14V57','none',ink,2)+path('M8 24L20 19 33 26 21 41 10 36Z','none',C,3)+circle(21,41,4,D,ink);
    case 16: // Astre souverain
      return path('M21 3L28 18 41 20 31 31 34 47 21 39 8 47 11 31 1 20 15 18Z',C,ink)+circle(21,28,9,A,ink)+circle(21,28,4,hi)+path('M6 51L11 61H31L36 51','none',D,3);
    case 17: // Orbe royal
      return circle(21,28,17,A,ink)+circle(21,28,11,B,C,2)+path('M6 15L10 6 21 12 32 6 36 15Z',D,ink)+circle(21,28,5,hi,ink)+path('M12 48H30V54H12Z',C,ink);
    case 18: // Comète
      return path('M2 45L18 10 29 17 11 51Z',A,ink)+path('M6 54L26 21 36 35Z',D,ink)+circle(31,19,11,C,ink)+circle(28,16,4,hi)+path('M7 17L12 12M36 45L40 50','none',hi,2);
    case 19: // Masque
      return path('M4 13Q21 5 38 13L34 43 21 54 8 43Z',A,ink)+path('M8 25L17 24 16 31 9 33ZM25 24L34 25 33 33 26 31Z',ink)+path('M15 42Q21 48 27 42','none',C,3)+rect(18,9,6,4,C);
    case 20: // Chapeau
      return path('M11 37L14 13H29L32 37Z',A,ink)+path('M3 37H39V44H3Z',C,ink)+path('M13 27H30V32H13Z',D,ink)+path('M14 49Q21 54 28 49','none',hi,3);
    case 21: // Cartes
      return path('M5 11L24 8 30 43 11 47Z',C,ink)+path('M16 15L37 19 33 56 12 52Z',A,ink)+path('M24 29L30 36 23 43 18 35Z',D,ink)+path('M14 18L17 22 14 25 11 21Z',D);
    case 22: // Sablier
      return path('M8 8H34M8 54H34M12 9Q12 23 21 29Q30 23 30 9M12 53Q12 38 21 30Q30 38 30 53','none',C,4)+path('M15 17L21 25 27 17ZM15 47L21 35 27 47Z',A)+circle(21,30,2,hi);

    case 24: // Cupidon : flèche et coeur
      return path('M21 43L5 27V15L12 9H20L21 15L24 9H32L38 15V27Z',D,ink)+path('M4 48L38 11M29 11H38V20','none',C,3)+rect(12,17,3,4,hi);
    case 25: // Avare : coffre de diamants
      return rect(5,26,32,25,A,ink)+rect(5,26,32,7,C,ink)+rect(18,33,6,10,D,ink)+path('M21 3L34 17 21 30 8 17Z',C,ink)+path('M21 3L25 17 21 30 17 17Z',hi,ink,1);
    case 26: // Furieux : masque foudroyé
      return path('M5 15L12 7H30L37 15V38L29 49H13L5 38Z',A,ink)+path('M8 20L18 26H9ZM34 20L24 26H33Z',hi,ink,1)+path('M14 40L21 33 28 40','none',ink,3)+path('M23 3L15 20H23L18 32 33 14H25L30 3Z',C,ink,1);
    case 27: // Gourmand : gâteau au trèfle
      return rect(6,28,30,22,A,ink)+path('M6 28L10 20H32L36 28Z',C,ink)+path('M7 37H35M7 44H35','none',D,3)+circle(21,12,5,C,ink,1)+circle(15,17,5,C,ink,1)+circle(27,17,5,C,ink,1)+path('M21 17V26','none',C,3);
    case 28: // Pointe de flèche : silex
      return path('M21 4L39 43 26 39 26 55H16V39L3 43Z',A,ink)+path('M21 5L26 39 16 39Z',C,ink,1)+path('M16 46H26M16 50H26','none',D,2);
    case 29: // Agate : coupe minérale
      return path('M21 4L35 12 40 30 30 48 12 48 2 30 7 12Z',A,ink)+path('M21 11L30 17 33 30 26 40H16L9 30 12 17Z',C,ink)+path('M21 19L26 25 24 34H18L16 25Z',B,ink)+path('M7 12L12 17M35 12L30 17M12 48L16 40M30 48L26 40','none',D,2);
    case 30: // Gemme brute : cristal dans sa roche
      return path('M5 36L11 17 32 15 39 37 30 52H12Z',A,ink)+path('M21 3L35 23 21 39 7 23Z',C,ink)+path('M21 3L26 23 21 39 16 23Z',hi,ink,1)+path('M9 41L16 44M29 40L34 36','none',D,2);
    case 31: // Pierre de sang
      return path('M21 4L37 23 30 46H12L5 23Z',A,ink)+path('M21 39L10 27V19L16 14L21 20L26 14L32 19V27Z',D,hi,2)+path('M11 46H31L34 53H8Z',C,ink);
    case 32: // Yorick : crâne de théâtre
      return path('M8 14L14 7H28L34 14V36L28 40V49H14V40L8 36Z',C,ink)+rect(12,21,7,8,ink)+rect(23,21,7,8,ink)+path('M21 29L17 36H25Z',ink)+path('M17 40V48M21 40V48M25 40V48','none',ink,1)+path('M3 54H39','none',D,3);
    case 33: // Canio : tragédie et larme
      return path('M7 13L21 6 35 13V36L21 49 7 36Z',C,ink)+path('M10 23L18 19 17 27H11ZM24 19L32 23 31 27H25Z',ink)+path('M14 39L21 33 28 39','none',ink,2)+path('M29 29L33 38 29 41 25 38Z',D,ink,1)+path('M4 10L21 3 38 10','none',A,4);
    case 34: // Triboulet : deux couronnes
      return path('M3 13L10 22 16 11 23 22 30 13 27 34H6Z',C,ink)+path('M14 31L21 40 28 29 34 39 40 30 37 50H17Z',D,ink)+rect(8,29,17,3,hi)+rect(19,45,16,3,hi);
    case 35: // Chicot : masque de bouffon et sceptre brisé
      return path('M6 15L12 4 21 14 30 4 36 15 31 23H11Z',D,ink)+path('M10 23H32V38L21 47 10 38Z',C,ink)+rect(13,27,5,4,ink)+rect(24,27,5,4,ink)+path('M16 37L21 40 26 37','none',ink,2)+path('M3 54L15 43M27 38L38 27','none',A,4);
    case 36: // Perkeo : flacon et reflet négatif
      return path('M8 11H19V20L25 27V48H2V27L8 20Z',C,ink)+rect(8,7,11,5,D,ink)+path('M4 35H23V46H4Z',A,ink)+path('M23 5H34V14L40 21V43H22V21L23 14Z',B,C,2)+path('M26 25H36V39H26Z',D,ink)+path('M13 30V41M8 35H18','none',hi,2);
    case 37: // Baron : couronne et sceau royal
      return path('M3 13L10 23 21 8 32 23 39 13 34 38H8Z',C,ink)+rect(8,35,26,6,D,ink)+path('M21 17L26 26 21 34 16 26Z',A,hi,1)+path('M10 47H32L21 57Z',A,ink);
    case 38: // Mime : gants et rideau
      return path('M4 8H38V17H4Z',D,ink)+path('M7 16V53M35 16V53','none',A,4)+path('M11 38V21H15V31H18V18H22V31H25V23H29V40L24 48H16Z',C,ink)+path('M15 39H25','none',ink,2);
    case 39: // Copieur invisible : cartes fantômes
      return path('M5 8H27V42H5Z',B,C,2)+path('M15 17H37V51H15Z',A,hi,2)+path('M20 24H32V39L29 35 26 39 23 35 20 39Z',C,ink)+rect(23,28,2,3,ink)+rect(29,28,2,3,ink);
    case 40: // Brainstorm : cerveau électrique
      return path('M7 17L13 8H29L35 17V35L28 44H14L7 35Z',A,ink)+path('M21 9V43M13 14L17 21 12 26 17 32 13 38M29 14L25 21 30 26 25 32 29 38','none',C,2)+path('M24 2L16 22H25L20 39 34 16H25L30 2Z',D,ink,1);
    default: // Dés à jouer
      return path('M7 14L30 7 37 36 14 44Z',A,ink)+circle(15,19,3,hi)+circle(22,27,3,hi)+circle(29,35,3,hi)+path('M8 50H34V59H8Z',C,ink);
  }
}

const SUIT_ART = {
  greedy:'♦', lusty:'♥', wrathful:'♠', gluttonous:'♣',
  arrowhead:'♠', 'onyx-agate':'♣', 'rough-gem':'♦', bloodstone:'♥',
  'seeing-double':'♣'
};
const SUIT_PALETTES = {
  '♥':['#381c31','#8f3449','#ffe5be','#f4a3a0','#ea536d'],
  '♦':['#352622','#8b552f','#fff0bc','#ffbd63','#e68e3c'],
  '♣':['#15352d','#367a52','#eff3c4','#a9df8a','#65bd82'],
  '♠':['#192742','#3d5c9a','#edf4ff','#83bbf6','#6292dc']
};
const SUIT_PATHS = {
  '♥':'M0 2L2 0H4L6 2 8 0H10L12 2V5L6 11 0 5Z',
  '♦':'M6 0L12 6 6 12 0 6Z',
  '♣':'M4 0H8L10 2V4L12 5V8L10 10H7L8 12H4L5 10H2L0 8V5L2 4V2Z',
  '♠':'M6 0L12 6V9L10 11H7L8 13H4L5 11H2L0 9V6Z'
};
function suitFor(joker,id) {
  return SUIT_ART[joker.key] || ({5:'♥',7:'♦',8:'♠'})[id];
}
function suitStamp(suit, x, y) {
  if (!suit) return '';
  const p=SUIT_PALETTES[suit];
  return '<g transform="translate('+x+' '+y+') scale(.72)">'+path(SUIT_PATHS[suit],p[4],p[0],1)+'</g>';
}

// Individually drawn scenes, keyed by persistent catalogue key; presentation only.
const UNIQUE_SCENES = {
  "banner": [
    "M8 8H12V52H8ZM12 10H36L31 20 36 30H12Z",
    "M15 13H29L25 20 29 27H15ZM4 50H17V55H4Z",
    "M19 16L23 20 19 24 15 20Z",
    "M10 12V48M13 11H34"
  ],
  "mystic-summit": [
    "M1 48L15 22 22 34 31 12 41 48Z",
    "M24 26L31 12 37 29 32 25 29 29ZM7 37L15 22 21 34 15 31Z",
    "M18 10L21 3 24 10 21 15Z",
    "M3 51H39M26 38L32 29 37 40"
  ],
  "abstract": [
    "M5 12H22V30H5ZM22 29H38V48H22ZM5 34L20 50H5Z",
    "M16 5L36 12 30 29 12 22ZM5 34L20 34V50Z",
    "M15 27L26 18 36 30 24 41Z",
    "M8 15H18M25 43H35M17 28L24 22"
  ],
  "blue-joker": [
    "M6 23L12 9 21 19 30 9 36 23V39L29 48H13L6 39Z",
    "M10 25H18V31H10ZM24 25H32V31H24ZM13 38H29L25 44H17Z",
    "M9 7H15V12H9ZM27 7H33V12H27Z",
    "M10 34H14M28 34H32M17 40H25"
  ],
  "bull": [
    "M6 9L14 17H28L36 9V22L30 29V43L21 51 12 43V29L6 22Z",
    "M10 13L14 21 9 24 4 18 2 8ZM32 13L28 21 33 24 38 18 40 8ZM13 35H29V44H13Z",
    "M14 26H18V30H14ZM24 26H28V30H24Z",
    "M17 39H25M21 42V46"
  ],
  "bootstraps": [
    "M8 9H25V34L35 39V50H5V43L8 34Z",
    "M12 13H21V34L29 41H9ZM5 46H35V50H5Z",
    "M11 17H22V20H11ZM11 24H22V27H11ZM11 31H22V34H11Z",
    "M13 18L20 25 13 32M7 44H33"
  ],
  "stencil": [
    "M4 8H38V49H4Z",
    "M9 13H33V44H9Z",
    "M21 16L26 23 34 24 28 31 30 39 21 35 12 39 14 31 8 24 16 23Z",
    "M6 10H36V47H6ZM21 19V34"
  ],
  "swashbuckler": [
    "M4 18L12 10H29L37 18 31 24H10ZM9 24H33V40L21 49 9 40Z",
    "M13 25H30V32H13ZM25 32L31 37 28 44 21 42Z",
    "M3 49L32 5 36 7 9 52ZM3 43L15 51 12 55Z",
    "M14 35H18M25 35H28M18 43H24"
  ],
  "card-sharp": [
    "M4 14H24V46H4ZM16 8H37V39H16Z",
    "M19 12H34V35H19ZM7 20H13V35H7Z",
    "M26 16L32 23 26 30 20 23Z",
    "M5 50L37 5M31 5H37V11"
  ],
  "supernova": [
    "M21 3L25 16 35 7 32 21 42 27 31 34 36 47 24 39 21 54 17 39 5 47 10 34 0 27 11 21 7 7 17 16Z",
    "M21 13L26 22 32 27 26 33 21 42 16 33 10 27 16 22Z",
    "M21 21L27 27 21 33 15 27Z",
    "M21 6V12M4 27H10M32 27H38"
  ],
  "erosion": [
    "M3 9H39V47H3Z",
    "M3 9H39V17L32 19 25 16 15 22 3 18ZM3 32L11 28 18 37 27 31 39 35V47H3Z",
    "M24 16L18 26 22 32 15 43 19 47 30 35 25 28 31 18Z",
    "M6 13H19M5 40H11M30 41H36"
  ],
  "misprint": [
    "M7 8H35V49H7Z",
    "M10 12H32V45H10Z",
    "M12 17H29V21H12ZM15 24H32V28H15ZM10 31H24V35H10ZM19 38H29V42H19Z",
    "M5 10L37 46M7 46L35 10"
  ],
  "acrobat": [
    "M16 8H26V18H16ZM19 18H24L29 32 39 24 41 28 30 39 22 29 11 44 5 40 17 26Z",
    "M5 12H37V15H5ZM7 49H35V53H7Z",
    "M3 11H8V16H3ZM34 11H39V16H34Z",
    "M7 15V46M35 15V46M19 12H23"
  ],
  "baseball-card": [
    "M5 7H37V50H5Z",
    "M9 11H33V39H9ZM10 42H32V46H10Z",
    "M11 33L25 14 30 17 17 36ZM25 30H32V37H25Z",
    "M27 30L31 35M30 30L26 35M12 44H29"
  ],
  "steel-joker": [
    "M6 13L15 7H27L36 13V41L27 49H15L6 41Z",
    "M10 17H32V36L25 42H17L10 36Z",
    "M12 20H18V26H12ZM24 20H30V26H24ZM15 34H27V38H15Z",
    "M9 15L16 10M30 14L34 18M12 44H28"
  ],
  "stone-joker": [
    "M3 22L10 9 29 7 39 21 34 45 23 51 7 45Z",
    "M10 16L22 11 32 16 35 31 26 44 11 42 7 29Z",
    "M12 22H17V27H12ZM25 22H30V27H25ZM16 34H26V38H16Z",
    "M12 10L16 18 11 28M29 9L25 17 31 31M20 40L24 48"
  ],
  "drivers-license": [
    "M3 12H39V44H3Z",
    "M7 16H19V37H7ZM23 18H35V22H23ZM23 25H35V28H23ZM23 31H31V34H23Z",
    "M10 20H16V26H10ZM8 30H18V35H8Z",
    "M7 40H35M23 38H33"
  ],
  "fortune-teller": [
    "M8 45H34L38 52H4ZM21 5L35 13 38 30 30 42H12L4 30 7 13Z",
    "M21 10L31 16 33 29 26 37H16L9 29 11 16Z",
    "M21 15L24 23 32 25 25 29 21 34 17 29 10 25 18 23Z",
    "M12 16L16 13M26 34L30 30M10 48H32"
  ],
  "green-joker": [
    "M5 16L15 8 21 14 27 8 37 16V39L21 50 5 39Z",
    "M9 22H18V29H9ZM24 22H33V29H24ZM12 36H30L25 43H17Z",
    "M17 4H25V11H17ZM4 13H9V18H4ZM33 13H38V18H33Z",
    "M10 32H15M27 32H32M17 40H25"
  ],
  "ride-the-bus": [
    "M3 13H39V42H3ZM6 42H14V49H6ZM28 42H36V49H28Z",
    "M7 17H15V27H7ZM18 17H26V27H18ZM29 17H35V27H29ZM7 30H35V37H7Z",
    "M5 34H9V39H5ZM33 34H37V39H33Z",
    "M3 51H39M12 38H30"
  ],
  "square-joker": [
    "M6 11H36V44H6Z",
    "M10 15H32V40H10Z",
    "M14 20H19V26H14ZM23 20H28V26H23ZM15 33H27V37H15Z",
    "M3 8H39V47H3ZM10 49H32"
  ],
  "spare-trousers": [
    "M8 9H34L37 50H24L21 29 18 50H5Z",
    "M11 14H31L32 24H10ZM10 28H17L14 45H8ZM25 28H32L34 45H28Z",
    "M18 12H24V18H18ZM11 20H15V24H11ZM27 20H31V24H27Z",
    "M21 20V28M7 47H17M25 47H35"
  ],
  "runner": [
    "M19 6H27V15H19ZM17 15H26L31 25 39 19 41 23 30 31 24 24 20 36 31 46 27 51 15 42 7 49 3 44 15 32Z",
    "M3 17H13V20H3ZM2 26H10V29H2ZM3 35H10V38H3Z",
    "M18 17H25L27 23H19Z",
    "M4 53H37M21 9H25"
  ],
  "hologram": [
    "M7 11H35V44H7ZM3 47H39V52H3Z",
    "M12 16H30V38H12Z",
    "M21 18L31 27 21 36 11 27Z",
    "M8 14H34M8 20H34M8 26H34M8 32H34M8 38H34M8 44H34"
  ],
  "red-card": [
    "M10 7H33V50H10Z",
    "M13 10H30V47H13Z",
    "M16 15H27V39H16Z",
    "M4 11V45M37 11V45M16 43H27"
  ],
  "ramen": [
    "M3 29H39L33 44 26 50H16L9 44Z",
    "M5 32H37L31 43H11ZM8 24H34V29H8Z",
    "M10 22L15 16 20 22 25 16 31 22 34 28H8Z",
    "M11 8L35 30M17 7L39 26M15 35H27M13 40H29"
  ],
  "popcorn": [
    "M8 23H34L30 51H12Z",
    "M9 23H15L17 48H13ZM20 23H24V49H20ZM30 23H34L30 49H26Z",
    "M5 18L9 11 15 14 19 7 26 12 31 8 37 15 35 23H7Z",
    "M10 18H14M20 14H24M29 18H33M12 49H30"
  ],
  "ice-cream": [
    "M9 23H33L21 53Z",
    "M12 28H30L21 48Z",
    "M8 17L12 10H17L21 5 26 10H31L35 17 32 25H10Z",
    "M15 30L26 41M26 30L16 40M18 44L24 38"
  ],
  "loyalty-card": [
    "M3 14H39V45H3Z",
    "M7 18H35V41H7Z",
    "M10 22H14V26H10ZM18 22H22V26H18ZM26 22H30V26H26ZM10 30H14V34H10ZM18 30H22V34H18ZM26 30H30V34H26Z",
    "M8 38H34M31 30L34 33 38 27"
  ],
  "flash-card": [
    "M8 8H34V49H8Z",
    "M11 11H31V46H11Z",
    "M24 14L13 30H21L17 43 30 24H23L28 14Z",
    "M4 17H7M35 17H38M4 39H7M35 39H38"
  ],
  "campfire": [
    "M4 45L12 39 29 49 37 43 39 49 28 55 13 49 5 54Z",
    "M8 38L13 26 17 30 21 9 30 25 34 19 36 36 29 45H14Z",
    "M17 40L21 25 25 34 29 31 30 41 24 46H19Z",
    "M9 47L29 52M12 14V18M34 8V12"
  ],
  "even-steven": [
    "M4 12H20V37H4ZM22 12H38V37H22Z",
    "M7 15H17V34H7ZM25 15H35V34H25Z",
    "M9 18H15V22H12V25H9V31H15V28H12V26H15V18ZM27 18H33V31H27V25H30V21H27Z",
    "M7 43H35M12 49H30"
  ],
  "odd-todd": [
    "M3 15H19V40H3ZM23 9H39V34H23Z",
    "M6 18H16V37H6ZM26 12H36V31H26Z",
    "M8 21H14V24H11V27H14V34H8V31H11V28H8ZM28 15H34V19H31V28H28V19H31V18H28Z",
    "M5 46H19M24 40H38"
  ],
  "fibonacci": [
    "M4 8H38V48H4Z",
    "M8 12H34V44H8Z",
    "M11 15H31V35H11ZM11 35H23V43H11ZM23 35H31V43H23Z",
    "M12 33Q12 16 25 16Q34 16 34 26Q34 34 26 34Q19 34 19 28Q19 23 24 23L27 26"
  ],
  "scholar": [
    "M3 16L21 7 39 16 21 25ZM10 20H32V32H10Z",
    "M7 35L21 31 35 35V48L21 45 7 48Z",
    "M21 34V45L10 43V38L21 34ZM21 34L32 38V43L21 45Z",
    "M35 18V31M13 38L18 37M24 37L29 38"
  ],
  "scary-face": [
    "M4 12L13 6 21 11 29 6 38 12V37L30 50H12L4 37Z",
    "M8 18L18 22 15 29H8ZM24 22L34 18V29H27ZM10 37L15 31 21 36 27 31 32 37 27 45H15Z",
    "M17 28L21 22 25 28 21 31Z",
    "M13 38H29M17 38V43M25 38V43"
  ],
  "smiley-face": [
    "M11 9H31L38 16V38L31 47H11L4 38V16Z",
    "M9 17H33V34L28 42H14L9 34Z",
    "M12 20H17V26H12ZM25 20H30V26H25ZM13 30H29V34L25 38H17L13 34Z",
    "M9 15H15M27 15H33M17 34H25"
  ],
  "walkie-talkie": [
    "M9 17H33V49H9ZM14 5H18V17H14Z",
    "M12 21H30V34H12ZM12 38H30V45H12Z",
    "M15 24H27V30H15ZM15 40H18V43H15ZM21 40H27V43H21Z",
    "M20 8L26 12M21 3L31 9M13 35H29"
  ],
  "photograph": [
    "M5 7H37V49H5Z",
    "M9 11H33V37H9ZM10 41H32V45H10Z",
    "M13 15H19V21H13ZM10 35L19 24 25 30 30 23 33 30V37H10Z",
    "M10 12H31M11 44H29"
  ],
  "shoot-the-moon": [
    "M28 6L36 12 38 24 31 35 17 38 7 30 4 18 11 9 13 22 23 24 29 17Z",
    "M3 44L12 40 21 45 30 39 39 43V52H3Z",
    "M6 44L33 15 37 16 35 22 11 49Z",
    "M30 15H37V22M15 12H19M17 10V14"
  ],
  "raised-fist": [
    "M8 23V12H14V7H20V10H26V14H32V20H36V35L28 44V52H13V42L6 33Z",
    "M12 24H31V34L24 42H16L12 34Z",
    "M14 10H17V24H14ZM21 13H24V24H21ZM28 17H30V24H28Z",
    "M10 28L17 24H24M15 46H26"
  ],
  "hanging-chad": [
    "M3 10H39V14H3ZM19 14H23V23H19Z",
    "M9 22H33V49H9ZM12 25H30V46H12Z",
    "M15 28H27V34H15ZM15 38H20V43H15ZM23 38H27V43H23Z",
    "M21 14V21M5 12H37M13 47H29"
  ],
  "hack": [
    "M4 15H38V40H4ZM13 42H29V48H13Z",
    "M8 19H34V36H8Z",
    "M13 23L9 27 13 31 16 29 14 27 16 25ZM29 23L33 27 29 31 26 29 28 27 26 25ZM22 22L18 33H21L25 22Z",
    "M7 38H35M11 50H31"
  ],
  "sock-buskin": [
    "M3 9H24V30L13 39 3 30ZM18 19H39V40L29 49 18 40Z",
    "M6 13H21V27L13 34 6 27ZM21 23H36V37L29 44 21 37Z",
    "M8 17H11V21H8ZM15 17H18V21H15ZM23 27H26V31H23ZM31 27H34V31H31Z",
    "M8 24Q13 30 18 24M24 39Q29 33 34 39"
  ],
  "dusk": [
    "M3 24H39V51H3Z",
    "M8 29A13 13 0 0 1 34 29Z",
    "M3 36L10 29 17 37 24 31 39 39V51H3Z",
    "M3 18H11M31 18H39M5 43H37M12 48H30"
  ],
  "blueprint": [
    "M4 9H38V48H4Z",
    "M8 13H34V44H8Z",
    "M12 17H19V25H12ZM23 29H30V40H23Z",
    "M10 15H32V42H10ZM15 25V35H23M19 20H28V29M27 26L28 29 31 26M11 39H20"
  ],
  "drunkard": [
    "M8 7H21V16L26 24V48H3V24L8 16Z",
    "M6 28H23V43H6ZM29 24H39L37 45H31Z",
    "M9 31H20V38H9ZM31 34H37V41H31Z",
    "M10 10H19M7 25H22M28 20L32 16M36 18L39 14"
  ],
  "juggler": [
    "M14 22H28V34L35 45H7L14 34Z",
    "M14 13H28V25H14Z",
    "M3 7H10V14H3ZM17 3H24V10H17ZM32 8H39V15H32Z",
    "M4 18L11 27 17 28M38 19L31 27 25 28M18 18H24"
  ],
  "merry-andy": [
    "M5 15L13 5 21 15 29 5 37 15 32 22H10ZM9 22H33V38L21 49 9 38Z",
    "M12 25H30V36L21 43 12 36Z",
    "M14 27H18V31H14ZM24 27H28V31H24ZM15 34H27V37H15Z",
    "M10 10H15M27 10H32M5 50H37"
  ],
  "splash": [
    "M2 41L10 25 16 31 21 8 27 30 35 20 40 41 32 49H10Z",
    "M5 42L12 34 18 40 25 32 31 40 38 34V46H5Z",
    "M6 8H10V12H6ZM32 7H36V13H32ZM2 21H6V25H2Z",
    "M9 45H32M14 49H28"
  ],
  "pareidolia": [
    "M3 14L13 7 21 11 29 7 39 14V39L31 49H11L3 39Z",
    "M6 23L15 16 21 21 27 16 36 23V39L28 45H14L6 39Z",
    "M10 25H16V30H10ZM26 25H32V30H26ZM16 36H26V40H16Z",
    "M3 19L12 13M30 13L39 19M20 28V33"
  ],
  "four-fingers": [
    "M7 30V12H13V29H16V7H22V29H25V10H31V30H34V17H39V36L29 50H13L5 40Z",
    "M12 31H34V37L27 46H16L10 38Z",
    "M8 14H12V18H8ZM17 9H21V14H17ZM26 12H30V16H26ZM35 19H38V23H35Z",
    "M15 35H30M18 40H26"
  ],
  "shortcut": [
    "M4 8H38V49H4Z",
    "M8 12H34V45H8Z",
    "M11 38L18 31 18 22 29 14 32 18 23 25V34L15 42Z",
    "M10 22H16V17H24M25 39H32V33M25 14H32V21"
  ],
  "golden-joker": [
    "M5 15L12 7 21 13 30 7 37 15V36L28 48H14L5 36Z",
    "M9 19H33V34L25 42H17L9 34Z",
    "M12 21H18V27H12ZM24 21H30V27H24ZM14 33H28V36H14Z",
    "M9 14L14 11M28 11L33 14M17 39H25"
  ],
  "cloud-9": [
    "M3 30L7 23H13L16 15H26L30 23H36L39 30 36 41H6Z",
    "M8 30H34V37H8Z",
    "M17 23H25V37H18V34H22V30H17ZM20 26V28H22V26Z",
    "M5 45H37M12 50H30"
  ],
  "faceless-joker": [
    "M9 9L21 5 33 9 38 20 34 43 21 50 8 43 4 20Z",
    "M12 14H30L33 23 30 38 21 44 12 38 9 23Z",
    "M5 47L15 42 21 49 27 42 37 47V53H5Z",
    "M13 17L10 23M29 17L32 23M17 44H25"
  ],
  "business-card": [
    "M3 13H39V45H3Z",
    "M7 17H35V41H7Z",
    "M10 22H20V35H10ZM24 21H32V24H24ZM24 28H32V31H24ZM24 35H29V38H24Z",
    "M12 26H18M15 22V35M9 39H33"
  ],
  "golden-ticket": [
    "M3 13H39V24L35 26V32L39 34V45H3V34L7 32V26L3 24Z",
    "M9 17H33V41H9Z",
    "M21 21L25 26 31 27 26 32 27 37 21 34 15 37 16 32 11 27 17 26Z",
    "M11 19H31M11 39H31"
  ],
  "stuntman": [
    "M11 7H31L37 16V37L29 46H13L5 37V16Z",
    "M9 20H33V31H9ZM13 35H29V41H13Z",
    "M18 10H24V18H18ZM8 22H12V29H8ZM30 22H34V29H30Z",
    "M13 22H29M3 49H39M10 53H32"
  ],
  "troubadour": [
    "M7 15L13 7H28L35 15 31 20H11ZM12 20H30V34L21 41 12 34Z",
    "M4 37L12 32 21 38 30 32 38 37V52H4Z",
    "M15 24H19V28H15ZM23 24H27V28H23ZM30 38L34 29 37 30 35 43 30 49H25V44Z",
    "M17 32H25M12 12H30M28 44L34 34"
  ],
  "constellation": [
    "M4 7H38V50H4Z",
    "M8 11H34V46H8Z",
    "M12 15H16V19H12ZM26 12H30V16H26ZM20 27H24V31H20ZM9 38H13V42H9ZM30 37H34V41H30Z",
    "M14 17L28 14 22 29 11 40M22 29L32 39M3 52H39"
  ],
  "wee-joker": [
    "M8 34L13 29 21 34 29 29 34 34V44L21 51 8 44Z",
    "M12 35H30V42L21 47 12 42Z",
    "M14 36H18V39H14ZM24 36H28V39H24ZM18 42H24V44H18Z",
    "M21 5V22M12 13H30M17 18L21 22 25 18"
  ],
  "castle": [
    "M5 20H12V12H17V20H25V12H30V20H37V50H5Z",
    "M10 25H32V47H10ZM17 8H25V19H17Z",
    "M17 35H25V50H17ZM12 28H16V33H12ZM26 28H30V33H26Z",
    "M7 23H35M10 40H16M26 40H32M21 10V17"
  ],
  "hit-the-road": [
    "M3 13H39V50H3Z",
    "M17 13H25L36 50H6Z",
    "M19 16H23V24H19ZM19 29H23V37H19ZM19 42H23V49H19Z",
    "M5 24L13 17 18 24M26 25L32 16 39 25M5 48H37"
  ],
  "throwback": [
    "M9 17L9 7 2 20 9 31V23H24L29 28V35L24 40H10V47H27L36 39V24L27 17Z",
    "M13 19H26L32 25V38L26 43H13V41H24L29 35V28L24 23H13Z",
    "M5 19L9 12V17H16V23H9V27Z",
    "M34 8V15M30 11H38M5 51H37"
  ],
  "ancient": [
    "M7 15L21 5 35 15V42L21 51 7 42Z",
    "M11 19L21 11 31 19V39L21 45 11 39Z",
    "M15 19H27V23H15ZM19 23H23V38H19ZM15 38H27V41H15Z",
    "M5 12L10 6M32 6L37 12M12 47H30"
  ],
  "rocket": [
    "M15 39L10 25 15 13 21 4 27 13 32 25 27 39Z",
    "M16 18H26V29H16ZM15 31H27V38H15Z",
    "M19 20H23V26H19ZM10 27L5 40H14ZM32 27L37 40H28ZM16 40L21 53 26 40Z",
    "M17 13L21 7 25 13M20 43V49"
  ],
  "satellite": [
    "M14 18H28V36H14Z",
    "M3 19H12V34H3ZM30 19H39V34H30Z",
    "M17 21H25V32H17ZM18 8H24V18H18Z",
    "M5 24H10M5 29H10M32 24H37M32 29H37M9 43Q21 50 33 43M13 39Q21 44 29 39"
  ],
  "delayed-gratification": [
    "M7 8H35V13H7ZM7 44H35V49H7ZM12 13H30V20L23 28 30 36V44H12V36L19 28 12 20Z",
    "M15 17H27V20L21 26ZM15 40L21 31 27 40Z",
    "M19 27H23V31H19ZM15 42H27V44H15Z",
    "M10 10H32M10 46H32M33 17V39"
  ],
  "to-the-moon": [
    "M29 5L37 12 39 23 32 34 18 37 8 29 5 17 12 8 15 21 24 23 31 15Z",
    "M5 44H37V50H5ZM9 38H16V44H9ZM17 34H24V44H17Z",
    "M25 40L34 31 38 35 29 44Z",
    "M32 31H38V37M8 48H34"
  ],
  "to-do-list": [
    "M8 9H34V50H8Z",
    "M12 13H30V46H12Z",
    "M14 18H19V23H14ZM14 29H19V34H14ZM14 40H19V44H14Z",
    "M14 19L16 21 20 16M22 20H28M14 30L16 32 20 27M22 31H28M22 42H28"
  ],
  "reserved-parking": [
    "M5 7H37V40H5ZM18 40H24V52H18Z",
    "M9 11H33V36H9Z",
    "M15 15H26V19H29V26H26V29H19V33H15ZM19 19V25H25V19Z",
    "M3 53H39M10 38H32"
  ],
  "space-joker": [
    "M8 9H34L39 20V38L29 48H13L3 38V20Z",
    "M9 19H33V34L26 39H16L9 34Z",
    "M12 22H18V27H12ZM24 22H30V27H24ZM17 29H25V34H17Z",
    "M8 15H34M12 41H30M16 45H26"
  ],
  "burnt-joker": [
    "M8 11H34L37 21 32 28 36 35 29 49H11L5 38 9 30 4 21Z",
    "M11 16H31V25L26 30 30 36 25 43H15L10 36 14 29Z",
    "M17 42L13 34 19 26 21 34 26 20 30 34 25 43Z",
    "M10 12L15 16M29 11L25 17M5 47H10M32 47H37"
  ],
  "chaos": [
    "M4 16L13 5 21 15 29 5 38 16 32 23H10ZM10 23H32V39L21 50 10 39Z",
    "M13 26H29V37L21 44 13 37Z",
    "M14 27L19 31 15 34ZM28 27L23 31 27 34ZM18 38H24V41H18Z",
    "M5 18L13 10M29 10L37 18M3 53L39 49"
  ],
  "astronomer": [
    "M5 12L31 6 35 15 9 23Z",
    "M8 14L28 9 31 15 11 20ZM18 23H25V37H18Z",
    "M16 35H27L34 50H30L21 39 12 50H8Z",
    "M31 20L36 23M4 30H8M6 28V32M33 34H37M35 32V36"
  ],
  "burglar": [
    "M5 16L12 8H30L37 16V38L29 48H13L5 38Z",
    "M9 23H33V35H9Z",
    "M12 26H18V31H12ZM24 26H30V31H24ZM15 40H27V43H15Z",
    "M8 18H34M3 49L12 45M30 45L39 49"
  ],
  "luchador": [
    "M8 10L21 5 34 10 38 21 34 43 21 50 8 43 4 21Z",
    "M9 20L17 15 21 21 25 15 33 20V31L21 38 9 31Z",
    "M12 23H17V28H12ZM25 23H30V28H25ZM17 37H25V43H17Z",
    "M21 8V17M7 31L15 42M35 31L27 42"
  ],
  "trading-card": [
    "M3 13H20V39H3ZM22 18H39V44H22Z",
    "M6 16H17V36H6ZM25 21H36V41H25Z",
    "M11 20L15 26 11 32 7 26ZM30 25L34 31 30 37 26 31Z",
    "M8 8H33L29 4M33 8L29 12M34 49H9L13 45M9 49L13 53"
  ],
  "hiker": [
    "M16 8H25V17H16ZM14 17H27L31 31 24 38 30 50H23L18 40 11 50H5L13 32Z",
    "M8 19H15V32H8ZM18 19H25V30H18Z",
    "M30 23H33V50H30ZM17 10H24V13H17Z",
    "M3 54L10 49M33 49H39M27 25L32 27"
  ],
  "midas-mask": [
    "M5 15L12 7H30L37 15V37L28 48H14L5 37Z",
    "M9 19H33V34L25 42H17L9 34Z",
    "M11 23H18V29H11ZM24 23H31V29H24ZM17 34H25V38H17Z",
    "M10 14H16M26 14H32M5 7H9M7 5V9M33 47H37M35 45V49"
  ],
  "seltzer": [
    "M15 7H27V15H15ZM12 15H30L34 23V47L29 51H13L8 47V23Z",
    "M12 25H30V45H12Z",
    "M15 29H19V33H15ZM23 34H27V38H23ZM17 40H21V44H17Z",
    "M17 10H25M15 19H27M36 12V16M34 14H38M5 8V12M3 10H7"
  ],
  "gros-michel": [
    "M7 12L13 7 16 13 14 23 20 34 30 35 36 27 39 30 37 41 29 47H18L8 39 3 25Z",
    "M10 15L13 19 11 26 17 36 25 40 33 36 36 32 34 42 27 44H20L11 37 6 25Z",
    "M7 12L13 7 16 13 12 16ZM36 27L39 30 36 35Z",
    "M10 27L17 39 27 43"
  ],
  "cavendish": [
    "M10 8L16 5 19 11 17 23 24 32 32 30 37 20 40 24 36 39 27 48 16 46 6 36 3 23Z",
    "M14 11L16 15 14 24 20 34 28 37 35 30 34 40 26 44 18 42 10 33 7 23Z",
    "M10 8L16 5 19 11 14 15ZM37 20L40 24 37 29ZM19 39H23V42H19Z",
    "M8 17L7 24M13 33L20 41M30 40L34 34"
  ],
  "showman": [
    "M7 21L11 7H31L35 21H7ZM3 21H39V28H3ZM11 28H31V40L21 49 11 40Z",
    "M12 12H30V19H12ZM15 30H27V39L21 44 15 39Z",
    "M15 31H19V35H15ZM23 31H27V35H23ZM18 38H24V40H18Z",
    "M6 51H36M4 9L8 5M34 5L38 9M11 25H31"
  ]
};
function uniqueScene(key, p) {
  const layers = UNIQUE_SCENES[key];
  if (!layers) return '';
  const [base,mid,bright,accent,warm] = p;
  const ink = '#101829';
  const [silhouette,material,detail,glints] = layers;
  const texture = Array.from({length:20}, (_, n) => rect(3+(n*7)%35,6+(n*11)%46,1,1,n%3===0?accent:mid)).join('');
  return rect(2,3,38,53,base,mid)+path('M3 44L10 40 19 45 28 40 39 44V55H3Z',mid,ink,1)+texture+
    '<g transform="translate(1 2)">'+path(silhouette,ink)+ '</g>' +
    path(silhouette,warm,ink,1)+path(material,mid,ink,1)+path(detail,accent,ink,1)+path(glints,'none',bright,1)+
    rect(4,5,3,1,bright)+rect(35,5,3,1,bright)+rect(4,52,3,1,accent)+rect(35,52,3,1,accent);
}

const KEY_MOTIFS = {
  adn:14,plan:15,astre:16,orbe:17,comete:18,
  baron:37,perkeo:36,canio:33,triboulet:34,yorick:32,
  greedy:25,lusty:24,wrathful:26,gluttonous:27,arrowhead:28,'onyx-agate':29,'rough-gem':30,bloodstone:31,
  'invisible-joker':39,blueprint:15,brainstorm:40,mime:38,'half-joker':19,
  'joker':19,'balatro-joker':19,'jolly':19,'zany':19,'mad':19,
  'crazy':19,'droll':19,stencil:20,'fortune-teller':22,
  banner:5,photograph:21,'card-sharp':21,'red-card':21,
  'flash-card':21,'loyalty-card':21,abstract:6,hologram:6,
  'campfire':11, 'ice-cream':9, 'popcorn':11,'chicot':35,
  'raised-fist':20,'drunkard':23,'splash':8,'juggler':23
};
function motifFor(joker,id) {
  if (id < 19) return id;
  const key= joker.key || '';
  if (Object.prototype.hasOwnProperty.call(KEY_MOTIFS,key)) return KEY_MOTIFS[key];
  if (/moon|night|black|dusk|eclipse/i.test(key)) return 8;
  if (/star|sun|supernova|astr|cosm/i.test(key)) return 16;
  if (/arrow|wind|runner|acrobat|swift/i.test(key)) return 1;
  if (/stone|steel|bull|onyx|agate|gem/i.test(key)) return 12;
  if (/flower|seed|green|blood/i.test(key)) return 2;
  if (/card|photograph|license|deck|baseball/i.test(key)) return 21;
  if (/face|mask|pareidolia|smil|scary/i.test(key)) return 19;
  return (id * 7 + 3) % 24;
}
export function jokerArtwork(joker,id) {
  // Dedicated original illustrations for four iconic Jokers.
  // No IDs, effects, seeds, or saved data are changed by this presentation layer.
  const sprite = signaturePositions[id];
  if (sprite) {
    return '<span class="joker-illustration joker-made-card joker-signature-image" aria-hidden="true" data-art-id="' + id + '" style="background-image:url(' + signatureSheet + ');background-size:200% 200%;background-position:' + sprite[0] + '% ' + sprite[1] + '%;background-repeat:no-repeat"></span>';
  }
  const passivePosition = PASSIVE_POSITIONS[joker.key];
  if (passivePosition) {
    return '<span class="joker-illustration joker-made-card joker-passive-image" aria-hidden="true" data-art-id="' + id +
      '" style="background-position:' + passivePosition[0] + '% ' + passivePosition[1] + '%"></span>';
  }
  const rank = joker.legendary || joker.rarity === 'legendary' ? 3 : joker.rarity === 'rare' ? 2 : joker.rarity === 'uncommon' ? 1 : 0;
  const suit=suitFor(joker,id);
  const p=SUIT_PALETTES[suit] || PALETTES[(id + rank * 2) % PALETTES.length];
  const [base,mid,bright,accent,warm]=p;
  const selected=motifFor(joker,id);
  const light = rank >= 2 ? '#ffebb1' : '#f8e8c7';
  const ornaments = path('M5 15V6H14M36 6H45V15M5 60V69H14M36 69H45V60', null, bright, 1);
  const sparks = [rect(4,4,2,2,bright),rect(36,8,2,2,accent),rect(8,57,2,2,warm),rect(36,57,2,2,bright)].join('');
  const tiled = Array.from({ length: 5 }, (_, n) => rect(2+(n*9+id*3)%37,7+(n*13+id)%51,2,2,mid)).join('');
  const horizon = path('M0 49L7 46 13 51 20 48 27 53 35 49 42 52V67H0Z', base, mid, 1);
  // Each Joker receives a stable, original heraldic detail, even when motifs repeat.
  // This distinguishes large inventories without altering IDs, effects or saved runs.
  const emblem = (id * 11 + selected * 3) % 4;
  const medallion = [
    path('M16 57L21 52 26 57 21 62Z',accent,bright,1),
    circle(21,57,5,accent,bright,1),
    path('M15 60L21 51 27 60Z',accent,bright,1),
    path('M16 53H26V61H16Z',accent,bright,1)
  ][emblem];
  const starfield = Array.from({ length: 4 }, (_, n) => {
    const x = 7 + ((id * 13 + n * 17) % 28);
    const y = 8 + ((id * 7 + n * 11) % 10);
    return rect(x,y,1+(n%2),1+(n%2),n%2 ? accent : bright);
  }).join('');
  const artwork = horizon + tiled + starfield + (uniqueScene(joker.key, p) || scene(selected, mid, base, bright, warm)) + medallion + sparks;
  const card = '<svg class="joker-pixel-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 75" aria-hidden="true" focusable="false" shape-rendering="crispEdges">' +
    rect(0,0,50,75,'#101829') + rect(1,1,48,73,light) +
    rect(3,3,44,69,base) + rect(4,4,42,67,mid) + rect(5,5,40,65,base) +
    '<svg x="4" y="4" width="42" height="67" viewBox="0 0 42 67" overflow="hidden">' + artwork + '</svg>' +
    ornaments + suitStamp(suit,5,5) + suitStamp(suit,36,60) + rect(14,70,22,1,bright) +
    '</svg>';
  return '<span class="joker-illustration joker-made-card" aria-hidden="true" data-art-id="'+id+'">'+card+'</span>';
}
