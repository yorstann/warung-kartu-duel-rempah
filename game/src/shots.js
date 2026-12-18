// Staged honest runs for the screenshots. The official brief demands both a
// win screen and a loss screen, which no single run can show, so two seeded
// runs are staged through the real engine: Run A wins in 9 rounds, Run B
// loses in 8. Run A's decks are ordered so its scripted plays are always in
// hand. Run B is a natural seeded game (seed 8790) found by programmatic
// search: the player plays greedily (best affordable power, heals when low)
// and still loses to the AI's Pala + Sambal Super counter, ending with an
// unaffordable Pala and 2 coins — no saving card was held back. Every
// number on screen is computed by the engine, never typed in.

import { CARDS, buildDeckIds } from './cards.js';
import { createGame, startRound, resolveRound, snapshot, legalPlays, playPower, playCost } from './engine.js';
import { chooseOpponentPlay } from './ai.js';
import { makeRng, shuffle } from './random.js';

function stagedDeck(neededInOrder, seed) {
  const rest = buildDeckIds();
  for (const id of neededInOrder) rest.splice(rest.indexOf(id), 1);
  return [...neededInOrder, ...shuffle(rest, makeRng(seed))];
}

const RUN_A = {
  seed: 101,
  playerNeeded: ['cabai', 'cengkeh', 'serai', 'jahe', 'cabai', 'sambal', 'kunyit', 'pasartutup', 'cabai', 'jahe'],
  opponentNeeded: ['lada', 'kunyit', 'pala', 'cengkeh', 'jahe', 'serai', 'cabai', 'lada'],
  plays: [
    [{ cardId: 'cabai' }, { cardId: 'lada' }],
    [{ cardId: 'cengkeh' }, { cardId: 'kunyit' }],
    [{ cardId: 'serai' }, { cardId: 'pala' }],
    [{ cardId: 'jahe' }, { cardId: 'cengkeh' }],
    [{ cardId: 'cabai', sambal: true }, { cardId: 'jahe' }],
    [{ cardId: 'kunyit' }, { cardId: 'serai' }],
    [{ cardId: 'pasartutup' }, { cardId: 'cabai' }],
    [{ cardId: 'cabai' }, { cardId: null }],
    [{ cardId: 'jahe' }, { cardId: 'lada' }],
  ],
  // expected [playerHp, opponentHp] after each round, from the locked rules.
  // Round 7 plays Pasar Tutup: the player takes Cabai's 5, then the opponent
  // is forced to pass round 8, which the win screen's history note proves.
  expectedHp: [[20, 17], [20, 14], [13, 14], [11, 14], [11, 8], [11, 6], [6, 6], [6, 1], [6, 0]],
};

// Run B: natural seeded game, seed 8790. The player policy is greedy —
// best affordable Daya, Teh Manis when at 6 Nyawa or less — and the AI is
// the game's own opponent. The loss is credible: the AI's round-4
// Pala + Sambal Super (16) turns the game, and in the final round the
// player's best affordable card (Kunyit 3, with 3 coins) cannot survive
// Cengkeh 6 at 2 Nyawa; the Pala in hand costs 4 and stays unplayable.
export const RUN_B_SEED = 8790;

export function greedyPlayerPlay(state) {
  const side = state.player;
  const plays = legalPlays(state, side);
  const heal = plays.find((p) => p.cardId === 'teh');
  if (side.hp <= 6 && heal) return heal;
  let best = plays[0];
  let bestKey = -Infinity;
  for (const p of plays) {
    const key = playPower(p) * 10 - playCost(p) + (p.cardId === 'serai' ? 0.5 : 0);
    if (key > bestKey) { bestKey = key; best = p; }
  }
  return best;
}

function survivesVs(hp, play, oppPower) {
  let h = hp;
  if (play.cardId && CARDS[play.cardId].effect === 'heal') h = Math.min(20, h + 4);
  return h - Math.max(0, oppPower - playPower(play)) > 0;
}

export function playRunB() {
  const state = createGame({ seed: RUN_B_SEED });
  const trace = [];
  let finalCheck = null;
  while (state.phase !== 'over' && state.round < 40) {
    startRound(state);
    const hpStart = state.player.hp;
    const coinsStart = state.player.coins;
    const legal = legalPlays(state, state.player);
    const maxPower = Math.max(...legal.map(playPower));
    const pp = greedyPlayerPlay(state);
    const op = chooseOpponentPlay(state);
    const oppPower = playPower(op);
    resolveRound(state, pp, op);
    trace.push({
      round: state.round,
      playerPlay: pp, opponentPlay: op,
      pPower: playPower(pp), oPower: oppPower,
      playerHp: Math.max(0, state.player.hp), opponentHp: Math.max(0, state.opponent.hp),
      coinsStart, playerCoins: state.player.coins, opponentCoins: state.opponent.coins,
      playerHand: state.player.hand.length,
      playerDeck: state.player.deck.length,
      playerDiscard: state.player.discard.length,
    });
    if (state.winner === 'opponent') {
      finalCheck = {
        noBlunder: playPower(pp) === maxPower || pp.cardId === 'teh',
        unwinnable: !legal.some((p) => survivesVs(hpStart, p, oppPower)),
        oppPower,
        coinsStart,
      };
    }
  }
  return { state, trace, finalCheck };
}

function playRun(run, uptoRound = run.plays.length) {
  const state = createGame({
    seed: run.seed,
    playerDeck: stagedDeck(run.playerNeeded, run.seed + 1),
    opponentDeck: stagedDeck(run.opponentNeeded, run.seed + 2),
  });
  const trace = [];
  for (let r = 0; r < uptoRound; r++) {
    startRound(state);
    const coinsAtStart = [state.player.coins, state.opponent.coins];
    const [pp, op] = run.plays[r];
    resolveRound(state, { sambal: false, ...pp }, { sambal: false, ...op });
    trace.push({
      round: state.round,
      coinsAtStart,
      playerHp: Math.max(0, state.player.hp),
      opponentHp: Math.max(0, state.opponent.hp),
      playerCoins: state.player.coins,
      opponentCoins: state.opponent.coins,
      playerHand: state.player.hand.length,
      opponentHand: state.opponent.hand.length,
      playerDeck: state.player.deck.length,
      playerDiscard: state.player.discard.length,
    });
  }
  return { state, trace };
}

export function verifyStagedRuns() {
  const checks = [];
  const a = playRun(RUN_A);
  a.trace.forEach((row, i) => {
    const [ehp, eohp] = RUN_A.expectedHp[i];
    checks.push({
      name: `Run A round ${row.round} hp ${row.playerHp}/${row.opponentHp} == ${ehp}/${eohp}`,
      ok: row.playerHp === ehp && row.opponentHp === eohp,
    });
    checks.push({
      name: `Run A round ${row.round} hand+deck+discard == 26`,
      ok: row.playerHand + row.playerDeck + row.playerDiscard === 26,
    });
  });
  checks.push({ name: 'Run A winner player', ok: a.state.winner === 'player' });
  checks.push({ name: 'Run A total damage 21', ok: a.state.player.totalDamageDealt === 21 });
  checks.push({ name: 'Run A final hand 3', ok: a.state.player.hand.length === 3 });

  const cover = snapshot(coverFlipState());
  checks.push({ name: `cover flip hp ${cover.player.hp}/${cover.opponent.hp} == 11/14`, ok: cover.player.hp === 11 && cover.opponent.hp === 14 });
  checks.push({ name: `cover flip coins ${cover.player.coins}/${cover.opponent.coins} == 1/0`, ok: cover.player.coins === 1 && cover.opponent.coins === 0 });
  checks.push({ name: `cover flip hand ${cover.player.hand.length} == 3`, ok: cover.player.hand.length === 3 });
  checks.push({
    name: 'cover flip arena Cabai+Sambal vs Jahe',
    ok: cover.arena.player.cardId === 'cabai' && cover.arena.player.sambal === true && cover.arena.opponent.cardId === 'jahe',
  });

  const b = playRunB();
  b.trace.forEach((row) => {
    checks.push({
      name: `Run B round ${row.round} hand+deck+discard == 26`,
      ok: row.playerHand + row.playerDeck + row.playerDiscard === 26,
    });
  });
  const hand = b.state.player.hand;
  const powerCards = hand.filter((id) => CARDS[id].power > 0);
  const bestCard = powerCards.length
    ? powerCards.reduce((x, y) => (CARDS[x].power >= CARDS[y].power ? x : y))
    : null;
  checks.push({ name: 'Run B winner opponent', ok: b.state.winner === 'opponent' });
  checks.push({ name: 'Run B lasts 8 rounds', ok: b.trace.length === 8 });
  checks.push({ name: 'Run B opponent ends at 10 Nyawa', ok: b.state.opponent.hp === 10 });
  checks.push({ name: 'Run B final round unwinnable with every legal play', ok: b.finalCheck.unwinnable });
  checks.push({ name: 'Run B final play is the best affordable (no blunder)', ok: b.finalCheck.noBlunder });
  checks.push({
    name: 'Run B final coins below best hand card cost',
    ok: !bestCard || b.state.player.coins < CARDS[bestCard].cost,
  });
  checks.push({
    name: 'Run B no affordable saving card in final hand',
    ok: !hand.some((id) => CARDS[id].power > b.finalCheck.oppPower && CARDS[id].cost <= b.finalCheck.coinsStart),
  });
  checks.push({
    name: 'Run B no affordable Teh Manis at the end',
    ok: !(hand.includes('teh') && CARDS.teh.cost <= b.finalCheck.coinsStart),
  });
  return checks;
}

// Explicit 26-card reconciliation for every staged shot, computed from the
// engine state behind the screenshot: deck + discard + hand for each side
// (played arena cards already sit in the discard pile) must total 26.
export function shotAccounting() {
  const rows = [];
  const addRow = (shot, state) => {
    const snap = snapshot(state);
    const playerTotal = snap.player.deckCount + snap.player.discardCount + snap.player.hand.length;
    const opponentTotal = snap.opponent.deckCount + snap.opponent.discardCount + snap.opponent.hand.length;
    rows.push({
      shot,
      player: { deck: snap.player.deckCount, discard: snap.player.discardCount, hand: snap.player.hand.length, total: playerTotal },
      opponent: { deck: snap.opponent.deckCount, discard: snap.opponent.discardCount, hand: snap.opponent.hand.length, total: opponentTotal },
      combined: playerTotal + opponentTotal,
    });
  };
  addRow('01-duel-cover.jpg (Run A round 5 mid-flip)', coverFlipState());
  addRow('03-win.jpg (Run A final)', playRun(RUN_A).state);
  addRow('04-lose.jpg (Run B final)', playRunB().state);
  return rows;
}

// The cover freezes Run A's round 5 at the real mid-flip animation state:
// both plays are committed (cards moved to the discard pile, costs paid)
// but the round has not resolved yet, so Nyawa still reads 11 vs 14 and
// the Cabai + Sambal Super combo is caught mid-flip with its motion trail.
export function coverFlipState() {
  const { state } = playRun(RUN_A, 4);
  startRound(state);
  const commit = (side, play) => {
    const ids = play.sambal ? [play.cardId, 'sambal'] : [play.cardId];
    for (const id of ids) {
      side.hand.splice(side.hand.indexOf(id), 1);
      side.discard.push(id);
    }
    side.coins -= playCost(play);
  };
  const playerPlay = { cardId: 'cabai', sambal: true };
  const opponentPlay = { cardId: 'jahe' };
  commit(state.player, playerPlay);
  commit(state.opponent, opponentPlay);
  state.arena = { player: playerPlay, opponent: opponentPlay };
  state.phase = 'flip';
  state.lastResult = null;
  return state;
}

export function stagedShot(name) {
  if (name === 'duel') {
    const state = coverFlipState();
    return { state, snap: snapshot(state), flip: { player: 0.8, opponent: 0.74 } };
  }
  if (name === 'win') {
    const { state } = playRun(RUN_A);
    return { state, snap: snapshot(state), flip: 1, end: 'win' };
  }
  if (name === 'lose') {
    const { state } = playRunB();
    return { state, snap: snapshot(state), flip: 1, end: 'lose' };
  }
  return null;
}

export { RUN_A, playRun };
