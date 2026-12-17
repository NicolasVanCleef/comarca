/* COMARCA — sonido chiptune sintetizado */
'use strict';
(function () {
const CM = window.CM;
const S = CM.Sound = { on: true, ctx: null };
try { S.on = localStorage.getItem('comarca.sound') !== '0'; } catch (e) { }
S.unlock = function () {
  if (S.ctx) { if (S.ctx.state === 'suspended') S.ctx.resume(); return; }
  try { S.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { S.ctx = null; }
};
function tone(freq, dur, type = 'square', vol = 0.05, delay = 0, slide = 0) {
  const c = S.ctx; if (!c || !S.on) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.08, delay = 0, freq = 1200) {
  const c = S.ctx; if (!c || !S.on) return;
  const t = c.currentTime + delay;
  const b = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = b;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(c.destination); src.start(t);
}
S.play = function (k) {
  if (!S.ctx || !S.on) return;
  switch (k) {
    case 'tap': tone(660, 0.05, 'square', 0.03); break;
    case 'open': tone(523, 0.06, 'square', 0.035); tone(784, 0.07, 'square', 0.03, 0.05); break;
    case 'build': noise(0.08, 0.08, 0, 700); noise(0.08, 0.08, 0.12, 700); tone(392, 0.08, 'square', 0.03, 0.22); break;
    case 'done': [523, 659, 784].forEach((f, i) => tone(f, 0.09, 'square', 0.035, i * 0.07)); break;
    case 'coin': tone(988, 0.05, 'square', 0.035); tone(1319, 0.12, 'square', 0.035, 0.05); break;
    case 'reveal': tone(440, 0.08, 'triangle', 0.06, 0, 220); tone(880, 0.1, 'triangle', 0.05, 0.08); break;
    case 'bad': tone(220, 0.18, 'sawtooth', 0.04, 0, -80); tone(165, 0.25, 'sawtooth', 0.04, 0.15, -50); break;
    case 'tech': [392, 523, 659, 1047].forEach((f, i) => tone(f, 0.1, 'triangle', 0.06, i * 0.08)); break;
    case 'crown': [523, 523, 784, 1047].forEach((f, i) => tone(f, i === 3 ? 0.3 : 0.1, 'square', 0.04, i * 0.11)); break;
    case 'day': tone(1568, 0.03, 'triangle', 0.03); break;
    case 'win': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.16, 'square', 0.04, i * 0.13)); break;
    case 'lose': [392, 349, 311, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.07, i * 0.22)); break;
  }
};
S.toggle = function () { S.on = !S.on; try { localStorage.setItem('comarca.sound', S.on ? '1' : '0'); } catch (e) { } return S.on; };
})();
