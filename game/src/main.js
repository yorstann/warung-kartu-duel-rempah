// Festival Rempah: Duel Kartu Lampion — game loop and input.
// Module map: cards.js (card data + deck), engine.js (duel state, rules and
// card effects), ai.js (opponent play choice), art.js (spice artwork),
// render.js (table, cards, HUD, screens), shots.js (staged screenshot runs),
// audio.js (synth sound effects), main.js (this file: loop + input).
// Screens: title -> choose a card -> both cards flip -> result banner -> next
// round, until one warung's Nyawa reaches 0. Mouse and keyboard both work.

import { CARDS } from './cards.js';
import { createGame, startRound, resolveRound, snapshot, validatePlay, playCost } from './engine.js';
import { chooseOpponentPlay } from './ai.js';
import { stagedShot } from './shots.js';
import { sfx } from './audio.js';
import {
  W, H, drawTable, drawCard, drawCardBack, drawFlippingCard,
  drawHud, drawBanner, drawButton, drawTitle, drawEndScreen,
  drawHandTray, drawSambalLink, drawCoverBackdrop, drawHeroBanner, rr,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

const ui = {
  screen: 'title',
  state: null,
  selected: -1,
  sambalOn: false,
  hover: -1,
  flipStart: 0,
  revealAt: 0,
  buttons: {},
  staged: null,
  message: '',
};

function newGame(seed = (Date.now() % 100000) + 7) {
  ui.state = createGame({ seed });
  startRound(ui.state);
  ui.screen = 'choose';
  ui.selected = -1;
  ui.sambalOn = false;
  ui.message = 'Pilih kartu rempahmu, lalu tekan MAIN.';
}

function currentPlay() {
  if (ui.selected < 0) return null;
  const id = ui.state.player.hand[ui.selected];
  if (!id) return null;
  return { cardId: id, sambal: ui.sambalOn };
}

function playTurn(play) {
  const state = ui.state;
  const opponentPlay = chooseOpponentPlay(state);
  resolveRound(state, play, opponentPlay);
  ui.screen = 'flipping';
  ui.flipStart = performance.now();
  ui.selected = -1;
  ui.sambalOn = false;
  sfx.flip();
}

function afterFlip() {
  const r = ui.state.lastResult;
  if (r.damageToOpponent > 0) { sfx.hit(); sfx.coin(); }
  if (r.damageToPlayer > 0) sfx.hit();
  if (ui.state.phase === 'over') {
    ui.screen = 'over';
    if (ui.state.winner === 'player') sfx.win(); else sfx.lose();
  } else {
    ui.screen = 'reveal';
    ui.revealAt = performance.now();
  }
}

function nextRound() {
  startRound(ui.state);
  ui.screen = 'choose';
  ui.selected = -1;
  ui.sambalOn = false;
  ui.message = ui.state.player.skipNextRound
    ? 'Pasar Tutup! Kamu terpaksa pas ronde ini.'
    : 'Pilih kartu rempahmu, lalu tekan MAIN.';
}

// ---- layout ---------------------------------------------------------------

const HAND_CARD = { w: 140, h: 170, y: 540 };
const ARENA = { w: 176, h: 252, y: 252 };

function handLayout(count) {
  const gap = Math.min(150, (980 - HAND_CARD.w) / Math.max(1, count - 1 || 1));
  const total = HAND_CARD.w + gap * (count - 1);
  const x0 = W / 2 - total / 2;
  return Array.from({ length: count }, (_, i) => ({ x: x0 + i * gap, y: HAND_CARD.y, w: HAND_CARD.w, h: HAND_CARD.h }));
}

function opponentHandLayout(count) {
  const w = 66, h = 92;
  const gap = Math.min(76, (640 - w) / Math.max(1, count - 1 || 1));
  const total = w + gap * (count - 1);
  const x0 = W / 2 - total / 2;
  return Array.from({ length: count }, (_, i) => ({ x: x0 + i * gap, y: 104, w, h: 90 }));
}

// Oversized hero layout for the cover shot: arena cards dominate the frame
// so the combo reads in one second at thumbnail size.
function coverArenaLayout() {
  const w = 192, h = 266, y = 222;
  return {
    w, h, y,
    player: { x: 466, y, w, h },
    opponent: { x: 670, y, w, h },
  };
}

function arenaLayout() {
  return {
    w: ARENA.w, h: ARENA.h, y: ARENA.y,
    player: { x: W / 2 - ARENA.w - 6, y: ARENA.y, w: ARENA.w, h: ARENA.h },
    opponent: { x: W / 2 + 6, y: ARENA.y, w: ARENA.w, h: ARENA.h },
  };
}

// Sambal Super stands beside its spice at full duel height so the combo
// reads at thumbnail size.
function sambalBox(arenaBox, side) {
  return side === 'player'
    ? { x: arenaBox.x - arenaBox.w - 14, y: arenaBox.y, w: arenaBox.w, h: arenaBox.h }
    : { x: arenaBox.x + arenaBox.w + 14, y: arenaBox.y, w: arenaBox.w, h: arenaBox.h };
}

// ---- drawing --------------------------------------------------------------

function resultBannerText(r) {
  if (r.tie) return { text: `Daya ${r.pPower} vs ${r.oPower} — Seri!`, sub: 'Tidak ada damage. Kedua pihak +1 koin.' };
  if (r.damageToOpponent > 0) return { text: `Daya ${r.pPower} vs ${r.oPower} — Lawan −${r.damageToOpponent}`, sub: 'Nyawa Lapak lawan berkurang.' };
  return { text: `Daya ${r.pPower} vs ${r.oPower} — Kamu −${r.damageToPlayer}`, sub: 'Nyawa Lapakmu berkurang.' };
}

function playedCount(snap) {
  const a = snap.arena;
  if (!a) return 0;
  return (a.player.cardId ? 1 : 0) + (a.player.sambal ? 1 : 0);
}

function handLabel(snap) {
  const played = playedCount(snap);
  const base = `TANGANMU · ${snap.player.hand.length} KARTU`;
  return played ? `${base} · ${played} DIMAINKAN DI ARENA` : base;
}

function drawZoneLabels(ctx, snap) {
  // opponent hand tray + label
  const backs = opponentHandLayout(snap.opponent.hand.length);
  drawHandTray(ctx, backs, `TANGAN LAWAN · ${snap.opponent.hand.length} KARTU`, '#ff5aa0');
  backs.forEach((b) => drawCardBack(ctx, b.x, b.y, b.w, b.h));
  // arena chip
  ctx.save();
  ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
  const label = 'ARENA';
  const tw = ctx.measureText(label).width + 24;
  rr(ctx, 992 - tw / 2, 362, tw, 24, 8);
  ctx.fillStyle = 'rgba(8,8,36,0.85)';
  ctx.fill();
  ctx.strokeStyle = '#37e0c8';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#a8fff2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 992, 375);
  ctx.restore();
}

function drawPlayScreen(now) {
  const state = ui.state;
  const snap = snapshot(state);
  drawTable(ctx, now, ui.screen === 'over' && state.winner === 'opponent');
  drawHud(ctx, snap);

  // opponent hand as card backs in a labelled tray, arena chip
  drawZoneLabels(ctx, snap);

  const arena = arenaLayout();
  ctx.save();
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe98a';
  ctx.fillText('KARTUMU', arena.player.x + ARENA.w / 2, arena.y - 12);
  ctx.fillText('KARTU LAWAN', arena.opponent.x + ARENA.w / 2, arena.y - 12);
  ctx.restore();

  if (ui.screen === 'choose') {
    // preview the selected card in the arena slot
    const play = currentPlay();
    if (play) {
      drawCard(ctx, play.cardId, arena.player.x, arena.player.y, ARENA.w, ARENA.h, { lift: 10, doubled: play.sambal });
      if (play.sambal) { const sb = sambalBox(arena.player, 'player'); drawCard(ctx, 'sambal', sb.x, sb.y, sb.w, sb.h, { lift: 6 }); }
    } else {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,230,170,0.5)';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(arena.player.x, arena.player.y, ARENA.w, ARENA.h, 13);
      ctx.stroke();
      ctx.restore();
    }
    drawCardBack(ctx, arena.opponent.x, arena.opponent.y, ARENA.w, ARENA.h);
    drawBanner(ctx, `Ronde ${snap.round} — giliranmu`, ui.message);
  }

  if (ui.screen === 'flipping' || ui.screen === 'reveal' || ui.screen === 'over') {
    const a = state.arena;
    const progress = ui.screen === 'flipping' ? Math.min(1, (now - ui.flipStart) / 650) : 1;
    if (a.player.cardId) {
      drawFlippingCard(ctx, a.player.cardId, arena.player.x, arena.player.y, ARENA.w, ARENA.h, progress, { doubled: a.player.sambal });
      if (a.player.sambal && progress > 0.5) { const sb = sambalBox(arena.player, 'player'); drawCard(ctx, 'sambal', sb.x, sb.y, sb.w, sb.h, { lift: 6 }); drawSambalLink(ctx, sb, arena.player, CARDS[a.player.cardId].power * 2); }
    } else {
      drawPassToken(arena.player, a.player.forced);
    }
    if (a.opponent.cardId) {
      drawFlippingCard(ctx, a.opponent.cardId, arena.opponent.x, arena.opponent.y, ARENA.w, ARENA.h, progress, { doubled: a.opponent.sambal });
      if (a.opponent.sambal && progress > 0.5) { const sb = sambalBox(arena.opponent, 'opponent'); drawCard(ctx, 'sambal', sb.x, sb.y, sb.w, sb.h, { lift: 6 }); drawSambalLink(ctx, arena.opponent, sb, CARDS[a.opponent.cardId].power * 2); }
    } else {
      drawPassToken(arena.opponent, a.opponent.forced);
    }
    if (ui.screen === 'flipping' && progress >= 1) afterFlip();
    if (ui.screen === 'reveal' || ui.screen === 'over') {
      const b = resultBannerText(state.lastResult);
      drawBanner(ctx, b.text, b.sub);
    }
  }

  // player hand
  const layout = handLayout(snap.player.hand.length);
  snap.player.hand.forEach((id, i) => {
    const b = layout[i];
    const affordable = CARDS[id].cost <= snap.player.coins;
    const isSambalCard = id === 'sambal';
    drawCard(ctx, id, b.x, b.y, b.w, b.h, {
      lift: i === ui.selected ? 22 : i === ui.hover ? 10 : 0,
      selected: i === ui.selected || (isSambalCard && ui.sambalOn),
      dim: !affordable,
    });
  });

  // buttons
  ui.buttons = {};
  if (ui.screen === 'choose') {
    const play = currentPlay();
    const canPlay = play && validatePlay(state, state.player, play).ok;
    const cost = play ? playCost(play) : 0;
    ui.buttons.main = drawButton(ctx, 1026, 536, 224, 54, play ? `MAIN · ${cost} koin` : 'MAIN', { primary: true, disabled: !canPlay });
    ui.buttons.pass = drawButton(ctx, 1026, 602, 224, 54, 'PAS · +2 koin', {});
    ctx.save();
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#f7e3b0';
    ctx.textAlign = 'left';
    ctx.fillText('Klik kartu · Sambal Super = ×2', 28, 700);
    ctx.fillText('Enter = MAIN · P = PAS', 28, 676);
    ctx.restore();
  }
  if (ui.screen === 'reveal') {
    ui.buttons.next = drawButton(ctx, 1026, 536, 224, 54, 'RONDE BERIKUTNYA', { primary: true });
  }
  if (ui.screen === 'over') {
    drawEndScreen(ctx, snap, state.winner === 'player');
    ui.buttons.again = { x: W / 2 - 140, y: 544, w: 280, h: 48 };
  }
}

function drawPassToken(box, forced) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 13);
  ctx.fillStyle = 'rgba(24,12,2,0.75)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,170,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f7e3b0';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(forced ? 'PASAR TUTUP' : 'PAS', box.x + box.w / 2, box.y + box.h / 2 - 14);
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  ctx.fillText('Daya 0 · +2 koin', box.x + box.w / 2, box.y + box.h / 2 + 18);
  ctx.restore();
}

function drawStaged(now) {
  const staged = ui.staged;
  if (!staged) { drawTitle(ctx, now); return; }
  ui.state = staged.state;
  const snap = staged.snap;
  drawTable(ctx, now, staged.end === 'lose');
  if (staged.hero) drawCoverBackdrop(ctx);
  drawHud(ctx, snap);
  drawZoneLabels(ctx, snap);
  const a = staged.state.arena;
  if (staged.hero && a) {
    // Hero cover: one oversize Cabai + Sambal Super combo dominating the
    // frame against a giant lantern, Jahe smaller at the right, decisive
    // result banner — built to win the 320x180 thumbnail in one second.
    const heroBox = { x: 240, y: 114, w: 240, h: 320 };
    const sambalHero = { x: 130, y: 160, w: 210, h: 300 };
    const jaheBox = { x: 840, y: 250, w: 190, h: 272 };
    ctx.save();
    ctx.translate(sambalHero.x + sambalHero.w / 2, sambalHero.y + sambalHero.h / 2);
    ctx.rotate(-0.1);
    drawCard(ctx, 'sambal', -sambalHero.w / 2, -sambalHero.h / 2, sambalHero.w, sambalHero.h, { lift: 6 });
    ctx.restore();
    drawCard(ctx, a.player.cardId, heroBox.x, heroBox.y, heroBox.w, heroBox.h, { lift: 14, doubled: true });
    drawSambalLink(ctx, sambalHero, heroBox, 10);
    ctx.save();
    ctx.translate(jaheBox.x + jaheBox.w / 2, jaheBox.y + jaheBox.h / 2);
    ctx.rotate(0.05);
    drawCard(ctx, a.opponent.cardId, -jaheBox.w / 2, -jaheBox.h / 2, jaheBox.w, jaheBox.h, { lift: 6 });
    ctx.restore();
    ctx.save();
    ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe98a';
    ctx.fillText('KARTUMU', heroBox.x + heroBox.w / 2, heroBox.y - 14);
    ctx.fillText('KARTU LAWAN', jaheBox.x + jaheBox.w / 2, jaheBox.y - 14);
    ctx.restore();
  } else if (a) {
    const arena = arenaLayout();
    ctx.save();
    ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe98a';
    ctx.fillText('KARTUMU', arena.player.x + arena.w / 2, arena.y - 12);
    ctx.fillText('KARTU LAWAN', arena.opponent.x + arena.w / 2, arena.y - 12);
    ctx.restore();
    if (a.player.cardId) {
      drawCard(ctx, a.player.cardId, arena.player.x, arena.player.y, ARENA.w, ARENA.h, { lift: 8, doubled: a.player.sambal });
      if (a.player.sambal) { const sb = sambalBox(arena.player, 'player'); drawCard(ctx, 'sambal', sb.x, sb.y, sb.w, sb.h, { lift: 6 }); drawSambalLink(ctx, sb, arena.player, (snap.lastResult?.pPower ?? CARDS[a.player.cardId].power * 2)); }
    }
    if (a.opponent.cardId) {
      drawFlippingCard(ctx, a.opponent.cardId, arena.opponent.x, arena.opponent.y, ARENA.w, ARENA.h, staged.flip ?? 1, { doubled: a.opponent.sambal });
    }
  }
  if (staged.hero) drawHeroBanner(ctx, 'DAYA 10 vs 4', 'LAWAN −6 NYAWA', 'Sambal Super: Cabai 5 × 2 = 10');
  if (staged.banner) drawBanner(ctx, staged.banner, staged.bannerSub);
  const stagedBoxes = handLayout(snap.player.hand.length);
  drawHandTray(ctx, stagedBoxes, handLabel(snap), '#37e0c8');
  stagedBoxes.forEach((b, i) => {
    const id = snap.player.hand[i];
    drawCard(ctx, id, b.x, b.y, b.w, b.h, { dim: CARDS[id].cost > snap.player.coins });
  });
  if (staged.end) drawEndScreen(ctx, snap, staged.end === 'win');
}

function frame(now) {
  if (shotName) {
    if (shotName === 'cover') drawTitle(ctx, now);
    else drawStaged(now);
  } else if (ui.screen === 'title') {
    drawTitle(ctx, now);
    ui.buttons = { start: { x: W / 2 - 150, y: 560, w: 300, h: 64 } };
  } else {
    drawPlayScreen(now);
  }
  requestAnimationFrame(frame);
}

// ---- input ----------------------------------------------------------------

function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (W / rect.width),
    y: (evt.clientY - rect.top) * (H / rect.height),
  };
}

function inBox(p, b) {
  return b && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}

function pickCard(index) {
  const hand = ui.state.player.hand;
  const id = hand[index];
  if (!id) return;
  sfx.pick();
  if (id === 'sambal') {
    ui.sambalOn = !ui.sambalOn;
    ui.message = ui.sambalOn ? 'Sambal Super siap: daya rempahmu ×2.' : 'Sambal Super dibatalkan.';
    return;
  }
  ui.selected = index;
  const play = currentPlay();
  const v = validatePlay(ui.state, ui.state.player, play);
  ui.message = v.ok
    ? `${CARDS[id].name}: Daya ${CARDS[id].power}${ui.sambalOn ? ' ×2' : ''}, biaya ${playCost(play)} koin.`
    : v.reason;
}

canvas.addEventListener('mousemove', (evt) => {
  if (ui.screen !== 'choose' || !ui.state) return;
  const p = canvasPos(evt);
  const layout = handLayout(ui.state.player.hand.length);
  ui.hover = layout.findIndex((b) => inBox(p, b));
});

canvas.addEventListener('click', (evt) => {
  const p = canvasPos(evt);
  if (ui.screen === 'title' && inBox(p, ui.buttons.start)) { newGame(); return; }
  if (ui.screen === 'over' && inBox(p, ui.buttons.again)) { newGame(); return; }
  if (ui.screen === 'reveal' && inBox(p, ui.buttons.next)) { nextRound(); return; }
  if (ui.screen !== 'choose') return;
  if (inBox(p, ui.buttons.main)) {
    const play = currentPlay();
    if (play && validatePlay(ui.state, ui.state.player, play).ok) playTurn(play);
    return;
  }
  if (inBox(p, ui.buttons.pass)) { playTurn({ cardId: null, sambal: false }); return; }
  const layout = handLayout(ui.state.player.hand.length);
  const idx = layout.findIndex((b) => inBox(p, b));
  if (idx >= 0) pickCard(idx);
});

window.addEventListener('keydown', (evt) => {
  if (ui.screen === 'title' && (evt.key === 'Enter' || evt.key === ' ')) { newGame(); return; }
  if (ui.screen === 'over' && evt.key === 'Enter') { newGame(); return; }
  if (ui.screen === 'reveal' && evt.key === 'Enter') { nextRound(); return; }
  if (ui.screen !== 'choose') return;
  if (evt.key === 'Enter') {
    const play = currentPlay();
    if (play && validatePlay(ui.state, ui.state.player, play).ok) playTurn(play);
  } else if (evt.key.toLowerCase() === 'p') {
    playTurn({ cardId: null, sambal: false });
  } else if (/^[1-9]$/.test(evt.key)) {
    pickCard(Number(evt.key) - 1);
  }
});

if (shotName && shotName !== 'cover') ui.staged = stagedShot(shotName);
requestAnimationFrame(frame);
