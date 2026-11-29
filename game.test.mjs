import test from 'node:test';
import assert from 'node:assert/strict';
import { difficulties, difficultyFor, decks,deckRule,jokerSlotLimit,handSizeFor,shopOfferLimit,tarots,spectrals,consumableSlotsUsed,bossHiddenCard,bossForcedCard,bossDisabledJoker,bossHiddenJokers,bossCatalogue, bossDebuffsCard, advance, applyAstralEffect, applyAugure, astralEffects, astralPacks, buyVoucher, blindPayout, cancelAstralTarget, chooseAstralEffect, offeredAstralPack, openAstralPack, voucherOffer, vouchers, casinoBoard, casinoOffers, chooseCasinoRoom, skipCasinoRow, openCasino, openCasinoBonusPack, startInCasino, characterFor, characters, consumableSlotsFor, shopPrice, blindFor, blinds, buy, buyConsumable, cancelAugureTarget, chooseAugure, chooseEclipse, consumableOffer, planetOffer, planets, planetPacks, offeredPlanetPack, openPlanetPack, choosePlanetPack, handLevelFor, consumables, continueRun, deckFor, eclipseOffer, deck, evaluate, jokers, jokerSlotsUsed, offeredPack, offeredJokerPack, openEclipse, openPack, openJokerPack, chooseJokerPack, jokerPacks, packs, previewHand, pruneDeck, restoreRun, rerollPrice, rerollShop, reorderConsumable, reorderJoker, sellJoker, sellConsumable, start, useCards, useConsumable } from './game.mjs';

const cards = (...ids) => ids.map(id => deck.find(c => c.id === id));

test('les neuf combinaisons, dont la quinte avec as bas', () => {
  const cases = [
    ['Carte haute', '♠14', '♦7'],
    ['Paire', '♠10', '♦10', '♣14'],
    ['Double paire', '♠10', '♦10', '♣14', '♥14'],
    ['Brelan', '♠10', '♦10', '♣10'],
    ['Quinte', '♠14', '♦2', '♣3', '♦4', '♥5'],
    ['Couleur', '♠2', '♠4', '♠6', '♠8', '♠10'],
    ['Full', '♠10', '♦10', '♣10', '♠14', '♥14'],
    ['Carré', '♠10', '♦10', '♣10', '♥10', '♠14'],
    ['Quinte flush', '♠10', '♠11', '♠12', '♠13', '♠14'],
  ];
  for (const [name, ...ids] of cases) assert.equal(evaluate(cards(...ids)).name, name);
});

test('jetons, cartes marquantes et ordre des bonus', () => {
  assert.deepEqual(evaluate(cards('♥10', '♦10', '♥14'), [4, 5]),
    { name: 'Paire', chips: 75, mult: 4, total: 300 });
  assert.deepEqual(evaluate(cards('♥10', '♥11', '♥12', '♥13', '♥14'), [1, 3]),
    { name: 'Quinte flush', chips: 144, mult: 22, total: 3168 });
});

test('défausse, pioche et perte après la dernière main', () => {
  let state = start('test');
  const id = state.hand[0].id;
  assert.equal(useCards(state, [id, id], 'discard'), state);
  state = useCards(state, [id], 'discard');
  assert.equal(state.hand.length, 8);
  assert.equal(state.pile.length, 43);
  assert.equal(state.discards, 2);
  assert.ok(state.hand.every(c => c.id !== id));
  assert.equal(new Set([...state.hand, ...state.pile].map(c => c.id)).size, 51);
  for (let i = 0; i < 4; i++) state = useCards(state, [state.hand[0].id], 'play');
  assert.equal(state.phase, 'lose');
  assert.equal(state.plays, 0);
});

test('huit mises, contraintes des boss, boutique et victoire', () => {
  let state = start('test');
  for (const [round] of blinds.entries()) {
    const hand = cards('♥10', '♥11', '♥12', '♥13', '♥14');
    state = useCards({ ...state, hand, score: blindFor(state).target - 1 }, hand.map(c => c.id), 'play');
    assert.equal(state.round, round);
    assert.equal(state.rewardBreakdown.direct, Math.min(6,[3,4,5][round%3]+(blinds[round].plays??4)-1));
    assert.equal(state.reward,state.rewardBreakdown.direct+state.rewardBreakdown.interest+state.rewardBreakdown.gold+state.rewardBreakdown.bossBonus);
    if (round === blinds.length - 1) break;
    assert.equal(state.phase, 'shop');
    const id = state.offers[0];
    assert.equal(buy({ ...state, credits: 0 }, id).credits, 0);
    const next = buy(state, id);
    if (state.owned.length < 5 && state.credits >= shopPrice(state,jokers[id].price)) {
      assert.equal(next.owned.length, state.owned.length + 1);
      assert.ok(next.credits < state.credits);
      assert.equal(buy(next, id), next);
    } else assert.equal(next, state);
    state = advance(next);
    assert.deepEqual(state.owned, next.owned);
    assert.equal(state.plays, blindFor(state).plays ?? 4);
    assert.equal(state.discards, blindFor(state).discards ?? 3);
    assert.equal(state.hand.length, blindFor(state).size ?? 8);
    assert.equal(state.score, 0);
  }
  assert.equal(state.phase, 'win');
  assert.equal(advance(state), state);
  const endlessShop = continueRun(state);
  assert.equal(endlessShop.phase, 'shop');
  const endless = advance(endlessShop);
  assert.equal(blindFor(endless).ante, 9);
  assert.equal(endless.seed, state.seed);
  assert.deepEqual(advance(restoreRun(JSON.parse(JSON.stringify(endlessShop)))), endless);
});

test('la même seed reproduit la pioche et la boutique après sauvegarde', () => {
  const original = start('Même seed');
  assert.deepEqual(start('Même seed'), original);
  assert.notDeepEqual(start('Autre seed').hand, original.hand);
  const ids = original.hand.slice(0, 3).map(card => card.id);
  const discarded = useCards(original, ids, 'discard');
  const restored = restoreRun(JSON.parse(JSON.stringify(discarded)));
  assert.deepEqual(restored, discarded);

  const hand = cards('♥10', '♥11', '♥12', '♥13', '♥14');
  const win = state => useCards({ ...state, hand }, hand.map(card => card.id), 'play');
  const shop = win(discarded);
  assert.equal(shop.phase, 'shop');
  assert.deepEqual(win(restored), shop);
  assert.deepEqual(advance(restoreRun(JSON.parse(JSON.stringify(shop)))), advance(shop));
});

test('une sauvegarde du prototype conserve la progression à six blindes', () => {
  const { seed, catalogSize, ...old } = start('ancienne');
  const saved = { ...old, round: 5 };
  const restored = restoreRun(saved);
  assert.equal(blindFor(restored).name, 'L’Œil du vent');
  assert.deepEqual(restored.hand, saved.hand);
  const hand = cards('♥10', '♥11', '♥12', '♥13', '♥14');
  assert.equal(useCards({ ...restored, hand }, hand.map(c => c.id), 'play').phase, 'win');
});

test('un boss du mode infini reste battable avec le paquet distribué', () => {
  for (const seed of ['TALUS', 'VENT', 'PHARE']) {
    let state = advance({ ...start(seed), endless: true, phase: 'shop', round: 301 });
    const target = blindFor(state).target;
    assert.ok(target > 0 && target < 10000);
    assert.equal(blindFor(restoreRun(JSON.parse(JSON.stringify(state)))).target, target);
    while (state.phase === 'play') {
      let best = { cards: [], total: 0 };
      for (let mask = 1; mask < 2 ** state.hand.length; mask++) {
        const cards = state.hand.filter((_, index) => (mask >> index) & 1);
        if (cards.length > 5) continue;
        const { total } = evaluate(cards, state.owned);
        if (total > best.total) best = { cards, total };
      }
      state = useCards(state, best.cards.map(card => card.id), 'play');
    }
    assert.equal(state.phase, 'shop');
    assert.ok(state.score >= target);
  }
});

test('le joker π applique le facteur final puis arrondit le score', () => {
  const orbit = jokers.findIndex(joker => joker.theme === 'orbit');
  const hand = cards('♥10', '♦10');
  const preview = evaluate(hand, [1, orbit]);
  assert.equal(preview.chips, 35);
  assert.equal(preview.mult, 5 * Math.PI);
  assert.equal(preview.total, Math.floor(175 * Math.PI));
});

test('les nouveaux jokers utilisent les cartes gardées et le numéro de main dans le score réel', () => {
  const owned = ['Veilleuse', 'Lest', 'Feu de départ'].map(name => jokers.findIndex(j => j.name === name));
  const hand = cards('♥10', '♦10', '♠7', '♣3', '♥13', '♣12');
  const played = hand.slice(0, 4);
  const state = { ...start('joker-context'), hand, owned };
  const preview = previewHand(state, played);
  assert.equal(preview.chips, 70);
  assert.equal(preview.mult, 10.5);
  const { steps, timeline: _timeline, ...scored } = useCards(state, played.map(c => c.id), 'play').last;
  assert.deepEqual(scored, preview);
  assert.deepEqual(steps, [
    { type: 'base', chips: 15, mult: 2, cardChips: 20 },
    { type: 'add', id: owned[0], slot: 0, chips: 0, mult: 4 },
    { type: 'add', id: owned[1], slot: 1, chips: 35, mult: 0 },
    { type: 'factor', id: owned[2], slot: 2, factor: 1.75 },
  ]);
  assert.equal(previewHand({ ...state, plays: 3, firstHandPlayed: true }, played).mult, 6);
  assert.equal(restoreRun({ ...state, catalogSize: undefined }).catalogSize, jokers.length);
});

test('les figures et les as valent onze jetons', () => {
  for (let rank = 2; rank <= 14; rank++) {
    const result = evaluate(cards('♠' + rank));
    assert.equal(result.chips - 8, Math.min(rank, 11));
  }
});

test('une pochette tirée par la seed survit à un rechargement et transforme une carte', () => {
  const shop = { ...start('augures'), phase: 'shop', credits: 8 };
  const id = offeredPack(shop);
  const opened = openPack(shop, id);
  assert.equal(opened.credits, 8 - packs[id].price);
  assert.equal(opened.choices.length, packs[id].count);
  assert.deepEqual(opened, openPack(shop, id));
  assert.equal(openPack(shop, 1 - id), shop);
  const offered = Array.from({ length: 32 }, (_, i) => offeredPack({ ...shop, seed: String(i) }));
  assert.ok(offered.every(id => Number.isInteger(id) && id >= 0 && id < packs.length));
  assert.ok(offered.includes(0));
  assert.equal(advance(opened), opened);
  const saved = restoreRun(JSON.parse(JSON.stringify(opened)));
  const choice = saved.choices.find(card => card.augure !== 'prune');
  const picking = chooseAugure(saved, choice.id);
  assert.equal(picking.phase, 'augure-target');
  assert.equal(cancelAugureTarget(picking).phase, 'pack');
  const target = deckFor(saved).find(card => card.id !== choice.id);
  const resolved = applyAugure(picking, target.id);
  assert.equal(resolved.enhancements[target.id], choice.augure);
  assert.equal(resolved.enhancements[choice.id], undefined);
  assert.equal(openPack(resolved, id), resolved);
  const next = advance(resolved);
  assert.equal([...next.hand, ...next.pile].find(card => card.id === target.id).augure, choice.augure);
  assert.equal(chooseAugure(saved, null).credits, opened.credits);
});

test('Prisme agit seulement sur les cartes marquantes et Armure sur les cartes gardées', () => {
  const [a, b, c, d, e] = cards('♥10', '♦10', '♣14', '♠4', '♣5');
  const played = [{ ...a, augure: 'prism' }, b, { ...c, augure: 'prism' }];
  const { mult, chips, steps } = evaluate(played, [1], {
    hand: [...played, { ...d, augure: 'steel' }, { ...e, augure: 'steel' }], trace: true,
  });
  assert.equal(mult, (2 + 10) * 2.25 + 3);
  assert.equal(chips, 35);
  assert.deepEqual(steps.slice(1, 4).map(step => step.name), ['Prisme', 'Armure', 'Armure']);
});

test('Réserve ajoute des jetons, Caméléon complète une couleur et active les jokers d’enseigne', () => {
  const hand = cards('♥2', '♥5', '♥7', '♥9', '♣11');
  hand[0] = { ...hand[0], augure: 'bonus' };
  hand[4] = { ...hand[4], augure: 'wild' };
  const result = evaluate(hand, [5], { trace: true });
  assert.equal(result.name, 'Couleur');
  assert.equal(result.chips, 104);
  assert.equal(result.mult, 15);
  assert.equal(result.steps[1].name, 'Réserve');
});

test('Ducat rapporte uniquement quand la carte est gardée sur la main gagnante', () => {
  const [a, b, c] = cards('♥10', '♦10', '♣11');
  const state = { ...start('ducat'), target: 40, hand: [
    a, { ...b, augure: 'gold' }, { ...c, augure: 'gold' },
  ] };
  const won = useCards(state, [a.id, b.id], 'play');
  assert.equal(won.phase, 'shop');
  assert.equal(won.goldReward, 3);
  assert.equal(won.credits - state.credits, 9);
});

test('Fil coupé retire de une à cinq cartes, qui ne reviennent pas à la distribution', () => {
  const state = { ...start('fil-coupe'), phase: 'pack', choices: [{ id: 'prune', augure: 'prune' }] };
  const picking = chooseAugure(state, 'prune');
  assert.equal(pruneDeck(picking, null).phase, 'pack');
  assert.equal(pruneDeck(picking, []), picking);
  const ids = deck.slice(0, 6).map(card => card.id);
  assert.equal(pruneDeck(picking, ids), picking);
  const removed = ids.slice(0, 5);
  const result = pruneDeck(picking, removed);
  assert.deepEqual(result.removed, removed);
  const next = advance(result);
  assert.ok([...next.hand, ...next.pile].every(card => !removed.includes(card.id)));
  assert.deepEqual(next, advance(restoreRun(JSON.parse(JSON.stringify(result)))));
  assert.equal(pruneDeck(picking, removed.slice(0, 1)).removed.length, 1);
});

test('les Éclipses conservent les jokers et la main, et la copie utilise une place normale', () => {
  const base = { ...start('eclipse'), phase: 'shop', credits: 10, owned: [0, 1], negativeSlots: [0] };
  const seed = Array.from({ length: 32 }, (_, i) => String(i)).find(seed => eclipseOffer({ ...base, seed }));
  const shop = { ...base, seed };
  const pack = openEclipse(shop);
  assert.equal(pack.credits, 5);
  assert.deepEqual(pack, openEclipse(shop));
  const negative = chooseEclipse(pack, 'negative');
  assert.deepEqual(negative.owned, base.owned);
  assert.equal(jokerSlotsUsed(negative), 0);
  assert.equal(advance(negative).hand.length, 8);
  const copy = chooseEclipse({ ...pack, eclipse: { ...pack.eclipse, copy: 0 } }, 'copy');
  assert.deepEqual(copy.owned, [0, 1, 0]);
  assert.deepEqual(copy.negativeSlots, [0]);
  assert.equal(jokerSlotsUsed(copy), 2);
  assert.equal(openEclipse(copy), copy);
});

test('une seed fixe la blinde dès la distribution et le paquet réduit peut avoir une cible réalisable', () => {
  const opening = start('fixe');
  assert.equal(start('fixe').target, opening.target);
  const removed = deck.slice(0, 44).map(card => card.id);
  let state = advance({ ...opening, phase: 'shop', round: 300, endless: true, removed });
  const target = state.target;
  assert.ok(target > 0);
  while (state.phase === 'play') {
    let best = { cards: [], total: 0 };
    for (let mask = 1; mask < 2 ** state.hand.length; mask++) {
      const cards = state.hand.filter((_, index) => (mask >> index) & 1);
      if (cards.length > 5) continue;
      const { total } = previewHand(state, cards);
      if (total > best.total) best = { cards, total };
    }
    state = useCards(state, best.cards.map(card => card.id), 'play');
    assert.equal(state.target, target);
  }
  assert.equal(state.phase, 'shop');
});

test('les trois types de blinde partent du même barème de mise', () => {
  assert.deepEqual(blinds.slice(0, 3).map(blind => blind.target), [300, 450, 600]);
  assert.ok(start('limite').target <= 300);
});

test('vente en boutique, slots négatifs, copie et sauvegardes', () => {
  const shop = { ...start('vente'), phase: 'shop', owned: [0,1,2],
    negativeSlots: [1], credits: 0, offers: [3] };
  const sold = sellJoker(shop,0);
  assert.deepEqual(sold.owned,[1,2]);
  assert.deepEqual(sold.negativeSlots,[0]);
  assert.equal(sold.credits,2);
  assert.equal(jokerSlotsUsed(sold),1);
  const restored = restoreRun(JSON.parse(JSON.stringify(sold)));
  assert.deepEqual(restored.owned, sold.owned);
  assert.deepEqual(restored.negativeSlots, sold.negativeSlots);
  assert.equal(restored.credits, sold.credits);
  assert.equal(restored.offers.length, 5, 'les anciennes boutiques migrent vers cinq offres');
  const bought = buy({...sold,credits:10},3);
  assert.deepEqual(bought.owned,[1,2,3]);
  assert.equal(jokerSlotsUsed(bought),2);
  const negativeSold = sellJoker(shop,1);
  assert.deepEqual(negativeSold.negativeSlots,[]);
  assert.equal(jokerSlotsUsed(negativeSold),2);
  assert.equal(sellJoker(shop,-1),shop);
  assert.equal(sellJoker(shop,3),shop);
  assert.equal(sellJoker(shop,1.5),shop);
  assert.deepEqual(sellJoker({...shop,owned:[0,0],negativeSlots:[0]},0).negativeSlots,[]);
});

test('consommables : deux emplacements, achat, activation et sauvegarde', () => {
  let shop = { ...start('DEUX-SLOTS'), phase: 'shop', credits: 40 };
  const first = consumableOffer(shop);
  shop = buyConsumable(shop, first.id);
  assert.deepEqual(shop.consumables, [first.id]);
  assert.equal(shop.credits, 40 - first.price);
  assert.equal(buyConsumable(shop, first.id), shop);
  shop = { ...shop, consumableBought: false, seed: 'AUTRE' };
  const second = consumableOffer(shop);
  shop = buyConsumable(shop, second.id);
  assert.equal(shop.consumables.length, 2);
  const full = { ...shop, consumableBought: false };
  assert.equal(buyConsumable(full, second.id), full);
  const round = advance(restoreRun(JSON.parse(JSON.stringify(shop))));
  assert.deepEqual(round.consumables, shop.consumables);
  const slot = round.consumables.indexOf('bourse') >= 0 ? round.consumables.indexOf('bourse') : 0;
  const used = useConsumable(round, slot);
  assert.equal(used.consumables.length, 1);
  const kind = round.consumables[slot];
  if (kind === 'bourse') assert.equal(used.credits, round.credits + Math.min(50, round.credits));
  if (kind === 'relance') assert.equal(used.discards, round.discards + 1);
  if (kind === 'souffle') assert.equal(used.plays, round.plays + 1);
  assert.equal(useConsumable(round, 2), round);
  const finished = { ...round, phase: 'lose' };
  assert.equal(useConsumable(finished, slot), finished);
});


test('Bourse : double les crédits avec un gain plafonné à 50, sans modifier le reste', () => {
  for (const [credits, expected] of [[0, 0], [1, 2], [30, 60], [50, 100], [80, 130]]) {
    const original = { ...start('BOURSE-DOUBLE-' + credits), phase: 'play',
      credits, plays: 2, discards: 1, consumables: ['bourse', 'souffle'] };
    const used = useConsumable(original, 0);
    assert.equal(used.credits, expected, 'starting credits ' + credits);
    assert.deepEqual(used.consumables, ['souffle']);
    assert.equal(used.plays, original.plays);
    assert.equal(used.discards, original.discards);
    assert.equal(original.credits, credits);
    assert.deepEqual(original.consumables, ['bourse', 'souffle']);
  }
  const inShop = { ...start('BOURSE-BOUTIQUE'), phase: 'shop',
    credits: 75, consumables: ['bourse'] };
  assert.equal(useConsumable(inShop, 0).credits, 125);
  assert.deepEqual(useConsumable(inShop, 0).consumables, []);
  assert.equal(consumables.find(c => c.id === 'bourse').text,
    'Double tes crédits (gain maximal : 50 crédits).');
});

test('consommables : vendre la carte sélectionnée sans activer son effet', () => {
  const original = { ...start('REVENTE-CONSOMMABLES'), phase: 'play',
    credits: 11, plays: 3, discards: 2,
    consumables: ['bourse', 'souffle', 'bourse', 'relance'] };
  const after = sellConsumable(original, 2);
  assert.deepEqual(after.consumables, ['bourse', 'souffle', 'relance']);
  assert.deepEqual(original.consumables, ['bourse', 'souffle', 'bourse', 'relance']);
  assert.equal(after.credits, 13); // Bourse costs 4, resale 2.
  assert.equal(after.plays, 3);
  assert.equal(after.discards, 2);
  assert.equal(after.phase, 'play');
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(after))).consumables,
    after.consumables);
  const legacy = sellConsumable({ ...original, phase: 'shop' }, 3);
  assert.deepEqual(legacy.consumables, ['bourse', 'souffle', 'bourse']);
  assert.equal(legacy.credits, 13); // Historic Défausse bonus also resells.
  const strong = sellConsumable({ ...original, phase: 'casino' }, 1);
  assert.equal(strong.credits, 13); // Souffle costs 5, resale 2.
  assert.deepEqual(strong.consumables, ['bourse', 'bourse', 'relance']);
  assert.equal(sellConsumable(original, -1), original);
  assert.equal(sellConsumable(original, 4), original);
  assert.equal(sellConsumable(original, 0.5), original);
  assert.equal(sellConsumable({ ...original, consumables: ['unrecognized'] }, 0).credits, original.credits);
});

test('consommables : glisser change l’ordre, sans consommer ni perdre la sauvegarde', () => {
  const run = { ...start('GLISSER-CARTES'), phase: 'play',
    consumables: ['bourse', 'souffle', 'relance'] };
  const moved = reorderConsumable(run, 0, 2);
  assert.deepEqual(moved.consumables, ['souffle', 'relance', 'bourse']);
  assert.deepEqual(run.consumables, ['bourse', 'souffle', 'relance']);
  assert.equal(moved.credits, run.credits);
  assert.equal(moved.plays, run.plays);
  assert.equal(moved.discards, run.discards);
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(moved))).consumables,
    moved.consumables);
  assert.equal(reorderConsumable(run, 1, 1), run);
  assert.equal(reorderConsumable(run, -1, 1), run);
  assert.equal(reorderConsumable(run, 0, 3), run);
  assert.equal(reorderConsumable(run, 0.5, 1), run);
  const used = useConsumable(moved, 2);
  assert.deepEqual(used.consumables, ['souffle', 'relance']);
  assert.equal(used.credits, run.credits + Math.min(50, run.credits));
  const duplicates = { ...run, consumables: ['bourse', 'souffle', 'bourse'] };
  assert.deepEqual(reorderConsumable(duplicates, 0, 2).consumables,
    ['souffle', 'bourse', 'bourse']);
});

test('Augure : le joueur choisit la carte cible indépendamment de la pochette', () => {
  const base = { ...start('CIBLE-CHOISIE'), phase: 'shop', credits: 10 };
  const opened = openPack(base, offeredPack(base));
  const choice = opened.choices.find(card => card.augure !== 'prune');
  const pending = chooseAugure(opened, choice.id);
  assert.equal(pending.phase, 'augure-target');
  assert.equal(applyAugure(pending, 'inconnue'), pending);
  const chosen = deckFor(base).find(card => card.id !== choice.id);
  const result = applyAugure(pending, chosen.id);
  assert.equal(result.enhancements[chosen.id], choice.augure);
  assert.equal(result.enhancements[choice.id], undefined);
  assert.equal(result.phase, 'shop');
});

test('les onze personnages sont proposés avec une option classique compatible', () => {
  assert.equal(characters.length, 12);
  assert.equal(new Set(characters.map(c => c.id)).size, 12);
  assert.equal(characterFor(start('legacy')).id, 'classique');
  assert.equal(characterFor({}).id, 'classique');
  assert.equal(start('riche', 'riche').credits, 13);
  assert.equal(start('ordinaire').credits, 3);
  assert.deepEqual(start('FIXE', 'chanceux'), start('FIXE', 'chanceux'));
  const chanceux = start('FIXE', 'chanceux');
  assert.equal(Object.keys(chanceux.enhancements).length, 1);
  assert.ok(deck.some(c => c.id === Object.keys(chanceux.enhancements)[0]));
  assert.equal(start('X', 'stratege').discards, 5);
  assert.equal(consumableSlotsFor(start('X', 'magicien')), 4);
  assert.equal(consumableSlotsFor(start('X')), 2);
  assert.equal(start('X', 'copieur-supreme').owned.length, 1);
  assert.equal(jokers[start('X', 'copieur-supreme').owned[0]].key, 'plan');
  assert.ok(jokers[start('X', 'joueur').owned[0]].legendary);
  assert.deepEqual(start('FIXE', 'joueur'), start('FIXE', 'joueur'));
  assert.equal(jokers[start('X', 'as-copieur').owned[0]].key, 'adn');
});

test('Le Négatif achète des jokers sans limite et préserve la place libre', () => {
  let s = start('NEGATIF', 'negatif');
  for (const i of [0, 1, 2, 3]) {
    s = buy({ ...s, phase: 'shop', credits: 100, offers: [i] }, i);
  }
  assert.equal(s.owned.length, 4);
  assert.deepEqual(s.negativeSlots, [0, 1, 2, 3]);
  assert.equal(jokerSlotsUsed(s), 0);
  const sold = sellJoker(s, 1);
  assert.deepEqual(sold.negativeSlots, [0, 1, 2]);
});
test('Le Marchand bénéficie du même prix affiché et payé', () => {
  const s = start('MARCHAND', 'marchand');
  assert.equal(shopPrice(s, 5), 4);
  assert.equal(shopPrice(s, 4), 3);
  let shop = { ...s, phase: 'shop', credits: 20, offers: [0] };
  const purchased = buy(shop, 0);
  assert.equal(shop.credits - purchased.credits, shopPrice(shop, jokers[0].price));
  const c = consumableOffer(shop);
  assert.equal(shop.credits - buyConsumable(shop, c.id).credits, shopPrice(shop, c.price));
  const pack = offeredPack(shop);
  assert.equal(shop.credits - openPack(shop, pack).credits, shopPrice(shop, packs[pack].price));
});
test('Le Multiplieur commence avec un polychrome qui multiplie le total', () => {
  const s = start('POLY', 'multiplieur');
  assert.equal(s.owned.length, 1);
  assert.deepEqual(s.polychromeSlots, [0]);
  const cards = deck.filter(c => ['♠2', '♥2'].includes(c.id));
  const base = evaluate(cards, s.owned).total;
  const value = previewHand({ ...s, hand: cards }, cards);
  assert.equal(value.total, Math.floor(base * 1.5));
  const sold = sellJoker({ ...s, phase: 'shop', credits: 0 }, 0);
  assert.deepEqual(sold.polychromeSlots, []);
});
test('Plan copie le joker de droite et ADN ajoute une copie en main et au paquet', () => {
  const plan = jokers.findIndex(j => j.key === 'plan');
  const normal = evaluate(deck.slice(0, 1), [1]);
  const copied = evaluate(deck.slice(0, 1), [plan, 1]);
  assert.equal(copied.mult, normal.mult + 3);
  assert.equal(evaluate(deck.slice(0, 1), [plan]).mult, 1);
  const chain = evaluate(deck.slice(0, 1), [plan, plan, 1]);
  assert.equal(chain.mult, normal.mult + 6);
  let s = start('ADN', 'as-copieur');
  const first = s.hand[0];
  const after = useCards(s, [first.id], 'play');
  assert.equal(after.bonusCards.length, 1);
  assert.equal(after.bonusCards[0].rank, first.rank);
  assert.notEqual(after.bonusCards[0].id, first.id);
  assert.equal(after.hand.length, s.hand.length, 'la copie remplace la pioche normale');
  assert.equal(after.pile.length, s.pile.length, 'ADN ne consomme pas la prochaine carte');
  assert.ok(after.hand.some(card => card.id === after.bonusCards[0].id),
    'la copie permanente rejoint la main immédiatement');
  assert.equal(useCards(after, [after.hand[0].id], 'play').bonusCards.length, 1,
    'ADN ne se redéclenche pas à la deuxième main');
  const afterNext = advance({ ...after, phase: 'shop' });
  assert.ok(deckFor(afterNext).some(c => c.id === after.bonusCards[0].id));
  const notSingle = useCards(s, s.hand.slice(0, 2).map(c => c.id), 'play');
  assert.equal(notSingle.bonusCards, undefined);
});
test('ADN respecte la taille de main et se cumule avec les jokers copieurs', () => {
  const original = start('ADN-MAINS', 'as-copieur');
  const dna = jokers.findIndex(j => j.key === 'adn');
  const plan = jokers.findIndex(j => j.key === 'plan');
  const blueprint = jokers.findIndex(j => j.key === 'blueprint');
  const brainstorm = jokers.findIndex(j => j.key === 'brainstorm');
  const firstId = original.hand[0].id;

  // ADN alone does not replace extra cards once the normal hand is refilled.
  const lone = useCards(original, [firstId], 'play');
  assert.equal(lone.hand.length, 8);
  assert.equal(lone.bonusCards.length, 1);

  for (const owned of [[dna, dna], [plan, dna], [blueprint, dna],
                       [dna, brainstorm], [plan, blueprint, dna]]) {
    const state = { ...original, owned };
    const next = useCards(state, [firstId], 'play');
    const expected = owned.length === 3 ? 3 : 2;
    assert.equal(next.bonusCards.length, expected, 'une carte par activation ADN');
    assert.equal(next.hand.length, 7 + expected, 'les copies peuvent dépasser 8');
    assert.equal(next.pile.length, state.pile.length, 'pas de pioche si main pleine');
    assert.equal(new Set(next.bonusCards.map(card => card.id)).size, expected);
    assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(next))), next);
    assert.equal(deckFor(next).length, deckFor(state).length + expected);
  }

  // With a partial hand, draw only the missing cards up to the limit.
  const shortState = { ...original, hand: original.hand.slice(0, 4) };
  const refilled = useCards(shortState, [firstId], 'play');
  assert.equal(refilled.hand.length, 8);
  assert.equal(refilled.pile.length, original.pile.length - 4);

  // The copied card keeps its actual enhancement, not only rank and suit.
  const enhanced = { ...original, hand: [{ ...original.hand[0], augure: 'steel' }, ...original.hand.slice(1)] };
  const copied = useCards(enhanced, [firstId], 'play');
  assert.equal(copied.bonusCards[0].augure, 'steel');

  const multiCardPlay = useCards({ ...original, owned: [plan, dna] },
    original.hand.slice(0, 2).map(card => card.id), 'play');
  assert.equal(multiCardPlay.bonusCards, undefined);
});

test('Le Tricheur garde tous les bonus de première main et les sauvegardes existantes', () => {
  const first = jokers.findIndex(j => j.name === 'Feu de départ');
  const a = deck[0];
  const tricheur = { ...start('TRICHE', 'tricheur'), owned: [first], plays: 2, firstHandPlayed: true };
  const normal = { ...start('NORMAL'), owned: [first], plays: 2, firstHandPlayed: true };
  assert.equal(previewHand(tricheur, [a]).total, Math.floor(previewHand(normal, [a]).total * 1.75));
  const legacy = restoreRun({ ...start('old'), character: undefined });
  assert.equal(characterFor(legacy).id, 'classique');
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(tricheur))), tricheur);
});
test('Le Magicien conserve quatre consommables sans les imposer aux autres', () => {
  let s = { ...start('MAG', 'magicien'), phase: 'shop', credits: 50 };
  for (let i = 0; i < 4; i++) {
    s = { ...s, consumableBought: false, round: i };
    const offer = consumableOffer(s);
    s = buyConsumable(s, offer.id);
    assert.equal(s.consumables.length, i + 1);
  }
  s = { ...s, consumableBought: false };
  assert.equal(buyConsumable(s, consumableOffer(s).id), s);
  const next = advance(s);
  assert.equal(next.consumables.length, 4);
});

test('trois blindes se chevauchent : chaque choix est jouable indépendamment', () => {
  const start = startInCasino('CASINO-THREE');
  const offers = casinoOffers(start);
  assert.equal(offers.length, 3);
  assert.deepEqual(offers.map(x => x.blind.kind), ['Petite blinde','Petite blinde','Petite blinde']);
  assert.deepEqual(casinoBoard(start).map(x=>x.column),[0,0,0,1,1,1,2,2,2]);
  for (const lane of [0, 1, 2]) {
    const chosen = chooseCasinoRoom(start, lane);
    assert.equal(chosen.phase, 'play');
    assert.equal(chosen.round, 0);
    assert.equal(chosen.selectedBlind.kind, offers[lane].blind.kind);
  }
  assert.equal(chooseCasinoRoom(start, 3), start);
});
test('Skip : tous les trois bonus sans choisir et sans objet consommable', () => {
  const state = startInCasino('SKIP-ALL');
  const rewards = casinoOffers(state).map(option => option.reward);
  const skipped = skipCasinoRow(state);
  assert.equal(skipped.round, 0);
  assert.equal(skipped.phase, 'casino');
  assert.equal(skipped.casinoSkipSummary.length, 3);
  assert.deepEqual(skipped.casinoSkipSummary, rewards.map(reward => reward.info));
  assert.equal(skipped.credits, state.credits +
    rewards.filter(reward => reward.reward === 'coins').reduce((sum, r) => sum + r.amount, 0));
  assert.equal(skipped.freeCasinoPacks,
    rewards.filter(reward => reward.reward === 'pack').length);
  assert.equal(skipped.casinoTags.length,
    rewards.filter(reward => !['coins', 'pack'].includes(reward.reward)).length);
  assert.deepEqual(skipped.consumables, []);
  assert.deepEqual(skipCasinoRow(state), skipped);
  const next = chooseCasinoRoom(skipped, 1);
  assert.equal(next.plays, (casinoOffers(skipped)[1].blind.plays ?? 4) +
    rewards.filter(reward => reward.reward === 'hands').reduce((sum, r) => sum + r.amount, 0));
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(skipped))), skipped);
});
test('le mode infini existant accède aux trois blindes sans perte de partie', () => {
  const existing = { ...start('OLD-ENDLESS'), phase: 'shop', round: 31, endless: true,
    credits: 123, owned: [0], consumables: ['bourse'] };
  const selection = openCasino(existing);
  assert.equal(selection.phase, 'casino');
  assert.equal(selection.round, 31);
  assert.equal(selection.credits, 123);
  assert.deepEqual(selection.consumables, ['bourse']);
  const picked = chooseCasinoRoom(selection, 2);
  assert.equal(picked.round, 32);
  assert.equal(picked.selectedBlind.kind, 'Boss');
  assert.equal(skipCasinoRow(selection),selection);
});
test('les récompenses de Skip sont utilisables mais pas revendables comme consommables', () => {
  // A free pack is a rare seeded Skip bonus, not a guaranteed first-room reward.
  let state;
  for (let index = 0; index < 150 && !state; index++) {
    const candidate = startInCasino('FREE-PACK-' + index);
    if (casinoOffers(candidate).some(option => option.reward.reward === 'pack'))
      state = skipCasinoRow(candidate);
  }
  assert.ok(state, 'une seed avec un pack gratuit existe');
  const opened = openCasinoBonusPack(state);
  assert.equal(opened.phase, 'pack');
  assert.equal(opened.returnToCasino, true);
  assert.equal(opened.freeCasinoPacks, 0);
  const next = chooseAugure(opened, null);
  assert.equal(next.phase, 'casino');
  assert.equal(next.consumables.length, 0);
  assert.equal(openCasinoBonusPack(next), next);
});

test('déplacer un joker change les copies sans perdre les éditions', () => {
  const plan = jokers.findIndex(j => j.key === 'plan');
  const base = { ...start('ORDRE-JOKERS'), phase: 'shop',
    owned: [plan, 1, 0], negativeSlots: [0, 2], polychromeSlots: [1] };
  const next = reorderJoker(base, 0, 2);
  assert.deepEqual(next.owned, [1, 0, plan]);
  assert.deepEqual(next.negativeSlots, [2, 1]);
  assert.deepEqual(next.polychromeSlots, [0]);
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(next))), next);
  assert.equal(reorderJoker(base, 0, 3), base);
  assert.equal(reorderJoker(base, 1, 1), base);
  assert.equal(reorderJoker({ ...base, phase: 'pack' }, 0, 1).owned[0], 1);
  assert.equal(reorderJoker({ ...base, phase: 'eclipse' }, 0, 1).owned[0], 1);
  assert.ok(evaluate([deck[0]], base.owned).mult > evaluate([deck[0]], next.owned).mult);
});
test('sauvegarde d’une nouvelle partie en casino et d’un Skip triple', () => {
  const first = startInCasino('REPRISE-CASINO');
  assert.equal(first.phase, 'casino');
  assert.equal(casinoOffers(first).length, 3);
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(first))), first);
  const skipped = skipCasinoRow(first);
  assert.equal(skipped.casinoSkipSummary.length, 3);
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(skipped))), skipped);
});

test('carte de neuf blindes avec trois petites à gauche, trois moyennes puis boss',()=>{
 const s=startInCasino('NEUF'), nodes=casinoBoard(s);
 assert.equal(nodes.length,9);
 assert.deepEqual(nodes.map(n=>n.blind.kind),['Petite blinde','Petite blinde','Petite blinde','Grosse blinde','Grosse blinde','Grosse blinde','Boss','Boss','Boss']);
 assert.deepEqual(nodes.filter(n=>n.reachable).map(n=>n.lane),[0,1,2]);
});
test('bifurcation vers les rangées voisines uniquement',()=>{
 const s=startInCasino('CHEMINS');
 const a=chooseCasinoRoom(s,0);
 const mid=openCasino({...a,phase:'shop'});
 assert.deepEqual(casinoOffers(mid).filter(n=>n.reachable).map(n=>n.lane),[0,1]);
 assert.equal(chooseCasinoRoom(mid,2),mid);
 const b=chooseCasinoRoom(mid,1),boss=openCasino({...b,phase:'shop'});
 assert.deepEqual(casinoOffers(boss).filter(n=>n.reachable).map(n=>n.lane),[0,1,2]);
 assert.equal(skipCasinoRow(boss),boss);
 assert.equal(chooseCasinoRoom(boss,2).selectedBlind.kind,'Boss');
});
test('Skip de colonne : exactement trois bonus, boss non skippable et sauvegarde', () => {
  const start = startInCasino('TRIPLE');
  const firstRewards = casinoOffers(start).map(option => option.reward);
  const one = skipCasinoRow(start);
  const secondRewards = casinoOffers(one).map(option => option.reward);
  const two = skipCasinoRow(one);
  assert.equal(one.freeCasinoPacks, firstRewards.filter(r => r.reward === 'pack').length);
  assert.equal(one.credits, start.credits +
    firstRewards.filter(r => r.reward === 'coins').reduce((sum, r) => sum + r.amount, 0));
  assert.equal(one.casinoPath.length, 1);
  assert.deepEqual(casinoOffers(one).map(n => n.blind.kind),
    ['Grosse blinde', 'Grosse blinde', 'Grosse blinde']);
  assert.equal(two.casinoSkipSummary.length, 3);
  assert.equal(two.casinoTags.length,
    [...firstRewards, ...secondRewards].filter(r => !['coins', 'pack'].includes(r.reward)).length);
  assert.equal(two.casinoPath.length, 2);
  assert.equal(casinoOffers(two)[0].blind.kind, 'Boss');
  assert.equal(skipCasinoRow(two), two);
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(two))), two);
});


test('packs Tarot : trois tailles, prix cohérents et tirage déterministe', () => {
  const shop = { ...start('TAROTS-2026'), phase: 'shop', credits: 50 };
  assert.equal(packs.length, 3);
  for (const seed of ['TAROTS-2026', 'TAROT-LARGE', 'TAROT-GEANT']) {
    const state = { ...shop, seed };
    const index = offeredPack(state);
    const opened = openPack(state, index);
    assert.equal(opened.phase, 'pack');
    assert.equal(opened.choices.length, packs[index].count);
    assert.equal(state.credits - opened.credits, shopPrice(state, packs[index].price));
    assert.deepEqual(opened, openPack(state, index));
  }
});

test('packs Joker : achat, choix unique, refus des doublons et sauvegarde', () => {
  const shop = { ...start('JOKER-2026'), phase: 'shop', credits: 30 };
  const index = offeredJokerPack(shop);
  assert.ok(index === 0 || index === 1);
  assert.equal(jokerPacks.length, 2);
  const opened = openJokerPack(shop, index);
  assert.equal(opened.phase, 'joker-pack');
  assert.equal(opened.credits, shop.credits - shopPrice(shop, jokerPacks[index].price));
  assert.equal(opened.jokerPackChoices.length, jokerPacks[index].count);
  assert.equal(new Set(opened.jokerPackChoices).size, opened.jokerPackChoices.length);
  assert.deepEqual(openJokerPack(shop, index), opened);
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(opened))), opened);
  assert.equal(chooseJokerPack(opened, -1), opened);
  assert.equal(chooseJokerPack(opened, 1.5), opened);
  assert.equal(chooseJokerPack(opened, 9999), opened);
  const id = opened.jokerPackChoices[0];
  const chosen = chooseJokerPack(opened, id);
  assert.deepEqual(chosen.owned, [...shop.owned, id]);
  assert.equal(chosen.phase, 'shop');
  assert.deepEqual(chosen.jokerPackChoices, []);
  assert.equal(offeredJokerPack(chosen), undefined, 'un seul pack Joker par boutique');
  assert.equal(openJokerPack(chosen, index), chosen);
  const skip = chooseJokerPack(opened, null);
  assert.equal(skip.phase, 'shop');
  assert.deepEqual(skip.owned, shop.owned);
});

test('packs Joker : cinq places et personnage Négatif respectés', () => {
  const full = { ...start('PLEIN-2026'), phase: 'shop', credits: 50, owned: [0, 1, 2, 3, 4] };
  assert.equal(offeredJokerPack(full), undefined);
  assert.equal(openJokerPack(full, 0), full);
  const neg = { ...start('NEG-JOKER-2026', 'negatif'), phase: 'shop', credits: 50 };
  const opened = openJokerPack(neg, offeredJokerPack(neg));
  const chosen = chooseJokerPack(opened, opened.jokerPackChoices[0]);
  assert.equal(jokerSlotsUsed(chosen), 0);
  assert.deepEqual(chosen.negativeSlots, [neg.owned.length]);
});


test('nouvelle et ancienne sauvegarde : toute la boutique jouable et variation par seed', () => {
  const samples = ['VARIETE-A', 'VARIETE-B', 'VARIETE-C'];
  const straight = cards('♥10', '♥11', '♥12', '♥13', '♥14');
  for (const seed of samples) {
    let state = start(seed);
    const shops = [];
    const packsSeen = [], jokerPacksSeen = [], consumed = [];
    for (let round = 0; round < 9; round++) {
      // Simulate a legal winning hand without changing the saved shop RNG.
      const playState = { ...state, hand: straight, target: 1 };
      const won = useCards(playState, straight.map(card => card.id), 'play');
      assert.equal(won.phase, 'shop');
      assert.equal(won.offers.length, 5);
      assert.equal(new Set(won.offers).size, won.offers.length);
      assert.ok(won.offers.every(id => !jokers[id].prototype && !jokers[id].legendary));
      assert.deepEqual(useCards(playState, straight.map(card => card.id), 'play').offers, won.offers);
      if (shops.length) assert.equal(won.offers.filter(id => shops.at(-1).includes(id)).length, 0);
      shops.push(won.offers);
      packsSeen.push(offeredPack(won));
      jokerPacksSeen.push(offeredJokerPack(won));
      consumed.push(consumableOffer(won)?.id);
      state = advance(won);
    }
    assert.ok(new Set(shops.flat()).size > 9, 'plus de neuf jokers variés proposés');
    assert.ok(packsSeen.slice(1).every((id, i) => id !== packsSeen[i]));
    assert.ok(jokerPacksSeen.slice(1).every((id, i) => id !== jokerPacksSeen[i]));
    assert.ok(consumed.slice(1).every((id, i) => id !== consumed[i]));
  }
  const legacy = restoreRun({ ...start('OLD-SHOP'), catalogSize: 7 });
  assert.equal(legacy.catalogSize, jokers.length);
});

test('relancer une boutique conserve sa seed et évite les mêmes jokers', () => {
  const hand = cards('♥10', '♥11', '♥12', '♥13', '♥14');
  const state = start('REROLL-VAR');
  const shop = useCards({ ...state, hand, target: 1 },
    hand.map(c => c.id), 'play');
  const wealthy = { ...shop, credits: 100 };
  const rerolled = rerollShop(wealthy);
  assert.equal(rerolled.phase, 'shop');
  assert.equal(rerolled.offers.length, 5);
  assert.ok(rerolled.offers.every(id => !wealthy.offers.includes(id)));
  assert.deepEqual(rerollShop(wealthy), rerolled);
  assert.equal(rerolled.credits, 100 - rerollPrice(wealthy));
});

test('la sauvegarde d’une ancienne boutique passe de trois à cinq offres sans remplacer les jokers existants', () => {
  const hand = cards('♥10', '♥11', '♥12', '♥13', '♥14');
  const fresh = start('SHOP-MIGRATION-5');
  const shop = useCards({ ...fresh, hand, target: 1 }, hand.map(c => c.id), 'play');
  const oldShop = { ...shop, offers: shop.offers.slice(0, 3), shopSeen: shop.offers.slice(0, 3) };
  const migrated = restoreRun(oldShop);
  assert.deepEqual(migrated.offers.slice(0, 3), oldShop.offers);
  assert.equal(migrated.offers.length, 5);
  assert.equal(new Set(migrated.offers).size, 5);
  assert.equal(migrated.credits, oldShop.credits);
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(migrated))), migrated);
});

test('la vente fonctionne en cours de blinde et réindexe une Éclipse ouverte', () => {
  const playing = { ...start('vente-libre'), owned: [0, 1, 2], credits: 0,
    negativeSlots: [1], polychromeSlots: [2] };
  const sold = sellJoker(playing, 0);
  assert.equal(sold.phase, 'play');
  assert.equal(sold.credits, 2);
  assert.equal(sold.target, playing.target);
  assert.deepEqual(sold.owned, [1, 2]);
  assert.deepEqual(sold.negativeSlots, [0]);
  assert.deepEqual(sold.polychromeSlots, [1]);
  const eclipse = sellJoker({ ...playing, phase: 'eclipse', eclipse: { negative: 2, copy: 0 } }, 0);
  assert.deepEqual(eclipse.eclipse, { negative: 1, copy: null });
  assert.equal(chooseEclipse(eclipse, 'copy'), eclipse);
  assert.deepEqual(chooseEclipse(eclipse, 'negative').negativeSlots, [0, 1]);
});

test('vingt jokers passifs renommés pour Contre-Pli déclenchent leurs effets', () => {
  const keys = ["balatro-joker","jolly","zany","mad","crazy","droll","sly","wily","clever","devious","crafty","half-joker","blackboard","flower-pot","seeing-double","duo","trio","family","order","tribe"];
  assert.equal(keys.length, 20);
  assert.equal(new Set(keys.map(key => jokers.find(j => j.key === key)?.name)).size, 20);
  for (const key of keys) {
    const joker = jokers.find(j => j.key === key);
    assert.ok(joker && !joker.prototype, key + ' doit être accessible');
    assert.notEqual(joker.name, joker.originalName, key + ' doit être renommé');
  }
  const id = key => jokers.findIndex(j => j.key === key);
  assert.equal(evaluate(cards('♥10','♦10','♠7'), [id('jolly')]).mult, 10);
  assert.equal(evaluate(cards('♥10','♦10','♠7'), [id('sly')]).chips, 85);
  assert.equal(evaluate(cards('♥10','♦10','♠7'), [id('zany')]).mult, 2);
  const full = cards('♣10','♥10','♦10','♠3','♦3');
  assert.equal(evaluate(full, [id('mad')]).mult, 16);
  assert.equal(evaluate(full, [id('trio')]).mult, 18);
  const sf = cards('♠9','♠10','♠11','♠12','♠13');
  assert.equal(evaluate(sf, [id('crazy'),id('droll')]).mult, 30);
  assert.equal(evaluate(cards('♠14'), [id('half-joker')]).mult, 21);
  const quad = cards('♠4','♥4','♣4','♦4');
  assert.equal(evaluate(quad, [id('flower-pot')]).mult, 21);
  const black = cards('♠7','♣8','♥9');
  assert.equal(evaluate(black, [id('blackboard')], { hand:[...black,cards('♠2')[0]] }).mult, 3);
  const shop = { ...start('ACTIFS-CONTRE-PLI'), phase:'shop', credits:99,
    offers:[id('jolly'),id('trio'),id('flower-pot')] };
  assert.equal(shop.offers.length, 3);
  assert.equal(buy(shop, id('jolly')).owned.length, 1);
  assert.deepEqual(start('MEME-SEED'), start('MEME-SEED'));
});

test('la boutique conserve trois offres, mais le joueur peut équiper cinq jokers', () => {
  const shop = { ...start('TROIS-OFFRES-CINQ-SLOTS'), phase: 'shop', credits: 100,
    owned: [0, 1, 2], offers: [3, 4, 5] };
  assert.equal(shop.offers.length, 3, 'trois propositions en boutique');
  const fourth = buy(shop, 3);
  assert.equal(fourth.owned.length, 4, 'quatrième joker achetable');
  const fifth = buy(fourth, 4);
  assert.equal(fifth.owned.length, 5, 'cinquième joker achetable');
  assert.equal(buy(fifth, 5), fifth, 'sixième joker normal bloqué');
  assert.equal(offeredJokerPack(fifth), undefined, 'pack bloqué à cinq jokers normaux');
  const oneNegative = { ...fifth, negativeSlots: [0] };
  assert.equal(jokerSlotsUsed(oneNegative), 4, 'joker négatif libère une place');
  const sixth = buy(oneNegative, 5);
  assert.equal(sixth.owned.length, 6, 'une sixième carte peut être possédée avec un négatif');
  assert.equal(jokerSlotsUsed(sixth), 5);
});

test('un nouveau magasin Casino repropose Tarot et Joker après des achats dans le précédent', () => {
  const initial = startInCasino('PACK-REAPPARITION', 'negatif');
  const firstRound = chooseCasinoRoom(initial, 0);
  const shop = { ...firstRound, phase: 'shop', credits: 100 };
  const tarotId = offeredPack(shop);
  const jokerId = offeredJokerPack(shop);
  assert.ok(Number.isInteger(tarotId));
  assert.ok(Number.isInteger(jokerId));
  const tarotOpen = openPack(shop, tarotId);
  const jokerOpen = openJokerPack({ ...tarotOpen, phase: 'shop', choices: [] }, jokerId);
  const soldOut = chooseJokerPack(jokerOpen, null);
  assert.equal(offeredPack(soldOut), undefined, 'un Tarot par boutique');
  assert.equal(offeredJokerPack(soldOut), undefined, 'un Joker par boutique');
  const secondBlind = chooseCasinoRoom(openCasino(soldOut), 0);
  assert.equal(secondBlind.phase, 'play');
  assert.ok(!secondBlind.packBought);
  assert.ok(!secondBlind.jokerPackBought);
  assert.ok(!secondBlind.eclipseBought);
  const secondShop = { ...secondBlind, phase: 'shop', credits: 100 };
  assert.ok(Number.isInteger(offeredPack(secondShop)), 'Tarot proposé à nouveau');
  assert.ok(Number.isInteger(offeredJokerPack(secondShop)), 'Joker proposé à nouveau');
  assert.equal(secondShop.seed, shop.seed);
  const restored = restoreRun(JSON.parse(JSON.stringify(secondShop)));
  assert.equal(restored.seed, secondShop.seed);
  assert.equal(offeredPack(restored), offeredPack(secondShop));
  assert.equal(offeredJokerPack(restored), offeredJokerPack(secondShop));
});


test('une vieille boutique Casino récupère ses packs sans rouvrir ceux achetés après correction', () => {
  const initial = startInCasino('PACKS-ANCIENNE-SAUVEGARDE', 'negatif');
  const round = chooseCasinoRoom(initial, 0);
  const shop = { ...round, phase: 'shop', credits: 100, packBought: true,
    jokerPackBought: true, casinoPath: [{ round: 0, lane: 0 }] };
  const migrated = restoreRun(JSON.parse(JSON.stringify(shop)));
  assert.equal(migrated.packBought, false);
  assert.equal(migrated.jokerPackBought, false);
  const tarotId = offeredPack(migrated);
  const jokerId = offeredJokerPack(migrated);
  assert.ok(Number.isInteger(tarotId));
  assert.ok(Number.isInteger(jokerId));
  const openedTarot = openPack(migrated, tarotId);
  assert.equal(openedTarot.packBoughtRound, migrated.round);
  const reloadedTarotShop = restoreRun({ ...openedTarot, phase: 'shop', choices: [] });
  assert.equal(offeredPack(reloadedTarotShop), undefined, 'le même Tarot reste épuisé après rechargement');
  const openedJoker = openJokerPack(reloadedTarotShop, jokerId);
  assert.equal(openedJoker.jokerPackBoughtRound, migrated.round);
  const reloadedJokerShop = restoreRun({ ...openedJoker, phase: 'shop', jokerPackChoices: [] });
  assert.equal(offeredJokerPack(reloadedJokerShop), undefined, 'le même Joker reste épuisé après rechargement');
  assert.equal(reloadedJokerShop.seed, shop.seed);
  assert.deepEqual(reloadedJokerShop.owned, shop.owned);
});


test('les packs Astral offrent des choix déterministes et un seul achat par boutique', () => {
  const shop = { ...start('ASTRAL-DETERMINISTE'), phase: 'shop', credits: 80, owned: [0, 1, 2] };
  const packId = offeredAstralPack(shop);
  assert.ok(Number.isInteger(packId));
  assert.equal(astralPacks.length, 2);
  const opened = openAstralPack(shop, packId);
  assert.equal(opened.phase, 'astral-pack');
  assert.equal(opened.astralChoices.length, astralPacks[packId].count);
  assert.equal(new Set(opened.astralChoices).size, opened.astralChoices.length);
  assert.equal(shop.credits - opened.credits, shopPrice(shop, astralPacks[packId].price));
  assert.deepEqual(openAstralPack(shop, packId), opened);
  const skipped = chooseAstralEffect(opened, null);
  assert.equal(skipped.phase, 'shop');
  assert.equal(offeredAstralPack(skipped), undefined);
  assert.equal(openAstralPack(skipped, packId), skipped);
  const restored = restoreRun(JSON.parse(JSON.stringify(skipped)));
  assert.equal(offeredAstralPack(restored), undefined);
  assert.equal(restored.astralPackBoughtRound, skipped.round);
});

test('les effets Astral peuvent rendre négatif, polychrome ou copier un joker sans changer les anciens slots', () => {
  const initial = { ...start('ASTRAL-JOKERS'), phase: 'astral-pack', owned: [0, 14, 15],
    negativeSlots: [0], polychromeSlots: [1], astralChoices: ['ombre', 'aurore', 'reflet'] };
  assert.equal(astralEffects.length, 6);
  const negative = applyAstralEffect(chooseAstralEffect(initial, 'ombre'), 2);
  assert.deepEqual(negative.owned, initial.owned);
  assert.deepEqual(negative.negativeSlots, [0, 2]);
  assert.equal(negative.phase, 'shop');
  const polychrome = applyAstralEffect(chooseAstralEffect(initial, 'aurore'), 2);
  assert.deepEqual(polychrome.polychromeSlots, [1, 2]);
  const copyTarget = chooseAstralEffect(initial, 'reflet');
  assert.equal(applyAstralEffect(copyTarget, 50), copyTarget, 'cible inexistante rejetée');
  const copy = applyAstralEffect(copyTarget, 1);
  assert.deepEqual(copy.owned, [0, 14, 15, 14]);
  assert.deepEqual(copy.negativeSlots, [0, 3]);
  assert.deepEqual(copy.polychromeSlots, [1]);
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(copy))), copy);
  assert.equal(applyAstralEffect(copy, 1), copy, 'utilisation unique');
  assert.equal(cancelAstralTarget(copyTarget).phase, 'astral-pack');
});

test('Comète et Météorite offrent un bonus pour une seule blinde, Trésor des crédits', () => {
  const setup = { ...startInCasino('ASTRAL-BONUS', 'negatif'), phase: 'astral-pack',
    owned: [0], astralChoices: ['comete', 'meteorite', 'tresor'], credits: 0 };
  const one = chooseAstralEffect(setup, 'comete');
  const two = chooseAstralEffect({ ...one, phase: 'astral-pack', astralChoices: ['meteorite'] }, 'meteorite');
  const gold = chooseAstralEffect({ ...two, phase: 'astral-pack', astralChoices: ['tresor'] }, 'tresor');
  assert.equal(gold.credits, 8);
  assert.equal(gold.nextAstralHands, 2);
  assert.equal(gold.nextAstralDiscards, 2);
  const casino = { ...gold, phase: 'casino', round: -1 };
  const first = chooseCasinoRoom(casino, 0);
  const normal = chooseCasinoRoom({ ...casino, nextAstralHands: 0, nextAstralDiscards: 0 }, 0);
  assert.equal(first.plays, normal.plays + 2);
  assert.equal(first.discards, normal.discards + 2);
  assert.equal(first.nextAstralHands, undefined);
  assert.equal(first.nextAstralDiscards, undefined);
  const second = chooseCasinoRoom(openCasino({ ...first, phase: 'shop' }), 0);
  const secondNormal = chooseCasinoRoom(openCasino({ ...normal, phase: 'shop' }), 0);
  assert.equal(second.plays, secondNormal.plays);
  assert.equal(second.discards, secondNormal.discards);
});


test('les Bons de boutique sont déterministes, uniques et conservés', () => {
  const seed = 'BONS-PERMANENTS';
  const shop = { ...start(seed), phase: 'shop', credits: 80 };
  const offered = voucherOffer(shop);
  assert.ok(offered);
  assert.equal(vouchers.filter(v=>!v.deckVoucher).length, 4);
  assert.deepEqual(voucherOffer(shop), offered);
  const next = buyVoucher(shop, offered.id);
  assert.deepEqual(next.vouchers, [offered.id]);
  assert.equal(next.credits, shop.credits - shopPrice(shop, offered.price));
  assert.equal(next.voucherBoughtRound, shop.round);
  assert.equal(voucherOffer(next), undefined);
  assert.equal(buyVoucher(next, offered.id), next);
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(next))).vouchers, next.vouchers);
});

test('les Bons modifient les prix, les relances et la capacité de consommables', () => {
  const basic = { ...start('BONS-EFFETS'), phase: 'shop', credits: 100 };
  const owned = { ...basic, vouchers: ['remise', 'relance', 'poche'] };
  assert.equal(shopPrice(owned, 5), shopPrice(basic, 5) - 1);
  assert.equal(rerollPrice(owned), rerollPrice(basic) - 2);
  assert.equal(consumableSlotsFor(owned), consumableSlotsFor(basic) + 1);
  const marchand = { ...owned, character: 'marchand' };
  assert.equal(shopPrice(marchand, 10), 7, 'bonus du Marchand et Bon de remise se cumulent');
  assert.equal(voucherOffer({ ...owned, vouchers: vouchers.map(v => v.id) }), undefined);
});

test('le Bon de la main ajoute une main à chaque nouvelle blinde et suit le joueur', () => {
  const origin = startInCasino('BON-MAINS', 'classique');
  const baseline = chooseCasinoRoom(origin, 0);
  const bon = chooseCasinoRoom({ ...origin, vouchers: ['main', 'poche'] }, 0);
  assert.equal(bon.plays, baseline.plays + 1);
  const nextBaseline = chooseCasinoRoom(openCasino({ ...baseline, phase: 'shop' }), 1);
  const nextBon = chooseCasinoRoom(openCasino({ ...bon, phase: 'shop' }), 1);
  assert.equal(nextBon.plays, nextBaseline.plays + 1);
  assert.deepEqual(nextBon.vouchers, ['main', 'poche']);
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(nextBon))).vouchers, nextBon.vouchers);
});


test('un bonus Astral différé survit aussi au passage par une boutique classique', () => {
  const origin = start('ASTRAL-CLASSIC-ADVANCE');
  const baseline = advance({ ...origin, phase: 'shop' });
  const boosted = advance({ ...origin, phase: 'shop', nextAstralHands: 2, nextAstralDiscards: 2 });
  assert.equal(boosted.plays, baseline.plays + 2);
  assert.equal(boosted.discards, baseline.discards + 2);
  assert.equal(boosted.nextAstralHands, undefined);
  assert.equal(boosted.nextAstralDiscards, undefined);
  assert.equal(boosted.seed, baseline.seed);
});

test('socle Joker : effets par carte marquante, cartes gardées et copies', () => {
  const id = key => jokers.findIndex(j => j.key === key);
  const heartPair = cards('♥10','♦10');
  assert.equal(evaluate(heartPair,[id('greedy')]).mult,5,'carreau marquant +3');
  assert.equal(evaluate(heartPair,[id('lusty')]).mult,5,'coeur marquant +3');
  assert.equal(evaluate(cards('♥14'),[id('scholar')]).mult,5,'As +4 mult');
  assert.equal(evaluate(cards('♥14'),[id('scholar')]).chips,39,'As +20 jetons');
  assert.equal(evaluate(cards('♠13'),[id('baron')],{hand:cards('♠13','♥13')}).mult,1.5,'roi gardé ×1.5');
  assert.equal(evaluate(heartPair,[id('greedy'),id('blueprint')]).mult,5,
    'Blueprint en dernière position ne peut pas copier hors limites');
  assert.equal(evaluate(heartPair,[id('brainstorm'),id('greedy')]).mult,5,
    'Brainstorm ne doit pas se copier lui-même');
  assert.equal(evaluate(heartPair,[id('greedy'),id('brainstorm')]).mult,8,
    'Brainstorm copie le premier Joker');
  assert.equal(evaluate(heartPair,[id('blueprint'),id('greedy')]).mult,8,
    'Blueprint copie celui de droite');
  assert.equal(evaluate(cards('♥2'),[id('lusty'),id('hack')]).mult,7,
    '2 de coeur marqué deux fois par Pirate');
  assert.equal(evaluate(cards('♥2'),[id('lusty'),id('hanging-chad')]).mult,10,
    'première carte marquante répétée deux fois');
  assert.equal(evaluate(cards('♥10','♦10'),[id('banner')],{
    jokerState:{discards:2}
  }).chips,95,'Bannière +60 jetons');
  assert.ok(!jokers[id('hanging-chad')].prototype);
  assert.ok(!jokers[id('blueprint')].prototype);
});

test('socle Joker : contextes persistants, score et prévisualisation déterministes', () => {
  const id = key => jokers.findIndex(j => j.key === key);
  const base = start('JOKERS-CONTEXTES');
  const room = { ...base, owned:[id('banner'),id('bull'),id('misprint')],
    credits:20, discards:3 };
  const played = room.hand.slice(0,2);
  const a = previewHand(room,played), b = previewHand(room,played);
  assert.deepEqual(a,b,'le calcul répété ne consomme aucun hasard');
  assert.equal(a.chips - evaluate(played).chips >= 130,true,
    'Bannière 90 + Taureau 40');
  assert.deepEqual(room.owned,[id('banner'),id('bull'),id('misprint')]);
  const restored = restoreRun(JSON.parse(JSON.stringify(room)));
  assert.deepEqual(previewHand(restored,played),a);
  assert.ok(jokers.length>=106,'les 106 identifiants antérieurs sont conservés');
});


test('les trois combinaisons secrètes des cartes dupliquées reconnaissent toutes les cartes', () => {
  const [a,b,c,d,e] = cards('♥10','♦10','♣10','♠10','♥4');
  const dup = (card, id) => ({...card, id});
  const five = evaluate([a,b,c,d,dup(a,'adn-secret-1')]);
  assert.deepEqual(five,{name:'Quintuplé',chips:170,mult:12,total:2040});
  const fullFlush = evaluate([a,dup(a,'adn-secret-2'),dup(a,'adn-secret-3'),e,dup(e,'adn-secret-4')]);
  assert.deepEqual(fullFlush,{name:'Full couleur',chips:178,mult:14,total:2492});
  const fiveFlush = evaluate([a,...Array.from({length:4},(_,i)=>dup(a,'adn-five-'+i))]);
  assert.deepEqual(fiveFlush,{name:'Quintuplé couleur',chips:210,mult:16,total:3360});
});

test('les facteurs des cartes gardées précèdent les bonus globaux et les traces suivent le calcul', () => {
  const [a,b,c] = cards('♥10','♦10','♠4');
  const result = evaluate([a,b],[1,6],{hand:[a,b,{...c,augure:'steel'}],trace:true});
  assert.equal(result.mult,6*Math.PI);
  assert.deepEqual(result.steps.slice(1).map(s=>s.type),['factor','add','factor']);
});


test('cinq Jokers supplémentaires : effets de Tarot, pack passé, relance, crédit et cartes marquantes', () => {
  const id = key => jokers.findIndex(j => j.key === key);
  const keys = ['fortune-teller','red-card','flash-card','rough-gem','splash'];
  for (const key of keys) assert.equal(jokers[id(key)].prototype,false,key);
  const base = {...start('JOKER-LOT-2'),owned:[id('fortune-teller'),id('red-card'),id('flash-card')],phase:'shop',credits:100};
  const pack = openPack(base,offeredPack(base));
  assert.equal(pack.phase,'pack');
  const skipped = chooseAugure(pack,null);
  assert.equal(skipped.jokerProgress.red,3);
  const rolled = rerollShop(skipped);
  assert.equal(rolled.jokerProgress.flash,2);
  const secondPack = openPack({...base,round:base.round+1},offeredPack({...base,round:base.round+1}));
  const choice = secondPack.choices.find(card=>card.augure!=='prune');
  const target = chooseAugure(secondPack,choice.id);
  const applied = applyAugure(target,deckFor(target)[0].id);
  assert.equal(applied.tarotsUsed,1);
  const played = cards('♥10','♦10');
  assert.equal(evaluate(played,base.owned,{jokerState:{progress:rolled.jokerProgress,tarotsUsed:applied.tarotsUsed}}).mult,8);
  const gem = evaluate(played,[id('rough-gem')]);
  assert.equal(gem.creditsEarned,1);
  const gemState = {...start('GEMME'),owned:[id('rough-gem')],hand:played,target:1};
  const win = useCards(gemState,played.map(c=>c.id),'play');
  assert.equal(win.credits,gemState.credits+win.reward+1);
  assert.equal(evaluate(cards('♥10','♦10','♠7'),[id('splash')]).chips,42);
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(rolled))).jokerProgress,rolled.jokerProgress);
});

// Planet upgrades are additive and persistent; old saves stay at level one.
test('les douze Planètes ont des gains distincts et les anciennes mains restent inchangées', () => {
  assert.equal(planets.length,12);
  assert.equal(new Set(planets.map(p=>p.hand)).size,12);
  const pair=cards('♥10','♦10');
  const original=evaluate(pair);
  assert.equal(handLevelFor({},'Paire'),1);
  assert.deepEqual(evaluate(pair,[],{jokerState:{handLevels:{Paire:1}}}),original);
  const boosted=evaluate(pair,[],{jokerState:{handLevels:{Paire:3}}});
  assert.equal(boosted.chips,original.chips+30);
  assert.equal(boosted.mult,original.mult+2);
  assert.equal(boosted.total,boosted.chips*boosted.mult);
  assert.deepEqual(evaluate(pair,[],{jokerState:{handLevels:{Carré:4}}}),original);
});
test('Planètes : offre stable, achat unique indépendant, utilisation et sauvegarde', () => {
  const shop={...start('planetes-test'),phase:'shop',credits:100};
  const offer=planetOffer(shop), oldOffer=consumableOffer(shop);
  assert.equal(planetOffer(JSON.parse(JSON.stringify(shop))).id,offer.id);
  assert.equal(offer.secret,false);
  const bought=buyConsumable(shop,offer.id);
  assert.equal(bought.credits,shop.credits-offer.price);
  assert.deepEqual(bought.consumables,[offer.id]);
  assert.equal(planetOffer(bought),undefined);
  assert.equal(consumableOffer(bought).id,oldOffer.id);
  assert.equal(buyConsumable(bought,offer.id),bought);
  const used=useConsumable(bought,0);
  assert.equal(handLevelFor(used,offer.hand),2);
  assert.equal(used.consumables.length,0);
  assert.equal(handLevelFor(restoreRun(JSON.parse(JSON.stringify(used))),offer.hand),2);
  assert.equal(handLevelFor(advance(used),offer.hand),2);
  const sold=sellConsumable(bought,0);
  assert.equal(sold.credits,bought.credits+1);
  assert.equal(handLevelFor(sold,offer.hand),1);
  const full={...shop,consumables:['bourse','souffle']};
  assert.equal(buyConsumable(full,offer.id),full);
  const pair=cards('♥10','♦10');
  const play={...start('planetes-play'),hand:pair,handLevels:{Paire:2}};
  assert.equal(previewHand(play,pair).total,(15+20+15)*3);
  const played=useCards({...play,target:1},pair.map(c=>c.id),'play');
  assert.equal(played.last.total,previewHand(play,pair).total);
});
test('les trois Planètes secrètes sont débloquées uniquement par leur combinaison jouée', () => {
  const base={phase:'shop',round:0,handHistory:[]};
  const found=new Set();
  for(let i=0;i<500;i++){
    const state={...base,seed:'planete-secret-'+i};
    assert.equal(planetOffer(state).secret,false);
    const unlocked={...state,handHistory:planets.filter(p=>p.secret).map(p=>({name:p.hand}))};
    found.add(planetOffer(unlocked).id);
  }
  for(const p of planets.filter(p=>p.secret)) assert.ok(found.has(p.id),p.id);
});

test('packs Planète : trois tailles, seed, achat, choix et sauvegarde',()=>{
  const base={...start('PACK-PLANETE'),phase:'shop',credits:100,consumables:['bourse','souffle']};
  assert.deepEqual(planetPacks.map(p=>[p.price,p.count,p.picks]),[[4,3,1],[6,5,1],[8,5,2]]);
  const seen=new Set();
  for(let i=0;i<80;i++){
    const shop={...base,seed:'planet-pack-'+i};
    const id=offeredPlanetPack(shop); seen.add(id);
    const pack=planetPacks[id], opened=openPlanetPack(shop,id);
    assert.equal(opened.credits,100-pack.price);
    assert.deepEqual(opened,openPlanetPack(shop,id));
    assert.equal(openPlanetPack({...shop,credits:0},id).credits,0);
    assert.equal(opened.planetPackChoices.length,pack.count);
    assert.equal(new Set(opened.planetPackChoices).size,pack.count);
    assert.ok(opened.planetPackChoices.every(id=>!planets.find(p=>p.id===id).secret));
    assert.equal(choosePlanetPack(opened,'fake'),opened);
    const restored=restoreRun(JSON.parse(JSON.stringify(opened)));
    assert.deepEqual(restored,opened);
    let next=restored;
    for(let pick=0;pick<pack.picks;pick++){
      const chosen=next.planetPackChoices[0], p=planets.find(p=>p.id===chosen);
      const after=choosePlanetPack(next,chosen);
      assert.equal(handLevelFor(after,p.hand),handLevelFor(next,p.hand)+1);
      assert.deepEqual(after.consumables,base.consumables);
      assert.equal(after.credits,opened.credits);
      assert.equal(choosePlanetPack(after,chosen),after);
      next=after;
    }
    assert.equal(next.phase,'shop');
    assert.equal(offeredPlanetPack(next),undefined);
    assert.equal(choosePlanetPack(opened,null).phase,'shop');
    assert.ok(Number.isInteger(offeredPlanetPack({...next,round:next.round+1})));
  }
  assert.equal(seen.size,3);
});
test('pack Planète géant : les choix secrets et partiels persistent',()=>{
  const base={...start('PLANETE-GEANT'),phase:'shop',credits:100,
    handHistory:planets.filter(p=>p.secret).map(p=>({name:p.hand}))};
  const found=new Set();
  for(let i=0;i<150;i++){
    const shop={...base,seed:'secret-pack-'+i};
    const id=offeredPlanetPack(shop);
    const opened=openPlanetPack(shop,id);
    opened.planetPackChoices.forEach(id=>found.add(id));
    if(id!==2)continue;
    const first=opened.planetPackChoices[0], p=planets.find(p=>p.id===first);
    const partial=choosePlanetPack(opened,first);
    assert.equal(partial.phase,'planet-pack');
    assert.equal(partial.planetPackPicks,1);
    const saved=restoreRun(JSON.parse(JSON.stringify(partial)));
    assert.deepEqual(saved,partial);
    assert.equal(handLevelFor(choosePlanetPack(saved,null),p.hand),2);
  }
  assert.ok(planets.filter(p=>p.secret).every(p=>found.has(p.id)));
});

test('économie : récompense directe plafonnée à 6, intérêts et bonus séparés',()=>{
  const base=start('ECONOMIE-6');
  for(const [round,amount] of [[0,3],[1,4],[2,5]]) {
    const state={...base,round,credits:25};
    assert.deepEqual(blindPayout(state,10),{base:amount,handBonus:6-amount,direct:6,interest:5});
    assert.equal(blindPayout(state,0).direct,amount);
    assert.equal(blindPayout({...state,credits:1000},10).interest,5);
    assert.equal(blindPayout({...state,credits:4},10).interest,0);
  }
  const hand=cards('♥10','♥11','♥12','♥13','♥14');
  const boss={...base,round:2,target:1,hand,credits:25,plays:3,
    casinoTags:[{kind:'boss',amount:10},{kind:'negative',remaining:2}]};
  const won=useCards(boss,hand.map(c=>c.id),'play');
  assert.deepEqual(won.rewardBreakdown,{base:5,handBonus:1,direct:6,interest:5,gold:0,bossBonus:10});
  assert.equal(won.credits,46);
  assert.equal(won.casinoTags.length,1);
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(won))).rewardBreakdown,won.rewardBreakdown);
});

test('règles avancées : quatre doigts, raccourci et cartes non marquantes',()=>{
 const id=k=>jokers.findIndex(j=>j.key===k);
 assert.equal(evaluate(cards('♥2','♥3','♥4','♥5'),[id('four-fingers')]).name,'Quinte flush');
 assert.equal(evaluate(cards('♠2','♦4','♣6','♥8','♠10'),[id('shortcut')]).name,'Quinte');
 assert.equal(evaluate(cards('♥2','♥4','♥6','♥8','♠14'),[id('four-fingers')]).chips,60);
});
test('Paréidolie et Billet doré déclenchent réellement les effets par carte',()=>{
 const id=k=>jokers.findIndex(j=>j.key===k);
 assert.equal(evaluate(cards('♥2'),[id('pareidolia'),id('scary-face')]).chips,40);
 assert.equal(evaluate([{...cards('♥2')[0],augure:'gold'}],[id('golden-ticket')]).creditsEarned,4);
});
test('gains de jokers à la victoire, à la défausse et progression Planète',()=>{
 const id=k=>jokers.findIndex(j=>j.key===k);
 const base=start('v81');
 let run={...base,owned:[id('golden-joker'),id('cloud-9')],hand:cards('♥14'),score:base.target-1};
 run=useCards(run,['♥14'],'play');
 assert.equal(run.rewardBreakdown.jokers,8);
 run={...base,owned:[id('faceless-joker')],hand:cards('♠11','♥12','♦13')};
 assert.equal(useCards(run,run.hand.map(c=>c.id),'discard').credits,base.credits+5);
 const p=planets[0];
 run=useConsumable({...base,owned:[id('constellation')],consumables:[p.id]},0);
 assert.equal(run.jokerProgress.constellation,1);
});
test('Cascadeur et Troubadour modifient la prochaine distribution',()=>{
 const id=k=>jokers.findIndex(j=>j.key===k);
 const base=start('v81-size');
 const next=advance({...base,phase:'shop',owned:[id('stuntman')]});
 assert.equal(next.hand.length,6);
 const other=advance({...base,phase:'shop',owned:[id('troubadour')]});
 assert.equal(other.hand.length,10); assert.equal(other.plays,3);
});

test('nouveau catalogue boss déterministe et compatible avec anciennes sauvegardes',()=>{
 const run=startInCasino('BOSSES');
 const choices=casinoBoard(run).filter(x=>x.column===2);
 assert.equal(bossCatalogue.length,28);
 assert.equal(new Set(choices.map(x=>x.blind.key)).size,3);
 assert.deepEqual(choices,casinoBoard(restoreRun(JSON.parse(JSON.stringify(run)))).filter(x=>x.column===2));
 const {bossRulesVersion,...old}=run;
 assert.ok(casinoBoard(old).filter(x=>x.column===2).every(x=>!x.blind.key));
});
const bossRun=(key,extra={})=>{
 const b=bossCatalogue.find(b=>b.key===key);
 return {...start('boss-test'),bossRulesVersion:1,round:8,phase:'play',selectedBlind:{...b,kind:'Boss',target:999999},target:999999,plays:4,...extra};
};
test('boss enseignes, figures, Chicot et feuille verte',()=>{
 const hand=cards('♥10','♠10');
 const s=bossRun('head',{hand});
 assert.equal(bossDebuffsCard(s,hand[0]),true);
 assert.equal(previewHand(s,hand).chips,25);
 const chicot=jokers.findIndex(j=>j.key==='chicot');
 assert.equal(previewHand({...s,owned:[chicot]},hand).chips,35);
 const leaf=bossRun('leaf',{hand,owned:[0]});
 assert.ok(bossDebuffsCard(leaf,hand[0]));
 assert.equal(bossDebuffsCard(sellJoker(leaf,0),hand[0]),false);
 assert.ok(bossDebuffsCard(bossRun('plant'),cards('♥11')[0]));
});
test('boss restrictions de main, niveaux et score de base',()=>{
 const hand=cards('♥10','♠10');
 let s=bossRun('psychic',{hand});
 assert.equal(previewHand(s,hand).total,0);
 assert.equal(useCards(s,hand.map(c=>c.id),'play').plays,3);
 s=bossRun('arm',{hand,handLevels:{Paire:3}});
 assert.equal(useCards(s,hand.map(c=>c.id),'play').handLevels.Paire,2);
 s=bossRun('flint',{hand});
 assert.equal(previewHand(s,hand).chips,28);
 assert.equal(previewHand(s,hand).mult,1);
 for(const key of ['eye','mouth']){
  s=bossRun(key,{hand,handHistory:[{round:8,name:key==='eye'?'Paire':'Carte haute'}]});
  assert.equal(previewHand(s,hand).total,0);
 }
});
test('boss crédits, cartes déjà jouées, crochet et serpent',()=>{
 const hand=cards('♥10','♠10','♣2','♦3','♠4','♣5','♦6','♣7');
 const chosen=hand.slice(0,2),ids=chosen.map(c=>c.id);
 const tooth=bossRun('tooth',{hand,credits:8});
 assert.equal(useCards(tooth,ids,'play').credits,6);
 const ox=bossRun('ox',{hand,credits:8,handHistory:[{round:7,name:'Paire'}]});
 assert.equal(useCards(ox,ids,'play').credits,0);
 const pillar=bossRun('pillar',{hand,round:8,handHistory:[{round:7,cards:[{id:chosen[0].id}]}]});
 assert.ok(bossDebuffsCard(pillar,chosen[0]));
 const hook=bossRun('hook',{hand});
 const next=useCards(hook,ids,'play');
 assert.equal(next.hand.filter(c=>hand.slice(2).some(h=>h.id===c.id)).length,4);
 const serpent=bossRun('serpent',{hand});
 assert.equal(useCards(serpent,ids,'discard').pile.length,serpent.pile.length-3);
});

test('les cinq boss finaux sont accessibles et seules leurs règles sont appliquées',()=>{
 const run={...startInCasino('FINALE'),round:20};
 const choices=casinoBoard(run).filter(x=>x.column===2);
 assert.equal(choices.length,3);assert.ok(choices.every(x=>x.blind.final));
 assert.ok(choices.every(x=>x.blind.plays===undefined&&x.blind.size===undefined&&x.blind.discards===undefined));
});
test('boss cartes cachées et cloche : effet persistant et sélection forcée',()=>{
 const hand=cards('♥10','♠10','♣2','♦3','♠4','♣5','♦6','♣7');
 let s=bossRun('fish',{hand});
 const n=useCards(s,['♥10'],'play');
 assert.equal(n.bossHiddenIds.length,1);assert.ok(bossHiddenCard(n,n.hand.at(-1)));
 s=bossRun('bell',{hand,bossForcedId:'♥10'});
 assert.equal(bossForcedCard(s),'♥10');
 assert.equal(useCards(s,['♠10'],'play'),s);
 const next=useCards(s,['♥10'],'discard');
 assert.ok(next.hand.some(c=>c.id===bossForcedCard(next)));
});
test('boss cœur écarlate : joker et édition neutralisés, alternance déterministe',()=>{
 const hand=cards('♥10','♠10');
 let s=bossRun('heart',{hand,owned:[0,1],bossDisabledSlot:0,polychromeSlots:[0]});
 assert.equal(bossDisabledJoker(s),0);
 assert.equal(previewHand(s,hand).chips,35);
 assert.equal(previewHand(s,hand).mult,5);
 const next=useCards(s,hand.map(c=>c.id),'play');
 assert.equal(bossDisabledJoker(next),1);
 assert.equal(bossHiddenJokers(bossRun('acorn',{owned:[0,1]})),true);
 assert.equal(bossDisabledJoker(reorderJoker(s,0,1)),1);
});

test('Perkeo et Blueprint copient des consommables négatifs sans occuper de place',()=>{
 const id=k=>jokers.findIndex(j=>j.key===k);
 let s={...startInCasino('PERKEO'),phase:'shop',round:0,owned:[id('blueprint'),id('perkeo')],consumables:['bourse','souffle']};
 s=openCasino(s);assert.equal(s.consumables.length,4);assert.equal(consumableSlotsUsed(s),2);
 s=reorderConsumable(s,3,0);assert.ok(s.negativeConsumableSlots.includes(0));
 s=sellConsumable(s,0);assert.equal(consumableSlotsUsed(s),2);
 assert.equal(restoreRun(JSON.parse(JSON.stringify(s))).negativeConsumableSlots.length,1);
});
test('petit bouffon, randonneur, astronome et retour en arrière',()=>{
 const id=k=>jokers.findIndex(j=>j.key===k);
 const hand=cards('♥2','♠2');
 let s={...start('PLUS'),target:99999,hand,owned:[id('wee-joker'),id('hiker')]};
 s=useCards(s,hand.map(c=>c.id),'play');
 assert.equal(s.jokerProgress['wee-joker'],16);assert.equal(s.cardBonuses['♥2'],5);
 const shop={...s,phase:'shop',credits:0,owned:[id('astronomer')]};
 const p=planetOffer(shop);assert.equal(buyConsumable(shop,p.id).consumables[0],p.id);assert.equal(openPlanetPack(shop,offeredPlanetPack(shop)).credits,0);
 assert.equal(evaluate(cards('♥2'),[id('throwback')],{jokerState:{skipped:4}}).mult,2);
});
test('brûlé et carte échange déclenchent une seule fois à la première défausse',()=>{
 const id=k=>jokers.findIndex(j=>j.key===k);
 const hand=cards('♥2','♠2');let s={...start('DISCARD'),owned:[id('burnt-joker'),id('trading-card')],hand};
 let n=useCards(s,['♥2'],'discard');assert.equal(n.handLevels['Carte haute'],2);assert.ok(n.removed.includes('♥2'));assert.equal(n.credits,s.credits+3);
});
test('relance gratuite puis tarif normal',()=>{
 const id=k=>jokers.findIndex(j=>j.key===k);
 const shop={...start('SHOP'),phase:'shop',credits:0,owned:[id('chaos')]};assert.equal(rerollPrice(shop),0);assert.equal(rerollShop(shop).credits,0);assert.ok(rerollPrice(rerollShop(shop))>0);
});

test('15 decks accessibles, règles du paquet et seed déterministe',()=>{
 assert.equal(decks.length,15);
 const red=start('DECK','classique','red'),blue=start('DECK','classique','blue');
 assert.equal(red.discards,4);assert.equal(blue.plays,5);
 assert.equal(start('DECK','classique','yellow').credits,13);
 const black=start('DECK','classique','black'),painted=start('DECK','classique','painted');
 assert.equal(jokerSlotLimit(black),6);assert.equal(black.plays,3);
 assert.equal(jokerSlotLimit(painted),4);assert.equal(painted.hand.length,10);
 const abandoned=start('DECK','classique','abandoned');assert.equal(deckFor(abandoned).length,40);
 assert.ok(deckFor(abandoned).every(c=>c.rank<11||c.rank===14));
 const checkered=start('DECK','classique','checkered');assert.equal(deckFor(checkered).filter(c=>c.suit==='♥').length,26);assert.equal(deckFor(checkered).filter(c=>c.suit==='♠').length,26);
 const erratic=start('DECK','classique','erratic');assert.deepEqual(deckFor(erratic),deckFor(start('DECK','classique','erratic')));assert.equal(new Set(deckFor(erratic).map(c=>c.id)).size,52);
 assert.equal(restoreRun(JSON.parse(JSON.stringify(erratic))).deckId,'erratic');
});
test('Magic, Ghost, Nébuleuse et Zodiac donnent leurs cartes et bons initiaux',()=>{
 let magic=start('DECK','classique','magic');assert.deepEqual(magic.consumables,['tarot-fool','tarot-fool']);assert.equal(consumableSlotsFor(magic),3);
 let ghost=start('DECK','classique','ghost');assert.equal(ghost.consumables[0],'spectral-hex');
 let nebula=start('DECK','classique','nebula');assert.equal(consumableSlotsFor(nebula),1);assert.ok(nebula.vouchers.includes('telescope'));
 let zodiac=start('DECK','classique','zodiac');assert.equal(shopOfferLimit(zodiac),6);assert.equal(zodiac.vouchers.length,3);
});
test('Plasma équilibre le score et double les objectifs ; Vert conserve le plafond Remix',()=>{
 const s=startInCasino('PLASMA','classique','plasma'), normal=startInCasino('PLASMA');
 assert.equal(casinoBoard(s)[0].blind.target,casinoBoard(normal)[0].blind.target*2);
 const hand=cards('♥2');const score=evaluate(hand,[],{jokerState:{plasma:true}});assert.equal(score.chips,score.mult);assert.equal(score.total,25);
 const green=blindPayout({...start('G','classique','green'),credits:25,discards:2},3);assert.equal(green.interest,0);assert.equal(green.deckBonus,8);assert.ok(green.direct<=6);
});
test('Fou recopie une Planète ; Spectral Hex conserve seulement le Joker choisi',()=>{
 const p=planets[0].id;
 let s={...start('FOU','classique','magic'),consumables:[p,'tarot-fool']};s=useConsumable(s,0);s=useConsumable(s,0);assert.deepEqual(s.consumables,[p]);
 let ghost={...start('HEX','classique','ghost'),owned:[0,1,2]};ghost=useConsumable(ghost,0);assert.equal(ghost.owned.length,1);assert.deepEqual(ghost.polychromeSlots,[0]);
});
test('Anaglyphe double le premier tag de la prochaine colonne, sans changer les trois chemins',()=>{
 const s={...startInCasino('DOUBLE','classique','anaglyph'),doubleTags:1};
 const next=skipCasinoRow(s);assert.equal(next.doubleTags,0);assert.equal(next.casinoPath.length,1);
});

test('les huit difficultés cumulatives préservent le mode classique et les sauvegardes', () => {
  const seed = 'difficultes-remix';
  assert.equal(difficulties.length, 8);
  assert.equal(new Set(difficulties.map(level => level.id)).size, 8);
  assert.deepEqual(start(seed, 'classique', undefined, 'classique'), start(seed));
  assert.deepEqual(start(seed, 'classique', undefined, 'obsolete'), start(seed));
  const expected = [
    [8, 4, 3, 3, 5], [8, 4, 3, 0, 5], [8, 4, 3, 0, 5], [8, 4, 2, 0, 5],
    [8, 4, 2, 0, 3], [8, 4, 2, 0, 3], [7, 4, 2, 0, 3], [7, 3, 2, 0, 3],
  ];
  for (const [index, level] of difficulties.entries()) {
    const run = start(seed, 'classique', undefined, level.id);
    const reward = blindPayout({ ...run, credits: 40 });
    assert.deepEqual([run.hand.length, run.plays, run.discards, reward.base, reward.interest], expected[index]);
    assert.ok(reward.direct <= 6);
    const restored = restoreRun(JSON.parse(JSON.stringify(run)));
    assert.equal(difficultyFor(restored).id, level.id);
    const next = advance({ ...restored, phase: 'shop' });
    assert.equal(difficultyFor(next).id, level.id);
  }
});

test('les difficultés du casino conservent la carte, les tirages et les chemins', () => {
  const seed = 'carte-difficulte';
  const setup = level => ({
    ...startInCasino(seed, 'stratege', 'painted', level),
    round: 2, casinoPath: [{ round: 2, lane: 0 }],
  });
  const classic = setup('classique');
  const large = setup('large');
  const restored = restoreRun(JSON.parse(JSON.stringify(large)));
  const baseBoard = casinoBoard(classic);
  const hardBoard = casinoBoard(restored);
  assert.equal(hardBoard.length, 9);
  assert.deepEqual(hardBoard.map(({ lane, reachable, reward, blind }) => [lane, reachable, reward, blind.name]),
    baseBoard.map(({ lane, reachable, reward, blind }) => [lane, reachable, reward, blind.name]));
  assert.ok(hardBoard.every((room, i) => room.blind.target > baseBoard[i].blind.target));
  const round = chooseCasinoRoom(restored, 0);
  assert.deepEqual(chooseCasinoRoom(large, 0), round);
  assert.equal(round.hand.length, 9);
  assert.equal(round.plays, 3);
  assert.equal(round.discards, 4);
});

test('une Planète dans le rayon consommable ne permet pas des achats illimités ni ne bloque le rayon Planète',()=>{
  let distinct, identical;
  for(let i=0;i<1000 && (!distinct||!identical);i++){
    const s={...start('double-rayon-'+i,'classique','zodiac'),phase:'shop',credits:100,consumables:[]};
    const regular=consumableOffer(s), dedicated=planetOffer(s);
    if(regular?.category!=='planet')continue;
    if(regular.id===dedicated.id)identical=s;else distinct=s;
  }
  assert.ok(distinct);assert.ok(identical);
  const regular=consumableOffer(distinct), dedicated=planetOffer(distinct);
  const first=buyConsumable(distinct,regular.id);
  assert.equal(first.credits,distinct.credits-shopPrice(distinct,regular.price));
  assert.equal(consumableOffer(first),undefined);
  assert.equal(planetOffer(first).id,dedicated.id);
  const used=useConsumable(first,0);
  assert.equal(buyConsumable(used,regular.id),used);
  const second=buyConsumable(used,dedicated.id);
  assert.equal(planetOffer(second),undefined);
  const shared=planetOffer(identical).id;
  const a=buyConsumable(identical,shared),b=buyConsumable(a,shared);
  assert.equal(planetOffer(a),undefined);assert.equal(consumableOffer(a).id,shared);
  assert.equal(consumableOffer(b),undefined);assert.deepEqual(b.consumables,[shared,shared]);
  const selectedRegular=buyConsumable(identical,shared,'consumable');
  assert.equal(consumableOffer(selectedRegular),undefined);
  assert.equal(planetOffer(selectedRegular).id,shared);
  assert.equal(buyConsumable(selectedRegular,shared,'consumable'),selectedRegular);
  const selectedDedicated=buyConsumable(selectedRegular,shared,'planet');
  assert.deepEqual(selectedDedicated.consumables,[shared,shared]);
  assert.equal(planetOffer(selectedDedicated),undefined);
  assert.equal(buyConsumable(distinct,regular.id,'planet'),distinct);
  const afterUse=useConsumable(b,0);
  assert.equal(buyConsumable(afterUse,shared),afterUse);
});

test('les emplacements Joker achetés restent vides et à la même place après reprise', () => {
  const hand = cards('♥10', '♥11', '♥12', '♥13', '♥14');
  const shop = useCards({ ...start('SHOP-EMPTY-RESTORE'), hand, target: 1 },
    hand.map(card => card.id), 'play');
  const purchasedId = shop.offers[1];
  const bought = buy({ ...shop, credits: 100 }, purchasedId);
  const expected = shop.offers.with(1, null);
  assert.deepEqual(bought.offers, expected);
  const restored = restoreRun(JSON.parse(JSON.stringify(bought)));
  assert.deepEqual(restored.offers, expected);
  assert.equal(buy(restored, purchasedId), restored);
  assert.ok(rerollShop(restored).offers.every(Number.isInteger));

  const packed = chooseJokerPack({
    ...shop, phase: 'joker-pack', jokerPackChoices: [purchasedId],
  }, purchasedId);
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(packed))).offers, expected);
});

test('Surstock ajoute immédiatement son offre et conserve les emplacements vendus', () => {
  const hand = cards('♥10', '♥11', '♥12', '♥13', '♥14');
  let shop;
  for (let i = 0; i < 100 && !shop; i++) {
    const state = start('OVERSTOCK-' + i, 'classique', 'red');
    const won = useCards({ ...state, hand, target: 1 }, hand.map(card => card.id), 'play');
    if (voucherOffer(won)?.id === 'overstock') shop = { ...won, credits: 100 };
  }
  assert.ok(shop, 'une boutique propose Surstock');
  shop = buy(shop, shop.offers[0]);
  const expanded = buyVoucher(shop, 'overstock');
  assert.deepEqual(expanded.offers.slice(0, 5), shop.offers);
  assert.equal(expanded.offers.length, 6);
  assert.ok(Number.isInteger(expanded.offers[5]));
  assert.ok(!shop.offers.includes(expanded.offers[5]));
  assert.deepEqual(restoreRun(JSON.parse(JSON.stringify(expanded))), expanded);
});

test('Sortilège conserve la neutralisation du Cœur uniquement si le joker survit', () => {
  const state = bossRun('heart', {
    owned: [0, 1], polychromeSlots: [0], consumables: ['spectral-hex'],
  });
  const survivorDisabled = useConsumable({ ...state, bossDisabledSlot: 1 }, 0);
  assert.deepEqual(survivorDisabled.owned, [1]);
  assert.equal(survivorDisabled.bossDisabledSlot, 0);
  const survivorEnabled = useConsumable({ ...state, bossDisabledSlot: 0 }, 0);
  assert.deepEqual(survivorEnabled.owned, [1]);
  assert.equal(survivorEnabled.bossDisabledSlot, null);
});

test('ADN après une défausse conserve l’amélioration dans la main et après reprise', () => {
  let run = start('ADN-AUGURE', 'as-copieur');
  const discarded = run.hand[0];
  const source = run.hand[1];
  run = useCards({ ...run, enhancements: { [source.id]: 'prism' } }, [discarded.id], 'discard');
  const played = useCards(run, [source.id], 'play');
  const copy = played.bonusCards[0];
  assert.equal(played.hand.find(card => card.id === copy.id)?.augure, 'prism');
  assert.equal(played.enhancements[copy.id], 'prism');
  const restored = restoreRun(JSON.parse(JSON.stringify(played)));
  assert.equal(restored.enhancements[copy.id], 'prism');
  const next = advance({ ...restored, phase: 'shop' });
  const redealt = [...next.hand, ...next.pile].find(card => card.id === copy.id);
  assert.equal(redealt?.augure, 'prism');
});

test('l’aperçu inclut les bonus de progression copiés et les répétitions sans modifier la partie', () => {
  const id = key => jokers.findIndex(joker => joker.key === key);
  const hand = cards('♥2', '♣3', '♦4', '♠5', '♥6');
  const run = { ...start('PREVIEW-COPIES'), hand, target: 100000,
    owned: [id('plan'), id('runner'), id('hack'), id('wee-joker')] };
  const selected = hand.map(card => card.id);
  const before = JSON.stringify(run);
  const preview = previewHand(run, hand, true);
  assert.equal(JSON.stringify(run), before);
  assert.ok(preview.scoredEvents.length > hand.length);
  const played = useCards(run, selected, 'play');
  assert.deepEqual(played.last, preview);
  assert.equal(played.score, preview.total);
  assert.equal(played.jokerProgress.runner, 15);
  const restored = restoreRun(JSON.parse(JSON.stringify(played)));
  assert.deepEqual(restored.jokerProgress, played.jokerProgress);
});

test('Feu de départ fonctionne sur la première main même avec Grand large', () => {
  const run = start('FEU-GRAND-LARGE', 'classique', undefined, 'large');
  const fire = jokers.findIndex(joker => joker.name === 'Feu de départ');
  const state = { ...run, owned: [fire], target: 100000 };
  const hand = state.hand.slice(0, 1);
  const prediction = previewHand(state, hand);
  assert.equal(prediction.mult, 1.75);
  const played = useCards(state, [hand[0].id], 'play');
  assert.equal(played.last.total, prediction.total);
  assert.equal(previewHand(played, played.hand.slice(0, 1)).mult, 1);
});

test('la chronologie du score révèle les cartes, répétitions et éditions avant le total', () => {
  const id = key => jokers.findIndex(joker => joker.key === key);
  const hand = cards('♥2', '♣2');
  const state = { ...start('TRACE-REPETITION'), hand, target: 100000,
    owned: [id('hack'), id('runner')], foilSlots: [1], holoSlots: [0] };
  const preview = previewHand(state, hand);
  const played = useCards(state, hand.map(card => card.id), 'play');
  const frames = played.last.timeline;
  assert.deepEqual(frames.map(frame => frame.type),
    ['base', 'card', 'effect', 'card', 'effect', 'edition', 'edition', 'total']);
  assert.equal(frames[2].cardId, frames[1].cardId);
  assert.equal(frames[2].chips - frames[1].chips, 2);
  assert.deepEqual(frames.at(-1), { type:'total', total:preview.total, chips:preview.chips, mult:preview.mult });
  assert.equal(played.score, preview.total);
});
