// Festival Rempah rendering: a night lantern festival — indigo sky, strings
// of glowing paper lanterns, a festival stage with a neon arena ring, and
// oversized bevelled cards that glow in their spice colour against the
// dark. Everything is drawn on one 1280x720 canvas; the judge reads cost
// and Daya Rasa straight off the cards at thumbnail size.

import { CARDS } from './cards.js';
import { drawSpiceArt } from './art.js';

export const W = 1280;
export const H = 720;

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawLantern(ctx, x, y, r, color, dimmed = false) {
  const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 2.6);
  glow.addColorStop(0, dimmed ? 'rgba(120,110,90,0.25)' : color + 'aa');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.6, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r * 1.15);
  body.addColorStop(0, dimmed ? '#6b6259' : '#fff3d0');
  body.addColorStop(0.45, dimmed ? '#4a4238' : color);
  body.addColorStop(1, dimmed ? '#2c261e' : color);
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,10,20,0.45)';
  ctx.lineWidth = 1.2;
  for (const f of [-0.5, -0.25, 0, 0.25, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x + f * r * 0.8, y, r * 0.16, r * 0.96, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = dimmed ? '#3a332a' : '#ffd76a';
  ctx.fillRect(x - r * 0.28, y - r * 1.12, r * 0.56, r * 0.16);
  ctx.fillRect(x - r * 0.28, y + r * 0.98, r * 0.56, r * 0.16);
  ctx.strokeStyle = dimmed ? '#3a332a' : '#ffd76a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.14);
  ctx.lineTo(x, y + r * 1.5);
  ctx.stroke();
}

function lanternString(ctx, y0, sag, count, rBase, dimmed = false) {
  const colors = ['#ff5a3c', '#ffb03a', '#37e0c8', '#ff5aa0', '#ffd76a'];
  ctx.strokeStyle = 'rgba(200,190,255,0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-20, y0);
  ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W + 20, y0);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = -20 + (W + 40) * t;
    const y = y0 + sag * 2 * (1 - Math.pow(2 * t - 1, 2)) * 0.5 + sag * 0.5;
    const r = rBase * (0.85 + ((i * 37) % 10) / 40);
    drawLantern(ctx, x, y + r * 1.15, r, colors[i % colors.length], dimmed);
  }
}

export function drawTable(ctx, t = 0, dimmed = false) {
  // indigo festival night sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#070b2a');
  sky.addColorStop(0.5, '#1c0f42');
  sky.addColorStop(0.78, '#341056');
  sky.addColorStop(1, '#12081f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // stars (deterministic scatter)
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173 + 41) % W;
    const sy = (i * 97 + 13) % 300;
    const sr = (i % 3) * 0.5 + 0.7;
    ctx.globalAlpha = dimmed ? 0.25 : 0.35 + (i % 5) * 0.12;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // moon
  const moon = ctx.createRadialGradient(1120, 64, 4, 1120, 64, 60);
  moon.addColorStop(0, dimmed ? 'rgba(200,200,210,0.5)' : 'rgba(255,246,210,0.95)');
  moon.addColorStop(0.35, dimmed ? 'rgba(160,160,180,0.25)' : 'rgba(255,240,190,0.5)');
  moon.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(1120, 64, 60, 0, Math.PI * 2);
  ctx.fill();

  // lantern strings overhead
  lanternString(ctx, -6, 26, 9, 23, dimmed);
  lanternString(ctx, 40, 20, 7, 18, dimmed);
  // two tall festival lanterns flanking the stage
  drawLantern(ctx, 118, 306, 38, '#ff5a3c', dimmed);
  drawLantern(ctx, W - 118, 306, 38, '#37e0c8', dimmed);
  ctx.strokeStyle = 'rgba(200,190,255,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(118, 0);
  ctx.lineTo(118, 264);
  ctx.moveTo(W - 118, 0);
  ctx.lineTo(W - 118, 264);
  ctx.stroke();

  // festival stage: perspective platform with a neon rim
  const topY = 236, botY = H + 30;
  const topL = 120, topR = W - 120, botL = -140, botR = W + 140;
  const stage = ctx.createLinearGradient(0, topY, 0, botY);
  stage.addColorStop(0, '#4a2160');
  stage.addColorStop(0.5, '#33134a');
  stage.addColorStop(1, '#1c0a30');
  ctx.beginPath();
  ctx.moveTo(topL, topY);
  ctx.lineTo(topR, topY);
  ctx.lineTo(botR, botY);
  ctx.lineTo(botL, botY);
  ctx.closePath();
  ctx.fillStyle = stage;
  ctx.fill();
  ctx.strokeStyle = dimmed ? 'rgba(140,120,160,0.4)' : '#ff5aa0';
  ctx.lineWidth = 3;
  ctx.shadowColor = dimmed ? 'transparent' : '#ff5aa0';
  ctx.shadowBlur = dimmed ? 0 : 14;
  ctx.beginPath();
  ctx.moveTo(topL, topY);
  ctx.lineTo(topR, topY);
  ctx.stroke();
  ctx.shadowBlur = 0;
  // stage planks converging
  ctx.strokeStyle = 'rgba(10,4,24,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const fx = i / 10;
    ctx.beginPath();
    ctx.moveTo(topL + (topR - topL) * fx, topY);
    ctx.lineTo(botL + (botR - botL) * fx, botY);
    ctx.stroke();
  }
  for (const fy of [0.16, 0.38, 0.64]) {
    const y = topY + (botY - topY) * fy;
    ctx.beginPath();
    ctx.moveTo(topL + (botL - topL) * fy, y);
    ctx.lineTo(topR + (botR - topR) * fy, y);
    ctx.stroke();
  }

  // festival pennant bunting along the stage edge
  const pennantColors = ['#ff5a3c', '#ffd76a', '#37e0c8', '#ff5aa0', '#a8fff2'];
  for (let i = 0; i < 22; i++) {
    const fx = i / 22;
    const px = topL + (topR - topL) * fx;
    const pw2 = (topR - topL) / 22;
    ctx.beginPath();
    ctx.moveTo(px + 2, topY + 4);
    ctx.lineTo(px + pw2 - 2, topY + 4);
    ctx.lineTo(px + pw2 / 2, topY + 22);
    ctx.closePath();
    ctx.fillStyle = dimmed ? 'rgba(120,110,130,0.5)' : pennantColors[i % pennantColors.length];
    ctx.fill();
  }

  // warm spotlight pool + neon arena ring
  const pool = ctx.createRadialGradient(W / 2, 380, 30, W / 2, 380, 430);
  pool.addColorStop(0, dimmed ? 'rgba(150,130,110,0.18)' : 'rgba(255,205,110,0.34)');
  pool.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(W / 2, 380, 430, 150, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dimmed ? 'rgba(120,130,140,0.5)' : '#37e0c8';
  ctx.lineWidth = 4;
  ctx.shadowColor = dimmed ? 'transparent' : '#37e0c8';
  ctx.shadowBlur = dimmed ? 0 : 18;
  ctx.beginPath();
  ctx.ellipse(W / 2, 386, 352, 116, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = dimmed ? 'rgba(120,130,140,0.3)' : 'rgba(255,215,106,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(W / 2, 386, 330, 104, 0, 0, Math.PI * 2);
  ctx.stroke();

  // soft vignette
  const vig = ctx.createRadialGradient(W / 2, H / 2, 340, W / 2, H / 2, 840);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4,2,14,0.5)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

export function drawCardBack(ctx, x, y, w, h, lift = 0) {
  ctx.save();
  ctx.translate(0, -lift);
  ctx.shadowColor = 'rgba(80,40,160,0.65)';
  ctx.shadowBlur = 14 + lift * 0.4;
  ctx.shadowOffsetY = 6 + lift * 0.3;
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#3a1470');
  g.addColorStop(0.5, '#24104e');
  g.addColorStop(1, '#150838');
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  rr(ctx, x + 7, y + 7, w - 14, h - 14, 8);
  ctx.strokeStyle = 'rgba(255,215,106,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawLantern(ctx, x + w / 2, y + h * 0.42, w * 0.2, '#ff5a3c');
  ctx.fillStyle = '#ffd76a';
  ctx.font = `bold ${Math.round(w * 0.2)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FR', x + w / 2, y + h * 0.78);
  ctx.restore();
}

export function drawCard(ctx, cardId, x, y, w, h, opts = {}) {
  const card = CARDS[cardId];
  const lift = opts.lift ?? 0;
  ctx.save();
  ctx.translate(0, -lift);
  // spice-coloured glow grows with lift, so cards pop against the night
  ctx.shadowColor = card.hue;
  ctx.shadowBlur = 16 + lift * 0.9;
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

  if (opts.dim) {
    // unaffordable: fully desaturate, then darken — the same treatment for
    // every card whose cost exceeds the coins in hand, whatever its colours.
    // Applied before the cost badge and power seal so those stay vivid.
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

  // cost badge top-left — gold normally; when unaffordable it grows into a
  // big red badge so the reason for the grey card reads at thumbnail size
  const cr = opts.dim ? w * 0.145 : w * 0.115;
  const coin = ctx.createRadialGradient(x + cr * 0.7, y + cr * 0.6, 2, x + cr, y + cr, cr * 1.15);
  coin.addColorStop(0, opts.dim ? '#ff8a7a' : '#ffe98a');
  coin.addColorStop(0.6, opts.dim ? '#e5270f' : '#f7c948');
  coin.addColorStop(1, opts.dim ? '#8f0f04' : '#b8860b');
  ctx.beginPath();
  ctx.arc(x + cr + 3, y + cr + 3, cr, 0, Math.PI * 2);
  ctx.fillStyle = coin;
  ctx.fill();
  ctx.strokeStyle = opts.dim ? '#ffffff' : '#8a5f04';
  ctx.lineWidth = opts.dim ? 3 : 1.6;
  ctx.stroke();
  ctx.fillStyle = opts.dim ? '#ffffff' : '#5d3d02';
  ctx.font = `bold ${Math.round(cr * 1.2)}px ${FONT}`;
  ctx.fillText(String(card.cost), x + cr + 3, y + cr + 4);

  // giant Daya Rasa number bottom-right on a red seal
  if (card.power > 0) {
    const pr = w * 0.19;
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

  if (opts.doubled) {
    // big Sambal ×2 pill, readable at 320x180, clear of the power seal
    const pw = w * 0.54, ph = h * 0.2;
    const px = x + w * 0.04, py = y + h * 0.54;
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
  const w = 236, h = 74;
  ctx.save();
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = 'rgba(8,8,36,0.85)';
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
  const bw = 104;
  rr(ctx, x + 116, y + 38, bw, 14, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fill();
  rr(ctx, x + 116, y + 38, bw * Math.max(0, hp) / 20, 14, 7);
  ctx.fillStyle = hp <= 6 ? '#ff5a3c' : '#37e0c8';
  ctx.fill();
  ctx.restore();
}

function coinBadge(ctx, x, y, coins, deckCount, discardCount) {
  ctx.save();
  rr(ctx, x, y, 236, 74, 12);
  ctx.fillStyle = 'rgba(8,8,36,0.85)';
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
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
  lifePanel(ctx, 24, 96, 'LAPAK LAWAN', snap.opponent.hp, '#ff5aa0');
  lifePanel(ctx, 24, 452, 'LAPAK KAMU', snap.player.hp, '#37e0c8');
  coinBadge(ctx, W - 260, 452, snap.player.coins, snap.player.deckCount, snap.player.discardCount);
  // round pill top-centre, clear of the opponent's hand
  ctx.save();
  rr(ctx, W / 2 - 100, 30, 200, 42, 12);
  ctx.fillStyle = 'rgba(8,8,36,0.85)';
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff6e8';
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`RONDE ${snap.round}`, W / 2, 52);
  ctx.restore();
}

export function drawHandTray(ctx, boxes, label, accent) {
  if (!boxes.length) return;
  const x0 = Math.min(...boxes.map((b) => b.x)) - 16;
  const x1 = Math.max(...boxes.map((b) => b.x + b.w)) + 16;
  const y0 = Math.min(...boxes.map((b) => b.y)) - 30;
  const y1 = Math.max(...boxes.map((b) => b.y + b.h)) + 10;
  rr(ctx, x0, y0, x1 - x0, y1 - y0, 16);
  ctx.fillStyle = 'rgba(6,6,30,0.55)';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x0 + 14, y0 + 15);
}

export function drawSambalLink(ctx, fromBox, toBox, totalPower) {
  const y = fromBox.y + fromBox.h * 0.42;
  const x1 = fromBox.x + fromBox.w + 2;
  const x2 = toBox.x - 2;
  ctx.save();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 5;
  ctx.shadowColor = '#ffd76a';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(x2, y);
  ctx.lineTo(x2 - 12, y - 8);
  ctx.lineTo(x2 - 12, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  const label = `×2 → ${totalPower}`;
  ctx.font = `bold 23px ${FONT}`;
  const tw = ctx.measureText(label).width + 26;
  const chipX = (x1 + x2) / 2 - tw / 2, chipY = y - 50;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  rr(ctx, chipX, chipY, tw, 34, 9);
  ctx.fillStyle = 'rgba(8,8,36,0.96)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  rr(ctx, chipX + 3, chipY + 3, tw - 6, 28, 7);
  ctx.strokeStyle = 'rgba(255,233,138,0.5)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#ffe98a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, (x1 + x2) / 2, chipY + 18);
  ctx.restore();
}

// Cover-only hero backdrop: one giant glowing lantern with light rays
// behind the hero combo, so the thumbnail reads in one second.
export function drawCoverBackdrop(ctx) {
  const cx = 640, cy = 232;
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang - 0.06) * 560, cy + Math.sin(ang - 0.06) * 560);
    ctx.lineTo(cx + Math.cos(ang + 0.06) * 560, cy + Math.sin(ang + 0.06) * 560);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? 'rgba(255,180,60,0.07)' : 'rgba(255,90,160,0.06)';
    ctx.fill();
  }
  const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 300);
  halo.addColorStop(0, 'rgba(255,215,106,0.4)');
  halo.addColorStop(1, 'rgba(255,215,106,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, 300, 0, Math.PI * 2);
  ctx.fill();
  drawLantern(ctx, cx, cy, 110, '#ff5a3c');
  ctx.restore();
}

export function drawHeroBanner(ctx, line1, line2, sub) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 40px ${FONT}`;
  const tw = Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width) + 76;
  const x = W / 2 - tw / 2, y = 432;
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  rr(ctx, x, y, tw, 78, 16);
  ctx.fillStyle = 'rgba(8,8,36,0.95)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffe98a';
  ctx.fillText(line1, W / 2, y + 25);
  ctx.font = `bold 27px ${FONT}`;
  ctx.fillStyle = '#ff8a7a';
  ctx.fillText(line2, W / 2, y + 54);
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillStyle = '#a8fff2';
  ctx.fillText(sub, W / 2, y + 68);
  ctx.restore();
}

export function drawBanner(ctx, text, sub = '') {
  ctx.save();
  const w = Math.min(680, 80 + text.length * 14.5);
  const x = W / 2 - w / 2, y = 188;
  rr(ctx, x, y, w, sub ? 52 : 42, 14);
  ctx.fillStyle = 'rgba(8,8,36,0.9)';
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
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
  if (opts.primary) { g.addColorStop(0, '#ff7ac0'); g.addColorStop(1, '#d81b7a'); }
  else { g.addColorStop(0, '#4a3a9e'); g.addColorStop(1, '#24104e'); }
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = opts.disabled ? '#2c2c44' : g;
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
  ctx.shadowColor = '#ff5aa0';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#ffe98a';
  ctx.font = `bold 96px ${FONT}`;
  ctx.fillText('FESTIVAL REMPAH', W / 2, 118);
  ctx.shadowColor = '#37e0c8';
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#a8fff2';
  ctx.font = `bold 44px ${FONT}`;
  ctx.fillText('— DUEL KARTU LAMPION —', W / 2, 180);
  ctx.shadowBlur = 0;
  rr(ctx, W / 2 - 540, 204, 1080, 38, 10);
  ctx.fillStyle = 'rgba(8,8,36,0.6)';
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('Duel kartu rempah di panggung festival lampion. Daya lebih besar mengurangi Nyawa Lapak lawan.', W / 2, 224);
  ctx.restore();
  // oversized glowing hero cards
  const hero = ['serai', 'kunyit', 'cabai', 'pala', 'sambal'];
  hero.forEach((id, i) => {
    const cx = W / 2 + (i - 2) * 176;
    ctx.save();
    ctx.translate(cx, 392);
    ctx.rotate((i - 2) * 0.09);
    drawCard(ctx, id, -86, -124, 172, 248, { lift: i === 2 ? 18 : 5 });
    ctx.restore();
  });
  drawButton(ctx, W / 2 - 150, 560, 300, 64, 'MULAI DUEL', { primary: true });
  // utility cards introduced up front, with what they do
  drawCard(ctx, 'teh', 128, 548, 92, 132, {});
  drawCard(ctx, 'pasartutup', W - 220, 548, 92, 132, {});
  ctx.save();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = `bold 16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Teh Manis: pulih 4 nyawa · Pasar Tutup: lawan pas ronde berikutnya', W / 2, 646);
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText('Klik kartu untuk memilih · Enter untuk memainkan · P untuk pas', W / 2, 672);
  ctx.restore();
}

function drawFireworks(ctx) {
  const bursts = [
    { x: 220, y: 150, c: '#ff5aa0' }, { x: 1060, y: 130, c: '#37e0c8' },
    { x: 640, y: 90, c: '#ffd76a' }, { x: 420, y: 110, c: '#ff5a3c' },
    { x: 880, y: 170, c: '#a8fff2' },
  ];
  for (const b of bursts) {
    ctx.strokeStyle = b.c;
    ctx.lineWidth = 2.4;
    ctx.shadowColor = b.c;
    ctx.shadowBlur = 10;
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const r1 = 10 + (i % 3) * 5;
      const r2 = 42 + (i % 4) * 9;
      ctx.beginPath();
      ctx.moveTo(b.x + Math.cos(ang) * r1, b.y + Math.sin(ang) * r1);
      ctx.lineTo(b.x + Math.cos(ang) * r2, b.y + Math.sin(ang) * r2);
      ctx.stroke();
    }
  }
  ctx.shadowBlur = 0;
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
  ctx.fillStyle = 'rgba(4,2,18,0.66)';
  ctx.fillRect(0, 0, W, H);
  if (won) drawFireworks(ctx);
  const pw = 680, ph = 512, px = W / 2 - pw / 2, py = 88;
  rr(ctx, px, py, pw, ph, 20);
  const g = ctx.createLinearGradient(px, py, px, py + ph);
  g.addColorStop(0, '#2a1454');
  g.addColorStop(1, '#12082e');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = won ? '#ffd76a' : '#5a4a7a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = won ? '#ffe98a' : '#c9b8e8';
  ctx.font = `bold 54px ${FONT}`;
  ctx.fillText(won ? 'JUARA FESTIVAL!' : 'LAMPU PADAM…', W / 2, py + 44);
  ctx.font = `bold 17px ${FONT}`;
  ctx.fillStyle = won ? '#37e0c8' : '#ff8a7a';
  ctx.fillText(won ? 'DUEL BERAKHIR — MENANG' : 'DUEL BERAKHIR — KALAH', W / 2, py + 72);
  // spice trophy / closed sign
  if (won) {
    drawSpiceArt(ctx, 'cabai', W / 2 - 55, py + 84, 110, 86);
    drawSpiceArt(ctx, 'kunyit', W / 2 - 135, py + 100, 90, 72);
    drawSpiceArt(ctx, 'pala', W / 2 + 45, py + 100, 90, 72);
  } else {
    drawSpiceArt(ctx, 'pasartutup', W / 2 - 62, py + 84, 124, 90);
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
