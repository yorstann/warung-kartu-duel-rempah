// Duel engine for Festival Rempah: Duel Kartu Lampion.
//
// Rules (locked):
// - Each warung starts with 20 Nyawa (life). At 0 or below you lose.
// - Coins start at 3 and grow by +2 at the start of round 2 and later.
//   Playing a card pays its cost.
// - Hands start at 5 cards; draw 1 at the start of round 2 and later.
//   Each deck has 26 cards; the discard pile is reshuffled when the deck runs out.
// - Each round both sides play one card (plus optionally Sambal Super with a
//   spice card), revealed together. Higher Daya Rasa deals the difference as
//   damage to the other warung. A tie deals no damage and both sides gain +1 coin.
// - Passing plays no card: Daya 0 and +2 coins.
// - Sambal Super doubles the power of your other arena card this round.
// - Teh Manis heals 4 (max 20). Pasar Tutup forces the opponent to pass next round.

import { CARDS, buildDeckIds } from './cards.js';
import { makeRng, shuffle } from './random.js';

export const START_HP = 20;
export const START_COINS = 3;
export const COINS_PER_ROUND = 2;
export const START_HAND = 5;

function makeSide(deckIds) {
  return {
    hp: START_HP,
    coins: START_COINS,
    hand: [],
    deck: deckIds.slice(),
    discard: [],
    bonusNextRound: 0,
    skipNextRound: false,
    totalDamageDealt: 0,
  };
}

function drawCards(state, side, count) {
  for (let i = 0; i < count; i++) {
    if (side.deck.length === 0) {
      if (side.discard.length === 0) return;
      side.deck = shuffle(side.discard, state.rng);
      side.discard = [];
    }
    side.hand.push(side.deck.shift());
  }
}

export function createGame({ seed = 1, playerDeck = null, opponentDeck = null } = {}) {
  const rng = makeRng(seed);
  const state = {
    rng,
    round: 0,
    phase: 'title',
    player: makeSide(playerDeck ?? shuffle(buildDeckIds(), rng)),
    opponent: makeSide(opponentDeck ?? shuffle(buildDeckIds(), rng)),
    arena: null,
    lastResult: null,
    log: [],
    winner: null,
  };
  drawCards(state, state.player, START_HAND);
  drawCards(state, state.opponent, START_HAND);
  return state;
}

export function startRound(state) {
  state.round += 1;
  state.arena = null;
  state.lastResult = null;
  for (const side of [state.player, state.opponent]) {
    if (state.round > 1) {
      side.coins += COINS_PER_ROUND + side.bonusNextRound;
      drawCards(state, side, 1);
    }
    side.bonusNextRound = 0;
  }
  state.phase = 'choose';
  return state;
}

// A play is { cardId: string|null, sambal: boolean }. cardId null means pass.
export function playCost(play) {
  if (!play || !play.cardId) return 0;
  return CARDS[play.cardId].cost + (play.sambal ? CARDS.sambal.cost : 0);
}

export function playPower(play) {
  if (!play || !play.cardId) return 0;
  const base = CARDS[play.cardId].power;
  return play.sambal ? base * 2 : base;
}

export function validatePlay(state, side, play) {
  if (!play || !play.cardId) return { ok: true };
  const card = CARDS[play.cardId];
  if (!card) return { ok: false, reason: 'Kartu tidak dikenal' };
  if (!side.hand.includes(play.cardId)) return { ok: false, reason: 'Kartu tidak ada di tangan' };
  if (play.sambal) {
    if (card.power <= 0) return { ok: false, reason: 'Sambal Super butuh kartu rempah berdaya' };
    if (!side.hand.includes('sambal')) return { ok: false, reason: 'Tidak ada Sambal Super di tangan' };
  }
  if (playCost(play) > side.coins) return { ok: false, reason: 'Koin tidak cukup' };
  return { ok: true };
}

function applyPlay(state, side, other, play) {
  if (!play || !play.cardId) {
    side.coins += 2;
    return;
  }
  side.coins -= playCost(play);
  const played = [play.cardId, ...(play.sambal ? ['sambal'] : [])];
  for (const id of played) {
    side.hand.splice(side.hand.indexOf(id), 1);
    side.discard.push(id);
  }
  const effect = CARDS[play.cardId].effect;
  if (effect === 'coin') side.coins += 1;
  if (effect === 'draw') drawCards(state, side, 1);
  if (effect === 'nextcoin') side.bonusNextRound += 1;
  if (effect === 'heal') side.hp = Math.min(START_HP, side.hp + 4);
  if (effect === 'skip') other.skipNextRound = true;
}

export function resolveRound(state, playerPlay, opponentPlay) {
  const p = state.player;
  const o = state.opponent;
  if (p.skipNextRound) playerPlay = { cardId: null, sambal: false, forced: true };
  if (o.skipNextRound) opponentPlay = { cardId: null, sambal: false, forced: true };
  p.skipNextRound = false;
  o.skipNextRound = false;

  const pv = validatePlay(state, p, playerPlay);
  const ov = validatePlay(state, o, opponentPlay);
  if (!pv.ok) throw new Error(`player play invalid: ${pv.reason}`);
  if (!ov.ok) throw new Error(`opponent play invalid: ${ov.reason}`);

  applyPlay(state, p, o, playerPlay);
  applyPlay(state, o, p, opponentPlay);

  const pPower = playPower(playerPlay);
  const oPower = playPower(opponentPlay);
  let damageToOpponent = 0;
  let damageToPlayer = 0;
  if (pPower > oPower) {
    damageToOpponent = pPower - oPower;
    o.hp -= damageToOpponent;
    p.totalDamageDealt += damageToOpponent;
  } else if (oPower > pPower) {
    damageToPlayer = oPower - pPower;
    p.hp -= damageToPlayer;
    o.totalDamageDealt += damageToPlayer;
  } else {
    p.coins += 1;
    o.coins += 1;
  }

  state.arena = { player: playerPlay, opponent: opponentPlay, pPower, oPower };
  state.lastResult = {
    round: state.round,
    pPower,
    oPower,
    damageToOpponent,
    damageToPlayer,
    tie: pPower === oPower,
    playerHp: Math.max(0, p.hp),
    opponentHp: Math.max(0, o.hp),
  };
  state.log.push({ ...state.lastResult, playerPlay, opponentPlay });

  if (o.hp <= 0) { state.winner = 'player'; state.phase = 'over'; }
  else if (p.hp <= 0) { state.winner = 'opponent'; state.phase = 'over'; }
  else state.phase = 'reveal';
  return state.lastResult;
}

export function legalPlays(state, side) {
  const plays = [{ cardId: null, sambal: false }];
  const seen = new Set();
  for (const id of side.hand) {
    if (id === 'sambal' || seen.has(id)) continue;
    seen.add(id);
    const plain = { cardId: id, sambal: false };
    if (validatePlay(state, side, plain).ok) plays.push(plain);
    if (CARDS[id].power > 0 && side.hand.includes('sambal')) {
      const boosted = { cardId: id, sambal: true };
      if (validatePlay(state, side, boosted).ok) plays.push(boosted);
    }
  }
  return plays;
}

export function snapshot(state) {
  const side = (s) => ({
    hp: Math.max(0, s.hp),
    coins: s.coins,
    hand: s.hand.slice(),
    deckCount: s.deck.length,
    discardCount: s.discard.length,
  });
  return {
    round: state.round,
    phase: state.phase,
    winner: state.winner,
    player: side(state.player),
    opponent: side(state.opponent),
    arena: state.arena,
    lastResult: state.lastResult,
    totalDamageDealt: state.player.totalDamageDealt,
    history: state.log.map((e) => ({
      round: e.round,
      playerCard: e.playerPlay?.cardId ?? null,
      opponentCard: e.opponentPlay?.cardId ?? null,
    })),
  };
}
