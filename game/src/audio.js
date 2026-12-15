// Tiny WebAudio synth — no audio files, everything is generated.
let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', vol = 0.16) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  // Bright two-note chime; pitch climbs with the combo streak.
  found(combo = 0) {
    const base = 660 * Math.pow(2, Math.min(combo, 8) / 12);
    tone(base, 0, 0.22, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.3, 'sine', 0.18);
    tone(base * 2, 0.14, 0.34, 'triangle', 0.1);
  },
  wrong() {
    tone(196, 0, 0.2, 'square', 0.07);
    tone(147, 0.09, 0.28, 'square', 0.07);
  },
  hint() {
    tone(1046, 0, 0.16, 'triangle', 0.14);
    tone(1318, 0.1, 0.16, 'triangle', 0.14);
    tone(1568, 0.2, 0.26, 'triangle', 0.14);
  },
  levelClear() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.16));
  },
  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.17, 0.4, 'sine', 0.15));
  },
  tick() { tone(1175, 0, 0.07, 'sine', 0.06); },
  click() { tone(880, 0, 0.08, 'triangle', 0.08); },
};
