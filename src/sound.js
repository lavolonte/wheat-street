import { SOUND } from './config.js';
// Every sound is synthesised, so there are no audio files to license.
let ctx, out, musicGain, noiseBuf, nextNote = 0, stepNo = 0;
export const sound = { on: true };

export function unlock() {
  if (!SOUND) return;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    out = ctx.createGain(); out.gain.value = sound.on ? 0.5 : 0; out.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.16; musicGain.connect(out);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
export function setSound(on) { sound.on = on; if (out) out.gain.value = on ? 0.5 : 0; }
export function hush(h) { if (ctx) (h ? ctx.suspend() : ctx.resume()).catch(() => {}); }

function tone(f, dur, type = 'triangle', vol = 0.3, at = 0, dest = out, slide = 1) {
  if (!ctx || !sound.on || ctx.state !== 'running') return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide !== 1) o.frequency.exponentialRampToValueAtTime(f * slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.02);
}
const last = {};
function limit(k, ms) { const n = performance.now(); if (n - (last[k] || 0) < ms) return false; last[k] = n; return true; }

export const sfx = {
  cut() {
    if (!ctx || !sound.on || ctx.state !== 'running' || !limit('cut', 70)) return;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = 2600 + Math.random() * 1800; f.Q.value = 1.2;
    g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + 0.14);
  },
  pop(n = 0) { if (limit('pop', 35)) tone(330 * 2 ** (Math.min(n, 30) / 24), 0.09, 'sine', 0.22, 0, out, 1.5); },
  coin() { if (limit('coin', 45)) { tone(1050, 0.08, 'square', 0.05); tone(1570, 0.16, 'square', 0.05, 0.05); } },
  pay() { if (limit('pay', 60)) tone(620, 0.06, 'triangle', 0.18, 0, out, 0.8); },
  slip() { tone(1300, 0.55, 'sine', 0.22, 0, out, 0.25); tone(110, 0.16, 'triangle', 0.4, 0.62, out, 0.5); },
  grow() { tone(180, 0.9, 'sawtooth', 0.07, 0, out, 4); },
  stomp() { if (limit('stomp', 180)) tone(75, 0.2, 'triangle', 0.6, 0, out, 0.5); },
  deflate() { for (let i = 0; i < 8; i++) tone(520 - i * 45, 0.1, 'sawtooth', 0.06, i * 0.08, out, i % 2 ? 1.3 : 0.7); },
  honk() { if (limit('honk', 350)) { tone(392, 0.2, 'sawtooth', 0.1, 0, out, 0.72); tone(466, 0.18, 'square', 0.035, 0.01, out, 0.72); } },
  toot() { if (limit('toot', 900)) [0, 0.09, 0.17, 0.27].forEach((t, i) => tone(120 - i * 9, 0.13, 'sawtooth', 0.09, t, out, 0.7)); },
  ufo() { if (limit('ufo', 800)) for (let i = 0; i < 9; i++) tone(i % 2 ? 880 : 640, 0.17, 'sine', 0.09, i * 0.15, out, i % 2 ? 0.75 : 1.35); },
  bark() { if (limit('bark', 900)) [0, 0.16].forEach(t => tone(430, 0.09, 'sawtooth', 0.07, t, out, 0.6)); },
  horn() { if (limit('horn', 2500)) { tone(196, 0.7, 'sawtooth', 0.05); tone(294, 0.7, 'sawtooth', 0.04); } },
  cluck() { if (limit('cluck', 700)) [0, 0.09, 0.2].forEach((t, i) => tone(i === 2 ? 760 : 520, 0.07, 'triangle', 0.12, t, out, 0.7)); },
  moo() { if (limit('moo', 1500)) tone(170, 0.6, 'sawtooth', 0.05, 0, out, 0.75); },
  tap() { tone(520, 0.07, 'triangle', 0.25, 0, out, 1.3); },
  build() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.35, 'triangle', 0.28, i * 0.08)); },
};

// A quiet plucked loop over four chords.
const CH = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]];
const PAT = [0, 2, 1, 2, 0, 2, 1, -1];
export function music(party = false) { // quicker when everyone is dancing
  if (!ctx || !sound.on || ctx.state !== 'running') return;
  if (nextNote < ctx.currentTime) nextNote = ctx.currentTime + 0.05;
  while (nextNote < ctx.currentTime + 0.2) {
    const c = CH[(stepNo >> 4) % 4], p = PAT[stepNo % 8], at = nextNote - ctx.currentTime;
    if (stepNo % 8 === 0) tone(130.8 * 2 ** (c[0] / 12), 0.7, 'triangle', 0.7, at, musicGain);
    if (p >= 0) tone(523.3 * 2 ** (c[p] / 12), 0.28, 'triangle', 0.32, at, musicGain);
    stepNo++; nextNote += party ? 0.14 : 0.22;
  }
}
