// audio.js — all sound is synthesized with WebAudio; no audio files.
// A soft room tone of clock ticks under everything once the clock is wound.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.2, slideTo = null, delay = 0 } = {}) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, { gain = 0.15, delay = 0, lowpass = 1200 } = {}) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  click()    { tone(660, 0.06, { type: 'triangle', gain: 0.08 }); },
  hover()    { tone(990, 0.03, { type: 'sine', gain: 0.02 }); },
  pickup()   { tone(880, 0.12, { type: 'triangle', gain: 0.16 });
               tone(1318, 0.18, { type: 'triangle', gain: 0.14, delay: 0.07 }); },
  locked()   { noiseBurst(0.09, { gain: 0.2, lowpass: 700 });
               tone(140, 0.12, { type: 'square', gain: 0.05 }); },
  unlock()   { noiseBurst(0.05, { gain: 0.22, lowpass: 2400 });
               tone(523, 0.14, { type: 'triangle', gain: 0.16, delay: 0.06 });
               tone(784, 0.22, { type: 'triangle', gain: 0.16, delay: 0.14 }); },
  dialTick() { tone(1175, 0.04, { type: 'square', gain: 0.045 }); },
  keyBeep()  { tone(1046, 0.09, { type: 'sine', gain: 0.14 }); },
  error()    { tone(196, 0.22, { type: 'sawtooth', gain: 0.09 });
               tone(185, 0.26, { type: 'sawtooth', gain: 0.09, delay: 0.1 }); },
  screw()    { noiseBurst(0.16, { gain: 0.1, lowpass: 3000 });
               noiseBurst(0.16, { gain: 0.1, lowpass: 3000, delay: 0.2 }); },
  wind()     { for (let i = 0; i < 6; i++) tone(440 + i * 90, 0.07, { type: 'square', gain: 0.05, delay: i * 0.11 }); },
  chime()    { [659, 523, 784, 1046].forEach((f, i) =>
                 tone(f, 0.7, { type: 'sine', gain: 0.16, delay: i * 0.22 })); },
  tick(hi)   { tone(hi ? 1568 : 1318, 0.03, { type: 'square', gain: 0.025 }); },
  meow()     { tone(620, 0.42, { type: 'sawtooth', gain: 0.05, slideTo: 880 });
               tone(880, 0.3, { type: 'sawtooth', gain: 0.04, slideTo: 540, delay: 0.3 }); },
  doorOpen() { noiseBurst(0.7, { gain: 0.16, lowpass: 500 });
               [392, 523, 659, 784].forEach((f, i) =>
                 tone(f, 0.9, { type: 'triangle', gain: 0.15, delay: 0.25 + i * 0.16 })); },
};
