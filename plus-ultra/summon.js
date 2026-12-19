// Dark cinematic summon: hero licence descends in a light beam → charge (edge glow teases rarity) → shatter → result cards → full-art splash for new SSR / Legends.
import { KITS } from './kits.js'
import { sfx, shake } from './fx.js'
import { RAR } from './pull.js'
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

  // 3. shatter → flash
  lic.classList.add('break'); sfx(best === 'SSR' || best === 'LR' ? 'ult' : 'big'); shake(o, 1.6)
  $('.cs-flash', o).classList.add('on'); await w(520); st.remove()

  // 4. results
  o.insertAdjacentHTML('beforeend', `<div class="cs-res"><div class="cs-grid n${out.length}">${out.map((g, i) => { const K = g.k && KITS[g.k]
    return `<div class="csc r-${g.r}" style="--rc:${RAR[g.r].c};--i:${i}"><span class="pillar"></span><div class="in">
      <div class="bk"><span class="emb"></span></div>
      <div class="fr">${K ? `<span class="pic" style="background-image:url(${ART(g.k)})"></span>` : `<span class="itm">${g.i === 'gems' ? '◆' : '▣'}</span>`}<span class="vig"></span><span class="sweep"></span>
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
  o.classList.add('out'); await wait(300); o.remove()
}

async function splash(o, g, stopped) { const K = KITS[g.k], lr = g.r === 'LR', s = document.createElement('div')
  s.className = `cs-sp ${lr ? 'lr' : ''}`; s.style.setProperty('--rc', RAR[g.r].c)
  s.innerHTML = `<span class="sp-bg" style="background-image:url(${ART(g.k)})"></span><span class="sp-streaks"></span><b class="sp-ghost">${lr ? 'LEGEND' : 'SSR'}</b>
    <span class="sp-art"><span class="sp-img" style="background-image:url(${ART(g.k)})"></span><span class="sp-edge"></span></span>
    <div class="sp-txt"><span class="sp-kick">${lr ? 'LEGEND RECRUITED' : 'NEW HERO RECRUITED'}</span><b class="sp-nm">${K.name}</b><span class="sp-bar"></span><span class="sp-sub">${K.hero}</span></div>`
  o.append(s); sfx('ult'); setTimeout(() => sfx('win'), 800)
  const t = Date.now(); while (Date.now() - t < (lr ? 3600 : 2800) && !stopped()) await wait(30)
  s.classList.add('out'); await wait(350); s.remove() }
