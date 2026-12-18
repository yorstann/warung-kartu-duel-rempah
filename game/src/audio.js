// Tiny Web Audio sound effects, synthesised so the game needs no audio files.

let ctx = null;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slide = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur);
}

export const sfx = {
  pick() { tone(520, 0.07, 'triangle', 0.08); },
  flip() { tone(300, 0.16, 'sine', 0.1, 0, 500); },
  hit() { tone(140, 0.2, 'square', 0.12, 0, -70); tone(70, 0.25, 'sine', 0.16, 0.02, -30); },
  coin() { tone(880, 0.08, 'square', 0.06); tone(1320, 0.12, 'square', 0.05, 0.07); },
  heal() { tone(523, 0.15, 'sine', 0.09); tone(784, 0.2, 'sine', 0.09, 0.1); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.11)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.26, 'triangle', 0.11, i * 0.13)); },
};
