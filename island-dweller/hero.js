// Intros for the timeskip Legendaries and Supreme, built from their art (no shader needed).
// Slit open on the eyes, hard flash, the cut-out slams in over speed lines with a giant name behind it, then the name plate.
// Ultimates for the same cards go through dokkan.js (SET is filled from here).
import { POSE } from './poses.js?v=6b248126'
export const HX = {
  luffy5: { first: 'Monkey D.', name: 'LUFFY', line: 'Gear Fourth! Boundman!', tag: 'Dressrosa · Gear Fourth', ult: ['A fist the size of a house', 'King Kong Gun'], tone: ['#fff2d0', '#ff2a1c', '#140202', '#ffcf3a'], sup: 1, fx: 'haki' },
  doflamingo1: { first: 'Donquixote', name: 'DOFLAMINGO', line: 'Whoever wins decides what justice is', tag: 'Heavenly Demon · King of Dressrosa', ult: ['Every string in the sky', 'God Thread'], tone: ['#fff0f8', '#ff4aa8', '#18020e', '#ffd0e8'], fx: 'slash' },
  sabo1: { first: 'Revolutionary', name: 'SABO', line: 'I am not losing this fruit too', tag: 'Chief of Staff · Flame-Flame Fruit', ult: ['His brother\'s fire', 'Fire Fist'], tone: ['#fff4d8', '#ff7a1a', '#180802', '#ffcf5a'], fx: 'fire' },
  fujitora1: { first: 'Admiral', name: 'FUJITORA', line: 'The dice have not landed yet', tag: 'Issho · Gravity', ult: ['A rock from space', 'Meteor'], tone: ['#f4ecff', '#a86aff', '#0a0418', '#e0c8ff'], fx: 'dust' },
  luffy4: { first: 'Monkey D.', name: 'LUFFY', line: 'I\'m gonna be King of the Pirates', tag: 'Two years later · All three Hakis', ult: ['Every fist he has', 'Elephant Gatling'], tone: ['#fff2d0', '#ff3a1c', '#1a0302', '#ffcf3a'], sup: 1, fx: 'haki' },
  zoro3: { first: 'Roronoa', name: 'ZORO', line: 'Nothing happened', tag: 'Three swords · Two years of Mihawk', ult: ['Nine swords', 'Ashura: Ichibugin'], tone: ['#e8ffe8', '#2ad86a', '#021a0a', '#aaffc0'], fx: 'slash' },
  sanji2: { first: 'Black Leg', name: 'SANJI', line: 'A cook never lets anyone go hungry', tag: 'The Straw Hats\' cook', ult: ['Diable Jambe', 'Hell Memories'], tone: ['#fff0d8', '#ff7a1c', '#1c0802', '#ffd27a'], fx: 'fire' },
  jinbe2: { first: 'Knight of the Sea', name: 'JINBE', line: 'I will not let this island fall', tag: 'Fish-Man Karate Grandmaster', ult: ['The whole sea moves', 'Vagabond Drill'], tone: ['#e0f6ff', '#2a9cff', '#020e22', '#8ad8ff'], fx: 'water' },
  hody1: { first: 'New Fish-Man Pirates', name: 'HODY', line: 'Every pill. Every last one', tag: 'Captain · Energy Steroids', ult: ['Ten thousand times stronger', 'Shark Arrows'], tone: ['#ffe4e0', '#ff2a3a', '#1e0204', '#ff8a8a'], fx: 'water' },
  law2: { first: 'Trafalgar', name: 'LAW', line: 'Room', tag: 'Surgeon of Death · Warlord', ult: ['Inside the Room', 'Gamma Knife'], tone: ['#fff8d8', '#ffd21c', '#100c02', '#9fe8ff'], fx: 'room' },
  caesar1: { first: 'Master', name: 'CAESAR', line: 'Shurororo! Breathe in', tag: 'Gas-Gas Fruit · Punk Hazard', ult: ['The land of the dead', 'Shinokuni'], tone: ['#f4e8ff', '#b04aff', '#12041e', '#d8ff7a'], fx: 'gas' } }
export const has = k => k in HX
// Dokkan Ultimate pictures: wind-up = the cut-out, hit = the full art pushed in, close-up = the cut-out on the face
export const DKSET = Object.fromEntries(Object.entries(HX).map(([k, w]) => [k, { a: `cards/f_${k}.webp?v=6b248126`, b: `art/${k}.webp?v=6b248126`, c: `cards/f_${k}.webp?v=6b248126`, at: `${(POSE[k]?.focus?.[0] ?? .5) * 100}% ${(POSE[k]?.face?.[1] ?? .25) * 100}%`, glow: w.tone[1], deep: w.tone[2], hx: 1 }]))

let styled = false
const CSS = `.hx{position:fixed;inset:0;z-index:92;overflow:hidden;background:#000;border:0;padding:0;margin:0;width:100%;cursor:pointer;color:#fff;text-align:left;font-family:'Dela Gothic One','Alfa Slab One',Impact,sans-serif;--g:#fff;--d:#000;--l:#fff}
.hx>*{position:absolute;pointer-events:none}.hx .bg{inset:-8%;background:var(--a) 50% 25%/cover;filter:blur(14px) brightness(.45) saturate(1.3)}
.hx .gr{inset:0;background:radial-gradient(80% 90% at 62% 55%,color-mix(in srgb,var(--g) 55%,transparent),var(--d) 75%);mix-blend-mode:hard-light;opacity:.9}
.hx .sl{left:0;right:0;top:50%;height:0;transform:translateY(-50%);overflow:hidden;box-shadow:0 0 0 100vmax #000;z-index:5}
.hx .sl b{position:absolute;background:var(--f) no-repeat;background-size:100% 100%}
.hx .ln{inset:-60%;background:repeating-conic-gradient(from 0deg at 50% 50%,#fff0 0 2deg,color-mix(in srgb,var(--l) 70%,transparent) 2.4deg,#fff0 3deg 7deg);-webkit-mask:radial-gradient(#0000 16%,#000 52%);mask:radial-gradient(#0000 16%,#000 52%);opacity:0;mix-blend-mode:screen}
.hx .big{left:0;right:0;top:50%;transform:translateY(-58%);font-size:38vh;line-height:1;white-space:nowrap;color:transparent;-webkit-text-stroke:2px color-mix(in srgb,var(--l) 70%,transparent);opacity:0;letter-spacing:-.02em}
.hx .ch{top:12vh;right:4vw;height:96vh;aspect-ratio:var(--r);background:var(--f) 50% 0/100% 100% no-repeat;filter:drop-shadow(0 0 2px var(--l)) drop-shadow(0 0 5vh var(--g));opacity:0}
.hx .fl{inset:0;background:radial-gradient(#fff,var(--l) 45%,var(--g) 85%);opacity:0;mix-blend-mode:screen;z-index:8}
.hx .em{inset:0;background:radial-gradient(2px 2px at 20% 80%,var(--l),#0000),radial-gradient(3px 3px at 70% 90%,#fff,#0000),radial-gradient(2px 2px at 45% 70%,var(--g),#0000),radial-gradient(2px 2px at 85% 60%,var(--l),#0000);background-size:170px 210px;opacity:0}
.hx .bar{left:0;right:0;height:11vh;background:#000;z-index:9}.hx .bar.t{top:0}.hx .bar.b{bottom:0}
.hx .pl{left:5vw;bottom:15vh;z-index:10;max-width:60vw}.hx .pl em{display:block;font:800 clamp(12px,1.4vw,20px)/1.2 system-ui,sans-serif;letter-spacing:.35em;text-transform:uppercase;color:var(--l);opacity:0}
.hx .pl strong{display:block;font-size:min(13vw,24vh);line-height:.9;transform:skewX(-8deg);color:#fff;text-shadow:0 .03em 0 var(--g),0 .07em 0 var(--d),0 .12em .3em #000c;opacity:0;white-space:nowrap}
.hx .pl p{margin:.5em 0 0;font:700 clamp(14px,1.7vw,24px)/1.3 system-ui,sans-serif;font-style:italic;opacity:0;text-shadow:0 2px 10px #000}
.hx .tg{left:5vw;top:15vh;z-index:10;font:800 clamp(11px,1.2vw,16px)/1 system-ui,sans-serif;letter-spacing:.3em;text-transform:uppercase;padding:8px 12px;border:1px solid color-mix(in srgb,var(--l) 60%,transparent);background:#0008;opacity:0}
.hx .rk{right:5vw;top:15vh;z-index:10;font-size:clamp(16px,2vw,28px);letter-spacing:.2em;color:var(--l);text-shadow:0 0 20px var(--g);opacity:0}
.hx .ring{left:50%;top:50%;width:10vmin;height:10vmin;margin:-5vmin;border-radius:50%;border:2px solid var(--l);box-shadow:0 0 30px var(--g),inset 0 0 30px var(--g);opacity:0;z-index:6}
.hx-c{position:fixed;left:0;top:0;z-index:93;pointer-events:none;transform-origin:0 0}
@media(max-aspect-ratio:17/20){.hx .ch{right:-18vw;height:92vh}.hx .pl strong{font-size:16vw}.hx .big{font-size:24vh}}`
const img = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s })
export const load = k => Promise.all([img(`cards/f_${k}.webp?v=6b248126`), img(`art/${k}.webp?v=6b248126`), img(`cards/${k}.webp?v=6b248126`)])

// to = where the card should land { x, y, w }, like legend.js
export async function intro(k, to, speed = 1) { const w = HX[k]; if (!w) return; const [F, A] = await load(k); if (!styled) { styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s) }
  const [fx, fy, fw] = POSE[k]?.face || [.5, .25, .25], r = F ? F.naturalWidth / F.naturalHeight : .67, L = (w.sup ? 1.35 : 1) / speed, ms = t => t * 1000 * L
  const o = document.createElement('button'); o.className = 'hx'; o.setAttribute('aria-label', 'Skip')
  const sw = innerWidth / Math.max(.12, fw) * .7, sh = sw / r
  o.style.cssText = `--a:url(art/${k}.webp?v=6b248126);--f:url(cards/f_${k}.webp?v=6b248126);--g:${w.tone[1]};--d:${w.tone[2]};--l:${w.tone[3]};--r:${r}`
  o.innerHTML = `<i class="bg"></i><i class="gr"></i><i class="em"></i><i class="ln"></i><b class="big">${w.name} ${w.name}</b><i class="ring"></i><i class="ch"></i><div class="sl"><b style="width:${sw}px;height:${sh}px;left:${innerWidth / 2 - fx * sw}px;top:${-(fy - fw * .12) * sh + innerHeight * .1}px"></b></div><i class="fl"></i><i class="bar t"></i><i class="bar b"></i><span class="tg">${w.tag}</span><span class="rk">${w.sup ? 'SUPREME' : 'LEGENDARY'}</span><div class="pl"><em>${w.first}</em><strong>${w.name}</strong><p>“${w.line}”</p></div>`
  document.body.append(o); document.body.classList.add('lg-on'); const $ = s => o.querySelector(s), A2 = [], T = []
  const an = (s, kf, at, len, opt = {}) => { const e = typeof s === 'string' ? $(s) : s; if (e) A2.push(e.animate(kf, { delay: ms(at), duration: ms(len), fill: 'both', easing: 'cubic-bezier(.2,.7,.2,1)', ...opt })) }
  // 1. the eyes, through a slit
  an('.bar.t', [{ transform: 'translateY(-100%)' }, { transform: 'none' }], 0, .35); an('.bar.b', [{ transform: 'translateY(100%)' }, { transform: 'none' }], 0, .35)
  an('.sl', [{ height: '0vh', opacity: 1 }, { height: '20vh', offset: .3, opacity: 1 }, { height: '20vh', offset: .85, opacity: 1 }, { height: '0vh', opacity: 1, offset: .99 }, { height: '0vh', opacity: 0 }], .15, 1.25)
  an('.sl b', [{ transform: 'translateX(14px) scale(1.02)' }, { transform: 'translateX(-14px) scale(1.08)' }], .15, 1.25, { easing: 'linear' })
  an('.tg', [{ opacity: 0, transform: 'translateX(-30px)' }, { opacity: 1, transform: 'none' }], .35, .5)
  // 2. flash, speed lines, the slam
  an('.fl', [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], 1.3, .45)
  an('.bg', [{ opacity: 0, transform: 'scale(1.2)' }, { opacity: 1, transform: 'scale(1.05)' }], 1.38, 2.6)
  an('.ln', [{ opacity: 0, transform: 'rotate(0)' }, { opacity: .85, offset: .08 }, { opacity: .35, transform: 'rotate(30deg)' }], 1.38, 2.6, { easing: 'linear' })
  an('.em', [{ opacity: 0, backgroundPosition: '0 0' }, { opacity: 1, offset: .2 }, { opacity: .8, backgroundPosition: '0 -700px' }], 1.38, 2.8, { easing: 'linear' })
  an('.big', [{ opacity: 0, transform: 'translate(10%,-58%)' }, { opacity: .55, offset: .1 }, { opacity: .45, transform: 'translate(-30%,-58%)' }], 1.4, 2.8, { easing: 'linear' })
  an('.ch', [{ opacity: 0, transform: 'translateX(35vw) scale(1.15)' }, { opacity: 1, transform: 'translateX(0) scale(1)', offset: .18, easing: 'cubic-bezier(.1,1.2,.3,1)' }, { opacity: 1, transform: 'translateX(-1.5vw) scale(1.04)' }], 1.4, 2.6)
  an(o, [{ transform: 'none' }, { transform: 'translate(-12px,8px)' }, { transform: 'translate(10px,-7px)' }, { transform: 'translate(-6px,4px)' }, { transform: 'none' }], 1.52, .4, { easing: 'linear', fill: 'none' })
  an('.ring', [{ opacity: .9, transform: 'scale(.2)' }, { opacity: 0, transform: 'scale(14)' }], 1.45, .8, { easing: 'ease-out' })
  if (w.sup) an('.ring', [{ opacity: .9, transform: 'scale(.2)', borderColor: '#000' }, { opacity: 0, transform: 'scale(18)' }], 2.1, .9, { easing: 'ease-out', composite: 'replace' })
  // 3. the name
  an('.rk', [{ opacity: 0, letterSpacing: '.8em' }, { opacity: 1, letterSpacing: '.2em' }], 1.8, .7)
  an('.pl em', [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 1.95, .5)
  an('.pl strong', [{ opacity: 0, transform: 'skewX(-8deg) scale(2.2)', filter: 'brightness(3) blur(6px)' }, { opacity: 1, transform: 'skewX(-8deg) scale(1)', filter: 'brightness(1) blur(0)', offset: .25, easing: 'cubic-bezier(.2,1.4,.4,1)' }, { opacity: 1, transform: 'skewX(-8deg) scale(1.03)' }], 2.05, 1.8)
  an('.pl p', [{ opacity: 0 }, { opacity: 1 }], 2.45, .6)
  const end = 4.1
  const full = await new Promise(done => { let over = false; const stop = f => { if (over) return; over = true; clearTimeout(t); removeEventListener('keydown', key, true); done(f) }, key = e => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); stop(false) } }, t = setTimeout(() => stop(true), ms(end)); o.onclick = e => { e.stopPropagation(); stop(false) }; addEventListener('keydown', key, true) })
  document.body.classList.remove('lg-on')
  if (full && to) { const c = new Image(); c.src = `cards/${k}.webp?v=6b248126`; c.className = 'hx-c'; c.alt = ''; await c.decode().catch(() => { }); document.body.append(c); const z = Math.min(innerHeight * .82 / 1.42, innerWidth * .8), x = innerWidth / 2 - z / 2, y = innerHeight * .08; c.style.width = z + 'px'; o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420 / speed, fill: 'forwards', easing: 'ease-in' })
    await c.animate([{ transform: `translate(${x}px,${y}px) scale(1.25) rotate(-5deg)`, opacity: 0, filter: 'brightness(3)' }, { transform: `translate(${x}px,${y}px) scale(1) rotate(0)`, opacity: 1, filter: 'brightness(1.1)', offset: .42 }, { transform: `translate(${to.x - z / 2}px,${to.y + to.w * .71 - z * .71}px) scale(${to.w / z})`, opacity: 1, filter: 'brightness(1)' }], { duration: 720 / speed, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).finished.catch(() => { }); c.remove() }
  else await o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: full ? 300 : 120, fill: 'forwards' }).finished.catch(() => { })
  A2.forEach(a => a.cancel()); o.remove() }
