// GAME INTRO: "THE MULTIVERSE COLLIDES"
// cold open -> shattered worlds -> anime-OP cuts -> rival clash -> YOUR team assembles -> title drop.
// Plays once per day (skip any time). Everything is drawn from real game art, so it changes with your team.
import { CHRONICLES } from './chronicle.js?v=s7ch4bbbb'

const KEY = 'aut-intro-day'
export function introDue() {
  try { if (new URLSearchParams(location.search).has('intro')) return true; return localStorage.getItem(KEY) !== new Date().toDateString() } catch { return false }
}
const wait = ms => new Promise(r => setTimeout(r, ms))
const pick = (a, n) => { const c = a.slice(), o = []; while (c.length && o.length < n) o.push(c.splice(Math.floor(Math.random() * c.length), 1)[0]); return o }

export async function playIntro({ team = [], pool = [], cardImg, eff, sfx = () => { }, name = 'PLAYER', level = 1, tierCol = () => '#e6c46a' }) {
  try { localStorage.setItem(KEY, new Date().toDateString()) } catch { }
  const lead = team[0], tint = lead ? tierCol(lead.r) : '#e6c46a'
  const worlds = pick([...new Set(CHRONICLES.map(c => c.bg).filter(Boolean))], 6)
  const top = pool.filter(c => c.url && ['M', 'X'].includes(c.r)), stars = pick(top.length >= 7 ? top : pool.filter(c => c.url).sort((a, b) => b.ovr - a.ovr).slice(0, 40), 7)
  const [rA, rB] = pick(pool.filter(c => (c.r === 'M' || c.r === 'X') && c.url && !stars.includes(c)), 2)

  const o = document.createElement('div'); o.className = 'intro'; o.style.setProperty('--tint', tint)
  o.innerHTML = `<div class="in-gate"><b>ANIME ULTIMATE TEAM</b><small>TAP TO BEGIN</small></div>
    <div class="in-cold"><p class="in-jp"></p><p class="in-en"></p></div>
    <div class="in-shards"></div><svg class="in-crack" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 50 L8 12 M50 50 L92 8 M50 50 L97 62 M50 50 L60 98 M50 50 L4 78 M50 50 L30 2 M28 30 L12 40 M70 30 L82 22 M70 72 L88 80 M32 70 L20 88"/></svg>
    <div class="in-cuts"></div><div class="in-clash"><i class="in-a"></i><i class="in-b"></i><i class="in-burst"></i><i class="in-tone"></i></div>
    <div class="in-team"></div>
    <div class="in-title"><i class="in-wave"></i><h1><span>ANIME</span><b>ULTIMATE TEAM</b></h1><p class="in-who"></p><small class="in-press">PRESS TO ENTER</small></div>
    <i class="in-flash"></i><i class="in-bars"></i><button class="in-skip">SKIP ›</button>`
  document.body.append(o); document.body.classList.add('in-intro')
  const $ = s => o.querySelector(s), flash = (c = '#fff', d = 380) => { const f = $('.in-flash'); f.style.background = c; f.classList.remove('go'); void f.offsetWidth; f.style.animationDuration = d + 'ms'; f.classList.add('go') }
  let skipped = false, done
  const end = new Promise(r => done = r)
  const finish = () => { if (o.classList.contains('out')) return; skipped = true; o.classList.add('out'); setTimeout(() => { o.remove(); document.body.classList.remove('in-intro'); done() }, 500) }
  $('.in-skip').onclick = e => { e.stopPropagation(); finish() }
  const step = async ms => { await wait(ms); if (skipped) throw 0 }

  // preload every image while the gate is up, so cuts never show black
  const wallC = pick(pool.filter(c => c.url && ['M', 'X', 'L'].includes(c.r)), 12), R = (c, w) => { const e = cardImg(eff(c), w); e.draggable = false; if (e._draw) e._draw(); return e }
  const wallEl = wallC.map(c => R(c, 260)), starEl = stars.map(c => R(c, 440)), clashEl = [rA, rB].map(c => c && R(c, 380))
  const urls = [...worlds, ...stars.map(c => c.url), rA && rA.url, rB && rB.url].filter(Boolean)
  const gs = $('.in-gate small'), pre = Promise.all(urls.map(u => new Promise(r => { const im = new Image(); im.onload = im.onerror = () => r(); im.src = u; im.decode && im.decode().then(r, r) }))), cards = Promise.all([...wallEl, ...starEl, ...clashEl.filter(Boolean)].map(im => im.complete && im.src ? 1 : new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }) }))), cap = Promise.race([Promise.all([pre, cards]), wait(12000)])
  gs.textContent = 'LOADING…'; cap.then(() => { gs.textContent = 'TAP TO BEGIN' })
  // gate: one tap unlocks audio (browsers block sound until you interact)
  await new Promise(r => { $('.in-gate').onclick = r }); await cap
  $('.in-gate').classList.add('gone')
  try {
    // 1. COLD OPEN
    o.className = 'intro s1'; sfx('charge')
    const jp = '全ての世界に、最強がいる。', en = 'Every world has its strongest.'
    for (let i = 1; i <= jp.length; i++) { $('.in-jp').textContent = jp.slice(0, i); await step(55) }
    await step(250)
    for (let i = 1; i <= en.length; i++) { $('.in-en').textContent = en.slice(0, i); await step(28) }
    await step(700)
    // 2. WORLDS SHATTER
    o.className = 'intro s2'; sfx('crack', 3)
    const sh = $('.in-shards'); sh.classList.add('wall'); wallEl.forEach((e, i) => { const w = document.createElement('div'); w.className = 'in-wc'; w.style.setProperty('--d', (i % 6) * 60 + Math.floor(i / 6) * 120 + 'ms'); w.style.setProperty('--tx', ((i % 6) - 2.5) * 40 + 'vw'); w.style.setProperty('--ty', (Math.floor(i / 6) ? 1 : -1) * (40 + (i % 3) * 15) + 'vh'); w.style.setProperty('--rz', ((i * 47) % 70 - 35) + 'deg'); w.append(e); sh.append(w) })
    const polys = ['0 0,55 0,40 45,0 30', '55 0,100 0,100 35,40 45', '0 30,40 45,30 100,0 100', '40 45,100 35,100 70,62 100,30 100', '100 70,100 100,62 100', '40 45,62 100,30 100']
    if (0) worlds.forEach((u, i) => { const s = document.createElement('i'); s.style.backgroundImage = `url('${u}')`; s.style.clipPath = `polygon(${polys[i % polys.length].split(',').map(p => p.trim().split(' ').map(v => v + '%').join(' ')).join(',')})`; s.style.setProperty('--d', i * 90 + 'ms'); s.style.setProperty('--rx', (i % 2 ? 1 : -1) * (20 + i * 9) + 'deg'); s.style.setProperty('--tx', (i % 3 - 1) * 60 + 'vw'); s.style.setProperty('--ty', (i % 2 ? -1 : 1) * (30 + i * 8) + 'vh'); sh.append(s) })
    await step(1400); sfx('whoosh'); o.classList.add('blow'); await step(700)
    // 3. ANIME-OP CUTS
    o.className = 'intro s3'
    const cuts = $('.in-cuts')
    for (const [i, c] of stars.entries()) {
      cuts.innerHTML = ''
      const p = document.createElement('div'); p.className = 'in-cut ' + (i % 2 ? 'r' : 'l'); p.style.setProperty('--c', tierCol(c.r))
      p.innerHTML = `<i class="in-speed"></i><div class="in-giant"><span></span><span></span></div><i class="in-band a"></i><i class="in-band b"></i><div class="in-card"><i class="in-aura"></i></div><i class="in-sparks"></i><div class="in-nm"><small></small><b></b></div>`
      p.querySelectorAll('.in-giant span').forEach(x => x.textContent = (c.name + ' · ').repeat(4)); p.querySelector('.in-card').append(starEl[i])
      p.querySelector('b').textContent = c.name; p.querySelector('small').textContent = c.ver
      cuts.append(p); sfx(i % 2 ? 'bhit' : 'whoosh'); if (i === stars.length - 1) flash('#fff', 260)
      await step(i < 3 ? 520 : 400)
    }
    // 4. RIVAL CLASH
    o.className = 'intro s4'; cuts.innerHTML = ''
    if (clashEl[0] && clashEl[1]) { $('.in-a').append(clashEl[0]); $('.in-b').append(clashEl[1]) }
    sfx('bcharge'); await step(700); sfx('bimpact'); flash('#fff', 520); o.classList.add('hit'); await step(1100)
    // 5. YOUR TEAM ASSEMBLES
    o.className = 'intro s5'
    const tm = $('.in-team'), order = [1, 2, 3, 4, 5, 0]
    for (const j of order) {
      const c = team[j]; if (!c) continue
      const w = document.createElement('div'); w.className = 'in-tc p' + j + (j === 0 ? ' lead' : ''); w.append(cardImg(eff(c), j === 0 ? 420 : 260)); tm.append(w)
      void w.offsetWidth; w.classList.add('in'); sfx(j === 0 ? 'reveal' : 'bhit', j === 0 ? 5 : 0); if (j === 0) flash(tint, 500)
      await step(j === 0 ? 900 : 230)
    }
    if (!team.length) await step(300)
    // 6. TITLE DROP
    o.className = 'intro s6'; sfx('fanfare', 5); flash('#fff', 600)
    $('.in-who').textContent = name.toUpperCase() + ' · LV ' + level
    await step(900)
    await new Promise(r => { o.onclick = r; setTimeout(r, 9000) })
    finish()
  } catch { finish() }
  return end
}
