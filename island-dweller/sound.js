// All the game's sound, made live in the browser: no audio files. Music loops per page, effects for fights and menus.
// Turned on and off in Settings (scenes().music / scenes().sfx). Nothing plays until the player has touched the page.
import { scenes } from './ui.js?v=6b24797b'

let X = null, out, musBus, sfxBus, verb, noiseBuf
const on = k => scenes()[k] !== 0
function boot() { if (X) return X.state === 'suspended' ? (X.resume(), X) : X; const C = window.AudioContext || window.webkitAudioContext; if (!C) return null
  X = new C(); out = X.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 4; out.connect(X.destination)
  musBus = X.createGain(); musBus.gain.value = on('music') ? .32 : 0; musBus.connect(out); sfxBus = X.createGain(); sfxBus.gain.value = on('sfx') ? .55 : 0; sfxBus.connect(out)
  verb = X.createConvolver(); const L = X.sampleRate * 2.2, ir = X.createBuffer(2, L, X.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2) } verb.buffer = ir; const vg = X.createGain(); vg.gain.value = .28; verb.connect(vg); vg.connect(out)
  noiseBuf = X.createBuffer(1, X.sampleRate, X.sampleRate); const n = noiseBuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1
  return X }
const unlock = () => { boot(); if (want && !playing) start(want) }
addEventListener('pointerdown', unlock, { capture: true }); addEventListener('keydown', unlock, { capture: true })
export const refresh = () => { if (!X) return; musBus.gain.setTargetAtTime(on('music') ? .32 : 0, X.currentTime, .1); sfxBus.gain.setTargetAtTime(on('sfx') ? .55 : 0, X.currentTime, .05) }

// ---------------------------------------------------------------- instruments
const hz = m => 440 * Math.pow(2, (m - 69) / 12)
function env(g, t, a, peak, d, sus = 0) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(.0001, sus || .0001), t + a + d) }
function osc(type, f, t, len, vol, bus, { a = .005, fq = 0, q = 1, det = 0, wet = 0 } = {}) { const o = X.createOscillator(), g = X.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; let n = o; if (fq) { const b = X.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = fq; b.Q.value = q; o.connect(b); n = b } n.connect(g); env(g, t, a, vol, len); g.connect(bus); if (wet) { const w = X.createGain(); w.gain.value = wet; g.connect(w); w.connect(verb) } o.start(t); o.stop(t + a + len + .05); return o }
function noise(t, len, vol, bus, { type = 'bandpass', f = 2000, q = 1, a = .002, to } = {}) { const s = X.createBufferSource(), b = X.createBiquadFilter(), g = X.createGain(); s.buffer = noiseBuf; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len); b.Q.value = q; s.connect(b); b.connect(g); env(g, t, a, vol, len); g.connect(bus); s.start(t); s.stop(t + len + .05) }
const I = {
  pluck: (m, t, v = .22) => { osc('triangle', hz(m), t, .5, v, musBus, { fq: 2600, wet: .25 }); osc('square', hz(m), t, .12, v * .25, musBus, { fq: 1800 }) },
  squeeze: (m, t, len, v = .1) => { for (const d of [-7, 7]) { const o = osc('sawtooth', hz(m), t, len, v, musBus, { a: .03, fq: 1700, det: d, wet: .3 }); const l = X.createOscillator(), lg = X.createGain(); l.frequency.value = 5.2; lg.gain.value = 9; l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t + len + .1) } },
  lead: (m, t, len, v = .12) => { osc('square', hz(m), t, len, v, musBus, { a: .01, fq: 3200, wet: .35 }); osc('sawtooth', hz(m + 12), t, len * .8, v * .3, musBus, { fq: 2400 }) },
  bass: (m, t, len, v = .3) => { osc('triangle', hz(m), t, len, v, musBus, { fq: 900 }); osc('sine', hz(m - 12), t, len, v * .7, musBus) },
  pad: (ms, t, len, v = .045) => ms.forEach(m => { osc('sawtooth', hz(m), t, len, v, musBus, { a: .4, fq: 900, det: 5, wet: .5 }) }),
  kick: (t, v = .7) => { const o = X.createOscillator(), g = X.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); env(g, t, .002, v, .22); o.connect(g); g.connect(musBus); o.start(t); o.stop(t + .3) },
  snare: (t, v = .3) => { noise(t, .16, v, musBus, { f: 1800, q: .7 }); osc('triangle', 190, t, .08, v * .5, musBus) },
  hat: (t, v = .08) => noise(t, .04, v, musBus, { type: 'highpass', f: 7000 }),
  tamb: (t, v = .07) => noise(t, .09, v, musBus, { type: 'highpass', f: 9000, a: .004 }) }

// ---------------------------------------------------------------- songs
// each song: bpm, steps per bar, bars of [chord root, chord notes], melody as [step, midi, length in steps], a groove
const D = 50, A3 = 57
const SONGS = {
  // the sea: a 6/8 shanty, D minor, accordion over plucked chords
  sea: { bpm: 118, step: 1 / 3, per: 6, bars: [[38, [62, 65, 69]], [36, [60, 64, 67]], [34, [58, 62, 65]], [33, [57, 61, 64]], [38, [62, 65, 69]], [36, [60, 64, 67]], [34, [58, 62, 65]], [33, [57, 61, 64, 67]]],
    mel: [[0, 74, 2], [2, 72, 1], [3, 74, 2], [5, 76, 1], [6, 77, 3], [9, 76, 2], [11, 74, 1], [12, 70, 2], [14, 72, 1], [15, 74, 3], [18, 73, 2], [20, 71, 1], [21, 69, 3], [24, 74, 2], [26, 76, 1], [27, 77, 2], [29, 79, 1], [30, 81, 3], [33, 79, 2], [35, 77, 1], [36, 77, 2], [38, 76, 1], [39, 74, 2], [41, 72, 1], [42, 73, 3], [45, 69, 3]],
    groove: (s, t, B) => { const k = s % 6; if (k === 0) { I.kick(t, .45); I.bass(B[0], t, .5) } if (k === 3) { I.bass(B[0] + 7, t, .4); I.snare(t, .12) } I.pluck(B[1][[0, 1, 2, 1, 2, 1][k]] - 12, t, .1); if (k % 3 === 2) I.tamb(t) }, lead: 'squeeze' },
  // the shop: easy, warm, a bit cheeky
  shop: { bpm: 96, step: 1 / 2, per: 8, bars: [[41, [65, 69, 72, 76]], [38, [62, 65, 69, 72]], [43, [67, 70, 74, 77]], [36, [64, 67, 70, 72]]],
    mel: [[0, 81, 2], [3, 79, 1], [4, 77, 2], [6, 76, 2], [8, 77, 3], [12, 74, 4], [16, 79, 2], [19, 77, 1], [20, 76, 2], [22, 74, 2], [24, 72, 6]],
    groove: (s, t, B) => { const k = s % 8; if (k === 0 || k === 5) I.bass(B[0], t, .5, .25); if (k === 2 || k === 6) I.pad(B[1].map(m => m - 12), t, .3, .03); if (k % 2 === 1) I.hat(t, .04); if (k === 4) I.snare(t, .06) }, lead: 'pluckLead' },
  // fights: driving, E minor, drums up front
  fight: { bpm: 152, step: 1 / 2, per: 8, bars: [[40, [64, 67, 71]], [36, [60, 64, 67]], [38, [62, 66, 69]], [35, [59, 63, 66]], [40, [64, 67, 71]], [36, [60, 64, 67]], [33, [57, 60, 64]], [35, [59, 63, 66, 69]]],
    mel: [[0, 76, 2], [2, 79, 2], [4, 83, 3], [7, 81, 1], [8, 79, 2], [10, 76, 2], [12, 74, 4], [16, 74, 2], [18, 78, 2], [20, 81, 3], [23, 79, 1], [24, 78, 4], [28, 75, 4], [32, 76, 2], [34, 79, 2], [36, 83, 2], [38, 86, 2], [40, 84, 3], [43, 83, 1], [44, 79, 4], [48, 81, 2], [50, 79, 2], [52, 76, 4], [56, 75, 4], [60, 78, 4]],
    groove: (s, t, B) => { const k = s % 8; if (k === 0 || k === 3 || k === 6) I.kick(t, .6); if (k === 2 || k === 6) I.snare(t, .28); I.hat(t, k % 2 ? .05 : .08); I.bass(B[0] + (k === 7 ? 7 : 0), t, .18, .28); if (k === 0) I.pad(B[1], t, 1.4, .03) }, lead: 'lead' },
  // big fights: heavier and slower, a choir-ish pad
  boss: { bpm: 132, step: 1 / 2, per: 8, bars: [[40, [64, 67, 71]], [41, [65, 69, 72]], [40, [64, 67, 71]], [38, [62, 65, 69]]],
    mel: [[0, 76, 4], [4, 77, 4], [8, 76, 2], [10, 74, 2], [12, 71, 4], [16, 76, 3], [19, 79, 1], [20, 77, 4], [24, 74, 4], [28, 72, 2], [30, 71, 2]],
    groove: (s, t, B) => { const k = s % 8; if (k === 0 || k === 1 || k === 4) I.kick(t, .7); if (k === 4) I.snare(t, .35); if (k % 2 === 0) I.hat(t, .06); I.bass(B[0], t, .2, .32); if (k === 0) I.pad(B[1].concat(B[1][0] + 12), t, 2.6, .04) }, lead: 'lead' } }
I.pluckLead = (m, t, len) => I.pluck(m, t, .16)

let want = null, playing = null, timer = 0, step = 0, next = 0
const LEAD = { squeeze: (m, t, l) => I.squeeze(m, t, l), lead: (m, t, l) => I.lead(m, t, l), pluckLead: (m, t, l) => I.pluckLead(m, t, l) }
function start(k) { if (!X || !SONGS[k]) return; stop(); playing = k; const S = SONGS[k], sp = 60 / S.bpm * S.step * 2 * (S.per === 6 ? .5 : 1); step = 0; next = X.currentTime + .1
  const len = S.bars.length * S.per, mel = new Map(S.mel.map(n => [n[0], n]))
  const tick = () => { while (next < X.currentTime + .25) { const s = step % len, B = S.bars[Math.floor(s / S.per)]; S.groove(s, next, B); const m = mel.get(s); if (m) LEAD[S.lead](m[1], next, m[2] * sp * .95); next += sp; step++ } }
  tick(); timer = setInterval(tick, 60) }
function stop() { clearInterval(timer); timer = 0; playing = null }
// which song belongs to which page
const PAGE = { home: 'sea', voyage: 'sea', crew: 'shop', shop: 'shop', armoury: 'shop', theatre: 'sea', battle: 'sea' }
export function music(k) { k = PAGE[k] || k; if (want === k && playing === k) return; want = k; if (!X) return; if (X.state === 'suspended') X.resume(); const was = playing; if (was) { musBus.gain.setTargetAtTime(0, X.currentTime, .15); setTimeout(() => { start(k); refresh() }, 450) } else start(k) }
// Ultimates and intros duck the music under them
export function duck(len = 2) { if (!X || !on('music')) return; const t = X.currentTime; musBus.gain.cancelScheduledValues(t); musBus.gain.setTargetAtTime(.08, t, .05); musBus.gain.setTargetAtTime(.32, t + len, .4) }

// ---------------------------------------------------------------- effects
const FX = {
  click: t => { osc('triangle', 880, t, .05, .12, sfxBus); osc('sine', 1320, t + .015, .04, .06, sfxBus) },
  tab: t => { osc('triangle', 660, t, .06, .1, sfxBus); osc('triangle', 990, t + .04, .07, .08, sfxBus) },
  hit: t => { noise(t, .12, .5, sfxBus, { f: 900, q: .8, to: 200 }); osc('sine', 120, t, .12, .5, sfxBus) },
  crit: t => { noise(t, .25, .6, sfxBus, { f: 2400, q: .6, to: 180 }); osc('square', 220, t, .2, .2, sfxBus, { fq: 1200 }); osc('sine', 70, t, .3, .6, sfxBus) },
  miss: t => noise(t, .2, .25, sfxBus, { f: 400, q: 2, to: 3000 }),
  slash: t => noise(t, .18, .4, sfxBus, { type: 'highpass', f: 2500, to: 9000 }),
  special: t => { noise(t, .3, .35, sfxBus, { f: 600, q: 1.5, to: 4000 }); osc('sawtooth', 220, t, .3, .12, sfxBus, { fq: 2000 }); osc('sawtooth', 330, t + .08, .3, .1, sfxBus, { fq: 2000 }) },
  riser: t => { const o = X.createOscillator(), g = X.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(880, t + 1.1); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + 1); g.gain.linearRampToValueAtTime(0, t + 1.15); const b = X.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = 2400; o.connect(b); b.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 1.2); noise(t, 1.1, .2, sfxBus, { f: 300, q: 1, to: 6000, a: 1 }) },
  boom: t => { const o = X.createOscillator(), g = X.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(30, t + .9); env(g, t, .003, .95, 1.1); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 1.2); noise(t, 1.2, .7, sfxBus, { type: 'lowpass', f: 3000, to: 120 }); const w = X.createGain(); w.gain.value = .5; g.connect(w); w.connect(verb) },
  ult: t => { FX.riser(t); FX.boom(t + 1.05) },
  intro: t => { FX.riser(t + .9); FX.boom(t + 1.9); osc('sawtooth', hz(40), t + 1.9, 1.6, .12, sfxBus, { fq: 600, wet: .5 }); osc('sawtooth', hz(47), t + 1.9, 1.6, .1, sfxBus, { fq: 600, wet: .5 }) },
  heal: t => [72, 76, 79, 84].forEach((m, i) => osc('sine', hz(m), t + i * .06, .35, .12, sfxBus, { wet: .5 })),
  haki: t => { osc('sawtooth', 55, t, .6, .3, sfxBus, { fq: 400 }); noise(t, .5, .3, sfxBus, { f: 150, q: 3 }) },
  burn: t => noise(t, .5, .3, sfxBus, { type: 'lowpass', f: 1500, to: 400, a: .05 }),
  ko: t => { osc('square', 330, t, .18, .14, sfxBus, { fq: 1600 }); osc('square', 247, t + .16, .18, .14, sfxBus, { fq: 1600 }); osc('square', 165, t + .32, .5, .16, sfxBus, { fq: 1400 }); FX.boom(t) },
  turn: t => { osc('triangle', 523, t, .08, .08, sfxBus); osc('triangle', 784, t + .07, .1, .08, sfxBus) },
  coin: t => { osc('square', 1318, t, .06, .07, sfxBus, { fq: 4000 }); osc('square', 1760, t + .06, .2, .07, sfxBus, { fq: 4000 }) },
  pack: t => { for (let i = 0; i < 10; i++) osc('sine', hz(84 + [0, 4, 7, 11, 12, 16, 19, 23, 24, 28][i]), t + i * .045, .4, .06, sfxBus, { wet: .6 }); noise(t, .8, .15, sfxBus, { type: 'highpass', f: 6000, a: .3 }) },
  rare: t => [67, 71, 74, 79].forEach((m, i) => osc('triangle', hz(m), t + i * .07, .4, .12, sfxBus, { wet: .5 })),
  legend: t => { FX.boom(t); [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => osc('sawtooth', hz(m), t + .1 + i * .05, 1.2, .05, sfxBus, { fq: 3000, wet: .6 })) },
  win: t => { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79, 84]].forEach((c, i) => c.forEach(m => osc('square', hz(m), t + i * .16, i === 3 ? 1.2 : .15, .06, sfxBus, { fq: 3000, wet: .4 }))); osc('sine', hz(36), t + .48, 1.2, .3, sfxBus) },
  lose: t => [[64, 67], [63, 66], [62, 65], [57, 61]].forEach((c, i) => c.forEach(m => osc('triangle', hz(m), t + i * .3, i === 3 ? 1.4 : .3, .1, sfxBus, { fq: 1500, wet: .5 }))) }
export function sfx(k, delay = 0) { if (!on('sfx') || !boot() || !FX[k]) return; try { FX[k](X.currentTime + .01 + delay) } catch { } }

// fight events from battle.js
let lastHit = 0
export function ev(e) { const now = performance.now(); switch (e.type) {
  case 'hit': if (e.miss) return sfx('miss'); if (now - lastHit < 60) return; lastHit = now; return sfx(e.crit ? 'crit' : 'hit')
  case 'move': return e.a === 'ult' ? duck(2.8) : sfx(e.a === 'special' ? 'special' : 'slash')
  case 'ko': return sfx('ko'); case 'heal': return sfx('heal'); case 'haki': return sfx('haki'); case 'burn': return sfx('burn'); case 'turn': return sfx('turn') } }

// every button in the game gets a soft click
addEventListener('click', e => { const b = e.target.closest?.('button,[role=button],a'); if (!b) return; sfx(b.closest('#tabs,.bt-tabs,.sy .tabs') ? 'tab' : 'click') }, true)
export const status = () => ({ state: X?.state, playing, step, want })
