// All sound is synthesised with WebAudio — chimes that climb with
// your combo, a sonar ping for hints, a soft thud for misses and a
// little fanfare for clearing a reef. No audio files, no network.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export function playFind(combo) {
  ensureAudio();
  const base = SCALE[Math.min(combo, SCALE.length - 1)];
  tone(base, 0, 0.34, 'sine', 0.2);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.14);
  tone(base * 2, 0.14, 0.46, 'triangle', 0.1);
}

export function playMiss() {
  ensureAudio();
  tone(150, 0, 0.28, 'triangle', 0.18, 82);
}

export function playHint() {
  ensureAudio();
  tone(1568, 0, 0.7, 'sine', 0.12, 1568);
  tone(1568, 0.34, 0.7, 'sine', 0.09, 1568);
}

export function playBlinkTick(phase) {
  if (!ctx || muted) return;
  tone(phase ? 1180 : 880, 0, 0.07, 'sine', 0.035);
}

export function playWin() {
  ensureAudio();
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
    tone(f, i * 0.13, 0.62, 'triangle', 0.17);
    tone(f * 2, i * 0.13, 0.4, 'sine', 0.06);
  });
}

export function playLose() {
  ensureAudio();
  [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, i * 0.2, 0.55, 'triangle', 0.14));
}

export function playClick() {
  ensureAudio();
  tone(740, 0, 0.09, 'triangle', 0.08);
}
