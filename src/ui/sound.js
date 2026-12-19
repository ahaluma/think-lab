// Little sounds made on the fly with Web Audio: no files to download, works offline.
let ctx = null;
let muted = false;

export function setMuted(m) {
  muted = m;
}
export const isMuted = () => muted;

function ac() {
  if (muted) return null;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch (e) {
    return null;
  }
}

function tone(freq, start, dur, type = 'sine', vol = 0.18, slide = 0) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noise(start, dur, vol = 0.25, lowpass = 1200) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + start;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = lowpass;
  const g = a.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t0);
}

export const sfx = {
  tap: () => tone(660, 0, 0.06, 'triangle', 0.08),
  place: () => { tone(220, 0, 0.05, 'square', 0.06); tone(440, 0.03, 0.06, 'triangle', 0.08); },
  remove: () => tone(300, 0, 0.1, 'triangle', 0.08, -150),
  tick: () => tone(1800, 0, 0.025, 'square', 0.025),
  ding: () => { tone(1320, 0, 0.9, 'sine', 0.2); tone(2640, 0, 0.5, 'sine', 0.05); },
  lift: () => tone(300, 0, 0.5, 'triangle', 0.06, 300),
  splash: () => { noise(0, 0.5, 0.35, 900); tone(500, 0, 0.3, 'sine', 0.08, -350); },
  boing: () => tone(160, 0, 0.45, 'square', 0.1, -100),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.15)),
  star: (i) => tone(880 + i * 220, 0, 0.25, 'sine', 0.14),
  oops: () => { tone(400, 0, 0.15, 'triangle', 0.1); tone(300, 0.15, 0.25, 'triangle', 0.1); },
};
