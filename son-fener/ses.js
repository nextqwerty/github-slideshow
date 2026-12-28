// Bütün ses ve müzik burada sentezlenir; ses dosyası yoktur.
let ac, out, on = true, mode = 'harita', next = 0, bar = 0; const last = {};
export const ses = { get acik() { return on; }, set acik(v) { on = v; if (out) out.gain.value = v ? .9 : 0; }, mod(m) { mode = m; } };
const wake = () => { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = on ? .9 : 0; out.connect(c).connect(ac.destination); next = ac.currentTime + .1; setInterval(music, 90); } ac.resume().catch(() => { }); } catch { } };
addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
function tone(f, to, len, type = 'triangle', vol = .06, at = 0) { const o = ac.createOscillator(), v = ac.createGain(), t = Math.max(ac.currentTime, at || ac.currentTime); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len + .02); }
let nb; function noise(len, vol, freq, type = 'lowpass', at = 0, to) { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), t = Math.max(ac.currentTime, at || ac.currentTime); s.buffer = nb; f.type = type; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(v).connect(out); s.start(t, Math.random() * .5); s.stop(t + len); }
const seq = (n, d, type, vol) => n.forEach((f, i) => tone(f, f, d * 2.4, type, vol, ac.currentTime + i * d));
const S = {
  okcu: () => { noise(.07, .05, 3200, 'bandpass'); tone(620, 300, .06, 'triangle', .02); }, top: () => { noise(.16, .1, 500); tone(130, 60, .16, 'triangle', .08); }, buz: () => { tone(1500, 900, .14, 'sine', .035); tone(2100, 1500, .1, 'sine', .02); },
  bolt: () => { noise(.16, .07, 2600, 'highpass'); tone(880, 160, .16, 'sawtooth', .035); }, hitTop: () => { noise(.3, .2, 420, 'lowpass', 0, 90); tone(95, 38, .28, 'sine', .2); }, slash: () => { noise(.09, .08, 4200, 'bandpass'); }, crit: () => { tone(1250, 1900, .09, 'square', .025); },
  agir: () => { noise(.16, .16, 1100, 'lowpass', 0, 200); tone(140, 55, .16, 'triangle', .14); }, sars: () => { noise(.4, .25, 500, 'lowpass', 0, 60); tone(90, 30, .4, 'sine', .22); }, bite: () => { noise(.06, .06, 900); tone(210, 130, .06, 'square', .02); }, gor: () => tone(660, 990, .09, 'triangle', .04),
  die: () => { noise(.1, .08, 1500, 'bandpass'); [420, 330, 250].forEach((f, i) => tone(f, f * .8, .05, 'square', .02, ac.currentTime + i * .035)); }, altin: () => { tone(1320, 1320, .07, 'square', .015); tone(1980, 1980, .12, 'square', .015, ac.currentTime + .05); },
  build: () => { noise(.12, .14, 700); tone(180, 120, .12, 'triangle', .12); seq([392, 523], .08, 'triangle', .05); }, up: () => seq([523, 659, 784, 1047], .06, 'triangle', .06), sell: () => seq([523, 392], .08, 'triangle', .05), kart: () => seq([587, 740, 880, 1175], .07, 'triangle', .07), offer: () => seq([440, 554, 659], .09, 'sine', .07),
  leak: () => { noise(.35, .2, 300); tone(200, 60, .45, 'sawtooth', .1); }, wave: () => { tone(147, 147, .7, 'sawtooth', .06); tone(220, 220, .7, 'sawtooth', .05, ac.currentTime + .22); noise(.4, .12, 160); }, boss: () => { tone(60, 38, 1.6, 'sawtooth', .2); noise(1.3, .22, 220); }, spawn: () => noise(.22, .06, 380),
  meteor: () => noise(.6, .1, 400, 'bandpass', 0, 2600), boom: () => { noise(.7, .4, 900, 'lowpass', 0, 60); tone(80, 24, .7, 'sine', .35); }, isik: () => { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, f * 1.01, .7, 'sine', .035, ac.currentTime + i * .05)); }, kasirga: () => { noise(.55, .2, 700, 'bandpass', 0, 3200); },
  combo: () => seq([784, 988, 1175], .05, 'square', .025), level: () => seq([523, 659, 784, 1047, 1319], .07, 'triangle', .07), fall: () => tone(220, 70, .6, 'sawtooth', .08), pop: () => noise(.2, .12, 600, 'lowpass', 0, 120), tik: () => tone(700, 500, .05, 'triangle', .05), hayir: () => tone(170, 120, .14, 'square', .05),
  win: () => { seq([392, 523, 659, 784, 1047], .13, 'triangle', .1); seq([196, 262, 330, 392, 523], .13, 'sawtooth', .035); }, lose: () => seq([330, 294, 262, 196], .2, 'triangle', .1), fener: () => { noise(.8, .12, 500, 'lowpass', 0, 3000); seq([523, 659, 784], .1, 'triangle', .08); }, koy: () => seq([659, 784, 1047, 1319], .1, 'triangle', .08) };
export function cal(k) { if (!ac || ac.state !== 'running' || !on || !S[k]) return; const n = performance.now(); if (n - (last[k] || 0) < 65) return; last[k] = n; S[k](); }
// Müzik: haritada sakin, savaşta davullu, bossta hızlı
const N = { D: 146.8, F: 174.6, G: 196, A: 220, Bb: 233.1, C: 261.6, E: 329.6 }, CH = { harita: [['F', 'A', 'C'], ['C', 'E', 'G'], ['D', 'F', 'A'], ['Bb', 'D', 'F']], savas: [['D', 'F', 'A'], ['D', 'F', 'A'], ['Bb', 'D', 'F'], ['C', 'E', 'G']] }, MEL = [0, 2, 1, 2, 0, 1, 2, 1];
function music() {
  if (!on || ac.state !== 'running') { next = ac.currentTime + .1; return; }
  if (next < ac.currentTime - .5) next = ac.currentTime + .05;
  while (next < ac.currentTime + .25) {
    const boss = mode === 'boss', fight = mode !== 'harita', st = fight ? (boss ? .15 : .185) : .27, ch = CH[fight ? 'savas' : 'harita'][Math.floor(bar / 8) % 4], i = bar % 8, t = next;
    if (i === 0) tone(N[ch[0]] / 2, N[ch[0]] / 2, st * 7, 'triangle', .055, t); if (fight && i % 2 === 0) tone(N[ch[0]] / 2, N[ch[0]] / 2, st * 1.2, 'sawtooth', .016, t);
    if (mode !== 'dalga' || bar % 16 !== 7) { const f = N[ch[MEL[(i + (Math.floor(bar / 8) % 2) * 3) % 8]]] * (fight ? 1 : 2) * (i === 5 ? 2 : 1); tone(f, f, st * 2.2, 'triangle', fight ? .02 : .026, t); }
    if (mode === 'dalga' || boss) { if (i % 4 === 0) { tone(110, 42, .15, 'sine', .15, t); } if (i % 4 === 2) noise(.09, .045, 1800, 'bandpass', t); if (boss && i % 2) noise(.03, .025, 6000, 'highpass', t); }
    next += st; bar++;
  }
}
