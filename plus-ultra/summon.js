// Comic-book summon: agency comic page → door charge (colour teases rarity) → doors blast → comic-panel cards → splash pages for new SSR / Legends.
import { KITS } from './kits.js'
import { sfx, shake } from './fx.js'
import { RAR } from './pull.js'
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]
const ART = k => `art/${k}.webp`, wait = ms => new Promise(r => setTimeout(r, ms))
const ORDER = ['R', 'SR', 'SSR', 'LR']
const SFXW = { R: ['VMMM…', '#7fb4ff'], SR: ['KRAK!', '#c77dff'], SSR: ['BA-DOOM!!', '#ffd23f'], LR: ['PLUS ULTRA!!!', '#fff'] }
const POW = ['POW!', 'BAM!', 'WHAM!', 'ZAK!', 'KA-POW!']
const LINES = { R: 'Somebody\'s at the door…', SR: 'That\'s a strong signal!', SSR: 'Whoa — a top-tier hero?!', LR: 'Wait… THIS power?!' }

export async function reveal(app, out, banner = {}) {
  const best = out.reduce((m, g) => ORDER.indexOf(g.r) > ORDER.indexOf(m) ? g.r : m, 'R')
  const o = document.createElement('div'); o.className = 'sm'; document.body.append(o)
  let skip = false; const sk = () => { skip = true }
  o.addEventListener('pointerdown', sk); const ky = e => { if (e.key === 'Escape' || e.key === ' ') sk() }; addEventListener('keydown', ky)
  const w = async ms => { const t = Date.now(); while (Date.now() - t < ms && !skip) await wait(20) }
  const tease = ORDER[Math.max(0, ORDER.indexOf(best) - (best === 'LR' ? 0 : 0))]

  // 1. comic page: three panels slam in
  o.innerHTML = `<div class="sm-page">
    <div class="pn p1"><span class="img" style="background-image:url(${ART(banner.art || 'amcity')})"></span><span class="ht"></span><b class="cap">MEANWHILE… AT YOUR AGENCY</b></div>
    <div class="pn p2"><span class="img you" style="background-image:url(${ART('you')})"></span><span class="ht"></span><span class="bub">The phone's ringing — a hero wants to join us!</span></div>
    <div class="pn p3" style="--dc:${RAR.R.c}"><span class="door l"></span><span class="door r"></span><span class="crack"></span><span class="ht dk"></span><b class="cap y">${out.length > 1 ? `${out.length} HEROES` : 'ONE HERO'} AT THE DOOR</b></div>
  </div><div class="sm-hint">CLICK TO SKIP</div>`
  sfx('whoosh'); for (const p of $$('.pn', o)) { p.classList.add('in'); sfx('hit', .5); await w(380) }
  await w(500)

  // 2. zoom into the door: charge steps up to the best rarity
  const page = $('.sm-page', o), p3 = $('.p3', o)
  page.classList.add('zoom'); sfx('charge'); await w(550)
  o.insertAdjacentHTML('beforeend', `<div class="sm-ch"><span class="lines"></span><span class="glow"></span><span class="door l"></span><span class="door r"></span><span class="crack"></span><span class="bubs"></span></div>`)
  const ch = $('.sm-ch', o), bubs = $('.bubs', ch)
  const steps = ORDER.slice(0, ORDER.indexOf(tease) + 1)
  for (let i = 0; i < steps.length; i++) { const r = steps[i], [word, wc] = SFXW[r]
    ch.style.setProperty('--dc', RAR[r].c); ch.dataset.r = r; ch.style.setProperty('--gap', `${6 + i * 16}px`)
    ch.classList.remove('kick'); void ch.offsetWidth; ch.classList.add('kick')
    const s = document.createElement('b'); s.className = `ono o${i}`; s.textContent = word; s.style.setProperty('--wc', r === 'LR' ? '#fff' : wc); s.style.setProperty('--rot', `${[-12, 9, -6, 4][i]}deg`); bubs.append(s)
    if (i === steps.length - 1) { const c = document.createElement('span'); c.className = 'say'; c.textContent = LINES[r]; bubs.append(c) }
    sfx(i ? 'big' : 'hit', .7 + i * .2); shake(ch, .6 + i * .5); await w(i === steps.length - 1 ? 900 : 640) }
  // doors blast open → impact frame
  ch.classList.add('open'); sfx(best === 'LR' || best === 'SSR' ? 'ult' : 'big'); shake(o, 2)
  o.insertAdjacentHTML('beforeend', '<div class="sm-imp"></div>'); await w(420)
  page.remove(); ch.remove(); $('.sm-imp', o)?.remove()

  // 3. comic-panel cards
  o.insertAdjacentHTML('beforeend', `<div class="sm-grid n${out.length}">${out.map((g, i) => { const K = g.k && KITS[g.k]
    return `<div class="smc r-${g.r}" style="--rc:${RAR[g.r].c};--i:${i};--tilt:${((i * 37) % 7 - 3) * .6}deg"><div class="in">
      <div class="bk"><span class="ht"></span><b>PLUS<br>ULTRA</b><small>#${String(i + 1).padStart(2, '0')}</small></div>
      <div class="fr">${K ? `<span class="pic" style="background-image:url(${ART(g.k)})"></span>` : `<span class="itm">${g.i === 'gems' ? '◆' : '▣'}</span>`}<span class="ht lt"></span>
        <span class="rr">${RAR[g.r].n}</span>${g.isNew ? '<span class="tg new">NEW!</span>' : g.star ? `<span class="tg st">★${g.star}</span>` : g.max ? '<span class="tg st">+100◆</span>' : ''}
        <span class="nm"><b>${K ? K.name : g.n}</b><small>${K ? K.hero : g.d}</small></span></div></div>
      ${ORDER.indexOf(g.r) >= 1 ? `<b class="pow">${POW[i % POW.length]}</b>` : ''}</div>` }).join('')}</div>
    <div class="sm-bar"><button class="sm-done">DONE</button></div>`)
  await w(250)
  const cs = $$('.smc', o)
  for (let i = 0; i < cs.length; i++) { const g = out[i], c = cs[i]; c.classList.add('flip')
    if (skip) continue
    if (g.r === 'LR' || (g.r === 'SSR' && g.isNew)) { await w(350); await splash(o, g, () => skip) }
    else if (g.r === 'SSR') { sfx('big'); shake(o, 1.2); await w(600) }
    else { sfx(g.r === 'SR' ? 'hit' : 'whoosh', .6); await w(g.r === 'SR' ? 320 : 140) } }
  o.classList.add('done'); $('.sm-hint', o)?.remove(); o.removeEventListener('pointerdown', sk); removeEventListener('keydown', ky)
  await new Promise(r => { const d = $('.sm-done', o), k = e => { if (e.key === 'Enter' || e.key === 'Escape') d.click() }; addEventListener('keydown', k); d.onclick = () => { removeEventListener('keydown', k); r() } })
  o.classList.add('out'); await wait(260); o.remove()
}

async function splash(o, g, stopped) { const K = KITS[g.k], lr = g.r === 'LR', s = document.createElement('div')
  s.className = `sm-sp ${lr ? 'lr' : 'ssr'}`; s.style.setProperty('--rc', RAR[g.r].c)
  s.innerHTML = `<span class="rays"></span><span class="ht"></span><b class="big-ono">${lr ? 'DOOOOM' : 'BOOOM'}</b>
    <div class="spn main"><span class="img" style="background-image:url(${ART(g.k)})"></span><span class="lines"></span></div>
    <div class="spn face"><span class="img" style="background-image:url(${ART(g.k)})"></span></div>
    <div class="spn eye"><span class="img" style="background-image:url(${ART(g.k)})"></span></div>
    <div class="sp-txt"><span class="cap">${lr ? 'A LEGEND ANSWERS THE CALL!' : 'NEW HERO RECRUITED!'}</span><b class="nm">${K.name}</b><span class="sub">${RAR[g.r].n} · ${K.hero}</span></div>`
  o.append(s); sfx('ult'); setTimeout(() => sfx('win'), 700); shake(s, 2)
  const t = Date.now(); while (Date.now() - t < (lr ? 3400 : 2600) && !stopped()) await wait(30)
  s.classList.add('out'); await wait(320); s.remove() }
