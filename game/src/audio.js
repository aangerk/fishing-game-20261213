// WebAudio synth: every sound is generated in code — cast whoosh, plop,
// nibble ticks, the bite splash, reel clicks, tension creaks, catch chime.
let ctx = null, master = null, muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    startWaves();
  } catch { ctx = null; }
}
export function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; }
export const isMuted = () => muted;

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, freq, q = 1, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(master); src.start(t);
}
function startWaves() {
  // Looping filtered noise, breathing slowly — the cove itself.
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoG = ctx.createGain(); lfoG.gain.value = 0.025;
  lfo.connect(lfoG).connect(g.gain);
  src.connect(f).connect(g).connect(master); src.start(); lfo.start();
}

export const sfx = {
  cast: () => noise(0.35, 0.16, 1400, 2),
  plop: () => { tone(320, 0.18, 'sine', 0.22, 90); noise(0.12, 0.1, 700); },
  nibble: () => tone(880, 0.06, 'triangle', 0.08),
  bite: () => { noise(0.3, 0.3, 900); tone(520, 0.16, 'square', 0.1, 780); tone(1040, 0.2, 'triangle', 0.14, null, 0.05); },
  hook: () => { tone(660, 0.12, 'triangle', 0.18, 990); noise(0.15, 0.14, 1100); },
  reelClick: () => tone(1500 + Math.random() * 400, 0.03, 'square', 0.035),
  creak: (tension) => tone(90 + tension * 1.6, 0.14, 'sawtooth', 0.05),
  splash: () => noise(0.25, 0.22, 800),
  snap: () => { tone(1800, 0.1, 'square', 0.16, 300); noise(0.2, 0.18, 2000); },
  escape: () => tone(440, 0.4, 'triangle', 0.14, 180),
  coin: () => { tone(1320, 0.09, 'square', 0.09); tone(1760, 0.16, 'square', 0.09, null, 0.07); },
  buy: () => { tone(880, 0.1, 'triangle', 0.16); tone(1174, 0.14, 'triangle', 0.16, null, 0.08); tone(1568, 0.22, 'triangle', 0.16, null, 0.16); },
  caught: (rarity) => { const base = 523 + rarity * 40; [0, 4, 7, 12].forEach((s, i) => tone(base * Math.pow(2, s / 12), 0.32, 'triangle', 0.17, null, i * 0.09)); noise(0.3, 0.12, 900, 1, 0.05); },
  goal: () => [784, 988, 1175].forEach((f, i) => tone(f, 0.25, 'triangle', 0.15, null, i * 0.1)),
  dayEnd: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.5, 'sine', 0.16, null, i * 0.16)),
  denied: () => tone(196, 0.18, 'square', 0.1, 147),
};
