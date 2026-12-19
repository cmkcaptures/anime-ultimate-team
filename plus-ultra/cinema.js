// Movie-style intro (~2 min). Our own script, no quotes from the source.
import { burst, shake } from './fx.js'

const S = [
  { t: 'card', txt: 'THERE WAS A TIME', sub: 'when crime had a ceiling', d: 4200 },
  { k: 'allmight', cam: 'pushL', d: 6200, sub: 'For forty years, one man stood between the country and the dark.' },
  { k: 'amface', cam: 'closeR', d: 6000, sub: 'One smile. One fist. And everyone slept a little easier.', grade: 'warm' },
  { t: 'title', txt: 'THE SYMBOL OF PEACE', d: 3600 },
  { t: 'card', txt: '', sub: 'But every symbol has a price.', d: 4200, beat: 1 },
  { k: 'afo2', cam: 'pushC', d: 6200, sub: 'Somewhere in the dark, someone had waited a lifetime to collect it.', grade: 'cold' },
  { k: 'afo', cam: 'closeL', d: 5800, sub: 'He never wanted the city. He wanted the man who protected it.', grade: 'cold', glitch: 1 },
  { t: 'title', txt: 'KAMINO WARD', sm: 'THE LAST NIGHT', d: 3200 },
  { k: 'kamino', cam: 'shakeIn', d: 5200, sub: 'One last fight. Everything he had left.', grade: 'fire', rumble: 1 },
  { t: 'cuts', seq: ['kamino', 'afo', 'allmight', 'afo2', 'kamino', 'afo', 'amface'], d: 3400 },
  { t: 'impact', txt: 'SMASH', d: 2600 },
  { t: 'card', txt: '', sub: '', d: 2200 },
  { k: 'ruins', cam: 'pullC', d: 6400, sub: 'When the smoke cleared, he was still standing. Barely.', grade: 'ash' },
  { k: 'amcity', cam: 'pushC', d: 5400, sub: 'He pointed straight at the cameras. At everyone watching. At the future.', grade: 'ash' },
  { t: 'title', txt: 'THE SYMBOL RETIRES', d: 3400 },
  { k: 'shigaraki', cam: 'pushR', d: 5400, sub: 'The villains were watching too.', grade: 'vio' },
  { k: 'shigaraki', cam: 'closeL', d: 5000, sub: 'No ceiling now. Nobody left who scares them.', grade: 'vio', glitch: 1 },
  { k: 'nomu', cam: 'shakeIn', d: 4400, sub: 'And they had been building monsters.', grade: 'blood', rumble: 1 },
  { k: 'amdeku', cam: 'pushC', d: 5400, sub: 'A kid in a green suit carries what was passed on.', grade: 'green' },
  { k: 'deku', cam: 'closeC', d: 4600, sub: 'He is not ready. He is going anyway.', grade: 'green' },
  { t: 'title', txt: 'THE SUCCESSOR', d: 3200 },
  { k: 'endeavor', cam: 'pushL', d: 5400, sub: 'The new Number One never wanted the job like this.', grade: 'fire' },
  { k: 'hawks', cam: 'pushR', d: 5200, sub: 'Number Two is already looking past him.', grade: 'warm' },
  { k: 'mirko', cam: 'closeR', d: 4400, sub: 'The whole top ten is shaking.' },
  { t: 'card', txt: '', sub: 'Tonight, the first Hero Billboard Chart of a new era goes live.', d: 5200 },
  { t: 'card', txt: '', sub: 'Ninety-nine names. One of them is yours.', d: 5200, beat: 1 },
  { t: 'logo', d: 6500 }]

let ac, master
const A = () => { try { if (!ac) { ac = new AudioContext(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination) } return ac } catch { return null } }
const tone = (f, d, type = 'sine', v = .06, slide = 1) => { const c = A(); if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, c.currentTime); o.frequency.exponentialRampToValueAtTime(f * slide, c.currentTime + d); g.gain.setValueAtTime(.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(v, c.currentTime + Math.min(.4, d / 3)); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + d); o.connect(g).connect(master); o.start(); o.stop(c.currentTime + d + .05) }
const noise = (d, v = .2, lp = 400) => { const c = A(); if (!c) return; const b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.value = lp; g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(master); s.start() }
const boom = () => { tone(70, 1.6, 'sine', .35, .4); noise(1.4, .5, 300) }
const hit = () => { tone(120, .4, 'square', .12, .3); noise(.3, .3, 1200) }
const beat = () => { tone(55, .25, 'sine', .4, .6); setTimeout(() => tone(50, .3, 'sine', .3, .6), 260) }
const swell = () => { tone(110, 3.2, 'sawtooth', .025, 2); tone(165, 3.2, 'triangle', .03, 2) }
let pad
const padOn = () => { const c = A(); if (!c || pad) return; pad = [55, 82.4, 110, 164.8].map((f, i) => { const o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); o.type = i % 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = 500; g.gain.value = 0; g.gain.linearRampToValueAtTime(.018, c.currentTime + 4); o.connect(l).connect(g).connect(master); o.start(); return [o, g] }) }
const padOff = () => { if (!pad || !ac) return; pad.forEach(([o, g]) => { g.gain.cancelScheduledValues(ac.currentTime); g.gain.linearRampToValueAtTime(0, ac.currentTime + 1.5); o.stop(ac.currentTime + 1.6) }); pad = null }

export async function cinema(host, stopped) {
  host.innerHTML = `<div class="cn"><div class="cn-shot a"></div><div class="cn-shot b"></div><div class="cn-grade"></div><div class="cn-text"></div>
    <div class="cn-grain"></div><div class="cn-vig"></div><div class="cn-flash"></div><div class="cn-bar t"></div><div class="cn-bar b"></div><p class="cn-sub"></p></div>`
  const R = host.querySelector('.cn'), shots = [...R.querySelectorAll('.cn-shot')], txt = R.querySelector('.cn-text'), sub = R.querySelector('.cn-sub'), fl = R.querySelector('.cn-flash'), gr = R.querySelector('.cn-grade')
  let L = 0
  const w = async ms => { const t = Date.now(); while (Date.now() - t < ms) { if (stopped()) return true; await new Promise(r => setTimeout(r, 40)) } return stopped() }
  const flash = (o = 1, ms = 500) => { fl.style.transition = 'none'; fl.style.opacity = o; void fl.offsetWidth; fl.style.transition = `opacity ${ms}ms ease-out`; fl.style.opacity = 0 }
  const say = async (s, d) => { sub.classList.remove('on'); if (!s) return; await new Promise(r => setTimeout(r, 380)); sub.textContent = s; void sub.offsetWidth; sub.classList.add('on'); sub.style.setProperty('--d', d - 900 + 'ms') }
  const show = (k, cam, d, grade, glitch) => { const n = shots[L ^ 1], o = shots[L]; n.className = `cn-shot ${L ? 'a' : 'b'} on cam-${cam}${glitch ? ' gl' : ''}`; n.style.backgroundImage = `url(art/${k}.webp)`; n.style.setProperty('--d', d + 900 + 'ms'); o.classList.remove('on'); L ^= 1; gr.className = 'cn-grade ' + (grade || '') }
  const clear = () => { shots.forEach(s => s.classList.remove('on')); gr.className = 'cn-grade' }
  R.classList.add('in'); padOn()
  for (const s of S) {
    if (stopped()) break
    txt.className = 'cn-text'; txt.innerHTML = ''
    if (!s.t) { show(s.k, s.cam, s.d, s.grade, s.glitch); say(s.sub, s.d); if (s.rumble) { boom(); shake(R, .8) } else tone(220 + Math.random() * 60, 1.2, 'sine', .02); if (await w(s.d)) break; continue }
    sub.classList.remove('on')
    if (s.t === 'card') { clear(); if (s.txt) { txt.className = 'cn-text card'; txt.innerHTML = `<b>${s.txt}</b>` } if (s.beat) beat(); say(s.sub, s.d); if (await w(s.d)) break }
    else if (s.t === 'title') { txt.className = 'cn-text title'; txt.innerHTML = `${s.sm ? `<small>${s.sm}</small>` : ''}<b>${s.txt}</b><i></i>`; hit(); if (await w(s.d)) break }
    else if (s.t === 'cuts') { const step = s.d / s.seq.length; for (const k of s.seq) { show(k, 'snap', step, 'fire'); flash(.7, 180); hit(); shake(R, 1.2); if (await w(step)) break } }
    else if (s.t === 'impact') { clear(); flash(1, 1400); boom(); shake(R, 2); burst(innerWidth / 2, innerHeight / 2, 'ofa', 3); txt.className = 'cn-text impact'; txt.innerHTML = `<b>${s.txt}</b>`; if (await w(s.d)) break; padOff(); setTimeout(padOn, 2200) }
    else if (s.t === 'logo') { clear(); swell(); setTimeout(() => { boom(); flash(.9, 900); burst(innerWidth / 2, innerHeight / 2, 'blast', 2.5) }, 900); txt.className = 'cn-text logo'; txt.innerHTML = '<b>PLUS ULTRA</b><span>ROAD TO NUMBER ONE</span>'; if (await w(s.d)) break }
  }
  sub.classList.remove('on'); padOff(); R.classList.add('out'); await new Promise(r => setTimeout(r, 900))
}
