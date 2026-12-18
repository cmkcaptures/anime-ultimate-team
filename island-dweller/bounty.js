// Bounty levels: a spare copy and some coins raise a card's price. Each level adds Health and Power, and pastes the new number on the poster.
import { card } from './roster.js?v=6b24797b'
import { KITS, BASE } from './kits.js?v=6b24797b'
import { copies, has } from './owned.js?v=6b24797b'
import { state, save, load } from './purse.js?v=6b24797b'
import { RC, HUE } from './ui.js?v=6b24797b'
export const TOP = 5, STEP = .04
const M = 1e6, B = 1e9
const PRICE = { luffy1: [100 * M, 300 * M, 500 * M, 1.5 * B, 3 * B], zoro1: [77 * M, 120 * M, 320 * M, 700 * M, 1.111 * B], sanji1: [120 * M, 177 * M, 330 * M, 700 * M, 1.032 * B], nami1: [24 * M, 45 * M, 66 * M, 180 * M, 366 * M], usopp1: [50 * M, 100 * M, 200 * M, 350 * M, 500 * M],
  ace1: [700 * M, 1 * B, 1.5 * B, 2.2 * B, 3.5 * B], robin1: [130 * M, 250 * M, 500 * M, 800 * M, 930 * M], crocodile1: [150 * M, 400 * M, 900 * M, 1.5 * B, 1.965 * B], chopper1: [75, 100, 300, 500, 1000], vivi1: [5 * M, 25 * M, 70 * M, 160 * M, 300 * M],
  enel1: [500 * M, 800 * M, 1.3 * B, 2 * B, 3 * B], luffy2: [100 * M, 300 * M, 500 * M, 1.5 * B, 3 * B], sogeking1: [30 * M, 60 * M, 120 * M, 200 * M, 500 * M],
  lucci1: [200 * M, 500 * M, 1 * B, 1.8 * B, 2.8 * B], robin2: [80 * M, 250 * M, 500 * M, 800 * M, 930 * M], aokiji1: [500 * M, 1 * B, 1.6 * B, 2.3 * B, 3 * B], franky1: [44 * M, 94 * M, 200 * M, 300 * M, 394 * M], kaku1: [60 * M, 150 * M, 320 * M, 560 * M, 900 * M],
  akainu1: [800 * M, 1.5 * B, 2.4 * B, 3.2 * B, 4 * B], brothers1: [850 * M, 1.2 * B, 1.8 * B, 2.6 * B, 3.6 * B], sengoku1: [600 * M, 1.2 * B, 1.9 * B, 2.6 * B, 3.2 * B], garp2: [800 * M, 1.3 * B, 1.9 * B, 2.6 * B, 3 * B], ivankov1: [60 * M, 140 * M, 260 * M, 400 * M, 600 * M],
  blackbeard2: [900 * M, 1.6 * B, 2.247 * B, 3.2 * B, 3.996 * B], shanks1: [1.2 * B, 2 * B, 2.8 * B, 3.4 * B, 4.048 * B], rayleigh1: [900 * M, 1.5 * B, 2.2 * B, 3 * B, 3.8 * B], kid1: [315 * M, 470 * M, 900 * M, 1.8 * B, 3 * B], bonney1: [140 * M, 220 * M, 320 * M, 600 * M, 1 * B], drake1: [222 * M, 350 * M, 600 * M, 1 * B, 1.5 * B], apoo1: [198 * M, 260 * M, 350 * M, 600 * M, 900 * M], urouge1: [108 * M, 180 * M, 300 * M, 500 * M, 800 * M], bege1: [138 * M, 200 * M, 300 * M, 350 * M, 700 * M],
  whitebeard1: [1.5 * B, 2.4 * B, 3.4 * B, 4.2 * B, 5.046 * B], marco1: [300 * M, 600 * M, 900 * M, 1.1 * B, 1.374 * B], jinbe1: [250 * M, 350 * M, 438 * M, 800 * M, 1.1 * B],
  ace2: [1 * B, 1.8 * B, 2.6 * B, 3.6 * B, 5 * B], luffy3: [300 * M, 400 * M, 500 * M, 1.5 * B, 3 * B], magellan1: [500 * M, 900 * M, 1.4 * B, 2 * B, 2.6 * B], shiryu1: [200 * M, 500 * M, 900 * M, 1.4 * B, 2 * B], bonclay1: [32 * M, 80 * M, 200 * M, 400 * M, 700 * M], buggy2: [60 * M, 250 * M, 800 * M, 1.9 * B, 3.189 * B],
  zoro2: [120 * M, 320 * M, 700 * M, 1.111 * B, 1.6 * B], blackbeard1: [300 * M, 900 * M, 2.247 * B, 3.2 * B, 3.996 * B], kizaru1: [600 * M, 1.2 * B, 1.9 * B, 2.6 * B, 3 * B], law1: [200 * M, 440 * M, 500 * M, 1.5 * B, 3 * B], hancock1: [80 * M, 400 * M, 900 * M, 1.3 * B, 1.659 * B], moria1: [320 * M, 600 * M, 900 * M, 1.4 * B, 2 * B], hawkins1: [249 * M, 320 * M, 600 * M, 1 * B, 1.6 * B],
  kuma1: [296 * M, 500 * M, 900 * M, 1.4 * B, 2 * B], brook1: [33 * M, 83 * M, 200 * M, 300 * M, 383 * M], killer1: [162 * M, 200 * M, 420 * M, 700 * M, 1 * B],
  mihawk1: [900 * M, 1.5 * B, 2.2 * B, 3 * B, 3.59 * B], arlong1: [40 * M, 80 * M, 150 * M, 280 * M, 450 * M], kuro1: [30 * M, 65 * M, 120 * M, 220 * M, 380 * M], buggy1: [60 * M, 250 * M, 800 * M, 1.9 * B, 3.189 * B], krieg1: [35 * M, 70 * M, 130 * M, 240 * M, 400 * M],
  dragon1: [1.2 * B, 2 * B, 3 * B, 4 * B, 5 * B], garp1: [800 * M, 1.3 * B, 1.9 * B, 2.6 * B, 3 * B], koby1: [5 * M, 40 * M, 130 * M, 300 * M, 500 * M], smoker1: [60 * M, 150 * M, 320 * M, 560 * M, 900 * M] }
const COIN = [3000, 6000, 12000, 25000, 50000], TIMES = { Common: 1, Rare: 1.5, Epic: 2, Legendary: 3, Supreme: 4 }
const read = () => { try { const s = JSON.parse(localStorage.getItem('id_lvls')); if (s && typeof s === 'object') return s } catch { } return {} }
export const level = k => has(k) ? Math.min(TOP, Math.max(0, read()[k] | 0)) : 0
export const levels = ks => Object.fromEntries(ks.filter(Boolean).map(k => [k, level(k)]))
export const spares = k => Math.max(0, copies(k) - 1 - level(k))
export const cost = k => COIN[level(k)] * TIMES[card(k).rarity]
export const ready = k => has(k) && level(k) < TOP && spares(k) > 0 && state.coins >= cost(k)
export const price = (k, n = level(k)) => (PRICE[k] || [100 * M, 200 * M, 400 * M, 800 * M, 1.5 * B])[n - 1]
const beli = v => '฿ ' + Math.round(v).toLocaleString('en-GB')
export const strip = (k, n = level(k)) => n ? `<b class="bty">${beli(price(k, n))}</b>` : ''
export const stars = n => `<span class="stars" role="img" aria-label="Bounty level ${n} of ${TOP}">${[...Array(TOP)].map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`
export const poster = (k, small = '') => `<em class="pst"><img src="cards/${small ? 's_' : ''}${k}.webp?v=6b24797b" width="396" height="528" alt="" draggable="false" loading="lazy" decoding="async">${strip(k)}</em>`
export const stat = (k, n = level(k)) => { const q = KITS[k], [h, p] = BASE[card(k).rarity], b = 1 + STEP * n; return { hp: Math.round(h * q.s.hp * b), pow: Math.round(p * q.s.pow * b) } }
function buy(k) { load(); if (!ready(k)) return false; const c = cost(k), s = read(); s[k] = level(k) + 1; localStorage.setItem('id_lvls', JSON.stringify(s)); state.coins -= c; save(); return true }

// the big poster with its price tag: opened from Cards and from Crew
export function raise(k, { purse = () => { }, still = false, from, done = () => { } } = {}) { const c = card(k), o = document.createElement('div'); o.className = 'bo'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', c.name); o.style.setProperty('--r', RC[c.rarity]); o.style.setProperty('--h', HUE[c.color]); let busy = false, changed = false
  const panel = () => { const n = level(k), a = stat(k, n), b = stat(k, n + 1), sp = spares(k), full = n >= TOP, why = !sp ? 'Recruit another copy to raise it' : state.coins < cost(k) ? `${(cost(k) - state.coins).toLocaleString()} more coins needed` : ''
    const row = (t, x, y) => `<li><span>${t}</span><b>${x.toLocaleString()}</b>${full ? '' : `<em>${y.toLocaleString()}</em>`}</li>`
    return `<h2>${c.name}</h2><p class="bo-r"><b>${c.rarity}</b><span>${c.side}</span></p>${!has(k) ? '<p class="bo-w">Not recruited yet. Find them in the Shop.</p>' : `${stars(n)}<ul>${row('Health', a.hp, b.hp)}${row('Power', a.pow, b.pow)}</ul>${full ? '<p class="bo-w">The highest bounty there is.</p>' : `<p class="bo-c"><span class="${sp ? '' : 'no'}">1 spare copy<small>You have ${sp}</small></span><span class="${state.coins < cost(k) ? 'no' : ''}"><i class="coin"></i>${cost(k).toLocaleString()}</span></p><button class="go" data-up ${why ? 'disabled' : ''}>Raise the bounty</button><p class="bo-w">${why || (n ? '' : c.side === 'Marines' ? 'Even Marines have a price on somebody\'s list.' : 'A new price gets pasted on the poster.')}</p>`}`}<button class="bo-x" data-x>Close</button>` }
  o.innerHTML = `<div class="bo-p">${poster(k)}</div><div class="bo-i">${panel()}</div>`; document.body.append(o); const P = o.querySelector('.pst'), I = o.querySelector('.bo-i'); if (!has(k)) P.classList.add('no'); (o.querySelector('[data-up]:not(:disabled)') || o.querySelector('[data-x]')).focus()
  const shut = () => { if (busy) return; o.remove(); if (changed) done(); from?.isConnected && from.focus() }
  async function up() { if (busy) return; const was = level(k); let ok; try { ok = buy(k) } catch { } if (!ok) { I.innerHTML = panel(); return } busy = changed = true; purse(); const old = P.querySelector('.bty'), now = price(k), start = was ? price(k, was) : 0
    const paint = () => { I.innerHTML = panel(); (o.querySelector('[data-up]:not(:disabled)') || o.querySelector('[data-x]')).focus() }
    if (still) { old?.remove(); P.insertAdjacentHTML('beforeend', strip(k)); busy = false; return paint() }
    const A = (e, f, t) => e.animate(f, { fill: 'both', ...t }).finished.catch(() => { })
    // the old price is ripped off, then the new one is slapped on
    A(P, [{ transform: 'none' }, { transform: 'translateY(-1.5%) scale(1.03)' }], { duration: 260, easing: 'ease-out' }); if (old) { A(old, [{ transform: 'translate(-50%,-50%) rotate(-2deg)', opacity: 1 }, { transform: 'translate(-30%,60%) rotate(24deg)', opacity: 1, offset: .55 }, { transform: 'translate(10%,620%) rotate(80deg)', opacity: 0 }], { duration: 520, easing: 'ease-in' }).then(() => old.remove()) }
    await new Promise(r => setTimeout(r, 240)); P.insertAdjacentHTML('beforeend', strip(k)); const b = [...P.querySelectorAll('.bty')].pop(); b.textContent = beli(start || now * .1)
    await A(b, [{ transform: 'translate(-50%,-50%) rotate(9deg) scale(3.2)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotate(-2deg) scale(1)', opacity: 1 }], { duration: 190, easing: 'cubic-bezier(.6,0,1,.7)' })
    P.insertAdjacentHTML('beforeend', '<u class="bo-ring"></u>' + [...Array(26)].map((_, i) => { const a = i / 26 * 6.283 + Math.random() * .4, d = 26 + Math.random() * 44; return `<s class="${i % 3 ? '' : 'g'}" style="--x:${(Math.cos(a) * d).toFixed(1)}cqw;--y:${(Math.sin(a) * d * .6 - 12).toFixed(1)}cqw;--t:${Math.random() * 720 - 360 | 0}deg;--z:${(.6 + Math.random()).toFixed(2)}"></s>` }).join(''))
    A(P, [{ transform: 'translateY(-1.5%) scale(1.03)' }, { transform: 'translate(1.4%,1.6%) rotate(1.1deg) scale(.985)' }, { transform: 'translate(-1%,-.6%) rotate(-.7deg)' }, { transform: 'translate(.4%,.3%) rotate(.3deg)' }, { transform: 'none' }], { duration: 420 }); paint()
    const t0 = performance.now(), run = t => { const q = Math.min(1, (t - t0) / 650), e = 1 - (1 - q) ** 3; b.textContent = beli(q < 1 ? Math.round(((start || now * .1) + (now - (start || now * .1)) * e) / (now > 1e6 ? 1e5 : 1)) * (now > 1e6 ? 1e5 : 1) : now); if (q < 1 && b.isConnected) requestAnimationFrame(run) }; requestAnimationFrame(run)
    await new Promise(r => setTimeout(r, 380)); busy = false; setTimeout(() => P.querySelectorAll('s,.bo-ring').forEach(x => x.remove()), 900) }
  o.onclick = e => { const b = e.target.closest('button'); if (b && 'up' in b.dataset) return up(); if (b || e.target === o || e.target.closest('.bo-p')) shut() }
  o.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') shut(); if (e.key === 'Tab') { const bs = [...o.querySelectorAll('button:not(:disabled)')], i = bs.indexOf(document.activeElement); e.preventDefault(); bs[(i + (e.shiftKey ? bs.length - 1 : 1)) % bs.length]?.focus() } } }
