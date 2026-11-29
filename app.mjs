import { shopOfferLimit,difficulties,difficultyFor,decks,deckRule,jokerSlotLimit,handSizeFor,planetPrice,vouchers,consumableSlotsUsed,bossHiddenCard,bossForcedCard,bossDisabledJoker,bossHiddenJokers,bossDebuffsCard, advance, applyAugure, applyAstralEffect, astralEffects, astralPacks, augures, blindFor, blindPayout, buy, buyConsumable, buyVoucher, cancelAstralTarget, chooseAstralEffect, cancelAugureTarget, casinoBoard, casinoOffers, characterFor, characters, chooseAugure, chooseCasinoRoom, chooseEclipse, consumableOffer, planetOffer, planetPacks, offeredPlanetPack, openPlanetPack, choosePlanetPack, handLevelFor, consumables, consumableSlotsFor, continueRun, deckFor, ECLIPSE_PRICE, JOKER_SLOT_LIMIT, eclipseOffer, jokers, jokerSlotsUsed, offeredAstralPack, offeredPack, openAstralPack, openCasino, openCasinoBonusPack, openEclipse, openJokerPack, openPack, jokerPacks, offeredJokerPack, chooseJokerPack, packs, previewHand, pruneDeck, removableCount, restoreRun, reorderConsumable, reorderJoker, sellJoker, sellConsumable, shopPrice, voucherOffer, rerollPrice, rerollShop, skipCasinoRow, start, startInCasino, useCards, useConsumable } from './game.mjs?v=55';
import { jokerArtwork } from './joker-art.mjs?v=8';

const game = document.querySelector('#game');
const announcement = document.querySelector('#announcement');
const storageKey = 'contre-pli-v1';
const names = { '♠': 'pique', '♥': 'cœur', '♣': 'trèfle', '♦': 'carreau' };
const speedControl = document.querySelector('#animation-speed');
let animationSpeed = 1;
try { animationSpeed = Number(localStorage.getItem('contre-pli-animation-speed') ?? 1); } catch {}
if (![0,1,2].includes(animationSpeed)) animationSpeed = 1;
speedControl.value = String(animationSpeed);
speedControl.addEventListener('change', () => {
  animationSpeed = Number(speedControl.value);
  try { localStorage.setItem('contre-pli-animation-speed',speedControl.value); } catch {}
});
const reduceMotion = () => animationSpeed === 0 || matchMedia('(prefers-reduced-motion: reduce)').matches;
const soundControl = document.querySelector('#feedback-sound');
const hapticsControl = document.querySelector('#feedback-haptics');
const canVibrate = typeof navigator.vibrate === 'function';
function bindFeedbackSetting(control, key) {
  try { control.checked = localStorage.getItem(key) === 'on'; } catch {}
  control.addEventListener('change', () => {
    try { localStorage.setItem(key, control.checked ? 'on' : 'off'); } catch {}
  });
}
bindFeedbackSetting(soundControl, 'contre-pli-sound');
bindFeedbackSetting(hapticsControl, 'contre-pli-haptics');
document.querySelector('#feedback-haptics-setting').hidden = !canVibrate;

const feedbackTones = {
  play: [440, 620], discard: [270, 190], draw: [390, 500], pack: [440, 554, 659],
  purchase: [520, 690], victory: [523, 659, 784], duplicate: [550, 780], destroy: [290, 165],
};
let audio;
function unlockAudio(event) {
  if (!event.isTrusted || !soundControl.checked) return;
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!Context) return;
  try {
    audio ??= new Context();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch {}
}
document.addEventListener('pointerup', unlockAudio, true);
document.addEventListener('keydown', unlockAudio, true);
soundControl.addEventListener('change', unlockAudio);

function gameFeedback(kind) {
  game.dispatchEvent(new CustomEvent('contrepli:feedback', { bubbles:true, detail:{kind} }));
  if (canVibrate && hapticsControl.checked && document.visibilityState === 'visible') {
    try { navigator.vibrate(kind === 'victory' ? [16,30,20] : 12); } catch {}
  }
  if (!soundControl.checked || !audio || !feedbackTones[kind]) return;
  const play = () => {
    if (audio.state !== 'running' || !soundControl.checked || document.hidden) return;
    const onset = audio.currentTime;
    feedbackTones[kind].forEach((frequency,index) => {
      const start = onset + index * .045;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.001,start);
      gain.gain.exponentialRampToValueAtTime(.055,start + .008);
      gain.gain.exponentialRampToValueAtTime(.001,start + .065);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + .07);
    });
  };
  if (audio.state === 'running') play();
  else if (audio.state === 'suspended') audio.resume().then(play).catch(() => {});
}

const scoreFormat = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3 });
const faces = { 11: 'V', 12: 'D', 13: 'R', 14: 'A' };
let state = restore();
const selected = new Set();
let saleNotice = null;
let selectedOfferId = null; // Shop selection is UI-only; never stored in a save.
const table = document.querySelector('.table');
const lobby = document.querySelector('.lobby');
const enter = document.querySelector('#enter');
const rules = document.querySelector('#rules');
const scoreDialog = document.querySelector('#score-dialog');
const jokerDialog = document.querySelector('#joker-dialog');
const jokerDialogSell = document.querySelector('#joker-dialog-sell');
const consumableDialog = document.querySelector('#consumable-dialog');
const consumableDialogUse = document.querySelector('#consumable-dialog-use');
const consumableDialogSell = document.querySelector('#consumable-dialog-sell');
const seedDialog = document.querySelector('#seed-dialog');
const seedInput = document.querySelector('#seed input');
const deckSelect=document.querySelector('#deck-select');
const deckDescription=document.querySelector('#deck-description');
for(const deck of decks){const option=document.createElement('option');option.value=deck.id;option.textContent=deck.name;deckSelect.append(option);}
function updateDeckPreview(){deckDescription.textContent=decks.find(d=>d.id===deckSelect.value)?.text??'Règles actuelles de Contre-Pli.';}
deckSelect.addEventListener('change',updateDeckPreview);
const difficultySelect = document.querySelector('#difficulty-select');
const difficultyDescription = document.querySelector('#difficulty-description');
for (const difficulty of difficulties) difficultySelect.add(new Option(difficulty.name, difficulty.id));
function updateDifficultyPreview() {
  const index = Math.max(0, difficultySelect.selectedIndex);
  difficultyDescription.textContent = difficulties.slice(index ? 1 : 0, index + 1).map(level => level.rule).join(' ');
}
difficultySelect.addEventListener('change', updateDifficultyPreview);
updateDifficultyPreview();
const characterSelect = document.querySelector('#character-select');
const characterName = document.querySelector('#character-name');
const characterDescription = document.querySelector('#character-description');
const characterMedallion = document.querySelector('#character-medallion');
for (const character of characters) {
  const option = document.createElement('option');
  option.value = character.id;
  option.textContent = character.mark + ' ' + character.name;
  characterSelect.append(option);
}
function updateCharacterPreview() {
  const chosen = characters.find(c => c.id === characterSelect.value) ?? characters[0];
  characterName.textContent = chosen.name;
  characterDescription.textContent = chosen.text;
  characterMedallion.textContent = chosen.mark;
}
characterSelect.addEventListener('change', updateCharacterPreview);
function openCharacterPicker() {
  characterSelect.value = state?.character ?? 'classique';
  deckSelect.value=state?.deckId??'';updateDeckPreview();
  difficultySelect.value = difficultyFor(state ?? {}).id;
  updateDifficultyPreview();
  updateCharacterPreview();
  seedDialog.showModal();
}
updateCharacterPreview();
if (state) enter.textContent = 'Reprendre';

function showTable() {
  enter.textContent = "Reprendre";
  persist();
  lobby.hidden = true;
  table.hidden = false;
  render('#blind-name');
}

document.querySelector('#new-run').addEventListener('click', openCharacterPicker);
document.querySelector('#cancel-seed').addEventListener('click', () => seedDialog.close());
document.querySelector('#seed-form').addEventListener('submit', event => {
  event.preventDefault();
  state = startInCasino(seedInput.value.trim() || undefined, characterSelect.value, deckSelect.value || undefined, difficultySelect.value);
  saleNotice = null;
  seedDialog.close();
  showTable();
});
enter.addEventListener('click', () => {
  if (!state) return openCharacterPicker();
  showTable();
});

const court = { 11: 'Valet', 12: 'Dame', 13: 'Roi' };
const pipPositions = {
  2: [2, 14], 3: [2, 8, 14], 4: [1, 3, 13, 15], 5: [1, 3, 8, 13, 15],
  6: [1, 3, 7, 9, 13, 15], 7: [1, 3, 5, 7, 9, 13, 15],
  8: [1, 3, 5, 7, 9, 11, 13, 15], 9: [1, 3, 4, 6, 8, 10, 12, 13, 15],
  10: [1, 3, 4, 5, 6, 10, 11, 12, 13, 15],
};

function cardArt(card) {
  if (court[card.rank]) return '<span class="court court-' + card.rank + '"></span>';
  const positions = pipPositions[card.rank];
  if (!positions) return '<span class="suit ace-pip">' + card.suit + '</span>';
  return '<span class="pips">' + positions.map(place => '<span style="grid-area:' +
    (1 + Math.floor((place - 1) / 3)) + '/' + (1 + (place - 1) % 3) + '">' + card.suit + '</span>').join('') + '</span>';
}

function emblem(index, mark) {
  return '<span class="card-emblem emblem-' + index + '" aria-hidden="true"><span>' + mark + '</span></span>';
}


// Original 50×75 pixel-art card illustrations (no Balatro assets).
// IDs remain stable so existing runs and seeds preserve their Joker identities.
const tarotPackArtwork = ['pack-tarot.svg', 'pack-tarot-grand.svg', 'pack-tarot-geant.svg'];
const jokerPackArtwork = ['pack-joker.svg', 'pack-joker-grand.svg'];
const astralPackArtwork = ['pack-astral.svg', 'pack-astral-grand.svg'];

function jokerPortrait(id, mark) {
  return jokerArtwork(jokers[id] ?? { mark }, id);
}

// Tiny illustrated faces for the three original Contre-Pli consumables.
// Pure presentation: the existing tarot/booster mechanics remain unchanged.
const consumableArtwork = {
  bourse: '<svg viewBox="0 0 80 88" aria-hidden="true"><defs><linearGradient id="coins-bag" x2="1" y2="1"><stop stop-color="#fbe48f"/><stop offset="1" stop-color="#ab6424"/></linearGradient></defs><path d="M29 12L52 12 46 26 55 39Q67 57 55 75L24 75Q11 58 25 39L34 26Z" fill="url(#coins-bag)" stroke="#573520" stroke-width="3"/><path d="M30 28Q40 33 50 28" fill="none" stroke="#5a2b33" stroke-width="5"/><circle cx="40" cy="51" r="13" fill="#ffeaa5" stroke="#885523" stroke-width="3"/><path d="M35 51H45M40 43V60" stroke="#966225" stroke-width="3"/><circle cx="16" cy="68" r="6" fill="#ffdf75" stroke="#905c25" stroke-width="2"/><circle cx="64" cy="66" r="6" fill="#ffdf75" stroke="#905c25" stroke-width="2"/></svg>',
  relance: '<svg viewBox="0 0 80 88" aria-hidden="true"><rect x="17" y="29" width="33" height="45" rx="4" fill="#e6dbbf" stroke="#334259" stroke-width="3" transform="rotate(-13 35 51)"/><rect x="30" y="20" width="34" height="46" rx="4" fill="#fff4d6" stroke="#34435d" stroke-width="3" transform="rotate(9 45 44)"/><path d="M41 8C63 5 77 21 71 38" stroke="#9ce7f0" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M64 33L70 44 78 34" fill="#c3f3fd"/><path d="M29 78C10 72 5 54 13 41" stroke="#6ce1fa" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M7 47L12 37 20 47" fill="#9ee9fb"/><path d="M39 39L53 44 43 55Z" fill="#418db3"/></svg>',
  souffle: '<svg viewBox="0 0 80 88" aria-hidden="true"><path d="M7 34Q23 17 41 28T67 17" fill="none" stroke="#defeff" stroke-width="7" stroke-linecap="round"/><path d="M12 47Q36 43 48 53T70 46" fill="none" stroke="#76dbf6" stroke-width="6" stroke-linecap="round"/><path d="M16 59Q29 71 46 65" fill="none" stroke="#c8a8ff" stroke-width="5" stroke-linecap="round"/><path d="M52 14L55 7 58 14 66 17 58 20 55 28 52 20 44 17Z" fill="#fbeaa0"/><path d="M32 46L34 41 36 46 42 48 36 50 34 56 32 50 26 48Z" fill="#faf1ae"/><circle cx="66" cy="64" r="3" fill="#fff3ba"/><circle cx="13" cy="19" r="2" fill="#fff3ba"/></svg>',
};
function consumablePortrait(id) {
  return '<span class="consumable-card-picture consumable-picture-' + id +
    '" aria-hidden="true">' + (consumableArtwork[id] ?? (consumables.find(c=>c.id===id)?.mark??'✦')) + '</span>';
}

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved?.version === 1 && Array.isArray(saved.state?.hand) &&
        ((saved.state.phase === 'casino' && casinoOffers(saved.state).length === 3) || blindFor({
          ...saved.state, legacy: saved.state.legacy ?? !saved.state.seed,
        }))) {
      return restoreRun(saved.state);
    }
  } catch {
    // The current session remains playable when storage is unavailable.
  }
  return null;
}

function save(value) {
  localStorage.setItem(storageKey, JSON.stringify({ version: 1, state: value }));
}

function persist() {
  try {
    save(state);
  } catch {
    // Storage failures do not interrupt play.
  }
}

/* Keep the chosen visual order even when cards are selected or replaced. */
function displayedHand(run) {
  const sorted = run.hand.some(c=>bossHiddenCard(run,c))?[...run.hand]:[...run.hand].sort((a, b) => b.rank - a.rank || a.suit.localeCompare(b.suit));
  const lookup = new Map(sorted.map(card => [card.id, card]));
  const order = (run.handOrder ?? []).filter(id => lookup.has(id));
  for (const card of sorted) if (!order.includes(card.id)) order.push(card.id);
  return order.map(id => lookup.get(id));
}

function moveHandCard(run, sourceId, targetId) {
  if (run.phase !== 'play' || sourceId === targetId) return run;
  const ids = displayedHand(run).map(card => card.id);
  const from = ids.indexOf(sourceId);
  const to = ids.indexOf(targetId);
  if (from < 0 || to < 0) return run;
  ids.splice(from, 1);
  ids.splice(to, 0, sourceId);
  return { ...run, handOrder: ids };
}

let lastRenderedState;
const packPhases = ['pack','joker-pack','planet-pack','astral-pack','eclipse'];

function animateCard(element, kind, keyframes, timing) {
  element.dataset.cardMotion = kind;
  const animation = element.animate(keyframes, timing);
  animation.finished.catch(() => {}).then(() => {
    if (element.dataset.cardMotion === kind) delete element.dataset.cardMotion;
  });
  return animation;
}

function captureCards(previous) {
  if (!previous || previous === state || reduceMotion()) return [];
  return [...game.querySelectorAll('.cards [data-card], .prune-cards [data-prune]')].map(element => ({
    id: element.dataset.card ?? element.dataset.prune,
    hidden: element.getAttribute('aria-label') === 'Carte retournée',
    element, rect: element.getBoundingClientRect(),
  }));
}

function showRunTransition(previous, before) {
  if (!previous || previous === state) return;
  const reduced = reduceMotion();
  const enteredPack = packPhases.includes(state.phase) && !packPhases.includes(previous.phase);
  const victory = previous.phase === 'play' && state.phase === 'shop';
  const discarded = previous.phase === 'play' && state.phase === 'play' && state.discards < previous.discards;
  const destroyed = new Set((state.removed ?? []).filter(id => !(previous.removed ?? []).includes(id)));
  const copied = new Set((state.bonusCards ?? []).filter(card =>
    !(previous.bonusCards ?? []).some(old => old.id === card.id)).map(card => card.id));
  if (victory) gameFeedback('victory');
  else if (enteredPack) gameFeedback('pack');
  else if (destroyed.size) gameFeedback('destroy');
  else if (copied.size) gameFeedback('duplicate');
  else if (discarded) gameFeedback('discard');
  else if (previous.phase !== 'play' && state.phase === 'play') gameFeedback('draw');
  else if (previous.phase === 'shop' && state.phase === 'shop' && state.credits < previous.credits) gameFeedback('purchase');

  if (!reduced && enteredPack) {
    for (const [index, entry] of [...game.querySelectorAll('.offers > li')].entries())
      entry.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
        {duration:180/animationSpeed,delay:index*45/animationSpeed,fill:'backwards'});
  }
  if (!reduced) {
    const after = [...game.querySelectorAll('.cards [data-card]')];
    const oldCards = new Map(before.map(card => [card.id,card]));
    for (const [index, card] of after.entries()) {
      const id = card.dataset.card;
      const old = oldCards.get(id);
      const hidden = card.getAttribute('aria-label') === 'Carte retournée';
      const duration = 165 / animationSpeed;
      if (!old) {
        const kind = copied.has(id) ? 'duplicate' : hidden ? 'turn' : 'deal';
        animateCard(card,kind,[{opacity:0,translate:'0 9px',scale:hidden ? '.12 1' : '.94'},
          {opacity:1,translate:'none',scale:'none'}],{duration,delay:index*22/animationSpeed,fill:'backwards'});
      } else if (hidden !== old.hidden) {
        animateCard(card,'turn',[{scale:'.12 1'},{scale:'none'}],{duration});
      } else {
        const rect = card.getBoundingClientRect();
        const x = old.rect.left - rect.left;
        const y = old.rect.top - rect.top;
        if (Math.abs(x) + Math.abs(y) > 2)
          animateCard(card,'move',[{translate:x + 'px ' + y + 'px'},{translate:'none'}],{duration});
      }
    }
    const remaining = new Set(after.map(card => card.dataset.card));
    for (const {id, element, rect} of before) {
      const kind = destroyed.has(id) ? 'destroy' : discarded && !remaining.has(id) ? 'discard' : null;
      if (!kind) continue;
      const ghost = element.cloneNode(true);
      ghost.classList.add('card-motion-ghost');
      ghost.removeAttribute('data-card');
      ghost.removeAttribute('data-prune');
      ghost.setAttribute('aria-hidden','true');
      ghost.disabled = true;
      Object.assign(ghost.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
      document.body.append(ghost);
      animateCard(ghost,kind,[{opacity:.9},{opacity:0,
        transform:kind === 'destroy' ? 'scale(.25) rotate(12deg)' : 'translate(28px, 12px)'}],
        {duration:175/animationSpeed,fill:'forwards'}).finished.catch(() => {}).then(() => ghost.remove());
    }
  }
  if (previous.phase === 'play' && state.phase === 'shop' && state.rewardBreakdown) {
    const p = state.rewardBreakdown;
    const lines = [['Prime',p.base],['Mains restantes',p.handBonus],['Intérêts',p.interest],
      ['Ducats',p.gold],['Boss',p.bossBonus],['Jokers',p.jokers],['Deck',p.deckBonus]].filter(([, value]) => value);
    const payout = document.createElement('p');
    payout.className = 'shop-payout-detail';
    lines.forEach(([name,value], index) => {
      if (index) payout.append(' · ');
      const amount = document.createElement('span');
      amount.textContent = name + ' +' + value;
      payout.append(amount);
      if (!reduced) amount.animate([{opacity:0},{opacity:1}],
        {duration:180/animationSpeed,delay:index*100/animationSpeed,fill:'backwards'});
    });
    game.querySelector('.shop-header > div')?.append(payout);
  }
}

function render(focus, scored = false) {
  const previousCards = captureCards(lastRenderedState);
  if (state.phase !== 'shop' || !state.offers?.includes(selectedOfferId)) selectedOfferId = null;
  const casinoChoices = state.phase === 'casino' ? casinoOffers(state) : [];
  const casinoTiles = state.phase === 'casino' ? casinoBoard(state) : [];
  const playCards = state.phase === 'play' ? displayedHand(state) : [];
  const forced=bossForcedCard(state);
  if(forced)selected.add(forced);
  const playPreview = state.phase === 'play' && selected.size && !playCards.some(c=>bossHiddenCard(state,c)) && !bossHiddenJokers(state)
    ? previewHand(state, playCards.filter(card => selected.has(card.id))) : null;
  const blind = state.phase === 'casino' ? casinoChoices[0]?.blind : blindFor(state);
  const activations = state.last?.steps?.filter(step => step.id !== undefined) ?? [];
  const loadout = state.owned.map((id, index) => {
    // Tous les Jokers composent un seul éventail, même quand il y en a peu.
    const edge = Math.max(1, (state.owned.length - 1) / 2);
    const spread = (index - (state.owned.length - 1) / 2) / edge;
    const fanAngle = state.owned.length === 1 ? 0 : Math.round(spread * Math.min(15, 3 + state.owned.length * 1.1) * 10) / 10;
    const fanDrop = state.owned.length === 1 ? 0 : Math.round(Math.pow(Math.abs(spread), 1.45) * 8);
    const { mark, name } = jokers[id];
    const hidden=bossHiddenJokers(state), disabled=bossDisabledJoker(state)===index;
    const activation = activations.findIndex(step => step.slot === undefined ? step.id === id : step.slot === index);
    const pulse = scored && activation >= 0;
    const negative = state.negativeSlots?.includes(index);
    const polychrome = state.polychromeSlots?.includes(index);
    return `<li class="joker-stack-card${pulse ? ' triggered' : ''}${negative ? ' negative-joker' : ''}${polychrome ? ' polychrome-joker' : ''} reorderable-joker${state.phase === 'shop' ? ' draggable-joker' : ''}" data-joker-slot="${index}" style="--joker-order:${index};--fan-angle:${fanAngle}deg;--fan-drop:${fanDrop}px">
      <button type="button" class="joker-card-face illustrated-joker" data-joker-info="${index}"
        aria-label="${hidden?'Joker retourné':name}${disabled?', neutralisé':''}${!hidden&&negative ? ', négatif' : ''}${!hidden&&polychrome ? ', polychrome' : ''} : voir les détails ou faire glisser pour vendre">
        <span class="joker-card-top" aria-hidden="true">✦ <span>${index + 1}</span></span>
        ${hidden?'<span style="display:grid;place-items:center;font-size:2em;height:100%">✦</span>':jokerPortrait(id,mark)}
        ${disabled?'<span aria-label="Joker neutralisé" style="position:absolute;inset:20%;color:#e33;font-size:2em;pointer-events:none">×</span>':''}
        ${!hidden&&negative ? '<span class="joker-card-edition" aria-hidden="true">NÉG.</span>' : ''}
        ${polychrome ? '<span class="joker-card-edition rainbow" aria-hidden="true">POLY.</span>' : ''}
      </button>
    </li>`;
  }).join('');

  const inventory = state.consumables ?? [];
  const activeCharacter = characterFor(state);
  const capacity = consumableSlotsFor(state);
  const consumableSlots = Array.from({ length: Math.max(inventory.length,capacity+(state.negativeConsumableSlots??[]).length) }, (_, index) => {
    const item = consumables.find(value => value.id === inventory[index]);
    if (!item) return '<span class="consumable-empty" aria-label="Emplacement de consommable vide">+</span>';
    const allowed = ((item.id === 'bourse' || ['planet','tarot','spectral'].includes(item.category)) && ['play','shop'].includes(state.phase)) || state.phase === 'play';
    return `<button type="button" class="consumable-item consumable-card${allowed ? '' : ' consumable-card-inactive'}${state.negativeConsumableSlots?.includes(index)?' negative-joker':''}"
      data-consumable-slot="${index}" aria-haspopup="dialog"
      title="${item.name} · ${item.text}"
      aria-label="${item.name} : voir les détails ; glisser pour changer l’ordre">
      ${consumablePortrait(item.id)}
      </button>`;
  }).join('');

  let content;
  if (state.phase === 'play') {
    const cards = playCards;
    content = `
      <section class="play" aria-label="Main en cours">
        <div class="hand-info"><h3>Votre main</h3></div>
        <div class="cards" style="--adaptive-card-width:calc(${(100 / cards.length).toFixed(4)}% + ${((cards.length - 1) / cards.length * 10).toFixed(3)}px)">${cards.map((card, i) => {
          const rank = faces[card.rank] || card.rank;
          if(bossHiddenCard(state,card))return `<button class="card" data-card="${card.id}" aria-label="Carte retournée" aria-pressed="${selected.has(card.id)}" style="background:#27394c;color:#f5d68b"><span style="font-size:2em">✦</span></button>`;
          return `<button class="card ${'♥♦'.includes(card.suit) ? 'red' : ''} ${card.augure || ''}" data-card="${card.id}" style="--tilt:${(i - (cards.length - 1) / 2) * 1.65}deg;--arc:${Math.abs(i - (cards.length - 1) / 2) * 1.7}px"
            aria-label="${court[card.rank] || (card.rank === 14 ? 'As' : rank)} de ${names[card.suit]}${card.augure ? ' · ' + augures[card.augure].name : ''}" aria-pressed="${selected.has(card.id)}"
            aria-disabled="${selected.size === 5 && !selected.has(card.id)}">
            <span class="rank" aria-hidden="true">${rank}<small>${card.suit}</small></span>
            <span class="card-art" aria-hidden="true">${cardArt(card)}</span>
            ${bossDebuffsCard(state,card)?'<span aria-label="Carte neutralisée" style="position:absolute;inset:20%;display:grid;place-items:center;color:#d42d36;font-size:2.1em;font-weight:900;text-shadow:0 1px #fff;pointer-events:none">×</span>':''}
            ${card.augure ? `<span class="augure-mark" aria-hidden="true">${augures[card.augure].mark}</span>` : ''}
            <span class="rank opposite" aria-hidden="true">${rank}<small>${card.suit}</small></span>
          </button>`;
        }).join('')}</div>
        <div class="preview" aria-label="${cards.length} cartes en main">${cards.length}/${handSizeFor(state)}</div>
        <div class="actions" aria-label="Commandes de la main">
          <button class="hand-action discard-action" data-action="discard" ${selected.size && state.discards ? '' : 'disabled'}>Défausser</button>
          <div class="sort-hand" aria-label="Trier la main"><span>Trier la main</span>
            <div><button type="button" data-action="sort-value">Valeur</button>
            <button type="button" data-action="sort-suit">Couleur</button></div>
          </div>
          <button class="primary hand-action play-action" data-action="play" ${selected.size ? '' : 'disabled'}>Jouer la main</button>
          <button type="button" class="deck-counter" data-action="deck-view"
            aria-label="Voir les ${deckFor(state).length} cartes de ton paquet, dont ${state.pile.length} dans la pioche">
            <span class="deck-back" aria-hidden="true">✦</span>
            <small>${state.pile.length}/${deckFor(state).length}</small>
          </button>
        </div>
      </section>`;
  } else if (state.phase === 'casino') {
    const skipped = state.casinoSkipSummary ?? [];
    const col = (state.round + 1) % 3;
    const columns = ['Petites blindes','Blindes moyennes','Boss blindes'];
    const links = [0,1].flatMap(c => [0,1,2].flatMap(y =>
      [0,1,2].filter(v => Math.abs(y-v) <= 1).map(v =>
        `<line x1="${c===0?265:565}" y1="${50+y*100}"
          x2="${c===0?335:635}" y2="${50+v*100}"/>`))).join('');
    content = `
      <section class="casino-board" aria-label="Carte des neuf blindes">
        <header class="casino-heading"><h3 tabindex="-1">Parcours des blindes</h3>
          <p>Glisse le jeton sur une case éclairée · ${columns[col]}</p></header>
        <div class="casino-map" role="group" aria-label="Trois petites, trois moyennes et trois boss">
          <svg class="casino-path-links" viewBox="0 0 900 300" preserveAspectRatio="none" aria-hidden="true">${links}</svg>
          ${casinoTiles.map(({ column,lane,blind:choice,reward,active,reachable,visited,skipped:wasSkipped }) => {
            // Deterministic preview for selectable rooms: same draw and target as
            // the actual choice, with no mutation of the current saved run.
            // Other columns display their theoretical base objective.
            const shownTarget = reachable ? chooseCasinoRoom(state, lane).target : choice.target;
            return `
            <button type="button" class="casino-node casino-${['small','medium','boss'][column]}${active?' is-current':''}${reachable?' is-reachable':''}${visited?' is-visited':''}${wasSkipped?' is-skipped':''}"
              style="grid-column:${column+1};grid-row:${lane+1}"
              ${reachable?'data-casino-lane="'+lane+'"':'disabled'}
              aria-label="${choice.name}, objectif ${scoreFormat.format(shownTarget)} points. ${column===2?choice.rule:'Bonus Skip : '+reward.info}. ${reachable?'Objectif final après distribution. Jouer':'Objectif de base indicatif, inaccessible pour le moment'}">
              <span class="casino-node-top"><span class="casino-node-type">${['PETITE','MOYENNE','BOSS'][column]}</span>
                <span class="casino-node-rank">${['I','II','III'][lane]}</span></span>
              <span class="casino-node-center"><span class="casino-node-medal" aria-hidden="true">${['♠','◆','✦'][column]}</span>
                <strong>${scoreFormat.format(shownTarget)}</strong></span>
              <span class="casino-node-footer">${column===2?choice.rule:reward.info}</span>
            </button>`; }).join('')}
        </div>
        <div class="casino-commands">
          <button type="button" class="casino-choice-token" aria-label="Glisser le jeton sur une salle, Passer ou une pochette offerte">◆ Jeton</button>
          ${col < 2 ? `<button class="primary casino-skip-all" data-action="casino-skip">SKIP ${columns[col]} · récupérer 3 bonus</button>` :
            '<span class="casino-boss-hint">✦ Boss obligatoire · choisis une blinde</span>'}
          ${(state.freeCasinoPacks??0)>0?`<button data-action="casino-bonus-pack">✧ Pochette offerte (${state.freeCasinoPacks})</button>`:''}
        </div>
        ${skipped.length?`<p class="casino-skip-summary" role="status">3 bonus gagnés : ${skipped.join(' · ')}</p>`:''}
      </section>`;
  } else if (state.phase === 'eclipse') {
    content = `
      <section class="shop">
        <header class="shop-header"><div><h3 tabindex="-1">Éclipses</h3><p>Choisis un effet.</p></div>
          <button data-action="skip-eclipse">Passer</button></header>
        <ul class="offers eclipse-options">${Object.entries(state.eclipse).map(([effect, index]) => {
          if (index === null) return '';
          const joker = jokers[state.owned[index]];
          const title = effect === 'negative' ? 'Halo noir' : 'Reflet';
          const text = effect === 'negative' ? 'Ce joker libère son emplacement.' : 'Ajoute une copie normale. Tous tes jokers restent équipés.';
          return `<li>${emblem(effect === 'negative' ? 14 : 15, effect === 'negative' ? '◐' : '◫')}<strong>${title} · ${joker.name}</strong><small>${text}</small>
            <button class="primary" data-eclipse="${effect}">Appliquer</button></li>`;
        }).join('')}</ul>
      </section>`;
  } else if (state.phase === 'augure-target') {
    const effect = augures[state.pendingAugure];
    const eligible = deckFor(state).filter(card => !state.enhancements?.[card.id]);
    content = `
      <section class="shop augure-target-shop">
        <header class="shop-header"><div><h3 tabindex="-1">Choisis ta carte</h3>
          <p>${effect.name} · ${effect.text}</p></div>
          <button data-action="back-augure-target">Retour</button></header>
        <div class="prune-cards target-cards" aria-label="Cartes à améliorer">${eligible.map(card => `
          <button data-augure-target="${card.id}" aria-label="Améliorer ${faces[card.rank] || card.rank} de ${names[card.suit]} avec ${effect.name}">
            ${faces[card.rank] || card.rank}${card.suit}</button>`).join('')}</div>
      </section>`;
  } else if (state.phase === 'prune') {
    const limit = removableCount(state);
    content = `
      <section class="shop prune-shop">
        <header class="shop-header"><div><h3 tabindex="-1">Fil coupé</h3><p>Sélectionne de 1 à ${limit} cartes.</p></div>
          <button data-action="back-prune">Retour</button>
          <button class="primary" data-action="confirm-prune" ${selected.size ? '' : 'disabled'}>Retirer (${selected.size})</button></header>
        <div class="prune-cards" aria-label="Cartes du paquet">${deckFor(state).map(card => `
          <button data-prune="${card.id}" aria-label="${faces[card.rank] || card.rank} de ${names[card.suit]}"
            aria-pressed="${selected.has(card.id)}">${faces[card.rank] || card.rank}${card.suit}</button>
        `).join('')}</div>
      </section>`;
  } else if (state.phase === 'pack') {
    content = `
      <section class="shop">
        <header class="shop-header"><div><h3 tabindex="-1">Tarots</h3><p>Choisis un Tarot, puis une carte à améliorer.</p></div>
          <button data-action="skip-pack">Passer</button></header>
        <ul class="offers augure-options">${state.choices.map(card => {
          const augure = augures[card.augure];
          return `<li><span class="augure-emblem augure-${card.augure}" aria-hidden="true"><span>${augure.mark}</span></span><strong>${augure.name}</strong>
            <small>${augure.text}</small><button class="primary" data-augure="${card.id}">${card.augure === 'prune' ? 'Choisir' : 'Choisir l’effet'}</button></li>`;
        }).join('')}</ul>
      </section>`;
  } else if (state.phase === 'joker-pack') {
    content = `
      <section class="shop">
        <header class="shop-header"><div><h3 tabindex="-1">Pack Joker</h3>
          <p>Choisis un joker à équiper parmi ceux proposés.</p></div>
          <button data-action="skip-joker-pack">Passer</button></header>
        <ul class="offers joker-pack-options">${(state.jokerPackChoices ?? []).map(id => {
          const joker = jokers[id];
          return `<li><button type="button" class="joker-offer-preview" data-offer-info="${id}" aria-label="Voir ${joker.name} et son effet">${jokerPortrait(id, joker.mark)}</button>
            <button class="primary" data-joker-pack-choice="${id}">Choisir</button></li>`;
        }).join('')}</ul>
      </section>`;
   } else if (state.phase === 'planet-pack') {
    content = `
      <section class="shop astral-shop">
        <header class="shop-header"><div><h3 tabindex="-1">Pack Planète</h3>
          <p>${state.planetPackPicks} choix restant(s) · amélioration immédiate de la main.</p></div>
          <button data-action="skip-planet-pack">Passer</button></header>
        <ul class="offers augure-options astral-options">${(state.planetPackChoices ?? []).map(id => {
          const p = consumables.find(c=>c.id===id);
          return `<li>${consumablePortrait(id)}<strong>${p.name}</strong>
            <small>${p.text} Niveau actuel : ${handLevelFor(state,p.hand)}.</small>
            <button class="primary" data-planet-pack-choice="${id}">Utiliser</button></li>`;
        }).join('')}</ul>
      </section>`;
  } else if (state.phase === 'astral-pack') {
    content = `
      <section class="shop astral-shop">
        <header class="shop-header"><div><h3 tabindex="-1">Pack Astral</h3>
          <p>Choisis un pouvoir céleste. Il ne prendra pas d'emplacement de consommable.</p></div>
          <button data-action="skip-astral-pack">Passer</button></header>
        <ul class="offers augure-options astral-options">${(state.astralChoices ?? []).map(id => {
          const effect = astralEffects.find(a => a.id === id);
          return `<li><span class="augure-emblem astral-emblem" aria-hidden="true"><span>${effect.mark}</span></span>
            <strong>${effect.name}</strong><small>${effect.text}</small>
            <button class="primary" data-astral-effect="${effect.id}">Choisir</button></li>`;
        }).join('')}</ul>
      </section>`;
  } else if (state.phase === 'astral-target') {
    const effect = astralEffects.find(a => a.id === state.astralPending);
    const eligible = (state.owned ?? []).map((id, slot) => ({ id, slot }))
      .filter(({ slot }) => effect?.target === 'joker-not-negative'
        ? !(state.negativeSlots ?? []).includes(slot)
        : effect?.target === 'joker-not-polychrome'
          ? !(state.polychromeSlots ?? []).includes(slot) : true);
    content = `
      <section class="shop astral-shop">
        <header class="shop-header"><div><h3 tabindex="-1">${effect?.name ?? 'Astral'}</h3>
          <p>${effect?.text ?? ''} · Choisis un joker.</p></div>
          <button data-action="back-astral-target">Retour</button></header>
        <ul class="offers joker-pack-options astral-target-options">${eligible.map(({id,slot}) =>
          `<li>${jokerPortrait(id, jokers[id].mark)}<strong>${jokers[id].name}</strong>
            <button class="primary" data-astral-target="${slot}">Choisir</button></li>`).join('')}</ul>
      </section>`;
  } else if (state.phase === 'shop') {
    const packId = offeredPack(state);
    const pack = packs[packId];
    const jokerPackId = offeredJokerPack(state);
    const jokerPack = jokerPacks[jokerPackId];
    // Keep the two booster places visible even when one cannot be bought.
    // A missing offer remains disabled, preserving purchase limits.
    const shownTarotId = packId ?? offeredPack({ ...state, packBought: false }) ?? 0;
    const shownJokerId = jokerPackId ?? offeredJokerPack({ ...state, jokerPackBought: false }) ?? 0;
    const astralPackId = offeredAstralPack(state);
    const astralPack = astralPacks[astralPackId];
    const shownAstralId = astralPackId ?? offeredAstralPack({ ...state, astralPackBought: false }) ?? 0;
    const eclipse = eclipseOffer(state);
    const consumable = consumableOffer(state);
    const planet = planetOffer(state);
    const planetPackId = offeredPlanetPack(state);
    const planetPack = planetPacks[planetPackId];
    const voucher = voucherOffer(state);
    content = `
      <section class="shop shop-store">
        <header class="shop-header ${scored ? 'blind-cleared' : ''}">
          <div><h3 tabindex="-1">Boutique <small class="shop-swipe-hint">⇆ Glisser</small></h3><p>Blinde franchie · +${state.reward} crédits${state.rewardBreakdown ? ' · Blinde ' + state.rewardBreakdown.direct + ' · Intérêts ' + state.rewardBreakdown.interest + (state.rewardBreakdown.gold ? ' · Ducat ' + state.rewardBreakdown.gold : '') + (state.rewardBreakdown.bossBonus ? ' · Skip ' + state.rewardBreakdown.bossBonus : '') + (state.rewardBreakdown.jokers ? ' · Jokers ' + state.rewardBreakdown.jokers : '') + (state.rewardBreakdown.deckBonus ? ' · Deck ' + state.rewardBreakdown.deckBonus : '') : state.goldReward ? ' (dont ' + state.goldReward + ' Ducat)' : ''}</p></div>
          <button type="button" class="shop-pack-shortcut" data-action="shop-jump-packs" aria-label="Accéder aux packs Tarot, Joker et Astral">Packs ↓</button>
        </header>
        <aside class="shop-inspect" role="tooltip" aria-live="polite" hidden><strong></strong><small></small></aside>
        <div class="shop-counter">
          <nav class="shop-controls" aria-label="Navigation boutique">
            <button class="shop-next" data-action="advance">Manche suivante</button>
            <button class="shop-reroll" data-action="reroll" ${state.credits < rerollPrice(state) ? 'disabled' : ''}>Relancer · ${rerollPrice(state)} cr.</button>
            <button type="button" class="shop-buy-zone" data-action="buy-selected" ${selectedOfferId === null || state.credits < shopPrice(state, jokers[selectedOfferId].price) || (state.character !== 'negatif' && jokerSlotsUsed(state) >= jokerSlotLimit(state)) ? 'disabled' : ''}
              aria-label="Acheter le joker sélectionné ou déposer un joker ici"><strong>ACHETER</strong><small>Déposer ici</small></button>
          </nav>
          <div class="shop-shelves">
            <div class="shop-card-shelf" role="region" aria-label="Jokers à vendre, balayer horizontalement" tabindex="0">
        <ul class="offers shop-offers" style="--visible-offers:5">${Array.from({length:Math.max(shopOfferLimit(state),state.offers.length)},(_,slot)=>{const id=state.offers[slot];
          if(id==null)return '<li class="shop-empty-offer" aria-label="Emplacement de Joker vide"><span aria-hidden="true">✦</span></li>';
          const joker = jokers[id];
          const full = state.character !== 'negatif' && jokerSlotsUsed(state) >= jokerSlotLimit(state);
          const unaffordable = state.credits < shopPrice(state, joker.price);
          return `<li class="${full || unaffordable ? 'shop-offer-locked' : ''}">
            <button type="button" class="joker-offer-preview${selectedOfferId === id ? ' is-selected' : ''}" data-offer-info="${id}"
              aria-label="Voir ${joker.name} et son effet ; faire glisser vers Acheter">${jokerPortrait(id, joker.mark)}</button>
            <span class="shop-joker-price" aria-label="Prix : ${shopPrice(state, joker.price)} crédits">${shopPrice(state, joker.price)} cr.</span></li>`;
        }).join('')}</ul>
            </div>
            <div class="shop-lower-shelves">
              <div class="shop-voucher-bay" aria-label="Bons permanents à collectionner">
                <span class="shop-bay-label">BON ${(state.vouchers ?? []).length}/${state.deckId?vouchers.length:4}</span>
                ${voucher ? `<button class="shop-voucher-card" data-shop-detail="voucher:${voucher.id}"
                  aria-label="Acheter ${voucher.name} pour ${shopPrice(state, voucher.price)} crédits. ${voucher.text}">
                  <span class="shop-voucher-icon" aria-hidden="true">${voucher.mark}</span>
                  <span class="shop-voucher-cost">${shopPrice(state, voucher.price)} cr.</span>
                </button>` : `<span class="shop-voucher-pending">${(state.vouchers ?? []).length >= (state.deckId?vouchers.length:4) ? 'Collection complète' : 'Bon acheté'}</span>`}
              </div>
              <div class="shop-pack-bay" role="region" aria-label="Packs et consommables, balayer horizontalement" tabindex="0">
        <div class="pack-shelf shop-pack-items" aria-label="Packs Tarot, Joker, Astral, Éclipse et consommables">
          <button type="button" class="shop-foil-pack shop-booster-slot" ${pack ? `data-pack="${packId}"` : 'disabled'}
            ${pack && state.credits < shopPrice(state, pack.price) ? 'disabled' : ''}
            aria-label="${pack ? 'Ouvrir ' + pack.name + ' pour ' + shopPrice(state, pack.price) + ' crédits' : state.packBought ? 'Pack Tarot déjà ouvert dans cette boutique' : 'Pack Tarot indisponible dans cette boutique'}">
            <img class="shop-pack-image" src="./art/${tarotPackArtwork[shownTarotId]}" alt="" draggable="false">
            <span class="shop-booster-name">Tarot</span>
            <span class="shop-cost">${pack ? shopPrice(state, pack.price) + ' cr.' : state.packBought ? 'Ouvert' : 'Indispo.'}</span></button>
          <button type="button" class="shop-foil-pack shop-booster-slot" ${jokerPack ? `data-joker-pack="${jokerPackId}"` : 'disabled'}
            ${jokerPack && state.credits < shopPrice(state, jokerPack.price) ? 'disabled' : ''}
            aria-label="${jokerPack ? 'Ouvrir ' + jokerPack.name + ' avec ' + jokerPack.count + ' choix pour ' + shopPrice(state, jokerPack.price) + ' crédits' : state.jokerPackBought ? 'Pack Joker déjà ouvert dans cette boutique' : 'Pack Joker indisponible dans cette boutique'}">
            <img class="shop-pack-image" src="./art/${jokerPackArtwork[shownJokerId]}" alt="" draggable="false">
            <span class="shop-booster-name">Joker</span>
            <span class="shop-cost">${jokerPack ? shopPrice(state, jokerPack.price) + ' cr.' : state.jokerPackBought ? 'Ouvert' : 'Indispo.'}</span></button>
          <button type="button" class="shop-foil-pack shop-booster-slot shop-astral-slot"
            ${astralPack ? `data-astral-pack="${astralPackId}"` : 'disabled'}
            ${astralPack && state.credits < shopPrice(state, astralPack.price) ? 'disabled' : ''}
            aria-label="${astralPack ? 'Ouvrir ' + astralPack.name + ' pour ' + shopPrice(state, astralPack.price) + ' crédits' : state.astralPackBought ? 'Pack Astral déjà ouvert dans cette boutique' : 'Pack Astral indisponible dans cette boutique'}">
            <img class="shop-pack-image" src="./art/${astralPackArtwork[shownAstralId]}" alt="" draggable="false">
            <span class="shop-booster-name">Astral</span>
            <span class="shop-cost">${astralPack ? shopPrice(state, astralPack.price) + ' cr.' : state.astralPackBought ? 'Ouvert' : 'Indispo.'}</span></button>
          <button type="button" class="shop-foil-pack shop-booster-slot"
            ${planetPack ? `data-planet-pack="${planetPackId}"` : 'disabled'}
            ${planetPack && state.credits < planetPrice(state,planetPack.price) ? 'disabled' : ''}
            aria-label="${planetPack ? planetPack.name + ' : ' + planetPack.picks + ' choix sur ' + planetPack.count : 'Pack Planète déjà ouvert'}">
            <img class="shop-pack-image" src="./art/pack-planete.svg" alt="" draggable="false">
            <span class="shop-booster-name">${planetPack ? planetPack.name.replace('Pack ','').replace('Grand pack ','Grand ') : 'Planète'}</span>
            <span class="shop-cost">${planetPack ? planetPrice(state,planetPack.price)+' cr.' : 'Ouvert'}</span></button>
          ${eclipse ? `<button class="shop-foil-pack" data-action="open-eclipse" ${state.credits < shopPrice(state, ECLIPSE_PRICE) ? 'disabled' : ''}
            aria-label="Ouvrir le pack des Éclipses pour ${shopPrice(state, ECLIPSE_PRICE)} crédits">
            <img class="shop-pack-image" src="./art/pack-eclipses.svg" alt="" draggable="false">
            <span class="shop-cost">${shopPrice(state, ECLIPSE_PRICE)} cr.</span></button>` : ''}
          ${consumable ? `<button class="shop-single-card" data-shop-detail="consumable:${consumable.id}"
            aria-label="Acheter ${consumable.name} pour ${consumable.category==='planet'?planetPrice(state,consumable.price):shopPrice(state,consumable.price)} crédits"><span class="shop-cost">${consumable.category==='planet'?planetPrice(state,consumable.price):shopPrice(state,consumable.price)} cr.</span><span class="shop-consumable-visual">${consumablePortrait(consumable.id)}</span></button>` : ''}
          ${planet ? `<button class="shop-single-card" data-shop-detail="planet:${planet.id}"
            aria-label="Acheter ${planet.name} : ${planet.text}"><span class="shop-cost">${planetPrice(state, planet.price)} cr.</span><span class="shop-consumable-visual">${consumablePortrait(planet.id)}</span></button>` : ''}</div>
              </div>
            </div>
          </div>
        </div>
        ${jokerSlotsUsed(state) >= jokerSlotLimit(state) && state.character!=='negatif' ? '<span class="shop-inventory-full" role="status">Emplacements Joker occupés</span>' : ''}
      </section>`;
  } else {
    content = `
      <section class="finish ${scored && state.phase === 'win' ? 'blind-cleared' : ''}">
        <h3 tabindex="-1">${state.phase === 'win' ? 'Victoire !' : 'Fin de partie'}</h3>
        <p>${state.phase === 'win' ? (state.legacy ? 'Vous avez franchi les six blindes.' : 'Vous avez terminé la huitième mise.') : 'Vous avez épuisé vos mains ou vos cartes avant d’atteindre l’objectif.'}</p>
        ${state.phase === 'win' && !state.legacy ?
          '<button class="primary" data-action="endless">Continuer en mode infini</button>' : ''}
        <button data-action="restart">Nouvelle partie</button>
      </section>`;
  }

  const pendingBonusCount = (state.casinoTags ?? []).length + (state.freeCasinoPacks ?? 0);
  // Casino lane numbers (I, II, III) must not be mistaken for ante numbers.
  // Presentation only: keep blind.name and all saved objectives unchanged.
  const laneMatch = /^(Petite|Grosse) blinde ([1-3])$/.exec(blind?.name ?? '');
  const blindTitle = laneMatch ? laneMatch[1] + ' blinde' : blind?.name ?? '';
  const blindLane = laneMatch ? ['I', 'II', 'III'][Number(laneMatch[2])-1] : null;
  game.innerHTML = `
    <section class="blind" aria-labelledby="blind-name">
      <span class="eyebrow">${state.legacy ? 'Blinde ' + (state.round + 1) + ' / 6' : state.endless ? 'Infini · Mise ' + blind.ante : 'Mise ' + blind.ante + ' / 8' }</span>
      <h2 id="blind-name" tabindex="-1">${state.phase === 'casino' ? 'Carte des 9 blindes' : blindTitle}${state.phase === 'play' && blindLane ? `<small class="blind-lane">Voie ${blindLane}</small>` : ''}</h2>
      ${state.phase === 'play' ? `<div class="bl-goal" aria-label="Objectif de la blinde">
        <div class="bl-goal-medal" aria-label="${blind.kind === 'Boss' ? 'Boss' : blind.kind}">
          <span class="blind-icon" aria-hidden="true">${blind.kind === 'Boss' ? '♠' : blind.kind === 'Petite blinde' ? '♣' : '♦'}</span></div>
        <div class="bl-goal-text"><span>Objectif</span>
          <strong>✺ ${scoreFormat.format(blind.target)}</strong>
          <small>Gain : ${blindPayout(state).base} cr. + mains${state.legacy ? '' : ' (max. 6)'}</small></div>
      </div>` : ''}
      ${activeCharacter.id !== 'classique' ? `<p class="character-status" title="${activeCharacter.text}"><span aria-hidden="true">${activeCharacter.mark}</span> ${activeCharacter.name}</p>` : ''}
      ${state.phase !== 'casino' && blind.rule ? `<p class="boss-rule">Boss · ${blind.rule}</p>` : ''}
      ${state.phase !== 'casino' ? `
        <div class="score ${scored ? 'scored' : ''}">
          <span>Score</span><strong>${scoreFormat.format(state.score)}</strong>
        </div>
        <div class="bl-calculation" aria-live="polite" aria-label="Calcul de la main">
          <div class="bl-hand-name">${playPreview?.bossRejected?'Main refusée par le boss':playPreview?.name ?? (state.phase === 'play' ? 'Choisis tes cartes' : (state.last?.name ?? 'Main'))}${playPreview ? ' · Niv. ' + handLevelFor(state,playPreview.name) : ''}</div>
          <div class="bl-chip-mult">
            <span class="bl-chips" aria-label="${playPreview?.chips ?? 0} jetons">${scoreFormat.format(playPreview?.chips ?? 0)}</span>
            <span class="bl-times" aria-hidden="true">×</span>
            <span class="bl-mult" aria-label="multiplicateur ${playPreview?.mult ?? 0}">${scoreFormat.format(playPreview?.mult ?? 0)}</span>
          </div>
        </div>
        <div class="bl-metrics">
          <div><span>Mains</span><strong>${state.plays ?? 0}</strong></div>
          <div><span>Défausses</span><strong>${state.discards ?? 0}</strong></div>
        </div>
        ` : '<p class="casino-panel-note">3 petites → 3 moyennes → 3 boss · progression horizontale</p>'}
      <div class="side-controls">
        <span class="wallet">&#36;${state.credits}${saleNotice ? `<strong class="wallet-gain">${saleNotice}</strong>` : ""}</span>
        <button type="button" data-action="game-info" aria-label="Informations de la partie">Infos</button>
        <button type="button" data-action="rules">Options</button>
        ${state.last?.steps ? '<button type="button" data-action="score-detail" aria-label="Détail du score">Détails</button>' : ''}
      </div>
    </section>
    ${content}
    <section class="loadout ${state.character === 'magicien' ? 'character-magicien' : ''}" aria-label="Inventaire">
      <div class="joker-collection"><h3>Jokers
        <span class="joker-count">${state.character === 'negatif' ? state.owned.length + ' · ∞' : jokerSlotsUsed(state) + '/' + jokerSlotLimit(state)}</span></h3>
        ${loadout ? '<ul class="joker-fan' + (state.owned.length >= 12 ? ' joker-fan-dense' : '') + '" aria-label="Jokers équipés en éventail fixe, toucher pour voir les détails">' + loadout + '</ul>' : '<p>Aucun joker équipé.</p>'}
        ${pendingBonusCount ? `<div class="casino-tokens"><button type="button" class="casino-token-summary"
          data-action="bonus-detail" aria-label="Voir les ${pendingBonusCount} bonus différés et leur durée">
          ✦ Bonus en attente <strong>${pendingBonusCount}</strong></button></div>` : ''}</div>
      <div class="consumables"><h3>Consommables <span>${consumableSlotsUsed(state)}/${capacity}</span></h3>
        <div class="consumable-slots">${consumableSlots}</div></div>
    </section>`;
  fitJokerFan();

  if (focus) game.querySelector(focus)?.focus();
  showRunTransition(lastRenderedState, previousCards);
  lastRenderedState = state;

}


// The owned Jokers form one fixed hand: fit every card into the available
// space without horizontal scrolling, even with 18 negative/copied Jokers.
// Only CSS layout changes; no game state or saved data is modified.
function fitJokerFan() {
  const fan = game.querySelector('.joker-fan');
  if (!fan) return;
  const cards = fan.querySelectorAll(':scope > .joker-stack-card');
  if (cards.length < 2) return;
  const cardWidth = cards[0].getBoundingClientRect().width;
  const available = Math.max(0, fan.clientWidth - 34);
  if (!cardWidth || !available) return;
  const minOverlap = Math.round(cardWidth * .3);
  const fitOverlap = Math.ceil((cardWidth * cards.length - available) / (cards.length - 1));
  const overlap = Math.min(cardWidth - 8, Math.max(minOverlap, fitOverlap));
  fan.style.setProperty('--joker-overlap', Math.max(0, overlap) + 'px');
}
window.addEventListener('resize', fitJokerFan);

/* The temporary zone only sells on release inside its bounds. */
let offerDrag = null;
let jokerDrag = null;
let cardDrag = null;
let consumableDrag = null;
let suppressDragClick = false;

function dragOverSellZone(zone, x, y) {
  const rect = zone.getBoundingClientRect();
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

function cleanupJokerDrag(pointerId, x, y, cancelled = false) {
  if (!jokerDrag || jokerDrag.pointerId !== pointerId) return;
  const drag = jokerDrag;
  jokerDrag = null;
  const shouldSell = !cancelled && drag.started && drag.zone &&
    dragOverSellZone(drag.zone, x, y) &&
    state?.owned[drag.slot] === drag.id;
  const target = !cancelled && drag.started && !shouldSell
    ? document.elementFromPoint(x, y)?.closest('.reorderable-joker') : null;
  const destination = target ? Number(target.dataset.jokerSlot) : null;
  game.querySelector('.joker-reorder-target')?.classList.remove('joker-reorder-target');
  if (drag.card.hasPointerCapture?.(pointerId)) drag.card.releasePointerCapture(pointerId);
  drag.ghost?.remove();
  drag.card.classList.remove('drag-source');
  drag.zone?.remove();
  if (!drag.started) return;

  // Suppress the synthetic click following a touch drag.
  suppressDragClick = true;
  window.setTimeout(() => { suppressDragClick = false; }, 0);
  if (shouldSell) {
    const next = sellJoker(state, drag.slot);
    if (next === state) return;
    const earned = next.credits - state.credits;
    saleNotice = '+' + earned + ' crédits';
    state = next;
    selected.clear();
    persist();
    render(state.phase === 'play' ? '#blind-name' : 'h3[tabindex="-1"]');
    announcement.textContent = jokers[drag.id].name + ' vendu pour ' + earned + ' crédits.';
    return;
  }
  if (destination !== null && Number.isInteger(destination)) {
    const next = reorderJoker(state, drag.slot, destination);
    if (next === state) return;
    state = next;
    saleNotice = null;
    selected.clear();
    persist();
    render('h3[tabindex="-1"]');
    announcement.textContent = 'Ordre des jokers modifié.';
  }
}

// The shop sells on release inside the permanent ACHETER zone, never merely on drag start.
function shopOfferCanBuy(id) {
  return state?.phase === 'shop' && Number.isInteger(id) && state.offers.includes(id) &&
    Boolean(jokers[id]) && state.credits >= shopPrice(state, jokers[id].price) &&
    (state.character === 'negatif' || jokerSlotsUsed(state) < jokerSlotLimit(state));
}

function selectShopOffer(id) {
  if (state?.phase !== 'shop' || !state.offers.includes(id)) return;
  selectedOfferId = id;
  game.querySelectorAll('.shop-offers .joker-offer-preview').forEach(button =>
    button.classList.toggle('is-selected', Number(button.dataset.offerInfo) === id));
  const zone = game.querySelector('.shop-buy-zone');
  if (zone) {
    zone.disabled = !shopOfferCanBuy(id);
    zone.querySelector('small').textContent = shopOfferCanBuy(id) ? 'Déposer ici' : 'Indisponible';
  }
}
const shopDetailDialog=document.querySelector('#shop-detail-dialog');
let shopDetailChoice=null;
function openShopDetail(key){
  if(state?.phase!=='shop')return;
  const [kind,id]=key.split(':');
  const item=kind==='voucher'?voucherOffer(state):kind==='planet'?planetOffer(state):consumableOffer(state);
  if(!item||item.id!==id)return;
  const price=item.category==='planet'?planetPrice(state,item.price):shopPrice(state,item.price);
  const affordable=state.credits>=price;
  const space=kind==='voucher'||consumableSlotsUsed(state)<consumableSlotsFor(state);
  shopDetailChoice={kind,id,run:state};
  shopDetailDialog.querySelector('h2').textContent=item.name;
  shopDetailDialog.querySelector('.shop-detail-art').innerHTML=kind==='voucher'?'<span class="shop-detail-mark">'+item.mark+'</span>':consumablePortrait(id);
  shopDetailDialog.querySelector('.shop-detail-text').textContent=item.text;
  const confirm=shopDetailDialog.querySelector('[data-confirm-shop-detail]');
  confirm.disabled=!affordable||!space;
  confirm.textContent=affordable?(space?'Acheter · '+price+' cr.':'Inventaire plein'):'Crédits insuffisants · '+price+' cr.';
  shopDetailDialog.showModal();
}
shopDetailDialog.querySelector('[data-confirm-shop-detail]').addEventListener('click',()=>{
  const choice=shopDetailChoice;
  if(!choice||state!==choice.run||state.phase!=='shop'){shopDetailDialog.close();return;}
  const next=choice.kind==='voucher'?buyVoucher(state,choice.id):buyConsumable(state,choice.id,choice.kind);
  if(next===state)return;
  state=next;shopDetailDialog.close();persist();render('h3[tabindex="-1"]');
});
shopDetailDialog.addEventListener('close',()=>{shopDetailChoice=null;});
function inspectShopOffer(id) {
  const joker = jokers[id];
  const panel = game.querySelector('.shop-inspect');
  const card = Array.from(game.querySelectorAll('.shop-offers [data-offer-info]'))
    .find(button => Number(button.dataset.offerInfo) === id);
  if (!joker || !panel || !card) return;
  panel.querySelector('strong').textContent = joker.name;
  panel.querySelector('small').textContent = joker.text;
  const rect = card.getBoundingClientRect();
  const center = rect.left + rect.width / 2;
  const half = Math.min(108, (window.innerWidth - 24) / 2);
  const x = Math.max(half + 8, Math.min(window.innerWidth - half - 8, center));
  const below = rect.top < 85;
  panel.style.left = x + 'px';
  panel.style.top = (below ? rect.bottom + 8 : rect.top - 8) + 'px';
  panel.style.setProperty('--shop-tip-arrow-shift', (center - x) + 'px');
  panel.classList.toggle('shop-tip-below', below);
  panel.hidden = false;
}

function inBuyZone(zone, x, y) {
  if (!zone) return false;
  const r = zone.getBoundingClientRect();
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}

function cleanupOfferDrag(pointerId, x, y, cancelled = false) {
  if (!offerDrag || offerDrag.pointerId !== pointerId) return;
  const drag = offerDrag;
  offerDrag = null;
  const zone = game.querySelector('.shop-buy-zone');
  const dropped = !cancelled && drag.started && (inBuyZone(zone, x, y) || inBuyZone(game.querySelector('.joker-collection'), x, y));
  if (!drag.touchId && drag.card.hasPointerCapture?.(pointerId)) {
    try { drag.card.releasePointerCapture(pointerId); } catch { /* capture already released */ }
  }
  if (drag.holdTimer !== null && drag.holdTimer !== undefined) window.clearTimeout(drag.holdTimer);
  drag.card.classList.remove('shop-offer-drag-source');
  drag.ghost?.remove();
  zone?.classList.remove('is-drop-target');
  if (!drag.started) return;
  suppressDragClick = true;
  window.setTimeout(() => { suppressDragClick = false; }, 250);
  if (!dropped) return;
  const next = buy(state, drag.id);
  if (next === state) {
    announcement.textContent = 'Achat impossible : crédits insuffisants ou emplacements occupés.';
    return;
  }
  const name = jokers[drag.id].name;
  state = next;
  selectedOfferId = null;
  selected.clear();
  persist();
  render('h3[tabindex="-1"]');
  announcement.textContent = name + ' acheté et équipé.';
}

// Pointer events cover mouse/pen. Native touch handlers handle iOS Safari
// independently: Safari can cancel a pointer gesture while still sending touchmove.
function beginOfferDrag(card, pointerId, x, y, touchId = null) {
  if (state?.phase !== 'shop' || offerDrag || jokerDrag || cardDrag || consumableDrag || !card) return;
  const id = Number(card.dataset.offerInfo);
  if (!Number.isInteger(id) || !state.offers.includes(id)) return;
  selectShopOffer(id);
  game.querySelector('.shop-inspect')?.setAttribute('hidden', '');
  offerDrag = { pointerId, x, y, id, card, touchId, started: false, ghost: null,
    ready: touchId === null, scrolling: false, shelf: card.closest('.shop-card-shelf'),
    initialScrollLeft: card.closest('.shop-card-shelf')?.scrollLeft ?? 0, holdTimer: null };
  if (touchId !== null) {
    offerDrag.holdTimer = window.setTimeout(() => {
      if (offerDrag?.pointerId === pointerId && !offerDrag.scrolling) offerDrag.ready = true;
    }, 190);
  }
  if (touchId === null) {
    try { card.setPointerCapture(pointerId); } catch { /* Capture unsupported. */ }
  }
}

function moveOfferDrag(pointerId, x, y) {
  const drag = offerDrag;
  if (!drag || drag.pointerId !== pointerId || !drag.ready || drag.scrolling) return;
  if (!drag.started && Math.hypot(x - drag.x, y - drag.y) > 8) {
    drag.started = true;
    const ghost = document.createElement('div');
    ghost.className = 'shop-buy-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    const art = drag.card.querySelector('.joker-made-card, .joker-illustration');
    if (art) ghost.append(art.cloneNode(true));
    document.body.append(ghost);
    drag.ghost = ghost;
    drag.card.classList.add('shop-offer-drag-source');
  }
  if (!drag.started) return;
  drag.ghost.style.left = x + 'px';
  drag.ghost.style.top = y + 'px';
  const zone = game.querySelector('.shop-buy-zone');
  zone?.classList.toggle('is-drop-target', inBuyZone(zone, x, y) && shopOfferCanBuy(drag.id));
}
game.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch' || (event.pointerType === 'mouse' && event.button !== 0)) return;
  const card = event.target.closest('.shop-offers .joker-offer-preview');
  beginOfferDrag(card, event.pointerId, event.clientX, event.clientY);
});
document.addEventListener('pointermove', event => {
  if (!offerDrag || offerDrag.touchId || offerDrag.pointerId !== event.pointerId) return;
  if (event.cancelable && Math.hypot(event.clientX - offerDrag.x, event.clientY - offerDrag.y) > 8) event.preventDefault();
  moveOfferDrag(event.pointerId, event.clientX, event.clientY);
}, { passive: false });
// Suppress Safari's copy/select popup on long press; use touch events for a real card gesture.
game.addEventListener('contextmenu', event => {
  if (event.target.closest('.shop-offers .joker-offer-preview')) event.preventDefault();
});
game.addEventListener('dragstart', event => {
  if (event.target.closest('.shop-offers .joker-offer-preview')) event.preventDefault();
});
game.addEventListener('touchstart', event => {
  if (event.touches.length !== 1) return;
  const card = event.target.closest('.shop-offers .joker-offer-preview');
  if (!card) return;
  if (event.cancelable) event.preventDefault();
  const t = event.changedTouches[0];
  beginOfferDrag(card, 'touch:' + t.identifier, t.clientX, t.clientY, 'touch:' + t.identifier);
}, { passive: false });
document.addEventListener('touchmove', event => {
  if (!offerDrag?.touchId) return;
  const t = Array.from(event.changedTouches).find(t => 'touch:' + t.identifier === offerDrag.pointerId);
  if (!t) return;
  if (event.cancelable) event.preventDefault();
  const drag = offerDrag;
  if (!drag.ready && !drag.started) {
    const dx = t.clientX - drag.x, dy = t.clientY - drag.y;
    if (Math.abs(dx) > 11 || Math.abs(dy) > 11) {
      drag.scrolling = true;
      if (drag.holdTimer !== null) window.clearTimeout(drag.holdTimer);
    }
    if (drag.scrolling && drag.shelf && Math.abs(dx) > Math.abs(dy)) {
      drag.shelf.scrollLeft = drag.initialScrollLeft - dx;
    }
    return;
  }
  moveOfferDrag(drag.pointerId, t.clientX, t.clientY);
}, { passive: false });
document.addEventListener('touchend', event => {
  if (!offerDrag?.touchId) return;
  const t = Array.from(event.changedTouches).find(t => 'touch:' + t.identifier === offerDrag.pointerId);
  if (!t) return;
  const { pointerId, id, started, scrolling } = offerDrag;
  cleanupOfferDrag(pointerId, t.clientX, t.clientY);
  if (!started && !scrolling) {
    selectShopOffer(id);
    inspectShopOffer(id);
    // Prevent a duplicate synthetic click opening other UI on iPhone.
    suppressDragClick = true;
    window.setTimeout(() => { suppressDragClick = false; }, 300);
  }
}, { passive: false });
document.addEventListener('touchcancel', event => {
  if (!offerDrag?.touchId) return;
  const t = Array.from(event.changedTouches).find(t => 'touch:' + t.identifier === offerDrag.pointerId);
  if (!t) return;
  cleanupOfferDrag(offerDrag.pointerId, t.clientX, t.clientY, true);
}, { passive: false });
// The fixed tooltip must not stay behind if the shop shelf scrolls under it.
game.addEventListener('scroll', event => {
  if (event.target.closest?.('.shop-card-shelf')) game.querySelector('.shop-inspect')?.setAttribute('hidden', '');
}, true);

game.addEventListener('click', event => {
  if (!suppressDragClick) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  suppressDragClick = false;
}, true);

game.addEventListener('pointerdown', event => {
  if (!state || jokerDrag || cardDrag ||
      (event.target.closest('button') && !event.target.closest('.joker-card-face')) ||
      (event.pointerType === 'mouse' && event.button !== 0)) return;
  const card = event.target.closest('.reorderable-joker');
  if (!card) return;
  const slot = Number(card.dataset.jokerSlot);
  if (!Number.isInteger(slot) || slot < 0 || slot >= state.owned.length) return;
  const id = state.owned[slot];
  jokerDrag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY,
    slot, id, price: Math.max(1, Math.floor(jokers[id].price / 2)),
    card, started: false, zone: null, ghost: null };
  try { card.setPointerCapture(event.pointerId); } catch { /* Pointer capture unavailable. */ }
});


function animateHandScore(result) {
  const panel = game.querySelector('.bl-calculation');
  if (!panel || !result.timeline?.length) return;
  const name = panel.querySelector('.bl-hand-name');
  const chips = panel.querySelector('.bl-chips');
  const mult = panel.querySelector('.bl-mult');
  const frames = result.timeline;
  const show = frame => {
    panel.dataset.scoreStage = frame.type;
    panel.dispatchEvent(new CustomEvent('contrepli:score-stage', { bubbles:true, detail:frame }));
    chips.textContent = scoreFormat.format(frame.chips);
    chips.setAttribute('aria-label', chips.textContent + ' jetons');
    mult.textContent = scoreFormat.format(frame.mult);
    mult.setAttribute('aria-label', 'multiplicateur ' + mult.textContent);
    name.textContent = frame.type === 'total' ? result.name + ' · ' + scoreFormat.format(frame.total)
      : frame.name ?? (frame.id === undefined ? result.name : jokers[frame.id]?.name ?? result.name);
  };
  if (reduceMotion() || frames.length === 1) {
    show(frames.at(-1));
    return;
  }
  let index = 0;
  const skip = document.createElement('button');
  skip.type = 'button';
  skip.textContent = 'Accélérer';
  skip.className = 'score-accelerate';
  panel.append(skip);
  let timer;
  const finish = () => {
    clearTimeout(timer);
    show(frames.at(-1));
    skip.remove();
  };
  skip.addEventListener('click', finish, { once:true });
  const tick = () => {
    if (!panel.isConnected) return;
    if (reduceMotion() || index === frames.length - 1) { finish(); return; }
    show(frames[index++]);
    timer = setTimeout(tick, Math.min(130, 3200 / frames.length) / animationSpeed);
  };
  tick();
}

function resolveHandAction(action, ids) {
  const next = useCards(state, ids, action);
  if (next === state) return;
  saleNotice = null;
  state = next;
  selected.clear();
  persist();
  render(state.phase === 'play' ? '#blind-name' : 'h3[tabindex="-1"]', action === 'play');
  if (action === 'play') {
    if (state.phase !== 'shop') gameFeedback('play');
    animateHandScore(state.last);
    announcement.textContent = state.last.name + ', +' + state.last.total + ' points.';
  } else announcement.textContent = 'Cartes remplacées.';
}

function handDropTarget(drag, x, y) {
  const selector = drag.selection.length ? '.hand-action:enabled' : '.cards [data-card]';
  return document.elementFromPoint(x, y)?.closest(selector);
}

/* Playing cards also follow the finger; a drag changes their order, a tap selects. */
function cleanupCardDrag(pointerId, x, y, cancelled = false) {
  if (!cardDrag || cardDrag.pointerId !== pointerId) return;
  const drag = cardDrag;
  cardDrag = null;
  const target = !cancelled && drag.started
    ? handDropTarget(drag, x, y) : null;
  game.querySelector('.hand-drop-target')?.classList.remove('hand-drop-target');
  if (drag.card.hasPointerCapture?.(pointerId)) drag.card.releasePointerCapture(pointerId);
  drag.card.classList.remove('hand-drag-source');
  drag.ghost?.remove();
  if (!drag.started) return;
  suppressDragClick = true;
  window.setTimeout(() => { suppressDragClick = false; }, 120);
  if (!target) return;
  if (drag.selection.length) {
    resolveHandAction(target.dataset.action, drag.selection);
    return;
  }
  const next = moveHandCard(state, drag.id, target.dataset.card);
  if (next === state) return;
  state = next;
  persist();
  render('[data-card="' + drag.id + '"]');
  announcement.textContent = 'Ordre des cartes modifié.';
}

game.addEventListener('pointerdown', event => {
  if (state?.phase !== 'play' || jokerDrag || cardDrag ||
      (event.pointerType === 'mouse' && event.button !== 0)) return;
  const card = event.target.closest('.cards [data-card]');
  if (!card) return;
  cardDrag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY,
    card, id: card.dataset.card, selection: selected.has(card.dataset.card) ? [...selected] : [],
    started: false, ghost: null };
  try { card.setPointerCapture(event.pointerId); } catch { /* Not all browsers support capture. */ }
});

/* Consumables behave like real cards: drag changes order, tap opens details.
   Neither gesture consumes an item until the explicit Use button is pressed. */
function cleanupConsumableDrag(pointerId, x, y, cancelled = false) {
  if (!consumableDrag || consumableDrag.pointerId !== pointerId) return;
  const drag = consumableDrag;
  consumableDrag = null;
  const target = !cancelled && drag.started
    ? document.elementFromPoint(x, y)?.closest('.consumable-slots [data-consumable-slot]') : null;
  const destination = target ? Number(target.dataset.consumableSlot) : null;
  const zone = !cancelled && drag.zones?.find(item => dragOverSellZone(item, x, y));
  drag.zones?.forEach(item => item.remove());
  game.querySelector('.consumable-drop-target')?.classList.remove('consumable-drop-target');
  if (drag.card.hasPointerCapture?.(pointerId)) drag.card.releasePointerCapture(pointerId);
  drag.card.classList.remove('consumable-drag-source');
  drag.ghost?.remove();
  if (!drag.started) return;
  suppressDragClick = true;
  window.setTimeout(() => { suppressDragClick = false; }, 120);
  if (zone) {
    if (drag.run !== state) return;
    const next = zone.dataset.dropAction === 'sell' ? sellConsumable(state, drag.slot) : useConsumable(state, drag.slot);
    if (next === state) return;
    saleNotice = zone.dataset.dropAction === 'sell' ? '+' + (next.credits - state.credits) + ' crédits' : null;
    state = next;
    selected.clear();
    persist();
    render();
    announcement.textContent = saleNotice ? 'Consommable vendu : ' + saleNotice : 'Consommable utilisé.';
    return;
  }
  if (destination === null || !Number.isInteger(destination)) return;
  const next = reorderConsumable(state, drag.slot, destination);
  if (next === state) return;
  state = next;
  persist();
  render('[data-consumable-slot="' + destination + '"]');
  announcement.textContent = 'Ordre des consommables modifié.';
}

game.addEventListener('pointerdown', event => {
  if (!state || jokerDrag || cardDrag || consumableDrag ||
      (event.pointerType === 'mouse' && event.button !== 0)) return;
  const card = event.target.closest('.consumable-slots [data-consumable-slot]');
  if (!card) return;
  const slot = Number(card.dataset.consumableSlot);
  if (!Number.isInteger(slot) || !state.consumables?.[slot]) return;
  consumableDrag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY,
    slot, card, run:state, started: false, ghost: null };
  try { card.setPointerCapture(event.pointerId); } catch { /* Not supported. */ }
});

/* On iOS keep the viewport fixed; only panels with their own scrollbar pan. */
document.addEventListener('touchmove', event => {
  if (!event.cancelable) return;
  const scrollArea = event.target.closest?.('.shop-card-shelf, .shop-pack-bay, .shop .offers, .prune-cards, .loadout, .blind, .finish, dialog.rules');
  if (offerDrag || jokerDrag || cardDrag || consumableDrag || !scrollArea) event.preventDefault();
}, { passive: false });

document.addEventListener('pointermove', event => {
  const drag = jokerDrag;
  if (!drag || event.pointerId !== drag.pointerId) return;
  const { clientX: x, clientY: y } = event;
  if (!drag.started && Math.hypot(x - drag.x, y - drag.y) > 9) {
    drag.started = true;
    const zone = document.createElement('div');
    zone.className = 'sell-drop-zone';
    zone.setAttribute('aria-hidden', 'true');
    zone.innerHTML = '<strong>VENDRE</strong><small>+' + drag.price + ' crédits · déposer ici</small>';
    document.body.append(zone);
    drag.zone = zone;
    const ghost = drag.card.querySelector('.joker-card-face').cloneNode(true);
    const rect = drag.card.getBoundingClientRect();
    ghost.removeAttribute('data-joker-info');
    ghost.classList.add('joker-card-ghost');
    ghost.style.width = rect.width + 'px';
    ghost.style.height = rect.height + 'px';
    document.body.append(ghost);
    drag.card.classList.add('drag-source');
    drag.ghost = ghost;
  }
  if (!drag.started) return;
  event.preventDefault();
  drag.ghost.style.left = x + 'px';
  drag.ghost.style.top = y + 'px';
  drag.zone?.classList.toggle('is-over', dragOverSellZone(drag.zone, x, y));
  game.querySelector('.joker-reorder-target')?.classList.remove('joker-reorder-target');
  if (!drag.zone || !dragOverSellZone(drag.zone, x, y)) {
    const over = document.elementFromPoint(x, y)?.closest('.reorderable-joker');
    if (over && over !== drag.card) over.classList.add('joker-reorder-target');
  }
}, { passive: false });

document.addEventListener('pointermove', event => {
  const drag = cardDrag;
  if (!drag || event.pointerId !== drag.pointerId) return;
  const { clientX: x, clientY: y } = event;
  if (!drag.started && Math.hypot(x - drag.x, y - drag.y) > 8) {
    drag.started = true;
    const rect = drag.card.getBoundingClientRect();
    const sources = drag.selection.length
      ? [...game.querySelectorAll('.cards [data-card]')].filter(card => drag.selection.includes(card.dataset.card))
      : [drag.card];
    const ghost = document.createElement('div');
    ghost.className = 'hand-selection-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.setProperty('--ghost-width', rect.width + 'px');
    ghost.style.setProperty('--ghost-height', rect.height + 'px');
    for (const source of sources) {
      const copy = source.cloneNode(true);
      copy.removeAttribute('data-card');
      copy.removeAttribute('aria-pressed');
      copy.disabled = true;
      ghost.append(copy);
    }
    document.body.append(ghost);
    drag.card.classList.add('hand-drag-source');
    drag.ghost = ghost;
  }
  if (!drag.started) return;
  event.preventDefault();
  drag.ghost.style.left = x + 'px';
  drag.ghost.style.top = y + 'px';
  game.querySelector('.hand-drop-target')?.classList.remove('hand-drop-target');
  const over = handDropTarget(drag, x, y);
  if (over && over !== drag.card) over.classList.add('hand-drop-target');
}, { passive: false });

document.addEventListener('pointermove', event => {
  const drag = consumableDrag;
  if (!drag || event.pointerId !== drag.pointerId) return;
  const { clientX: x, clientY: y } = event;
  if (!drag.started && Math.hypot(x - drag.x, y - drag.y) > 8) {
    drag.started = true;
    const rect = drag.card.getBoundingClientRect();
    const ghost = drag.card.cloneNode(true);
    ghost.classList.add('consumable-drag-ghost');
    ghost.removeAttribute('data-consumable-slot');
    ghost.removeAttribute('aria-haspopup');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.width = rect.width + 'px';
    ghost.style.height = rect.height + 'px';
    ghost.disabled = true;
    document.body.append(ghost);
    drag.card.classList.add('consumable-drag-source');
    const allowed = !drag.card.classList.contains('consumable-card-inactive');
    drag.zones = (allowed ? ['sell','use'] : ['sell']).map(action => {
      const zone = document.createElement('div');
      zone.className = 'sell-drop-zone consumable-action-drop';
      zone.dataset.dropAction = action;
      zone.textContent = action === 'sell' ? 'Vendre' : 'Utiliser';
      zone.setAttribute('aria-hidden','true');
      document.body.append(zone);
      return zone;
    });
    drag.ghost = ghost;
  }
  if (!drag.started) return;
  event.preventDefault();
  drag.ghost.style.left = x + 'px';
  drag.ghost.style.top = y + 'px';
  game.querySelector('.consumable-drop-target')?.classList.remove('consumable-drop-target');
  drag.zones.forEach(zone => zone.classList.toggle('is-over',dragOverSellZone(zone,x,y)));
  const over = document.elementFromPoint(x, y)?.closest('.consumable-slots [data-consumable-slot]');
  if (over && over !== drag.card) over.classList.add('consumable-drop-target');
}, { passive: false });

document.addEventListener('pointerup', event => {
  if (offerDrag && !offerDrag.touchId) cleanupOfferDrag(event.pointerId, event.clientX, event.clientY);
  cleanupJokerDrag(event.pointerId, event.clientX, event.clientY);
  cleanupCardDrag(event.pointerId, event.clientX, event.clientY);
  cleanupConsumableDrag(event.pointerId, event.clientX, event.clientY);
});
document.addEventListener('pointercancel', event => {
  if (offerDrag && !offerDrag.touchId) cleanupOfferDrag(event.pointerId, event.clientX, event.clientY, true);
  cleanupJokerDrag(event.pointerId, event.clientX, event.clientY, true);
  cleanupCardDrag(event.pointerId, event.clientX, event.clientY, true);
  cleanupConsumableDrag(event.pointerId, event.clientX, event.clientY, true);
});

const packOpenControls = '.shop button:is([data-pack], [data-joker-pack], [data-planet-pack], [data-astral-pack], [data-action="open-eclipse"])';
const packChoiceControls = 'button:is([data-joker-pack-choice], [data-planet-pack-choice], [data-astral-effect], [data-augure], [data-eclipse])';
const casinoTargets = 'button:is([data-casino-lane], [data-action="casino-skip"], [data-action="casino-bonus-pack"]):enabled';
const commandLabels = {
  reroll:'Relancer', advance:'Continuer', endless:'Continuer', restart:'Rejouer',
  'skip-planet-pack':'Passer', 'skip-joker-pack':'Passer', 'skip-astral-pack':'Passer',
  'skip-pack':'Passer', 'skip-eclipse':'Passer', 'confirm-prune':'Retirer',
  'back-prune':'Retour', 'back-augure-target':'Retour', 'back-astral-target':'Retour',
  'sort-value':'Trier', 'sort-suit':'Trier',
};
const commandSelector = Object.keys(commandLabels).map(action => 'button[data-action="' + action + '"]').join(',');
const dialogCommands = '[data-confirm-shop-detail], #joker-dialog-sell, #consumable-dialog-sell, #consumable-dialog-use, #seed-form button[type="submit"], #enter';
const additionalDragControls = commandSelector + ', ' + dialogCommands +
  ', button:is([data-augure-target], [data-astral-target], [data-prune])';
const shopPurchaseSources = '.shop [data-shop-detail]';
const packDragControls = [packOpenControls, packChoiceControls, additionalDragControls, '.casino-choice-token'].join(', ');
const dragSources = packDragControls + ', ' + shopPurchaseSources;
document.addEventListener('click', event => {
  if (event.detail === 0 || !event.target.closest(packDragControls + ', ' + casinoTargets + ', [data-action="buy-selected"]')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}, true);
let packDrag = null;

document.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || packDrag) return;
  const source = event.target.closest(dragSources);
  if (!source || source.disabled) return;
  packDrag = { source, run:state, pointerId:event.pointerId,
    casino:source.matches('.casino-choice-token'),
    scrollable:source.matches([packOpenControls, packChoiceControls, shopPurchaseSources].join(', ')),
    x:event.clientX, y:event.clientY, zone:null };
  try { source.setPointerCapture(event.pointerId); } catch { packDrag = null; }
});

document.addEventListener('pointermove', event => {
  const drag = packDrag;
  if (!drag || drag.pointerId !== event.pointerId || state !== drag.run) return;
  if (!drag.ghost) {
    // Vertical movement starts the gesture while horizontal swipes scroll the shelf.
    const dy = Math.abs(event.clientY - drag.y);
    const dx = Math.abs(event.clientX - drag.x);
    if (Math.hypot(dx,dy) < 9 || (drag.scrollable && dy < dx)) return;
    const zone = document.createElement('div');
    zone.className = 'sell-drop-zone pack-drop-zone';
    const label = drag.source.matches(shopPurchaseSources) ? 'Acheter' : drag.source.hasAttribute('data-prune') ? 'Sélectionner' : commandLabels[drag.source.dataset.action] ??
      (drag.source.matches(packOpenControls) ? 'Ouvrir' : drag.source.textContent.trim() || 'Choisir');
    zone.textContent = drag.source.matches(packChoiceControls) ? 'Choisir' : label;
    zone.setAttribute('aria-hidden', 'true');
    const layer = drag.source.closest('dialog') ?? document.body;
    if (!drag.casino) {
      layer.append(zone);
      drag.zone = zone;
    }

    drag.ghost = drag.source.cloneNode(true);
    drag.ghost.classList.add('pack-drag-ghost');
    drag.ghost.disabled = true;
    drag.ghost.setAttribute('aria-hidden', 'true');
    layer.append(drag.ghost);
  }
  const { clientX:x, clientY:y } = event;
  drag.ghost.style.left = x + 'px';
  drag.ghost.style.top = y + 'px';
  if (drag.casino) {
    game.querySelector('.casino-drop-target')?.classList.remove('casino-drop-target');
    document.elementFromPoint(x,y)?.closest(casinoTargets)?.classList.add('casino-drop-target');
  } else drag.zone.classList.toggle('is-over', dragOverSellZone(drag.zone, x, y));
});

function finishPackDrag(event) {
  const drag = packDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  packDrag = null;
  const { clientX:x, clientY:y } = event;
  const valid = event.type === 'pointerup' && drag.ghost && drag.run === state && drag.source.isConnected;
  const target = valid && (drag.casino ? document.elementFromPoint(x,y)?.closest(casinoTargets)
    : dragOverSellZone(drag.zone,x,y) ? drag.source : null);
  game.querySelector('.casino-drop-target')?.classList.remove('casino-drop-target');
  drag.zone?.remove();
  drag.ghost?.remove();
  if (target?.matches(shopPurchaseSources)) {
    openShopDetail(target.dataset.shopDetail);
    const confirm = shopDetailDialog.querySelector('[data-confirm-shop-detail]');
    if (shopDetailDialog.open && !confirm.disabled) confirm.click();
  } else if (target) target.click();
  if (drag.ghost && drag.source.matches(shopPurchaseSources)) {
    suppressDragClick = true;
    setTimeout(() => { suppressDragClick = false; }, 120);
  }
}

document.addEventListener('pointerup', finishPackDrag);
document.addEventListener('pointercancel', finishPackDrag);
document.addEventListener('lostpointercapture', finishPackDrag);

game.addEventListener('click', event => {
  const target = event.target.closest('button');
  if (!target) return;
  const { card, action } = target.dataset;
  if (action === 'play' || action === 'discard') {
    if (event.detail === 0) resolveHandAction(action, [...selected]);
    return;
  }
  if(target.dataset.shopDetail!==undefined){openShopDetail(target.dataset.shopDetail);return;}
  if (target.dataset.consumableSlot !== undefined) {
    const slot = Number(target.dataset.consumableSlot);
    const item = consumables.find(value => value.id === state.consumables?.[slot]);
    if (!item) return;
    const allowed = ((item.id === 'bourse' || ['planet','tarot','spectral'].includes(item.category)) && ['play','shop'].includes(state.phase)) || state.phase === 'play';
    consumableDialog.dataset.slot = String(slot);
    consumableDialog.dataset.consumableId = item.id;
    consumableDialog.querySelector('#consumable-dialog-title').textContent = item.name;
    consumableDialog.querySelector('#consumable-dialog-text').textContent = item.text;
    consumableDialog.querySelector('#consumable-dialog-art').innerHTML = consumablePortrait(item.id);
    consumableDialogUse.disabled = !allowed;
    consumableDialogUse.textContent = allowed ? 'Utiliser cette carte' : 'Disponible pendant une blinde';
    consumableDialogSell.textContent = 'Vendre · +' + Math.max(1, Math.floor(item.price / 2)) + ' cr.';
    consumableDialog.showModal();
    return;
  }
  if (target.dataset.offerInfo !== undefined) {
    const id = Number(target.dataset.offerInfo);
    const joker = jokers[id];
    if (!joker || !['shop', 'joker-pack'].includes(state.phase)) return;
    if (state.phase === 'shop') {
      selectShopOffer(id);
      inspectShopOffer(id); // Non-modal: the card remains draggable and ACHETER stays reachable.
      return;
    }
    document.querySelector('#joker-dialog-art').innerHTML = jokerPortrait(id, joker.mark);
    document.querySelector('#joker-dialog-title').textContent = joker.name;
    document.querySelector('#joker-dialog-text').textContent = joker.text;
    document.querySelector('#joker-dialog-editions').textContent = '';
    jokerDialogSell.hidden = true;
    jokerDialogSell.removeAttribute('data-sell-slot');
    jokerDialog.showModal();
    return;
  }
  if (target.dataset.jokerInfo !== undefined) {
    const slot = Number(target.dataset.jokerInfo);
    if (!Number.isInteger(slot) || slot < 0 || slot >= state.owned.length) return;
    const id = state.owned[slot];
    const joker = jokers[id];
    document.querySelector('#joker-dialog-art').innerHTML = bossHiddenJokers(state)?'✦':jokerPortrait(id, joker.mark);
    document.querySelector('#joker-dialog-title').textContent = bossHiddenJokers(state)?'Joker retourné':joker.name;
    document.querySelector('#joker-dialog-text').textContent = bossHiddenJokers(state)?'Identité cachée par le boss.':joker.text;
    const editions = [
      state.negativeSlots?.includes(slot) ? 'Négatif : aucune place utilisée' : '',
      state.polychromeSlots?.includes(slot) ? 'Polychrome : ×1,5 au multiplicateur final' : '',
    ].filter(Boolean);
    document.querySelector('#joker-dialog-editions').textContent = editions.join(' · ');
    jokerDialogSell.dataset.sellSlot = String(slot);
    jokerDialogSell.textContent = 'Vendre · +' + Math.max(1, Math.floor(joker.price / 2)) + ' crédits';
    jokerDialogSell.hidden = false;
    jokerDialog.showModal();
    return;
  }
  if (target.dataset.prune) {
    const id = target.dataset.prune;
    if (selected.has(id)) selected.delete(id);
    else if (selected.size < removableCount(state)) selected.add(id);
    const list = target.closest('.prune-cards');
    const scroll = list.scrollTop;
    render('[data-prune="' + id + '"]');
    game.querySelector('.prune-cards').scrollTop = scroll;
    return;
  }
  if (card) {
    if (selected.has(card)&&card!==bossForcedCard(state)) selected.delete(card);
    else if (selected.size < 5) selected.add(card);
    render('[data-card="' + card + '"]');
    return;
  }

  if (action === 'score-detail') {
    const { name, steps, chips, mult, total } = state.last;
    scoreDialog.querySelector('#score-detail-name').textContent = name;
    const lines = steps.map(step => {
      if (step.type === 'base') return step.chips + ' jetons de la main + ' + step.cardChips +
        ' des cartes · multiplicateur de base ' + step.mult;
      const bonus = step.factor ? '×' + scoreFormat.format(step.factor) :
        [step.chips ? '+' + step.chips + ' jetons' : '', step.mult ? '+' + step.mult + ' au multiplicateur' : ''].filter(Boolean).join(' · ');
      return (step.name ?? jokers[step.id].name) + ' · ' + bonus;
    });
    scoreDialog.querySelector('ol').replaceChildren(...lines.map(line => {
      const item = document.createElement('li');
      item.textContent = line;
      return item;
    }));
    scoreDialog.querySelector('#score-detail-total').textContent = chips + ' × ' + scoreFormat.format(mult) +
      (Number.isInteger(mult) ? ' = ' : ' ≈ ') + total + ' points';
    scoreDialog.showModal();
    return;
  }

  if (action === 'deck-view') {
    if(state.hand.some(c=>bossHiddenCard(state,c)))return;
    const fullDeck = deckFor(state);
    const inHand = new Set((state.hand ?? []).map(card => card.id));
    const inDraw = new Set((state.pile ?? []).map(card => card.id));
    const augmented = state.enhancements ?? {};
    const deckDialog = document.querySelector('#deck-dialog');
    const deckList = deckDialog.querySelector('#deck-card-list');
    const cardsBySuit = [...fullDeck].sort((a, b) =>
      ['♠', '♥', '♣', '♦'].indexOf(a.suit) - ['♠', '♥', '♣', '♦'].indexOf(b.suit)
      || b.rank - a.rank);
    deckDialog.querySelector('#deck-summary').textContent =
      fullDeck.length + ' cartes · ' + inHand.size + ' en main · '
      + inDraw.size + ' dans la pioche · '
      + Math.max(0, fullDeck.length - inHand.size - inDraw.size) + ' déjà jouées ou défaussées';
    deckList.replaceChildren(...cardsBySuit.map(card => {
      const button = document.createElement('li');
      button.className = 'deck-mini-card' + ('♥♦'.includes(card.suit) ? ' red' : '');
      const augure = card.augure ?? augmented[card.id];
      const status = inHand.has(card.id) ? 'En main' :
        inDraw.has(card.id) ? 'En pioche' : 'Jouée / défaussée';
      const face = faces[card.rank] || String(card.rank);
      const rank = document.createElement('strong');
      rank.textContent = face + card.suit;
      button.append(rank);
      // The deck inspector uses the same playing-card artwork as the hand,
      // not bare labels. Status remains visible and readable below the art.
      const art = document.createElement('span');
      art.className = 'deck-mini-art';
      art.setAttribute('aria-hidden', 'true');
      art.innerHTML = cardArt(card);
      button.append(art);
      if (augure && augures[augure]) {
        const effect = document.createElement('span');
        effect.className = 'deck-mini-augure';
        effect.textContent = augures[augure].mark + ' ' + augures[augure].name;
        button.append(effect);
      }
      const note = document.createElement('small');
      note.textContent = status;
      button.append(note);
      button.title = (court[card.rank] || (card.rank === 14 ? 'As' : face))
        + ' de ' + names[card.suit] + ' · ' + status;
      return button;
    }));
    deckDialog.showModal();
    return;
  }

  if (action === 'rules') {
    document.querySelector('#current-seed').textContent = state.seed;
    rules.showModal();
    return;
  }

  if (action === 'sort-value' || action === 'sort-suit') {
    if (state.phase !== 'play'||state.hand.some(c=>bossHiddenCard(state,c))) return;
    const suits = ['♠', '♥', '♣', '♦'];
    const ordered = [...state.hand].sort((a, b) => action === 'sort-value'
      ? b.rank - a.rank || suits.indexOf(a.suit) - suits.indexOf(b.suit)
      : suits.indexOf(a.suit) - suits.indexOf(b.suit) || b.rank - a.rank);
    state = { ...state, handOrder: ordered.map(card => card.id) };
    persist();
    render();
    return;
  }

  if (action === 'shop-jump-packs') {
    if (state.phase !== 'shop') return;
    const shelf = game.querySelector('.shop-pack-bay');
    if (shelf) {
      shelf.scrollTo({ left: 0, behavior: 'smooth' });
      shelf.focus({ preventScroll: true });
    }
    return;
  }

  if (action === 'bonus-detail') {
    const dialog = document.querySelector('#bonus-dialog');
    const list = dialog?.querySelector('#bonus-list');
    if (!dialog || !list) return;
    const entries = (state.casinoTags ?? []).map(tag =>
      tag.label + (tag.remaining == null ? '' :
        ' · ' + tag.remaining + (tag.remaining === 1 ? ' blinde restante' : ' blindes restantes')));
    for (let i = 0; i < (state.freeCasinoPacks ?? 0); i++)
      entries.push('Pack Tarot gratuit · à ouvrir sur la carte des blindes');
    list.replaceChildren(...entries.map(label => {
      const li = document.createElement('li');
      li.textContent = label;
      return li;
    }));
    dialog.showModal();
    return;
  }
  if (action === 'game-info') {
    const history = state.handHistory ?? [];
    const dialog = document.querySelector('#game-info-dialog');
    dialog.querySelector('#game-info-summary').textContent =
      history.length + ' mains jouées · ' + (state.round >= 0 ? 'Mise ' + (Math.floor(state.round / 3) + 1) : 'Début de partie');
    dialog.querySelector('#game-info-list').replaceChildren(...history.slice().reverse().map((entry, i) => {
      const item = document.createElement('li');
      item.textContent = 'Main ' + (history.length - i) + ' · ' + entry.name +
        ' · ' + scoreFormat.format(entry.chips) + ' × ' +
        scoreFormat.format(entry.mult) + ' = ' + scoreFormat.format(entry.total);
      return item;
    }));
    dialog.showModal();
    return;
  }

  let next = state;
  if (target.dataset.sell !== undefined) next = sellJoker(state, Number(target.dataset.sell));
  else if (target.dataset.buyConsumable !== undefined) next = buyConsumable(state, target.dataset.buyConsumable);
  else if (target.dataset.buyVoucher !== undefined) next = buyVoucher(state, target.dataset.buyVoucher);
  else if (target.dataset.augureTarget !== undefined) next = applyAugure(state, target.dataset.augureTarget);
  else if (action === 'back-augure-target') next = cancelAugureTarget(state);
  else if (action === 'buy-selected' && selectedOfferId !== null) next = buy(state, selectedOfferId);
  else if (target.dataset.pack !== undefined) next = openPack(state, Number(target.dataset.pack));
  else if (target.dataset.jokerPack !== undefined) next = openJokerPack(state, Number(target.dataset.jokerPack));
  else if (target.dataset.planetPack !== undefined) next = openPlanetPack(state, Number(target.dataset.planetPack));
  else if (target.dataset.planetPackChoice !== undefined) next = choosePlanetPack(state, target.dataset.planetPackChoice);
  else if (action === 'skip-planet-pack') next = choosePlanetPack(state, null);
  else if (target.dataset.astralPack !== undefined) next = openAstralPack(state, Number(target.dataset.astralPack));
  else if (target.dataset.astralEffect !== undefined) next = chooseAstralEffect(state, target.dataset.astralEffect);
  else if (action === 'skip-astral-pack') next = chooseAstralEffect(state, null);
  else if (target.dataset.astralTarget !== undefined) next = applyAstralEffect(state, Number(target.dataset.astralTarget));
  else if (action === 'back-astral-target') next = cancelAstralTarget(state);
  else if (target.dataset.jokerPackChoice !== undefined) next = chooseJokerPack(state, Number(target.dataset.jokerPackChoice));
  else if (action === 'skip-joker-pack') next = chooseJokerPack(state, null);
  else if (target.dataset.augure !== undefined) next = chooseAugure(state, target.dataset.augure);
  else if (action === 'skip-pack') next = chooseAugure(state, null);
  else if (action === 'back-prune') next = pruneDeck(state, null);
  else if (action === 'confirm-prune') next = pruneDeck(state, [...selected]);
  else if (action === 'open-eclipse') next = openEclipse(state);
  else if (action === 'skip-eclipse') next = chooseEclipse(state, null);
  else if (target.dataset.eclipse !== undefined) next = chooseEclipse(state, target.dataset.eclipse);
  else if (target.dataset.casinoLane !== undefined) next = chooseCasinoRoom(state, Number(target.dataset.casinoLane));
  else if (action === 'casino-skip') next = skipCasinoRow(state);
  else if (action === 'casino-bonus-pack') next = openCasinoBonusPack(state);
  else if (action === 'reroll') next = rerollShop(state);
  else if (action === 'advance') next = state.legacy ? advance(state) : openCasino(state);
  else if (action === 'endless') next = continueRun(state);
  else if (action === 'restart') {
    selected.clear();
    lobby.hidden = false;
    table.hidden = true;
    seedInput.value = '';
    openCharacterPicker();
    return;
  }
  if (next === state) return;
  const earned = next.credits - state.credits;
  saleNotice = target.dataset.sell !== undefined ? '+' + earned + ' crédits' : null;
  state = next;
  if (action === 'buy-selected') selectedOfferId = null;
  selected.clear();
  persist();
  render(state.phase === 'play' ? '#blind-name' : 'h3[tabindex="-1"]', action === 'play');
  if (action === 'buy-selected' || target.dataset.jokerPackChoice !== undefined) announcement.textContent = 'Joker équipé.';
  else if (target.dataset.sell !== undefined) announcement.textContent = 'Joker vendu : ' + saleNotice + '.';
  else if (target.dataset.buyConsumable !== undefined) announcement.textContent = 'Consommable rangé dans l’inventaire.';
  else if (target.dataset.augureTarget !== undefined) announcement.textContent = 'Carte améliorée.';
  else if (action === 'casino-skip') announcement.textContent = 'Colonne passée : trois bonus récupérés.';
  else if (target.dataset.casinoLane !== undefined) announcement.textContent = 'Blinde choisie.';
});

consumableDialogUse.addEventListener('click', () => {
  const slot = Number(consumableDialog.dataset.slot);
  if (!state || !Number.isInteger(slot) ||
      state.consumables?.[slot] !== consumableDialog.dataset.consumableId) {
    consumableDialog.close();
    return;
  }
  const item = consumables.find(value => value.id === state.consumables[slot]);
  const next = useConsumable(state, slot);
  if (next === state) return;
  state = next;
  selected.clear();
  persist();
  consumableDialog.close();
  render('h3[tabindex="-1"]');
  announcement.textContent = (item?.name ?? 'Consommable') + ' utilisé.';
});

consumableDialogSell.addEventListener('click', () => {
  const slot = Number(consumableDialog.dataset.slot);
  if (!state || !Number.isInteger(slot) ||
      state.consumables?.[slot] !== consumableDialog.dataset.consumableId) {
    consumableDialog.close();
    return;
  }
  const previous = state;
  const next = sellConsumable(previous, slot);
  if (next === previous) return;
  const earned = next.credits - previous.credits;
  const name = consumables.find(item => item.id === previous.consumables[slot])?.name ?? 'Consommable';
  state = next;
  saleNotice = '+' + earned + ' crédits';
  persist();
  consumableDialog.close();
  render(state.phase === 'play' ? '#blind-name' : 'h3[tabindex="-1"]');
  announcement.textContent = name + ' vendu pour ' + earned + ' crédits.';
});

jokerDialogSell.addEventListener('click', () => {
  const slot = Number(jokerDialogSell.dataset.sellSlot);
  const previous = state;
  const next = sellJoker(state, slot);
  if (next === previous) return;
  const earned = next.credits - previous.credits;
  state = next;
  saleNotice = '+' + earned + ' crédits';
  selected.clear();
  persist();
  jokerDialog.close();
  render(state.phase === 'play' ? '#blind-name' : 'h3[tabindex="-1"]');
  announcement.textContent = 'Joker vendu pour ' + earned + ' crédits.';
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
