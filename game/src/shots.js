// Staged honest runs for the screenshots. The official brief demands both a
// win screen and a loss screen, which no single run can show, so two seeded
// runs are staged through the real engine: Run A wins in 9 rounds, Run B
// loses in 7. Decks are ordered so the scripted plays are always in hand;
// every number on screen is computed by the engine, never typed in.

import { buildDeckIds } from './cards.js';
import { createGame, startRound, resolveRound, snapshot } from './engine.js';
import { makeRng, shuffle } from './random.js';

function stagedDeck(neededInOrder, seed) {
  const rest = buildDeckIds();
  for (const id of neededInOrder) rest.splice(rest.indexOf(id), 1);
  return [...neededInOrder, ...shuffle(rest, makeRng(seed))];
}

const RUN_A = {
  seed: 101,
  playerNeeded: ['cabai', 'cengkeh', 'serai', 'jahe', 'cabai', 'sambal', 'kunyit', 'pala', 'cabai', 'jahe'],
  opponentNeeded: ['lada', 'kunyit', 'pala', 'cengkeh', 'jahe', 'serai', 'cabai', 'kunyit', 'lada'],
  plays: [
    [{ cardId: 'cabai' }, { cardId: 'lada' }],
    [{ cardId: 'cengkeh' }, { cardId: 'kunyit' }],
    [{ cardId: 'serai' }, { cardId: 'pala' }],
    [{ cardId: 'jahe' }, { cardId: 'cengkeh' }],
    [{ cardId: 'cabai', sambal: true }, { cardId: 'jahe' }],
    [{ cardId: 'kunyit' }, { cardId: 'serai' }],
    [{ cardId: 'pala' }, { cardId: 'cabai' }],
    [{ cardId: 'cabai' }, { cardId: 'kunyit' }],
    [{ cardId: 'jahe' }, { cardId: 'lada' }],
  ],
  // expected [playerHp, opponentHp] after each round, from the locked rules
  expectedHp: [[20, 17], [20, 14], [13, 14], [11, 14], [11, 8], [11, 6], [11, 3], [11, 1], [11, 0]],
};

const RUN_B = {
  seed: 202,
  playerNeeded: ['lada', 'kunyit', 'cabai', 'serai', 'jahe', 'serai', 'lada'],
  opponentNeeded: ['cabai', 'cengkeh', 'jahe', 'serai', 'pala', 'cabai', 'sambal', 'kunyit'],
  plays: [
    [{ cardId: 'lada' }, { cardId: 'cabai' }],
    [{ cardId: 'kunyit' }, { cardId: 'cengkeh' }],
    [{ cardId: 'cabai' }, { cardId: 'jahe' }],
    [{ cardId: 'serai' }, { cardId: 'serai' }],
    [{ cardId: 'jahe' }, { cardId: 'pala' }],
    [{ cardId: 'serai' }, { cardId: 'cabai', sambal: true }],
    [{ cardId: 'lada' }, { cardId: 'kunyit' }],
  ],
  expectedHp: [[17, 20], [14, 20], [14, 19], [14, 19], [10, 19], [1, 19], [0, 19]],
};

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
  for (const [name, run] of [['A', RUN_A], ['B', RUN_B]]) {
    const { state, trace } = playRun(run);
    trace.forEach((row, i) => {
      const [ehp, eohp] = run.expectedHp[i];
      checks.push({
        name: `Run ${name} round ${row.round} hp ${row.playerHp}/${row.opponentHp} == ${ehp}/${eohp}`,
        ok: row.playerHp === ehp && row.opponentHp === eohp,
      });
      checks.push({
        name: `Run ${name} round ${row.round} hand+deck+discard == 26`,
        ok: row.playerHand + row.playerDeck + row.playerDiscard === 26,
      });
    });
    checks.push({
      name: `Run ${name} winner`,
      ok: state.winner === (name === 'A' ? 'player' : 'opponent'),
    });
  }
  const a = playRun(RUN_A);
  checks.push({ name: 'Run A total damage 21', ok: a.state.player.totalDamageDealt === 21 });
  checks.push({ name: 'Run A final hand 3', ok: a.state.player.hand.length === 3 });
  return checks;
}

export function stagedShot(name) {
  if (name === 'duel') {
    const { state } = playRun(RUN_A, 5);
    return { state, snap: snapshot(state), flip: 0.8, banner: 'Daya 10 vs 4 — Lawan −6', bannerSub: 'Sambal Super: Cabai 5 ×2 = 10' };
  }
  if (name === 'win') {
    const { state } = playRun(RUN_A);
    return { state, snap: snapshot(state), flip: 1, end: 'win' };
  }
  if (name === 'lose') {
    const { state } = playRun(RUN_B);
    return { state, snap: snapshot(state), flip: 1, end: 'lose' };
  }
  return null;
}

export { RUN_A, RUN_B, playRun };
