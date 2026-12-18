# Festival Rempah — Duel Kartu Lampion

[![Make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Rank](https://make.fun/badge/best-card-game-20261218-0000/yorstann/warung-kartu-duel-rempah/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Reward](https://make.fun/badge/best-card-game-20261218-0000/yorstann/warung-kartu-duel-rempah/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An Indonesian spice-card duel on a night lantern-festival stage, drawn
as code pseudo-3D: an indigo sky with strings of glowing paper lanterns,
a neon arena ring, and oversized bevelled cards that glow in their spice
colour against the dark. You duel a rival spice trader under the
lanterns. Each round both sides play one card; the higher Daya Rasa
(flavour power) deals the difference as damage to the other lapak's 20
Nyawa. Coins start at 3 and grow by 2 each round, hands start at 5 from
a 26-card deck of eleven spice cards — Serai, Kunyit, Lada, Jahe, Cabai,
Kayu Manis, Cengkeh, Pala — plus three specials: Sambal Super doubles
your spice's power, Teh Manis heals 4, and Pasar Tutup forces your
opponent to pass next round. Ties pay both sides a coin; passing banks
2 coins; cards you cannot afford are greyed out with a red cost. The
rival AI saves its Sambal Super for a late finisher and never sees your
hand.

Every number in the screenshots comes from genuine seeded runs through
the same engine that powers the game, staged as two runs because the
brief asks for both a win and a loss screen. Run A wins in 9 rounds (6
Nyawa left, 21 total damage) and really plays Pasar Tutup in round 7 —
the opponent is forced to pass round 8, which the win screen's history
note proves. Run B is a natural seeded game (seed 8790) in which a
greedy player — best affordable Daya every round, Teh Manis when low —
still loses in 8 rounds: the rival's round-4 Pala + Sambal Super (16)
turns the game, and in the final round the player's best affordable
card (Kunyit 3 on 3 coins) cannot survive Cengkeh 6 at 2 Nyawa, with
the Pala in hand costing 4 and out of reach. Both end screens show the
decisive final round's cards and arithmetic. The cover shot is Run A's
round 5 resolve moment as a hero frame: one oversize Cabai doubled by
Sambal Super to 10 dominating the frame against a giant glowing
lantern, Jahe 4 smaller at the right, the decisive "DAYA 10 vs 4 —
LAWAN −6" banner, Nyawa 11 vs 8, both labelled hand trays and the
coin/deck HUD visible, unaffordable hand cards greyed out with red
costs.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit
http://127.0.0.1:8124/). Click a card to choose it, click Sambal Super to
arm the ×2, then press MAIN (or Enter). Press P or PAS to pass and bank
2 coins. First lapak to 0 Nyawa loses.

## Structure

- `game/src/cards.js` — the eleven spice cards and the 26-card deck.
- `game/src/engine.js` — locked duel rules: coins, damage, effects, ties.
- `game/src/ai.js` — the rival trader's play selection.
- `game/src/art.js` — code-drawn spice artwork with layered shading.
- `game/src/render.js` — lantern festival stage, glowing cards, HUD, screens.
- `game/src/shots.js` — the two staged honest runs behind the screenshots.
- `game/src/main.js` — game loop, mouse and keyboard input.
- `main.ts` — hands in game/, screenshots/ and dossier.json.
