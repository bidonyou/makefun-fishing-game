// audio.js — every sound is synthesized with WebAudio. No audio files, no network.
// One job: small named sound effects the game triggers (cast, plip, bite, reel, catch, snap).

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol || 0.12, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

function noiseBurst(dur, vol, lowpass) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = lowpass || 1200;
  const g = ctx.createGain();
  g.gain.value = vol || 0.15;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  cast() { noiseBurst(0.25, 0.10, 900); tone(300, 0.22, 'sine', 0.05, 90); },
  plip() { tone(520, 0.12, 'sine', 0.10, 180); noiseBurst(0.08, 0.06, 2000); },
  bite() { tone(880, 0.09, 'square', 0.08); setTimeout(() => tone(1174, 0.12, 'square', 0.08), 90); },
  hook() { tone(220, 0.1, 'sawtooth', 0.08, 440); },
  reelTick() { tone(1400 + Math.random() * 300, 0.03, 'square', 0.03); },
  splash() { noiseBurst(0.3, 0.14, 700); },
  catchFanfare() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 110));
  },
  snap() { noiseBurst(0.18, 0.2, 500); tone(160, 0.3, 'sawtooth', 0.10, 50); },
  escape() { tone(400, 0.4, 'sine', 0.08, 120); },
  coin() { tone(988, 0.08, 'triangle', 0.09); setTimeout(() => tone(1318, 0.14, 'triangle', 0.09), 70); },
  buy() { tone(660, 0.1, 'triangle', 0.10); setTimeout(() => tone(880, 0.12, 'triangle', 0.10), 90); },
  denied() { tone(180, 0.15, 'square', 0.07); },
};
