// audio.js — tiny synthesised WebAudio sounds: ticks, clicks, chimes.
// No audio files, no network. Created lazily on first user gesture.

let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.05); },
  pickup() { tone(880, 0.12, 'sine', 0.07); tone(1320, 0.16, 'sine', 0.05, 0.07); },
  unlock() { tone(523, 0.14, 'triangle', 0.09); tone(784, 0.2, 'triangle', 0.09, 0.1); tone(1046, 0.3, 'sine', 0.07, 0.2); },
  denied() { tone(180, 0.18, 'square', 0.04); tone(150, 0.22, 'square', 0.04, 0.1); },
  dial() { tone(440, 0.05, 'square', 0.03); },
  chime() { // the grandfather clock striking
    [392, 392, 523, 392].forEach((f, i) => tone(f, 0.7, 'sine', 0.1, i * 0.45));
  },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'triangle', 0.09, i * 0.16)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, 'sine', 0.09, i * 0.3)); },
  tick() { tone(1200, 0.03, 'square', 0.015); },
};
