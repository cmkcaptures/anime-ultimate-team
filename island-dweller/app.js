import { voyage } from './voyage.js?v=6b1c65a0'
import { home } from './home.js?v=6b1c65a0'
import { shop } from './shop.js?v=6b1c65a0'
// One Piece Island Dweller — main screen mockup. Numbers and card names are placeholders.
const $ = s => document.querySelector(s), app = $('#app'), hero = $('#hero')
const art = k => `style="background-image:url(art/${k}.webp?v=6b1c65a0)"`
const TABS = [['voyage', 'Voyage', 'Sail to the next island', 'luffy'], ['crew', 'Crew', 'Choose who fights', 'zoro'], ['cards', 'Cards', 'Your whole collection', 'shanks'], ['battle', 'Battle', 'Hunt the strongest', 'kaido'], ['shop', 'Shop', 'New recruits are in', 'nami']]
const still = matchMedia('(prefers-reduced-motion:reduce)').matches
let page = 'home', sel = 0
hero.innerHTML = TABS.map(t => `<i data-k="${t[3]}" ${art(t[3])}></i>`).join('')
$('#tabs').innerHTML = TABS.map(t => `<button data-go="${t[0]}">${t[1]}</button>`).join('')
const setHero = n => { sel = n; hero.querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i === n)); document.querySelectorAll('.menu button').forEach((b, i) => b.classList.toggle('on', i === n)) }
const strip = ([k, name, sub, cls = ''], i) => `<button class="strip ${cls}" style="--i:${i}"><i ${art(k)}></i><div><b>${name}</b><span>${sub}</span></div></button>`
const ALL = [['Supreme', 'shanks luffy roger akainu'], ['Legendary', 'kaido sabo garp whitebeard ace mihawk zoro'], ['Epic', 'hancock kizaru doffy law croc marco sanji'], ['Rare', 'jinbe aokiji robin lucci'], ['Common', 'nami']]
const REALNAME = { doffy: 'Doflamingo', croc: 'Crocodile' }, SIDE = { akainu: 'Marines', garp: 'Marines', kizaru: 'Marines', aokiji: 'Marines', sabo: 'Revolutionaries' }, nameOf = k => REALNAME[k] || k[0].toUpperCase() + k.slice(1)
const tile = (k, sub = '', cls = '') => `<button class="pc ${cls}" data-side="${SIDE[k] || 'Pirates'}" aria-label="${nameOf(k)}${sub ? ', ' + sub : ''}"><img src="cards/s_${k}.webp?v=6b1c65a0" width="396" height="528" alt="" loading="lazy">${sub ? `<span>${sub}</span>` : ''}</button>`
const V = {
  home: () => '',
  voyage: () => '', shop: () => '',
  crew: () => `<section class="page"><h2>Your crew</h2><div class="deck">${[['luffy', 'Captain', 'cap'], ['zoro', 'Fights first'], ['sanji', 'Fights first'], ['jinbe', 'Reserve'], ['nami', 'Reserve'], ['robin', 'Reserve']].map(c => tile(...c)).join('')}</div><div class="bar"><button class="go">Change crew</button><span>Straw Hat bonus active: 6 of 6</span></div></section>`,
  cards: () => `<section class="page"><div class="chead"><h2>Cards</h2><div class="sides">${['All', 'Pirates', 'Marines', 'Revolutionaries'].map((s, i) => `<button data-f="${s}" aria-pressed="${!i}">${s}</button>`).join('')}</div></div><div class="deck all">${ALL.flatMap(([, l]) => l.split(' ')).map(k => tile(k)).join('')}</div></section>`,
  battle: () => `<section class="page"><h2>Battle</h2><div class="strips">${[['kaido', 'Dead Zone', 'The hardest fights', 'on'], ['aokiji', 'Daily Boss', 'Aokiji, 3 attempts left'], ['lucci', 'Impel Down', 'One run, six levels'], ['whitebeard', 'Chronicle Break', 'Change how it ended'], ['mihawk', 'Live PvP', 'Duel your mates']].map(strip).join('')}</div></section>`
}
const state = { gems: 2500, coins: 840000 }, purse = () => { const p = document.querySelectorAll('.purse span b'); p[0].textContent = state.gems.toLocaleString(); p[1].textContent = state.coins.toLocaleString() }
let tm; const toast = m => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t) } t.textContent = m; t.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => t.classList.remove('on'), 2600) }
// tap a card to see it big
function zoom(from) { const o = document.createElement('div'); o.className = 'zoom'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', from.getAttribute('aria-label')); o.innerHTML = `<img src="${from.querySelector('img').getAttribute('src').replace('s_', '')}" alt="${from.getAttribute('aria-label')}"><button>Close</button>`; const shut = () => { o.remove(); from.focus() }; o.onclick = shut; o.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') shut(); if (e.key === 'Tab') e.preventDefault() }; document.body.append(o); o.querySelector('button').focus() }
const LIVE = { home, voyage, shop }; let leave = null
function draw(p) { leave?.(); leave = null; page = p; document.body.classList.add('sub'); document.body.dataset.p = p; app.innerHTML = V[p](); if (LIVE[p]) leave = LIVE[p](app, { state, purse, toast, still, go }); app.scrollTop = 0; document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === p)); const i = TABS.findIndex(t => t[0] === p); setHero(i < 0 ? sel : i) }
function go(p) { if (p === page) return; if (still) return draw(p); const w = $('#wipe'); w.classList.remove('go1'); void w.offsetWidth; w.classList.add('go1'); setTimeout(() => draw(p), 300) }
document.addEventListener('click', e => { const f = e.target.closest('[data-f]'); if (f) { f.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === f)); document.querySelectorAll('.deck .pc').forEach(c => c.hidden = f.dataset.f !== 'All' && c.dataset.side !== f.dataset.f); return }
  const pc = e.target.closest('.pc'); if (pc) return zoom(pc)
  const g = e.target.closest('[data-go]'); if (g) return go(g.dataset.go); const s = e.target.closest('.strips .strip'); if (s) s.parentNode.querySelectorAll('.strip').forEach(x => x.classList.toggle('on', x === s)) })
for (const ev of ['mouseover', 'focusin']) document.addEventListener(ev, e => { const b = e.target.closest?.('.menu button'); if (b) setHero(+b.dataset.i) })
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('.chest')) go('home'); if (page === 'home' && /Arrow(Up|Down)/.test(e.key)) { e.preventDefault(); const n = (sel + (e.key === 'ArrowDown' ? 1 : 4)) % 5; document.querySelectorAll('.menu button')[n].focus() } })
document.addEventListener('mousemove', e => { if (still) return; hero.style.setProperty('--px', (innerWidth / 2 - e.clientX) / 60 + 'px'); hero.style.setProperty('--py', (innerHeight / 2 - e.clientY) / 80 + 'px') })
// ---- living background: old sea chart behind, waves and embers in front
const C = $('#chart'), S = $('#sea'), c = C.getContext('2d'), s = S.getContext('2d'); let W, H
function size() { W = C.width = S.width = innerWidth; H = C.height = S.height = innerHeight; c.fillStyle = '#0c202c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e6d3a71c'; for (let x = 0; x < W; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke() } for (let y = 0; y < H; y += 90) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke() }
  c.strokeStyle = '#e6d3a738'; for (const r of [.16, .2, .34]) { c.beginPath(); c.arc(W * .3, H * .5, W * r, 0, 7); c.stroke() } for (let a = 0; a < 16; a++) { c.beginPath(); c.moveTo(W * .3, H * .5); c.lineTo(W * .3 + Math.cos(a * Math.PI / 8) * W, H * .5 + Math.sin(a * Math.PI / 8) * W); c.stroke() } }
addEventListener('resize', () => { size(); if (still) frame(0) }); size()
const E = [...Array(38)].map(() => ({ x: Math.random(), y: Math.random(), v: .3 + Math.random(), r: 1 + Math.random() * 2 }))
function frame(t) { if (page === 'voyage' || page === 'home') return still || setTimeout(() => requestAnimationFrame(frame), 300); s.clearRect(0, 0, W, H); t /= 1000
  E.forEach(e => { const y = ((e.y - t * .022 * e.v) % 1 + 1) % 1; s.globalAlpha = Math.sin(y * Math.PI) * .75; s.fillStyle = '#f0b95a'; s.beginPath(); s.arc((e.x + Math.sin(t * .5 * e.v + e.y * 9) * .015) * W, y * H, e.r, 0, 7); s.fill() }); s.globalAlpha = 1
  ;[[.9, '#12405299', 9, .5], [.935, '#0d2f40cc', 12, .75], [.97, '#071b26f2', 10, 1.1]].forEach(([b, col, amp, sp], k) => { s.beginPath(); s.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) s.lineTo(x, H * b + Math.sin(x / (130 + k * 35) + t * sp) * amp + Math.sin(x / 47 - t * sp * 1.3) * amp * .35); s.lineTo(W, H); s.fillStyle = col; s.fill(); s.strokeStyle = '#f3e8cf2e'; s.stroke() })
  if (!still) requestAnimationFrame(frame) }
draw(V[location.hash.slice(1)] ? location.hash.slice(1) : 'home'); frame(0)
window.go = go
