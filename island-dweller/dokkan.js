// Dokkan-style Ultimates: three strong pictures cut together hard, with flashes, shake and speed lines doing the moving.
// Each entry: a = wind-up picture, b = the hit, c = the close-up (a cutout, cropped to the face by POSE), plus where to push the camera
import { WHO } from './legend.js?v=6b2418f4'
import { POSE } from './poses.js?v=6b2418f4'
import { DKSET } from './hero.js?v=6b2418f4'
export const SET = { akainu1: { a: 'art/akainu.webp?v=6b2418f4', b: 'art/akainu1.webp?v=6b2418f4', c: 'cards/f_akainu1.webp?v=6b2418f4', at: '22% 18%', glow: '#ff5a14', deep: '#2a0400' }, ...DKSET }
export const has = k => k in SET
export const pics = k => SET[k] ? [SET[k].a, SET[k].b, SET[k].c] : []
const CSS = `.dk{position:fixed;inset:0;z-index:90;overflow:hidden;background:#070102;cursor:pointer;border:0;padding:0;margin:0;width:100%;display:block;color:#fff;font-family:'Dela Gothic One',sans-serif;text-align:left}body.dk-on .world{visibility:hidden}
.dk>i{position:absolute;inset:0;background-repeat:no-repeat;opacity:0}.dk .s1{background:radial-gradient(70% 90% at 70% 60%,var(--g),var(--d) 70%)}.dk .s1 b{position:absolute;right:-4vw;bottom:-6vh;height:118vh;aspect-ratio:2/3;background:var(--a) 50% 0/cover;filter:drop-shadow(0 0 4vh var(--g))}
.dk .s2{background:var(--b) var(--at)/cover}.dk .s3{background:radial-gradient(60% 80% at 62% 45%,var(--g),var(--d) 75%)}.dk .s3 b{position:absolute;inset:0;background:var(--c) no-repeat;background-size:var(--cz);background-position:var(--cp)}
.dk .ln{position:absolute;inset:-50%;background:repeating-conic-gradient(from 0deg at 50% 50%,#fff0 0 2.2deg,#fff6 2.6deg,#fff0 3.2deg 9deg);mix-blend-mode:overlay;opacity:0;-webkit-mask:radial-gradient(#0000 18%,#000 55%);mask:radial-gradient(#0000 18%,#000 55%)}
.dk .fl{position:absolute;inset:0;background:radial-gradient(#fff,#ffd27a 40%,var(--g) 80%);opacity:0;mix-blend-mode:screen}.dk .em{position:absolute;inset:0;background:radial-gradient(2px 2px at 20% 80%,#ffb15a,#0000),radial-gradient(3px 3px at 70% 90%,#ffd08a,#0000),radial-gradient(2px 2px at 45% 70%,#ff8a3a,#0000),radial-gradient(2px 2px at 85% 60%,#ffc06a,#0000);background-size:180px 220px;opacity:0}
.dk .bar{opacity:1;position:absolute;left:0;right:0;height:11vh;background:#000;z-index:3}.dk .bar.t{top:0}.dk .bar.b{bottom:0}
.dk .t1{position:absolute;left:5vw;top:15vh;z-index:4;font-size:clamp(20px,2.8vw,50px);opacity:0;transform:skewX(-9deg);text-shadow:0 3px 16px #000}
.dk .t2{position:absolute;left:4vw;bottom:15vh;z-index:4;font-size:min(7.6vw,15vh);line-height:.95;opacity:0;transform:skewX(-9deg);color:#fff4dc;text-shadow:0 .04em 0 var(--g),0 .09em 0 #3a0700,0 .15em .25em #000c;white-space:nowrap}
@media(max-aspect-ratio:17/20){.dk .s1 b{right:-30vw}.dk .t2{font-size:11vw;white-space:normal}}`
let styled = false
export function ult(k, speed = 1) { const P = SET[k]; if (!P) return Promise.reject(Error('none')); if (!styled) { styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s) }
  const [fx, fy, fw] = POSE[k].face, im = new Image(); im.src = P.c; const hr = P.hx ? (im.naturalWidth ? im.naturalHeight / im.naturalWidth : 1.5) : 1, z = P.hx ? Math.min(2.4, .42 / fw) : .55 / fw, o = document.createElement('button'); o.className = 'dk'; o.setAttribute('aria-label', 'Skip')
  o.style.cssText = `--a:url(${P.a});--b:url(${P.b});--c:url(${P.c});--g:${P.glow};--d:${P.deep};--at:${P.at};--cz:${z * 100}vh;--cp:calc(62vw - ${fx * z * 100}vh) calc(48vh - ${fy * hr * z * 100}vh)`
  o.innerHTML = `<i class="s1"><b></b></i><i class="s2"></i><i class="s3"><b></b></i><i class="em"></i><i class="ln"></i><i class="fl"></i><i class="bar t"></i><i class="bar b"></i><p class="t1">${WHO[k]?.ult[0] || ''}</p><p class="t2">${(WHO[k]?.ult[1] || '').toUpperCase()}</p>`
  document.body.append(o); document.body.classList.add('dk-on'); const $ = s => o.querySelector(s), ms = t => t * 1000 / speed, all = []
  const T = [], hide = (el, at) => T.push(setTimeout(() => { $(el).style.visibility = 'hidden' }, ms(at))), A = (el, kf, at, len, opt = {}) => all.push($(el).animate(kf, { delay: ms(at), duration: ms(len), fill: 'forwards', easing: 'linear', ...opt }))
  // 1. the wind-up
  A('.s1', [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1 }], 0, 1.3); A('.s1 b', [{ transform: 'translateX(12vw) scale(1)' }, { transform: 'translateX(0) scale(1.06)', offset: .25, easing: 'ease-out' }, { transform: 'scale(1.12)' }], 0, 1.3)
  A('.em', [{ opacity: 0, backgroundPosition: '0 0' }, { opacity: 1, offset: .2 }, { opacity: .8, backgroundPosition: '0 -600px' }], 0, 3)
  A('.t1', [{ opacity: 0, transform: 'skewX(-9deg) translateX(-40px)' }, { opacity: 1, transform: 'skewX(-9deg)', offset: .3 }, { opacity: 1, offset: .85 }, { opacity: 0 }], .15, 1.1)
  // 2. the hit: flash, hard cut, push in on the fist, shake
  A('.fl', [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0 }], 1.2, .32); A('.s2', [{ opacity: 1, transform: 'scale(1.02)' }, { opacity: 1, transform: 'scale(1.38)', easing: 'cubic-bezier(.2,.8,.3,1)' }], 1.32, 1.6)
  A('.s2', [{ translate: '0 0' }, { translate: '-1.6vw 1vh' }, { translate: '1.4vw -1.2vh' }, { translate: '-1vw .6vh' }, { translate: '.6vw -.4vh' }, { translate: '0 0' }], 1.36, .45)
  A('.ln', [{ opacity: 0, transform: 'rotate(0)' }, { opacity: .9, offset: .1 }, { opacity: .7, transform: 'rotate(25deg)' }], 1.32, 1.6); hide('.s1', 1.33); hide('.s2', 2.95); hide('.ln', 2.95); hide('.em', 2.95)
  // 3. the close-up and the name
  A('.fl', [{ opacity: 0 }, { opacity: .9, offset: .3 }, { opacity: 0 }], 2.85, .3)
  A('.s3', [{ opacity: 1 }, { opacity: 1 }], 2.95, 1.55); A('.s3 b', [{ transform: 'scale(1.12)' }, { transform: 'scale(1)', offset: .12, easing: 'ease-out' }, { transform: 'scale(1.05)' }], 2.95, 1.55)
  A('.t2', [{ opacity: 0, transform: 'skewX(-9deg) scale(2.4)', filter: 'brightness(3)' }, { opacity: 1, transform: 'skewX(-9deg) scale(1)', filter: 'brightness(1)', offset: .14, easing: 'cubic-bezier(.2,1.3,.4,1)' }, { opacity: 1, transform: 'skewX(-9deg) scale(1.04)' }], 3.1, 1.4)
  A('.bar.t', [{ transform: 'translateY(-100%)' }, { transform: 'none', offset: .05 }, { transform: 'none' }], 0, 4.6); A('.bar.b', [{ transform: 'translateY(100%)' }, { transform: 'none', offset: .05 }, { transform: 'none' }], 0, 4.6)
  return new Promise(done => { let over = false; const stop = full => { if (over) return; over = true; clearTimeout(t); T.forEach(clearTimeout); removeEventListener('keydown', key, true); document.body.classList.remove('dk-on'); o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: full ? 220 : 90, fill: 'forwards' }).finished.then(() => o.remove(), () => o.remove()); done() }, key = e => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); stop(false) } }, t = setTimeout(() => stop(true), ms(4.6)); o.onclick = e => { e.stopPropagation(); stop(false) }; addEventListener('keydown', key, true) }) }
