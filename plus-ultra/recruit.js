// Recruit: banner select, pity, x1 / x10 pulls, then the reveal: orb charge (colour = best rarity) → cards flip → Legend splash → summary.
import { KITS } from './kits.js'
import { pcard, tilt } from './card.js'
import { sfx, burst, shake } from './fx.js'
import { BANNERS, RAR, pull, pity, COST1, COST10, freeReady } from './pull.js'
import { gems } from './team.js'
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]
const ART = k => `art/${k}.webp`, wait = ms => new Promise(r => setTimeout(r, ms))
const ORDER = ['R', 'SR', 'SSR', 'LR']

export function recruit(app, { go }) {
  let b = 0, busy = false, alive = true
  const draw = () => { const B = BANNERS[b], p = pity(B.id), U = KITS[B.up]
    const UPS = B.ups || [B.up]
    app.innerHTML = `<div class="rc live ${B.theme ? 'rc-' + B.theme : ''}" style="--ac:${B.ac}">${B.theme === 'fest' ? '<div class="fe-fx"><i class="sl a"></i><i class="sl b"></i><i class="fl"></i><i class="ic"></i>' + '<b></b>'.repeat(18) + '</div>' : ''}
      <div class="rc-art" style="background-image:url(${ART(B.art)})"></div><div class="rc-shade"></div><div class="rc-rays"></div>
      <div class="rc-show ${UPS.length > 1 ? 'trio' : ''}">${UPS.length > 1 ? `<div class="rc-trio">${UPS.map((k, i) => `<div class="rc-t t${i}">${pcard(k).replace('class="pc ', 'class="pc live ')}</div>`).join('')}</div>` : `<div class="rc-hero">${pcard(B.up).replace('class="pc ', 'class="pc live ')}</div>`}
        <div class="rc-also">${[...new Set(Object.values(B.pool).flat().map(x => x.k).filter(k => k && !UPS.includes(k)))].map(k => `<div class="rc-mini">${pcard(k)}</div>`).join('')}</div></div>
      <header class="h2-top rc-top"><button class="s2-back"><kbd>ESC</kbd>BACK</button><div class="s2-ttl"><b>RECRUIT</b><small>Banners</small></div><span class="sp"></span>
        <span class="rc-gem"><i>◆</i><b>${gems().toLocaleString()}</b><small>GEMS</small></span></header>
      <nav class="rc-tabs">${BANNERS.map((x, i) => `<button class="${i === b ? 'on' : ''}" data-b="${i}" style="--ac:${x.ac}"><span style="background-image:url(${ART(x.art)})"></span><b>${x.n}</b><small>${x.ends}</small></button>`).join('')}</nav>
      <section class="rc-info"><small>FEATURED BANNER · ENDS ${B.ends}</small><h1 class="rc-chrome">${B.n}</h1><p>${B.s}</p>
        <div class="rc-up"><span class="rb" style="--c:${RAR[B.up === 'allmight' ? 'LR' : 'SSR'].c}">${B.up === 'allmight' ? 'LEGEND' : UPS.length > 1 ? 'TRIPLE SSR' : 'SSR'} RATE UP</span><b>${UPS.map(k => KITS[k].name).join(' · ')}</b><small>${UPS.length > 1 ? 'Shinso and Iida join the SR pool' : U.hero}</small></div>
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
  tilt(app); app.onclick = e => { if (busy) return; if (e.target.closest('.s2-back')) return go('home'); const t = e.target.closest('[data-b]'); if (t) { b = +t.dataset.b; sfx('ui'); draw() }
    const p = e.target.closest('.rc-p'); if (p && !p.disabled) doPull(+p.dataset.n) }
  const key = e => { if (busy || !alive) return; if (e.key === 'Escape') go('home'); if (e.key === 'q' || e.key === 'e') { b = (b + 1) % BANNERS.length; draw() } if (e.key === '1') doPull(1); if (e.key === '0') doPull(10) }
  addEventListener('keydown', key); draw()
  return () => { alive = false; app.onclick = null; removeEventListener('keydown', key) }
}

import { reveal as comicReveal } from './summon.js'
async function reveal(app, out) { return comicReveal(app, out, BANNERS.find(x => out.banner === x.id) || BANNERS[0]) }
async function splash(o, g, stopped) { const K = KITS[g.k], s = document.createElement('div'); s.className = 'rv-sp'
  s.innerHTML = `<div class="sp-bg" style="background-image:url(${ART(g.k)})"></div><div class="sp-rays"></div><div class="sp-fig"><img src="${ART(g.k)}" alt=""></div>
    <div class="sp-t"><small>LEGEND</small><b>${K.name}</b><p>${K.hero}</p></div>`
  o.append(s); sfx('ult'); setTimeout(() => sfx('win'), 600); shake(s, 2)
  const t = Date.now(); while (Date.now() - t < 2600 && !stopped()) await wait(30)
  s.classList.add('out'); await wait(300); s.remove() }
