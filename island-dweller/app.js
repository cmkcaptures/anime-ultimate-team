import { copies, has, total } from './owned.js?v=6b1ef766'
import { duels, DUEL, war, payWar, FRONT, state, save, load } from './purse.js?v=6b1ef766'
import { CARDS, RANKS, card } from './roster.js?v=6b1ef766'
import { ICON, RC } from './ui.js?v=6b1ef766'
import { showcase, fresh } from './show.js?v=6b1ef766'
import './profile.js?v=6b1ef766'
import { fame, rankOf, beli, PIECES } from './fame.js?v=6b1ef766'
import { level, stars, ready, raise, poster } from './bounty.js?v=6b1ef766'
import { bossOn, status, triesLeft } from './boss.js?v=6b1ef766'
import { watch, account } from './cloud.js?v=6b1ef766'
import { dockAt } from './story.js?v=6b1ef766'
// One Piece Island Dweller — main screen mockup. Numbers and card names are placeholders.
const $ = s => document.querySelector(s), app = $('#app'), hero = $('#hero')
const art = k => `style="background-image:url(art/${k}.webp?v=6b1ef766)"`
const TABS = [['voyage', 'Voyage', 'Sail to the next island', 'luffy'], ['crew', 'Crew', 'Choose who fights', 'zoro'], ['cards', 'Cards', 'Your whole collection', 'shanks'], ['battle', 'Battle', 'Hunt the strongest', 'kaido'], ['shop', 'Shop', 'New recruits are in', 'nami'], ['armoury', 'Armoury', 'Gear up the crew', 'zoro']]
const still = matchMedia('(prefers-reduced-motion:reduce)').matches
let page = 'home', sel = 0
$('#tabs').innerHTML = TABS.map(t => `<button data-go="${t[0]}">${ICON[t[0]]}<span>${t[1]}</span></button>`).join('')
const setHero = n => { sel = n; hero.querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i === n)); document.querySelectorAll('.menu button').forEach((b, i) => b.classList.toggle('on', i === n)) }
const tile = (k, sub = has(k) ? copies(k) > 1 ? copies(k) + ' copies' : '' : 'Not recruited', cls = has(k) ? '' : 'no') => `<button class="pc ${cls}" data-k="${k}" style="--r:${RC[card(k).rarity]}" data-side="${card(k).side}" aria-label="${card(k).name}${sub ? ', ' + sub : ''}">${poster(k, 's')}<b class="rar">${card(k).rarity}</b>${has(k) ? (level(k) ? stars(level(k)) : '') + (ready(k) ? '<span class="up">Can raise</span>' : !level(k) && sub ? `<span>${sub}</span>` : '') : `<span>${ICON.lock}${sub}</span>`}</button>`
const PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5l12 7.5-12 7.5z" fill="currentColor"/></svg>'
const V = {
  home: () => '',
  voyage: () => '', shop: () => '', crew: () => '', theatre: () => '', armoury: () => '',
  cards: () => `<section class="page"><div class="chead"><h2>Cards</h2><button class="th-go" data-go="theatre">${PLAY}Theatre</button><div class="sides">${['All', 'Pirates', 'Marines', 'Revolutionaries'].map((s, i) => `<button data-f="${s}" aria-pressed="${!i}">${s}</button>`).join('')}</div><div class="have"><b>${total()}<small>/${CARDS.length}</small></b><div><span>recruited</span><u><i style="width:${total() / CARDS.length * 100}%"></i></u></div></div></div>${CARDS.length ? `<div class="deck all">${RANKS.flatMap(r => CARDS.filter(c => c.rarity === r)).map(c => tile(c.k)).join('')}</div>` : '<p class="none">No cards yet. The first crew is on its way.</p>'}</section>`,
  battle: () => `<section class="page bt"><div class="chead"><h2>Battle</h2></div>
    ${((w, d) => `<div class="bt-ev bt-war"><i class="a"></i><i class="b"></i><div><small>Part 1 of 4</small><b>Marineford</b><p>${w.n >= w.all ? 'The bay is yours. Nobody is left on the ice.' : 'Win fights at Marineford to push Whitebeard\'s side across the bay. Every difficulty counts.'}</p>
      <div class="wr" role="img" aria-label="War bar: ${w.n} of ${w.all} fights won"><u style="width:${w.n / w.all * 100}%"></u>${FRONT.map((s, i) => `<i class="${i < w.got ? 'ok' : w.n >= s.at ? 'due' : ''}" style="left:${s.at / w.all * 100}%"><em>${s.at}</em></i>`).join('')}</div>
      <p class="wr-n">${w.got < FRONT.length ? (s => `${w.n} of ${w.all} fights won. ${w.due ? `${w.due} reward${w.due > 1 ? 's' : ''} ready.` : `At ${s.at}: <i class="gem"></i>${s.gems} <i class="coin"></i>${s.coins.toLocaleString()}${s.w ? ` and ${s.w.G ? 'Gold' : s.w.E ? 'Elite Gold' : 'one-person'} gear` : ''}`}`)(FRONT[w.got]) : 'Every reward collected.'}</p>
      <div class="wr-b">${w.due ? '<button class="go" data-war>Collect</button>' : ''}<button class="go ${w.due ? 'alt' : ''}" data-go="voyage" data-ch="44">To the war</button></div>
      <p class="wr-k">Fight Whitebeard himself</p><div class="bt-lvs">${['Story', 'Hard', 'Nightmare'].map((n, l) => `<a href="battle.html?king=${l}"><strong>${n}</strong><small>${d['w' + l] ? 'Beaten' : `<i class="gem"></i>${DUEL.gems[l]} <i class="coin"></i>${DUEL.coins[l].toLocaleString()}`}</small></a>`).join('')}</div></div></div>`)(war(), duels())}
    ${(w => `<div class="bt-ev"><i class="a"></i><i class="b"></i><div><b>Fire and Darkness</b><p>Blackbeard, with everything he has. Bring your own crew. Each difficulty pays big the first time.</p><div class="bt-lvs">${['Story', 'Hard', 'Nightmare'].map((n, l) => `<a href="battle.html?duel=${l}"><strong>${n}</strong><small>${w[l] ? 'Beaten' : `<i class="gem"></i>${DUEL.gems[l]} <i class="coin"></i>${DUEL.coins[l].toLocaleString()}`}</small></a>`).join('')}</div></div></div>`)(duels())}<div class="bt-main"><a class="bt-big" href="battle.html" style="--c:#e0182d;--d1:#5a0716"><i ${art('luffyw')}></i><div><b>Quick fight</b><span>Pick a rival crew and a difficulty. Wins pay coins and gems.</span><em class="go">Fight now</em></div></a>
    <button class="bt-big" data-go="voyage" style="--c:#0d86d8;--d1:#06264d"><i ${art('grandline').replace('.webp?v=6b1ef766', '.jpg')}></i><div><b>Voyage</b><span>Ten stories, from East Blue to Marineford.</span><em class="go blue">Set sail</em></div></button>${(s => `<a class="bt-big bt-boss" href="battle.html?boss=1" style="--c:#7a2be0;--d1:#22074f;--a:url(art/${bossOn(s.day).k}.webp?v=6b1ef766);--ap:50% 12%"><i></i><div><b>Daily Boss</b><span>${card(bossOn(s.day).k).name}, ${bossOn(s.day).title}. ${s.left <= 0 ? 'Beaten today.' : `${Math.max(1, Math.ceil(s.left * 100))}% health left, ${triesLeft()} ${triesLeft() === 1 ? 'try' : 'tries'} left.`}</span><em class="go alt">${s.left <= 0 ? 'Beaten' : 'Face them'}</em></div></a>`)(status())}</div>
    <h3 class="sub">Coming soon</h3><div class="bt-soon">${[['kaido', 'Dead Zone', 'The hardest fights', '70% 40%'], ['lucci', 'Impel Down', 'One run, six levels', '50% 12%'], ['whitebeard', 'Chronicle Break', 'Change how it ended', '50% 30%'], ['mihawk', 'Live PvP', 'Duel your mates', '50% 25%']].map(([k, n, t, p]) => `<div><i style="background-image:url(art/${k}.webp?v=6b1ef766);background-position:${p}"></i><p><b>${n}</b>${t}</p></div>`).join('')}</div></section>`
}
const purse = () => { save(); const p = document.querySelectorAll('.purse span b'); p[0].textContent = state.gems.toLocaleString(); p[1].textContent = state.coins.toLocaleString() }
let tm; const toast = m => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t) } t.textContent = m; t.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => t.classList.remove('on'), 2600) }
// the 3D pages are big, so each one is fetched the first time it is needed (and quietly once Home is up)
const LIVE = { home: () => import('./home.js?v=6b1ef766'), voyage: () => import('./voyage.js?v=6b1ef766'), shop: () => import('./shop.js?v=6b1ef766'), crew: () => import('./crew.js?v=6b1ef766'), armoury: () => import('./armoury.js?v=6b1ef766'), theatre: () => import('./theatre.js?v=6b1ef766') }, got = {}; let leave = null
const fetchPage = p => got[p] || LIVE[p]?.().then(m => got[p] = m[p])
const open = p => { if (page === p && got[p]) leave = got[p](app, { state, purse, toast, still, go }) }
const booted = () => { const b = $('#boot'); if (b) { b.classList.add('off'); setTimeout(() => b.remove(), 320) } }
function draw(p) { leave?.(); leave = null; page = p; document.body.classList.add('sub'); document.body.dataset.p = p; app.innerHTML = V[p](); if (got[p]) open(p); else if (LIVE[p]) fetchPage(p).then(() => { if (!leave) open(p); booted() }, () => { booted(); if (page === p) app.innerHTML = '<p class="none" style="padding:140px 30px">That page did not load. Check your connection and try again.</p>' }); if (!LIVE[p]) booted(); app.scrollTop = 0; document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === p)); const i = TABS.findIndex(t => t[0] === p); setHero(i < 0 || i > 4 ? sel : i) }
const dweller = (w, done) => import('./dweller.js?v=6b1ef766').then(m => m[w]({ purse, toast, done: done || labels, go: w => w === 'fame' ? dweller('bounty') : go(w) }))
function labels() { if (page !== 'home') return; const s = fame(), b = document.querySelectorAll('.hm-news [data-dw] b'); if (b[1]) { b[0].textContent = beli(s.b); b[1].textContent = `${s.m} of ${PIECES} pieces` } }
function go(p) { if (p === page) return; fetchPage(p)?.catch?.(() => { }); if (p === 'home') setTimeout(news, 1100); if (still) return draw(p); const w = $('#wipe'); w.classList.remove('go1'); void w.offsetWidth; w.classList.add('go1'); setTimeout(() => draw(p), 300) }
document.addEventListener('click', e => { const f = e.target.closest('[data-f]'); if (f) { f.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === f)); document.querySelectorAll('.deck .pc').forEach(c => c.hidden = f.dataset.f !== 'All' && c.dataset.side !== f.dataset.f); return }
  if (e.target.closest('[data-show]')) return showcase({ shop: () => go('shop'), still }); const pc = e.target.closest('.pc'); if (pc) return raise(pc.dataset.k, { purse, still, from: pc, done: () => { const y = app.scrollTop; draw('cards'); app.scrollTop = y } })
  const dw = e.target.closest('[data-dw]'); if (dw) return dweller(dw.dataset.dw); if (e.target.closest('[data-war]')) { load(); const got = payWar(); purse(); const y = app.scrollTop; draw('battle'); app.scrollTop = y; return toast(got.reduce((a, x) => a + x[1], 0) + ' gems, ' + got.reduce((a, x) => a + x[0], 0).toLocaleString() + ' coins' + got.filter(x => x[2]).map(x => ', ' + x[2].replace('Gear: ', '')).join('')) }
  const g = e.target.closest('[data-go]'); if (g?.dataset.ch) dockAt(+g.dataset.ch); if (g) return go(g.dataset.go); const s = e.target.closest('.strips .strip'); if (s) s.parentNode.querySelectorAll('.strip').forEach(x => x.classList.toggle('on', x === s)) })
for (const ev of ['mouseover', 'focusin']) document.addEventListener(ev, e => { const b = e.target.closest?.('.menu button'); if (b) setHero(+b.dataset.i) })
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('.chest') && !$('.pf') && !$('.sw') && !$('.dw')) go('home'); if (page === 'home' && /Arrow(Up|Down)/.test(e.key)) { e.preventDefault(); const n = (sel + (e.key === 'ArrowDown' ? 1 : 4)) % 5; document.querySelectorAll('.menu button')[n].focus() } })
document.addEventListener('mousemove', e => { if (still) return; hero.style.setProperty('--px', (innerWidth / 2 - e.clientX) / 60 + 'px'); hero.style.setProperty('--py', (innerHeight / 2 - e.clientY) / 80 + 'px') })
// ---- living background: old sea chart behind, waves and embers in front
const C = $('#chart'), S = $('#sea'), c = C.getContext('2d'), s = S.getContext('2d'); let W, H
function size() { W = C.width = S.width = innerWidth; H = C.height = S.height = innerHeight; c.fillStyle = '#0c202c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e6d3a71c'; for (let x = 0; x < W; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke() } for (let y = 0; y < H; y += 90) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke() }
  c.strokeStyle = '#e6d3a738'; for (const r of [.16, .2, .34]) { c.beginPath(); c.arc(W * .3, H * .5, W * r, 0, 7); c.stroke() } for (let a = 0; a < 16; a++) { c.beginPath(); c.moveTo(W * .3, H * .5); c.lineTo(W * .3 + Math.cos(a * Math.PI / 8) * W, H * .5 + Math.sin(a * Math.PI / 8) * W); c.stroke() } }
addEventListener('resize', () => { size(); if (still) frame(0) }); size()
const E = [...Array(38)].map(() => ({ x: Math.random(), y: Math.random(), v: .3 + Math.random(), r: 1 + Math.random() * 2 }))
let odd = false // 30 pictures a second is plenty for a background
function frame(t) { if (page === 'voyage' || page === 'home') return still || setTimeout(() => requestAnimationFrame(frame), 300); if (!still && (odd = !odd)) return requestAnimationFrame(frame); s.clearRect(0, 0, W, H); t /= 1000
  E.forEach(e => { const y = ((e.y - t * .022 * e.v) % 1 + 1) % 1; s.globalAlpha = Math.sin(y * Math.PI) * .75; s.fillStyle = '#f0b95a'; s.beginPath(); s.arc((e.x + Math.sin(t * .5 * e.v + e.y * 9) * .015) * W, y * H, e.r, 0, 7); s.fill() }); s.globalAlpha = 1
  ;[[.9, '#12405299', 9, .5], [.935, '#0d2f40cc', 12, .75], [.97, '#071b26f2', 10, 1.1]].forEach(([b, col, amp, sp], k) => { s.beginPath(); s.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) s.lineTo(x, H * b + Math.sin(x / (130 + k * 35) + t * sp) * amp + Math.sin(x / 47 - t * sp * 1.3) * amp * .35); s.lineTo(W, H); s.fillStyle = col; s.fill(); s.strokeStyle = '#f3e8cf2e'; s.stroke() })
  if (!still) requestAnimationFrame(frame) }
purse(); addEventListener('pagehide', save); addEventListener('pageshow', e => { if (e.persisted) { load(); purse() } })
draw(V[location.hash.slice(1)] ? location.hash.slice(1) : 'home'); frame(0)
// a new batch of characters introduces itself once, the first time you land on Home
const news = async () => { if (page !== 'home' || $('.sw')) return; const up = () => fame().b > 0 && rankOf(fame().b) > fame().r, m = await import('./dweller.js?v=6b1ef766'); if (page !== 'home' || $('.dw')) return; if (up()) dweller('bounty', () => { labels(); if (m.newPaper() && page === 'home') setTimeout(() => dweller('paper'), 260) }); else if (m.newPaper()) dweller('paper') }
if (page === 'home' && fresh()) showcase({ shop: () => go('shop'), still }); else if (page === 'home') setTimeout(news, 1500)
const idle = window.requestIdleCallback || (f => setTimeout(f, 2500)); setTimeout(() => idle(() => { for (const p in LIVE) fetchPage(p)?.catch?.(() => { }) }), 2500)
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { })
window.go = go; watch({ toast }); $('#acc').onclick = account
