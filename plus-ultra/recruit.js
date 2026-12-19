// Recruit: banner select, pity, x1 / x10 pulls, then the reveal: orb charge (colour = best rarity) → cards flip → Legend splash → summary.
import { KITS } from './kits.js'
import { sfx, burst, shake } from './fx.js'
import { BANNERS, RAR, pull, pity, COST1, COST10, freeReady } from './pull.js'
import { gems } from './team.js'
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]
const ART = k => `art/${k}.webp`, wait = ms => new Promise(r => setTimeout(r, ms))
const ORDER = ['R', 'SR', 'SSR', 'LR']

export function recruit(app, { go }) {
  let b = 0, busy = false, alive = true
  const draw = () => { const B = BANNERS[b], p = pity(B.id), U = KITS[B.up]
    app.innerHTML = `<div class="rc live" style="--ac:${B.ac}">
      <div class="rc-art" style="background-image:url(${ART(B.art)})"></div><div class="rc-shade"></div><div class="rc-rays"></div>
      <header class="h2-top rc-top"><button class="s2-back"><kbd>ESC</kbd>BACK</button><div class="s2-ttl"><b>RECRUIT</b><small>Banners</small></div><span class="sp"></span>
        <span class="rc-gem"><i>◆</i><b>${gems().toLocaleString()}</b><small>GEMS</small></span></header>
      <nav class="rc-tabs">${BANNERS.map((x, i) => `<button class="${i === b ? 'on' : ''}" data-b="${i}" style="--ac:${x.ac}"><span style="background-image:url(${ART(x.art)})"></span><b>${x.n}</b><small>${x.ends}</small></button>`).join('')}</nav>
      <section class="rc-info"><small>FEATURED BANNER</small><h1>${B.n}</h1><p>${B.s}</p>
        <div class="rc-up"><span class="rb" style="--c:${RAR[B.up === 'allmight' ? 'LR' : 'SSR'].c}">${B.up === 'allmight' ? 'LEGEND' : 'SSR'} RATE UP</span><b>${U.name}</b><small>${U.hero}</small></div>
        <div class="rc-pity"><div class="pl"><span>LEGEND PITY</span><b>${p} / 80</b></div><i><i style="width:${p / 80 * 100}%"></i></i><small>A guaranteed Legend at 80 pulls. 10-pulls always include an SR or better.</small></div>
        <div class="rc-rates">${ORDER.slice().reverse().map(r => `<span style="--c:${RAR[r].c}"><b>${RAR[r].n}</b>${{ LR: (B.rate?.LR || .015) * 100, SSR: 6.5, SR: 22, R: 100 - 28.5 - (B.rate?.LR || .015) * 100 }[r].toFixed(1)}%</span>`).join('')}</div></section>
      <section class="rc-btns"><button class="rc-p one ${freeReady() ? 'free' : ''}" data-n="1">${freeReady() ? '<em>DAILY FREE</em>' : ''}<b>RECRUIT ×1</b><span>${freeReady() ? 'FREE' : `<i>◆</i>${COST1}`}</span></button>
        <button class="rc-p ten" data-n="10"><em>SR+ GUARANTEED</em><b>RECRUIT ×10</b><span><i>◆</i>${COST10.toLocaleString()}</span></button></section>
      <footer class="h2-keys"><span><kbd>Q</kbd><kbd>E</kbd>Banner</span><span><kbd>1</kbd>×1</span><span><kbd>0</kbd>×10</span><span><kbd>ESC</kbd>Back</span></footer>
      <div class="s2-toast"></div></div>`
    $$('.rc-p', app).forEach(x => x.disabled = x.dataset.n === '1' && freeReady() ? false : gems() < (x.dataset.n === '10' ? COST10 : COST1)) }
  const say = m => { const el = $('.s2-toast', app); el.textContent = m; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on') }
  async function doPull(n) { if (busy) return; const out = pull(BANNERS[b], n, n === 1); if (!out) { sfx('sting'); return say('Not enough Gems') }
    busy = true; await reveal(app, out); busy = false; if (alive) draw() }
  app.onclick = e => { if (busy) return; if (e.target.closest('.s2-back')) return go('home'); const t = e.target.closest('[data-b]'); if (t) { b = +t.dataset.b; sfx('ui'); draw() }
    const p = e.target.closest('.rc-p'); if (p && !p.disabled) doPull(+p.dataset.n) }
  const key = e => { if (busy || !alive) return; if (e.key === 'Escape') go('home'); if (e.key === 'q' || e.key === 'e') { b = (b + 1) % BANNERS.length; draw() } if (e.key === '1') doPull(1); if (e.key === '0') doPull(10) }
  addEventListener('keydown', key); draw()
  return () => { alive = false; app.onclick = null; removeEventListener('keydown', key) }
}

import { reveal as comicReveal } from './summon.js'
async function reveal(app, out) { return comicReveal(app, out, BANNERS.find(x => out.banner === x.id) || BANNERS[0]) }
async function oldReveal(app, out) {
  const best = out.reduce((m, g) => ORDER.indexOf(g.r) > ORDER.indexOf(m) ? g.r : m, 'R'), C = RAR[best].c
  const o = document.createElement('div'); o.className = `rv b-${best}`; o.style.setProperty('--c', C); document.body.append(o)
  let skip = false; const sk = () => { skip = true }; o.addEventListener('pointerdown', sk); const ky = e => { if (e.key === 'Escape' || e.key === ' ') sk() }; addEventListener('keydown', ky)
  const w = async ms => { const t = Date.now(); while (Date.now() - t < ms && !skip) await wait(25) }
  // 1. orb charge: starts blue, shifts up to the best colour
  o.innerHTML = `<div class="rv-orb"><i></i></div><div class="rv-flash"></div>`; const orb = $('.rv-orb', o); sfx('charge')
  const steps = ORDER.slice(0, ORDER.indexOf(best) + 1)
  for (const r of steps) { orb.style.setProperty('--oc', RAR[r].c); orb.classList.remove('up'); void orb.offsetWidth; orb.classList.add('up'); if (r !== 'R') { sfx('hit'); shake(o, .8) } await w(520) }
  $('.rv-flash', o).classList.add('on'); sfx(best === 'LR' || best === 'SSR' ? 'ult' : 'big'); burst(innerWidth / 2, innerHeight / 2, best === 'LR' ? 'light' : 'blast', 3); await w(350)
  // 2. cards
  o.innerHTML = `<div class="rv-grid n${out.length}">${out.map((g, i) => { const K = g.k && KITS[g.k]
    return `<div class="rv-c r-${g.r}" style="--rc:${RAR[g.r].c};--i:${i}"><div class="in"><div class="bk"><span>PLUS<br>ULTRA</span></div>
      <div class="fr">${K ? `<span class="pic" style="background-image:url(${ART(g.k)})"></span>` : `<span class="itm">${g.i === 'gems' ? '◆' : '▣'}</span>`}<span class="sh"></span>
        <span class="rr">${RAR[g.r].n}</span>${g.isNew ? '<span class="tg new">NEW</span>' : g.star ? `<span class="tg st">★${g.star}</span>` : g.max ? '<span class="tg st">+100◆</span>' : ''}
        <span class="nm"><b>${K ? K.name : g.n}</b><small>${K ? K.hero : g.d}</small></span></div></div></div>` }).join('')}</div>
    <div class="rv-bar"><button class="btn rv-done"><span>DONE</span></button></div><div class="rv-hint">CLICK TO SKIP</div>`
  await w(300)
  const cs = $$('.rv-c', o)
  for (let i = 0; i < cs.length; i++) { const g = out[i], c = cs[i]; c.classList.add('flip')
    if (!skip) { if (g.r === 'LR') { await w(300); await splash(o, g, () => skip) } else if (g.r === 'SSR') { sfx('big'); shake(o, 1.2); const r = c.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 'blast', 1.6); await w(650) } else { sfx(g.r === 'SR' ? 'hit' : 'whoosh', .6); await w(150) } } }
  o.classList.add('done'); $('.rv-hint', o).remove(); o.removeEventListener('pointerdown', sk); removeEventListener('keydown', ky)
  await new Promise(r => { const d = $('.rv-done', o), k = e => { if (e.key === 'Enter' || e.key === 'Escape') d.click() }; addEventListener('keydown', k); d.onclick = () => { removeEventListener('keydown', k); r() } })
  o.classList.add('out'); await wait(250); o.remove()
}

async function splash(o, g, stopped) { const K = KITS[g.k], s = document.createElement('div'); s.className = 'rv-sp'
  s.innerHTML = `<div class="sp-bg" style="background-image:url(${ART(g.k)})"></div><div class="sp-rays"></div><div class="sp-fig"><img src="${ART(g.k)}" alt=""></div>
    <div class="sp-t"><small>LEGEND</small><b>${K.name}</b><p>${K.hero}</p></div>`
  o.append(s); sfx('ult'); setTimeout(() => sfx('win'), 600); shake(s, 2)
  const t = Date.now(); while (Date.now() - t < 2600 && !stopped()) await wait(30)
  s.classList.add('out'); await wait(300); s.remove() }
