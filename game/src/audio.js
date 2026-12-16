// audio.js — tiny WebAudio synth. No sound files; every noise is made here.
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

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A bright two-note chime that climbs with the combo streak.
export function playFound(combo) {
  const base = 620 * Math.pow(1.059, Math.min(combo, 10));
  tone(base, 0, 0.22, 'triangle', 0.2);
  tone(base * 1.5, 0.07, 0.3, 'triangle', 0.18);
  tone(base * 2, 0.14, 0.34, 'sine', 0.1);
}

// A dull thud for a wrong click.
export function playWrong() {
  tone(150, 0, 0.2, 'square', 0.07);
  tone(98, 0.02, 0.26, 'sine', 0.16);
}

// A soft sparkle when a hint rings a quadrant.
export function playHint() {
  tone(1180, 0, 0.16, 'sine', 0.1);
  tone(1560, 0.09, 0.2, 'sine', 0.09);
}

// Little fanfare arpeggio for clearing a scene.
export function playClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.17));
}

// Descending sigh when the clock runs out.
export function playTimeout() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.34, 'triangle', 0.14));
}

// Final-seconds tick.
export function playTick() {
  tone(980, 0, 0.06, 'square', 0.045);
}
