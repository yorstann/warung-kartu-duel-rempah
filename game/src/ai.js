// Opponent AI: a rival spice trader. It never sees the player's hand; it
// scores only its own legal plays and gets more aggressive in later rounds,
// saving Sambal Super for a big swing when it can afford the combo.

import { CARDS } from './cards.js';
import { legalPlays, playCost, playPower } from './engine.js';

export function chooseOpponentPlay(state) {
  const side = state.opponent;
  if (side.skipNextRound) return { cardId: null, sambal: false, forced: true };
  const plays = legalPlays(state, side);
  const lateGame = state.round >= 6;
  const playerLow = state.player.hp <= 8;

  let best = plays[0];
  let bestScore = -Infinity;
  for (const play of plays) {
    const power = playPower(play);
    const cost = playCost(play);
    let score = power * 2 - cost * 0.4 + state.rng() * 1.2;
    if (!play.cardId) score = side.coins <= 1 ? 2.5 : -1; // pass to save up when broke
    if (play.cardId) {
      const effect = CARDS[play.cardId].effect;
      if (effect === 'heal') score += side.hp <= 10 ? 5 : -3;
      if (effect === 'skip') score += lateGame ? 3 : 0.5;
      if (effect === 'draw') score += 1.2;
      if (effect === 'coin') score += 0.8;
      if (effect === 'nextcoin') score += 0.6;
    }
    if (play.sambal) score += playerLow || lateGame ? 4 : -2.5; // hold the sambal for a finisher
    if (score > bestScore) { bestScore = score; best = play; }
  }
  return best;
}
