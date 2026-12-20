// Dark cinematic summon: hero licence descends in a light beam → charge (edge glow teases rarity) → shatter → result cards → full-art splash for new SSR / Legends.
import { pcard } from './card.js'
import { KITS } from './kits.js'
import { sfx, shake } from './fx.js'
import { RAR } from './pull.js'
import { music } from './music.js'
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]
const ART = k => `art/${k}.webp`, wait = ms => new Promise(r => setTimeout(r, ms))
const ORDER = ['R', 'SR', 'SSR', 'LR']
const CAP = { R: 'A HERO ANSWERS', SR: 'A STRONG SIGNAL', SSR: 'A TOP-RANKED HERO', LR: 'A LEGEND AWAKENS' }

export async function reveal(app, out) {
  const best = out.reduce((m, g) => ORDER.indexOf(g.r) > ORDER.indexOf(m) ? g.r : m, 'R')
  const o = document.createElement('div'); o.className = 'cs'; document.body.append(o)
  let skip = false; const sk = () => { skip = true }
  o.addEventListener('pointerdown', sk); const ky = e => { if (e.key === 'Escape' || e.key === ' ') sk() }; addEventListener('keydown', ky)
  const w = async ms => { const t = Date.now(); while (Date.now() - t < ms && !skip) await wait(20) }
  const dust = Array.from({ length: 40 }, (_, i) => `<i style="--x:${(i * 53) % 100}%;--d:${4 + (i * 7) % 6}s;--dl:-${(i * 13) % 9}s;--s:${1 + (i % 3)}px"></i>`).join('')

  // 1. licence descends in a beam
  o.innerHTML = `<div class="cs-stage"><span class="cs-dust">${dust}</span><span class="cs-beam"></span><span class="cs-floor"></span>
    <div class="cs-lic" style="--gc:${RAR.R.c}"><span class="face"><span class="emb"></span><b>HERO LICENCE</b><small>PLUS ULTRA · AGENCY RECRUIT</small><span class="sweep"></span></span><span class="edge"></span><span class="cracks"></span></div>
    <div class="cs-cap"><small>RECRUIT</small><b>${out.length > 1 ? out.length + ' HEROES' : '1 HERO'}</b></div></div>
    <div class="cs-flash"></div><div class="cs-hint">TAP TO SKIP</div>`
  const st = $('.cs-stage', o), lic = $('.cs-lic', o), cap = $('.cs-cap', o)
  sfx('whoosh'); requestAnimationFrame(() => o.classList.add('s1')); await w(1500)

  // 2. charge: edge colour climbs to the best rarity
  o.classList.add('s2'); sfx('charge')
  const steps = ORDER.slice(0, ORDER.indexOf(best) + 1)
  for (let i = 0; i < steps.length; i++) { const r = steps[i]
    lic.style.setProperty('--gc', RAR[r].c); o.dataset.r = r; lic.dataset.lv = i
    lic.classList.remove('pulse'); void lic.offsetWidth; lic.classList.add('pulse')
    cap.innerHTML = `<small>${RAR[r].n}</small><b>${CAP[r]}</b>`; cap.classList.remove('on'); void cap.offsetWidth; cap.classList.add('on')
    if (i) { sfx('big', .6 + i * .2); shake(st, .4 + i * .4) } await w(i === steps.length - 1 ? 1000 : 700) }

  // 3. top pulls: One For All hyperspace before the break
  if (!skip && (best === 'SSR' || best === 'LR')) { music('epic'); lic.classList.add('break'); await warp(o, best === 'LR', () => skip); lic.style.visibility = 'hidden' }
  // shatter → flash
  lic.classList.add('break'); sfx(best === 'SSR' || best === 'LR' ? 'ult' : 'big'); shake(o, 1.6)
  $('.cs-flash', o).classList.add('on'); await w(520); st.remove()

  // 4. results
  o.insertAdjacentHTML('beforeend', `<div class="cs-res"><div class="cs-grid n${out.length}">${out.map((g, i) => { const K = g.k && KITS[g.k]
    return `<div class="csc r-${g.r}" style="--rc:${RAR[g.r].c};--i:${i}"><span class="pillar"></span><div class="in">
      <div class="bk"><span class="emb"></span></div>
      <div class="fr ${K ? 'pcf' : ''}">${K ? pcard(g.k) : `<span class="itm">${g.i === 'gems' ? '◆' : '▣'}</span>`}<span class="vig"></span><span class="sweep"></span>
        <span class="rr">${RAR[g.r].n}</span>${g.isNew ? '<span class="tg new">NEW</span>' : g.star ? `<span class="tg">★${g.star}</span>` : g.max ? '<span class="tg">+100◆</span>' : ''}
        <span class="nm"><b>${K ? K.name : g.n}</b><small>${K ? K.hero : g.d}</small></span></div></div></div>` }).join('')}</div>
    <div class="cs-bar"><button class="cs-done"><span>CONTINUE</span></button></div></div>`)
  await w(450)
  const cs = $$('.csc', o)
  for (let i = 0; i < cs.length; i++) { const g = out[i], c = cs[i]
    if (!skip && ORDER.indexOf(g.r) >= 2) { c.classList.add('tease'); sfx('charge', .5); await w(550) }
    c.classList.add('flip')
    if (skip) continue
    if (g.r === 'LR' || (g.r === 'SSR' && g.isNew)) { await w(450); await splash(o, g, () => skip) }
    else if (g.r === 'SSR') { sfx('big'); shake(o, .8); await w(550) }
    else { sfx(g.r === 'SR' ? 'hit' : 'whoosh', .5); await w(g.r === 'SR' ? 300 : 130) } }
  o.classList.add('done'); o.removeEventListener('pointerdown', sk); removeEventListener('keydown', ky)
  await new Promise(r => { const d = $('.cs-done', o), k = e => { if (e.key === 'Enter' || e.key === 'Escape') d.click() }; addEventListener('keydown', k); d.onclick = () => { removeEventListener('keydown', k); r() } })
  o.classList.add('out'); await wait(300); o.remove(); music('menu')
}

async function splash(o, g, stopped) { const K = KITS[g.k], lr = g.r === 'LR', s = document.createElement('div')
  s.className = `cs-sp ${lr ? 'lr' : ''}`; s.style.setProperty('--rc', RAR[g.r].c)
  s.innerHTML = `<span class="sp-bg" style="background-image:url(art/bg_${g.k}.webp)"></span><span class="sp-streaks"></span><b class="sp-ghost">${lr ? 'LEGEND' : 'SSR'}</b>
    <div class="sp-card">${pcard(g.k).replace('class="pc ', 'class="pc live ')}</div>
    <div class="sp-txt"><span class="sp-kick">${lr ? 'LEGEND RECRUITED' : 'NEW HERO RECRUITED'}</span><b class="sp-nm">${K.name}</b><span class="sp-bar"></span><span class="sp-sub">${K.hero}</span></div>`
  o.append(s); sfx('ult'); setTimeout(() => sfx('win'), 800)
  const t = Date.now(); while (Date.now() - t < (lr ? 3600 : 2800) && !stopped()) await wait(30)
  s.classList.add('out'); await wait(350); s.remove() }

// One For All-style warp: colour streaks rush out of a star, speed builds, an X flare blooms, a quiet line, then white-out.
const PAL = ['#5ff0ff', '#3dffb0', '#7a6bff', '#c86bff', '#ff4fd8', '#4f9dff', '#ff3a5c']
async function warp(o, lr, stopped) {
  const W = innerWidth, H = innerHeight, cv = document.createElement('canvas'), dpr = 1
  cv.className = 'cs-warp'; cv.width = W * dpr; cv.height = H * dpr; o.append(cv)
  const line = document.createElement('div'); line.className = 'cs-line'
  line.innerHTML = lr ? '<span>This power was passed on to me…</span><span>…and now, I pass it on to you.</span>' : '<span>A hero heard your call.</span>'
  o.append(line)
  const c = cv.getContext('2d'); c.scale(dpr, dpr)
  const cx = W / 2, cy = H / 2, R = Math.hypot(W, H) / 2
  const pal = lr ? PAL : PAL.filter((_, i) => i !== 6)
  const P = Array.from({ length: 260 }, () => ({ a: Math.random() * 6.283, d: Math.random() * R, v: .4 + Math.random(), w: .4 + Math.random() * 1.6, c: pal[Math.random() * pal.length | 0] }))
  const T = lr ? 7000 : 4200, t0 = performance.now(); let lastT = t0
  // the "constellation": past holders' lights, flown past one by one
  const NS = lr ? 8 : 4, SC = ['#ff2a2a', '#2a6bff', '#ffd400']
  const STARS = Array.from({ length: NS }, (_, i) => ({ a: i * 2.39996 + .5, t0: T * (.08 + .62 * i / NS), dur: T * .2, c: SC[i % SC.length], hit: 0 }))
  sfx('charge'); setTimeout(() => sfx('charge', .8), T * .45)
  await new Promise(res => { let fin = false; const end = () => { if (!fin) { fin = true; res() } }; setTimeout(end, T + 1200); const f = now => { if (fin) return
    const t = Math.min(1, (now - t0) / T), dt = Math.min(50, now - lastT) / 16.7; lastT = now
    const sp = 1.2 + 40 * t * t * t, rot = t * .6
    c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(4,2,14,${.28 + .25 * (1 - t)})`; c.fillRect(0, 0, W, H)
    // nebula glow
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, `rgba(120,80,255,${.08 + .25 * t})`); g.addColorStop(.5, `rgba(40,20,120,${.06 * t})`); g.addColorStop(1, 'rgba(0,0,0,0)')
    c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, W, H)
    for (const p of P) { p.d += p.v * sp * dt * (.3 + p.d / R); if (p.d > R * 1.1) { p.d = Math.random() * 40; p.a = Math.random() * 6.283 }
      const len = Math.min(R, 8 + p.d * (.05 + t * .9) * p.v), a = p.a + rot, x1 = cx + Math.cos(a) * p.d, y1 = cy + Math.sin(a) * p.d, x2 = cx + Math.cos(a) * (p.d + len), y2 = cy + Math.sin(a) * (p.d + len)
      const al = Math.min(1, p.d / 120) * (.35 + .65 * t)
      c.strokeStyle = p.c; c.globalAlpha = al; c.lineWidth = p.w * (.6 + p.d / R * 3.5) * (.7 + t); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke() }
    c.globalAlpha = 1
    for (const st of STARS) { const u = (now - t0 - st.t0) / st.dur; if (u <= 0 || u >= 1) continue
      const z = Math.pow(u, 2.4), a = st.a + rot * .5, dist = 30 + z * R * 1.25, x = cx + Math.cos(a) * dist, y = cy + Math.sin(a) * dist, sz = 3 + z * 150
      const fade = Math.min(1, u * 5) * (u > .85 ? (1 - u) / .15 : 1)
      c.globalAlpha = fade
      const gl = c.createRadialGradient(x, y, 0, x, y, sz * 2.2); gl.addColorStop(0, '#fff'); gl.addColorStop(.18, st.c); gl.addColorStop(1, 'rgba(0,0,0,0)')
      c.fillStyle = gl; c.beginPath(); c.arc(x, y, sz * 2.2, 0, 6.283); c.fill()
      for (const r of [0, 1.5708, .785, -.785]) { c.save(); c.translate(x, y); c.rotate(r + now / 2000); const L = sz * (r % 1.5708 ? 2.2 : 4.5), lg = c.createLinearGradient(-L, 0, L, 0)
        lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, '#fff'); lg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = lg; c.beginPath(); c.ellipse(0, 0, L, Math.max(1, sz * .07), 0, 0, 6.283); c.fill(); c.restore() }
      c.strokeStyle = st.c; c.lineWidth = 1 + z * 3; c.globalAlpha = fade * .5; c.beginPath(); c.arc(x, y, sz * (1.2 + u), 0, 6.283); c.stroke()
      if (u > .8 && !st.hit) { st.hit = 1; sfx('whoosh', .5); cv.animate([{ filter: 'brightness(1.8)' }, { filter: 'none' }], 260) } }
    c.globalAlpha = 1
    // X flare at the core
    const fl = Math.pow(t, 3.2), pulse = 1 + .08 * Math.sin(now / 60)
    const core = c.createRadialGradient(cx, cy, 0, cx, cy, 30 + 260 * fl); core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(.25, lr ? 'rgba(255,120,230,.8)' : 'rgba(180,140,255,.8)'); core.addColorStop(1, 'rgba(0,0,0,0)')
    c.fillStyle = core; c.beginPath(); c.arc(cx, cy, 30 + 260 * fl, 0, 6.283); c.fill()
    for (const [ang, L, Wd] of [[.72, 1, 1], [-.72, 1, 1], [0, .55, .6], [1.5708, .35, .5]]) { c.save(); c.translate(cx, cy); c.rotate(ang + Math.sin(now / 900) * .03)
      const len = (60 + R * 1.3 * fl) * L * pulse, wd = (3 + 26 * fl) * Wd, lg = c.createLinearGradient(-len, 0, len, 0)
      lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,1)'); lg.addColorStop(1, 'rgba(255,255,255,0)')
      c.fillStyle = lg; c.beginPath(); c.ellipse(0, 0, len, wd, 0, 0, 6.283); c.fill(); c.restore() }
    // white-out at the end
    if (t > .86) { c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(255,255,255,${(t - .86) / .14})`; c.fillRect(0, 0, W, H) }
    if (t >= .25) line.classList.add('on'); if (t >= .55) line.classList.add('two')
    if (t < 1 && !stopped()) requestAnimationFrame(f); else end() }; requestAnimationFrame(f) })
  sfx('ult'); line.remove(); cv.classList.add('out'); setTimeout(() => cv.remove(), 700)
}
