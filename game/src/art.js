// Code-drawn spice artwork. Each spice is painted with layered shading —
// a soft shadow, a core colour, a darker core shadow and a bright rim
// highlight — so the flat vector shapes read as rounded, glossy objects.

function ellipse(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function groundShadow(ctx, cx, cy, rx, ry) {
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
  g.addColorStop(0, 'rgba(40,18,4,0.35)');
  g.addColorStop(1, 'rgba(40,18,4,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCabai(ctx, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  groundShadow(ctx, cx, cy + h * 0.3, w * 0.42, h * 0.12);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.5);
  // curved chilli body
  const body = ctx.createLinearGradient(-w * 0.3, -h * 0.3, w * 0.3, h * 0.3);
  body.addColorStop(0, '#ff6a4d');
  body.addColorStop(0.45, '#e5270f');
  body.addColorStop(1, '#8f0f04');
  ctx.beginPath();
  ctx.moveTo(-w * 0.34, -h * 0.26);
  ctx.bezierCurveTo(w * 0.1, -h * 0.42, w * 0.42, -h * 0.05, w * 0.36, h * 0.3);
  ctx.bezierCurveTo(w * 0.3, h * 0.44, w * 0.05, h * 0.3, -w * 0.08, h * 0.1);
  ctx.bezierCurveTo(-w * 0.2, -h * 0.05, -w * 0.3, -h * 0.14, -w * 0.34, -h * 0.26);
  ctx.fillStyle = body;
  ctx.fill();
  // glossy highlight streak
  ctx.beginPath();
  ctx.moveTo(-w * 0.2, -h * 0.24);
  ctx.bezierCurveTo(w * 0.05, -h * 0.3, w * 0.26, -h * 0.08, w * 0.24, h * 0.16);
  ctx.bezierCurveTo(w * 0.16, -h * 0.02, -w * 0.02, -h * 0.14, -w * 0.2, -h * 0.24);
  ctx.fillStyle = 'rgba(255,214,190,0.75)';
  ctx.fill();
  // green calyx + stem
  ctx.beginPath();
  ctx.moveTo(-w * 0.36, -h * 0.24);
  ctx.bezierCurveTo(-w * 0.44, -h * 0.38, -w * 0.3, -h * 0.44, -w * 0.2, -h * 0.36);
  ctx.bezierCurveTo(-w * 0.16, -h * 0.26, -w * 0.28, -h * 0.2, -w * 0.36, -h * 0.24);
  ctx.fillStyle = '#3d7a1e';
  ctx.fill();
  ctx.strokeStyle = '#2c5c13';
  ctx.lineWidth = w * 0.045;
  ctx.beginPath();
  ctx.moveTo(-w * 0.3, -h * 0.36);
  ctx.quadraticCurveTo(-w * 0.36, -h * 0.5, -w * 0.26, -h * 0.54);
  ctx.stroke();
  ctx.restore();
}

export function drawKunyit(ctx, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  groundShadow(ctx, cx, cy + h * 0.3, w * 0.4, h * 0.11);
  // turmeric fingers: overlapping golden capsules
  const fingers = [
    { dx: -0.18, dy: 0.05, rot: 0.5, s: 0.85 },
    { dx: 0.16, dy: 0.12, rot: -0.35, s: 0.95 },
    { dx: 0.0, dy: -0.14, rot: 0.12, s: 1.05 },
  ];
  for (const f of fingers) {
    ctx.save();
    ctx.translate(cx + f.dx * w, cy + f.dy * h);
    ctx.rotate(f.rot);
    const g = ctx.createLinearGradient(-w * 0.12, 0, w * 0.12, 0);
    g.addColorStop(0, '#f7c948');
    g.addColorStop(0.5, '#e89b0c');
    g.addColorStop(1, '#9a5f04');
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.13 * f.s, h * 0.3 * f.s, 0, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-w * 0.045 * f.s, -h * 0.08 * f.s, w * 0.04 * f.s, h * 0.16 * f.s, 0.15, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,240,190,0.8)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,70,5,0.5)';
    ctx.lineWidth = 1.4;
    for (const t of [-0.15, 0.02, 0.18]) {
      ctx.beginPath();
      ctx.ellipse(0, t * h * f.s, w * 0.115 * f.s, h * 0.035 * f.s, 0, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawJahe(ctx, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  groundShadow(ctx, cx, cy + h * 0.3, w * 0.42, h * 0.11);
  const lobes = [
    { dx: -0.2, dy: 0.08, rx: 0.2, ry: 0.16, rot: 0.4 },
    { dx: 0.18, dy: 0.1, rx: 0.19, ry: 0.15, rot: -0.3 },
    { dx: 0.02, dy: -0.1, rx: 0.24, ry: 0.19, rot: 0.1 },
    { dx: -0.05, dy: 0.16, rx: 0.17, ry: 0.13, rot: 0.2 },
  ];
  for (const l of lobes) {
    const g = ctx.createRadialGradient(cx + l.dx * w - 6, cy + l.dy * h - 8, 3, cx + l.dx * w, cy + l.dy * h, w * 0.26);
    g.addColorStop(0, '#f3ddba');
    g.addColorStop(0.6, '#ddb47e');
    g.addColorStop(1, '#a87c44');
    ellipse(ctx, cx + l.dx * w, cy + l.dy * h, w * l.rx, h * l.ry, l.rot, g);
  }
  ctx.strokeStyle = 'rgba(130,90,40,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.18, cy - h * 0.16);
  ctx.quadraticCurveTo(cx, cy - h * 0.05, cx + w * 0.16, cy - h * 0.14);
  ctx.stroke();
  ellipse(ctx, cx - w * 0.08, cy - h * 0.18, w * 0.07, h * 0.045, -0.4, 'rgba(255,248,225,0.85)');
}

export function drawSerai(ctx, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  groundShadow(ctx, cx, cy + h * 0.32, w * 0.36, h * 0.1);
  // lemongrass: pale bulb splitting into long green blades
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(cx + i * w * 0.07, cy + h * 0.18);
    ctx.rotate(i * 0.16);
    const g = ctx.createLinearGradient(0, 0, 0, -h * 0.55);
    g.addColorStop(0, '#cfe3a1');
    g.addColorStop(1, '#4e7d26');
    ctx.beginPath();
    ctx.moveTo(-w * 0.035, 0);
    ctx.quadraticCurveTo(-w * 0.02, -h * 0.3, 0, -h * 0.56);
    ctx.quadraticCurveTo(w * 0.02, -h * 0.3, w * 0.035, 0);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }
  const bulb = ctx.createLinearGradient(cx - w * 0.12, 0, cx + w * 0.12, 0);
  bulb.addColorStop(0, '#f2ecd2');
  bulb.addColorStop(0.55, '#ddd09a');
  bulb.addColorStop(1, '#a3905c');
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.11, cy + h * 0.3);
  ctx.quadraticCurveTo(cx - w * 0.14, cy + h * 0.02, cx, cy - h * 0.04);
  ctx.quadraticCurveTo(cx + w * 0.14, cy + h * 0.02, cx + w * 0.11, cy + h * 0.3);
  ctx.quadraticCurveTo(cx, cy + h * 0.38, cx - w * 0.11, cy + h * 0.3);
  ctx.fillStyle = bulb;
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,120,70,0.6)';
  ctx.lineWidth = 1.3;
  for (const t of [0.08, 0.18]) {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.1, cy + t * h);
    ctx.quadraticCurveTo(cx, cy + (t + 0.05) * h, cx + w * 0.1, cy + t * h);
    ctx.stroke();
  }
}

export function drawLada(ctx, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  groundShadow(ctx, cx, cy + h * 0.3, w * 0.38, h * 0.1);
  // peppercorns scattered, each a shaded sphere with a spec dot
  const corns = [
    { dx: -0.2, dy: 0.12, r: 0.11 }, { dx: 0.05, dy: 0.18, r: 0.12 },
    { dx: 0.24, dy: 0.08, r: 0.1 }, { dx: -0.08, dy: -0.05, r: 0.13 },
    { dx: 0.16, dy: -0.12, r: 0.11 }, { dx: -0.26, dy: -0.08, r: 0.09 },
    { dx: 0.02, dy: -0.24, r: 0.1 },
  ];
  for (const c of corns) {
    const px = cx + c.dx * w, py = cy + c.dy * h, r = w * c.r;
    const g = ctx.createRadialGradient(px - r * 0.35, py - r * 0.4, r * 0.15, px, py, r);
    g.addColorStop(0, '#8d7a68');
    g.addColorStop(0.55, '#4a3a2c');
    g.addColorStop(1, '#1d140d');
    ellipse(ctx, px, py, r, r * 0.94, 0, g);
    ellipse(ctx, px - r * 0.34, py - r * 0.38, r * 0.2, r * 0.14, -0.5, 'rgba(255,246,230,0.9)');
  }
}

export function drawKayuManis(ctx, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  groundShadow(ctx, cx, cy + h * 0.3, w * 0.4, h * 0.1);
  // cinnamon quills: rolled tubes with spiral ends
  const quills = [
    { dx: -0.14, dy: 0.06, rot: 0.35 },
    { dx: 0.14, dy: -0.06, rot: 0.18 },
  ];
  for (const q of quills) {
    ctx.save();
    ctx.translate(cx + q.dx * w, cy + q.dy * h);
    ctx.rotate(q.rot);
    const len = h * 0.52, rad = w * 0.1;
    const g = ctx.createLinearGradient(-rad, 0, rad, 0);
    g.addColorStop(0, '#c07f3e');
    g.addColorStop(0.45, '#9a5a24');
    g.addColorStop(1, '#5f3410');
    ctx.fillStyle = g;
    ctx.fillRect(-rad, -len / 2, rad * 2, len);
    ellipse(ctx, 0, -len / 2, rad, rad * 0.42, 0, '#d9a35f');
    ctx.strokeStyle = '#7c4a1c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -len / 2, rad * 0.62, rad * 0.26, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -len / 2, rad * 0.3, rad * 0.12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,225,180,0.5)';
    ctx.fillRect(-rad * 0.72, -len / 2, rad * 0.3, len);
    ctx.restore();
  }
}

export function drawCengkeh(ctx, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  groundShadow(ctx, cx, cy + h * 0.3, w * 0.36, h * 0.1);
  // cloves: stem with a round bud head
  const buds = [
    { dx: -0.16, dy: 0.02, rot: 0.3 }, { dx: 0.14, dy: 0.1, rot: -0.25 },
    { dx: 0.0, dy: -0.16, rot: 0.05 },
  ];
  for (const b of buds) {
    ctx.save();
    ctx.translate(cx + b.dx * w, cy + b.dy * h);
    ctx.rotate(b.rot);
    const g = ctx.createLinearGradient(-w * 0.04, 0, w * 0.04, 0);
    g.addColorStop(0, '#8a5a30');
    g.addColorStop(1, '#4a2c12');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-w * 0.03, h * 0.22);
    ctx.lineTo(-w * 0.045, -h * 0.1);
    ctx.lineTo(w * 0.045, -h * 0.1);
    ctx.lineTo(w * 0.03, h * 0.22);
    ctx.closePath();
    ctx.fill();
    const head = ctx.createRadialGradient(-w * 0.02, -h * 0.16, 2, 0, -h * 0.14, w * 0.09);
    head.addColorStop(0, '#c99a5e');
    head.addColorStop(1, '#5f3a16');
    ellipse(ctx, 0, -h * 0.14, w * 0.075, h * 0.075, 0, head);
    ctx.strokeStyle = '#3d2408';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-w * 0.05, -h * 0.2);
    ctx.lineTo(w * 0.05, -h * 0.2);
    ctx.moveTo(0, -h * 0.24);
    ctx.lineTo(0, -h * 0.16);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawPala(ctx, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  groundShadow(ctx, cx, cy + h * 0.3, w * 0.38, h * 0.11);
  // nutmeg seed with red mace netting
  const g = ctx.createRadialGradient(cx - w * 0.08, cy - h * 0.1, 4, cx, cy, w * 0.3);
  g.addColorStop(0, '#c8a06a');
  g.addColorStop(0.6, '#96703d');
  g.addColorStop(1, '#5d3f1c');
  ellipse(ctx, cx, cy, w * 0.24, h * 0.3, 0.2, g);
  ctx.strokeStyle = '#c2261a';
  ctx.lineWidth = w * 0.035;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const t = -0.2 + i * 0.1;
    ctx.beginPath();
    ctx.moveTo(cx + t * w - w * 0.08, cy - h * 0.26);
    ctx.bezierCurveTo(cx + t * w + w * 0.05, cy - h * 0.05, cx + t * w - w * 0.04, cy + h * 0.12, cx + t * w + w * 0.03, cy + h * 0.28);
    ctx.stroke();
  }
  ellipse(ctx, cx - w * 0.1, cy - h * 0.16, w * 0.05, h * 0.09, -0.4, 'rgba(255,240,205,0.55)');
}

export function drawSambal(ctx, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  groundShadow(ctx, cx, cy + h * 0.3, w * 0.42, h * 0.11);
  // stone mortar of sambal with a pestle
  const bowl = ctx.createLinearGradient(cx - w * 0.3, 0, cx + w * 0.3, 0);
  bowl.addColorStop(0, '#6b6259');
  bowl.addColorStop(0.5, '#453d35');
  bowl.addColorStop(1, '#241d17');
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.32, cy - h * 0.05);
  ctx.quadraticCurveTo(cx - w * 0.3, cy + h * 0.3, cx, cy + h * 0.3);
  ctx.quadraticCurveTo(cx + w * 0.3, cy + h * 0.3, cx + w * 0.32, cy - h * 0.05);
  ctx.closePath();
  ctx.fillStyle = bowl;
  ctx.fill();
  ellipse(ctx, cx, cy - h * 0.05, w * 0.32, h * 0.1, 0, '#8a7f72');
  const sauce = ctx.createRadialGradient(cx - w * 0.06, cy - h * 0.07, 2, cx, cy - h * 0.05, w * 0.3);
  sauce.addColorStop(0, '#ff7a3c');
  sauce.addColorStop(0.6, '#d92b1f');
  sauce.addColorStop(1, '#8f0f04');
  ellipse(ctx, cx, cy - h * 0.05, w * 0.28, h * 0.085, 0, sauce);
  ctx.save();
  ctx.translate(cx + w * 0.16, cy - h * 0.14);
  ctx.rotate(0.6);
  const pestle = ctx.createLinearGradient(-w * 0.04, 0, w * 0.04, 0);
  pestle.addColorStop(0, '#9b8f80');
  pestle.addColorStop(1, '#4a4036');
  ctx.fillStyle = pestle;
  ctx.beginPath();
  ctx.roundRect(-w * 0.04, -h * 0.24, w * 0.08, h * 0.3, w * 0.04);
  ctx.fill();
  ctx.restore();
  ellipse(ctx, cx - w * 0.12, cy - h * 0.09, w * 0.045, h * 0.02, -0.3, 'rgba(255,220,180,0.8)');
}

export function drawTeh(ctx, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  groundShadow(ctx, cx, cy + h * 0.3, w * 0.4, h * 0.1);
  // glass of sweet tea with steam
  const glass = ctx.createLinearGradient(cx - w * 0.18, 0, cx + w * 0.18, 0);
  glass.addColorStop(0, 'rgba(255,244,220,0.9)');
  glass.addColorStop(0.5, 'rgba(255,255,255,0.35)');
  glass.addColorStop(1, 'rgba(255,244,220,0.85)');
  const tea = ctx.createLinearGradient(0, cy - h * 0.12, 0, cy + h * 0.28);
  tea.addColorStop(0, '#e89b3c');
  tea.addColorStop(1, '#9a4d08');
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.17, cy - h * 0.18);
  ctx.lineTo(cx - w * 0.13, cy + h * 0.28);
  ctx.lineTo(cx + w * 0.13, cy + h * 0.28);
  ctx.lineTo(cx + w * 0.17, cy - h * 0.18);
  ctx.closePath();
  ctx.fillStyle = tea;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.19, cy - h * 0.24);
  ctx.lineTo(cx - w * 0.14, cy + h * 0.3);
  ctx.lineTo(cx + w * 0.14, cy + h * 0.3);
  ctx.lineTo(cx + w * 0.19, cy - h * 0.24);
  ctx.closePath();
  ctx.fillStyle = glass;
  ctx.fill();
  ellipse(ctx, cx, cy - h * 0.13, w * 0.165, h * 0.035, 0, '#f7c873');
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = w * 0.022;
  ctx.lineCap = 'round';
  for (const dx of [-0.07, 0.02, 0.1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * w, cy - h * 0.3);
    ctx.bezierCurveTo(cx + (dx - 0.04) * w, cy - h * 0.38, cx + (dx + 0.05) * w, cy - h * 0.44, cx + dx * w, cy - h * 0.52);
    ctx.stroke();
  }
}

export function drawPasarTutup(ctx, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  groundShadow(ctx, cx, cy + h * 0.32, w * 0.42, h * 0.1);
  // closed market stall: striped awning pulled down, shutter slats
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(cx - w * 0.3, cy - h * 0.02, w * 0.6, h * 0.34);
  ctx.strokeStyle = 'rgba(40,20,5,0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.3, cy - h * 0.02 + i * h * 0.068);
    ctx.lineTo(cx + w * 0.3, cy - h * 0.02 + i * h * 0.068);
    ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#f2e3c2' : '#c2261a';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.34 + i * w * 0.113, cy - h * 0.3);
    ctx.lineTo(cx - w * 0.34 + (i + 1) * w * 0.113, cy - h * 0.3);
    ctx.lineTo(cx - w * 0.3 + (i + 1) * w * 0.1, cy - h * 0.05);
    ctx.lineTo(cx - w * 0.3 + i * w * 0.1, cy - h * 0.05);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#5d3410';
  ctx.fillRect(cx - w * 0.34, cy - h * 0.34, w * 0.68, h * 0.05);
  ctx.fillStyle = 'rgba(255,240,200,0.25)';
  ctx.fillRect(cx - w * 0.3, cy - h * 0.02, w * 0.6, h * 0.05);
}

const PAINTERS = {
  serai: drawSerai, kunyit: drawKunyit, lada: drawLada, jahe: drawJahe,
  cabai: drawCabai, kayumanis: drawKayuManis, cengkeh: drawCengkeh,
  pala: drawPala, sambal: drawSambal, teh: drawTeh, pasartutup: drawPasarTutup,
};

export function drawSpiceArt(ctx, cardId, x, y, w, h) {
  const paint = PAINTERS[cardId];
  if (paint) paint(ctx, x, y, w, h);
}
