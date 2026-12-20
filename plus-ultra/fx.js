// Effects: one full-screen canvas of particles drawn per Quirk style, hit-stop, camera shake, and synth sounds.
const cv = document.createElement('canvas'); cv.className = 'fxc'; document.body.append(cv)
const g = cv.getContext('2d'); let P = [], raf = 0, W = 0, H = 0, dpr = 1
const fit = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0) }; fit(); addEventListener('resize', fit)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const R = (a, b) => a + Math.random() * (b - a)

function loop() { g.clearRect(0, 0, W, H); P = P.filter(p => p.life > 0)
  for (const p of P) { p.life -= p.dec; p.x += p.vx; p.y += p.vy; p.vx *= p.dr; p.vy = p.vy * p.dr + p.gr; p.r += p.gs; const a = Math.max(0, Math.min(1, p.life))
    g.globalAlpha = a; g.globalCompositeOperation = p.add ? 'lighter' : 'source-over'
    if (p.k === 'ring') { g.strokeStyle = p.c; g.lineWidth = p.w * a; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.stroke() }
    else if (p.k === 'line') { g.strokeStyle = p.c; g.lineWidth = p.w; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * p.len, p.y - p.vy * p.len); g.stroke() }
    else if (p.k === 'shard') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot += p.vr); g.fillStyle = p.c; g.beginPath(); g.moveTo(0, -p.r); g.lineTo(p.r * .5, p.r); g.lineTo(-p.r * .6, p.r * .4); g.fill(); g.restore() }
    else if (p.k === 'bolt') { g.strokeStyle = p.c; g.lineWidth = p.w; g.shadowColor = p.c; g.shadowBlur = 12; g.beginPath(); g.moveTo(p.x, p.y); let x = p.x, y = p.y; for (let i = 0; i < 6; i++) { x += R(-18, 18) + p.vx * 3; y += R(-18, 18) + p.vy * 3; g.lineTo(x, y) } g.stroke(); g.shadowBlur = 0 }
    else if (p.k === 'feather') { g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx)); g.fillStyle = p.c; g.beginPath(); g.ellipse(0, 0, p.r * 2.4, p.r * .55, 0, 0, 7); g.fill(); g.restore() }
    else { const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, p.c); gr.addColorStop(1, 'transparent'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill() } }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'
  raf = P.length ? requestAnimationFrame(loop) : 0 }
const add = o => { if (P.length > (document.body.classList.contains("lite") ? 70 : 260)) return; P.push({ x: 0, y: 0, vx: 0, vy: 0, r: 6, gs: 0, life: 1, dec: .03, dr: .92, gr: 0, c: '#fff', add: true, w: 3, len: 4, rot: 0, vr: 0, ...o }); if (!raf) raf = requestAnimationFrame(loop) }

// one burst per Quirk style. power scales it (1 = normal hit, 2.5 = ultimate)
const STYLE = {
  blast: ['#fff3b0', '#ff9a2a', '#ff4a1a'], fire: ['#fff0a0', '#ff6a1a', '#c81a0a'], ice: ['#ffffff', '#9fe6ff', '#3aa8ff'],
  quake: ['#fff6c8', '#ffd60a', '#ff8a10'], kick: ['#ffffff', '#ffe0f0', '#c8a8ff'], punch: ['#ffffff', '#ffd27a', '#ff8a4a'],
  feather: ['#ff6a5a', '#e8362a', '#7a0a0a'], decay: ['#d8d0f0', '#7a6aa8', '#2a2040'], slam: ['#d8c8ff', '#8a5aff', '#3a1a6a'],
  light: ['#ffffff', '#9ad8ff', '#2a8aff'], dark: ['#e0c8ff', '#7a3aff', '#1a0a3a'], cut: ['#ffffff', '#ff8ab0', '#c8104a'], bluefire: ['#e8faff', '#3ab4ff', '#0a3aa8'], grav: ['#ffffff', '#ffc0d8', '#ff6a9a'], wind: ['#ffffff', '#c8f0e8', '#5ad8b0'], ofa: ['#eaffea', '#5aff8a', '#0a8a3a'] }
export function burst(x, y, fx = 'punch', power = 1) { if (calm) power = Math.min(power, .6)
  const [c1, c2, c3] = STYLE[fx] || STYLE.punch, n = Math.round(22 * power)
  add({ x, y, r: 20, gs: 9 * power, k: 'ring', c: c1, w: 6, dec: .06 }); add({ x, y, r: 30 * power, gs: 4, c: c1, dec: .08 })
  add({ x, y, r: 70 * power, gs: 2, c: c2 + '88', dec: .05 })
  for (let i = 0; i < n; i++) { const a = R(0, 6.28), s = R(4, 15) * power
    if (fx === 'ice') add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, k: 'shard', r: R(5, 13), c: [c1, c2, c3][i % 3], dec: .025, vr: R(-.2, .2), add: false, gr: .25 })
    else if (fx === 'feather') add({ x: x + R(-60, 60), y: y + R(-40, 40), vx: Math.cos(a) * s * .7, vy: Math.sin(a) * s * .7, k: 'feather', r: R(3, 6), c: [c2, c3][i % 2], dec: .02, add: false })
    else if (fx === 'light' || fx === 'ofa') { if (i % 4 === 0) add({ x, y, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4, k: 'bolt', c: c2, w: 2.5, dec: .09 }); add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, k: 'line', c: c1, w: 2, len: 3, dec: .05 }) }
    else if (fx === 'decay') add({ x: x + R(-40, 40), y: y + R(-40, 40), vx: R(-1.5, 1.5), vy: R(-3, -.5), r: R(4, 12), c: [c2, c3][i % 2], dec: .015, add: false, dr: .98 })
    else add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, k: i % 3 ? 'line' : 'dot', r: R(3, 8), c: [c1, c2, c3][i % 3], w: R(2, 4), len: R(2, 5), dec: R(.03, .06), gr: fx === 'quake' || fx === 'slam' ? .3 : 0 }) }
  if (fx === 'blast' || fx === 'fire' || fx === 'slam' || fx === 'quake') for (let i = 0; i < 10 * power; i++) add({ x: x + R(-30, 30), y: y + R(-20, 20), vx: R(-2, 2), vy: R(-3, -.5), r: R(18, 40) * power, gs: .6, c: '#2a2030aa', dec: .012, add: false, dr: .97 })
}
// streak from attacker to target
export function trail(x1, y1, x2, y2, fx = 'punch') { const [c1, c2] = STYLE[fx] || STYLE.punch; for (let i = 0; i < 14; i++) { const t = i / 14; add({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t + R(-10, 10), r: R(10, 22), c: c2 + 'aa', dec: .06 + t * .02 }) } add({ x: x2, y: y2, vx: 0, vy: 0, r: 4, gs: 6, k: 'ring', c: c1, w: 3, dec: .08 }) }
export function aura(x, y, c = '#ff3a2a', n = 40) { for (let i = 0; i < n; i++) { const a = R(0, 6.28); add({ x: x + Math.cos(a) * 60, y: y + Math.sin(a) * 90, vx: 0, vy: R(-5, -2), k: 'line', c, w: R(2, 5), len: R(3, 7), dec: R(.02, .04), dr: 1 }) } }
export function shatter(x, y, c = '#ffd60a') { for (let i = 0; i < 26; i++) { const a = R(0, 6.28), s = R(5, 14); add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3, k: 'shard', r: R(6, 14), c: i % 2 ? c : '#fff', dec: .02, gr: .45, vr: R(-.3, .3), add: false }) } add({ x, y, r: 10, gs: 14, k: 'ring', c, w: 8, dec: .05 }) }
export function heal(x, y) { for (let i = 0; i < 18; i++) add({ x: x + R(-50, 50), y: y + R(-20, 60), vx: 0, vy: R(-2.5, -1), r: R(5, 10), c: '#6aff9a', dec: .025, dr: 1 }) }

// hit-stop: freeze the playback for a beat so hits land
export const pace = { v: +localStorage.pu_speed || 1 }
export const stop = ms => new Promise(r => setTimeout(r, calm ? 0 : ms / pace.v))
export function shake(el, power = 1) { if (calm) return; el.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${-10 * power}px,${6 * power}px)` }, { transform: `translate(${8 * power}px,${-7 * power}px)` }, { transform: `translate(${-5 * power}px,${4 * power}px)` }, { transform: 'translate(0,0)' }], { duration: 320 + 80 * power, easing: 'ease-out' }) }

// ---------- sound: small synth, no files ----------
let ac, master, verb
const mkVerb = a => { const len = a.sampleRate * 1.6, b = a.createBuffer(2, len, a.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3) } const cv = a.createConvolver(); cv.buffer = b; const g = a.createGain(); g.gain.value = .22; cv.connect(g); const inp = a.createGain(); inp.connect(cv); inp.out = g; return Object.assign(inp, { connect: n => g.connect(n) }) }
export function setVol(v) { localStorage.pu_vol = v; if (master) master.gain.value = v / 100 }
const ctx = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = (+(localStorage.pu_vol ?? 60)) / 100; const comp = ac.createDynamicsCompressor(); master.connect(comp).connect(ac.destination); verb = mkVerb(ac); verb.connect(comp) } if (ac.state === 'suspended') ac.resume(); return ac }
const noise = d => { const a = ctx(), b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = b; return s }
export const muted = { v: localStorage.pu_mute === '1' }
export function sfx(kind, power = 1) { if (muted.v) return; try { const a = ctx(), t = a.currentTime, gn = a.createGain(); gn.connect(master)
  const tone = (f1, f2, d, type = 'square', v = .15, dl = 0, wet = 0) => { const o = a.createOscillator(), q = a.createGain(); o.type = type; o.frequency.setValueAtTime(f1, t + dl); o.frequency.exponentialRampToValueAtTime(f2, t + dl + d); q.gain.setValueAtTime(.0001, t + dl); q.gain.linearRampToValueAtTime(v, t + dl + .004); q.gain.exponentialRampToValueAtTime(.0001, t + dl + d); o.connect(q); q.connect(master); if (wet) q.connect(verb); o.start(t + dl); o.stop(t + dl + d) }
  const boom = (d, f, v) => { const n = noise(d), fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(60, t + d); const q = a.createGain(); q.gain.setValueAtTime(v, t); q.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(fl).connect(q); q.connect(master); q.connect(verb); n.start(t) }
  const click = (f, v) => { const n = noise(.02), fl = a.createBiquadFilter(); fl.type = 'highpass'; fl.frequency.value = f; const q = a.createGain(); q.gain.setValueAtTime(v, t); q.gain.exponentialRampToValueAtTime(.0001, t + .02); n.connect(fl).connect(q).connect(master); n.start(t) }
  if (kind === 'hit') { click(1500, .5 * power); boom(.22 * power, 2600, .55 * power); tone(150, 45, .18, 'sine', .5 * power) }
  if (kind === 'big') { click(1200, .7); boom(.8, 3200, .9); tone(110, 28, .7, 'sine', .8); tone(55, 30, .9, 'sine', .4) }
  if (kind === 'break') { boom(.3, 6000, .6); tone(1400, 300, .25, 'sawtooth', .12); tone(900, 200, .3, 'square', .08) }
  if (kind === 'ui') { tone(1320, 1320, .07, 'sine', .07); tone(1980, 1980, .05, 'sine', .025, .015) }
  if (kind === 'hover') { tone(2400, 2400, .025, 'sine', .022); click(6000, .04) }
  if (kind === 'select') { click(3000, .12); tone(660, 660, .09, 'triangle', .08); tone(990, 990, .14, 'sine', .07, .05, 1) }
  if (kind === 'back') { tone(700, 520, .09, 'sine', .07); click(2500, .05) }
  if (kind === 'deny') { tone(180, 160, .14, 'square', .05); tone(170, 150, .14, 'square', .04, .09) }
  if (kind === 'start') { tone(220, 220, 1.2, 'sawtooth', .04, 0, 1); [440, 554, 659, 880].forEach((f, i) => tone(f, f, .9, 'triangle', .06, i * .07, 1)); boom(1, 800, .25) }
  if (kind === 'charge') { tone(200, 1200, .5, 'sawtooth', .07) }
  if (kind === 'ult') { tone(80, 400, 1, 'sawtooth', .12); boom(1.2, 1500, .5) }
  if (kind === 'plus') { tone(110, 880, .9, 'sawtooth', .14); tone(220, 1760, .9, 'square', .06); boom(.8, 4000, .5) }
  if (kind === 'ko') { tone(400, 60, .7, 'sawtooth', .12); boom(.5, 1200, .5) }
  if (kind === 'heal') { tone(600, 1200, .25, 'sine', .08) }
  if (kind === 'whoosh') { const n = noise(.25), fl = a.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.setValueAtTime(400, t); fl.frequency.exponentialRampToValueAtTime(3000, t + .2); const q = a.createGain(); q.gain.setValueAtTime(.25, t); q.gain.exponentialRampToValueAtTime(.0001, t + .25); n.connect(fl).connect(q).connect(master); n.start(t) }
  if (kind === 'win') { [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, f, .7, 'triangle', .07, i * .09, 1); tone(f / 2, f / 2, .7, 'sine', .04, i * .09) }); tone(262, 262, 1.6, 'sawtooth', .025, .45, 1) }
  if (kind === 'sting') { tone(220, 196, .9, 'sawtooth', .06, 0, 1); tone(262, 233, .9, 'sawtooth', .05, 0, 1); tone(110, 98, 1.1, 'sine', .12) }
} catch { } }
