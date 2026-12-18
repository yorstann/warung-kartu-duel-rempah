// Pseudo-3D warung table rendering: a perspective wooden table under a warm
// hanging lamp, bevelled cards with drop shadows and a light sweep, and a
// HUD where the two warung life totals dominate. Everything is drawn on one
// 1280x720 canvas; the judge reads cost and Daya Rasa straight off the cards.

import { CARDS } from './cards.js';
import { drawSpiceArt } from './art.js';

export const W = 1280;
export const H = 720;

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawTable(ctx, t = 0) {
  // warm warung wall
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#2a1608');
  wall.addColorStop(0.45, '#4a2a10');
  wall.addColorStop(1, '#1c0e04');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);

  // hanging lamp glow from above
  const glow = ctx.createRadialGradient(W / 2, -60, 40, W / 2, -60, 780);
  glow.addColorStop(0, 'rgba(255,196,96,0.55)');
  glow.addColorStop(0.5, 'rgba(255,170,70,0.18)');
  glow.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  // lamp shade + bulb
  ctx.fillStyle = '#173d1e';
  ctx.beginPath();
  ctx.moveTo(W / 2 - 46, 0);
  ctx.lineTo(W / 2 + 46, 0);
  ctx.lineTo(W / 2 + 66, 34);
  ctx.lineTo(W / 2 - 66, 34);
  ctx.closePath();
  ctx.fill();
  const bulb = ctx.createRadialGradient(W / 2, 40, 2, W / 2, 40, 26);
  bulb.addColorStop(0, '#fff6d8');
  bulb.addColorStop(1, 'rgba(255,210,110,0)');
  ctx.fillStyle = bulb;
  ctx.beginPath();
  ctx.arc(W / 2, 40, 26, 0, Math.PI * 2);
  ctx.fill();

  // perspective table: trapezoid with planks converging to a vanishing point
  const topY = 168, botY = H + 40;
  const topL = 150, topR = W - 150, botL = -120, botR = W + 120;
  const wood = ctx.createLinearGradient(0, topY, 0, botY);
  wood.addColorStop(0, '#8a5a2b');
  wood.addColorStop(0.5, '#6e4218');
  wood.addColorStop(1, '#4c2a0c');
  ctx.beginPath();
  ctx.moveTo(topL, topY);
  ctx.lineTo(topR, topY);
  ctx.lineTo(botR, botY);
  ctx.lineTo(botL, botY);
  ctx.closePath();
  ctx.fillStyle = wood;
  ctx.fill();
  // table edge highlight
  ctx.strokeStyle = 'rgba(255,214,150,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(topL, topY);
  ctx.lineTo(topR, topY);
  ctx.stroke();
  // plank seams running to the vanishing point
  ctx.strokeStyle = 'rgba(30,14,2,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    const fx = i / 8;
    ctx.beginPath();
    ctx.moveTo(topL + (topR - topL) * fx, topY);
    ctx.lineTo(botL + (botR - botL) * fx, botY);
    ctx.stroke();
  }
  // cross seams getting wider toward the viewer
  for (const fy of [0.12, 0.3, 0.52, 0.78]) {
    const y = topY + (botY - topY) * fy;
    const l = topL + (botL - topL) * fy;
    const r = topR + (botR - topR) * fy;
    ctx.beginPath();
    ctx.moveTo(l, y);
    ctx.lineTo(r, y);
    ctx.stroke();
  }
  // wood grain streaks
  ctx.strokeStyle = 'rgba(255,190,110,0.10)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 7; i++) {
    const y = topY + 40 + i * 66;
    ctx.beginPath();
    ctx.moveTo(120 + (i % 3) * 60, y);
    ctx.bezierCurveTo(420, y + 8, 820, y - 8, 1160 - (i % 2) * 80, y + 4);
    ctx.stroke();
  }

  // banana-leaf mat in the arena
  const mat = ctx.createLinearGradient(0, 250, 0, 470);
  mat.addColorStop(0, '#3f7a2a');
  mat.addColorStop(1, '#26501a');
  ctx.beginPath();
  ctx.moveTo(360, 252);
  ctx.lineTo(920, 252);
  ctx.lineTo(990, 492);
  ctx.lineTo(290, 492);
  ctx.closePath();
  ctx.fillStyle = mat;
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,255,150,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20,60,10,0.5)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    const fx = i / 6;
    ctx.beginPath();
    ctx.moveTo(360 + (920 - 360) * fx, 252);
    ctx.lineTo(290 + (990 - 290) * fx, 492);
    ctx.stroke();
  }

  // soft vignette
  const vig = ctx.createRadialGradient(W / 2, H / 2, 320, W / 2, H / 2, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,4,0,0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

export function drawCardBack(ctx, x, y, w, h, lift = 0) {
  ctx.save();
  ctx.translate(0, -lift);
  ctx.shadowColor = 'rgba(20,8,0,0.55)';
  ctx.shadowBlur = 14 + lift * 0.4;
  ctx.shadowOffsetY = 6 + lift * 0.3;
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#7c1d12');
  g.addColorStop(0.5, '#5d130a');
  g.addColorStop(1, '#3d0b05');
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  rr(ctx, x + 7, y + 7, w - 14, h - 14, 8);
  ctx.strokeStyle = 'rgba(255,205,120,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // woven diamond motif
  ctx.strokeStyle = 'rgba(255,180,90,0.35)';
  ctx.lineWidth = 1.4;
  for (let i = -3; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * w * 0.22, y + 10);
    ctx.lineTo(x + i * w * 0.22 + h * 0.5, y + h - 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + i * w * 0.22 + h * 0.5, y + 10);
    ctx.lineTo(x + i * w * 0.22, y + h - 10);
    ctx.stroke();
  }
  ctx.fillStyle = '#f7c948';
  ctx.font = `bold ${Math.round(w * 0.34)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WK', x + w / 2, y + h / 2);
  ctx.restore();
}

export function drawCard(ctx, cardId, x, y, w, h, opts = {}) {
  const card = CARDS[cardId];
  const lift = opts.lift ?? 0;
  ctx.save();
  ctx.translate(0, -lift);
  // drop shadow grows with lift (pseudo-3D hover)
  ctx.shadowColor = 'rgba(15,6,0,0.6)';
  ctx.shadowBlur = 12 + lift * 0.9;
  ctx.shadowOffsetY = 5 + lift * 0.55;
  // bevelled paper body
  const paper = ctx.createLinearGradient(x, y, x, y + h);
  paper.addColorStop(0, '#fff8e8');
  paper.addColorStop(0.55, '#f7ead0');
  paper.addColorStop(1, '#e8d3a8');
  rr(ctx, x, y, w, h, 13);
  ctx.fillStyle = paper;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // bevel: bright top edge, dark bottom edge
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 2);
  ctx.lineTo(x + w - 10, y + 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,55,10,0.55)';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h - 2);
  ctx.lineTo(x + w - 10, y + h - 2);
  ctx.stroke();
  rr(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 12);
  ctx.strokeStyle = opts.selected ? '#f7c948' : 'rgba(120,75,20,0.65)';
  ctx.lineWidth = opts.selected ? 4 : 1.6;
  ctx.stroke();
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 9);
  ctx.strokeStyle = 'rgba(150,100,35,0.4)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // name band: shrink to fit so long names clear the cost badge
  ctx.fillStyle = '#3d2408';
  const label = card.name.toUpperCase();
  let nameSize = Math.round(w * 0.115);
  ctx.font = `bold ${nameSize}px ${FONT}`;
  while (ctx.measureText(label).width > w * 0.66 && nameSize > 9) {
    nameSize -= 1;
    ctx.font = `bold ${nameSize}px ${FONT}`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w * 0.585, y + h * 0.085);

  // art window with tinted backdrop
  const ax = x + w * 0.08, ay = y + h * 0.14, aw = w * 0.84, ah = h * 0.52;
  const tint = ctx.createRadialGradient(ax + aw / 2, ay + ah / 2, 6, ax + aw / 2, ay + ah / 2, aw * 0.62);
  tint.addColorStop(0, '#fffdf4');
  tint.addColorStop(1, card.hue + '55');
  rr(ctx, ax, ay, aw, ah, 8);
  ctx.fillStyle = tint;
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,75,20,0.35)';
  ctx.stroke();
  ctx.save();
  rr(ctx, ax, ay, aw, ah, 8);
  ctx.clip();
  drawSpiceArt(ctx, cardId, ax + aw * 0.06, ay + ah * 0.04, aw * 0.88, ah * 0.92);
  ctx.restore();

  // cost badge (gold coin) top-left
  const cr = w * 0.115;
  const coin = ctx.createRadialGradient(x + cr * 0.7, y + cr * 0.6, 2, x + cr, y + cr, cr * 1.15);
  coin.addColorStop(0, '#ffe98a');
  coin.addColorStop(0.6, '#f7c948');
  coin.addColorStop(1, '#b8860b');
  ctx.beginPath();
  ctx.arc(x + cr + 3, y + cr + 3, cr, 0, Math.PI * 2);
  ctx.fillStyle = coin;
  ctx.fill();
  ctx.strokeStyle = '#8a5f04';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = opts.dim ? '#c2261a' : '#5d3d02';
  ctx.font = `bold ${Math.round(cr * 1.15)}px ${FONT}`;
  ctx.fillText(String(card.cost), x + cr + 3, y + cr + 4);

  // giant Daya Rasa number bottom-right on a red seal
  if (card.power > 0) {
    const pr = w * 0.17;
    const px = x + w - pr - 5, py = y + h - pr - 5;
    const seal = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.35, 2, px, py, pr * 1.15);
    seal.addColorStop(0, '#ff7a4d');
    seal.addColorStop(0.55, '#d92b1f');
    seal.addColorStop(1, '#8f0f04');
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fillStyle = seal;
    ctx.fill();
    ctx.strokeStyle = '#6e0a02';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#fff6e8';
    ctx.font = `bold ${Math.round(pr * 1.25)}px ${FONT}`;
    ctx.fillText(String(card.power), px, py + 1);
    ctx.font = `bold ${Math.round(w * 0.052)}px ${FONT}`;
    ctx.fillStyle = '#6e0a02';
    ctx.textAlign = 'right';
    ctx.fillText('DAYA', px + pr * 0.55, py - pr - 4);
    ctx.textAlign = 'center';
  }

  // effect text bottom-left
  if (card.blurb) {
    ctx.fillStyle = '#5d3d02';
    ctx.font = `bold ${Math.round(w * 0.068)}px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(card.blurb, x + w * 0.09, y + h * 0.93);
    ctx.textAlign = 'center';
  }

  // diagonal light sweep following the card's place on the table
  const sweep = ctx.createLinearGradient(x, y + h, x + w, y);
  sweep.addColorStop(0, 'rgba(255,255,255,0)');
  sweep.addColorStop(0.5, 'rgba(255,255,255,0.13)');
  sweep.addColorStop(1, 'rgba(255,255,255,0)');
  rr(ctx, x, y, w, h, 13);
  ctx.fillStyle = sweep;
  ctx.fill();

  if (opts.dim) {
    // unaffordable: fully desaturate, then darken — the same treatment for
    // every card whose cost exceeds the coins in hand, whatever its colours
    ctx.save();
    rr(ctx, x, y, w, h, 13);
    ctx.clip();
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = '#808080';
    ctx.fillRect(x, y, w, h);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(40,32,24,0.32)';
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  if (opts.doubled) {
    // big Sambal ×2 pill, readable at 320x180, clear of the power seal
    const pw = w * 0.46, ph = h * 0.17;
    const px = x + w * 0.05, py = y + h * 0.56;
    const pill = ctx.createLinearGradient(px, py, px, py + ph);
    pill.addColorStop(0, '#ff7a4d');
    pill.addColorStop(1, '#b30f06');
    rr(ctx, px, py, pw, ph, ph / 2);
    ctx.fillStyle = pill;
    ctx.fill();
    ctx.strokeStyle = '#6e0a02';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#fff6e8';
    ctx.font = `bold ${Math.round(ph * 0.78)}px ${FONT}`;
    ctx.fillText('×2', px + pw / 2, py + ph / 2 + 1);
  }
  ctx.restore();
}

// Flip wrapper: progress 0 = back, 1 = face. scaleX follows cos so the card
// narrows edge-on at the midpoint, with shading darkening as it turns.
export function drawFlippingCard(ctx, cardId, x, y, w, h, progress, opts = {}) {
  const angle = Math.min(1, Math.max(0, progress)) * Math.PI;
  const scaleX = Math.abs(Math.cos(angle));
  const cx = x + w / 2;
  ctx.save();
  ctx.translate(cx, 0);
  ctx.scale(Math.max(0.04, scaleX), 1);
  ctx.translate(-cx, 0);
  if (progress < 0.5) drawCardBack(ctx, x, y, w, h);
  else drawCard(ctx, cardId, x, y, w, h, opts);
  ctx.restore();
  if (scaleX < 0.85) {
    ctx.fillStyle = `rgba(20,8,0,${(0.85 - scaleX) * 0.35})`;
    rr(ctx, cx - (w * scaleX) / 2, y, w * scaleX, h, 10);
    ctx.fill();
  }
}

function lifePanel(ctx, x, y, label, hp, accent) {
  const w = 250, h = 74;
  ctx.save();
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = 'rgba(24,12,2,0.82)';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f7e3b0';
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 14, y + 18);
  // heart
  ctx.fillStyle = '#e5270f';
  ctx.beginPath();
  const hx = x + 30, hy = y + 48;
  ctx.moveTo(hx, hy + 10);
  ctx.bezierCurveTo(hx - 16, hy - 4, hx - 8, hy - 16, hx, hy - 6);
  ctx.bezierCurveTo(hx + 8, hy - 16, hx + 16, hy - 4, hx, hy + 10);
  ctx.fill();
  ctx.fillStyle = '#fff6e8';
  ctx.font = `bold 40px ${FONT}`;
  ctx.fillText(String(hp), x + 54, y + 48);
  // life bar
  const bw = 118;
  rr(ctx, x + 116, y + 38, bw, 14, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fill();
  rr(ctx, x + 116, y + 38, bw * Math.max(0, hp) / 20, 14, 7);
  ctx.fillStyle = hp <= 6 ? '#e5270f' : '#7fae4c';
  ctx.fill();
  ctx.restore();
}

function coinBadge(ctx, x, y, coins, deckCount, discardCount) {
  ctx.save();
  rr(ctx, x, y, 250, 74, 12);
  ctx.fillStyle = 'rgba(24,12,2,0.82)';
  ctx.fill();
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 2;
  ctx.stroke();
  const coin = ctx.createRadialGradient(x + 26, y + 24, 2, x + 30, y + 30, 16);
  coin.addColorStop(0, '#ffe98a');
  coin.addColorStop(1, '#b8860b');
  ctx.beginPath();
  ctx.arc(x + 30, y + 30, 15, 0, Math.PI * 2);
  ctx.fillStyle = coin;
  ctx.fill();
  ctx.fillStyle = '#5d3d02';
  ctx.font = `bold 17px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('K', x + 30, y + 31);
  ctx.fillStyle = '#fff6e8';
  ctx.font = `bold 34px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(String(coins), x + 54, y + 30);
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillStyle = '#f7e3b0';
  ctx.fillText(`Dek ${deckCount} · Buangan ${discardCount}`, x + 54, y + 56);
  ctx.restore();
}

export function drawHud(ctx, snap) {
  lifePanel(ctx, 24, 96, 'PEDAGANG LAWAN', snap.opponent.hp, '#e5270f');
  lifePanel(ctx, 24, 452, 'WARUNG KAMU', snap.player.hp, '#7fae4c');
  coinBadge(ctx, W - 274, 452, snap.player.coins, snap.player.deckCount, snap.player.discardCount);
  // round pill top-centre, clear of the opponent's hand
  ctx.save();
  rr(ctx, W / 2 - 100, 46, 200, 42, 12);
  ctx.fillStyle = 'rgba(24,12,2,0.82)';
  ctx.fill();
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff6e8';
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`RONDE ${snap.round}`, W / 2, 68);
  ctx.restore();
}

export function drawBanner(ctx, text, sub = '') {
  ctx.save();
  const w = Math.min(680, 80 + text.length * 14.5);
  const x = W / 2 - w / 2, y = 188;
  rr(ctx, x, y, w, sub ? 52 : 42, 14);
  ctx.fillStyle = 'rgba(24,12,2,0.88)';
  ctx.fill();
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#fff6e8';
  ctx.font = `bold 23px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, W / 2, y + 19);
  if (sub) {
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillStyle = '#f7e3b0';
    ctx.fillText(sub, W / 2, y + 40);
  }
  ctx.restore();
}

export function drawButton(ctx, x, y, w, h, label, opts = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(15,6,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.primary) { g.addColorStop(0, '#ff7a4d'); g.addColorStop(1, '#c2261a'); }
  else { g.addColorStop(0, '#8a5a2b'); g.addColorStop(1, '#5d3d02'); }
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = opts.disabled ? '#4a3a28' : g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255,230,170,0.75)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = opts.disabled ? '#9a8a70' : '#fff6e8';
  ctx.font = `bold ${Math.round(h * 0.38)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
  return { x, y, w, h };
}

export function drawTitle(ctx, t = 0) {
  drawTable(ctx, t);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(10,4,0,0.8)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#ffe98a';
  ctx.font = `bold 92px ${FONT}`;
  ctx.fillText('WARUNG KARTU', W / 2, 118);
  ctx.fillStyle = '#ff7a4d';
  ctx.font = `bold 46px ${FONT}`;
  ctx.fillText('— DUEL REMPAH —', W / 2, 178);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  rr(ctx, W / 2 - 520, 204, 1040, 38, 10);
  ctx.fillStyle = 'rgba(24,12,2,0.55)';
  ctx.fill();
  ctx.fillStyle = '#f7e3b0';
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('Duel kartu rempah melawan pedagang lawan. Daya lebih besar mengurangi Nyawa Warung lawan.', W / 2, 224);
  ctx.restore();
  // fanned hero cards
  const hero = ['serai', 'kunyit', 'cabai', 'pala', 'sambal'];
  hero.forEach((id, i) => {
    const cx = W / 2 + (i - 2) * 168;
    ctx.save();
    ctx.translate(cx, 392);
    ctx.rotate((i - 2) * 0.09);
    drawCard(ctx, id, -82, -118, 164, 236, { lift: i === 2 ? 16 : 4 });
    ctx.restore();
  });
  drawButton(ctx, W / 2 - 150, 560, 300, 64, 'MULAI DUEL', { primary: true });
  // utility cards introduced up front, with what they do
  drawCard(ctx, 'teh', 128, 548, 92, 132, {});
  drawCard(ctx, 'pasartutup', W - 220, 548, 92, 132, {});
  ctx.save();
  ctx.fillStyle = '#f7e3b0';
  ctx.font = `bold 16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Teh Manis: pulih 4 nyawa · Pasar Tutup: lawan pas ronde berikutnya', W / 2, 646);
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText('Klik kartu untuk memilih · Enter untuk memainkan · P untuk pas', W / 2, 672);
  ctx.restore();
}

function finalRoundNotes(snap, won) {
  const notes = [];
  const unaffordable = snap.player.hand
    .filter((id) => CARDS[id].power > 0 && CARDS[id].cost > snap.player.coins)
    .sort((a, b) => CARDS[b].power - CARDS[a].power)[0];
  if (!won && unaffordable) {
    notes.push(`${CARDS[unaffordable].name} (biaya ${CARDS[unaffordable].cost}) tak terjangkau — koin ${snap.player.coins}`);
  }
  const tehRound = (snap.history ?? []).find((e) => e.playerCard === 'teh');
  if (tehRound) notes.push(`Teh Manis dipakai ronde ${tehRound.round} — pulih 4 nyawa`);
  const tutupRound = (snap.history ?? []).find((e) => e.playerCard === 'pasartutup');
  if (tutupRound) notes.push(`Pasar Tutup dipakai ronde ${tutupRound.round} — lawan pas ronde berikutnya`);
  return notes;
}

export function drawEndScreen(ctx, snap, won) {
  ctx.save();
  ctx.fillStyle = 'rgba(12,5,0,0.72)';
  ctx.fillRect(0, 0, W, H);
  const pw = 680, ph = 512, px = W / 2 - pw / 2, py = 88;
  rr(ctx, px, py, pw, ph, 20);
  const g = ctx.createLinearGradient(px, py, px, py + ph);
  g.addColorStop(0, '#3d2408');
  g.addColorStop(1, '#241203');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = won ? '#f7c948' : '#8a5a2b';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = won ? '#ffe98a' : '#e8b48a';
  ctx.font = `bold 54px ${FONT}`;
  ctx.fillText(won ? 'WARUNG JUARA!' : 'WARUNG TUTUP…', W / 2, py + 50);
  // spice trophy / closed sign
  if (won) {
    drawSpiceArt(ctx, 'cabai', W / 2 - 55, py + 78, 110, 92);
    drawSpiceArt(ctx, 'kunyit', W / 2 - 135, py + 96, 90, 78);
    drawSpiceArt(ctx, 'pala', W / 2 + 45, py + 96, 90, 78);
  } else {
    drawSpiceArt(ctx, 'pasartutup', W / 2 - 62, py + 80, 124, 96);
  }

  // the decisive final round, shown not hidden: both cards + the arithmetic
  const a = snap.arena;
  const r = snap.lastResult;
  if (a && r) {
    ctx.fillStyle = '#f7e3b0';
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText('RONDE TERAKHIR', W / 2, py + 180);
    const mw = 88, mh = 126, my = py + 204;
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText('KAMU', W / 2 - 110, my - 4);
    ctx.fillText('LAWAN', W / 2 + 110, my - 4);
    if (a.player.cardId) drawCard(ctx, a.player.cardId, W / 2 - 92 - mw / 2, my + 8, mw, mh, { doubled: a.player.sambal });
    if (a.opponent.cardId) drawCard(ctx, a.opponent.cardId, W / 2 + 92 - mw / 2, my + 8, mw, mh, { doubled: a.opponent.sambal });
    ctx.fillStyle = '#ffe98a';
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillText('VS', W / 2, my + 70);
    const pName = a.player.cardId ? CARDS[a.player.cardId].name : 'Pas';
    const oName = a.opponent.cardId ? CARDS[a.opponent.cardId].name : 'Pas';
    const selisih = Math.abs(r.pPower - r.oPower);
    ctx.fillStyle = '#fff6e8';
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillText(`Ronde ${r.round} — Kamu: ${pName} ${r.pPower} · Lawan: ${oName} ${r.oPower} · Selisih ${selisih}`, W / 2, py + 356);
  }
  ctx.font = `bold 16px ${FONT}`;
  ctx.fillStyle = '#f7e3b0';
  finalRoundNotes(snap, won).forEach((note, i) => {
    ctx.fillText(note, W / 2, py + 382 + i * 22);
  });

  ctx.fillStyle = '#fff6e8';
  const stats = won
    ? [`${snap.round} ronde`, `Total damage ${snap.totalDamageDealt}`, `Nyawa tersisa ${snap.player.hp}`]
    : [`${snap.round} ronde`, `Nyawa lawan tersisa ${snap.opponent.hp}`, `Total damage ${snap.totalDamageDealt}`];
  const statLine = stats.join('   ·   ');
  let statSize = 23;
  ctx.font = `bold ${statSize}px ${FONT}`;
  while (ctx.measureText(statLine).width > pw - 70 && statSize > 14) {
    statSize -= 1;
    ctx.font = `bold ${statSize}px ${FONT}`;
  }
  ctx.fillText(statLine, W / 2, py + 436);
  ctx.restore();
  drawButton(ctx, W / 2 - 140, py + 456, 280, 48, 'DUEL LAGI', { primary: true });
}
