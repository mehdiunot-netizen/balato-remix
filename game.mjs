import { cardChips, jokers, matchesSuit } from './jokers.mjs?v=29';
export { jokers };

const suits = ['♠', '♥', '♣', '♦'];
export const deck = suits.flatMap(suit =>
  Array.from({ length: 13 }, (_, i) => ({ id: suit + (i + 2), suit, rank: i + 2 }))
);
const legacyBlinds = [
  { name: 'Le Parvis', target: 125 },
  { name: 'La Verrière', target: 220 },
  { name: 'Le Belvédère', target: 340 },
  { name: 'Le Phare', target: 475 },
  { name: 'L’Alizé', target: 620 },
  { name: 'L’Œil du vent', target: 800 },
];

const bosses = [
  { name: 'Le Grain', rule: 'Trois mains à jouer.', plays: 3 },
  { name: 'La Brume', rule: 'Sept cartes en main.', size: 7 },
  { name: 'Le Contrevent', rule: 'Deux défausses.', discards: 2 },
];

// New runs opt in to this seeded boss catalogue; older saves retain their rules.
export const bossCatalogue = [
 {key:'club',name:'Le Trèfle noir',rule:'Les trèfles ne marquent pas.',suit:'♣',min:1},
 {key:'goad',name:'La Pique',rule:'Les piques ne marquent pas.',suit:'♠',min:1},
 {key:'window',name:'La Fenêtre',rule:'Les carreaux ne marquent pas.',suit:'♦',min:1},
 {key:'head',name:'Le Cœur fermé',rule:'Les cœurs ne marquent pas.',suit:'♥',min:1},
 {key:'psychic',name:'Le Devin',rule:'Jouer exactement cinq cartes.',min:1},
 {key:'manacle',name:'Les Menottes',rule:'Une carte de moins en main.',size:7,min:1},
 {key:'hook',name:'Le Crochet',rule:'Deux cartes gardées sont défaussées après chaque main.',min:1},
 {key:'pillar',name:'Le Pilier',rule:'Les cartes déjà jouées durant cette mise sont neutralisées.',min:1},
 {key:'wall',name:'La Muraille',rule:'Objectif doublé.',scale:2,min:2},
 {key:'water',name:'Le Déluge',rule:'Aucune défausse au départ.',discards:0,min:2},
 {key:'needle',name:'L’Aiguille',rule:'Une seule main ; objectif réduit de moitié.',plays:1,scale:.5,min:2},
 {key:'flint',name:'Le Silex',rule:'Jetons et multiplicateur de base divisés par deux.',min:2},
 {key:'arm',name:'Le Bras',rule:'La combinaison jouée perd un niveau, minimum 1.',min:2},
 {key:'mouth',name:'La Bouche',rule:'Une seule combinaison autorisée pendant la blinde.',min:2},
 {key:'eye',name:'L’Œil',rule:'Chaque combinaison ne peut marquer qu’une fois.',min:3},
 {key:'tooth',name:'La Dent',rule:'Perds un crédit par carte jouée.',min:3},
 {key:'plant',name:'La Ronce',rule:'Les figures ne marquent pas.',min:4},
 {key:'serpent',name:'Le Serpent',rule:'Pioche exactement trois cartes après chaque action.',min:5},
 {key:'ox',name:'Le Bœuf',rule:'Jouer ta combinaison la plus utilisée vide tes crédits.',min:6},
 {key:'leaf',name:'La Feuille verte',rule:'Toutes les cartes sont neutralisées jusqu’à la vente d’un joker.',final:true},
 {key:'vessel',name:'Le Vase violet',rule:'Objectif triplé.',scale:3,final:true},
 {key:'house',name:'La Maison close',rule:'La main initiale est cachée.',min:2},
 {key:'wheel',name:'La Roue',rule:'Une carte piochée sur sept est cachée.',min:2},
 {key:'fish',name:'Le Poisson',rule:'Les cartes piochées après une main jouée sont cachées.',min:2},
 {key:'mark',name:'La Marque',rule:'Les figures piochées sont cachées.',min:2},
 {key:'acorn',name:'Le Gland ambré',rule:'Mélange les jokers et les retourne.',final:true},
 {key:'heart',name:'Le Cœur écarlate',rule:'Neutralise un joker différent après chaque main.',final:true},
 {key:'bell',name:'La Cloche bleue',rule:'Une carte est obligatoirement sélectionnée.',final:true},
];
function bossChoices(state,ante){
 const eligible=bossCatalogue.filter(b=>ante%8===0?b.final:!b.final&&b.min<=ante);
 const random=seededRandom(state.seed,'boss-catalogue-v82',ante);
 const pool=shuffle(eligible,random);
 // The seeded route offers three distinct bosses, including only finishers every eighth ante.
 return pool.slice(0,3);
}
const CLASSIC_ROUNDS = 24;
// Shop stock and equipped Joker capacity are distinct limits.
export const SHOP_OFFER_LIMIT = 5;
export const JOKER_SLOT_LIMIT = 5;
export const decks = [
 {id:'red',name:'Rouge',text:'+1 défausse par blinde.',discards:1},
 {id:'blue',name:'Bleu',text:'+1 main à jouer par blinde.',plays:1},
 {id:'yellow',name:'Jaune',text:'+10 crédits au départ.',credits:10},
 {id:'green',name:'Vert',text:'2 crédits par main et 1 par défausse restantes, sans intérêts.',green:true},
 {id:'black',name:'Noir',text:'+1 emplacement Joker ; −1 main à jouer.',slots:1,plays:-1},
 {id:'magic',name:'Magique',text:'Commence avec deux Fous et la Boule de cristal.',vouchers:['crystal-ball'],inventory:['tarot-fool','tarot-fool']},
 {id:'nebula',name:'Nébuleuse',text:'Commence avec le Télescope ; −1 emplacement consommable.',vouchers:['telescope'],consumables:-1},
 {id:'ghost',name:'Fantôme',text:'Commence avec un Sortilège ; des Spectrales apparaissent en boutique.',inventory:['spectral-hex'],spectral:true},
 {id:'abandoned',name:'Abandonné',text:'40 cartes, sans Valets, Dames ni Rois.',variant:'abandoned'},
 {id:'checkered',name:'Damier',text:'26 cœurs et 26 piques.',variant:'checkered'},
 {id:'zodiac',name:'Zodiaque',text:'Commence avec Marchand Tarot, Marchand Planète et Surstock.',vouchers:['tarot-merchant','planet-merchant','overstock']},
 {id:'painted',name:'Peint',text:'+2 cartes en main ; −1 emplacement Joker.',size:2,slots:-1},
 {id:'anaglyph',name:'Anaglyphe',text:'Gagne un tag double à chaque boss vaincu.',doubleTag:true},
 {id:'plasma',name:'Plasma',text:'Équilibre jetons et multiplicateur avant le score ; objectifs doublés.',plasma:true},
 {id:'erratic',name:'Erratique',text:'52 cartes aux rangs et enseignes aléatoires, fixés par la seed.',variant:'erratic'}
];
export const deckRule=state=>decks.find(d=>d.id===state?.deckId)??{};
// The selected level fixes the rules for the entire run.
export const difficulties = [
  { id: 'classique', name: 'Classique', rule: 'Règles de base.' },
  { id: 'maree', name: 'Marée basse', rule: 'Les petites blindes ne donnent plus de prime de base.', noSmallBase: true },
  { id: 'houle', name: 'Houle', rule: 'Objectifs plus élevés à partir de la mise 2.', targetGrowth: 0.04 },
  { id: 'rafale', name: 'Rafale', rule: 'Une défausse de moins par blinde.', discards: -1 },
  { id: 'courant', name: 'Courant contraire', rule: 'Intérêts plafonnés à 3 crédits.', interestCap: 3 },
  { id: 'tempete', name: 'Tempête', rule: 'Les objectifs progressent encore plus vite.', targetGrowth: 0.08 },
  { id: 'nuit', name: 'Nuit noire', rule: 'Une carte de moins en main.', handSize: -1 },
  { id: 'large', name: 'Grand large', rule: 'Une main jouable de moins par blinde.', plays: -1 },
];

const difficultyRules = difficulties.map((_, level) =>
  Object.assign({}, ...difficulties.slice(0, level + 1)));
export function difficultyFor(state) {
  const level = difficulties.findIndex(({ id }) => id === state.difficultyId);
  return difficultyRules[Math.max(0, level)];
}

function difficultyTarget(state, target, ante) {
  const growth = difficultyFor(state).targetGrowth ?? 0;
  if (!growth) return target;
  return Math.min(Number.MAX_SAFE_INTEGER, Math.round(target * (1 + growth * (ante - 1)) / 5) * 5);
}

const hasVoucher=(state,id)=>(state?.vouchers??[]).includes(id);
export const jokerSlotLimit=state=>JOKER_SLOT_LIMIT+(deckRule(state).slots??0);
export const shopOfferLimit=state=>SHOP_OFFER_LIMIT+Number(hasVoucher(state,'overstock'));
export const handSizeFor=state=>Math.max(1,(blindFor(state)?.size??8)+(deckRule(state).size??0)+jokerRuleTotal(state,'extraHandSize')+(difficultyFor(state).handSize??0));
function initialDeck(state){
 const variant=deckRule(state).variant;
 if(variant==='abandoned')return deck.filter(c=>c.rank<11||c.rank===14);
 if(variant==='checkered')return deck.map(c=>({...c,suit:c.suit==='♦'?'♥':c.suit==='♣'?'♠':c.suit}));
 if(variant==='erratic'){const random=seededRandom(state.seed,'erratic-deck',0);return deck.map((_,i)=>({id:'erratic-'+i,suit:suits[Math.floor(random()*4)],rank:2+Math.floor(random()*13)}));}
 return deck;
}

export const characters = [
  { id: 'classique', name: 'Sans personnage', mark: '♠', text: 'Règles classiques, sans bonus.' },
  { id: 'riche', name: 'Le Riche', mark: '¤', text: '+10 crédits au début de la partie.' },
  { id: 'chanceux', name: 'Le Chanceux', mark: '✦', text: 'Une carte de ton paquet reçoit un Tarot aléatoire, fixé par la seed.' },
  { id: 'as-copieur', name: 'L’As Copieur', mark: '⌘', text: 'Commence avec ADN : la première main de chaque blinde copie la carte jouée seule dans le paquet et dans ta main.' },
  { id: 'negatif', name: 'Le Négatif', mark: '◐', text: 'Tous les jokers achetés sont négatifs : ils ne prennent pas de place.' },
  { id: 'multiplieur', name: 'Le Multiplieur', mark: '✺', text: 'Commence avec un joker polychrome aléatoire qui donne ×1,5 au multiplicateur final.' },
  { id: 'marchand', name: 'Le Marchand', mark: '◇', text: '−20 % sur les achats en boutique, arrondis au crédit inférieur.' },
  { id: 'stratege', name: 'Le Stratège', mark: '♜', text: '+2 défausses à chaque blinde.' },
  { id: 'magicien', name: 'Le Magicien', mark: '✧', text: 'Quatre emplacements de consommables au lieu de deux.' },
  { id: 'joueur', name: 'Le Joueur', mark: '★', text: 'Commence avec un joker légendaire aléatoire, fixé par la seed.' },
  { id: 'copieur-supreme', name: 'Le Copieur Suprême', mark: '▣', text: 'Commence avec Plan, qui copie le pouvoir du joker immédiatement à sa droite.' },
  { id: 'tricheur', name: 'Le Tricheur', mark: '♠', text: 'Chaque main jouée est considérée comme la première de la blinde.' },
];
export const characterFor = state => characters.find(c => c.id === state?.character) ?? characters[0];
// Purchased Bons are kept by the run and never consume a Joker slot.
export const vouchers = [
  { id: 'remise', name: 'Bon de remise', mark: '◇', price: 7,
    text: '−1 crédit sur tous les prix futurs en boutique.' },
  { id: 'relance', name: 'Bon du second souffle', mark: '↺', price: 7,
    text: 'Les relances de boutique coûtent 2 crédits de moins.' },
  { id: 'main', name: 'Bon de la main', mark: '♠', price: 8,
    text: '+1 main à chaque nouvelle blinde.' },
  { id: 'poche', name: 'Bon de poche', mark: '✧', price: 8,
    text: '+1 emplacement permanent de consommable.' },
  {id:'crystal-ball',name:'Boule de cristal',mark:'◉',price:10,text:'+1 emplacement consommable.',deckVoucher:true},
  {id:'telescope',name:'Télescope',mark:'◉',price:10,text:'Les packs Planète contiennent la Planète de la main la plus jouée.',deckVoucher:true},
  {id:'tarot-merchant',name:'Marchand Tarot',mark:'✦',price:10,text:'Les Tarots apparaissent plus souvent en boutique.',deckVoucher:true},
  {id:'planet-merchant',name:'Marchand Planète',mark:'◉',price:10,text:'Une seconde offre Planète remplace parfois l’offre de consommable.',deckVoucher:true},
  {id:'overstock',name:'Surstock',mark:'▣',price:10,text:'+1 offre de Joker en boutique.',deckVoucher:true},
];

function hasEquippedJoker(state,key) {
  return (state.owned ?? []).some(id => jokers[id]?.key === key);
}
function jokerProgressKey(key) {
  return ({
    'green-joker':'green', 'ride-the-bus':'bus', 'square-joker':'square',
    'spare-trousers':'trousers', 'red-card':'red',
    'ice-cream':'icecream', 'flash-card':'flash'
  })[key] ?? key;
}
function raiseJokerProgress(state,key,amount) {
  if (!hasEquippedJoker(state,key) || !amount) return state;
  const old=state.jokerProgress ?? {};
  const field=jokerProgressKey(key);
  return { ...state, jokerProgress:{...old,[field]:Math.max(0,(old[field]??0)+amount)} };
}
function roundSuit(state,key){return suits[Math.floor(seededRandom(state.seed,key,state.round)()*4)];}
function prepareJokerPlay(state,cards,name) {
  let next=raiseJokerProgress(state,'green-joker',1);
  if (hasEquippedJoker(next,'ride-the-bus')) {
    const face=cards.some(c=>c.rank>=11&&c.rank<=13);
    const old=next.jokerProgress ?? {};
    next={...next,jokerProgress:{...old,bus:face?0:(old.bus??0)+1}};
  }
  if (cards.length===4) next=raiseJokerProgress(next,'square-joker',4);
  if (['Double paire','Full','Full couleur'].includes(name)) next=raiseJokerProgress(next,'spare-trousers',2);
  if (name==='Quinte' || name==='Quinte flush')
    next=raiseJokerProgress(next,'runner',15);
  return next;
}

function levelUp(state,name){return {...state,handLevels:{...(state.handLevels??{}),[name]:handLevelFor(state,name)+1}};}
export const shopPrice = (state, price) => {
  const base = state?.character === 'marchand' ? Math.floor(price * 0.8) : price;
  return Math.max(1, base - Number((state?.vouchers ?? []).includes('remise')));
};


function blindAt(round) {
  const ante = Math.floor(round / 3) + 1;
  const type = round % 3;
  const rawTarget = 300 * 1.22 ** (ante - 1) * [1, 1.5, 2][type];
  const target = Math.min(Number.MAX_SAFE_INTEGER, Math.round(rawTarget / 5) * 5);
  if (type === 2) return { ante, target, kind: 'Boss', ...bosses[(ante - 1) % bosses.length] };
  const name = type === 0 ? 'Petite blinde' : 'Grosse blinde';
  return { ante, target, kind: name, name };
}

export const blinds = Array.from({ length: CLASSIC_ROUNDS }, (_, round) => blindAt(round));

export function blindFor(state) {
  if (state.legacy) return legacyBlinds[state.round];
  if (!Number.isSafeInteger(state.round) || state.round < 0) return undefined;
  const blind = state.phase !== 'casino' && state.selectedBlind
    ? state.selectedBlind
    : state.round < CLASSIC_ROUNDS ? blinds[state.round] : state.endless ? blindAt(state.round) : undefined;
  if (!blind) return undefined;
  const original = state.target !== undefined ? { ...blind, target: state.target }
    : !state.selectedBlind && state.difficultyId ? { ...blind, target: difficultyTarget(state, blind.target, blind.ante) }
    : blind;
  if(original.kind === 'Boss' && (hasEquippedJoker(state,'chicot')||state.bossNeutralized)){
    const {key,suit,scale,...neutral}=original;
    return {...neutral,plays:4,size:8,discards:3,rule:'Boss neutralisé'};
  }
  return original;
}

// Each round and purpose has its own stream. Replays and previews never advance it.
function seededRandom(seed, purpose, round) {
  let hash = 2166136261;
  for (const char of JSON.stringify([seed, purpose, round])) {
    hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
  }
  return () => {
    hash = (hash + 0x6d2b79f5) | 0;
    let bits = Math.imul(hash ^ (hash >>> 15), hash | 1);
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
    return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSeed() {
  return Array.from(globalThis.crypto.getRandomValues(new Uint32Array(2)),
    number => number.toString(36).padStart(7, '0')).join('').toUpperCase();
}

export function restoreRun(state) {
  // Older saved runs were restricted to seven launch jokers. Preserve the save
  // itself, but make today's full tested shop pool available on continuation.
  const next = { ...state, seed: state.seed ?? createSeed(),
    catalogSize: jokers.length };
  // A modern saved run with a seed is already non-legacy. Do not inject a
  // redundant legacy:false field: it changes the save shape on each reload.
  // Only seedless prototype runs need explicit legacy migration.
  if (state.legacy === undefined && !state.seed) next.legacy = true;
  // Older Casino saves accidentally inherited "pack purchased" flags from
  // previous rounds. Recover only unmarked flags in an active Casino shop;
  // modern purchases carry their own round stamp and remain one per shop.
  if (next.phase === 'shop' && Array.isArray(next.casinoPath) && next.casinoPath.length) {
    if (next.packBought && !Number.isInteger(next.packBoughtRound)) next.packBought = false;
    if (next.jokerPackBought && !Number.isInteger(next.jokerPackBoughtRound)) next.jokerPackBought = false;
  }
  // Existing saved shops with three offers keep those same cards and receive
  // the two additional seeded offers when opened after this update.
  if (next.phase === 'shop' && Array.isArray(next.offers) &&
      next.offers.length > 0 && !next.offers.includes(null) &&
      next.offers.length < shopOfferLimit(next)) {
    const missing = shopOfferLimit(next) - next.offers.length;
    const additions = drawShopJokers(next, 'shop-five-migration', next.round).offers
      .filter(id => !next.offers.includes(id)).slice(0, missing);
    return { ...next, offers: [...next.offers, ...additions],
      shopSeen: [...new Set([...(next.shopSeen ?? []), ...additions])] };
  }
  return next;
}

export const augures = {
  prism: { name: 'Prisme', mark: '✧', text: '+10 au multiplicateur quand cette carte marque.' },
  steel: { name: 'Armure', mark: '◆', text: '×1,5 au multiplicateur quand cette carte reste en main.' },
  gold: { name: 'Ducat', mark: '¤', text: '+3 crédits si cette carte reste en main quand tu gagnes la blinde.' },
  bonus: { name: 'Réserve', mark: '✚', text: '+30 jetons quand cette carte marque.' },
  prune: { name: 'Fil coupé', mark: '✂', text: 'Retire définitivement de une à cinq cartes de ton choix.' },
  wild: { name: 'Caméléon', mark: '✺', text: 'Compte comme n’importe quelle enseigne, sans changer son rang.' },
};


/* The nine blind positions never change. Skip rewards are drawn per seed
   and ante, so each column offers three different types of bonuses instead
   of a permanent free Tarot pack in a fixed position. */
export const casinoRooms = [
  { name: 'Coffre doré', mark: '¤', reward: 'coins', amount: 4, info: '+4 crédits immédiatement' },
  { name: 'Grand coffre', mark: '✧', reward: 'coins', amount: 7, info: '+7 crédits immédiatement' },
  { name: 'Salle des mains', mark: '♠', reward: 'hands', amount: 2, info: '+2 mains à la prochaine blinde' },
  { name: 'Tour des mains', mark: '♜', reward: 'hands', amount: 3, info: '+3 mains à la prochaine blinde' },
  { name: 'Hall négatif', mark: '◐', reward: 'negative', amount: 2, info: 'Deux jokers deviennent négatifs dans 3 blindes' },
  { name: 'Salle du boss', mark: '★', reward: 'boss', amount: 10, info: '+10 crédits après la prochaine victoire contre un boss' },
  { name: 'Épreuve du boss', mark: '⚑', reward: 'boss', amount: 15, info: '+15 crédits après la prochaine victoire contre un boss' },
  { name: 'Salon des tarots', mark: '✺', reward: 'pack', amount: 1, info: 'Un pack Tarot offert' },
];

function casinoSkipRewards(seed, anteIndex, column) {
  const random = seededRandom(seed, 'casino-skip-rewards', anteIndex * 2 + column);
  // No duplicate bonus types in a single Skip: choose among 4 types first.
  const types = shuffle(['coins', 'hands', 'negative', 'boss'], random).slice(0, 3);
  const selected = types.map(type => {
    const variants = casinoRooms.filter(room => room.reward === type);
    return variants[Math.floor(random() * variants.length)];
  });
  // Across both skippable columns, the chance of a free pack is 20% per
  // ante, never twice; the other 80% of antes have no free pack at all.
  const rare = seededRandom(seed, 'casino-skip-rare-pack', anteIndex);
  const packColumn = rare() < 0.2 ? Math.floor(rare() * 2) : -1;
  if (column === packColumn)
    selected[Math.floor(random() * selected.length)] = casinoRooms.find(room => room.reward === 'pack');
  return shuffle(selected, random);
}

export function casinoAvailable(state) {
  return !state.legacy && Number.isSafeInteger(state.round) &&
    (state.endless || state.round + 1 < CLASSIC_ROUNDS);
}

// Nine distinct blinds, three per column, travelled from left to right.
export function casinoBoard(state) {
  if (!casinoAvailable(state) && state.phase !== 'casino') return [];
  const nextRound = state.round + 1;
  if (!state.endless && nextRound >= CLASSIC_ROUNDS) return [];
  const anteIndex = Math.floor(nextRound / 3);
  const step = nextRound % 3;
  const prior = (state.casinoPath ?? []).find(entry => entry.round === nextRound - 1);
  const priorLane = prior?.lane ?? null;
  const visits = (state.casinoPath ?? []).filter(entry =>
    entry.round >= anteIndex * 3 && entry.round < anteIndex * 3 + 3);
  const rewardsByColumn = [casinoSkipRewards(state.seed, anteIndex, 0),
    casinoSkipRewards(state.seed, anteIndex, 1)];
  return [0,1,2].flatMap(column => [0,1,2].map(lane => {
    const base = blindAt(anteIndex * 3 + column);
    const boss = column === 2 ? (state.bossRulesVersion ? bossChoices(state,anteIndex+1)[lane] : bosses[(anteIndex + lane) % bosses.length]) : null;
    const blind = {
      ...(state.bossRulesVersion&&boss?{ante:base.ante,kind:base.kind,target:base.target}:base), ...(boss ?? {}),
      name: column === 0 ? 'Petite blinde ' + (lane + 1) :
        column === 1 ? 'Grosse blinde ' + (lane + 1) : boss.name,
      target: Math.round(difficultyTarget(state, base.target, base.ante) * (boss?.scale ?? 1) * (deckRule(state).plasma?2:1) * (1 + lane * .12) / 5) * 5,
    };
    const visit = visits.find(entry => entry.round === anteIndex * 3 + column);
    return { column, lane, blind, reward: column === 2 ? null : rewardsByColumn[column][lane],
      active: column === step,
      reachable: column === step && (step === 0 || priorLane === null || Math.abs(lane-priorLane) <= 1),
      visited: visit?.lane === lane, skipped: visit?.lane === null, completed: column < step };
  }));
}
export function casinoOffers(state) {
  return casinoBoard(state).filter(offer => offer.active);
}
export function openCasino(state) {
  if (state.phase !== 'shop' || !casinoAvailable(state)) return state;
  return { ...copyShopConsumable(state), phase: 'casino', casinoSkipSummary: [] };
}
export function startInCasino(seed = createSeed(), character = 'classique',deckId, difficultyId) {
  const initial = start(seed, character, deckId, difficultyId);
  const { target, selectedBlind, ...withoutBlind } = initial;
  return { ...withoutBlind, bossRulesVersion:1, phase: 'casino', round: -1,
    casinoPath: [], casinoTags: [],
    casinoSkipSummary: [], freeCasinoPacks: 0 };
}
export function chooseCasinoRoom(state, lane) {
  if (state.phase !== 'casino' || !Number.isInteger(lane)) return state;
  const offer = casinoOffers(state).find(choice => choice.lane === lane);
  if (!offer || !offer.reachable) return state;
  const nextRound = state.round + 1;
  const path = [...(state.casinoPath ?? []), { round: nextRound, lane }];
  return deal({ ...state, round: nextRound, target: undefined,
    selectedBlind: offer.blind, casinoLane: lane, casinoPath: path,
    casinoSkipSummary: [] });
}
function addCasinoTag(state, room, roomId, nextRound) {
  const { reward: kind, info: label } = room;
  if (kind === 'coins') return { ...state, credits: state.credits + (room.amount ?? 4) };
  if (kind === 'pack') return { ...state, freeCasinoPacks: (state.freeCasinoPacks ?? 0) + 1 };
  const tags = state.casinoTags ?? [];
  return { ...state, casinoTags: [...tags, {
    id: 'tag-' + nextRound + '-' + roomId, kind, label, amount: room.amount,
    remaining: kind === 'negative' ? 3 : null,
  }] };
}
export function skipCasinoRow(state) {
  if (state.phase !== 'casino') return state;
  const offers = casinoOffers(state);
  const nextRound = state.round + 1;
  if (offers.length !== 3 || nextRound % 3 === 2) return state;
  let next = { ...state };
  // Atomic skip: all three tags from the visible blind cards, with no selection.
  for (const option of offers)
    next = addCasinoTag(next, option.reward, option.lane, nextRound);
  if((next.doubleTags??0)>0){next=addCasinoTag(next,offers[0].reward,'double-'+offers[0].lane,nextRound);next.doubleTags--;}
  const { target, selectedBlind, ...withoutBlind } = next;
  next = { ...withoutBlind, round: nextRound, phase: 'casino',
    casinoSkipSummary: offers.map(option => option.reward.info),
    casinoPath: [...(next.casinoPath ?? []), { round: nextRound, lane: null }] };
  return !next.endless && nextRound >= CLASSIC_ROUNDS - 1
    ? { ...next, phase: 'win' } : next;
}
export function openCasinoBonusPack(state) {
  if (state.phase !== 'casino' || !(state.freeCasinoPacks > 0)) return state;
  const { candidates, kinds } = augureOptions(state);
  const eligibleKinds = kinds.filter(kind => kind === 'prune' || candidates.length);
  if (!eligibleKinds.length) return state;
  const random = seededRandom(state.seed, 'casino-bonus-pack', (state.casinoPath ?? []).length + state.round * 53);
  const available = shuffle(eligibleKinds, random);
  const drawn = shuffle(candidates, random);
  const choices = available.slice(0, 3).map((augure, index) =>
    augure === 'prune' ? { id: 'prune', augure } : { ...(drawn[index % drawn.length]), augure });
  return { ...state, phase: 'pack', choices, freeCasinoPacks: state.freeCasinoPacks - 1,
    returnToCasino: true };
}
function resolveCasinoTagsOnDeal(state) {
  let extraHands = 0;
  const keep = [];
  const negativeSlots = [...(state.negativeSlots ?? [])];
  const random = seededRandom(state.seed, 'casino-negative', state.round);
  for (const tag of state.casinoTags ?? []) {
    if (tag.kind === 'hands') { extraHands += tag.amount ?? 3; continue; }
    if (tag.kind !== 'negative') { keep.push(tag); continue; }
    if (tag.remaining > 1) { keep.push({ ...tag, remaining: tag.remaining - 1 }); continue; }
    const eligible = state.owned.map((_, index) => index).filter(i => !negativeSlots.includes(i));
    if (!eligible.length) { keep.push({ ...tag, remaining: 0 }); continue; }
    negativeSlots.push(...shuffle(eligible, random).slice(0, 2));
  }
  return { ...state, negativeSlots, casinoTags: keep, casinoExtraHands: extraHands };
}

export const packs = [
  { name: 'Pack Tarot', price: 4, count: 3 },
  { name: 'Grand pack Tarot', price: 6, count: 5 },
  { name: 'Pack Tarot géant', price: 8, count: 6 },
];
export const jokerPacks = [
  { name: 'Pack Joker', price: 4, count: 2 },
  { name: 'Grand pack Joker', price: 6, count: 4 },
];
// Original Astral consumables: never inserted in the numeric Joker catalogue.
export const astralPacks = [
  { name: 'Pack Astral', price: 5, count: 2 },
  { name: 'Grand pack Astral', price: 7, count: 3 },
];
export const astralEffects = [
  { id: 'ombre', name: 'Ombre céleste', mark: '◐', text: 'Rend négatif un Joker équipé.', target: 'joker-not-negative' },
  { id: 'aurore', name: 'Aurore', mark: '✺', text: 'Rend polychrome un Joker équipé.', target: 'joker-not-polychrome' },
  { id: 'reflet', name: 'Reflet astral', mark: '◈', text: 'Crée une copie négative permanente du Joker choisi.', target: 'joker' },
  { id: 'comete', name: 'Comète', mark: '☄', text: '+2 mains lors de la prochaine blinde.', target: null },
  { id: 'meteorite', name: 'Météorite', mark: '✦', text: '+2 défausses lors de la prochaine blinde.', target: null },
  { id: 'tresor', name: 'Trésor stellaire', mark: '¤', text: 'Gagne 8 crédits immédiatement.', target: null },
];

// Two reusable inventory slots; purchase offers follow the same seed as the run.
// Permanent hand levels. The existing level-one Contre-Pli scores remain
// unchanged, so old saves keep their original score until a planet is used.
export const planets = [
  ['pluton','Pluton','Carte haute',10,1],
  ['mercure','Mercure','Paire',15,1],
  ['uranus','Uranus','Double paire',20,1],
  ['venus','Vénus','Brelan',20,2],
  ['saturne','Saturne','Quinte',30,3],
  ['jupiter','Jupiter','Couleur',15,2],
  ['terre','Terre','Full',25,2],
  ['mars','Mars','Carré',30,3],
  ['neptune','Neptune','Quinte flush',40,4],
  ['planete-x','Planète X','Quintuplé',35,3,true],
  ['ceres','Cérès','Full couleur',40,4,true],
  ['eris','Éris','Quintuplé couleur',50,3,true],
].map(([key,name,hand,chips,mult,secret=false]) => ({
  id:'planet-'+key, name, hand, chips, mult, secret, category:'planet',
  mark:'◉', price:3, text:`${hand} : +1 niveau permanent (+${chips} jetons, +${mult} multiplicateur).`
}));

export function handLevelFor(state, name) {
  const value = state?.handLevels?.[name];
  return Number.isSafeInteger(value) && value >= 1 ? value : 1;
}

export function planetOffer(state) {
  if (state.phase !== 'shop' || state.planetBoughtRound === state.round) return undefined;
  const eligible = planets.filter(p => !p.secret ||
    (state.handHistory ?? []).some(h => h.name === p.hand));
  const random = seededRandom(state.seed, 'planet-shop', state.round);
  return eligible[Math.floor(random()*eligible.length)];
}

// Celestial boosters use their own RNG stream; existing shop draws are unchanged.
export const planetPacks = [
  { name:'Pack Planète', price:4, count:3, picks:1 },
  { name:'Grand pack Planète', price:6, count:5, picks:1 },
  { name:'Pack Planète géant', price:8, count:5, picks:2 },
];
export function offeredPlanetPack(state) {
  if (state.phase !== 'shop' || state.planetPackBoughtRound === state.round) return undefined;
  const random = seededRandom(state.seed, 'planet-pack-offer', state.round);
  return Math.floor(random() * planetPacks.length);
}
export function openPlanetPack(state, id) {
  const pack = planetPacks[id];
  if (!Number.isInteger(id) || !pack || offeredPlanetPack(state) !== id ||
      state.credits < (hasEquippedJoker(state,'astronomer')?0:shopPrice(state, pack.price))) return state;
  const eligible = planets.filter(p => !p.secret ||
    (state.handHistory ?? []).some(h => h.name === p.hand));
  const choices = shuffle(eligible, seededRandom(state.seed, 'planet-pack-content', state.round))
    .slice(0, pack.count).map(p=>p.id);
  if(hasVoucher(state,'telescope')){
    const counts=new Map();for(const h of state.handHistory??[])counts.set(h.name,(counts.get(h.name)??0)+1);
    const most=[...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]??'Carte haute';
    const guaranteed=eligible.find(p=>p.hand===most)?.id;
    if(guaranteed&&!choices.includes(guaranteed))choices[0]=guaranteed;
  }
  return { ...state, phase:'planet-pack', credits:state.credits-(hasEquippedJoker(state,'astronomer')?0:shopPrice(state,pack.price)),
    planetPackBoughtRound:state.round, planetPackChoices:choices, planetPackPicks:pack.picks,
    planetPackUsed:0 };
}
export function choosePlanetPack(state, id) {
  if (state.phase !== 'planet-pack') return state;
  if (id === null) {
    const next = { ...state, phase:'shop', planetPackChoices:[], planetPackPicks:0 };
    return state.planetPackUsed ? next : raiseJokerProgress(next,'red-card',3);
  }
  const planet = planets.find(p=>p.id===id);
  if (!planet || !state.planetPackChoices?.includes(id) || !(state.planetPackPicks>0)) return state;
  const picks = state.planetPackPicks - 1;
  return raiseJokerProgress({ ...state, phase:picks ? 'planet-pack':'shop',
    planetPackChoices:picks ? state.planetPackChoices.filter(p=>p!==id):[],
    planetPackPicks:picks, planetPackUsed:(state.planetPackUsed??0)+1,lastConsumable:id,usedPlanets:[...new Set([...(state.usedPlanets??[]),id])],
    handLevels:{ ...(state.handLevels??{}), [planet.hand]:handLevelFor(state,planet.hand)+1 } },'constellation',1);
}

export const tarots=[
 {id:'tarot-fool',name:'Le Fou',mark:'✦',category:'tarot',price:3,text:'Crée une copie de la dernière carte Tarot ou Planète utilisée, sauf Le Fou.'},
 {id:'tarot-hermit',name:'L’Ermite',mark:'¤',category:'tarot',price:3,text:'Double les crédits, gain maximum 20.'},
 {id:'tarot-temperance',name:'Tempérance',mark:'¤',category:'tarot',price:3,text:'Gagne la valeur de vente des Jokers, maximum 50.'},
 {id:'tarot-high-priestess',name:'La Papesse',mark:'◉',category:'tarot',price:3,text:'Crée jusqu’à deux Planètes.'},
 {id:'tarot-emperor',name:'L’Empereur',mark:'✦',category:'tarot',price:3,text:'Crée jusqu’à deux Tarots.'},
 {id:'tarot-wheel',name:'La Roue de fortune',mark:'◈',category:'tarot',price:3,text:'Une chance sur quatre de rendre un Joker sans édition polychrome, brillant ou holographique.'},
 {id:'tarot-judgement',name:'Le Jugement',mark:'★',category:'tarot',price:3,text:'Crée un Joker aléatoire si une place est libre.'}
];
export const spectrals=[
 {id:'spectral-hex',name:'Sortilège',mark:'✺',category:'spectral',price:4,text:'Rend polychrome un Joker sans édition et détruit les autres Jokers.'},
 {id:'spectral-black-hole',name:'Trou noir',mark:'●',category:'spectral',price:4,text:'Augmente toutes les combinaisons d’un niveau.'},
 {id:'spectral-soul',name:'Âme',mark:'★',category:'spectral',price:4,text:'Crée un Joker légendaire si une place est libre.'},
 {id:'spectral-wraith',name:'Spectre',mark:'☾',category:'spectral',price:4,text:'Crée un Joker rare et ramène les crédits à zéro.'}
];
export const consumables = [
  { id: 'bourse', name: 'Bourse', mark: '¤', text: 'Double tes crédits (gain maximal : 50 crédits).', price: 4 },
  { id: 'relance', name: 'Défausse bonus', mark: '↺', text: '+1 défausse pour cette blinde (ancienne sauvegarde).', price: 4 },
  { id: 'souffle', name: 'Souffle', mark: '✷', text: '+1 main pour cette blinde.', price: 5 },
  ...planets,
  ...tarots,
  ...spectrals,
];
export const CONSUMABLE_SLOTS = 2;
export const consumableSlotsUsed=state=>(state.consumables??[]).length-(state.negativeConsumableSlots??[]).length;
const removeConsumableSlot=(state,slot)=>({consumables:state.consumables.filter((_,i)=>i!==slot),...(state.negativeConsumableSlots?{negativeConsumableSlots:state.negativeConsumableSlots.filter(i=>i!==slot).map(i=>i>slot?i-1:i)}:{})});
function copyShopConsumable(state){if(!state.consumables?.length)return state;const ids=state.owned??[];const resolves=(i,seen=new Set())=>{if(i<0||i>=ids.length||seen.has(i))return false;const j=jokers[ids[i]];seen=new Set([...seen,i]);return j?.copyNext?resolves(i+1,seen):j?.copyLeftmost?resolves(0,seen):j?.key==='perkeo';};let next=state;for(let i=0;i<ids.length;i++)if(resolves(i)){const r=seededRandom(state.seed,'perkeo',state.round*1000+i),index=Math.floor(r()*next.consumables.length);next={...next,negativeConsumableSlots:[...(next.negativeConsumableSlots??[]),next.consumables.length],consumables:[...next.consumables,next.consumables[index]]};}return next;}
export const consumableSlotsFor = state => CONSUMABLE_SLOTS +
  (state?.character === 'magicien' ? 2 : 0) + Number(hasVoucher(state,'poche'))+Number(hasVoucher(state,'crystal-ball'))+(deckRule(state).consumables??0);

export function consumableOffer(state) {
  if (state.phase !== 'shop' || state.consumableBought) return undefined;
  const available = consumables.filter(item => item.id !== 'relance' && !item.category);
  if(state.deckId){available.push(...tarots);if(hasVoucher(state,'tarot-merchant'))available.push(...tarots);if(deckRule(state).spectral)available.push(...spectrals,...spectrals);if(hasVoucher(state,'planet-merchant'))available.push(...planets.filter(p=>!p.secret));}
  // Alternate the available items with a seed-defined starting point.
  // A given seed is still reproducible, but neighbouring shops differ.
  const random = seededRandom(state.seed, 'consumable-offer-cycle', 0);
  return available[(Math.floor(random() * available.length) + state.round) % available.length];
}

export function buyConsumable(state, id, shelf) {
  const planet = planets.some(p => p.id === id);
  const dedicated = planetOffer(state);
  const fromPlanetSlot = shelf === 'planet' || (shelf === undefined && dedicated?.id === id);
  const offer = fromPlanetSlot ? dedicated : consumableOffer(state);
  if (!offer || id !== offer.id ||
      consumableSlotsUsed(state) >= consumableSlotsFor(state) ||
      state.credits < (planet&&hasEquippedJoker(state,'astronomer')?0:shopPrice(state, offer.price))) return state;
  return { ...state, credits: state.credits - (planet&&hasEquippedJoker(state,'astronomer')?0:shopPrice(state, offer.price)),
    consumables: [...(state.consumables ?? []), id],
    ...(fromPlanetSlot ? { planetBoughtRound: state.round } : { consumableBought: true }) };
}

// Cards can be rearranged without using them, including identical copies.
// Array order is persisted in the existing save format.
export function reorderConsumable(state, from, to) {
  const inventory = state.consumables ?? [];
  if (!Number.isInteger(from) || !Number.isInteger(to) ||
      from < 0 || to < 0 || from >= inventory.length ||
      to >= inventory.length || from === to) return state;
  const reordered = [...inventory];
  const [card] = reordered.splice(from, 1);
  reordered.splice(to, 0, card);
  const slots=inventory.map((_,i)=>i);const [moved]=slots.splice(from,1);slots.splice(to,0,moved);
 return {...state,consumables:reordered,...(state.negativeConsumableSlots?{negativeConsumableSlots:state.negativeConsumableSlots.map(i=>slots.indexOf(i))}:{})};
}


// Sell one card by its exact inventory slot, without applying its power.
// Match Joker resale: half the base price, rounded down, at least 1 credit.
// Removing by slot (not id) also handles duplicate and legacy consumables.
export function sellConsumable(state, slot) {
  const inventory = state?.consumables;
  if (!Array.isArray(inventory) || !Number.isInteger(slot) ||
      slot < 0 || slot >= inventory.length) return state;
  const card = consumables.find(item => item.id === inventory[slot]);
  if (!card) return state;
  const value = Math.max(1, Math.floor(card.price / 2));
  return raiseJokerProgress({...state,credits:state.credits+value,...removeConsumableSlot(state,slot)},'campfire',1);
}

export function useConsumable(state, slot) {
  if (!['play', 'shop'].includes(state.phase) || !Number.isInteger(slot)) return state;
  const inventory = state.consumables ?? [];
  if (slot < 0 || slot >= inventory.length) return state;
  const id = inventory[slot];
  const planet = planets.find(p => p.id === id);
  const special=tarots.find(c=>c.id===id)??spectrals.find(c=>c.id===id);
  if (!planet && !special && id !== 'bourse' && state.phase !== 'play') return state;
  const next = {...state,...removeConsumableSlot(state,slot)};
  if(special)return useSpecialConsumable(state,next,special);
  if (planet) return raiseJokerProgress({ ...next,lastConsumable:id, usedPlanets:[...new Set([...(state.usedPlanets??[]),id])], handLevels: { ...(state.handLevels ?? {}),
    [planet.hand]: handLevelFor(state, planet.hand) + 1 } },'constellation',1);
  if (id === 'bourse') return { ...next, credits: state.credits + Math.min(50, state.credits) };
  if (id === 'relance') return { ...next, discards: state.discards + 1 };
  if (id === 'souffle') return { ...next, plays: state.plays + 1 };
  return state;
}


function useSpecialConsumable(state,next,item){
 const rng=seededRandom(state.seed,item.id,state.round*100000+(state.specialUsed??0));
 const pick=pool=>pool.length?pool[Math.floor(rng()*pool.length)]:undefined;
 const free=()=>Math.max(0,consumableSlotsFor(next)-consumableSlotsUsed(next));
 const create=(pool,count)=>{const ids=[];let candidates=pool.filter(c=>!(next.consumables??[]).includes(c.id));for(let i=0;i<Math.min(count,free())&&candidates.length;i++){const c=pick(candidates);ids.push(c.id);candidates=candidates.filter(x=>x.id!==c.id);}return ids;};
 const addJoker=(rarity)=>{if(state.character!=='negatif'&&jokerSlotsUsed(next)>=jokerSlotLimit(next))return null;
  const eligible=jokers.map((j,id)=>({j,id})).filter(({j,id})=>!j.prototype&&!next.owned.includes(id)&&(rarity==='legendary'?j.legendary:rarity?j.rarity===rarity&&!j.legendary:!j.legendary));
  const entry=pick(eligible);if(!entry)return null;return {...next,owned:[...next.owned,entry.id],...(state.character==='negatif'?{negativeSlots:[...(next.negativeSlots??[]),next.owned.length]}:{})};};
 let result=next;
 switch(item.id){
 case 'tarot-fool':{const last=state.lastConsumable;if(!last||last===item.id||!consumables.some(c=>c.id===last&&['tarot','planet'].includes(c.category))||!free())return state;result={...next,consumables:[...next.consumables,last]};break;}
 case 'tarot-hermit':result={...next,credits:next.credits+Math.min(20,Math.max(0,next.credits))};break;
 case 'tarot-temperance':result={...next,credits:next.credits+Math.min(50,next.owned.reduce((v,id)=>v+Math.max(1,Math.floor(jokers[id].price/2)),0))};break;
 case 'tarot-high-priestess':case 'tarot-emperor':{const pool=item.id==='tarot-emperor'?tarots.filter(c=>c.id!==item.id):planets.filter(c=>!c.secret||(state.handHistory??[]).some(h=>h.name===c.hand));const ids=create(pool,2);if(!ids.length)return state;result={...next,consumables:[...next.consumables,...ids]};break;}
 case 'tarot-wheel':{const eligible=next.owned.map((_,i)=>i).filter(i=>![...(next.negativeSlots??[]),...(next.polychromeSlots??[]),...(next.foilSlots??[]),...(next.holoSlots??[])].includes(i));if(!eligible.length)return state;if(rng()<.25){const slot=pick(eligible),field=pick(['foilSlots','holoSlots','polychromeSlots']);result={...next,[field]:[...(next[field]??[]),slot]};}break;}
 case 'tarot-judgement':case 'spectral-soul':case 'spectral-wraith':{result=addJoker(item.id==='spectral-soul'?'legendary':item.id==='spectral-wraith'?'rare':null);if(!result)return state;if(item.id==='spectral-wraith')result={...result,credits:0};break;}
 case 'spectral-black-hole':for(const p of planets)result=levelUp(result,p.hand);break;
 case 'spectral-hex':{const eligible=next.owned.map((_,i)=>i).filter(i=>![...(next.negativeSlots??[]),...(next.polychromeSlots??[]),...(next.foilSlots??[]),...(next.holoSlots??[])].includes(i));if(!eligible.length)return state;const slot=pick(eligible);result={...next,owned:[next.owned[slot]],negativeSlots:[],polychromeSlots:[0],foilSlots:[],holoSlots:[],...(state.bossDisabledSlot!=null?{bossDisabledSlot:state.bossDisabledSlot===slot?0:null}:{})};break;}
 default:return state;
 }
 return {...result,specialUsed:(state.specialUsed??0)+1,...(item.category==='tarot'?{tarotsUsed:(state.tarotsUsed??0)+1,...(item.id==='tarot-fool'?{}:{lastConsumable:item.id})}:{})};
}
export const planetPrice=(state,price)=>hasEquippedJoker(state,'astronomer')?0:shopPrice(state,price);

export function evaluate(cards, owned = [], { hand = cards, firstPlay = false, trace = false, polychromeSlots = [], jokerState = {} } = {}) {
  if (!cards.length || cards.length > 5) throw new RangeError('Choisir de 1 à 5 cartes.');
  const sorted = [...cards].sort((a, b) => b.rank - a.rank);
  const groups = new Map();
  for (const card of sorted) {
    if (!groups.has(card.rank)) groups.set(card.rank, []);
    groups.get(card.rank).push(card);
  }
  const sets = [...groups.values()].sort((a, b) => b.length - a.length);
  const [first, second = []] = sets;
  const ranks = [...groups.keys()];
  const five = sorted.length === 5;
  const need = owned.some((id,slot)=>slot!==jokerState.disabledSlot&&jokers[id]?.fourFingers) ? 4 : 5;
  const gap = owned.some((id,slot)=>slot!==jokerState.disabledSlot&&jokers[id]?.shortcut) ? 2 : 1;
  const flushCards = suits.map(suit=>sorted.filter(card=>matchesSuit(card,suit))).find(group=>group.length>=need) ?? [];
  const flush = flushCards.length>=need;
  const sequence = (values) => {
    const ordered = [...new Set(values)].sort((a,b)=>b-a);
    const candidates = [ordered,ordered.includes(14)?ordered.filter(r=>r!==14).concat(1):ordered];
    for (const candidate of candidates) for(let i=0;i+need<=candidate.length;i++){
      const run=candidate.slice(i,i+need);
      if(run.slice(1).every((rank,k)=>run[k]-rank>=1&&run[k]-rank<=gap))
        return run.map(r=>r===1?14:r);
    }
    return [];
  };
  const straightRanks=sequence(ranks);
  const straight=straightRanks.length>=need;
  const straightCards=sorted.filter((card,index)=>straightRanks.includes(card.rank)&&sorted.findIndex(c=>c.rank===card.rank)===index);
  const straightFlushCards=sorted.filter(card=>flushCards.includes(card)||straightCards.includes(card));

  let result;
  // Duplicates from ADN can unlock combinations impossible in a normal 52-card deck.
  if (flush && first.length === 5) result = ['Quintuplé couleur', 160, 16, sorted];
  else if (flush && first.length === 3 && second.length === 2) result = ['Full couleur', 140, 14, sorted];
  else if (first.length === 5) result = ['Quintuplé', 120, 12, sorted];
  else if (straight && flush) result = ['Quinte flush', 90, 8, straightFlushCards];
  else if (first.length === 4) result = ['Carré', 65, 7, first];
  else if (first.length === 3 && second.length === 2) result = ['Full', 50, 6, sorted];
  else if (flush) result = ['Couleur', 40, 5, flushCards];
  else if (straight) result = ['Quinte', 35, 5, straightCards];
  else if (first.length === 3) result = ['Brelan', 30, 4, first];
  else if (first.length === 2 && second.length === 2) result = ['Double paire', 25, 3, [...first, ...second]];
  else if (first.length === 2) result = ['Paire', 15, 2, first];
  else result = ['Carte haute', 8, 1, first];

  const [name, initialBase, initialMultiplier, normalScoring] = result;
  const planet = planets.find(p => p.hand === name);
  const upgrades = handLevelFor(jokerState, name) - 1;
  const base = Math.ceil((initialBase + upgrades * (planet?.chips ?? 0))/(jokerState.halfBase?2:1));
  const multiplier = Math.ceil((initialMultiplier + upgrades * (planet?.mult ?? 0))/(jokerState.halfBase?2:1));
  const scoring = owned.some((id,slot)=>slot!==jokerState.disabledSlot&&jokers[id]?.allScoring) ? sorted : normalScoring;
  // Nested patterns are valid: full houses contain pairs and triples,
  // and straight flushes count as both a straight and a flush.
  const contains = {
    pair: sets.some(group => group.length >= 2),
    three: sets.some(group => group.length >= 3),
    twoPair: sets.filter(group => group.length >= 2).length >= 2,
    four: sets.some(group => group.length >= 4),
    straight, flush,
  };
  const history = jokerState.handHistory ?? [];
  const context = {
    name, contains, played: cards, firstPlay,
    held: hand.filter(card => !cards.some(c => c.id === card.id)),
    owned, ownedCount: owned.length,
    plays: jokerState.plays, discards: jokerState.discards,
    credits: jokerState.credits ?? 0, pileCount: jokerState.pileCount ?? 0,
    jokerSlots: jokerState.jokerSlots??JOKER_SLOT_LIMIT,
    occupiedSlots: jokerState.occupiedSlots ?? owned.length,
    stencilCount: owned.filter(id => jokers[id]?.key === 'stencil').length,
    handCountBefore: history.filter(h => h.round === jokerState.round && h.name === name).length,
    handCountTotal: history.filter(h => h.name === name).length,
    handsPlayed: history.length,
    fullDeckCount: jokerState.fullDeckCount ?? 52,
    enhancedCount: jokerState.enhancedCount ?? 0,
    steelCount: jokerState.steelCount ?? 0,
    stoneCount: jokerState.stoneCount ?? 0,
    progress: jokerState.progress ?? {},
    tarotsUsed: jokerState.tarotsUsed ?? 0,
    lowestHeldId: null,
    allFaces:owned.some((id,slot)=>slot!==jokerState.disabledSlot&&jokers[id]?.allFaces),
    misprintRoll: jokerState.misprintRoll ?? 0,skipped:jokerState.skipped??0,ancientSuit:jokerState.ancientSuit??'♥',
  };
  if (context.held.length) context.lowestHeldId =
    [...context.held].sort((a,b) => a.rank - b.rank)[0].id;
  const disabled = new Set(jokerState.debuffedIds??[]);
  let chips = base + scoring.reduce((sum, card) => sum + (disabled.has(card.id)?0:cardChips(card)+(jokerState.cardBonuses?.[card.id]??0)), 0);
  let mult = multiplier;
  let factor = 1;
  const steps = trace ? [{ type: 'base', chips: base, mult: multiplier, cardChips: chips - base }] : null;
  const factors = [];
  const timeline = trace ? [] : null;
  let undisplayedCardChips = chips - base;
  const record = (type, source = {}) => timeline?.push({
    type, ...source, chips: chips - undisplayedCardChips, mult,
  });
  record('base');
  const scoredEvents=[];
  // Card and held-card factors resolve at their trigger, before Joker-wide bonuses.
  // Keep the established final-factor contract for existing global Jokers.
  let cardStage = true;
  let creditsEarned = 0;
  const applied = (payout, source = {}) => {
    const [extraChips = 0, extraMult = 0, extraFactor = 1] = payout ?? [0,0,1];
    chips += extraChips;
    mult += extraMult;
    if (cardStage) mult *= extraFactor;
    else factor *= extraFactor;
    if (source.credit) {
      creditsEarned += source.credit;
      steps?.push({ type:'credit',name:source.name??'Joker',credits:source.credit });
    }
    if (steps && (extraChips || extraMult))
      steps.push({ type:'add', ...source, chips:extraChips, mult:extraMult });
    if (extraChips || extraMult || source.credit || (cardStage && extraFactor !== 1))
      record('effect', { ...source, extraChips, extraMult, factor: cardStage ? extraFactor : 1 });
    if (steps && extraFactor !== 1)
      (cardStage ? steps : factors).push({ type:'factor', ...source, factor:extraFactor });
  };
  // A copier resolves to the neighbouring ability, never to itself and never
  // through a circular chain. This works for scored, held and retrigger powers.
  const jokerAt = (slot, seen = new Set()) => {
    if (!Number.isInteger(slot) || slot < 0 || slot >= owned.length || seen.has(slot))
      return null;
    const joker = jokers[owned[slot]];
    if (!joker||slot===jokerState.disabledSlot) return null;
    const nextSeen = new Set([...seen,slot]);
    if (joker.copyNext) return jokerAt(slot + 1, nextSeen);
    if (joker.copyLeftmost) return jokerAt(0, nextSeen);
    return joker;
  };
  const resolved = owned.map((_, slot) => jokerAt(slot));
  const perCard = (card, index, repeat) => {
    scoredEvents.push(card.id);
    const isFace = c => context.allFaces || (c.rank >= 11 && c.rank <= 13);
    const firstFace = scoring.findIndex(isFace);
    const cardContext = { ...context, firstScored:index===0,
      firstScoredFace:isFace(card)&&firstFace===index,
      isFace:isFace(card),
      coin:seededRandom(jokerState.seed??'','bloodstone:'+card.id,
        (jokerState.round??0)*100000+context.handsPlayed*10+repeat)()<.5 };
    const contribution = cardChips(card) + (jokerState.cardBonuses?.[card.id] ?? 0);
    if (repeat) applied([contribution,0,1], { name:'Carte répétée', cardId:card.id, repeat });
    else {
      undisplayedCardChips -= contribution;
      record('card', { cardId:card.id, name:card.rank + card.suit, extraChips:contribution });
    }
    if (card.augure === 'prism')
      applied([0,10,1], { name:augures.prism.name });
    else if (card.augure === 'bonus')
      applied([30,0,1], { name:augures.bonus.name });
    for (const [slot, joker] of resolved.entries()) {
      if (joker?.scoredBonus) {
        const credit = joker.scoredCredit?.(card,cardContext) ?? (joker.key === 'rough-gem' && matchesSuit(card,'♦') ? 1 : 0);
        applied(joker.scoredBonus(card,{...cardContext,currentSlot:slot}),
          {id:owned[slot],slot,credit,name:joker.name});
      }
    }
    return cardContext;
  };
  // Card triggers take place before independent Joker effects.
  for (const [index, card] of scoring.entries()) {
    if(disabled.has(card.id)) continue;
    const cardContext = perCard(card,index,false);
    let repeats = 0;
    for (const joker of resolved) if (joker?.scoredRetriggers)
      repeats += Math.max(0, Math.min(10,joker.scoredRetriggers(card,cardContext) || 0));
    for (let repeat=1;repeat<=repeats;repeat++) perCard(card,index,repeat);
  }
  for (const card of context.held) {
    if(disabled.has(card.id)) continue;
    const repeats = resolved.reduce((n,joker) =>
      n + (joker?.heldRetriggers ? Math.max(0,Math.min(10,joker.heldRetriggers(card,context)||0)) : 0),0);
    for(let repeat=0;repeat<=repeats;repeat++) {
      if (card.augure === 'steel') applied([0,0,1.5],{name:augures.steel.name});
      for(const [slot,joker] of resolved.entries()) if(joker?.heldBonus){
        const heldContext={...context,currentSlot:slot,isFace:context.allFaces||card.rank>=11&&card.rank<=13,coin:seededRandom(jokerState.seed??'','held:'+card.id+':'+slot,(jokerState.round??0)*100000+context.handsPlayed*20+repeat)()<.5};
        applied(joker.heldBonus(card,heldContext),{id:owned[slot],slot,credit:joker.heldCredit?.(card,heldContext)??0});
      }
    }
  }
  cardStage = false;
  for(const [slot,joker] of resolved.entries()) if(joker)
    applied(joker.bonus(scoring,{...context,currentSlot:slot}),{id:owned[slot],slot});
  for (const slot of polychromeSlots) {
    if (!Number.isInteger(slot) || slot < 0 || slot >= owned.length || slot===jokerState.disabledSlot) continue;
    applied([0,0,1.5],{name:'Polychrome',slot});
  }
  const preFactorMult = mult;
  if (timeline) {
    for (const { type: _type, factor: multiplier, ...source } of factors) {
      mult *= multiplier;
      record('factor', { ...source, factor: multiplier });
    }
  }
  mult = preFactorMult * factor;
  for (const slot of jokerState.foilSlots ?? []) {
    if (slot >= 0 && slot < owned.length && slot !== jokerState.disabledSlot) {
      chips += 50;
      record('edition', { name:'Brillant', slot, extraChips:50 });
    }
  }
  for (const slot of jokerState.holoSlots ?? []) {
    if (slot >= 0 && slot < owned.length && slot !== jokerState.disabledSlot) {
      mult += 10;
      record('edition', { name:'Holographique', slot, extraMult:10 });
    }
  }
  if (jokerState.plasma) {
    const balanced = Math.floor((chips + mult) / 2);
    chips = mult = balanced;
    record('balance', { name:'Plasma' });
  }
  record('total', { total:Math.floor(chips * mult) });
  const resultScore = { name, chips, mult, total: Math.floor(chips * mult) };
  if (creditsEarned) resultScore.creditsEarned = creditsEarned;
  if (steps) {resultScore.timeline = timeline;resultScore.steps = steps.concat(factors);if(owned.some(id=>['hiker','midas-mask','wee-joker'].includes(jokers[id]?.key)))resultScore.scoredEvents=scoredEvents;}
  return resultScore;
}

function shuffle(items, random) {
  const mixed = [...items];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}

// Deterministic, non-repeating shop deck. Prototype/legendary jokers remain
// excluded from ordinary offers, but no historical 7-joker cap survives.
function shopJokerPool(state) {
  return jokers.map((joker, id) => ({ joker, id }))
    .filter(({ joker, id }) => (!state.owned.includes(id)||hasEquippedJoker(state,'showman')) && !joker.legendary && !joker.prototype && (!joker.v84||state.bossRulesVersion||joker.key==='ice-cream') && (joker.key!=='cavendish'||state.cavendishUnlocked))
    .map(({ id }) => id);
}
function drawShopJokers(state, purpose = 'shop', round = state.round) {
  const pool = shopJokerPool(state);
  const previous = new Set(state.offers ?? []);
  const seen = new Set(state.shopSeen ?? []);
  const random = seededRandom(state.seed, purpose, round);
  // Fill from never-seen jokers first, then previously seen ones, keeping
  // the preceding offer out until strictly necessary.
  const fresh = shuffle(pool.filter(id => !seen.has(id) && !previous.has(id)), random);
  const repeated = shuffle(pool.filter(id => seen.has(id) && !previous.has(id)), random);
  const lastResort = shuffle(pool.filter(id => previous.has(id)), random);
  const offers = [...fresh, ...repeated, ...lastResort].slice(0, shopOfferLimit(state));
  const visited = [...new Set([...(state.shopSeen ?? []), ...offers])];
  // All eligible jokers have appeared: start another cycle next shop.
  const shopSeen = pool.length && pool.every(id => visited.includes(id)) ? offers : visited;
  return { offers, shopSeen };
}

export function bossDebuffsCard(state,card){
 const blind=blindFor(state);
 if(!blind?.key) return false;
 if(blind.suit) return matchesSuit(card,blind.suit);
 if(blind.key==='plant') return hasEquippedJoker(state,'pareidolia')||(card.rank>=11&&card.rank<=13);
 if(blind.key==='leaf') return !state.bossJokerSold;
 if(blind.key==='pillar') return (state.handHistory??[]).some(h=>h.round<state.round&&Math.floor(h.round/3)===Math.floor(state.round/3)&&(h.cards??[]).some(c=>c.id===card.id));
 return false;
}
function bossHandAllowed(state,cards,name){
 const key=blindFor(state)?.key;
 const history=(state.handHistory??[]).filter(h=>h.round===state.round&&h.accepted!==false);
 return !(key==='psychic'&&cards.length!==5 || key==='eye'&&history.some(h=>h.name===name) || key==='mouth'&&history.length&&history[0].name!==name);
}
function prepareScoredHand(state, cards, next) {
  const dnaCopies = [];
  // Copies enter the hand immediately and become permanent deck cards.
  // Multiple triggering jokers can push the hand beyond its usual size.
  const boss=blindFor(state)?.key;
  const name=evaluate(cards,state.owned,{jokerState:{disabledSlot:bossDisabledJoker(state)}}).name;
  const allowed=bossHandAllowed(state,cards,name);
  if (allowed && !state.firstHandPlayed && cards.length === 1) {
    const existing = state.bonusCards ?? [];
    const source = cards[0];
    for (let i = 0; i < dnaActivations(state); i++) {
      dnaCopies.push({ ...source, id: 'adn-' + state.round + '-' + (existing.length + i) });
    }
    if (dnaCopies.length) {
      next.bonusCards = [...existing, ...dnaCopies];
      const improvement = state.enhancements?.[source.id] ?? source.augure;
      if (improvement) {
        next.enhancements = { ...state.enhancements };
        for (const copy of dnaCopies) {
          copy.augure = improvement;
          next.enhancements[copy.id] = improvement;
        }
      }
    }
  }
  if (allowed) next = prepareJokerPlay(next, cards, name);
  if(allowed&&hasEquippedJoker(state,'space-joker')&&seededRandom(state.seed,'space',state.round*10000+(state.handHistory??[]).length)()<.25) next=levelUp(next,name);
  if (dnaCopies.length) next=raiseJokerProgress(next,'hologram',dnaCopies.length);
  return { next, dnaCopies, boss, name, allowed };
}

export function previewHand(state, cards, trace = false) {
  const { next } = prepareScoredHand(state, cards, { ...state, plays: state.plays - 1 });
  return scorePreparedHand(state, next, cards, trace);
}

function scorePreparedHand(state, prepared, cards, trace) {
  return scoreHand({ ...state, jokerProgress: prepared.jokerProgress,
    bonusCards: prepared.bonusCards, handLevels: prepared.handLevels }, cards, trace);
}

function scoreHand(state, cards, trace) {
  const blind=blindFor(state);
  const name=evaluate(cards,state.owned,{jokerState:{disabledSlot:bossDisabledJoker(state)}}).name;
  const levels=blind?.key==='arm'?{...(state.handLevels??{}),[name]:Math.max(1,handLevelFor(state,name)-1)}:state.handLevels;
  const result=evaluate(cards, state.owned, {
    hand: state.hand,
    firstPlay: state.character === 'tricheur' || !state.firstHandPlayed,
    trace,
    polychromeSlots: state.polychromeSlots ?? [],
    jokerState: {
      plays:state.plays, discards:state.discards, credits:state.credits,
      pileCount:state.pile?.length ?? 0, occupiedSlots:jokerSlotsUsed(state),
      round:state.round, handHistory:state.handHistory ?? [],
      fullDeckCount:remainingDeck(state).length,
      enhancedCount:Object.keys(state.enhancements ?? {}).length,
      steelCount:Object.values(state.enhancements ?? {}).filter(x=>x==='steel').length,
      stoneCount:Object.values(state.enhancements ?? {}).filter(x=>x==='stone').length,
      progress:state.jokerProgress ?? {},
      handLevels:levels,jokerSlots:jokerSlotLimit(state),plasma:deckRule(state).plasma,foilSlots:state.foilSlots,holoSlots:state.holoSlots,cardBonuses:state.cardBonuses,skipped:(state.casinoPath??[]).filter(x=>x.lane===null).length,ancientSuit:roundSuit(state,'ancient'),disabledSlot:bossDisabledJoker(state),halfBase:blind?.key==='flint',debuffedIds:state.hand.filter(c=>bossDebuffsCard(state,c)).map(c=>c.id),
      tarotsUsed:state.tarotsUsed ?? 0, seed:state.seed,
      misprintRoll:Math.floor(seededRandom(state.seed,'joker-misprint',
        state.round*100000+(state.handHistory?.length??0))()*24),
    },
  });
  return bossHandAllowed(state,cards,result.name)?result:{name:result.name,chips:0,mult:0,total:0,bossRejected:true,...(trace?{steps:[]}: {})};
}

export function start(seed = createSeed(), character = 'classique', deckId, difficultyId) {
  const chosen = characters.some(c => c.id === character) ? character : 'classique';
  const selectedDeck=decks.find(d=>d.id===deckId);
  const state = { seed, character: chosen, round: 0,...(selectedDeck?{deckId:selectedDeck.id}:{}),
    credits: (chosen === 'riche' ? 13 : 3)+(selectedDeck?.credits??0),
    owned: [], handHistory: [], consumables: [], catalogSize: jokers.length, shopSeen: [] };
  if (difficulties.some(({ id }) => id === difficultyId && id !== 'classique')) state.difficultyId = difficultyId;
  if(selectedDeck?.inventory)state.consumables=[...selectedDeck.inventory];
  if(selectedDeck?.vouchers)state.vouchers=[...selectedDeck.vouchers];
  const random = seededRandom(seed, 'character-start', 0);
  if (chosen === 'chanceux') {
    const initial=initialDeck(state);const card = initial[Math.floor(random() * initial.length)];
    const kinds = Object.keys(augures).filter(id => id !== 'prune');
    state.enhancements = { [card.id]: kinds[Math.floor(random() * kinds.length)] };
  }
  if (chosen === 'as-copieur') state.owned = [jokers.findIndex(j => j.key === 'adn')];
  if (chosen === 'copieur-supreme') state.owned = [jokers.findIndex(j => j.key === 'plan')];
  if (chosen === 'multiplieur') {
    const ordinary = jokers.map((j, i) => ({ j, i }))
      .filter(({ j }) => !j.legendary && !j.copyNext && j.key !== 'adn' &&
        !j.prototype && !j.originalName); // preserve legacy seed-based starter selection
    state.owned = [ordinary[Math.floor(random() * ordinary.length)].i];
    state.polychromeSlots = [0];
  }
  if (chosen === 'joueur') {
    const legendary = jokers.map((j, i) => ({ j, i })).filter(({ j }) => j.legendary && !j.prototype);
    state.owned = [legendary[Math.floor(random() * legendary.length)].i];
  }
  return deal(state);
}

export const bossHiddenCard=(state,card)=>state.phase==='play'&&!!blindFor(state)?.key&&(state.bossHiddenIds??[]).includes(card.id);
export const bossForcedCard=state=>state.phase==='play'&&blindFor(state)?.key==='bell'&&state.hand?.some(c=>c.id===state.bossForcedId)?state.bossForcedId:null;
export const bossDisabledJoker=state=>state.phase==='play'&&blindFor(state)?.key==='heart'?state.bossDisabledSlot:null;
export const bossHiddenJokers=state=>state.phase==='play'&&blindFor(state)?.key==='acorn';
const jokerRuleTotal=(state,prop)=>(state.owned??[]).reduce((total,id,slot)=>total+(slot===bossDisabledJoker(state)?0:(jokers[id]?.[prop]??0)),0);
function hiddenDraws(state,key,cards,action,initial=false){
 const rng=seededRandom(state.seed,'boss-hidden',state.round*1000+(state.bossActionCount??0));
 return cards.filter(c=>key==='house'&&initial||key==='fish'&&action==='play'||key==='wheel'&&rng()<1/7||key==='mark'&&(c.rank>=11&&c.rank<=13||hasEquippedJoker(state,'pareidolia'))).map(c=>c.id);
}
function forcedFor(state,hand){
 if(!hand.length)return null;
 return hand[Math.floor(seededRandom(state.seed,'boss-forced',state.round*1000+(state.bossActionCount??0))()*hand.length)].id;
}
function disabledFor(state,previous=null){
 const all=(state.owned??[]).map((_,i)=>i);
 const other=all.filter(i=>i!==previous);const slots=other.length?other:all;
 return slots.length?slots[Math.floor(seededRandom(state.seed,'boss-disabled',state.round*1000+(state.bossActionCount??0))()*slots.length)]:null;
}
function deal(carry) {
  carry = resolveCasinoTagsOnDeal(carry);
  // Purchase markers from a finished shop must never follow the Casino route.
  // Drop the fields instead of adding new ones, preserving older save shapes.
  const previousShopOffers = carry.offers?.length ? [...carry.offers] :
    carry.previousShopOffers?.length ? [...carry.previousShopOffers] : null;
  const { packBought: _oldTarotPurchase, jokerPackBought: _oldJokerPurchase,
    eclipseBought: _oldEclipsePurchase, astralPackBought: _oldAstralPurchase,
    packBoughtRound: _oldTarotRound, jokerPackBoughtRound: _oldJokerRound,
    astralPackBoughtRound: _oldAstralRound,
    voucherBoughtRound: _oldVoucherRound,
    nextAstralHands: pendingAstralHands = 0,
    nextAstralDiscards: pendingAstralDiscards = 0,
    bossJokerSold:_sold,bossNeutralized:_neutral,bossHiddenIds:_hidden,bossForcedId:_forced,bossDisabledSlot:_disabled,bossActionCount:_actions,discardUsed:_discardUsed,
    ...nextBlindCarry } = carry;
  carry = nextBlindCarry;
  let blind = blindFor(carry);
  if(carry.selectedBlind?.scale>1&&!blind.key&&hasEquippedJoker(carry,'chicot')){
    carry={...carry,selectedBlind:{...carry.selectedBlind,target:Math.round(carry.selectedBlind.target/carry.selectedBlind.scale/5)*5}};
    blind=blindFor(carry);
  }
  if(blind.key==='acorn'){
    const order=shuffle(carry.owned.map((id,oldSlot)=>({id,oldSlot})),seededRandom(carry.seed,'boss-acorn',carry.round));
    const remap=slots=>(slots??[]).map(s=>order.findIndex(x=>x.oldSlot===s)).filter(s=>s>=0);
    carry={...carry,owned:order.map(x=>x.id),negativeSlots:remap(carry.negativeSlots),polychromeSlots:remap(carry.polychromeSlots),...(carry.foilSlots?{foilSlots:remap(carry.foilSlots)}:{}),...(carry.holoSlots?{holoSlots:remap(carry.holoSlots)}:{})};
  }
  if(blind.key==='heart')carry={...carry,bossDisabledSlot:disabledFor(carry)};
  if(hasEquippedJoker(carry,'hit-the-road'))carry={...carry,jokerProgress:{...(carry.jokerProgress??{}),'hit-the-road':0}};
  const pile = shuffle(remainingDeck(carry), seededRandom(carry.seed, 'deck', carry.round)).map(card => {
    const augure = carry.enhancements?.[card.id];
    return augure ? { ...card, augure } : card;
  });
  const handSize = handSizeFor(carry);
  const hand = pile.splice(0, handSize);
  const difficulty = difficultyFor(carry);
  const plays = Math.max(1,(blind.plays ?? 4)+jokerRuleTotal(carry,'extraPlays')+(deckRule(carry).plays??0)+(difficulty.plays??0));
  const rawTarget=blind.target*(deckRule(carry).plasma&&!carry.selectedBlind?2:1);
  const target = carry.legacy || blind.key || deckRule(carry).plasma ? rawTarget : Math.min(
    rawTarget, reachableScore(hand, pile, plays, carry.owned, carry),
  );
  return { ...carry,
    ...(previousShopOffers ? { previousShopOffers } : {}),
    target, phase: 'play', score: 0,
    plays: plays + (carry.casinoExtraHands ?? 0) + pendingAstralHands +
      Number((carry.vouchers ?? []).includes('main')),
    discards: blind.key==='water'||hasEquippedJoker(carry,'burglar')?0:Math.max(0, (blind.discards ?? 3) + (carry.character === 'stratege' ? 2 : 0) + pendingAstralDiscards
      + jokerRuleTotal(carry,'extraDiscards')+(deckRule(carry).discards??0)+(difficulty.discards??0)),
    firstHandPlayed: false,
    consumableBought: false, hand, pile, offers: [], last: null, reward: 0,
    ...(blind.key?{bossActionCount:0,bossHiddenIds:hiddenDraws(carry,blind.key,hand,null,true)}:{}),
    ...(blind.key==='bell'?{bossForcedId:forcedFor(carry,hand)}:{}) };
}

// Simulate a legal sequence with the actual draw order. Its score is a lower
// bound on the best attainable score, since the player can also use discards.
function reachableScore(hand, pile, plays, owned, characterState = {}) {
  let score = 0;
  let drawn = 0;
  for (let turn = 0; turn < plays && hand.length; turn++) {
    let bestCards = [];
    let bestScore = 0;
    for (let mask = 1; mask < (1 << hand.length); mask++) {
      const cards = hand.filter((_, i) => mask & (1 << i));
      if (cards.length > 5) continue;
      const total = evaluate(cards, owned, {
        hand,
        firstPlay: turn === 0 || characterState.character === 'tricheur',
        polychromeSlots: characterState.polychromeSlots ?? [],
        jokerState: { handLevels: characterState.handLevels },
      }).total;
      if (total > bestScore) {
        bestScore = total;
        bestCards = cards;
      }
    }
    score += bestScore;
    hand = hand.filter(card => !bestCards.includes(card))
      .concat(pile.slice(drawn, drawn + bestCards.length));
    drawn += bestCards.length;
  }
  return score;
}

// DNA also triggers when Blueprint, Plan or Brainstorm copies its ability.
// Resolve each joker slot separately so multiple valid copies can stack.
function dnaActivations(state) {
  const owned = state.owned ?? [];
  function resolvesToDna(slot, visited = new Set()) {
    if (slot < 0 || slot >= owned.length || visited.has(slot) || slot===bossDisabledJoker(state)) return false;
    const joker = jokers[owned[slot]];
    if (!joker) return false;
    const nextVisited = new Set([...visited, slot]);
    if (joker.copyNext) return resolvesToDna(slot + 1, nextVisited);
    if (joker.copyLeftmost) return resolvesToDna(0, nextVisited);
    return joker.key === 'adn';
  }
  return owned.reduce((sum, _, slot) => sum + Number(resolvesToDna(slot)), 0);
}

// Contre-Pli direct blind payout is capped; independent rewards stay separate.
export function blindPayout(state, remainingHands=state.plays ?? 0) {
  const kind=blindFor(state)?.kind;
  const difficulty = difficultyFor(state);
  const base=state.legacy ? 4 : kind==='Boss' ? 5 : kind==='Grosse blinde' ? 4 : difficulty.noSmallBase ? 0 : 3;
  const hands=Math.max(0,remainingHands);
  const green=deckRule(state).green;
  const handBonus=green?0:state.legacy ? hands : Math.min(hands,6-base);
  const interest=state.legacy||green ? 0 : Math.min(difficulty.interestCap ?? 5,Math.floor(Math.max(0,state.credits)/5));
  return { base, handBonus, direct:base+handBonus, interest,...(green?{deckBonus:2*hands+Math.max(0,state.discards??0)}:{}) };
}
export function useCards(state, ids, action) {
  const counter = { play: 'plays', discard: 'discards' }[action];
  if (state.phase !== 'play' || !counter || !state[counter] ||
      !ids.length || ids.length > 5 || new Set(ids).size !== ids.length) return state;
  const cards = state.hand.filter(c => ids.includes(c.id));
  if (cards.length !== ids.length || (bossForcedCard(state)&&!ids.includes(bossForcedCard(state)))) return state;
  let next = { ...state, [counter]: state[counter] - 1 };
  if (action==='discard') {
    next=raiseJokerProgress(next,'green-joker',-1);
    next=raiseJokerProgress(next,'ramen',cards.length);
    next=raiseJokerProgress(next,'yorick',cards.length);
    next=raiseJokerProgress(next,'castle',3*cards.filter(c=>matchesSuit(c,roundSuit(state,'castle'))).length);
    next=raiseJokerProgress(next,'hit-the-road',cards.filter(c=>c.rank===11).length);
    if(!state.discardUsed&&hasEquippedJoker(state,'burnt-joker'))next=levelUp(next,evaluate(cards,state.owned).name);
    if(!state.discardUsed&&cards.length===1&&hasEquippedJoker(state,'trading-card')){next.removed=[...(state.removed??[]),cards[0].id];next.credits+=3;if(cards[0].rank>=11&&cards[0].rank<=13)next=raiseJokerProgress(next,'canio',1);}
    if(state.bossRulesVersion||hasEquippedJoker(state,'burnt-joker')||hasEquippedJoker(state,'trading-card')||hasEquippedJoker(state,'delayed-gratification'))next.discardUsed=true;
    if(cards.filter(c=>hasEquippedJoker(state,'pareidolia')||(c.rank>=11&&c.rank<=13)).length>=3) next.credits+=5*jokerRuleTotal(state,'discardFaces');
  }
  let dnaCopies = [];
  if (action === 'play') {
    const prepared = prepareScoredHand(state, cards, next);
    ({ next, dnaCopies } = prepared);
    const { boss, name, allowed } = prepared;
    next.firstHandPlayed = true;
    next.last = scorePreparedHand(state, next, cards, true);
    if(allowed){
 const events=next.last.scoredEvents??[];next=raiseJokerProgress(next,'ice-cream',1);next=raiseJokerProgress(next,'seltzer',1);
 next=raiseJokerProgress(next,'wee-joker',8*events.filter(id=>cards.some(c=>c.id===id&&c.rank===2)).length);
 if(hasEquippedJoker(state,'hiker')){const bonuses={...(state.cardBonuses??{})};for(const id of events)bonuses[id]=(bonuses[id]??0)+5;next.cardBonuses=bonuses;}
 if(hasEquippedJoker(state,'midas-mask')){const e={...(next.enhancements??{})};for(const c of cards)if(events.includes(c.id)&&(hasEquippedJoker(state,'pareidolia')||c.rank>=11&&c.rank<=13))e[c.id]='gold';next.enhancements=e;}
 if(hasEquippedJoker(state,'to-do-list')&&name===planets[Math.floor(seededRandom(state.seed,'todo',state.round)()*9)].hand)next.credits+=4;
 if((next.jokerProgress?.seltzer??0)>=10&&hasEquippedJoker(next,'seltzer'))next=destroyJoker(next,next.owned.findIndex(id=>jokers[id]?.key==='seltzer'));
 }
    if(allowed&&boss==='arm') next.handLevels={...(state.handLevels??{}),[name]:Math.max(1,handLevelFor(state,name)-1)};
    if(boss==='tooth') next.credits=Math.max(0,next.credits-cards.length);
    if(boss==='ox'){
      const counts=new Map(); for(const h of state.handHistory??[]) counts.set(h.name,(counts.get(h.name)??0)+1);
      const most=[...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]; if(most===name) next.credits=0;
    }
    next.credits += next.last.creditsEarned ?? 0;
    // Persist every played combination, not discards, across blinds and resumes.
    next.handHistory = [...(state.handHistory ?? []), {
      round: state.round, name: next.last.name,
      cards: cards.map(card => ({ rank: card.rank, suit: card.suit,...(state.bossRulesVersion?{id:card.id}:{}) })),
      ...(next.last.bossRejected?{accepted:false}:{}),
      chips: next.last.chips, mult: next.last.mult, total: next.last.total,
    }];
    next.score += next.last.total;
    if (next.score >= blindFor(state).target) {
      next.goldReward = state.hand.filter(card => card.augure === 'gold' && !ids.includes(card.id) && !bossDebuffsCard(state,card)).length * 3;
      const payout=blindPayout(next);
      let bossBonus=0;
      if (blindFor(state).kind === 'Boss') {
        const pending = (state.casinoTags ?? []).filter(tag => tag.kind === 'boss');
        bossBonus = pending.reduce((sum, tag) => sum + (tag.amount ?? 10), 0);
        next.casinoTags = (state.casinoTags ?? []).filter(tag => tag.kind !== 'boss');
      }
      next.rewardBreakdown={...payout,gold:next.goldReward,bossBonus};
      const extraJokerCredits=jokerRuleTotal(next,'roundCredits')+jokerRuleTotal(next,'ninePayout')*remainingDeck(next).filter(c=>c.rank===9).length+(hasEquippedJoker(next,'rocket')?1+2*(next.jokerProgress?.rocket??0):0)+(hasEquippedJoker(next,'satellite')?(next.usedPlanets??[]).length:0)+(hasEquippedJoker(next,'delayed-gratification')&&!next.discardUsed?2*next.discards:0)+(hasEquippedJoker(next,'to-the-moon')?payout.interest:0);
      if(extraJokerCredits) next.rewardBreakdown.jokers=extraJokerCredits;
      next.reward=payout.direct+payout.interest+next.goldReward+bossBonus+extraJokerCredits+(payout.deckBonus??0);
      if(deckRule(next).doubleTag&&blindFor(state).kind==='Boss')next.doubleTags=(next.doubleTags??0)+1;
      next.credits += next.reward;
      next=raiseJokerProgress(next,'popcorn',1);next=raiseJokerProgress(next,'invisible-joker',1);
 if(blindFor(state).kind==='Boss')next=raiseJokerProgress(next,'rocket',1);
 for(const [key,denom] of [['gros-michel',6],['cavendish',1000]])if(hasEquippedJoker(next,key)&&seededRandom(state.seed,key,state.round)()<1/denom){next=destroyJoker(next,next.owned.findIndex(id=>jokers[id]?.key===key));if(key==='gros-michel')next.cavendishUnlocked=true;}
 for(const [key,expired] of [['ice-cream',(next.jokerProgress?.icecream??0)>=20],['popcorn',(next.jokerProgress?.popcorn??0)>=5],['ramen',(next.jokerProgress?.ramen??0)>=100]])if(expired&&state.bossRulesVersion&&hasEquippedJoker(next,key))next=destroyJoker(next,next.owned.findIndex(id=>jokers[id]?.key===key));
      if (blindFor(state).kind === 'Boss' && hasEquippedJoker(next,'campfire'))
        next.jokerProgress={...(next.jokerProgress??{}),campfire:0};
      const lastLegacyBlind = state.legacy && state.round === legacyBlinds.length - 1;
      const classicWin = !state.legacy && state.round === CLASSIC_ROUNDS - 1;
      next.phase = lastLegacyBlind || classicWin ? 'win' : 'shop';
      next.rerolls = 0;
      if (!lastLegacyBlind) {
        Object.assign(next, drawShopJokers({ ...next, shopSeen: state.shopSeen ?? [],
          offers: state.offers?.length ? state.offers : state.previousShopOffers ?? [],
          round: state.round }));
      }
      if (dnaCopies.length) next.hand = state.hand.filter(c => !ids.includes(c.id)).concat(dnaCopies);
      return next;
    }
    if (!next.plays) return { ...next, phase: 'lose' };
  }
  let remainingHand = state.hand.filter(c => !ids.includes(c.id));
  const bossKey=blindFor(state)?.key;
  if(action==='play'&&bossKey==='hook'){
    const removed=shuffle(remainingHand,seededRandom(state.seed,'boss-hook',state.round*100+(state.handHistory?.length??0))).slice(0,2);
    remainingHand=remainingHand.filter(c=>!removed.includes(c));
  }
  const handLimit = handSizeFor(state);
  // Ordinary draws refill only to the hand limit; DNA copies are independent
  // and are never discarded or denied when the hand is already full.
  const drawCount = Math.min(state.pile.length,
    bossKey==='serpent'?3:Math.max(0, handLimit - remainingHand.length - dnaCopies.length));
  next.pile = state.pile.slice(drawCount);
  next.hand = remainingHand.concat(dnaCopies, state.pile.slice(0, drawCount));
  if(bossKey){
    next.bossActionCount=(state.bossActionCount??0)+1;
    next.bossHiddenIds=[...(state.bossHiddenIds??[]).filter(id=>remainingHand.some(c=>c.id===id)),...hiddenDraws(next,bossKey,state.pile.slice(0,drawCount),action)];
    if(bossKey==='bell') next.bossForcedId=forcedFor(next,next.hand);
    if(bossKey==='heart'&&action==='play')next.bossDisabledSlot=disabledFor(next,state.bossDisabledSlot);
  }
  return next.hand.length ? next : { ...next, phase: 'lose' };
}

// Reordering follows each card's negative/polychrome edition and changes
// the effects of positional joker copies without replacing saved joker IDs.
export function reorderJoker(state, from, to) {
  if (!Number.isInteger(from) || !Number.isInteger(to) ||
      from < 0 || to < 0 || from >= state.owned.length ||
      to >= state.owned.length || from === to) return state;
  const ordered = state.owned.map((id, oldSlot) => ({ id, oldSlot }));
  const [moved] = ordered.splice(from, 1);
  ordered.splice(to, 0, moved);
  const follow = slots => slots?.map(oldSlot =>
    ordered.findIndex(item => item.oldSlot === oldSlot)).filter(slot => slot >= 0);
  return { ...state, owned: ordered.map(item => item.id),
    negativeSlots: follow(state.negativeSlots),
    polychromeSlots: follow(state.polychromeSlots),...(state.foilSlots?{foilSlots:follow(state.foilSlots)}:{}),...(state.holoSlots?{holoSlots:follow(state.holoSlots)}:{}),...(state.bossDisabledSlot!=null?{bossDisabledSlot:follow([state.bossDisabledSlot])[0]}:{}) };
}

// Keep editions and any open Eclipse pointed at the same cards after a sale.
export function sellJoker(state, slot) {
  if (!Number.isInteger(slot) || slot < 0 || slot >= state.owned.length) return state;
  const joker = jokers[state.owned[slot]];
  if (!joker) return state;
  const value = Math.max(1, Math.floor(joker.price / 2));
  const follow = index => index == null || index === slot ? null : index > slot ? index - 1 : index;
  const remap = indexes => (indexes ?? []).map(follow).filter(index => index !== null);
  const eclipse = state.eclipse ? { negative: follow(state.eclipse.negative), copy: follow(state.eclipse.copy) } : state.eclipse;
  const progress = { ...(state.jokerProgress??{}) };
  if (hasEquippedJoker(state,'campfire') && joker.key !== 'campfire')
    progress.campfire=(progress.campfire??0)+1;
  const progressKey=jokerProgressKey(joker.key);
  if (progressKey in progress && !state.owned.some((id,i)=>i!==slot && jokers[id]?.key===joker.key))
    delete progress[progressKey];
  let next={ ...state, ...(state.eclipse ? { eclipse } : {}), credits: state.credits + value,
    ...(state.phase==='play'&&blindFor(state)?.key==='leaf'?{bossJokerSold:true}:{}),
    owned: state.owned.filter((_, index) => index !== slot),
    jokerProgress:progress, ...(state.bossDisabledSlot!=null?{bossDisabledSlot:follow(state.bossDisabledSlot)}:{}), negativeSlots: remap(state.negativeSlots),
    polychromeSlots: remap(state.polychromeSlots),...(state.foilSlots?{foilSlots:remap(state.foilSlots)}:{}),...(state.holoSlots?{holoSlots:remap(state.holoSlots)}:{}) };
 if(joker.key==='luchador'&&state.phase==='play'&&blindFor(state)?.kind==='Boss')next.bossNeutralized=true;
 if(joker.key==='invisible-joker'&&(state.jokerProgress?.['invisible-joker']??0)>=2&&next.owned.length&&jokerSlotsUsed(next)<jokerSlotLimit(next)){const chosen=Math.floor(seededRandom(state.seed,'invisible-sale',state.round)()*next.owned.length);const slot=next.owned.length;next.owned=[...next.owned,next.owned[chosen]];if(next.polychromeSlots?.includes(chosen))next.polychromeSlots=[...next.polychromeSlots,slot];}
 return next;
}
function destroyJoker(state,slot){if(slot<0)return state;const owned=state.owned.filter((_,i)=>i!==slot),remap=arr=>(arr??[]).filter(i=>i!==slot).map(i=>i>slot?i-1:i);const progress={...(state.jokerProgress??{})};const key=jokerProgressKey(jokers[state.owned[slot]]?.key);if(!owned.includes(state.owned[slot]))delete progress[key];return {...state,owned,jokerProgress:progress,negativeSlots:remap(state.negativeSlots),polychromeSlots:remap(state.polychromeSlots),...(state.foilSlots?{foilSlots:remap(state.foilSlots)}:{}),...(state.holoSlots?{holoSlots:remap(state.holoSlots)}:{})};}

export function buy(state, id) {
  if (state.phase !== 'shop' || !state.offers.includes(id) || (state.owned.includes(id)&&!hasEquippedJoker(state,'showman')) ||
      !jokers[id] || (state.character !== 'negatif' && jokerSlotsUsed(state) >= jokerSlotLimit(state)) ||
      state.credits < shopPrice(state, jokers[id].price)) return state;
  return { ...state, credits: state.credits - shopPrice(state, jokers[id].price),
    owned: [...state.owned, id],
    negativeSlots: state.character === 'negatif'
      ? [...(state.negativeSlots ?? []), state.owned.length]
      : state.negativeSlots,
    offers: state.offers.map(offer => offer === id ? null : offer) };
}

// Shop rerolls are buttons, not inventory consumables. Their cost increases
// within a shop and resets after a blind; the seed reproduces every reroll.
export function rerollPrice(state) {
  if(hasEquippedJoker(state,'chaos')&&!(state.rerolls??0))return 0;
  return Math.max(1, 5 + (state.rerolls ?? 0) -
    ((state.vouchers ?? []).includes('relance') ? 2 : 0));
}

export function rerollShop(state) {
  if (state.phase !== 'shop' || state.credits < rerollPrice(state) ||
      !shopJokerPool(state).length) return state;
  const nextRoll = state.rerolls ?? 0;
  const drawn = drawShopJokers(state, 'shop-reroll', state.round * 100000 + nextRoll);
  const next = { ...state, credits: state.credits - rerollPrice(state),
    ...drawn, rerolls: nextRoll + 1 };
  return raiseJokerProgress(next,'flash-card',2);
}

function remainingDeck(state) {
  return [...initialDeck(state), ...(state.bonusCards ?? [])]
    .filter(card => !state.removed?.includes(card.id));
}

export function removableCount(state) {
  return Math.min(5, remainingDeck(state).length - 8);
}

export function deckFor(state) {
  return remainingDeck(state);
}

function augureOptions(state) {
  const candidates = remainingDeck(state).filter(card => !state.enhancements?.[card.id]);
  const kinds = Object.keys(augures).filter(kind => kind !== 'prune' || removableCount(state) > 0);
  return { candidates, kinds, count: Math.min(kinds.length, candidates.length + Number(kinds.includes('prune'))) };
}

export function offeredPack(state) {
  if (state.phase !== 'shop' || state.packBought) return undefined;
  const { count } = augureOptions(state);
  if (count < packs[0].count) return undefined;
  const available = packs.map((pack, id) => ({ pack, id }))
    .filter(({ pack }) => count >= pack.count);
  const random = seededRandom(state.seed, 'pack-offer-cycle', 0);
  return available[(Math.floor(random() * available.length) + state.round) % available.length].id;
}

function jokerPackCandidates(state) {
  return jokers.map((joker, id) => ({ joker, id }))
    .filter(({ joker, id }) => (!state.owned.includes(id)||hasEquippedJoker(state,'showman')) &&
      !joker.legendary && !joker.prototype && (!joker.v84||state.bossRulesVersion||joker.key==='ice-cream') && (joker.key!=='cavendish'||state.cavendishUnlocked))
    .map(({ id }) => id);
}

export function offeredJokerPack(state) {
  if (state.phase !== 'shop' || state.jokerPackBought ||
      (state.character !== 'negatif' && jokerSlotsUsed(state) >= jokerSlotLimit(state))) return undefined;
  const count = jokerPackCandidates(state).length;
  if (count < jokerPacks[0].count) return undefined;
  const available = jokerPacks.map((pack, id) => ({ pack, id }))
    .filter(({ pack }) => count >= pack.count);
  const random = seededRandom(state.seed, 'joker-pack-offer-cycle', 0);
  return available[(Math.floor(random() * available.length) + state.round) % available.length].id;
}

// The voucher offer is deterministic for each seed and shop. Only one Bon can
// be purchased per shop and owning a Bon removes it from future offer pools.
export function voucherOffer(state) {
  if (state.phase !== 'shop' || state.voucherBoughtRound === state.round) return undefined;
  const eligible = vouchers.filter(voucher => !(state.vouchers ?? []).includes(voucher.id)&&(!voucher.deckVoucher||state.deckId));
  if (!eligible.length) return undefined;
  const random = seededRandom(state.seed, 'voucher-offer', state.round);
  return eligible[Math.floor(random() * eligible.length)];
}

export function buyVoucher(state, id) {
  const offer = voucherOffer(state);
  if (!offer || id !== offer.id || state.credits < shopPrice(state, offer.price)) return state;
  const next = { ...state, credits: state.credits - shopPrice(state, offer.price),
    vouchers: [...(state.vouchers ?? []), offer.id], voucherBoughtRound: state.round };
  if (id !== 'overstock') return next;
  const [added] = drawShopJokers(next, 'shop-overstock').offers
    .filter(jokerId => !state.offers.includes(jokerId));
  if (added === undefined) return next;
  const offers = Array.from({length: shopOfferLimit(state)}, (_, slot) => state.offers[slot] ?? null);
  return { ...next, offers: [...offers, added],
    shopSeen: [...new Set([...(state.shopSeen ?? []), added])] };
}

// The same seed and round always offer the same Astral pack. Purchases are
// restricted to once per shop and are tracked independently of Tarot/Joker.
export function offeredAstralPack(state) {
  if (state.phase !== 'shop' || state.astralPackBought) return undefined;
  const random = seededRandom(state.seed, 'astral-pack-offer', 0);
  return (Math.floor(random() * astralPacks.length) + state.round) % astralPacks.length;
}

function astralEligibleSlots(state, effect) {
  const slots = (state.owned ?? []).map((_, slot) => slot);
  if (effect.target === 'joker-not-negative')
    return slots.filter(slot => !(state.negativeSlots ?? []).includes(slot));
  if (effect.target === 'joker-not-polychrome')
    return slots.filter(slot => !(state.polychromeSlots ?? []).includes(slot));
  return slots;
}
function availableAstralEffects(state) {
  return astralEffects.filter(effect => !effect.target || astralEligibleSlots(state, effect).length);
}

export function openAstralPack(state, packId) {
  const pack = astralPacks[packId];
  if (!pack || state.phase !== 'shop' || offeredAstralPack(state) !== packId ||
      state.credits < shopPrice(state, pack.price)) return state;
  const choices = shuffle(availableAstralEffects(state),
    seededRandom(state.seed, 'astral-pack-content', state.round))
    .slice(0, pack.count).map(effect => effect.id);
  if (choices.length !== pack.count) return state;
  return { ...state, phase: 'astral-pack', credits: state.credits - shopPrice(state, pack.price),
    astralPackBought: true, astralPackBoughtRound: state.round, astralChoices: choices };
}

export function chooseAstralEffect(state, id) {
  if (state.phase !== 'astral-pack') return state;
  if (id === null) return raiseJokerProgress(
    { ...state, phase: 'shop', astralChoices: [], astralPending: null },'red-card',3);
  if (!state.astralChoices?.includes(id)) return state;
  const effect = astralEffects.find(item => item.id === id);
  if (!effect) return state;
  if (effect.target) {
    if (!astralEligibleSlots(state, effect).length) return state;
    return { ...state, phase: 'astral-target', astralPending: id };
  }
  const next = { ...state, phase: 'shop', astralChoices: [], astralPending: null };
  if (id === 'comete') return { ...next, nextAstralHands: (state.nextAstralHands ?? 0) + 2 };
  if (id === 'meteorite') return { ...next, nextAstralDiscards: (state.nextAstralDiscards ?? 0) + 2 };
  if (id === 'tresor') return { ...next, credits: state.credits + 8 };
  return state;
}

export function cancelAstralTarget(state) {
  return state.phase === 'astral-target'
    ? { ...state, phase: 'astral-pack', astralPending: null } : state;
}

export function applyAstralEffect(state, slot) {
  if (state.phase !== 'astral-target' || !Number.isInteger(slot)) return state;
  const effect = astralEffects.find(item => item.id === state.astralPending);
  if (!effect || !state.astralChoices?.includes(effect.id) ||
      !astralEligibleSlots(state, effect).includes(slot)) return state;
  const next = { ...state, phase: 'shop', astralChoices: [], astralPending: null };
  if (effect.id === 'ombre')
    return { ...next, negativeSlots: [...(state.negativeSlots ?? []), slot] };
  if (effect.id === 'aurore')
    return { ...next, polychromeSlots: [...(state.polychromeSlots ?? []), slot] };
  if (effect.id === 'reflet') {
    const newSlot = state.owned.length;
    return { ...next, owned: [...state.owned, state.owned[slot]],
      negativeSlots: [...(state.negativeSlots ?? []), newSlot] };
  }
  return state;
}

// Drawing a joker pack never modifies the shop offers or the saved collection.
// The selected joker is added only after a valid choice.
export function openJokerPack(state, id) {
  const pack = jokerPacks[id];
  if (!pack || offeredJokerPack(state) !== id ||
      state.credits < shopPrice(state, pack.price)) return state;
  const available = jokerPackCandidates(state);
  const choices = shuffle(available,
    seededRandom(state.seed, 'joker-pack-contents', state.round)).slice(0, pack.count);
  if (choices.length !== pack.count) return state;
  return { ...state, phase: 'joker-pack', jokerPackBought: true,
    jokerPackBoughtRound: state.round,
    credits: state.credits - shopPrice(state, pack.price), jokerPackChoices: choices };
}

export function chooseJokerPack(state, id) {
  if (state.phase !== 'joker-pack') return state;
  if (id === null) return raiseJokerProgress(
    { ...state, phase: 'shop', jokerPackChoices: [] },'red-card',3);
  if (!Number.isInteger(id) || !state.jokerPackChoices?.includes(id) ||
      (state.owned.includes(id)&&!hasEquippedJoker(state,'showman')) || !jokers[id] ||
      (state.character !== 'negatif' && jokerSlotsUsed(state) >= jokerSlotLimit(state))) return state;
  return { ...state, phase: 'shop', jokerPackChoices: [],
    owned: [...state.owned, id],
    negativeSlots: state.character === 'negatif'
      ? [...(state.negativeSlots ?? []), state.owned.length] : state.negativeSlots,
    offers: (state.offers ?? []).map(offer => offer === id ? null : offer) };
}

export function openPack(state, id) {
  const pack = packs[id];
  if (!pack || offeredPack(state) !== id || state.credits < shopPrice(state, pack.price)) return state;
  const { candidates, kinds } = augureOptions(state);
  const shuffledCards = shuffle(candidates, seededRandom(state.seed, 'augures', state.round));
  const shuffledKinds = shuffle(kinds, seededRandom(state.seed, 'augure-kinds', state.round));
  let index = 0;
  const choices = shuffledKinds.flatMap(augure => {
    if (augure === 'prune') return [{ id: 'prune', augure }];
    return index < shuffledCards.length ? [{ ...shuffledCards[index++], augure }] : [];
  }).slice(0, pack.count);
  return { ...state, phase: 'pack', packBought: true, packBoughtRound: state.round,
    credits: state.credits - shopPrice(state, pack.price), choices };
}

export function chooseAugure(state, id) {
  if (state.phase !== 'pack') return state;
  if (id === null) return raiseJokerProgress(
    { ...state, phase: state.returnToCasino ? 'casino' : 'shop',
    choices: [], pendingAugure: null, returnToCasino: false },'red-card',3);
  const choice = state.choices.find(card => card.id === id);
  if (!choice) return state;
  if (choice.augure === 'prune') return { ...state, phase: 'prune' };
  // Select effect first, then let the player pick which card receives it.
  return { ...state, phase: 'augure-target', pendingAugure: choice.augure };
}

export function cancelAugureTarget(state) {
  if (state.phase !== 'augure-target') return state;
  return { ...state, phase: 'pack', pendingAugure: null };
}

export function applyAugure(state, cardId) {
  if (state.phase !== 'augure-target' || !augures[state.pendingAugure] ||
      state.pendingAugure === 'prune' ||
      !remainingDeck(state).some(card => card.id === cardId) ||
      state.enhancements?.[cardId]) return state;
  return { ...state, phase: state.returnToCasino ? 'casino' : 'shop',
    choices: [], pendingAugure: null, returnToCasino: false,
    enhancements: { ...(state.enhancements ?? {}), [cardId]: state.pendingAugure },
    tarotsUsed: (state.tarotsUsed??0)+1 };
}

export function pruneDeck(state, ids) {
  if (state.phase !== 'prune') return state;
  if (ids === null) return { ...state, phase: 'pack' };
  if (!ids.length || ids.length > removableCount(state) || new Set(ids).size !== ids.length ||
      ids.some(id => !remainingDeck(state).some(card => card.id === id))) return state;
  const figures = remainingDeck(state).filter(card=>ids.includes(card.id)
    && card.rank>=11 && card.rank<=13).length;
  let next={ ...state, phase: state.returnToCasino ? 'casino' : 'shop',
    returnToCasino: false, choices: [], removed: [...(state.removed ?? []), ...ids],
    tarotsUsed:(state.tarotsUsed??0)+1 };
  next=raiseJokerProgress(next,'canio',figures);
  return next;
}

export const ECLIPSE_PRICE = 5;

export function jokerSlotsUsed(state) {
  return state.owned.length - (state.negativeSlots?.length ?? 0);
}

export function eclipseOffer(state) {
  if (state.phase !== 'shop' || state.eclipseBought || !state.owned.length) return false;
  const random = seededRandom(state.seed, 'eclipse-offer', state.round);
  return random() < 0.4 && (jokerSlotsUsed(state) < jokerSlotLimit(state) ||
    state.owned.some((_, index) => !state.negativeSlots?.includes(index)));
}

export function openEclipse(state) {
  if (!eclipseOffer(state) || state.credits < shopPrice(state, ECLIPSE_PRICE)) return state;
  const random = seededRandom(state.seed, 'eclipse-targets', state.round);
  const normal = state.owned.map((_, index) => index).filter(index => !state.negativeSlots?.includes(index));
  const eclipse = {
    negative: normal.length ? normal[Math.floor(random() * normal.length)] : null,
    copy: jokerSlotsUsed(state) < jokerSlotLimit(state) ? Math.floor(random() * state.owned.length) : null,
  };
  return { ...state, phase: 'eclipse', eclipse, eclipseBought: true, credits: state.credits - shopPrice(state, ECLIPSE_PRICE) };
}

export function chooseEclipse(state, effect) {
  if (state.phase !== 'eclipse') return state;
  const next = { ...state, phase: 'shop', eclipse: null };
  if (effect === null) return next;
  const index = state.eclipse[effect];
  if (index == null) return state;
  if (effect === 'negative') return { ...next, negativeSlots: [...(state.negativeSlots ?? []), index] };
  if (effect === 'copy') return { ...next, owned: [...state.owned, state.owned[index]] };
  return state;
}

export function continueRun(state) {
  if (state.phase !== 'win' || state.legacy || state.round !== CLASSIC_ROUNDS - 1) return state;
  return { ...state, phase: state.casinoPath?.length ? 'casino' : 'shop',
    endless: true, casinoSkipSummary: [] };
}

export function advance(state) {
  if (state.phase !== 'shop') return state;
  state=copyShopConsumable(state);
  return deal({ seed: state.seed, ...(state.difficultyId ? { difficultyId: state.difficultyId } : {}), ...(state.deckId?{deckId:state.deckId}:{}),...(state.lastConsumable?{lastConsumable:state.lastConsumable}:{}),...(state.specialUsed?{specialUsed:state.specialUsed}:{}),...(state.doubleTags?{doubleTags:state.doubleTags}:{}),foilSlots:state.foilSlots,holoSlots:state.holoSlots, ...(state.bossRulesVersion?{bossRulesVersion:state.bossRulesVersion}:{}), legacy: state.legacy ?? false, endless: state.endless ?? false, round: state.round + 1,
    credits: state.credits, owned: state.owned, catalogSize: jokers.length,
    shopSeen: state.shopSeen ?? [],
    previousShopOffers: state.offers?.length ? [...state.offers] : [...(state.previousShopOffers ?? [])],
    vouchers: state.vouchers ?? [],
    ...(state.nextAstralHands ? { nextAstralHands: state.nextAstralHands } : {}),
    ...(state.nextAstralDiscards ? { nextAstralDiscards: state.nextAstralDiscards } : {}),
    consumables: state.consumables ?? [], character: state.character,
    handHistory: state.handHistory ?? [],
    jokerProgress:state.jokerProgress, tarotsUsed:state.tarotsUsed,cardBonuses:state.cardBonuses,usedPlanets:state.usedPlanets,cavendishUnlocked:state.cavendishUnlocked,negativeConsumableSlots:state.negativeConsumableSlots,
    ...(state.handLevels ? { handLevels: state.handLevels } : {}),
    bonusCards: state.bonusCards, polychromeSlots: state.polychromeSlots,
    enhancements: state.enhancements, removed: state.removed, negativeSlots: state.negativeSlots,
    casinoPath: state.casinoPath, casinoTags: state.casinoTags,
    freeCasinoPacks: state.freeCasinoPacks, selectedBlind: undefined,
    casinoSkipSummary: [] });
}
