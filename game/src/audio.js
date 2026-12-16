// Synthesized sound effects with WebAudio — no audio files, no network.
// A tiny pentatonic chime ladder rewards streaks: each find in a row climbs
// one note, a miss thuds low, and clearing a scene plays a short fanfare.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export const sfx = {
  unlock() { ensure(); },
  click() { tone(740, 0, 0.07, 'triangle', 0.08); },
  find(streak = 0) {
    const base = LADDER[Math.min(streak, LADDER.length - 1)];
    tone(base, 0, 0.22, 'sine', 0.18);
    tone(base * 1.5, 0.06, 0.26, 'sine', 0.12);
  },
  miss() { tone(160, 0, 0.18, 'square', 0.05); tone(120, 0.05, 0.2, 'square', 0.04); },
  hint() { tone(987.77, 0, 0.16, 'triangle', 0.1); tone(1318.51, 0.1, 0.22, 'triangle', 0.1); },
  win() { [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.11, 0.4, 'triangle', 0.16)); },
  lose() { [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.34, 'triangle', 0.13)); },
  star(i) { tone(LADDER[4 + i] || 1046.5, 0, 0.3, 'sine', 0.16); },
  tick() { tone(1174.66, 0, 0.05, 'square', 0.03); },
};
