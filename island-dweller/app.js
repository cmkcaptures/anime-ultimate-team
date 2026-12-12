import { voyage } from './voyage.js?v=6b1ca744'
import { home } from './home.js?v=6b1ca744'
import { shop } from './shop.js?v=6b1ca744'
import { crew } from './crew.js?v=6b1ca744'
import { copies, has, total } from './owned.js?v=6b1ca744'
import { state, save, load } from './purse.js?v=6b1ca744'
import { CARDS, RANKS, card } from './roster.js?v=6b1ca744'
import { ICON, RC } from './ui.js?v=6b1ca744'
import { showcase, fresh } from './show.js?v=6b1ca744'
import { theatre } from './theatre.js?v=6b1ca744'
import './profile.js?v=6b1ca744'
import { level, stars, ready, raise, poster } from './bounty.js?v=6b1ca744'
import { bossOn, status, triesLeft } from './boss.js?v=6b1ca744'
import { watch, account } from './cloud.js?v=6b1ca744'
// One Piece Island Dweller — main screen mockup. Numbers and card names are placeholders.
const $ = s => document.querySelector(s), app = $('#app'), hero = $('#hero')
const art = k => `style="background-image:url(art/${k}.webp?v=6b1ca744)"`
const TABS = [['voyage', 'Voyage', 'Sail to the next island', 'luffy'], ['crew', 'Crew', 'Choose who fights', 'zoro'], ['cards', 'Cards', 'Your whole collection', 'shanks'], ['battle', 'Battle', 'Hunt the strongest', 'kaido'], ['shop', 'Shop', 'New recruits are in', 'nami']]
const still = matchMedia('(prefers-reduced-motion:reduce)').matches
let page = 'home', sel = 0
$('#tabs').innerHTML = TABS.map(t => `<button data-go="${t[0]}">${ICON[t[0]]}<span>${t[1]}</span></button>`).join('')
const setHero = n => { sel = n; hero.querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i === n)); document.querySelectorAll('.menu button').forEach((b, i) => b.classList.toggle('on', i === n)) }
const tile = (k, sub = has(k) ? copies(k) > 1 ? copies(k) + ' copies' : '' : 'Not recruited', cls = has(k) ? '' : 'no') => `<button class="pc ${cls}" data-k="${k}" style="--r:${RC[card(k).rarity]}" data-side="${card(k).side}" aria-label="${card(k).name}${sub ? ', ' + sub : ''}">${poster(k, 's')}<b class="rar">${card(k).rarity}</b>${has(k) ? (level(k) ? stars(level(k)) : '') + (ready(k) ? '<span class="up">Can raise</span>' : !level(k) && sub ? `<span>${sub}</span>` : '') : `<span>${ICON.lock}${sub}</span>`}</button>`
const PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5l12 7.5-12 7.5z" fill="currentColor"/></svg>'
const V = {
  home: () => '',
  voyage: () => '', shop: () => '', crew: () => '', theatre: () => '',
  cards: () => `<section class="page"><div class="chead"><h2>Cards</h2><button class="th-go" data-go="theatre">${PLAY}Theatre</button><div class="sides">${['All', 'Pirates', 'Marines', 'Revolutionaries'].map((s, i) => `<button data-f="${s}" aria-pressed="${!i}">${s}</button>`).join('')}</div><div class="have"><b>${total()}<small>/${CARDS.length}</small></b><div><span>recruited</span><u><i style="width:${total() / CARDS.length * 100}%"></i></u></div></div></div>${CARDS.length ? `<div class="deck all">${RANKS.flatMap(r => CARDS.filter(c => c.rarity === r)).map(c => tile(c.k)).join('')}</div>` : '<p class="none">No cards yet. The first crew is on its way.</p>'}</section>`,
  battle: () => `<section class="page bt"><div class="chead"><h2>Battle</h2></div>
    <div class="bt-main"><a class="bt-big" href="battle.html" style="--c:#e0182d;--d1:#5a0716"><i ${art('luffyw')}></i><div><b>Quick fight</b><span>Pick a rival crew and a difficulty. Wins pay coins and gems.</span><em class="go">Fight now</em></div></a>
    <button class="bt-big" data-go="voyage" style="--c:#0d86d8;--d1:#06264d"><i ${art('grandline').replace('.webp?v=6b1ca744', '.jpg')}></i><div><b>Voyage</b><span>Three stories, from East Blue to the desert of Alabasta.</span><em class="go blue">Set sail</em></div></button>${(s => `<a class="bt-big bt-boss" href="battle.html?boss=1" style="--c:#7a2be0;--d1:#22074f;--a:url(art/${bossOn(s.day).k}.webp?v=6b1ca744);--ap:50% 12%"><i></i><div><b>Daily Boss</b><span>${card(bossOn(s.day).k).name}, ${bossOn(s.day).title}. ${s.left <= 0 ? 'Beaten today.' : `${Math.max(1, Math.ceil(s.left * 100))}% health left, ${triesLeft()} ${triesLeft() === 1 ? 'try' : 'tries'} left.`}</span><em class="go alt">${s.left <= 0 ? 'Beaten' : 'Face them'}</em></div></a>`)(status())}</div>
    <h3 class="sub">Coming soon</h3><div class="bt-soon">${[['kaido', 'Dead Zone', 'The hardest fights', '70% 40%'], ['lucci', 'Impel Down', 'One run, six levels', '50% 12%'], ['whitebeard', 'Chronicle Break', 'Change how it ended', '50% 30%'], ['mihawk', 'Live PvP', 'Duel your mates', '50% 25%']].map(([k, n, t, p]) => `<div><i style="background-image:url(art/${k}.webp?v=6b1ca744);background-position:${p}"></i><p><b>${n}</b>${t}</p></div>`).join('')}</div></section>`
}
const purse = () => { save(); const p = document.querySelectorAll('.purse span b'); p[0].textContent = state.gems.toLocaleString(); p[1].textContent = state.coins.toLocaleString() }
let tm; const toast = m => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t) } t.textContent = m; t.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => t.classList.remove('on'), 2600) }
const LIVE = { home, voyage, shop, crew, theatre }; let leave = null
function draw(p) { leave?.(); leave = null; page = p; document.body.classList.add('sub'); document.body.dataset.p = p; app.innerHTML = V[p](); if (LIVE[p]) leave = LIVE[p](app, { state, purse, toast, still, go }); app.scrollTop = 0; document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === p)); const i = TABS.findIndex(t => t[0] === p); setHero(i < 0 ? sel : i) }
function go(p) { if (p === page) return; if (still) return draw(p); const w = $('#wipe'); w.classList.remove('go1'); void w.offsetWidth; w.classList.add('go1'); setTimeout(() => draw(p), 300) }
document.addEventListener('click', e => { const f = e.target.closest('[data-f]'); if (f) { f.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === f)); document.querySelectorAll('.deck .pc').forEach(c => c.hidden = f.dataset.f !== 'All' && c.dataset.side !== f.dataset.f); return }
  if (e.target.closest('[data-show]')) return showcase({ shop: () => go('shop'), still }); const pc = e.target.closest('.pc'); if (pc) return raise(pc.dataset.k, { purse, still, from: pc, done: () => { const y = app.scrollTop; draw('cards'); app.scrollTop = y } })
  const g = e.target.closest('[data-go]'); if (g) return go(g.dataset.go); const s = e.target.closest('.strips .strip'); if (s) s.parentNode.querySelectorAll('.strip').forEach(x => x.classList.toggle('on', x === s)) })
for (const ev of ['mouseover', 'focusin']) document.addEventListener(ev, e => { const b = e.target.closest?.('.menu button'); if (b) setHero(+b.dataset.i) })
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('.chest') && !$('.pf') && !$('.sw')) go('home'); if (page === 'home' && /Arrow(Up|Down)/.test(e.key)) { e.preventDefault(); const n = (sel + (e.key === 'ArrowDown' ? 1 : 4)) % 5; document.querySelectorAll('.menu button')[n].focus() } })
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
purse(); addEventListener('pagehide', save); addEventListener('pageshow', e => { if (e.persisted) { load(); purse() } })
draw(V[location.hash.slice(1)] ? location.hash.slice(1) : 'home'); frame(0)
// a new batch of characters introduces itself once, the first time you land on Home
if (page === 'home' && fresh()) showcase({ shop: () => go('shop'), still })
window.go = go; watch({ toast }); $('#acc').onclick = account
