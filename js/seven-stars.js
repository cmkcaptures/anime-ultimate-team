// SEVEN STARS UI (Dragon Ball-only game at /next/). Deep Space treatment: dark navy, glow pools,
// glass chamfered panels, cards shown as cards. Installed by app.js when window.AUT_NEXT is set.
import { thumbURL } from './cardkit.js?v=s7b8bbf'
import { GEAR_BASES, TIERS as GEAR_TIERS, gearIcon } from './gear.js?v=s7g7'
import { gearFrameURL, GEAR_CLIP } from './gear-frame.js?v=claude-unique-1'
import { playTrailer } from './trailer-p2.js?v=t2'
import { playSummon, planSummon, engine as sumEngine, SCENE_NAMES } from './summon-fx.js?v=3'
import { playTrailer as playTrailerA } from './trailer-anni1.js?v=a3'
import { playTrailer as playTrailer3 } from './trailer-p3.js?v=t1'
import { topPage, topLive } from './top-mode.js?v=tp3'
import { climbPhase, CLIMB_N, CLIMB_MILE, CLIMB_REST } from './climb.js?v=c1'
import { superCut } from './super-fx.js?v=s7sig29'
import { CHRONICLES, chronById, ENDING_COUNT, BOSS_AB } from './chronicle.js?v=s7ch5'
import { deadZoneReward } from './deadzone-rewards.js?v=u6dz1'
import { S7_ARCS as S7_ARCS_ALL, arcProgress, clearChapter, evLive } from './s7-arcs.js?v=a3p5'
import { S7_SAGAS, stageId, storyProgress, clearStage, sagaCleared, sagaOpen, stageOpen } from './s7-story.js?v=s7c5'

let X = null
const SV = (d) => '<svg class="ss-ic" viewBox="0 0 48 48" aria-hidden="true">' + d + '</svg>'
const IC = {
  gear: SV('<path d="M24 6l4 5 6-2 1 6 6 2-2 6 5 4-5 4 2 6-6 2-1 6-6-2-4 5-4-5-6 2-1-6-6-2 2-6-5-4 5-4-2-6 6-2 1-6 6 2z"/><circle cx="24" cy="24" r="6" class="f"/>'),
  fighters: SV('<path d="M24 42c-8 0-12-6-12-12 0-3 1-5 3-7l-8-6 10 1-6-12 11 8 2-10 4 10 8-8-4 12 10-2-7 8c3 2 5 5 5 9 0 6-5 9-16 9z" class="f"/>'),
  squad: SV('<circle cx="24" cy="15" r="6"/><circle cx="11" cy="19" r="4.5"/><circle cx="37" cy="19" r="4.5"/><path d="M14 40c0-7 4-12 10-12s10 5 10 12zM3 38c0-5 3-9 8-9 2 0 3 1 4 1M45 38c0-5-3-9-8-9-2 0-3 1-4 1"/>'),
  battles: SV('<path d="M8 6l20 20M6 10l4-4M40 6L20 26M42 10l-4-4"/><path d="M13 31l-6 6 4 4 6-6M35 31l6 6-4 4-6-6" class="f"/><path d="M15 27l6 6M33 27l-6 6"/>'),
  menu: SV('<path d="M8 13h32M8 24h32M8 35h32"/>'),
  edit: SV('<path d="M30 8l10 10-20 20H10V28z"/><path d="M26 12l10 10"/>'),
  filter: SV('<path d="M5 9h38L29 26v14l-10 5V26z"/>'),
}
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
// Seven Stars ships three rarities for now; Rainbow (X) comes later.
// They map onto Dragon Ball Legends' tiers, and that mapping drives power budget, not just the label:
//   R = EXTREME        support / filler, clearly weaker, kits stay simple
//   L = SPARKING       the real roster, full kits, most cards live here
//   M = LEGENDS LIMITED  rare and deliberately game-defining
export const S7_RARITY = { R: 'WARRIOR', L: 'SUPER', M: 'LEGENDARY', X: 'SUPREME', Y: 'MYTHIC' }
// power budget per tier: [ovr floor, ovr ceiling, stat floor, stat ceiling]
export const S7_BAND = { R: [70, 80, 66, 82], L: [84, 92, 80, 94], M: [92, 95, 88, 96] }
export const S7_TIER = { R: 'WARRIOR', L: 'SUPER', M: 'LEGENDARY LIMITED' }
const RNAME = { ...S7_RARITY, E: 'EPIC', C: 'COMMON' }
// the Anniversary trailer brings its own score: follow the player's volume and hush the game music while it plays
const playAnni = go => { const off = localStorage.getItem('aut-music') === 'off', v = off ? 0 : +PREF('s7-vol', 100) / 100 * +PREF('s7-mvol', 100) / 100; try { X.setVolume?.(0, 0) } catch { } return playTrailerA(go, { sound: v, onClose: () => { try { applyPrefs() } catch { } } }) }
const rOf = c => (c?.myth ? 'Y' : S7_RARITY[c?.r] ? c.r : 'R') // MYTHIC cards are stored as Legendary (r:'M') with myth:1
const stars = n => '★'.repeat(Math.max(1, Math.min(7, n || 3)))
// a card, shown as a card
// The colour wheel, shown on the card so the counter is learnable without a wiki.
const S7_WHEEL = ['red', 'yellow', 'purple', 'green', 'blue']
const CNAME = { red: 'RED', green: 'GREEN', blue: 'BLUE', yellow: 'YELLOW', purple: 'PURPLE' }
const beatsOf = t => S7_WHEEL[(S7_WHEEL.indexOf(t) + 1) % S7_WHEEL.length]
const losesTo = t => S7_WHEEL[(S7_WHEEL.indexOf(t) + 4) % S7_WHEEL.length]
function colourBlock(c) {
  if (!c || !c.t || !CNAME[c.t]) return ''
  return `<div class="ss-col c-${c.t}"><span class="lab">COLOUR</span><b>${CNAME[c.t]}</b>
    <p>Strong against <i class="c-${beatsOf(c.t)}">${CNAME[beatsOf(c.t)]}</i> · Weak to <i class="c-${losesTo(c.t)}">${CNAME[losesTo(c.t)]}</i></p></div>`
}
// A Mythic's Ultimate is its whole point, so its rules go on the card, not just the flavour.
// Extremes have no Ultimate at all and Sparkings use the generic ones, so this block only
// shows for cards that actually carry a signature (card.ultD).
function sigBlock(c, cls = 'ss-prof-mv') {
  if (!c || !c.ultD) return ''
  return `<div class="${cls} ss-sig"><span class="lab">ULTIMATE</span><b>${esc(c.mv || '')}</b>
    <p>${esc(c.ultD)}</p></div>`
}
// Small cards load the 300px thumbnail (atg/t/), not the 720x1280 original - ~6x less to download
// FX: 'off' = still screens (s7-lite), 'on' = full, unset = auto (lite on <=4 cores / <=4GB)
const fxPref = () => { try { return localStorage.getItem('s7-fx') } catch { return null } }
const weakDevice = () => window.__s7phone || (matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 900) || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4
const applyFx = () => document.documentElement.classList.toggle('s7-lite', fxPref() === 'off' || (fxPref() !== 'on' && weakDevice()))
applyFx()
const turl = u => (u && u.startsWith('atg/') && u.indexOf('/', 4) < 0) ? 'atg/t/' + u.slice(4) : u
// full art on big screens, light thumbnail on phones (saves memory + decode time)
const hurl = u => (innerWidth < 700 || document.documentElement.classList.contains('perf-lite')) ? turl(u) : u
// Cards are drawn by the main game's canvas renderer (cardkit drawCard), so they look like real TCG
// cards: grade, name over the art, special bar, stat boxes, rarity diamonds. Seven Stars tweaks the
// face: the role line shows the card TYPE, and the text box shows the PASSIVE where there is one.
// sCard returns HTML synchronously; a MutationObserver fills each <img data-ck> once its art is drawn.
const FACES = new Map()
function face(c) {
  const k = c.key + '|' + c.url + '|' + (c.dia || 0) + '|' + (c.ovr || 0) + '|' + (c.lv || 0)
  if (!FACES.has(k)) {
    const [kn, ...kd] = (c.kit || '').split(' · ')
    FACES.set(k, { ...c, noGrade: true, role: c.cls || c.role, pas: c.kit ? { ...(c.pas || {}), n: kn, d: kd.join(' · ') } : c.pas })
  }
  return k
}
function hydrateCards(root) {
  for (const im of root.querySelectorAll ? root.querySelectorAll('img.sc-img:not([data-on])') : []) {
    im.dataset.on = 1; if (FACES.has(im.dataset.ck)) VIS.observe(im)
  }
}
// draw card faces in the order they scroll into view, not DOM order
function drawFace(im, w, tries = 0) { const f = FACES.get(im.dataset.ck); if (!f || im.classList.contains('in')) return
  thumbURL(f, Math.max(340, Math.round((w || 0) * (window.devicePixelRatio || 1)))).then(u => { im.onload = () => im.classList.add('in'); im.onerror = () => tries < 3 && setTimeout(() => drawFace(im, w, tries + 1), 800 * (tries + 1)); im.decoding = 'async'; im.src = u }, () => { if (tries < 3) setTimeout(() => drawFace(im, w, tries + 1), 800 * (tries + 1)) }) }
const VIS = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const im = e.target; VIS.unobserve(im); drawFace(im, e.boundingClientRect.width) } }, { rootMargin: '400px' })
new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) hydrateCards(n) }).observe(document.documentElement, { childList: true, subtree: true })
function sCard(c, { cls = '', w = '', name = true, key = true, ovr = false, tag = '' } = {}) {
  if (!c) return `<div class="sc-empty ${cls}" style="${w ? 'width:' + w : ''}">+</div>`
  const ck = face(c)
  return `<div class="sc cf tcg c-${esc(c.t || 'red')} r-${rOf(c)} ${c.asc ? 'asc' : ''} ${cls}" style="${w ? 'width:' + w : ''}"${key ? ` data-key="${esc(c.key)}"` : ''}>
    <u style="background-image:url('${turl(c.url)}')"></u><img class="sc-img" decoding="async" data-ck="${esc(ck)}" alt="${esc(c.name)}" draggable="false">${c.tier ? `<i class="tb tb-${c.tier}" title="Tier ${c.tier} · #${c.tierRank} overall">${c.tier}<small>#${c.tierRank}</small></i>` : ''}${c.r === 'X' ? '<i class="sup-fx"><i></i><i></i><i></i></i>' : ''}${c.asc ? '<i class="asc-fx"><i class="af-w l"></i><i class="af-w r"></i><b>⬆ ASCENDED</b></i>' : ''}
    ${tag ? `<span class="tg">${esc(tag)}</span>` : ''}</div>`
}
function sCardOld(c, { cls = '', w = '', name = true, key = true, ovr = false, tag = '' } = {}) {
  if (!c) return `<div class="sc-empty ${cls}" style="${w ? 'width:' + w : ''}">+</div>`
  // The colour is the card's frame (Legends-style), and its gem rides inside the rarity badge
  // rather than on top of it - it used to sit at the same corner and covered the first letters.
  const col = esc(c.t || 'red')
  return `<div class="sc cf c-${col} r-${rOf(c)} ${cls}" style="${w ? 'width:' + w : ''}"${key ? ` data-key="${esc(c.key)}"` : ''}>
    <u style="background-image:url('${turl(c.url)}')"></u>
    <span class="rr"><i class="cl c-${col}"></i>${RNAME[c.r] || 'CARD'}</span><span class="st">${stars(c.dia)}</span>
    ${ovr ? `<span class="ov">${c.ovr || 0}</span>` : ''}
    ${tag ? `<span class="tg">${esc(tag)}</span>` : ''}
    ${name ? `<span class="nm"><b>${esc(c.name)}</b><s>${esc(c.ver || '')}</s></span>` : ''}</div>`
}
function logo() { return `<div class="ss-logo"><b>SEVEN</b><b>STARS</b></div>` }
function topBar(title) {
  const P = X.P()
  return `${logo()}${title ? `<h1 class="ss-title">${esc(title)}</h1>` : ''}
    <div class="ss-cur"><span class="ss-pill gem glass ch"><i></i>${(P.premium || 0).toLocaleString()}</span>
    <span class="ss-pill coin glass ch"><i></i>${(P.coins || 0).toLocaleString()}</span>
    <span class="ss-snd"></span>
    <button class="ss-news glass ch" data-ss="howto">HOW TO PLAY</button>
    <button class="ss-fx ss-classic glass ch" data-ss="classic" title="Play the original multi-anime game with your old progress">CLASSIC</button>
    <button class="ss-fx glass ch" data-ss="fx" title="Turn background effects on or off">FX ${document.documentElement.classList.contains('s7-lite') ? 'OFF' : 'ON'}</button>
    <button class="ss-news glass ch" data-ss="patch">NEWS</button>
    <button class="ss-gear glass" data-ss="settings" title="Settings">${IC.gear}</button></div>`
}
function bottomNav(active) {
  const it = (k, label, ico) => `<button class="ss-nb glass ch ${active === k ? 'on' : ''}" data-ss="${k}"><span class="ico">${ico}</span>${label}</button>`
  return `<nav class="ss-nav">${it('cards', 'FIGHTERS', IC.fighters)}${it('team', 'SQUAD', IC.squad)}
    <button class="ss-home ${active === 'home' ? 'on' : ''}" data-ss="home"><i class="ss-ball"></i>HOME</button>
    ${it('battle', 'BATTLES', IC.battles)}${it('menu', 'MENU', IC.menu).replace('</button>', claimable() ? `<em class="ss-badge">${claimable()}</em></button>` : '</button>')}</nav>`
}
// Shared living backdrop for every screen: slow colour rays, rising ki embers, energy streaks,
// a drifting page word, a light sweep and a ticker of real game tips. All pointer-events: none.
const TIPS = ['RED beats YELLOW · YELLOW beats PURPLE · PURPLE beats GREEN · GREEN beats BLUE · BLUE beats RED',
  'Advantage hits for +30% · Disadvantage hits for -20%', 'Draw 4 arts cards · each extra card in a turn adds +7% chain', 'Specials go on a 2-turn cooldown after use', 'Strike › Strike › Blast = RUSH COMBO · Strike › Blast › Special = FULL ASSAULT',
  'Ki: start on 4, +3 a turn, cap 10', 'Ultimates cost 5 and need a full gauge - once per turn',
  'Tagged-out fighters sit out for two turns', 'Each saga ends on a boss wall - bring the right colour',
  'Long-press any card to open its full profile']
// Faint painted scene behind a page: saga-tinted sky, drifting fog, a big faded fighter
// illustration (the saga's boss) and layered horizon hills. Sits under everything else.
function scene(sagaId = 'saiyan', arts = []) {
  const art = arts.filter(Boolean).slice(0, 2)
  return `<div class="ss-scene sn-${sagaId}" aria-hidden="true"><div class="sn-sky"></div>
    ${art.map((c, i) => `<div class="sn-art a${i}" style="background-image:url('${hurl(c.url)}')"></div>`).join('')}
    <div class="sn-fog f1"></div><div class="sn-fog f2"></div>
    <div class="sn-hills far"></div><div class="sn-hills near"></div><div class="sn-hz"></div></div>`
}
const bossArt = saga => { const b = saga.stages.find(st => st.boss) || saga.stages[saga.stages.length - 1]; return b.team.map(id => X.BYKEY[keyOf(id)]).filter(Boolean) }
const R = (a, b) => (a + Math.random() * (b - a)).toFixed(2)
const layers = (word = '', ac = '#2fb8ff') => `<div class="ss-grid"></div><div class="ss-mote"></div>
  <div class="ss-amb" style="--ac:${ac}" aria-hidden="true"><div class="am-rays"></div>
    ${word ? `<div class="am-word"><span>${(word + ' · ').repeat(8)}</span><span>${(word + ' · ').repeat(8)}</span></div>` : ''}
    <div class="am-strk">${Array.from({ length: 4 }, () => `<i style="--y:${R(8, 92)}%;--d:${R(3, 7)}s;--t:-${R(0, 7)}s;--w:${R(8, 22)}vw"></i>`).join('')}</div>
    <div class="am-emb">${Array.from({ length: 14 }, () => `<i style="--x:${R(0, 100)}%;--d:${R(5, 11)}s;--t:-${R(0, 11)}s;--s:${R(.4, 1.3)};--dx:${R(-4, 4)}vh"></i>`).join('')}</div>
    <div class="am-sweep"></div></div>
  <div class="ss-tick" aria-hidden="true"><div>${[...TIPS, ...TIPS].map(t => `<span><b>◆</b>${t}</span>`).join('')}</div></div>`
function wire(el) {
  // Seven Stars pages are full-screen and cover the main header, so move its sound / music /
  // radio buttons into this page's top bar. Moving (not cloning) keeps their state and handlers.
  // the old-game shell (sidebar + top bar) frames every page now and keeps its own sound buttons
  // pages are fixed layouts: a focused / scrolled-into-view child could scroll the page itself and slide rows under the tray
  if (!el.dataset.nos) { el.dataset.nos = 1; el.addEventListener('scroll', () => { if (el.scrollTop && innerWidth > 600 && el.scrollHeight <= el.clientHeight + 40) el.scrollTop = 0 }) } el.scrollTop = 0
  el.querySelectorAll('[data-ss]').forEach(b => b.onclick = () => { const k = b.dataset.ss; if (k === 'classic') { location.href = new URL('../?old&r=' + Date.now().toString(36), location.href).href; return } if (k === 'menu') return openMenu(); if (k === 'fx') { const lite = document.documentElement.classList.contains('s7-lite'); try { localStorage.setItem('s7-fx', lite ? 'on' : 'off') } catch { } applyFx(); return X.rerender() } if (k === 'patch') return X.openPatchNotes && X.openPatchNotes(); if (k === 'howto') return X.tutorial && X.tutorial(); if (k === 'settings') return openSettings(); X.go(k) })
  // missions that became claimable since the last screen (usually right after a fight)
  const n = claimable(); if (LASTCL != null && n > LASTCL) X.toast((n - LASTCL) + ' mission' + (n - LASTCL > 1 ? 's' : '') + ' ready to claim', 'ok'); LASTCL = n
  s7Dots(); unlockCheck()
  if (!LOGIN_SHOWN) { try { if (X.P() && loginReady()) { LOGIN_SHOWN = true; setTimeout(() => openLogin(), 900) } } catch { } }
}
let LASTCL = null
// New fighters won from a battle mode (Story, Dead Zone, Chronicle) get a full-screen unlock cinematic.
// Summons and shop buys have their own reveal, so they are only marked as seen.
let UNQ = [], UNON = false
function unlockCheck() {
  let P; try { P = X.P() } catch { return } if (!P || !P.club) return
  const keys = Object.keys(P.club.cards || {}); let seen = null
  try { seen = JSON.parse(localStorage.getItem('s7-seen') || 'null') } catch { }
  const set = new Set(seen || []), fresh = keys.filter(k => !set.has(k))
  if (!fresh.length) return
  try { localStorage.setItem('s7-seen', JSON.stringify(keys)) } catch { }
  if (!seen) return
  for (const k of fresh) { const c = X.BYKEY[k]; if (c && ['story', 'deadzone', 'chronicle'].includes(c.src)) UNQ.push(c) }
  if (!UNON) unlockNext()
}
function unlockNext() {
  if (!UNQ.length) { UNON = false; return } UNON = true
  if (document.querySelector('#arena, .arc-scene, .unl')) { setTimeout(unlockNext, 800); return } // never stack on a battle, cutscene or another reveal
  const c = UNQ.shift()
  const r = c.r || 'R', col = { R: '#4fc3ff', L: '#ffcf4a', M: '#ff5ad1', X: '#ff2a4a' }[r] || '#fff'
  const from = { story: 'STORY', deadzone: 'DEAD ZONE', chronicle: 'CHRONICLE BREAK' }[c.src] || ''
  const d = document.createElement('div'); d.className = 'unl unl-' + r; d.style.setProperty('--uc', col)
  d.innerHTML = `${r === 'X' ? '<i class="supi-ink a"></i><i class="supi-ink b"></i><i class="supi-ink c"></i>' : ''}<i class="unl-rays"></i><i class="unl-flash"></i>
    <div class="unl-top">${from} REWARD</div>
    <div class="unl-card">${sCard(X.eff ? X.eff(c) : c, {})}</div>
    <div class="unl-txt"><small>NEW FIGHTER UNLOCKED</small><b>${c.name || ''}</b><em>${S7_RARITY[r] || ''}</em></div>
    <div class="unl-tap">TAP TO CONTINUE</div>`
  document.body.appendChild(d)
  let ok = false; setTimeout(() => ok = true, 1400)
  d.onclick = () => { if (!ok) return; d.classList.add('out'); setTimeout(() => { d.remove(); unlockNext() }, 350) }
}
window.__s7byId = id => byId(id)
window.__s7unlock = k => { const c = typeof k === 'object' ? k : X.BYKEY[k] || byId(k); if (c) { UNQ.push(c); if (!UNON) unlockNext() } }
// sidebar dots only for things you can act on in Seven Stars
// LOGIN CALENDAR: 28 days. Pops up once per session when today's reward is ready (and nothing else is on screen).
const LOGIN_REW = d => d === 28 ? ['🌟', 'LEGENDARY'] : d % 7 === 0 ? ['⭐', 'SUPER'] : ['🪙', (10000 + d * 2500) / 1000 + 'K']
let LOGIN_SHOWN = false
function loginReady() { const L = X.P().s7login || { n: 0, last: '' }; return L.last !== new Date().toISOString().slice(0, 10) }
function openLogin(force) {
  if (document.querySelector('.lg') || (!force && (document.querySelector('#arena, .arc-scene, .unl, .s7-pull2')))) return
  const L = X.P().s7login || { n: 0, last: '' }, ready = loginReady(), next = (L.n % 28) + 1, got = ready ? L.n % 28 : (L.got || L.n)
  const o = document.createElement('div'); o.className = 'lg'
  o.innerHTML = `<div class="mn-bd"></div><div class="lg-box glass ch2"><div class="ss-kick">DAILY LOGIN</div><h2>${ready ? 'Day ' + next + ' is ready!' : 'See you tomorrow'}</h2>
    <div class="lg-grid">${Array.from({ length: 28 }, (_, i) => { const d = i + 1, [ic, t] = LOGIN_REW(d); return `<div class="lg-d ${d <= got ? 'got' : ''} ${ready && d === next ? 'now' : ''} ${d % 7 === 0 ? 'lg-big' : ''}"><small>DAY ${d}</small><span class="lg-ic">${ic}</span><b>${t}</b>${d <= got ? '<em>✔</em>' : ''}</div>` }).join('')}</div>
    <div class="lg-act">${ready ? '<button class="ss-btn y ch lg-claim"><b>CLAIM DAY ' + next + '</b></button>' : ''}<button class="ss-btn c ch lg-x"><b>${ready ? 'LATER' : 'CLOSE'}</b></button></div></div>`
  document.body.append(o)
  const close = () => o.remove()
  o.querySelector('.lg-x').onclick = close; o.querySelector('.mn-bd').onclick = close
  const cb = o.querySelector('.lg-claim'); if (cb) cb.onclick = async () => { cb.disabled = true; const r = await X.act('s7login'); X.toast && X.toast(r.error || r.msg); close(); X.rerender(); if (!r.error) setTimeout(() => openLogin(true), 250) }
}
window.__s7login = () => openLogin(true)
// PC top bar (sound/music/radio chips) gets a Settings gear too; phones use the in-page gear
setInterval(() => { const c = document.querySelector('.chips2'); if (!c || c.querySelector('.s7setbtn')) return; const b = document.createElement('button'); b.className = 'cur sndbtn s7setbtn'; b.title = 'Settings'; b.setAttribute('aria-label', 'Settings'); b.textContent = '⚙'; b.onclick = () => openSettings(); c.append(b) }, 800)
function s7Dots() {
  const dot = (p, on) => document.querySelectorAll(`#nav [data-go="${p}"]`).forEach(b => b.classList.toggle('has-dot', !!on))
  try { dot('team', (X.P().team || []).slice(0, 3).filter(Boolean).length < 3); dot('shop', false); dot('home', false); dot('summon', freeReady()); dot('missions', claimable() > 0); { const m = modeBadges(); dot('battle', m.story + m.deadzone + m.arcs + m.chronicle > 0) } } catch { }
}
window.__s7dots = () => s7Dots()
// ---------------- SETTINGS ----------------
const PREF = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v } catch { return d } }
const setPref = (k, v) => { try { localStorage.setItem(k, v) } catch { } }
function applyPrefs() {
  const h = document.documentElement
  h.classList.toggle('s7-noshake', PREF('s7-shake', 'on') === 'off')
  h.classList.toggle('s7-calm', PREF('s7-motion', 'full') === 'reduced')
  X.setVolume && X.setVolume(+PREF('s7-vol', 100) / 100, +PREF('s7-mvol', 100) / 100)
}
function openSettings() {
  if (document.querySelector('.s7-set')) return
  const o = document.createElement('div'); o.className = 's7-set'
  const tog = (k, d, on, off, label, sub) => `<div class="st-row"><div><b>${label}</b><small>${sub}</small></div><button class="ss-btn ${PREF(k, d) === on ? 'y' : 'c'} ch" data-tog="${k}" data-on="${on}" data-off="${off}" data-d="${d}"><b>${PREF(k, d) === on ? 'ON' : 'OFF'}</b></button></div>`
  const sl = (k, label) => `<div class="st-row"><div><b>${label}</b><small><span data-v="${k}">${PREF(k, 100)}</span>%</small></div><input type="range" min="0" max="100" step="5" value="${PREF(k, 100)}" data-sl="${k}"></div>`
  o.innerHTML = `<div class="mn-bd"></div><div class="st-box glass ch2"><div class="ss-kick">SETTINGS</div>
    ${sl('s7-vol', 'MASTER VOLUME')}${sl('s7-mvol', 'MUSIC VOLUME')}
    ${tog('s7-shake', 'on', 'on', 'off', 'SCREEN SHAKE', 'Camera shake on big hits')}
    ${tog('s7-motion', 'full', 'full', 'reduced', 'FULL MOTION', 'Off = calmer menus, fewer moving effects')}
    ${tog('s7-ultanim', 'on', 'on', 'off', 'ULTIMATE ANIMATIONS', 'Off = no Ultimate cutscenes at all, the hit lands straight away')}
    ${tog('s7-cutshort', 'off', 'on', 'off', 'QUICK CUTSCENES', 'Signature moves you have already seen jump straight to the hit')}
    ${tog('s7-fx', 'on', 'on', 'off', 'BACKGROUND FX', 'Rays, embers and light sweeps behind menus')}
    ${tog('s7-quicksum', 'off', 'on', 'off', 'QUICK SUMMONS', 'Skip the Dragon Ball pillar and flip every card at once')}
    ${tog('s7-quickintro', 'off', 'on', 'off', 'QUICK SUPREME INTROS', 'Supreme intros you have already watched are skipped')}
    ${tog('s7-quotes', 'on', 'on', 'off', 'BATTLE QUOTES', 'Fighters say a line when they step into battle')}
    <button class="ss-btn c ch st-login" onclick="window.__s7login()"><b>📅 DAILY LOGIN CALENDAR</b></button>
    <button class="ss-btn y ch st-close"><b>DONE</b></button></div>`
  document.body.append(o)
  const close = () => { o.remove(); X.rerender() }
  o.querySelector('.mn-bd').onclick = close; o.querySelector('.st-close').onclick = close
  o.querySelectorAll('[data-tog]').forEach(b => b.onclick = () => { const k = b.dataset.tog, now = PREF(k, b.dataset.d) === b.dataset.on, v = now ? b.dataset.off : b.dataset.on; setPref(k, v)
    b.classList.toggle('y', v === b.dataset.on); b.classList.toggle('c', v !== b.dataset.on); b.querySelector('b').textContent = v === b.dataset.on ? 'ON' : 'OFF'; if (k === 's7-fx') applyFx(); applyPrefs() })
  o.querySelectorAll('[data-sl]').forEach(r => r.oninput = () => { setPref(r.dataset.sl, r.value); o.querySelector(`[data-v="${r.dataset.sl}"]`).textContent = r.value; applyPrefs() })
}
// ---------------- COUNTER SQUAD ----------------
// Best three owned fighters against a list of enemies: OVR, plus colour advantage over each
// enemy, plus the stage's WEAK TO categories; minus fighters the enemies beat. Bench = next three.
function counterSquad(enemies, weak = []) {
  const foes = enemies.filter(Boolean), score = c => { let s = c.ovr || 0
    for (const f of foes) { if (beatsOf(c.t) === f.t) s += 14; if (beatsOf(f.t) === c.t) s -= 10 }
    if ((c.cat || []).some(t => weak.includes(t))) s += 18
    return s }
  const ranked = X.owned().map(c => X.eff(c)).sort((a, b) => score(b) - score(a))
  return ranked.slice(0, 6).map(c => c.key)
}
async function useCounter(enemies, weak) {
  const t = counterSquad(enemies, weak); while (t.length < 6) t.push(null)
  const r = await X.act('team', { team: t }); if (r.error) return X.toast(r.error, 'err')
  X.toast('Counter squad set: ' + t.slice(0, 3).filter(Boolean).map(k => X.BYKEY[k].name).join(', '), 'ok'); X.rerender()
}
// last squad used per mode, so Dead Zone does not inherit your Story team
const LSQ = m => { try { return JSON.parse(localStorage.getItem('s7-lastsq-' + m) || 'null') } catch { return null } }
function rememberSquad(m) { try { localStorage.setItem('s7-lastsq-' + m, JSON.stringify(X.P().team)) } catch { } }
function lastSquadBtn(m) { const t = LSQ(m); return t && t.some(Boolean) && JSON.stringify(t) !== JSON.stringify(X.P().team) ? `<button class="ss-btn c ch qol-last" data-last="${m}"><b>LAST ${m.toUpperCase()} SQUAD</b></button>` : '' }
function wireLast(el) { el.querySelectorAll('[data-last]').forEach(b => b.onclick = async () => { const t = LSQ(b.dataset.last).filter(k => !k || X.P().club.cards[k]); while (t.length < 6) t.push(null)
  const r = await X.act('team', { team: t }); if (!r.error) { X.toast('Squad restored', 'ok'); X.rerender() } }) }
const squadCards = () => X.P().team.map(k => k && X.BYKEY[k]).map(c => c ? X.eff(c) : null)

// ---------------- HUB (old-game home layout, Dragon Ball theme) ----------------
// The old game's frame: sidebar nav + top bar + a grid of big art tiles. Seven Stars adds the
// Summon / Missions entries the old nav doesn't have, and a Dragon Ball brand at the top.
function shellNav() {
  const nav = document.getElementById('nav'); if (!nav || nav.dataset.s7) return
  nav.dataset.s7 = 1
  const ico = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'
  const add = (k, label, svg, after) => { const b = document.createElement('button'); b.dataset.go = k; b.setAttribute('aria-label', label); b.innerHTML = ico(svg) + '<span>' + label.toUpperCase() + '</span>'; b.onclick = () => X.go(k); (after ? after.after(b) : nav.append(b)); return b }
  add('summon', 'Summon', '<circle cx="12" cy="12" r="8"/><path d="m12 8 1.2 2.6 2.8.3-2.1 1.9.6 2.8L12 14.2l-2.5 1.4.6-2.8L8 10.9l2.8-.3z"/>', nav.querySelector('[data-go=battle]'))
  add('missions', 'Missions', '<path d="M9 5h10M9 12h10M9 19h10"/><path d="m4 5 1 1 2-2M4 12l1 1 2-2M4 19l1 1 2-2"/>')
  add('armory', 'Armory', '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>')
  add('account', 'Account', '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>').onclick = accountSheet
  { const cb = add('classic', 'Classic', '<rect x="4" y="3" width="12" height="17" rx="2"/><path d="M8 7h4M8 11h4"/><path d="M18 7v12a2 2 0 0 1-2 2H8"/>'); cb.title = 'Play the original multi-anime game with your old progress'; cb.classList.add('s7-classic-nav'); cb.onclick = () => { location.href = new URL('../?old&r=' + Date.now().toString(36), location.href).href } }
  const lg = document.createElement('div'); lg.className = 's7-brand'; lg.innerHTML = '<i class="s7-db"><b>★</b><b>★</b><b>★</b><b>★</b></i><span>SEVEN<br>STARS</span>'; lg.onclick = () => X.go('home'); nav.prepend(lg)
}
// account: who you are signed in as, sign out, and (for Aspext only) the Player Grants page
async function accountSheet() {
  const me = X.ACC?.me?.() || {}, name = me.profile?.name || 'Player'
  const o = document.createElement('div'); o.className = 's7-acc'
  o.innerHTML = '<div class="s7-acc-c"><small>SIGNED IN AS</small><b>' + esc(name) + '</b><p>Your Seven Stars save is stored on this account and follows you to any device.</p><div class="s7-acc-b"></div><button class="ss-btn s7-acc-x">CLOSE</button></div>'
  const box = o.querySelector('.s7-acc-b'), btn = (t, f, c) => { const b = document.createElement('button'); b.className = 'ss-btn ' + (c || ''); b.innerHTML = '<b>' + t + '</b>'; b.onclick = f; box.append(b); return b }
  btn('SAVE BACKUPS', () => { o.remove(); X.go('players') })
  btn('SIGN OUT', () => { if (confirm('Sign out of this device?')) X.ACC.signOut() })
  o.onclick = e => { if (e.target === o || e.target.classList.contains('s7-acc-x')) o.remove() }
  document.body.append(o)
  try { if (me.profile?.nameLower === 'aspext' && await X.ACC.canSendPlayerGrants()) btn('PLAYER GRANTS', () => { o.remove(); X.go('player-grants') }, 'c') } catch { }
}
// NEWS & EVENTS: what's live right now, built from the data (no hand-edited ticker to go stale)
const FEST = [{ t: Date.parse('2026-12-11T18:00:00Z'), name: 'SEVEN STARS FESTIVAL · PART 1', sub: 'Super Vegito · Buu Saga', art: 'nx_vegito_super' }, { t: Date.parse('2026-12-18T18:00:00Z'), name: 'FESTIVAL · PART 2', sub: 'SSJ4 Goku (Daima)' }, { t: Date.parse('2026-12-24T18:00:00Z'), name: 'FESTIVAL · PART 3', sub: 'Gogeta Blue & Beast Gohan' }]
const cdown = ms => { const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60; return d > 0 ? d + 'd ' + h + 'h' : h + 'h ' + m + 'm' }
function newsItems() {
  syncBanners(); const N = [], now = Date.now()
  if (BANNERS.some(b => b.id === 'an1' && !b.off)) N.push({ tag: 'TRAILER', col: '#7fb0ff', title: 'ANNIVERSARY · PART 1', sub: 'Ultra Instinct Goku · Blue Evolved Vegeta · Belmod', art: { url: 'atg/S7_goku_mui_anni_alt.webp' }, trailer: 'a1' })
  if (BANNERS.some(b => b.id === 'p3a')) N.push({ tag: 'TRAILER', col: '#2fb8ff', title: 'FESTIVAL PART 3 · LEGENDS & HEROES', sub: 'Gogeta Blue & Beast Gohan · dual banners', art: { url: 'atg/S7_gogeta_blue.webp' }, trailer: 3 })
  if (BANNERS.some(b => b.id === 'p2t')) N.push({ tag: 'TRAILER', col: '#ff3b3b', title: 'FESTIVAL PART 2 · THE DEMON KING', sub: 'Watch the cinematic trailer', art: { url: 'atg/S7_goku_ssj4_daima.webp' }, trailer: 1 })
  const f = FEST.find(x => x.t > now); if (f && BANNERS_ALL.some(b => !b.off && /^FESTIVAL/.test(b.tag || ""))) N.push({ tag: 'COMING SOON', col: '#ffcf3a', title: f.name, sub: f.sub + ' · starts in ' + cdown(f.t - now), art: byId(f.art || 'nx_gogeta_ssj4'), go: 'summon' })
  for (const a of S7_ARCS_GET().filter(a => a.event)) N.push({ tag: 'LIVE EVENT', col: a.col, title: a.name, sub: 'Story Event · ends in ' + evLeft(a), art: byId(a.cover), go: 'arcs', arc: a.id })
  BANNERS.filter(b => !b.all).slice(0, 3).forEach((b, i) => N.push({ tag: i ? 'BANNER' : 'NEW BANNER', col: b.col, title: b.name, sub: b.tag || b.sub, art: byId((b.feat || [])[0]), go: 'summon', ban: i }))
  try { if (loginReady()) N.push({ tag: 'DAILY', col: '#5dff9c', title: 'LOGIN REWARD READY', sub: 'Claim today’s reward', art: null, login: 1 }) } catch { }
  const dz = (ST7().deadzones || []).filter(z => !z.ultra).slice(-1)[0]; if (dz) N.push({ tag: 'DEAD ZONE', col: '#ff4a5a', title: dz.name || 'DEAD ZONE', sub: 'The hardest fights in the game', art: null, go: 'deadzone' })
  return N
}
function hub(el) {
  const team = squadCards(), lead = team[0], nx = nextFight()
  const NEWS = newsItems(), tick = [...NEWS.map(n => n.tag + ': ' + n.title + ' · ' + n.sub), nx ? 'NEXT FIGHT: ' + nx.st.name.toUpperCase() : 'ALL SAGAS CLEARED', pool().length + ' FIGHTERS', ...TIPS.slice(0, 3)]
  const S = NEWS.map(n => ({ ...n }))
  if (nx) S.splice(1, 0, { tag: nx.st.boss ? 'BOSS NEXT' : 'NEXT FIGHT', col: '#ff7a1a', title: nx.st.name, sub: nx.saga.name + ' · Stage ' + nx.st.n, art: nx.foes[0], go: 'battle' })
  S.forEach(n => { if (!n.art) n.art = lead })
  el.classList.add('s7-hub', 'hb2')
  el.innerHTML = `<div class="h7-art">${S.map((n, i) => `<div data-i="${i}" style="background-image:url('${n.art.url}')"></div>`).join('')}</div><div class="h7-shade"></div><i class="h7-sweep"></i>
    <div class="hb-tick"><b>LIVE</b><div><p>${[...tick, ...tick].map(t => '<span>' + esc(t) + '</span>').join('')}</p></div></div>
    <div class="h7-spot"><div class="k"></div><div class="t"></div><div class="d"></div><button class="go"><b>GO</b><em>▶</em></button><div class="h7-dots">${S.map((_, i) => `<i data-i="${i}"><em></em></i>`).join('')}</div></div>
    <div class="h7-news"><b class="hb-nl">NEWS &amp; EVENTS</b><div class="hb-nrow">${S.map((n, i) => `<button class="hb-n" data-i="${i}" style="--c:${n.col || '#5ad1ff'};--a:url('${turl(n.art.url)}')"><small>${esc(n.tag)}</small><b>${esc(n.title)}</b><em>${esc(n.sub)}</em></button>`).join('')}</div></div>`
  const arts = [...el.querySelectorAll('.h7-art > div')], thumbs = [...el.querySelectorAll('.hb-n')], dots = [...el.querySelectorAll('.h7-dots i')], sp = el.querySelector('.h7-spot'), sw = el.querySelector('.h7-sweep')
  let cur = -1, timer
  const show = i => {
    cur = (i + S.length) % S.length; const n = S[cur]
    el.style.setProperty('--ac', n.col || '#ffcf3a')
    arts.forEach((a, j) => a.classList.toggle('on', j === cur)); thumbs.forEach((t, j) => t.classList.toggle('on', j === cur)); dots.forEach((d, j) => d.classList.toggle('on', j === cur))
    sp.querySelector('.k').textContent = n.tag; sp.querySelector('.t').textContent = n.title; sp.querySelector('.d').textContent = n.sub
    sp.classList.remove('in'); void sp.offsetWidth; sp.classList.add('in'); sw.classList.remove('go'); void sw.offsetWidth; sw.classList.add('go')
    clearTimeout(timer); timer = setTimeout(() => el.isConnected && show(cur + 1), 7000)
  }
  const open = i => { const n = S[i]; clearTimeout(timer); if (n.trailer) return (n.trailer === 'a1' ? playAnni : n.trailer === 3 ? playTrailer3 : playTrailer)(g => X.go(g)); if (n.login) return openLogin(true); if (n.arc) ARC = n.arc; if (n.ban != null) SBAN = n.ban; X.go(n.go) }
  thumbs.forEach((t, i) => { t.onmouseenter = () => show(i); t.onclick = () => open(i) })
  dots.forEach((d, i) => d.onclick = () => show(i))
  sp.querySelector('.go').onclick = () => open(cur)
  if (!window.__h7par) { window.__h7par = 1; addEventListener('mousemove', e => { const h = document.querySelector('.hb2'); if (h) { h.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3)); h.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3)) } }, { passive: true }) }
  show(0)
}

// ---------------- HOME ----------------
function home(el) {
  const team = squadCards(), lead = team[0], P = X.P()
  el.classList.add('ss-page', 'ss-home-page')
  const nx = nextFight(), hs = nx ? nx.saga : S7_SAGAS[S7_SAGAS.length - 1], sp = storyProgress()
  const total = hs.stages.length, done = hs.stages.filter(st => sp[stageId(hs, st)]).length
  el.innerHTML = `${scene(hs.id, bossArt(hs))}${layers('SEVEN STARS', '#ffc83a')}${topBar('')}
    <div class="ss-pool" style="left:7vw;top:15vh;width:52vh;height:52vh"></div>
    <div class="am-ring" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="ss-heroCard">${sCard(lead, { cls: 'lead' })}</div>
    <div class="ss-heroChips">${lead?.lead ? `<span class="chip ki">LEADER</span><span class="chip up">${esc(lead.lead.cats[0].toUpperCase())} +${lead.lead.pct}%</span>` : ''}</div>
    <div class="ss-saga"><div class="ss-kick">CONTINUE YOUR SAGA</div><h2>${esc(hs.name)}</h2>
      <span class="ss-tag glass">CHAPTER ${S7_SAGAS.indexOf(hs) + 1} • STAGE ${nx ? nx.st.n : total}</span>
      <div class="ss-seg" style="margin-top:1.2vh">${Array.from({ length: total }, (_, i) => `<s class="${i < done ? 'f' : ''}"></s>`).join('')}</div></div>
    <div class="ss-qrow"><button class="ss-q glass ch sum" data-ss="summon"><b>SUMMON</b><small>${freeReady() ? 'FREE READY' : 'NEW FIGHTERS'}</small>${freeReady() ? '<em class="ss-badge">1</em>' : ''}</button><button class="ss-q glass ch" data-ss="missions"><b>MISSIONS</b><small>${claimable() ? claimable() + ' TO CLAIM' : 'DAILY · WEEKLY'}</small>${claimable() ? `<em class="ss-badge">${claimable()}</em>` : ''}</button><button class="ss-q glass ch" data-ss="shop"><b>SHOP</b><small>DAILY FIGHTERS</small></button></div>
    <button class="ss-btn y ch ss-story" data-act="story"><b>STORY</b><small>CONTINUE</small><i>›</i></button>
    <button class="ss-btn c ch ss-battle" data-ss="battle"><b>BATTLE</b><small>CHOOSE A FIGHT</small><i>›</i></button>
    <div class="ss-mysquad glass ch" data-ss="team"><b>MY<br>SQUAD</b>
      ${team.slice(0, 3).map((c, i) => sCard(c, { cls: i === 0 ? 'lead' : '', name: false, w: '6vh' })).join('')}
      <em>${IC.edit} EDIT</em></div>
    <button class="ss-event glass ch am-next" data-act="story">${nx ? nx.foes.map(c => sCard(c, { name: false, key: false, w: '4.6vh' })).join('') : ''}
      <div><small class="am-live">NEXT FIGHT</small><br><b>${nx ? esc(nx.st.name.toUpperCase()) : 'ALL SAGAS CLEARED'}</b><br><small>${nx ? esc(nx.saga.name) + ' · STAGE ' + nx.st.n + (nx.st.boss ? ' · BOSS' : '') : 'REPLAY ANY STAGE'}</small></div></button>
    <div class="ss-vig"></div>${bottomNav('home')}`
  el.querySelectorAll('[data-act=story]').forEach(b => b.onclick = () => X.go('story'))
  wire(el)
}

// ---------------- SQUAD FORMATION ----------------
let SEL = 0, SRAR = 'ALL', SQQ = '', SQCOL = 'ALL', SQTYPE = 'ALL', SQAURA = 'ALL', SQSORT = 'ovr'
// Saved squads. The engine's team presets (teamPreset / teamPresetLoad) are the main game's, but
// Seven Stars has its own save, so they don't collide. P.team is always the squad in play;
// switching tabs saves it into the tab you're leaving and loads the one you picked.
let STAB = (() => { try { const n = +localStorage.getItem('s7-squadTab'); return n >= 0 && n < 6 ? n : 0 } catch { return 0 } })()
const presetTeam = p => (Array.isArray(p) ? p : p && p.team) || []
const SLOTN = ['BATTLE 1 · LEADER', 'BATTLE 2', 'BATTLE 3', 'OPTION 1', 'OPTION 2', 'OPTION 3']
// Tapping a squad slot opens a big picker over everything, like Legends: every fighter you own,
// filterable by rarity, sorted best first. Picking one fills the slot (or swaps it with wherever it already sits).
let PRAR = 'ALL', PSORT = 'ovr'
function swapPicker(slot) {
  const P = X.P(), cur = P.team[slot] ? X.eff(X.BYKEY[P.team[slot]]) : null
  document.querySelector('.ss-pick')?.remove()
  const o = document.createElement('div'); o.className = 'ss-pick'
  const draw = () => {
    const all = X.owned().map(c => X.eff(c))
    const auras = [...new Set(all.flatMap(c => c.cat || []))].filter(t => t !== 'Dragon Ball').sort()
    if (SQAURA !== 'ALL' && !auras.includes(SQAURA)) SQAURA = 'ALL'
    const txt = c => (c.name + ' ' + (c.ver || '') + ' ' + (c.cat || []).join(' ')).toLowerCase()
    const list = all.filter(c => (PRAR === 'ALL' || rOf(c) === PRAR) && (SQCOL === 'ALL' || c.t === SQCOL) && (SQTYPE === 'ALL' || (c.cls || '').toUpperCase() === SQTYPE) && (SQAURA === 'ALL' || (c.cat || []).includes(SQAURA))).slice().sort((x, y) => PSORT === 'name' ? x.name.localeCompare(y.name) : PSORT === 'col' ? String(x.t).localeCompare(String(y.t)) || (y.ovr || 0) - (x.ovr || 0) : (y.ovr || 0) - (x.ovr || 0))
    o.innerHTML = `<div class="spk-box glass ch2"><header><div><div class="ss-kick">CHOOSE A FIGHTER</div><h2>${esc(SLOTN[slot])}</h2></div>
      <div class="spk-cur">${cur ? `<small>CURRENT</small><b>${esc(cur.name)}</b><em>${esc(cur.ver || '')}</em>` : '<small>EMPTY SLOT</small>'}</div>
      <div class="ssf-seg">${['ALL', 'X', 'M', 'L', 'R'].map(r => `<button class="${r === PRAR ? 'on' : ''}" data-prar="${r}">${r === 'ALL' ? 'ALL' : S7_RARITY[r]}</button>`).join('')}</div>
      <div class="ssf-seg">${[['ovr', 'OVR'], ['col', 'COLOUR'], ['name', 'NAME']].map(([k, n]) => `<button class="${k === PSORT ? 'on' : ''}" data-psort="${k}">${n}</button>`).join('')}</div>
      ${cur && slot > 0 ? '<button class="ss-btn c ch spk-rm"><b>REMOVE</b></button>' : ''}<button class="spk-x" aria-label="Close">✕</button></header>
      <div class="sq-filt spk-filt">
        <input class="sq-q" type="search" placeholder="Search name or Team Aura…" value="${esc(SQQ)}">
        <div class="ssf-seg ssf-colf">${['ALL', ...S7_WHEEL].map(k => `<button class="${k === SQCOL ? 'on' : ''} ${k !== 'ALL' ? 'c-' + k : ''}" data-sqcol="${k}">${k === 'ALL' ? 'ALL' : '<i></i>'}</button>`).join('')}</div>
        <div class="ssf-seg">${['ALL', 'ATTACK', 'DEFENSE', 'SUPPORT', 'ALL AROUND'].map(k => `<button class="${k === SQTYPE ? 'on' : ''}" data-sqtype="${k}">${k === 'ALL' ? 'ANY TYPE' : k}</button>`).join('')}</div>
        <select class="sq-aura" title="Team Aura"><option value="ALL">ANY TEAM AURA</option>${auras.map(t => `<option value="${esc(t)}" ${t === SQAURA ? 'selected' : ''}>${esc(t.toUpperCase())}</option>`).join('')}</select>
        ${PRAR !== 'ALL' || SQCOL !== 'ALL' || SQTYPE !== 'ALL' || SQAURA !== 'ALL' || SQQ ? '<button class="sq-clear">CLEAR FILTERS</button>' : ''}
        <small class="spk-n">${list.length} FIGHTER${list.length === 1 ? '' : 'S'}</small>
      </div>
      <div class="spk-grid">${list.map(c => { const at = P.team.indexOf(c.key); return `<span class="sq-w" data-q="${esc(txt(c))}"${SQQ && !txt(c).includes(SQQ.toLowerCase()) ? ' hidden' : ''}>` + sCard(c, { ovr: true, cls: at === slot ? 'sel ' : '', tag: at === slot ? 'CURRENT' : at >= 0 ? (at < 3 ? 'BATTLE ' + (at + 1) : 'OPTION ' + (at - 2)) : '' }) + '</span>' }).join('') || '<p class="ss-fnone">No fighters match those filters.</p>'}</div></div>`
    o.querySelectorAll('[data-prar]').forEach(b => b.onclick = () => { PRAR = b.dataset.prar; draw() })
    o.querySelectorAll('[data-psort]').forEach(b => b.onclick = () => { PSORT = b.dataset.psort; draw() })
    o.querySelectorAll('[data-sqcol]').forEach(b => b.onclick = () => { SQCOL = b.dataset.sqcol; draw() })
    o.querySelectorAll('[data-sqtype]').forEach(b => b.onclick = () => { SQTYPE = b.dataset.sqtype; draw() })
    const sa = o.querySelector('.sq-aura'); sa.onchange = () => { SQAURA = sa.value; draw() }
    const sc = o.querySelector('.sq-clear'); if (sc) sc.onclick = () => { PRAR = SQCOL = SQTYPE = SQAURA = 'ALL'; SQQ = ''; draw() }
    const sq = o.querySelector('.sq-q'); sq.oninput = () => { SQQ = sq.value; const q = SQQ.toLowerCase(); o.querySelectorAll('.sq-w').forEach(w => { w.hidden = !!q && !w.dataset.q.includes(q) }) }
    o.querySelector('.spk-x').onclick = () => o.remove()
    const rm = o.querySelector('.spk-rm'); if (rm) rm.onclick = async () => { const t = P.team.slice(); t[slot] = null; const r = await X.act('team', { team: t }); o.remove(); if (!r.error) X.rerender() }
    o.querySelectorAll('.spk-grid .sc[data-key]').forEach(b => b.onclick = async () => {
      const k = b.dataset.key, t = P.team.slice(), from = t.indexOf(k)
      if (from === slot) return o.remove()
      if (from >= 0) [t[from], t[slot]] = [t[slot], t[from]]; else t[slot] = k
      o.classList.add('out'); const r = await X.act('team', { team: t }); setTimeout(() => o.remove(), 180); if (!r.error) X.rerender()
    })
  }
  o.onclick = e => { if (e.target === o) o.remove() }
  draw(); document.body.append(o)
}
// TEAM SYNERGY: one readable verdict on the squad - who the leader boosts, what each Z Ability (team aura)
// reaches, the squad bond, and plain hints for what's missing. Sits at the top of the squad panel.
// KIT READER: turns a kit paragraph into a name + quick stat chips + one short icon line per effect
const KIT_IC = [[/^ASCENSION/, '⬆', 'zk'], [/survive|KO once|revive/i, '♥', 'sv'], [/below \d+% HP|low HP/i, '⚠', 'lo'], [/allies|bench|team|on entry|while (she|he|they) (is|are) alive/i, '👥', 'tm'], [/heal|regen/i, '✚', 'hl'], [/dodge|evade/i, '💨', 'dg'], [/twice|first hit|follow|extra hit/i, '✦', 'mh'], [/\bKi\b/i, '⚡', 'ki'], [/damage taken|less damage|take \d+% less|reduc/i, '🛡', 'df'], [/damage|DMG|ATK/i, '⚔', 'at']]
function kitHTML(kit) {
  if (!kit) return ''
  if (/ · (ALWAYS|ON ENTRY|EACH HIT|ONCE PER FIGHT|SUPREME): /.test(kit)) { // reworked kits: fixed labelled slots
    const [nm, ...segs] = kit.split(' · '), SL = { 'ALWAYS': ['∞', 'al'], 'ON ENTRY': ['⇥', 'en'], 'EACH HIT': ['✦', 'eh'], 'ONCE PER FIGHT': ['①', 'op'], 'SUPREME': ['★', 'sp'] }
    return `<div class="kitr kit2"><b class="kitr-n">${esc(nm)}</b>${segs.map(sg => { const i = sg.indexOf(': '), lab = sg.slice(0, i), body = sg.slice(i + 2), [ic, cl] = SL[lab] || ['•', 'ot']
      return `<div class="k2 k2-${cl}"><span class="k2-l"><i>${ic}</i>${esc(lab)}</span><ul>${body.split(/[,;] (?![^()]*\))/).map(x => `<li>${esc(x.trim())}</li>`).join('')}</ul></div>` }).join('')}</div>`
  }
  const [nm, ...rest] = kit.split(' · '), body = rest.length ? rest.join(' · ') : nm, name = rest.length ? nm : ''
  const sents = body.split(/(?<=[.!])\s+(?=[A-Z0-9+(-])/).map(x => x.trim().replace(/\.$/, '')).filter(Boolean)
  let chips = []
  // the opening stat sentence ("Damage dealt +22%, damage taken -16%, 8% dodge, +1 Ki per turn") becomes chips
  if (sents.length && sents[0].includes(',') && sents[0].split(',').every(x => x.trim().length < 34)) chips = sents.shift().split(',').map(x => x.trim())
  const ic = t => KIT_IC.find(([r]) => r.test(t)) || [0, '•', 'ot']
  const chip = t => { const [, i, k] = ic(t); return `<i class="kc k-${k}">${i} ${esc(t.replace(/^Damage dealt/i, 'DMG').replace(/^damage taken/i, 'Taken').replace(/ per turn$/i, '/turn'))}</i>` }
  return `<div class="kitr">${name ? `<b class="kitr-n">${esc(name)}</b>` : ''}${chips.length ? `<div class="kitr-c">${chips.map(chip).join('')}</div>` : ''}<ul>${sents.map(t => { const [, i, k] = ic(t); return `<li class="k-${k}"><span>${i}</span>${esc(t)}</li>` }).join('')}</ul></div>`
}
function synergyBlock(team) {
  const T = team.map(c => c || null), F = T.filter(Boolean)
  if (!F.length) return ''
  const L = T[0], lead = L && L.lead, nm = c => esc(c.name.split(' ')[0])
  const boosted = F.filter(c => lead && X.leadHits(lead, c)), unboosted = F.filter(c => !boosted.includes(c))
  const AB = X.teamAuras ? X.teamAuras(T) : T.map(() => 0)
  const auraRows = F.filter(c => (c.aura || []).length).map(s => { const hit = F.filter(c => c !== s && X.auraHits(s, c)); return { s, hit, of: F.length - 1 } })
  const bond = X.squadBond ? X.squadBond(T) : { n: 0, tier: 0 }
  const leadPct = F.length ? boosted.length / F.length : 0, auraAvg = F.length ? AB.filter((x, i) => T[i]).reduce((a, b) => a + b, 0) / F.length : 0
  const score = Math.round(leadPct * 55 + Math.min(1, auraAvg / 30) * 30 + bond.tier / 3 * 15)
  const [gr, gc] = score >= 85 ? ['S', '#ffd23f'] : score >= 70 ? ['A', '#5dff9c'] : score >= 50 ? ['B', '#5ad1ff'] : score >= 30 ? ['C', '#ff9a3c'] : ['D', '#ff5a6a']
  const tips = []
  if (!lead) tips.push('Your leader has no Leader Skill - put a Legendary or Supreme in the leader slot.')
  else if (unboosted.length) tips.push(unboosted.map(nm).join(', ') + (unboosted.length > 1 ? ' aren’t' : ' isn’t') + ' boosted by the leader (' + esc(lead.cats.join(' / ')) + ').')
  for (const r of auraRows) if (!r.hit.length && r.of) tips.push(nm(r.s) + '’s Z Ability (' + esc(r.s.aura.join(' & ')) + ') boosts nobody on this team.')
  if (F.length < 6) tips.push('Fill all 6 slots - empty options are free power left on the table.')
  if (bond.tier < 3 && bond.tag) tips.push((bond.tier ? 'Bond ' + bond.tier + '/3' : 'No squad bond yet') + ' - ' + (6 - bond.n > 0 ? (({ 0: 4, 1: 5, 2: 6 })[bond.tier] - bond.n) + ' more ' + esc(bond.tag) + ' fighter' + ((({ 0: 4, 1: 5, 2: 6 })[bond.tier] - bond.n) > 1 ? 's' : '') + ' for the next tier.' : ''))
  return `<div class="ss-syn"><div class="syn-top"><i class="syn-gr" style="--gc:${gc}">${gr}</i><div><span class="lab">TEAM SYNERGY</span><b>${score >= 85 ? 'Perfect fit' : score >= 70 ? 'Strong' : score >= 50 ? 'Decent' : score >= 30 ? 'Loose' : 'No synergy'}</b></div><em>${score}/100</em></div>
    <div class="syn-row"><span>LEADER ${lead ? '+' + lead.pct + '%' : 'SKILL'}</span><div class="syn-chips">${T.map((c, i) => c ? `<i class="${lead && X.leadHits(lead, c) ? 'on' : 'off'}" title="${esc(c.name)}">${nm(c)}</i>` : '').join('')}</div><b>${boosted.length}/${F.length}</b></div>
    ${auraRows.map(r => `<div class="syn-row"><span>Z · ${nm(r.s)}</span><small>${esc(r.s.aura.join(' & '))}</small><b class="${r.hit.length ? '' : 'bad'}">${r.hit.length}/${r.of}</b></div>`).join('')}
    <div class="syn-row"><span>SQUAD BOND</span><small>${bond.tag ? esc(bond.tag) + ' ×' + bond.n : '—'}</small><b class="${bond.tier ? '' : 'bad'}">${bond.tier ? 'TIER ' + bond.tier + (bond.dr ? ' · −' + bond.dr + '% DMG' : '') : 'NONE'}</b></div>
    ${tips.length ? `<ul class="syn-tips">${tips.slice(0, 4).map(t => `<li>${t}</li>`).join('')}</ul>` : '<p class="syn-ok">Everything is linked up - nothing missing.</p>'}</div>`
}
function synScore(team) {
  const T = team.map(c => c || null), F = T.filter(Boolean); if (!F.length) return null
  const lead = T[0] && T[0].lead, AB = X.teamAuras ? X.teamAuras(T) : T.map(() => 0), bond = X.squadBond ? X.squadBond(T) : { tier: 0 }
  const lp = F.filter(c => lead && X.leadHits(lead, c)).length / F.length, aa = AB.filter((x, i) => T[i]).reduce((a, b) => a + b, 0) / F.length
  const s = Math.round(lp * 55 + Math.min(1, aa / 30) * 30 + bond.tier / 3 * 15)
  return [s, ...(s >= 85 ? ['S', '#ffd23f', 'PERFECT FIT'] : s >= 70 ? ['A', '#5dff9c', 'STRONG'] : s >= 50 ? ['B', '#5ad1ff', 'DECENT'] : s >= 30 ? ['C', '#ff9a3c', 'LOOSE'] : ['D', '#ff5a6a', 'NO SYNERGY'])]
}
function synChip(team) { const r = synScore(team); if (!r) return ''; const [s, g, c, w] = r; return `<button class="sq-syn" style="--gc:${c}" title="Open the full synergy breakdown"><i>${g}</i><span><small>TEAM SYNERGY</small><b>${w}</b></span><em>${s}<small>/100</small></em><u>DETAILS ›</u></button>` }
function openSynergy(team) {
  document.querySelector('.syn-ov')?.remove()
  const r = synScore(team), ov = document.createElement('div'); ov.className = 'syn-ov'
  ov.innerHTML = `<div class="syn-card" style="--gc:${r ? r[2] : '#5ad1ff'}"><button class="syn-x" aria-label="Close">✕</button><div class="syn-hd"><span>SQUAD ANALYSIS</span><h2>TEAM SYNERGY</h2></div>${synergyBlock(team)}</div>`
  ov.onclick = e => { if (e.target === ov || e.target.closest('.syn-x')) ov.remove() }
  document.body.append(ov)
}
function openLeader(lead) {
  document.querySelector('.syn-ov')?.remove(); if (!lead) return
  const RN = { Y: 'MYTHIC', X: 'SUPREME', M: 'LEGENDARY', L: 'SUPER', R: 'WARRIOR' }, col = TC[lead.t] || '#4fb8ff', st = lead.st || [], z = (lead.pas?.d || '').split('Z Ability:')[1] || ''
  const isLead = (X.P().team || [])[0] === lead.key, B = beatsOf(lead.t), W = losesTo(lead.t)
  const bar = (l, v) => `<div class="pf-bar"><span>${l}</span><u><i style="width:${Math.min(100, (v || 0) / 1.3)}%"></i></u><b>${v || 0}</b></div>`
  const ov = document.createElement('div'); ov.className = 'syn-ov pf-ov'
  ov.innerHTML = `<div class="pf" style="--k:${col}"><button class="syn-x pf-x" aria-label="Close">✕</button>
    <div class="pf-art"><i class="pf-rays"></i><img src="${esc(lead.url || '')}" alt=""><div class="pf-strip"><span>${RN[rOf(lead)] || ''}${isLead ? ' · LEADER' : ''}</span></div><i class="pf-sweep"></i></div>
    <div class="pf-body">
      <div class="pf-hd"><small>${esc(lead.ver || '')}</small><h2>${esc(lead.name)}</h2>
        <div class="pf-chips"><span class="pw">POWER <b>${X.teamPower([lead]).toLocaleString()}</b></span><span><i class="mt-dia" style="background:${col}"></i>${CNAME[lead.t] || ''}</span><span>${esc((lead.cls || '').toUpperCase())}</span><span class="st">${stars(lead.dia)}</span></div></div>
      <div class="pf-bars">${bar('POWER', st[0])}${bar('SPEED', st[1])}${bar('KI', st[2])}${bar('TECH', st[3])}${bar('DEFENSE', st[4])}</div>
      <div class="pf-sec ld"><h4>LEADER SKILL${lead.lead ? `<em>${esc(lead.lead.cats.join(' & ').toUpperCase())}</em>` : ''}</h4>
        ${lead.lead ? `<div class="pf-lead"><div><b>+${lead.lead.pct}%</b><small>HP</small></div><div><b>+${lead.lead.pct}%</b><small>ATK &amp; DEF</small></div>${lead.lead.ki ? `<div><b>+${lead.lead.ki}</b><small>KI / TURN</small></div>` : ''}</div>` : '<p class="pf-none">No Leader Skill</p>'}</div>
      ${z ? `<div class="pf-sec z"><h4>Z ABILITY</h4><p>${esc(z.trim())}</p></div>` : ''}
      ${lead.kit ? `<div class="pf-sec kt"><h4>PASSIVE KIT</h4>${kitHTML(lead.kit)}</div>` : ''}
      <div class="pf-sec mu"><h4>COLOUR MATCHUP</h4><div class="pf-mu"><span class="g"><small>STRONG VS</small><i class="mt-dia" style="background:${TC[B]}"></i><b style="color:${TC[B]}">${CNAME[B]}</b></span><span class="me"><i class="mt-dia" style="background:${col}"></i><b>${CNAME[lead.t]}</b></span><span class="bd"><small>WEAK TO</small><i class="mt-dia" style="background:${TC[W]}"></i><b style="color:${TC[W]}">${CNAME[W]}</b></span></div></div>
      ${sigBlock(lead)}
    </div></div>`
  ov.onclick = e => { if (e.target === ov || e.target.closest('.syn-x')) ov.remove() }
  document.body.append(ov)
}
const TC = { red: '#ff4a5a', yellow: '#ffd23f', purple: '#b07cff', green: '#4fe08a', blue: '#4fb8ff' }
const CLS_IC = { ATTACK: '⚔', DEFENSE: '🛡', SUPPORT: '✚' }
// squad screen extras: fighter plates, team readout, next fight, battle CTA, synergy links, embers, leader tint
function squadFx(el, team) {
  const F = team.filter(Boolean), lead = team[0], G = ST7().gear || { eq: {} }
  if (lead) el.style.setProperty('--lc', TC[lead.t] || '#4fb8ff')
  // embers + light streaks
  const em = document.createElement('div'); em.className = 'sq-embers'
  em.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${-(i * .63) % 9}s;animation-duration:${6 + (i % 5)}s;--s:${.5 + (i % 4) * .3}"></i>`).join('') + '<b class="sq-streak a"></b><b class="sq-streak b"></b>'
  el.prepend(em)
  // gear sockets use the main game's gear tile (ornate tier frame, +level, gems)
  if (X.gearTile) el.querySelectorAll('.s7g-s[data-gk]:not(.empty)').forEach(b => { const u = ((G.eq || {})[b.dataset.gk] || [])[+b.dataset.gs], it = u && G.items && G.items[u]; if (!it) return
    const t = X.gearTile(it); t.tabIndex = -1; t.onclick = null; b.className = 's7g-s tiled'; b.innerHTML = ''; b.append(t) })
  // per-fighter plate: power, class, colour, gear count
  el.querySelectorAll('.s7slot').forEach(sl => { const k = sl.querySelector('[data-slot]'); const c = k && team[+k.dataset.slot]; if (!c) return
    const g = ((G.eq || {})[c.key] || []).filter(Boolean).length, pw = X.teamPower([c])
    const pl = document.createElement('div'); pl.className = 'sq-plate'; pl.style.setProperty('--tc', TC[c.t] || '#888')
    pl.innerHTML = `<i class="sq-dot"></i><b>${pw.toLocaleString()}</b>`
    sl.append(pl) })
  // team readout
  const tools = el.querySelector('.sq-tools'); if (!tools || !F.length) return
  const cols = new Set(F.map(c => c.t)), beats = new Set([...cols].map(beatsOf)), weak = S7_WHEEL.filter(t => !beats.has(t) && [...cols].some(c => losesTo(c) === t))
  const cls = { ATTACK: 0, DEFENSE: 0, SUPPORT: 0 }; F.forEach(c => { const k = (c.cls || '').toUpperCase(); if (k in cls) cls[k]++ })
  const gear = F.reduce((n, c) => n + ((G.eq || {})[c.key] || []).filter(Boolean).length, 0), ovr = Math.round(F.reduce((n, c) => n + (c.ovr || 0), 0) / F.length)
  const st = document.createElement('div'); st.className = 'sq-stats'
  st.innerHTML = `<div class="sqs-h"><span>TEAM READOUT</span><b>${ovr}<small> AVG OVR</small></b></div>
    <div class="sqs-row"><span>COLOURS</span><div class="sqs-wheel">${S7_WHEEL.map(t => `<i class="${cols.has(t) ? 'on' : ''}" style="--tc:${TC[t]}" title="${CNAME[t]}"></i>`).join('')}</div></div>
    <div class="sqs-row"><span>BEATS</span><div class="sqs-wheel sm">${S7_WHEEL.map(t => `<i class="${beats.has(t) ? 'on' : ''}" style="--tc:${TC[t]}"></i>`).join('')}</div><em>${beats.size}/5</em></div>
    ${weak.length ? `<div class="sqs-warn">⚠ Exposed to ${weak.map(t => `<i style="color:${TC[t]}">${CNAME[t]}</i>`).join(', ')}</div>` : ''}
    <div class="sqs-cls">${Object.entries(cls).map(([k, n]) => `<div><b>${n}</b><small>${CLS_IC[k]} ${k}</small></div>`).join('')}<div><b class="${gear >= F.length * 3 ? 'ok' : ''}">${gear}/${F.length * 3}</b><small>⚙ GEAR</small></div></div>`
  tools.querySelector('.sq-gearall')?.after(st)
  // next fight + battle CTA
  const nf = nextFight(), nx = document.createElement('div'); nx.className = 'sq-next'
  if (nf) { const edge = nf.foes.reduce((s, f) => s + (F.some(c => beatsOf(c.t) === f.t) ? 1 : 0), 0)
    nx.innerHTML = `<span>NEXT STORY FIGHT</span><b>${esc(nf.st.name)}</b><small>${esc(nf.saga.name)}${nf.st.boss ? ' · BOSS' : ''}</small><div class="sqn-foes">${nf.foes.map(f => `<i style="background-image:url('${turl(f.url)}');--tc:${TC[f.t]}"></i>`).join('')}</div><em class="${edge ? 'ok' : ''}">${edge ? '✓ Your colours beat ' + edge + '/' + nf.foes.length : '✕ No colour advantage'}</em>`
    nx.onclick = () => { SAGA = Math.max(0, S7_SAGAS.indexOf(nf.saga)); X.go('story') }; tools.append(nx) }
  const go = document.createElement('button'); go.className = 'sq-go'; go.innerHTML = '<b>BATTLE</b><small>TAKE THIS SQUAD INTO A FIGHT</small>'; go.onclick = () => X.go('battle'); tools.append(go)
  // synergy links between the battle three
  requestAnimationFrame(() => { const row = el.querySelector('.ss-row3'); if (!row) return; const sl = [...row.children], order = [1, 0, 2], cs = order.map(i => team[i])
    for (let i = 0; i < 2; i++) { const A = cs[i], B = cs[i + 1]; if (!A || !B) continue
      const on = X.auraHits(A, B) || X.auraHits(B, A) || (lead && lead.lead && X.leadHits(lead.lead, A) && X.leadHits(lead.lead, B))
      const ra = sl[i].getBoundingClientRect(), rb = sl[i + 1].getBoundingClientRect(), rr = row.getBoundingClientRect()
      const ln = document.createElement('i'); ln.className = 'sq-link' + (on ? ' on' : ''); ln.style.cssText = `left:${ra.right - rr.left}px;width:${rb.left - ra.right}px;top:${(ra.top + ra.height * .42) - rr.top}px`; ln.title = on ? 'Linked: shared Leader / Z Ability' : 'Not linked'; row.append(ln) } })
}
function squad(el) {
  const P = X.P(), team = squadCards(), lead = team[0], presets = (X.presets && X.presets()) || []
  el.classList.add('ss-page', 'ss-squad-page', 'rv')
  const LI = X.leaderInfo(team.slice(0, 3).filter(Boolean)), power = X.teamPower(team.filter(Boolean))
  const owned = X.owned().map(c => X.eff(c))
  // the strip scrolls, so show everything - best first, and the rarity tabs narrow it
  const auras = [...new Set(owned.flatMap(c => c.cat || []))].filter(t => t !== 'Dragon Ball').sort()
  if (SQAURA !== 'ALL' && !auras.includes(SQAURA)) SQAURA = 'ALL'
  const sqText = c => (c.name + ' ' + (c.ver || '') + ' ' + (c.cat || []).join(' ')).toLowerCase()
  const pool = owned.filter(c => (SRAR === 'ALL' || rOf(c) === SRAR) && (SQCOL === 'ALL' || c.t === SQCOL) && (SQTYPE === 'ALL' || (c.cls || '').toUpperCase() === SQTYPE) && (SQAURA === 'ALL' || (c.cat || []).includes(SQAURA)))
    .slice().sort((x, y) => SQSORT === 'name' ? x.name.localeCompare(y.name) : SQSORT === 'power' ? (X.teamPower([y]) - X.teamPower([x])) : (y.ovr || 0) - (x.ovr || 0) || x.name.localeCompare(y.name))
  // three gear sockets under every fighter, framed by the gear's rarity (Unique / Gold / Silver / Bronze)
  const G = ST7().gear || { items: {}, eq: {} }
  const gstrip = c => `<div class="s7g">${[0, 1, 2].map(s => { const u = ((G.eq || {})[c.key] || [])[s], it = u && G.items[u], gb = it && GEAR_BASES[it.b]
    return gb ? `<button class="s7g-s t-${gb.t}${gb.elite ? ' elite' : ''}" data-gk="${esc(c.key)}" data-gs="${s}" title="${esc(gb.name)} · ${GEAR_TIERS[gb.t].name}${it.lvl ? ' +' + it.lvl : ''}"><img class="s7g-a" src="${gearIcon(it.b)}" style="clip-path:${GEAR_CLIP}" alt=""><i class="s7g-gem"></i>${gb.elite ? '<i class="s7g-el">★</i>' : ''}${it.lvl ? `<em>+${it.lvl}</em>` : ''}</button>`
      : `<button class="s7g-s empty" data-gk="${esc(c.key)}" data-gs="${s}" title="Equip gear">+</button>` }).join('')}</div>`
  const slot = (i, big) => team[i]
    ? `<div class="s7slot">${sCard(team[i], { cls: (i === 0 ? 'lead ' : '') + (SEL === i ? 'sel ' : '') + (big ? 'big' : '') }).replace('<div class="sc ', `<div data-slot="${i}" class="sc `)}${gstrip(team[i])}</div>`
    : `<div class="sc-empty ${SEL === i ? 'sel' : ''} ${big ? 'big' : ''}" data-slot="${i}">+</div>`
  // gear rig: same 3-slot shape as the main game (Gold / Silver / Bronze), no items wired up yet
  const rig = `<div class="ss-rig"><span class="lab">GEAR</span>
    <div class="ss-rigrow">
      <div class="ss-slot g"><i>G</i><b>+</b><small>SLOT 1</small></div>
      <div class="ss-slot s"><i>S</i><b>+</b><small>SLOT 2</small></div>
      <div class="ss-slot b"><i>B</i><b>+</b><small>SLOT 3</small></div>
      <div class="ss-rigtot"><b>+0</b><small>GEAR POWER</small></div></div></div>`
  const RN = { Y: 'MYTHIC', X: 'SUPREME', M: 'LEGENDARY', L: 'SUPER', R: 'WARRIOR' }, F3 = team.filter(Boolean)
  if (!team[SEL] && team[0]) SEL = team.findIndex(Boolean)
  const cur = team[SEL] || null, cols = new Set(F3.map(c => c.t)), beats = new Set([...cols].map(beatsOf)), weak = S7_WHEEL.filter(t => !beats.has(t) && [...cols].some(c => losesTo(c) === t))
  const gearN = F3.reduce((n, c) => n + ((G.eq || {})[c.key] || []).filter(Boolean).length, 0)
  const bar = (l, v) => `<div class="mt-bar"><span>${l}</span><u><i style="width:${Math.max(4, Math.min(100, v || 0))}%"></i></u><b>${v || 0}</b></div>`
  const ban = i => { const c = team[i]
    if (!c) return `<button class="mt-ban empty ${i > 2 ? 'opt' : ''} ${SEL === i ? 'sel' : ''}" data-slot="${i}"><s></s><b>+ ADD FIGHTER</b><small>${i > 2 ? 'LINEUP OPTION' : 'BATTLE SLOT'}</small></button>`
    const st = c.st || []
    return `<div class="mt-ban ${i > 2 ? 'opt' : ''} ${i === 0 ? 'ldr' : ''} ${SEL === i ? 'sel' : ''}" data-pick="${i}" style="--k:${TC[c.t] || '#888'}">
      <i class="mt-ba" data-nofocus style="background-image:url('${turl(c.url)}');background-position:${Math.round((c.fx ?? .5) * 100)}% ${Math.round(Math.min(100, (c.fy ?? .22) * 100))}%"></i>
      <div class="mt-bl"><span class="mt-role">${i === 0 ? '★ LEADER' : i > 2 ? 'BENCH' : esc((c.cls || '').toUpperCase())}</span><b>${esc(c.name)}</b><small>${esc(c.ver || '')}</small>
        <div class="mt-st"><span>PWR <b>${st[0] || 0}</b></span><span>DEF <b>${st[4] || 0}</b></span><span>KI <b>${st[2] || 0}</b></span></div>
        <span class="mt-pw">${RN[rOf(c)]} <em>${X.teamPower([c]).toLocaleString()}</em></span></div>
      <button class="mt-sw" data-slot="${i}" title="Change fighter">⇄</button>${gstrip(c)}</div>` }
  const IC = { sw: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>', st: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', in: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', ge: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>', sv: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h7V3M8 21v-7h8v7"/>', tr: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>', ar: '<path d="M5 12h14M13 6l6 6-6 6"/>' }
  const ic = k => `<svg viewBox="0 0 24 24">${IC[k]}</svg>`
  const fcard = i => { const c = team[i]
    if (!c) return `<div class="lit lt-f empty ${SEL === i ? 'sel' : ''}" data-slot="${i}"><b>+</b><span>ADD FIGHTER</span></div>`
    return `<div class="lit lt-f ${SEL === i ? 'sel' : ''}" data-pick="${i}" style="--c:${TC[c.t] || '#4fb8ff'}"><i class="lt-art" style="background-image:url('${esc(c.url)}');background-position:${Math.round((c.fx ?? .5) * 100)}% ${Math.round(Math.min(100, (c.fy ?? .2) * 100))}%"></i><i class="lt-sh"></i>
      <span class="lt-tag ${i === 0 ? 'ld' : ''}">${i === 0 ? '★ LEADER' : '0' + (i + 1) + ' · ' + esc((c.cls || '').toUpperCase())}</span><button class="lt-sw" data-slot="${i}" title="Change fighter">${ic('sw')}</button>
      <div class="lt-meta"><b class="lt-nm">${esc(c.name)}</b><small>${esc(c.ver || '')}</small><div class="lt-bt"><span class="lt-pw">⚡ ${X.teamPower([c]).toLocaleString()}</span>${gstrip(c)}</div></div><i class="lt-bar"></i></div>` }
  const bcard = i => { const c = team[i]
    if (!c) return `<div class="lit lt-b empty ${SEL === i ? 'sel' : ''}" data-slot="${i}"><b>+</b><span>BENCH ${i - 2}</span></div>`
    return `<div class="lit lt-b ${SEL === i ? 'sel' : ''}" data-pick="${i}" style="--c:${TC[c.t] || '#4fb8ff'}"><i class="lt-th" style="background-image:url('${turl(c.url)}')"></i><div><span class="cap">BENCH ${i - 2}</span><b class="lt-nm">${esc(c.name)}</b><small>${esc((c.cls || '').toUpperCase())} · ${esc(c.ver || '')}</small></div><button class="lt-sw" data-slot="${i}" title="Change fighter">${ic('sw')}</button></div>` }
  const [kn, ...kd] = ((cur && cur.kit) || '').split(' · ')
  const sbar = (l, v) => `<div class="lt-stat"><span class="cap">${l}</span><u><i style="width:${Math.max(4, Math.min(100, v || 0))}%"></i></u><b>${v || 0}</b></div>`
  el.innerHTML = `${layers('FORMATION', '#2fb8ff')}${topBar('MY TEAM')}
  <div class="lt7">
    <div class="lt-top">
      <button class="lit ss-rename" style="flex:1.4"><span class="cap">SQUAD ${STAB + 1} · TAP TO RENAME</span><b class="big">${esc((presets[STAB] && presets[STAB].name) || 'Squad ' + (STAB + 1))}</b></button>
      <div class="lit pow" style="--c:#ffb43a;flex:1"><span class="cap">SQUAD POWER</span><b class="big mt-pow" data-count="${power}">0</b></div>
      <button class="lit sq-lead" style="--c:#ffb43a;flex:1.3"><span class="cap">LEADER SKILL · INFO</span><b class="big gold">${lead && lead.lead ? '+' + lead.lead.pct + '% ' + esc(lead.lead.cats.join(' / ')) + (lead.lead.ki ? ' · +' + lead.lead.ki + ' KI' : '') : 'NONE'}</b></button>
      <div class="lit" style="flex:1.1"><span class="cap">SQUADS</span><div class="lt-tabs">${[0, 1, 2, 3, 4, 5].map(i => `<button class="${i === STAB ? 'on' : ''}" data-stab="${i}" title="Squad ${i + 1}">${i + 1}</button>`).join('')}</div></div>
    </div>
    <div class="lt-field">
      <div class="lt-row">${[0, 1, 2].map(fcard).join('')}</div>
      <div class="lt-bench">${[3, 4, 5].map(bcard).join('')}</div>
    </div>
    <div class="lt-side">
      <div class="lit lt-det" style="--c:${cur ? TC[cur.t] || '#4fb8ff' : '#4fb8ff'}">${cur ? `<span class="cap gold">${RN[rOf(cur)] || ''}${SEL === 0 ? ' · LEADER' : SEL > 2 ? ' · BENCH' : ''}</span><h2>${esc(cur.name)}</h2><span class="cap">${CNAME[cur.t] || ''} · ${esc((cur.cls || '').toUpperCase())}</span>
        ${sbar('POWER', (cur.st || [])[0])}${sbar('DEFENSE', (cur.st || [])[4])}${sbar('KI', (cur.st || [])[2])}
        ${kn ? `<div class="lt-kit"><b>${esc(kn)}</b>${esc(kd.join(' · '))}</div>` : ''}` : `<div class="lt-none" data-slot="${SEL}"><b>+</b><span>PICK A FIGHTER</span></div>`}</div>
      <div class="lt-minis">
        <div class="lit"><span class="cap">COLOURS · BEATS ${beats.size}/5</span><div class="lt-dias">${S7_WHEEL.map(t => `<i class="${cols.has(t) ? '' : 'off'}" style="--d:${TC[t]}" title="${CNAME[t]}"></i>`).join('')}</div></div>
        <div class="lit lt-syn" style="--c:#c77dff">${synChip(team) || '<span class="cap">SYNERGY</span><b class="big">-</b>'}</div>
        <div class="lit" style="--c:#ffb43a"><span class="cap">GEAR</span><b class="big">${gearN}/${F3.length * 3}</b></div>
      </div>
    </div>
    <div class="lt-act">
      ${cur ? `<button class="lit lt-btn mt-chg" data-slot="${SEL}">${ic('sw')}CHANGE</button>` : ''}
      ${cur && SEL ? `<button class="lit lt-btn mt-mklead" style="--c:#ffb43a">${ic('st')}MAKE LEADER</button>` : ''}
      ${cur ? `<button class="lit lt-btn mt-info-b">${ic('in')}KIT</button>` : ''}
      ${team.some(Boolean) ? `<button class="lit lt-btn sq-gearall" style="--c:#c77dff">${ic('ge')}<b>BEST GEAR</b></button>` : ''}
      <button class="lit lt-btn ss-save" style="--c:#3ae07a">${ic('sv')}SAVE</button>
      ${team.some(Boolean) ? `<button class="lit lt-btn sq-wipe" style="--c:#ff4a4a">${ic('tr')}CLEAR</button>` : ''}
      <span class="lt-sp"></span>
      <button class="lit lt-btn lt-go mt-go">BATTLE${ic('ar')}</button>
    </div>
  </div>${bottomNav('team')}`
  // the light follows the mouse inside every box, fighter cards tilt
  el.querySelectorAll('.lt7 .lit').forEach(b => { b.onmousemove = e => { const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
    b.style.setProperty('--mx', x * 100 + '%'); b.style.setProperty('--my', y * 100 + '%'); if (b.classList.contains('lt-f')) b.style.transform = `perspective(900px) rotateY(${(x - .5) * 9}deg) rotateX(${(.5 - y) * 7}deg) translateY(-4px)` }
    b.onmouseleave = () => { b.style.transform = '' } })
  el.querySelectorAll('[data-pick]').forEach(b => b.onclick = e => { if (e.target.closest('[data-gk],[data-slot]')) return; SEL = +b.dataset.pick; X.rerender() })
  el.querySelector('.mt-go').onclick = () => X.go('battle')
  const ib = el.querySelector('.mt-info-b'); if (ib) ib.onclick = () => openLeader(cur)
  const ml = el.querySelector('.mt-mklead'); if (ml) ml.onclick = async () => { const t = P.team.slice(); [t[0], t[SEL]] = [t[SEL], t[0]]; const r = await X.act('team', { team: t }); if (!r.error) { X.toast(cur.name + ' is now your leader', 'ok'); SEL = 0; X.rerender() } }

  const sql = el.querySelector('.sq-lead'); if (sql) sql.onclick = () => openLeader(lead)
  const syc = el.querySelector('.sq-syn'); if (syc) syc.onclick = () => openSynergy(team)
  const gal = el.querySelector('.sq-gearall'); if (gal) gal.onclick = async () => { if (!X.autoEquipTeam) return; gal.disabled = true; gal.querySelector('b').textContent = 'EQUIPPING…'; try { const n = await X.autoEquipTeam(P.team.slice()); X.toast(n ? 'Equipped ' + n + ' gear piece' + (n > 1 ? 's' : '') + ' across the squad.' : 'No gear to equip - win some from Story, Bosses and Dead Zones.', n ? 'ok' : 'err') } finally { X.rerender() } }
  el.querySelectorAll('[data-slot]').forEach(s => s.onclick = () => { SEL = +s.dataset.slot; swapPicker(SEL) })
  el.querySelectorAll('[data-gk]').forEach(b => b.onclick = e => { e.stopPropagation(); X.gearPicker && X.gearPicker(b.dataset.gk, +b.dataset.gs) })
  el.querySelectorAll('.ss-coll .sc[data-key]').forEach(b => b.onclick = async () => {
    const k = b.dataset.key, t = P.team.slice(), from = t.indexOf(k)
    if (from >= 0) [t[from], t[SEL]] = [t[SEL], t[from]]; else t[SEL] = k
    const r = await X.act('team', { team: t }); if (!r.error) X.rerender()
  })
  el.querySelectorAll('[data-srar]').forEach(b => b.onclick = () => { SRAR = b.dataset.srar; X.rerender() })
  const wp = el.querySelector('.sq-wipe'); if (wp) wp.onclick = async () => { if (wp.dataset.sure) { const r = await X.act('team', { team: [null, null, null, null, null, null] }); if (!r.error) { SEL = 0; X.rerender() } } else { wp.dataset.sure = 1; wp.textContent = 'TAP AGAIN TO CLEAR'; setTimeout(() => { if (document.contains(wp)) { delete wp.dataset.sure; wp.textContent = 'CLEAR SQUAD' } }, 2500) } }
  el.querySelectorAll('[data-sqcol]').forEach(b => b.onclick = () => { SQCOL = b.dataset.sqcol; X.rerender() })
  el.querySelectorAll('[data-sqtype]').forEach(b => b.onclick = () => { SQTYPE = b.dataset.sqtype; X.rerender() })
  el.querySelectorAll('[data-sqsort]').forEach(b => b.onclick = () => { SQSORT = b.dataset.sqsort; X.rerender() })
  const sa = el.querySelector('.sq-aura'); if (sa) sa.onchange = () => { SQAURA = sa.value; X.rerender() }
  const sc = el.querySelector('.sq-clear'); if (sc) sc.onclick = () => { SRAR = SQCOL = SQTYPE = SQAURA = 'ALL'; SQQ = ''; X.rerender() }
  const sq = el.querySelector('.sq-q'); if (sq) sq.oninput = () => { SQQ = sq.value; const q = SQQ.toLowerCase(); el.querySelectorAll('.sq-w').forEach(w => { w.hidden = !!q && !w.dataset.q.includes(q) }) }
  const tabName = i => (presets[i] && presets[i].name) || 'Squad ' + (i + 1)
  const saveTab = (name) => X.act('teamPreset', { i: STAB, name: name || tabName(STAB), team: P.team })
  el.querySelectorAll('[data-stab]').forEach(b => { const i = +b.dataset.stab; if (presets[i] && presets[i].name && !/^Squad \d$/.test(presets[i].name)) b.textContent = presets[i].name.slice(0, 12) })
  const rn = el.querySelector('.ss-rename'); if (rn) rn.onclick = async () => { const n = (prompt('Name this squad', tabName(STAB)) || '').trim().slice(0, 18); if (!n) return; const r = await saveTab(n); if (!r.error) { X.toast('Squad renamed to ' + n, 'ok'); X.rerender() } }
  el.querySelectorAll('[data-stab]').forEach(b => b.onclick = async () => {
    const i = +b.dataset.stab
    if (i === STAB || el.dataset.busy) return
    el.dataset.busy = '1'
    try {
      if ((await saveTab()).error) return
      if ((await X.act('teamPresetLoad', { i })).error) return
      STAB = i; SEL = 0
      try { localStorage.setItem('s7-squadTab', i) } catch { }
      X.rerender()
    } finally { delete el.dataset.busy }
  })
  // real gear: the main game's loadout rig (sockets open the gear picker, ARMORY opens the armory)
  { const box = el.querySelector('.ss-rig7'), L = team[SEL] || lead; const r = L && X.loadoutRig && X.loadoutRig(L.key, L)
    if (box && r) { box.append(r); const cap = document.createElement('div'); cap.className = 'ss-rig7-who'; cap.textContent = 'GEAR · ' + L.name; box.prepend(cap) } }
  el.querySelector('.ss-save').onclick = async () => { const r = await saveTab(); if (!r.error) X.toast(tabName(STAB) + ' saved', 'ok') }
  // keep the fighter you are about to place in view when the strip is long
  const sel = el.querySelector('.ss-coll .sc.sel') || el.querySelector('.ss-coll .sc.used')
  if (sel) sel.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  { const G2 = ST7().gear || { eq: {} }; if (X.gearTile) el.querySelectorAll('.s7g-s[data-gk]:not(.empty)').forEach(b => { const u = ((G2.eq || {})[b.dataset.gk] || [])[+b.dataset.gs], it = u && G2.items && G2.items[u]; if (!it) return; const t = X.gearTile(it); t.tabIndex = -1; t.onclick = null; b.className = 's7g-s tiled'; b.innerHTML = ''; b.append(t) }) }
  liven(el); wire(el)
}

// ---------------- FIGHTERS ----------------
let FOWN = 'OWNED', FSEL = null, FFIL = 'ALL', FRAR = 'ALL', FSORT = 'ovr', FQ = '', FCOL = 'ALL', FTYPE = 'ALL', FSRC = 'ALL', FCATX = false, FHAVE = 'ALL'
const SRCN = { ALL: 'ALL', banner: 'BANNER', deadzone: 'DEAD ZONE', chronicle: 'CHRONICLE', story: 'STORY' }
const srcOf = c => c.src || 'banner'
const SORTS = { ovr: 'OVR', tier: 'TIER', rar: 'RARITY', name: 'NAME', new: 'NEWEST', old: 'OLDEST' }
const RORDER = { X: -2, Y: -1, M: 0, L: 1, R: 2 }
// COLLECTION BOOK: every banner's featured cards plus Story / Dead Zone / Chronicle rewards as sets.
// Owned cards show, missing ones are dark silhouettes; a finished set pays coins once (s7set action).
function bookSets() {
  const all = Object.values(X.BYKEY).filter(c => c && c.next && S7_RARITY[c.r]), byId = id => all.find(c => c.id === id)
  const sets = BANNERS.filter(b => !b.all && (b.feat || []).length >= 2).map(b => ({ id: 'ban-' + b.id, name: b.name, tag: b.tag || 'BANNER', col: b.col, cards: b.feat.map(byId).filter(Boolean) }))
  for (const [src, name, col] of [['story', 'STORY REWARDS', '#5ad1ff'], ['deadzone', 'DEAD ZONE REWARDS', '#ff4a5a'], ['chronicle', 'CHRONICLE BREAK REWARDS', '#b48cff']]) { const cs = all.filter(c => c.src === src); if (cs.length >= 2) sets.push({ id: 'src-' + src, name, tag: 'EARNED', col, cards: cs }) }
  return sets.filter(s => s.cards.length >= 2)
}
function bookHTML(P) {
  const own = P.club.cards || {}, done = P.s7sets || {}, sets = bookSets()
  const full = sets.filter(s => s.cards.every(c => own[c.key])).length
  return `<div class="bk"><div class="bk-head"><b>COLLECTION BOOK</b><span>${full}/${sets.length} SETS COMPLETE</span></div>${sets.map(s => { const n = s.cards.filter(c => own[c.key]).length, ok = n === s.cards.length, coins = Math.min(300000, s.cards.length * 20000)
    return `<div class="bk-set ${ok ? 'full' : ''}" style="--bc:${s.col || '#5ad1ff'}"><div class="bk-top"><div><small>${esc(s.tag)}</small><b>${esc(s.name)}</b></div><em>${n}/${s.cards.length}</em>
      ${done[s.id] ? '<span class="bk-done">✔ CLAIMED</span>' : `<button class="ss-btn ${ok ? 'y' : 'c'} ch bk-claim" data-set="${s.id}" ${ok ? '' : 'disabled'}><b>${coins.toLocaleString()} 🪙</b></button>`}</div>
      <i class="bk-bar"><u style="width:${Math.round(n / s.cards.length * 100)}%"></u></i>
      <div class="bk-cards">${s.cards.map(c => own[c.key] ? sCard(X.eff(c), {}) : `<div class="bk-sil" title="${esc(c.name)}"><u style="background-image:url('${turl(c.url)}')"></u><b>?</b><small>${esc(c.name)}</small></div>`).join('')}</div></div>` }).join('')}</div>`
}
document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('.bk-claim'); if (!b || b.disabled) return; const s = bookSets().find(x => x.id === b.dataset.set); if (!s) return; b.disabled = true; const r = await X.act('s7set', { id: s.id, keys: s.cards.map(c => c.key) }); X.toast && X.toast(r.error || r.msg); X.rerender() })
// tier breakdown on the card profile: overall tier + Dead Zone / Endless Climb / Team grades (tools/s7-tierlist.cjs)
const tierBlock = c => { if (!c.tier || !c.tierDZ) return ''
  const g = (k, t) => `<span class="tg tb-${t}"><small>${k}</small><b>${t}</b></span>`, mates = (c.tierTeam || []).map(byId).filter(Boolean)
  return `<div class="ss-skill ss-tier"><span class="lab">TIER · #${c.tierRank}</span><div class="tg-row">${g('OVERALL', c.tier)}${c.tierRL ? g(c.tierRole || 'ROLE', c.tierRL) : ''}${g('DEAD ZONE', c.tierDZ)}${g('CLIMB', c.tierCL)}${g('TEAM', c.tierTM)}</div>${mates.length ? `<small class="tg-mates">Best team: ${mates.map(m => esc(m.name + (m.ver ? ' (' + m.ver + ')' : ''))).join(' + ')}</small>` : ''}</div>` }
// TIER LIST: every card ranked by the battle bench (tools/s7-tierlist.cjs writes tier/tierRank/tierScore)
const srcHow = c => ({ story: 'Story / Story Arc reward', deadzone: 'Dead Zone / Ultra Zone reward', chronicle: 'Chronicle Break reward' }[c && c.src] || 'Summon it from a banner')
// ASCEND tab: every card that has an Ascension, with its bonus and your progress on each step
function ascHTML(P) {
  const own = P.club.cards || {}, ac = (P.s7ultra || {}).copy || 0
  const all = [...new Map(Object.values(X.BYKEY).filter(c => c && c.next && c.zenkai).map(c => [c.key, c])).values()].sort((a, b) => (!!own[b.key] - !!own[a.key]) || (a.tierRank || 999) - (b.tierRank || 999))
  const row = c => { const o = own[c.key], cost = ZK_COST[c.r] || 75000, dia = o ? o.dia || 3 : 0, n = o ? (o.n || 1) + ac : 0
    const st = (ok, t) => `<li class="${ok ? 'ok' : ''}">${ok ? '✔' : '○'} ${t}</li>`
    const steps = o ? (o.asc ? '<li class="ok">✔ ASCENDED</li>' : st(dia >= 7, 'Limit Break to 7◆ (' + dia + '/7)') + st(n >= 3, '2 spare copies (' + Math.min(2, Math.max(0, n - 1)) + '/2)') + st((P.coins || 0) >= cost, cost.toLocaleString() + ' coins')) : st(false, 'Get the card: ' + srcHow(c))
    return `<div class="asc-r ${o && o.asc ? 'done' : ''}"><div class="asc-c">${o ? sCard(X.eff(c), {}) : sCard({ ...c, unowned: true }, { cls: 'unowned ', tag: 'NOT OWNED' })}</div>
      <div class="asc-i"><b>${esc(c.name)} <small>${esc(c.ver || '')}</small></b><p>${esc(c.zenkai.d || '')}</p><ul>${steps}</ul></div></div>` }
  return `<div class="tl asc"><div class="bk-head"><b>⬆ ASCENSIONS</b><span>${all.length} fighters can ascend · tap a card, then ASCEND on its profile · Ascension Copies from the Ultra Shop count as spare copies${ac ? ' (you have ' + ac + ')' : ''}</span></div>
    <div class="asc-how"><b>HOW TO ASCEND</b><span>1. Limit Break the card to 7◆</span><span>2. Have 2 spare copies (or Ascension Copies)</span><span>3. Pay coins: Supreme 400k · Legendary 300k · Super 150k · Warrior 75k</span><span>Ascending gives +6% stats, +3 OVR and the card's Ascension kit.</span></div>
    ${all.map(row).join('')}</div>`
}
function tiersHTML(P) {
  const own = P.club.cards || {}, all = [...new Map(Object.values(X.BYKEY).filter(c => c && c.next && c.tier).map(c => [c.key, c])).values()].sort((a, b) => a.tierRank - b.tierRank)
  const TD = { SS: 'Game-breaking', S: 'Top meta', A: 'Strong', B: 'Solid', C: 'Niche', D: 'Fodder' }
  return `<div class="tl"><div class="bk-head"><b>TIER LIST</b><span>Ranked on Role 35% · Dead Zone 25% · Endless Climb 20% · Team 20% · ${all.length} fighters</span></div>${['SS', 'S', 'A', 'B', 'C', 'D'].map(t => { const L = all.filter(c => c.tier === t); return L.length ? `<div class="tl-row tb-${t}"><div class="tl-t"><b>${t}</b><small>${TD[t]}</small></div><div class="tl-cards">${L.map(c => own[c.key] ? sCard(X.eff(c), {}) : sCard({ ...c, unowned: true }, { cls: 'unowned ', tag: 'NOT OWNED' })).join('')}</div></div>` : '' }).join('')}</div>`
}
function fighters(el) {
  const P = X.P(), mine = X.owned().map(c => X.eff(c)), mk = new Set(mine.map(c => c.key))
  const all = FOWN === 'ALL' ? [...mine, ...[...new Map(Object.values(X.BYKEY).filter(c => c && c.key && c.next && S7_RARITY[c.r] && !mk.has(c.key)).map(c => [c.key, c])).values()].map(c => ({ ...c, unowned: true }))] : mine
  const owned = all
  // busiest categories first, so the chip row stays useful as the roster grows
  const tally = {}
  for (const c of owned) for (const t of c.cat || []) tally[t] = (tally[t] || 0) + 1
  const cats = ['ALL', ...Object.keys(tally).sort((x, y) => tally[y] - tally[x] || x.localeCompare(y))]
  if (FFIL !== 'ALL' && !cats.includes(FFIL)) FFIL = 'ALL'
  // how many of each rarity we own, so the rarity tabs can show counts and grey out empties
  const rc = { X: 0, M: 0, L: 0, R: 0 }
  for (const c of owned) rc[rOf(c)]++
  let list = owned
  if (FFIL !== 'ALL') list = list.filter(c => (c.cat || []).includes(FFIL))
  if (FRAR !== 'ALL') list = list.filter(c => rOf(c) === FRAR)
  if (FCOL !== 'ALL') list = list.filter(c => c.t === FCOL)
  if (FTYPE !== 'ALL') list = list.filter(c => (c.cls || '').toUpperCase() === FTYPE)
  if (FSRC !== 'ALL') list = list.filter(c => srcOf(c) === FSRC)
  if (FHAVE !== 'ALL') list = list.filter(c => FHAVE === 'MISSING' ? c.unowned : !c.unowned)
  if (FQ) { const q = FQ.toLowerCase(); list = list.filter(c => (c.name + ' ' + (c.ver || '') + ' ' + (c.cat || []).join(' ')).toLowerCase().includes(q)) }
  list = list.slice().sort((x, y) => FSORT === 'new' ? (y.added || 0) - (x.added || 0) || (y.ovr || 0) - (x.ovr || 0) : FSORT === 'old' ? (x.added || 0) - (y.added || 0) || (y.ovr || 0) - (x.ovr || 0) : FSORT === 'name' ? x.name.localeCompare(y.name)
    : FSORT === 'tier' ? (x.tierRank || 999) - (y.tierRank || 999)
    : FSORT === 'rar' ? (RORDER[rOf(x)] - RORDER[rOf(y)]) || (y.ovr || 0) - (x.ovr || 0)
    : (y.ovr || 0) - (x.ovr || 0) || x.name.localeCompare(y.name))
  const cur = list.find(c => c.key === FSEL) || list[0] || null
  const inSq = c => P.team.includes(c.key)
  el.classList.add('ss-page', 'ss-fighters-page', 'ssf', 'cx')
  el.innerHTML = `${layers('FIGHTERS', '#b46bff')}${topBar('FIGHTERS')}
    <section class="ssf-stage">${cur ? showcase(cur, inSq(cur)) : ''}</section>
    <section class="ssf-side">
      <div class="cx-top">
        <div class="cx-count"><b>${list.length}</b><small>FIGHTER${list.length === 1 ? '' : 'S'}</small></div>
        <div class="cx-tabs">${['OWNED', 'ALL', 'TIERS', 'ASCEND', 'BOOK'].map(k => `<button class="${k === FOWN ? 'on' : ''}" data-own="${k}">${k === 'ALL' ? 'ALL CARDS' : k === 'BOOK' ? 'BOOK' : k === 'TIERS' ? 'TIER LIST' : k === 'ASCEND' ? '⬆ ASCEND' : 'OWNED'}</button>`).join('')}</div>
        <label class="cx-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input class="ssf-search" type="search" placeholder="Search fighters or auras" value="${esc(FQ)}"></label>
        <label class="cx-sel"><small>SORT</small><select data-ssort>${Object.keys(SORTS).map(k => `<option value="${k}" ${k === FSORT ? 'selected' : ''}>${SORTS[k]}</option>`).join('')}</select></label>
      </div>
      <div class="cx-filters">
        <div class="cx-rar">${['ALL', 'X', 'M', 'L', 'R'].map(r => `<button class="r-${r} ${r === FRAR ? 'on' : ''} ${r !== 'ALL' && !rc[r] ? 'nil' : ''}" data-rar="${r}">${r === 'ALL' ? 'ALL' : S7_RARITY[r]}${r !== 'ALL' ? `<i>${rc[r]}</i>` : ''}</button>`).join('')}</div>
        <div class="cx-col">${['ALL', ...S7_WHEEL].map(k => `<button class="${k === FCOL ? 'on' : ''} ${k !== 'ALL' ? 'c-' + k : 'c-all'}" data-fcol="${k}" title="${k}"></button>`).join('')}</div>
        <label class="cx-sel"><small>TYPE</small><select data-stype>${['ALL', 'ATTACK', 'DEFENSE', 'SUPPORT', 'ALL AROUND'].map(k => `<option value="${k}" ${k === FTYPE ? 'selected' : ''}>${k === 'ALL' ? 'Any' : k[0] + k.slice(1).toLowerCase()}</option>`).join('')}</select></label>
        <label class="cx-sel"><small>OWNED</small><select data-shave>${[['ALL', 'Any'], ['OWNED', 'Owned'], ['MISSING', "Don't own"]].map(([k, n]) => `<option value="${k}" ${k === FHAVE ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label class="cx-sel"><small>SOURCE</small><select data-ssrc>${Object.keys(SRCN).map(k => `<option value="${k}" ${k === FSRC ? 'selected' : ''}>${k === 'ALL' ? 'Any' : SRCN[k]}</option>`).join('')}</select></label>
        <label class="cx-sel"><small>AURA</small><select data-saura>${cats.map(c => `<option value="${esc(c)}" ${c === FFIL ? 'selected' : ''}>${c === 'ALL' ? 'Any' : esc(c)}</option>`).join('')}</select></label>
        ${FFIL !== 'ALL' || FRAR !== 'ALL' || FCOL !== 'ALL' || FTYPE !== 'ALL' || FSRC !== 'ALL' || FHAVE !== 'ALL' || FQ ? '<button class="cx-clear" data-clear>CLEAR ✕</button>' : ''}
      </div>
      <div class="ssf-grid ${FOWN === 'BOOK' || FOWN === 'TIERS' || FOWN === 'ASCEND' ? 'ssf-alt' : ''}">${FOWN === 'BOOK' ? bookHTML(P) : FOWN === 'TIERS' ? tiersHTML(P) : FOWN === 'ASCEND' ? ascHTML(P) : list.map((c, i) => sCard(c, { ovr: true, tag: c.unowned ? 'NOT OWNED' : inSq(c) ? 'IN SQUAD' : '', cls: (c.unowned ? 'unowned ' : '') + (cur && c.key === cur.key ? 'sel ' : '') }).replace('<div class="sc ', `<div style="--i:${Math.min(i, 24)}" class="sc `)).join('')}
        ${list.length ? '' : '<p class="ss-fnone">No fighters match that filter.</p>'}</div>
    </section>
    <div class="ss-vig"></div>${bottomNav('cards')}`
  el.querySelector('[data-catx]')?.addEventListener('click', () => { FCATX = !FCATX; X.rerender() })
  el.querySelector('[data-ssort]').onchange = e => { FSORT = e.target.value; X.rerender() }
  el.querySelector('[data-stype]').onchange = e => { FTYPE = e.target.value; X.rerender() }
  el.querySelector('[data-shave]').onchange = e => { FHAVE = e.target.value; if (FHAVE === 'MISSING') FOWN = 'ALL'; X.rerender() }
  el.querySelector('[data-ssrc]').onchange = e => { FSRC = e.target.value; if (FSRC !== 'ALL' && FSRC !== 'banner') FOWN = 'ALL'; X.rerender() }
  el.querySelector('[data-saura]').onchange = e => { FFIL = e.target.value; X.rerender() }
  el.querySelector('[data-clear]')?.addEventListener('click', () => { FFIL = FRAR = FCOL = FTYPE = FSRC = FHAVE = 'ALL'; FQ = ''; X.rerender() })
  el.querySelectorAll('[data-fil]').forEach(b => b.onclick = () => { FFIL = b.dataset.fil; X.rerender() })
  el.querySelectorAll('[data-rar]').forEach(b => b.onclick = () => { FRAR = b.dataset.rar; X.rerender() })
  el.querySelectorAll('[data-own]').forEach(b => b.onclick = () => { FOWN = b.dataset.own; X.rerender() })
  el.querySelectorAll('[data-sort]').forEach(b => b.onclick = () => { FSORT = b.dataset.sort; X.rerender() })
  el.querySelectorAll('[data-fcol]').forEach(b => b.onclick = () => { FCOL = b.dataset.fcol; X.rerender() })
  el.querySelectorAll('[data-ftype]').forEach(b => b.onclick = () => { FTYPE = b.dataset.ftype; X.rerender() })
  el.querySelectorAll('[data-fsrc]').forEach(b => b.onclick = () => { FSRC = b.dataset.fsrc; if (FSRC !== 'ALL' && FSRC !== 'banner') FOWN = 'ALL'; X.rerender() })
  const sq = el.querySelector('.ssf-search'); let sqT = 0
  sq.oninput = () => { clearTimeout(sqT); sqT = setTimeout(() => { FQ = sq.value.trim(); const pos = sq.selectionStart; X.rerender(); const n = document.querySelector('.ssf-search'); if (n) { n.focus(); n.setSelectionRange(pos, pos) } }, 220) }
  // Picking a card only swaps the showcase. A full re-render would replay the whole grid's
  // entrance and lose the scroll position every click.
  const stage = el.querySelector('.ssf-stage')
  el.querySelectorAll('.ssf-grid .sc[data-key]').forEach(b => b.onclick = () => {
    const c = list.find(x => x.key === b.dataset.key); if (c && innerWidth <= 600) return openProfile(c.key)
    if (!c || FSEL === c.key && stage.firstElementChild) return
    FSEL = c.key
    el.querySelectorAll('.ssf-grid .sc.sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel')
    stage.innerHTML = showcase(c, inSq(c)); liven(stage); wire(stage); wireForm(stage, c, inSq(c))
  })
  liven(stage); if (cur) wireForm(stage, cur, inSq(cur))
  wire(el)
}

// The showcase: the picked fighter big on a living stage in their own colour.
const STAT_N = ['PWR', 'SPD', 'ENG', 'TEC', 'DEF', 'IQ']
// Cards with a battle transformation (c.form) can be flipped between base and transformed in the showcase
const formOf = c => c.form ? { ...c, url: c.form.url, fx: c.form.fx ?? c.fx, fy: c.form.fy ?? c.fy, ver: c.form.name, mv: c.form.mv || c.mv, tx: c.form.tx || c.tx, kit: c.form.kit || c.kit, pas: c.form.pas || c.pas, ultD: c.form.ultD || c.ultD, key: c.key + '#form' } : c
// VARIATION ART: owned cards with a second picture get a CARD ART / VARIATION switch. It is saved on the account and used everywhere.
const artTabs = c => { if (!c.alt || !X.P().club?.cards?.[c.key]) return ''; const on = !!X.P().s7art?.[c.id]; return `<div class="ssf-form ssf-artsw"><button class="${on ? '' : 'on'}" data-art="0">CARD ART</button><button class="${on ? 'on' : ''}" data-art="1">VARIATION</button></div>` }
async function swapArt(key, on, after) {
  const r = await X.act('s7art', { key, on }); if (r.error) return
  const g = document.querySelector('.ssf-grid'), top = g?.scrollTop || 0; X.rerender(); const g2 = document.querySelector('.ssf-grid'); if (g2) g2.scrollTop = top; after?.()
}
function wireForm(stage, c, inS) {
  stage.querySelectorAll('[data-art]').forEach(b => b.onclick = () => { if (!b.classList.contains('on')) swapArt(c.key, b.dataset.art === '1') })
  stage.querySelectorAll('[data-fform]').forEach(b => b.onclick = () => { stage.innerHTML = showcase(c, inS, b.dataset.fform === "1"); liven(stage); wire(stage); wireForm(stage, c, inS) })
}
function showcase(c0, inSquad, formOn = false) {
  const c = formOn ? formOf(c0) : c0
  const formTabs = c0.form ? `<div class="ssf-form"><button class="${formOn ? '' : 'on'}" data-fform="0">BASE</button><button class="${formOn ? 'on' : ''}" data-fform="1">${esc(c0.form.name)}</button></div>` : ''
  const col = esc(c.t || 'red'), r = rOf(c)
  const z = ((c.pas && c.pas.d) || '').split('Z Ability:')[1]
  const pts = Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i * 0.53) % 6}s;--s:${0.6 + (i % 5) * 0.22}"></i>`).join('')
  return `<div class="ssf-scene c-${col}">
      <i class="ssf-rays"></i><i class="ssf-aura"></i>
      <div class="ssf-ghost"><span>${esc(c.name)} · ${esc(c.name)} · ${esc(c.name)} · </span><span>${esc(c.name)} · ${esc(c.name)} · ${esc(c.name)} · </span></div>
      <div class="ssf-pts">${pts}</div>
      <div class="ssf-art"><img src="${c.url}" alt="" draggable="false"><i class="ssf-sweep"></i></div>
      <i class="ssf-floor"></i>
    </div>
    <div class="ssf-info c-${col}"><div class="ssf-face">${sCard(c, { name: false })}</div>
      ${formTabs}${artTabs(c0)}<div class="ssf-tags"><span class="ssf-tier t-${r}">${S7_TIER[r] || ''}</span><span class="ssf-col"><i></i>${CNAME[c.t] || ''}</span>${inSquad ? '<span class="ssf-insq">IN SQUAD</span>' : ''}</div>
      <h2 class="ssf-name">${esc(c.name)}</h2>
      <div class="ssf-ver">${esc(c.ver || '')} <span>${stars(c.dia)}</span></div>
      <div class="ssf-ovr"><b data-count="${c.ovr || 0}">0</b><small>OVR</small><span>${esc(c.cls || c.role || 'FIGHTER')}</span></div>
      <div class="ssf-stats">${STAT_N.map((k, i) => { const v = (c.st || [])[i] ?? 0; return `<div><small>${k}</small><u><s style="--v:${Math.max(0, Math.min(100, v))}%;--k:${i}"></s></u><b>${v}</b></div>` }).join('')}</div>
      <div class="ssf-lines">
        ${c.lead ? `<p><em>LEADER</em><b>${esc(c.lead.cats.join(' & ').toUpperCase())}</b> +${c.lead.pct}% HP, ATK &amp; DEF${c.lead.ki ? ' · +' + c.lead.ki + ' Ki a turn' : ''}</p>` : ''}
        ${z ? `<p><em>Z ABILITY</em>${esc(z.trim())}</p>` : ''}
        ${c.kit ? `<div class="ssf-kit"><em>PASSIVE</em>${kitHTML(c.kit)}</div>` : ''}${zenkaiBlock(c, X.P())}
        <p><em>COLOUR</em>Beats <b class="c-${beatsOf(c.t)}">${CNAME[beatsOf(c.t)] || ''}</b> · weak to <b class="c-${losesTo(c.t)}">${CNAME[losesTo(c.t)] || ''}</b></p>
        ${c.mv ? `<p><em>SPECIAL</em><b>${esc(c.mv)}</b></p>` : ''}
        ${c.ultD ? `<p class="ult"><em>ULTIMATE</em>${esc(c.ultD)}</p>` : r === 'R' ? '<p><em>ULTIMATE</em>Warriors have no Ultimate.</p>' : ''}
      </div>
      <div class="ssf-chips"><small class="ssf-lbl">TEAM AURAS</small>${(c.cat || []).map(t => `<span>${esc(t.toUpperCase())}</span>`).join('')}</div>
      ${c.unowned ? `<button class="ss-btn c ssf-go ssf-lock" data-ss="${c.src === 'story' ? 'story' : c.src === 'deadzone' ? 'deadzone' : c.src === 'chronicle' ? 'chronicle' : 'summon'}"><b>NOT OWNED · GET IT: ${c.src === 'story' ? 'STORY' : c.src === 'deadzone' ? 'DEAD ZONE' : c.src === 'chronicle' ? 'CHRONICLE BREAK' : 'SUMMON / SHOP'} ›</b></button>` : `<button class="ss-btn y ssf-go" data-ss="team"><b>${inSquad ? 'EDIT SQUAD' : 'ADD TO SQUAD'}</b></button>`}
    </div>`
}
// count the OVR up so a new pick lands with a bit of life
function liven(root) {
  const b = root.querySelector('[data-count]'); if (!b) return
  const to = +b.dataset.count, t0 = performance.now(), D = 650
  const step = t => { const k = Math.min(1, (t - t0) / D); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString(); if (k < 1) requestAnimationFrame(step) }
  requestAnimationFrame(step)
}

// ---------------- STORY ----------------
let SAGA = null
const keyOf = id => 'Next/' + id + '.webp'
function startStage(saga, st) {
  const team = (X.P().team || []).filter(Boolean)
  if (team.length < 3) { X.toast('Pick three fighters in your squad first'); return }
  if (X.tutorial && X.seenTutorial && !X.seenTutorial()) return X.tutorial(() => startStage(saga, st))
  rememberSquad('story')
  const go = () => X.startBattle({
    s7: true, s7arena: saga.arena || saga.id, s7first: !storyProgress()[stageId(saga, st)], s7reward: st.reward || null, s7gear: st.gear || null, s7boss: !!st.boss, mode: 'quick', id: 's7-' + saga.id + '-' + st.n, label: saga.name,
    name: st.n + '. ' + st.name, level: 3, boost: 1,
    n: st.floor, pveFloor: st.floor, hp: st.hp, atk: st.atk,
    rules: st.ult ? { ultStart: st.ult } : undefined,
    team: st.team.map(keyOf), playerTeam: team,
    // close() routes to the Story screen before this runs, so re-render to show the unlock
    afterWin: () => { clearStage(stageId(saga, st)); X.toast(st.name + ' cleared', 'ok'); X.go('story') },
  })
  st.scene ? arcScene(st.scene, go) : go()
}
// ---------------- STORY ARCS ----------------
let ARC = null
// live arcs only: Story Events disappear once they end. Events sort first.
const S7_ARCS_GET = () => S7_ARCS_ALL.filter(evLive).sort((x, y) => !!y.event - !!x.event)
const evLeft = a => { const ms = Date.parse(a.event.ends) - Date.now(), d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24; return d > 0 ? d + 'd ' + h + 'h' : h + 'h ' + Math.floor(ms / 6e4) % 60 + 'm' }
function arcScene(lines, done) {
  if (!lines || !lines.length) return done()
  let i = 0
  const ov = document.createElement('div'); ov.className = 'arc-scene'
  const show = () => {
    const [who, text, nm] = lines[i], c = who !== 'Narrator' && byId(who)
    ov.innerHTML = `${c ? `<i class="arc-sp" style="background-image:url('${hurl(c.url)}')"></i>` : ''}<div class="arc-box ${c ? '' : 'nar'}"><small>${esc(nm || (c ? c.name : 'NARRATOR')).toUpperCase()}</small><p>${esc(text)}</p><em>TAP ›</em></div>`
  }
  ov.onclick = () => { if (++i >= lines.length) { ov.remove(); done() } else show() }
  show(); document.body.append(ov)
}
function startChapter(arc, i) {
  const ch = arc.chapters[i], team = (X.P().team || []).filter(Boolean)
  if (team.length < 3) { X.toast('Pick three fighters in your squad first'); return }
  arcScene(ch.scene, () => X.startBattle({
    s7: true, s7arena: arc.arena || 'saiyan', s7first: (arcProgress()[arc.id] || 0) <= i, mode: 'quick', id: 's7arc-' + arc.id + '-' + i, label: arc.name,
    name: (i + 1) + '. ' + ch.name, level: 3, boost: 1, n: ch.floor || 5, pveFloor: ch.floor || 5, hp: ch.hp || 1, atk: ch.atk || 1,
    rules: ch.ult ? { ultStart: ch.ult } : undefined, team: ch.team.map(keyOf), playerTeam: team,
    afterWin: () => { clearChapter(arc.id, i); arcScene(ch.outro, async () => { X.toast(ch.name + ' cleared', 'ok')
      if (ch.card) { const r = await X.act('s7arcCard', { arc: arc.id, i }); if (r.msg) { X.toast(r.msg, 'ok'); if (r.key && window.__s7unlock) window.__s7unlock(r.key) } }
      if (arc.event && i === arc.chapters.length - 1) { const b = BANNERS_ALL.find(x => x.id === arc.event.banner), r = await X.act('s7event', { id: arc.id, coins: arc.event.coins, keys: (b?.feat || []).map(keyOf) }); if (!r.error) { X.toast(r.msg, 'ok'); if (r.key && window.__s7unlock) window.__s7unlock(r.key) } }
      X.go('arcs') }) },
  }))
}
function arcsPage(el) {
  el.classList.add('ss-page', 'ss-arcs-page')
  const p = arcProgress(), A = ARC && S7_ARCS_GET().find(a => a.id === ARC)
  let body
  if (!S7_ARCS_GET().length) body = `<div class="arc-empty glass ch2"><b>STORY ARCS</b><p>New arcs are on the way. Check back soon.</p></div>`
  else if (!A) body = `<div class="arc-list">${S7_ARCS_GET().map(a => { const c = byId(a.cover), n = p[a.id] || 0
    return `<button class="arc-card glass ch2" data-arc="${a.id}" style="--bc:${a.col || '#ffc83a'}">${c ? `<i style="background-image:url('${hurl(c.url)}')"></i>` : ''}${a.event ? `<em class="ev-badge">LIVE EVENT · ENDS IN ${evLeft(a)}</em>` : ''}<small>${esc(a.sub || '')}</small><b>${esc(a.name)}</b><span>${n} / ${a.chapters.length} CHAPTERS${n >= a.chapters.length ? ' · CLEARED' : ''}</span></button>` }).join('')}</div>`
  else { const n = p[A.id] || 0
    body = `<div class="arc-ch"><button class="arc-back" data-arcback>‹ ALL ARCS</button><h2>${esc(A.name)}</h2>${A.chapters.map((ch, i) => `<button class="arc-row glass ch2 ${i < n ? 'done' : ''} ${i > n ? 'lock' : ''}" data-chap="${i}" ${i > n ? 'aria-disabled="true"' : ''}><em>${i + 1}</em><b>${esc(ch.name)}</b><span>${i < n ? 'CLEARED' : i === n ? 'FIGHT ›' : 'LOCKED'}</span></button>`).join('')}</div>` }
  el.innerHTML = `${scene('saiyan', [])}${layers('STORY ARCS', '#ffc83a')}${topBar('STORY ARCS')}${body}<div class="ss-vig"></div>${bottomNav('battle')}`
  wire(el)
  el.querySelectorAll('[data-arc]').forEach(b => b.onclick = () => { ARC = b.dataset.arc; X.rerender() })
  el.querySelector('[data-arcback]')?.addEventListener('click', () => { ARC = null; X.rerender() })
  el.querySelectorAll('[data-chap]').forEach(b => b.onclick = () => { const i = +b.dataset.chap; if (i <= (p[A.id] || 0)) startChapter(A, i) })
}
// ---------------- SIGNATURE TEST ----------------
// A sandbox for looking at the signature Ultimates on their own: pick a card, it leads a fight
// against three punching bags, and your gauge and Ki refill every turn so you can fire the
// Ultimate immediately and as many times as you like. Nothing here touches your save.
function sigTeam() {
  return [...new Map(Object.values(X.BYKEY).filter(c => c && c.next && (c.r === 'M' || c.r === 'X') && c.pas?.e?.s7Ult).map(c => [c.id, c])).values()].sort((a, b) => (b.ovr || 0) - (a.ovr || 0))
}
function startSigTest(card) {
  const pool = sigTeam()
  const mates = pool.filter(c => c.key !== card.key).slice(0, 2)
  // thick, harmless targets: enough HP to survive a Mythic Ultimate so the move can be fired again
  const bag = X.BYKEY[keyOf('nx_saibamen')] || pool[0]
  X.startBattle({
    s7: true, sandbox: true, mode: 'quick', id: 's7-sig-' + card.key,
    label: 'SIGNATURE TEST', name: card.mv || card.name,
    level: 3, boost: 1, n: 1, pveFloor: 1, hp: 14, atk: .35,
    youRules: { ultStart: 100 },
    team: [bag.key, bag.key, bag.key],
    // playerTeam is a list of KEYS, not card objects: startBattle does BYKEY[k] on each
    playerTeam: [card.key, ...mates.map(c => c.key)],
    afterWin: () => X.go('sigtest'),
  })
  // the point of this page is watching the move, not playing a fight: fire it as soon as the
  // arena is up. Gauge and Energy refill every turn, so ULT stays live to replay it.
  playSignature()
}
// the arena mounts asynchronously, so wait for the button rather than guessing a delay
function playSignature(tries = 60) {
  const u = document.querySelector('.ar-ult')
  if (u && !u.hidden && u.classList.contains('ready')) { u.click(); return }
  if (tries > 0) setTimeout(() => playSignature(tries - 1), 100)
}
function sigtest(el) {
  const cards = sigTeam()
  el.classList.add('ss-page', 'ss-sig-page')
  el.innerHTML = `${layers()}${topBar('SIGNATURE MOVES')}
    <div class="ss-pool" style="left:10vh;top:24vh;width:48vh;height:48vh"></div>
    <div class="ss-sigwrap">
      <div class="ss-kick">EVERY LEGENDARY SIGNATURE &nbsp; ${cards.length} MOVES &nbsp; · &nbsp; WATCH THE MOVE, OR FIRE IT IN A TEST FIGHT</div>
      <div class="ss-siglist">${cards.map(c => {
        const e = X.eff(c)
        return `<div class="ss-sigrow" data-watch="${esc(c.key)}">
          ${sCard(e, { cls: 'mini', name: false, key: false, w: '7.6vh' })}
          <div class="ss-sigmain"><b>${esc(c.mv || '—')}</b>
            <small>${esc(c.name)}${c.ver ? ' · ' + esc(c.ver) : ''}</small>
            <p>${esc(c.ultD || '')}</p></div>
          <span class="ss-sigbtns"><span class="ss-stgo" data-watch="${esc(c.key)}">▶ WATCH</span><span class="ss-stgo alt" data-sig="${esc(c.key)}">FIGHT</span></span></div>`
      }).join('') || '<div class="ss-sigrow"><div class="ss-sigmain"><b>No signatures yet</b></div></div>'}</div>
    </div>
    <div class="ss-vig"></div>${bottomNav('sigtest')}`
  el.querySelectorAll('[data-sig]').forEach(b => b.onclick = e => { e.stopPropagation(); startSigTest(X.BYKEY[b.dataset.sig]) })
  // WATCH plays just the cutscene, against a stand-in target, with nothing else around it
  el.querySelectorAll('[data-watch]').forEach(b => b.onclick = e => { e.stopPropagation(); const c = X.BYKEY[b.dataset.watch], foe = byId('nx_saibamen'); superCut(c, c.mv, '#ffd23a', false, foe, 12000 + Math.round(Math.random() * 6000)) })
  wire(el)
}

function story(el) {
  const p = storyProgress()
  // first visit: open the furthest saga that still has an unbeaten stage, not the first one
  if (SAGA === null) { const i = S7_SAGAS.findIndex((sg, k) => sagaOpen(k, p) && sg.stages.some(st => !p[stageId(sg, st)])); SAGA = i < 0 ? 0 : i }
  if (!sagaOpen(SAGA, p)) SAGA = 0
  const saga = S7_SAGAS[SAGA]
  const done = saga.stages.filter(st => p[stageId(saga, st)]).length
  el.classList.add('ss-page', 'ss-story-page')
  const cur = saga.stages.findIndex((st, i) => stageOpen(saga, i, p) && !p[stageId(saga, st)])
  el.innerHTML = `${scene(saga.id, bossArt(saga))}${layers(saga.name, '#ff7a2f')}${topBar('STORY')}
    <div class="ss-pool" style="left:10vh;top:24vh;width:48vh;height:48vh"></div>
    <div class="ss-sagas">${S7_SAGAS.map((sg, i) => {
      const open = sagaOpen(i, p), cleared = sagaCleared(sg, p)
      const n = sg.stages.filter(st => p[stageId(sg, st)]).length
      return `<button class="ss-sgb glass ch ${i === SAGA ? 'on' : ''} ${open ? '' : 'locked'}" data-saga="${i}" ${open ? '' : 'disabled'}>
        <b>${esc(sg.name)}</b><small>${esc(sg.sub)}</small>
        <i>${open ? (cleared ? 'CLEARED' : n + ' / ' + sg.stages.length) : 'LOCKED'}</i></button>`
    }).join('')}</div>
    <div class="ss-stages">
      <div class="ss-kick">${esc(saga.name)} &nbsp; ${done} / ${saga.stages.length}</div>
      ${saga.stages.map((st, i) => {
        const open = stageOpen(saga, i, p), cleared = !!p[stageId(saga, st)]
        return `<div style="--i:${i}" class="ss-stage ${open ? '' : 'locked'} ${cleared ? 'done' : ''} ${st.boss ? 'boss' : ''} ${i === cur ? 'am-cur' : ''}" ${open ? `data-stage="${i}"` : ''}>
          <span class="ss-stn">${st.n}</span>
          <div class="ss-stmain"><b>${esc(st.name)}${st.boss ? ' <em>BOSS</em>' : ''}</b>${st.reward && X.BYKEY[keyOf(st.reward)] ? `<span class="ss-strw ${cleared ? 'got' : ''}">${cleared ? 'RECRUITED' : 'FIRST CLEAR'} · ${esc(X.BYKEY[keyOf(st.reward)].name)} <s>${esc(X.BYKEY[keyOf(st.reward)].ver)}</s></span>` : ''}
            <span class="ss-stdiff">${'<i></i>'.repeat(Math.max(1, Math.min(5, Math.round(st.atk * 3 - 1.6))))}</span></div>
          <div class="ss-stfoes">${st.team.map(id => {
            const c = X.BYKEY[keyOf(id)]
            return c ? sCard(X.eff(c), { cls: 'mini', name: false, key: false, w: '6.4vh' }) : ''
          }).join('')}</div>
          <span class="ss-stgo">${cleared ? 'REPLAY' : open ? 'FIGHT' : 'LOCKED'}</span></div>`
      }).join('')}
    </div>
    <div class="ss-vig"></div>${bottomNav('story')}`
  el.querySelectorAll('[data-saga]').forEach(b => b.onclick = () => { SAGA = +b.dataset.saga; X.rerender() })
  el.querySelectorAll('[data-stage]').forEach(b => b.onclick = () => startStage(saga, saga.stages[+b.dataset.stage]))
  wire(el)
}

// ---------------- PROFILE (long-press any card) ----------------
const STATN = ['PWR', 'SPD', 'ENG', 'TEC', 'DEF', 'IQ']
// first stage you haven't cleared, across all sagas - drives the home NEXT FIGHT panel
function nextFight() {
  const p = storyProgress()
  for (let s = 0; s < S7_SAGAS.length; s++) {
    const saga = S7_SAGAS[s]; if (!sagaOpen(s, p)) break
    const i = saga.stages.findIndex((st, j) => stageOpen(saga, j, p) && !p[stageId(saga, st)])
    if (i >= 0) { const st = saga.stages[i]; return { saga, st, foes: st.team.map(id => X.BYKEY[keyOf(id)]).filter(Boolean).map(c => X.eff(c)) } }
  }
  return null
}
function closeProfile() { const o = document.querySelector('.ss-prof'); if (o) { o.classList.add('out'); setTimeout(() => o.remove(), 180) } }
// ZENKAI panel on the card profile: needs 7 diamonds, 2 spare copies and coins
const ZK_COST = { X: 400000, M: 300000, L: 150000, R: 75000 }
function zenkaiBlock(c, P) {
  const raw = X.BYKEY[c.key], z = raw && raw.zenkai, o = (P.club.cards || {})[c.key]; if (!z) return ''
  if (!o) return `<div class="zk"><div><b>⬆ ASCENSION AVAILABLE</b><span>+6% stats · +3 OVR · ${esc(z.d || '')}</span><ul><li>○ Get this card first (${esc(srcHow(raw))})</li></ul></div></div>`
  const zd = esc(z.d || '+12% damage, 8% less damage taken')
  if (o.asc) return `<div class="zk on"><b>⬆ ASCENDED</b><span>+6% stats · +3 OVR · ${zd}</span></div>`
  const dia = o.dia || 3, ac = (P.s7ultra || {}).copy || 0, n = (o.n || 1) + ac, cost = ZK_COST[c.r] || 75000, ok = dia >= 7 && n >= 3 && (P.coins || 0) >= cost
  const req = (done, t) => `<li class="${done ? 'ok' : ''}">${done ? '✔' : '○'} ${t}</li>`
  return `<div class="zk"><div><b>⬆ ASCENSION</b><span>+6% stats · +3 OVR · ${zd}</span>
    <ul>${req(dia >= 7, 'Limit Break to 7◆ (' + dia + '/7)')}${req(n >= 3, '2 spare copies (' + Math.min(2, Math.max(0, n - 1)) + '/2' + (ac ? ', incl. ' + ac + ' Ascension Cop' + (ac > 1 ? 'ies' : 'y') : '') + ')')}${req((P.coins || 0) >= cost, cost.toLocaleString() + ' coins')}</ul></div>
    <button class="ss-btn ${ok ? 'y' : 'c'} ch zk-go" data-zk="${esc(c.key)}" ${ok ? '' : 'disabled'}><b>ASCEND</b></button></div>`
}
document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('.zk-go'); if (!b || b.disabled) return; const key = b.dataset.zk, inProf = !!b.closest('.ss-prof'); b.disabled = true; const r = await X.act('ascend', { key }); if (r.error) { b.disabled = false; return X.toast && X.toast(r.error) } X.toast && X.toast(r.msg); X.rerender(); if (inProf) setTimeout(() => openProfile(key), 120) })
function openProfile(key, formOn = false) {
  const raw = X.BYKEY[key]; if (!raw) return
  const c0 = X.eff(raw), c = formOn ? formOf(c0) : c0, P = X.P(), inSquad = P.team.includes(c0.key)
  const keep = document.querySelector('.ss-prof'); if (keep && keep.dataset.k === key) keep.remove(); else closeProfile()
  const o = document.createElement('div'); o.className = 'ss-prof r-' + rOf(c) + (artTabs(c0) ? ' has-alt' : '')
  o.innerHTML = `<div class="ss-prof-bd"></div>
    <div class="ss-prof-box glass ch2">
      <button class="ss-prof-x" aria-label="Close">✕</button>
      <div class="ss-prof-art">${sCard(c, { key: false })}
        ${inSquad ? '<span class="ss-prof-tag">IN SQUAD</span>' : ''}</div>
      <div class="ss-prof-main">
        <div class="ss-pn"><h2>${esc(c.name)}</h2><span class="ss-stars">${stars(c.dia)}</span></div>${c0.form ? `<div class="ssf-form ss-prof-form"><button class="${formOn ? '' : 'on'}" data-pform="0">BASE</button><button class="${formOn ? 'on' : ''}" data-pform="1">${esc(c0.form.name)}</button></div>` : ''}${artTabs(c0)}
        <div class="ss-prof-sub"><span class="ss-rr-big">${RNAME[c.r] || 'CARD'}</span>${S7_TIER[rOf(c)] ? `<span class="ss-tier">${S7_TIER[rOf(c)]}</span>` : ''}<span class="ss-ver">${esc(c.ver || '')}</span>
          <span class="chip ki">${esc(c.cls || c.role || 'FIGHTER')}</span>
          <span class="ss-prof-ovr"><small>OVR</small><b>${c.ovr || 0}</b></span></div>
        <div class="ss-prof-stats">${STATN.map((k, i) => { const v = (c.st || [])[i] ?? 0
          return `<div><small>${k}</small><i><u style="width:${Math.max(4, Math.min(100, v))}%"></u></i><b>${v || '-'}</b></div>` }).join('')}</div>
        <div class="ss-fcats"><small class="ssf-lbl">TEAM AURAS</small>${(c.cat || []).map(t => `<span class="chip ki">${esc(t.toUpperCase())}</span>`).join('')}</div>
        ${zenkaiBlock(c0, P)}
        <div class="ss-prof-kit">
          <div class="ss-prof-mv"><span class="lab">SIGNATURE</span><b>${esc(c.mv || 'None')}</b>
            <p>${esc((c.tx && c.tx[0]) || 'No description yet.')}</p></div>
          ${colourBlock(c)}
          ${sigBlock(c)}
          ${tierBlock(c)}
          ${c.lead ? `<div class="ss-skill"><span class="lab">LEADER SKILL</span><b>${esc(c.lead.cats.join(' & ').toUpperCase())}</b>
            <ul><li>+${c.lead.pct}% HP</li><li>+${c.lead.pct}% ATK &amp; DEF</li>${c.lead.ki ? `<li>+${c.lead.ki} Ki per turn</li>` : ''}</ul></div>` : ''}
          <div class="ss-z"><span class="lab cy">${esc(c.pas?.n || 'Z ABILITY')}</span><p>${esc((c.pas?.d || '').split('Z Ability:')[1] || c.pas?.d || '—')}</p></div>${c.kit ? `<div class="ss-z"><span class="lab cy">PASSIVE</span>${kitHTML(c.kit)}</div>` : ''}
          <div class="ss-rig"><span class="lab">GEAR</span>
            <div class="ss-rigrow">
              <div class="ss-slot g"><i>G</i><b>+</b><small>SLOT 1</small></div>
              <div class="ss-slot s"><i>S</i><b>+</b><small>SLOT 2</small></div>
              <div class="ss-slot b"><i>B</i><b>+</b><small>SLOT 3</small></div>
              <div class="ss-rigtot"><b>+0</b><small>GEAR POWER</small></div></div></div>
        </div></div></div>`
  document.body.append(o)
  const own = X.P().club.cards[key]
  if (own) {
    const up = document.createElement('div'); up.className = 'ss-up'
    const dia = Math.min(7, own.dia || 3), lv = own.lv || 1
    up.innerHTML = `<div class="ss-up-row"><span class="lab">STARS</span><b class="ss-up-st">${'<i class="on">★</i>'.repeat(dia)}${'<i>★</i>'.repeat(7 - dia)}</b>
        <small>${dia >= 7 ? 'MAX - extra copies stack for later' : 'A duplicate from Summon or the Shop adds a star (+4% stats each)'}</small></div>
      <div class="ss-up-row"><span class="lab">LEVEL</span><b>Lv ${lv}</b><small>${lv >= 100 ? 'MAX' : 'Fights give XP. Train: 2,000 coins → +250 XP'}</small>
        ${lv >= 100 ? '' : '<button class="ss-btn y ch ss-train"><b>TRAIN</b></button><button class="ss-btn c ch ss-trainb" data-tn="10"><b>×10</b></button><button class="ss-btn c ch ss-trainb" data-tn="0"><b>MAX</b></button>'}</div>`
    { const st = o.querySelector('.ss-prof-stats'); st ? st.after(up) : o.querySelector('.ss-prof-main').append(up) }
    up.querySelectorAll('.ss-trainb').forEach(b => b.onclick = async () => { b.disabled = true; const r = await X.act('trainBulk', { key, n: +b.dataset.tn }); X.toast(r.error || r.msg, r.error ? undefined : 'ok'); if (!r.error) { closeProfile(); setTimeout(() => openProfile(key), 200) } else b.disabled = false })
    const tb = up.querySelector('.ss-train'); if (tb) tb.onclick = async () => { tb.disabled = true; const r = await X.act('train', { key }); if (!r.error) { closeProfile(); setTimeout(() => openProfile(key), 200) } else tb.disabled = false }
  }
  o.dataset.k = key
  o.querySelectorAll('[data-art]').forEach(b => b.onclick = () => { if (!b.classList.contains('on')) swapArt(key, b.dataset.art === '1', () => openProfile(key, formOn)) })
  o.querySelectorAll('[data-pform]').forEach(b => b.onclick = () => openProfile(key, b.dataset.pform === '1'))
  o.querySelector('.ss-prof-x').onclick = closeProfile
  o.querySelector('.ss-prof-bd').onclick = closeProfile
  o.querySelectorAll('.ss-slot').forEach(s => s.onclick = () => X.toast('Gear comes to Seven Stars next'))
}
// long-press (and right-click) on any card opens the profile; installed once, survives rerenders
let LPT = null, LPAT = 0
function installLongPress() {
  const cardOf = e => e.target.closest && e.target.closest('.sc[data-key]')
  const cancel = () => { if (LPT) { clearTimeout(LPT); LPT = null } }
  document.addEventListener('pointerdown', e => {
    if (!document.body.classList.contains('s7') || e.button === 2) return
    const el = cardOf(e); if (!el) return
    cancel(); LPT = setTimeout(() => { LPT = null; LPAT = Date.now(); el.classList.add('held'); setTimeout(() => el.classList.remove('held'), 300); openProfile(el.dataset.key) }, 420)
  }, true)
  for (const ev of ['pointerup', 'pointercancel', 'pointermove', 'scroll']) document.addEventListener(ev, cancel, true)
  // swallow only the click that the long-press itself produced: time-bounded, and never inside the popup
  document.addEventListener('click', e => {
    if (!LPAT || Date.now() - LPAT > 500) return
    LPAT = 0
    if (e.target.closest && e.target.closest('.ss-prof')) return
    e.stopPropagation(); e.preventDefault()
  }, true)
  document.addEventListener('contextmenu', e => { const el = cardOf(e); if (el && document.body.classList.contains('s7')) { e.preventDefault(); openProfile(el.dataset.key) } })
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeProfile() })
}

export function installS7(ctx) {
  X = ctx
  setTimeout(() => { try { applyPrefs() } catch { } }, 0)
  document.body.classList.add('s7')
  import('./fest-teaser.js?v=1').then(m => { if (m.teaserDue()) setTimeout(m.playTeaser, 400) }).catch(() => { })
  ctx.PAGES.home = hub
  shellNav()
  ctx.PAGES.team = squad
  ctx.PAGES.cards = fighters
  ctx.PAGES.story = story
  ctx.PAGES.summon = summon
  ctx.PAGES.battle = battles
  ctx.PAGES.boss = bossMode
  ctx.PAGES.deadzone = deadZone
  ctx.PAGES.climb = climbPage
  ctx.PAGES.ultra = ultraPage
  ctx.PAGES.chronicle = chronicle
  ctx.PAGES.arcs = arcsPage
  ctx.PAGES.shop = shop
  ctx.PAGES.missions = missions
  ctx.PAGES.sigtest = sigtest
  ctx.PAGES.top = el => topPage(el, { X, esc, turl, byId, squadCards, topBar, bottomNav })
  installLongPress()
}


// ================= PHASE 1: summon, shop, missions, menu =================
const ST7 = () => (X.ST && X.ST()) || {}
const claimable = () => (ST7().rewards || []).filter(r => r.done && !r.claimed).length
const freeReady = () => ((ST7().free || {}).charges || 0) > 0
// Summon + Shop pool. Cards with src ('story', later 'deadzone' / 'chronicle') are earned in their mode, never pulled or bought.
// cards featured on a banner that hasn't started yet stay out of the shop / standard pool until launch day
const unreleased = () => { const now = Date.now(), ids = new Set(); for (const b of (typeof BANNERS_ALL !== 'undefined' ? BANNERS_ALL : [])) if (b.starts && now < Date.parse(b.starts)) for (const id of b.feat || []) ids.add(id); return ids }
const pool = () => { const un = unreleased(); return [...new Map(Object.values(X.BYKEY).filter(c => c && c.key && S7_RARITY[c.r] && !c.src && !c.ban && !un.has(c.id)).map(c => [c.key, c])).values()] }
// Rates per banner. 10x on Shenron guarantees at least one Legendary or better.
const BANNERS = [
  { id: 'p2n', off: 1, starts: '2026-12-11T18:00:00Z', ends: '2026-12-18T18:00:00Z', pack: 'premium', name: 'SEVEN STARS FESTIVAL', tag: 'FESTIVAL · PART 1 · STEP-UP', sub: 'SUPREME Super Vegito (1%) · Legendary Super Buu (Gohan Absorbed) & Ultimate Gohan · 5th multi = Legendary, 10th = Super Vegito', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#ffb020', guarantee: true, stepup: true, feat: ['nx_vegito_super', 'nx_super_buu_gohan', 'nx_gohan_ultimate'], featRate: 60 },
  { id: 'g2a', off: 1, starts: '2026-12-20T00:00:00Z', pack: 'premium', name: 'GODS OF SAIYAN', tag: 'PART 2 · NEW ERA', sub: 'SUPREME tag: SSG Goku & SSG Vegeta (1%) · swap between them mid-fight · 10th multi = the tag', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#ff3a4a', guarantee: true, stepup: true, feat: ['nx_tag_ssg_gv'], featRate: 60 },
  { id: 'g2b', off: 1, starts: '2026-12-20T00:00:00Z', pack: 'premium', name: 'PRIMAL SAIYANS', tag: 'PART 2 · NEW ERA', sub: 'SUPREME tag: SSJ4 Goku & SSJ4 Vegeta (1%) · swap between them mid-fight · 10th multi = the tag', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#ff2a5a', guarantee: true, stepup: true, feat: ['nx_tag_ssj4_gv'], featRate: 60 },
  { id: 'p2t', off: 1, starts: '2026-12-20T00:00:00Z', ends: '2026-12-24T18:00:00Z', pack: 'premium', name: 'SEVEN STARS FESTIVAL', tag: 'FESTIVAL · PART 2 · STEP-UP', sub: 'SUPREME SSJ4 Goku (Daima) (1%) · Legendary Gomah & SSJ3 Vegeta (Daima) · Super Panzy · 5th multi = Legendary, 10th = SSJ4 Goku', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#ff3b3b', guarantee: true, stepup: true, feat: ['nx_goku_ssj4_daima', 'nx_gomah', 'nx_vegeta_ssj3_daima', 'nx_panzy'], featRate: 60 },
  { id: 'p3a', off: 1, starts: '2026-12-20T00:00:00Z', ends: '2027-01-01T18:00:00Z', pack: 'premium', name: 'SEVEN STARS FESTIVAL', tag: 'FESTIVAL · PART 3 · DUAL BANNER A', sub: 'SUPREME Gogeta Blue (1%) · Legendary Full Power Broly · Super Gamma 1 & 2 · 5th multi = Legendary, 10th = Gogeta Blue', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#2fb8ff', guarantee: true, stepup: true, feat: ['nx_gogeta_blue', 'nx_broly_fp', 'nx_gamma'], featRate: 60, dual: 'p3b' },
  { id: 'p3b', off: 1, starts: '2026-12-20T00:00:00Z', ends: '2027-01-01T18:00:00Z', pack: 'premium', name: 'SEVEN STARS FESTIVAL', tag: 'FESTIVAL · PART 3 · DUAL BANNER B', sub: 'SUPREME Beast Gohan (1%) · Legendary Orange Piccolo · Super Cell Max · 5th multi = Legendary, 10th = Beast Gohan', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#b07cff', guarantee: true, stepup: true, feat: ['nx_gohan_beast', 'nx_piccolo_orange', 'nx_cell_max'], featRate: 60, dual: 'p3a' },
  { id: 'my1', off: 1, starts: '2026-12-21T00:00:00Z', ends: '2027-01-04T18:00:00Z', pack: 'premium', name: 'THE LEGEND AWAKENS', tag: 'FIRST MYTHIC', sub: 'MYTHIC Super Saiyan Goku · the legend born on Namek', cost: 5000, rates: { R: 64, L: 30, M: 6 }, col: '#3ff0e0', guarantee: true, stepup: true, feat: ['nx_goku_ssj_namek_my'], featRate: 70 },
  { id: 'an1', starts: '2026-12-22T00:00:00Z', ends: '2027-01-12T18:00:00Z', pack: 'premium', name: 'ANNIVERSARY', tag: 'PART 1 · STEP-UP', sub: 'SUPREME Ultra Instinct Goku (1%) · MYTHIC Blue Evolved Vegeta · Super Belmod · 5th multi = Mythic Vegeta, 10th = Ultra Instinct Goku', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#7fb0ff', guarantee: true, stepup: true, feat: ['nx_goku_ui_anni', 'nx_vegeta_ssbe_my', 'nx_belmod'], featRate: 60 },
  { id: 'tb1', starts: '2026-12-22T00:00:00Z', ends: '2027-01-05T18:00:00Z', pack: 'premium', name: 'TEAM BARDOCK', tag: 'NEW · THE CREW BANNER', sub: 'Legendary Tora & Fasha · Super Borgos & Shugesh · every crew member makes the others stronger', cost: 5000, rates: { R: 64, L: 30, M: 6 }, col: '#ff5a3c', guarantee: true, stepup: true, feat: ['nx_tora', 'nx_fasha', 'nx_borgos', 'nx_shugesh'], featRate: 70 },
  { id: 'sh7', starts: '2026-12-21T00:00:00Z', ends: '2027-01-04T18:00:00Z', pack: 'premium', name: 'SUPER HERO', tag: 'NEW · LEGENDARY + SUPER', sub: 'Ultimate Gohan & Pan · a father and daughter who make each other unstoppable', cost: 5000, rates: { R: 64, L: 30, M: 6 }, col: '#4fb8ff', guarantee: true, stepup: true, feat: ['nx_gohan_ult_sh', 'nx_pan_sh'], featRate: 70 },
  { id: 'g6', off: 1, starts: '2026-12-21T00:00:00Z', ends: '2027-01-04T18:00:00Z', pack: 'premium', name: 'GODS OF DESTRUCTION', tag: 'GODS LEGENDARY BANNER', sub: 'Legendary Beerus (Battle of Gods) & SSB Kaioken Goku (ToP) · Whis copies for his Ascension · 5th multi = a featured Legendary', cost: 5000, rates: { R: 64, L: 30, M: 6 }, col: '#b06aff', guarantee: true, stepup: true, feat: ['nx_beerus_bog', 'nx_goku_ssbkk_top', 'nx_whis'], featRate: 70 },
  { id: 'd5', off: 1, starts: '2026-12-21T00:00:00Z', ends: '2027-01-04T18:00:00Z', pack: 'premium', name: 'DEMON REALM DUO', tag: 'DAIMA LEGENDARY BANNER', sub: 'Legendary SSJ3 Mini Goku & SSJ3 Mini Vegeta (Daima) · 5th multi = a featured Legendary', cost: 5000, rates: { R: 64, L: 30, M: 6 }, col: '#8a5cff', guarantee: true, stepup: true, feat: ['nx_goku_ssj3_mini', 'nx_vegeta_ssj3_mini'], featRate: 70 },
  { id: 'p4a', off: 1, starts: '2026-12-21T00:00:00Z', ends: '2027-01-04T18:00:00Z', pack: 'premium', name: 'POTARA & RAGE', tag: 'DUAL SUPREME · BANNER A', sub: 'SUPREME Vegito Blue (1%) · Super Gogeta (DBS Broly) · Legendary Kefla · 5th multi = Legendary, 10th = Vegito Blue', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#ff3a4a', guarantee: true, stepup: true, feat: ['nx_vegito_blue', 'nx_gogeta_base', 'nx_kefla_ssj2'], featRate: 60, dual: 'p4b' },
  { id: 'p4b', off: 1, starts: '2026-12-21T00:00:00Z', ends: '2027-01-04T18:00:00Z', pack: 'premium', name: 'POTARA & RAGE', tag: 'DUAL SUPREME · BANNER B', sub: 'SUPREME Broly (1%) · Super Janemba · Legendary Full Power Broly · 5th multi = Legendary, 10th = Broly', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#2f8cff', guarantee: true, stepup: true, feat: ['nx_broly_z', 'nx_janemba', 'nx_broly_fp'], featRate: 60, dual: 'p4a' },
  { id: 'allstars', off: 1, starts: '2026-12-21T00:00:00Z', pack: 'premium', name: 'ALL STARS', tag: 'EVERY FIGHTER', sub: 'Every released banner fighter can drop here, every Supreme included (event rewards excluded)', cost: 5000, rates: { X: 1, M: 5, L: 30, R: 64 }, col: '#7df9ff', guarantee: true, all: 1, featRate: 0,
    get feat() { try { const un = unreleased(); return [...new Set(Object.values(X.BYKEY).filter(c => c && c.id && S7_RARITY[c.r] && !un.has(c.id) && !c.src && !(c.cat || []).some(t => t === 'Chronicle Break' || t === 'What If')).map(c => c.id))] } catch { return [] } } },
  { id: 'g3h', off: 1, starts: '2026-12-21T00:00:00Z', pack: 'premium', name: 'LAST HOPE', tag: 'PART 2 · Z WARRIORS', sub: 'Legendary Future Gohan, Super Vegeta, SSJ2 Kefla (rate up) · Super Hellfighter 17, Piccolo (Kami), SSJ2 Goku · 5th multi = a featured Legendary', cost: 5000, rates: { R: 64, L: 30, M: 6 }, col: '#ffd84a', guarantee: true, stepup: true, feat: ['nx_gohan_future_ssj', 'nx_vegeta_super_cell', 'nx_kefla_ssj2', 'nx_android17_hell', 'nx_piccolo_kami', 'nx_goku_ssj2_buu'], featRate: 60 },
  { id: 'g3z', off: 1, starts: '2026-12-21T00:00:00Z', pack: 'premium', name: 'INFINITE ZAMASU', tag: 'PART 2 · FUTURE IN RUINS', sub: 'Legendary Merged Zamasu (rate up) · Super Mai · 5th multi = Merged Zamasu', cost: 5000, rates: { R: 64, L: 30, M: 6 }, col: '#7dffb0', guarantee: true, stepup: true, feat: ['nx_zamasu_merged', 'nx_mai'], featRate: 60 },
  { id: 'g3c', off: 1, starts: '2026-12-21T00:00:00Z', pack: 'premium', name: 'EMPEROR OF THE COLD', tag: 'PART 2 · NEW ERA', sub: 'Legendary Final Form Cooler (rate up) · Super Thouser · 5th multi = Cooler', cost: 5000, rates: { R: 64, L: 30, M: 6 }, col: '#ffd23a', guarantee: true, stepup: true, feat: ['nx_cooler_ff', 'nx_thouser'], featRate: 60 },
  { id: 'p2s', ends: '2027-01-02T00:00:00Z', pack: 'premium', name: 'HOME FOR THE HOLIDAYS', tag: 'FAMILY BANNER', sub: "Super Goku's Family · the Son family together at last", cost: 5000, rates: { R: 70, L: 30 }, col: '#ff6a3a', feat: ['nx_goku_family'], featRate: 60 },
  { id: 'p2r', off: 1, starts: '2026-12-21T18:00:00Z', pack: 'premium', name: 'TOURNAMENT OF DESTROYERS', tag: 'UNIVERSE 6 BANNER', sub: 'Super Vados & Champa + Super Max Power Roshi', cost: 5000, rates: { R: 70, L: 30 }, col: '#4fe08a', feat: ['nx_vados', 'nx_champa', 'nx_roshi_max'], featRate: 60 },
  { id: 'p2q', off: 1, starts: '2026-12-14T18:00:00Z', pack: 'premium', name: 'LIMIT BREAKER', tag: 'DUAL BANNER · NEW', sub: 'Legendary SSB Kaioken ×20 Goku + Super Golden Frieza (Return From Hell)', cost: 5000, rates: { R: 65, L: 30, M: 5 }, col: '#c04aff', guarantee: true, feat: ['nx_goku_ssb_kaioken', 'nx_frieza_golden_hell'], featRate: 50 },
  { id: 'p2p', off: 1, pack: 'premium', name: 'RAGE OF A LOST FUTURE', tag: 'DUAL BANNER · NEW', sub: 'Legendary Future Trunks (Rage) + Super Trunks (Bojack Unbound)', cost: 5000, rates: { R: 65, L: 30, M: 5 }, col: '#ffd23a', guarantee: true, feat: ['nx_trunks_future_rage', 'nx_trunks_bojack'], featRate: 50 },
  { id: 'p2o', off: 1, pack: 'premium', name: 'BLOOD RIVALS', tag: 'DUAL BANNER', sub: 'Legendary SSJ2 Goku vs Majin Vegeta + Super SSJ Kid Trunks', cost: 5000, rates: { R: 65, L: 30, M: 5 }, col: '#3a8cff', guarantee: true, feat: ['nx_goku_vegeta_rivals', 'nx_trunks_kid_ssj'], featRate: 50 },
  { id: 'p2m', off: 1, pack: 'premium', name: 'TAG TEAM RUSH', tag: 'DOUBLE TAG BANNER', sub: 'Super Trunks & Goten (Super Hero) and Future Trunks & Goku', cost: 5000, rates: { R: 70, L: 30 }, col: '#ffd23f', feat: ['nx_trunks_goten_sh', 'nx_trunks_goku_future'], featRate: 60 },
  { id: 'p2l', off: 1, pack: 'premium', name: 'UNDYING', tag: 'REGENERATION BANNER', sub: 'Super Buuhan, King Piccolo & Metal Cooler · Regeneration', cost: 5000, rates: { R: 70, L: 30 }, col: '#ff6fa8', feat: ['nx_buuhan_absorbed', 'nx_king_piccolo', 'nx_metal_cooler'], featRate: 60 },
  { id: 'p2k', off: 1, ends: '2026-12-10T00:00:00Z', pack: 'premium', name: 'FUSION FRENZY', tag: 'FUSION BANNER', sub: 'Super Gogeta, Gotenks & Fat Gotenks · all base-form fusions', cost: 5000, rates: { R: 70, L: 30 }, col: '#b07cff', feat: ['nx_gogeta_base', 'nx_gotenks_base', 'nx_gotenks_fat'], featRate: 60 },
  { id: 'p2j', off: 1, pack: 'premium', name: 'THE FINAL THREE', tag: 'DOUBLE SUPREME · PART 2', sub: 'SUPREME Mastered UI Goku + SUPREME The Final Three (1%) · Legendary Jiren, Toppo, Kefla & Blue Evolved Vegeta', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#c9b8ff', guarantee: true, feat: ['nx_goku_mui', 'nx_final_three', 'nx_jiren_lb', 'nx_toppo_god', 'nx_kefla', 'nx_vegeta_ssbe', 'nx_android18_top', 'nx_roshi_top', 'nx_krillin_top'], featRate: 50 },
  { id: 'p2i', off: 1, pack: 'premium', name: 'PRIDE OF GT', tag: 'GT BANNER', sub: 'Legendary SSJ4 Vegeta + Super Support Pan', cost: 5000, rates: { R: 65, L: 30, M: 5 }, col: '#3a8cff', guarantee: true, feat: ['nx_vegeta_ssj4', 'nx_pan_gt_super'], featRate: 50 },
  { id: 'p2h', off: 1, pack: 'premium', name: 'TOURNAMENT OF POWER', tag: 'SUPREME · PART 1', sub: 'SUPREME Ultra Instinct -Sign- Goku (1%) + Legendary Jiren & SSB Vegeta', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#9fc8ff', guarantee: true, feat: ['nx_goku_ui_sign', 'nx_jiren_fp', 'nx_vegeta_ssb_top', 'nx_frieza_golden_top', 'nx_android17_top', 'nx_toppo', 'nx_gohan_top', 'nx_hit_top', 'nx_kale_berserk', 'nx_dyspo', 'nx_caulifla', 'nx_goku_top'], featRate: 50 },
  { id: 'p2g', off: 1, pack: 'premium', name: 'HELL FIGHTERS', tag: 'POWERFUL OPPONENT BANNER', sub: 'Legendary Super 17 & Android 13 + Super Bojack', cost: 5000, rates: { R: 65, L: 30, M: 5 }, col: '#ff3a4a', guarantee: true, feat: ['nx_super17', 'nx_android13', 'nx_bojack_unbound'], featRate: 50 },
  { id: 'p2f', off: 1, pack: 'premium', name: 'ZERO MORTALS', tag: 'DUAL BANNER · FUTURE', sub: 'Legendary Goku Black + Super Supports: Future Trunks & Zamasu', cost: 5000, rates: { R: 65, L: 30, M: 5 }, col: '#ff4ad8', guarantee: true, feat: ['nx_goku_black', 'nx_trunks_future_sword', 'nx_zamasu'], featRate: 50 },
  { id: 'p2e', off: 1, pack: 'premium', name: 'FUSION REBORN', tag: 'DUAL BANNER · SUPREME · MOVIE', sub: 'SUPREME Super Gogeta (1%) + Legendary SSJ2 Gohan (Bojack Unbound)', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#4fb8ff', guarantee: true, feat: ['nx_gogeta_super', 'nx_gohan_ssj2_bojack'], featRate: 50 },
  { id: 'p2d', off: 1, pack: 'premium', name: 'WRATH OF THE DRAGON', tag: 'SUPREME · MOVIE', sub: 'SUPREME SSJ3 Goku (1%) + Super Hirudegarn', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#ffc21a', guarantee: true, feat: ['nx_goku_ssj3_dragon', 'nx_hirudegarn_super'], featRate: 50 },
  { id: 'p2c', off: 1, pack: 'premium', name: 'EMPEROR & PERFECTION', tag: 'DUAL BANNER · NEW', sub: 'New Supers: 100% Full Power Frieza + Perfect Cell · Warrior First Form Cell', cost: 5000, rates: { R: 65, L: 30, M: 5 }, col: '#a64dff', guarantee: true, feat: ['nx_frieza_100', 'nx_cell_perfect', 'nx_cell_absorb'], featRate: 50 },
  { id: 'p2b', off: 1, pack: 'premium', name: 'FUSION OF THE DRAGON', tag: 'FIRST SUPREME', sub: 'SUPREME Super Saiyan 4 Gogeta (1%) + Warrior Red Shenron', cost: 5000, rates: { X: 1, R: 64, L: 30, M: 5 }, col: '#ff2a3a', guarantee: true, feat: ['nx_gogeta_ssj4', 'nx_shenron_red'], featRate: 50 },
  { id: 'p2a', off: 1, pack: 'premium', name: 'SAIYAN PRIDE', tag: 'PART 2 · NEW', sub: 'New Super fighters: Kaioken Goku, SSJ Goku (Yardrat), Vegeta (DBS Broly)', cost: 5000, rates: { R: 65, L: 30, M: 5 }, col: '#ff5a3c', guarantee: true, feat: ['nx_goku_kaioken', 'nx_goku_yardrat', 'nx_vegeta_dbs'], featRate: 50 },
  { id: 'standard', off: 1, name: 'DRAGON SUMMON', tag: 'STANDARD', sub: 'Every fighter in Seven Stars', cost: 1500, rates: { R: 82, L: 15, M: 3 }, col: '#2fb8ff' },
  { id: 'premium', off: 1, name: 'SHENRON SUMMON', tag: 'BOOSTED RATES', sub: 'Boosted Super & Legendary rates', cost: 5000, rates: { R: 65, L: 30, M: 5 }, col: '#ffc83a', guarantee: true },
]
const cost10 = b => Math.round(b.cost * 10 * .9)
// PITY: every banner counts pulls toward its top rarity. Hit the limit without one and the next pull is a
// guaranteed FEATURED card of that rarity. Saved on the account (profile.s7pity) so it follows you across devices.
// timed banners: { starts, ends } ISO. localStorage s7-festpreview=on shows them early (testing only).
const BANNERS_ALL = BANNERS.slice()
const tLive = o => !o.off && (!o.starts || Date.now() >= Date.parse(o.starts) || (() => { try { return localStorage.getItem('s7-festpreview') === 'on' } catch { return false } })()) && (!o.ends || Date.now() < Date.parse(o.ends))
// DAILY RERUN: one past banner comes back each day (changes at midnight UK), picked in a fixed shuffle
const pastBanners = () => { const now = Date.now(); return BANNERS_ALL.filter(b => (b.feat || []).length && !b.all && ((b.ends && now >= Date.parse(b.ends)) || (b.off && b.starts && now >= Date.parse(b.starts)))) }
let RR = null
const RERUNS = false // daily rerun off since 2026-12-22, set true to bring it back
function rerunBanner() { if (!RERUNS) return null; const d = Math.floor(Date.now() / 864e5); if (RR && RR.day === d) return RR; const P = pastBanners(); if (!P.length) return null
  const o = P[(d * 7919) % P.length]; RR = { ...o, id: 'rr-' + o.id, day: d, rerun: 1, off: 0, starts: null, ends: new Date((d + 1) * 864e5).toISOString(), tag: 'DAILY RERUN · ENDS AT MIDNIGHT' }; return RR }
function syncBanners() { const rr = rerunBanner(), L = [...BANNERS_ALL.filter(tLive), ...(rr ? [rr] : [])]; if (!L.length) L.push(BANNERS_ALL.find(b => b.id === 'sh7')); /* the summon page needs at least one banner */ if (L.length !== BANNERS.length || L.some((b, i) => b !== BANNERS[i])) BANNERS.splice(0, BANNERS.length, ...L) }
syncBanners()
const PITY_AT = { X: 150, M: 60, L: 30 }
const pityTop = b => ['X', 'M', 'L'].find(r => b.rates[r]) || 'L'
const pityState = () => { const P = window.AUT_ENGINE?.save?.profile; return P ? (P.s7pity || (P.s7pity = {})) : {} }
const pityLeft = b => PITY_AT[pityTop(b)] - (pityState()[b.id] || 0)
function rollKeys(b, n) {
  // only cards the engine lets a pack give (Dead Zone / story rewards are earned, not pulled; rolling one used to abort the rest of a 10x)
  const okPull = c => c && !deadZoneReward(c) && !c.arcReward && !c.src
  const FT = (b.feat || []).map(id => Object.values(X.BYKEY).find(c => c?.id === id)).filter(okPull)
  const P0 = (b.all ? FT : [...pool(), ...FT]).filter(okPull), by = r => P0.filter(c => c.r === r)
  const one = (floor) => { let t = Math.random() * 100, r = 'R'; for (const k of ['X', 'M', 'L', 'R']) { if ((t -= b.rates[k] || 0) < 0) { r = k; break } } if (floor && r === 'R') r = 'L'; const fr = FT.filter(c => c.r === r); if (fr.length && Math.random() * 100 < (b.featRate || 0)) return fr[Math.floor(Math.random() * fr.length)].key; const L = by(r).length ? by(r) : P0; return L[Math.floor(Math.random() * L.length)].key }
  const top = pityTop(b), PS = pityState(), topFeat = FT.filter(c => c.r === top)
  const out = Array.from({ length: n }, () => { let k = (PS[b.id] || 0) + 1 >= PITY_AT[top] && topFeat.length ? topFeat[Math.floor(Math.random() * topFeat.length)].key : one(false)
    PS[b.id] = X.BYKEY[k].r === top || (top !== 'X' && X.BYKEY[k].r === 'X') ? 0 : (PS[b.id] || 0) + 1; return k })
  if (b.guarantee && n === 10 && !out.some(k => X.BYKEY[k].r !== 'R')) out[9] = one(true)
  // STEP-UP: every 5th multi has a featured Legendary, every 10th has the featured Supreme
  if (b.stepup && n === 10) { const sk = 'su_' + b.id, step = (PS[sk] || 0) + 1; PS[sk] = step % 10
    const want = step % 10 === 0 ? 'X' : step % 5 === 0 ? 'M' : null, fw = FT.filter(c => c.r === want)
    if (want && fw.length && !out.some(k => X.BYKEY[k].r === want && FT.includes(X.BYKEY[k]))) { out[9] = fw[Math.floor(Math.random() * fw.length)].key; if (want === 'X') PS[b.id] = 0 } }
  return out
}
let PULLING = false
async function pull(b, n, free) {
  if (PULLING) return; PULLING = true
  try {
    const r0 = free ? await X.act('freePack') : await X.act('buyPack', { pack: b.pack || b.id, count: n })
    if (r0.error) return
    const keys = rollKeys(b, n), res = []
    for (let k of keys) {
      // a rejected card used to end the whole multi early (3-5 cards from a 10x): reroll it instead
      let r, before, had, dia0
      for (let t = 0; t < 4; t++) { before = X.P().club.cards[k]; had = !!before; dia0 = before ? Math.min(7, before.dia || 3) : 0
        r = await X.act('openPack', { pack: b.pack || b.id, keys: [k] }); if (!r.error || /No unopened/.test(r.error)) break; console.warn('pull reroll', k, r.error); k = rollKeys(b, 1)[0] }
      if (r.error) break
      const now = X.P().club.cards[k]
      res.push({ c: X.eff(X.BYKEY[k]), isNew: !had, star: had && Math.min(7, now.dia || 3) > dia0, dia: Math.min(7, now.dia || 3) })
    }
    if (['p2n', 'p2t', 'p3a', 'p3b'].includes(b.id) && !free) await X.act('s7festEarn', { n: n === 10 ? 12 : 1 })
    window.AUT_ENGINE?.persist?.(true)
    if (res.length) reveal(res, b, n)
  } finally { PULLING = false }
}
// Pull reveal v2: the Dragon Balls gather into a pillar whose colour climbs to the best rarity (blue >
// gold > pink > crimson, cracking at each step), the cards deal face-down, Warriors flip themselves,
// Super and up wait for a tap, and Legendary / Supreme get a full letterbox walkout before landing.
const RORD = ['R', 'L', 'M', 'X'], RCOL = { R: '#3fb6ff', L: '#ffc83a', M: '#ff5ad1', X: '#ff2a3a', Y: '#3ff0e0' }
const wait = ms => new Promise(r => setTimeout(r, ms))
// cinematic summons (summon-fx.js): off with FX OFF, reduced motion or quick summons, which keep the simple Dragon Ball version
const cineOn = () => fxPref() !== 'off' && PREF('s7-motion', 'full') !== 'reduced' && PREF('s7-quicksum', 'off') !== 'on'
let WARMED = false
function warmSummons() { if (WARMED || !cineOn()) return; WARMED = true; setTimeout(() => { try { sumEngine()?.warm(['promise', ...SCENE_NAMES]) } catch { } }, 900) } // scenes compile in the background while the banner is on screen
if (window.AUT_NEXT) setTimeout(() => { try { warmSummons() } catch { } }, 5000)
function reveal(res, b, n) {
  const cine = cineOn(), plan = cine ? planSummon(res.map(x => ({ r: x.c.r, myth: !!x.c.myth, isNew: x.isNew }))) : null
  const mask = x => plan && !plan.show && (x.c.r === 'M' || x.c.r === 'X') // no moment gave it away: the back poses as a Super until it is tapped
  const best = RORD.slice().reverse().find(r => res.some(x => x.c.r === r)) || 'R', bi = RORD.indexOf(best)
  const o = document.createElement('div'); o.className = 's7-pull2 r-' + best + (res.length > 1 ? ' multi' : ' single'); o.style.setProperty('--pc', RCOL.R)
  o.innerHTML = `<div class="p2-bg"></div><i class="p2-vig"></i>
    <div class="p2-orbs">${Array.from({ length: 7 }, (_, i) => `<i style="--a:${i * 51.43}deg"><b>${'★'.repeat(i + 1)}</b></i>`).join('')}</div>
    <div class="p2-pillar"><i></i><i></i></div><div class="p2-crack"></div><div class="p2-flash"></div>
    <div class="p2-grid"></div>
    <div class="p2-hint"></div>
    <div class="p2-act"><button class="ss-btn c ch p2-all"><b>REVEAL ALL</b></button><button class="ss-btn c ch p2-again"><b>SUMMON AGAIN</b><small>${n === 10 ? 'x10 · ' + cost10(b).toLocaleString() : b.cost.toLocaleString()} COINS</small></button><button class="ss-btn y ch p2-done"><b>DONE</b></button></div>
    <button class="p2-skip">SKIP ›</button>`
  document.body.append(o)
  const q = s => o.querySelector(s), grid = q('.p2-grid'), hint = q('.p2-hint')
  let skip = false, closed = false
  const setCol = r => o.style.setProperty('--pc', RCOL[r])
  const flash = (str = .8) => { const f = q('.p2-flash'); f.style.setProperty('--fs', str); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go') }
  const shake = () => { o.classList.remove('shk'); void o.offsetWidth; o.classList.add('shk') }
  // cards: face-down shells, each holding its real face
  const cells = res.map((x, i) => { const d = document.createElement('div'); d.className = 'p2-c r-' + (mask(x) ? 'L' : x.c.r); d.style.setProperty('--i', i); d.style.setProperty('--rc', RCOL[mask(x) ? 'L' : x.c.r] || '#fff')
    d.innerHTML = `<div class="p2-in"><div class="p2-back"><i class="p2-db"><b>★</b></i><span>${x.c.r === 'R' ? '' : (!mask(x) && x.c.myth ? 'MYTHIC' : S7_RARITY[mask(x) ? 'L' : x.c.r] || '')}</span></div><div class="p2-face">${sCard(x.c, { key: false })}<span class="pl-tag ${x.isNew ? 'new' : 'dup'}">${x.isNew ? 'NEW' : x.star ? '★ +1 · ' + x.dia + '★' : 'COPY +1'}</span></div></div>`
    grid.append(d); return d })
  const unmask = d => { const x = res[cells.indexOf(d)]; if (!mask(x) || d.dataset.un) return; d.dataset.un = 1; d.classList.replace('r-L', 'r-' + x.c.r); d.style.setProperty('--rc', RCOL[x.c.myth ? 'Y' : x.c.r]); d.querySelector('.p2-back span').textContent = x.c.myth ? 'MYTHIC' : S7_RARITY[x.c.r] || '' }
  const flip = (d, big) => { if (d.classList.contains('open')) return; unmask(d); d.classList.add('open'); const fi = d.querySelector('img.sc-img'); if (fi) drawFace(fi, d.offsetWidth); if (big) { d.classList.add('burst'); shake() } }
  const allOpen = () => cells.every(d => d.classList.contains('open'))
  const finishUI = () => { o.classList.add('done'); hint.textContent = '' }
  const revealAll = () => { skip = true; o.classList.add('dealt', 'tease-done'); cells.forEach(d => flip(d)); finishUI() }
  let film = null; q('.p2-skip').onclick = () => film ? film.skip() : revealAll(); q('.p2-all').onclick = revealAll
  if (PREF('s7-quicksum', 'off') === 'on') setTimeout(revealAll, 60) // QUICK SUMMONS setting
  q('.p2-done').onclick = () => { closed = true; o.classList.add('out'); setTimeout(() => o.remove(), 240); X.rerender() }
  q('.p2-again').onclick = () => { closed = true; o.remove(); pull(b, n, false) }
  ;(async () => {
    // 0) cinematic: an opener, then any moments this pull earned. SKIP jumps to the cards, SKIP again flips them all
    let played = false
    if (cine) { const box = document.createElement('div'); box.className = 'p2-cine'; o.append(box); o.classList.add('gather')
      const vol = localStorage.getItem('aut-sfx') === 'off' ? 0 : +PREF('s7-vol', 100) / 100
      film = playSummon(box, plan, { vol, weak: weakDevice(), still: PREF('s7-shake', 'on') === 'off', onScene: () => { o.classList.add('film'); document.documentElement.classList.add('s7-film') } }); played = await film.done; film = null; o.classList.remove('film'); document.documentElement.classList.remove('s7-film'); if (closed) return
      if (played) { o.classList.add('gather', 'pillar'); setCol(plan.show ? (res.some(x => x.c.myth) && best !== 'X' ? 'Y' : best) : 'R'); if (plan.show && (best === 'X' || res.some(x => x.c.myth))) o.classList.add('ink'); box.classList.add('out'); setTimeout(() => box.remove(), 420) } else box.remove() }
    if (!played) {
    // 1) the Dragon Balls orbit, then slam together
    await wait(900); if (skip) return
    o.classList.add('gather'); await wait(520); if (skip) return
    o.classList.add('pillar'); flash(.6); try { X.sfx && X.sfx('crack') } catch { }
    // 2) the pillar climbs the rarity ladder: every step up cracks the screen
    for (let k = 1; k <= bi; k++) { await wait(k === 1 ? 750 : 650); if (skip) return
      setCol(RORD[k]); o.classList.add('up'); flash(.9); shake(); setTimeout(() => o.classList.remove('up'), 400)
      if (RORD[k] === 'X') o.classList.add('ink') }
    if (res.some(x => x.c.myth)) { await wait(650); if (skip) return; setCol('Y'); o.classList.add('up', 'ink', 'myth'); flash(1); shake(); setTimeout(() => o.classList.remove('up'), 400) }
    await wait(800); if (skip) return
    }
    // 3) deal
    o.classList.add('tease-done', 'dealt'); await wait(420 + cells.length * 60); if (skip) return
    // 4) Warriors flip themselves in a cascade
    for (const [i, d] of cells.entries()) if (res[i].c.r === 'R') { flip(d); await wait(90); if (skip) return }
    // 5) the rest wait for a tap
    const pending = () => cells.filter(d => !d.classList.contains('open'))
    if (pending().length) hint.innerHTML = '<b>TAP</b> A GLOWING CARD TO REVEAL'
    cells.forEach((d, i) => { const r = res[i].c.r; if (r === 'R') return
      d.onclick = async () => { if (d.classList.contains('open') || d.dataset.busy) return; d.dataset.busy = 1
        if (r === 'M' || r === 'X') { d.classList.add('charge'); await wait(450); if (mask(res[i]) && !d.dataset.un) { unmask(d); flash(.6); shake(); try { X.sfx && X.sfx('crack') } catch { } await wait(520) } await walkout(res[i].c) ; if (closed) return }
        else { d.classList.add('charge'); await wait(300) }
        d.classList.remove('charge'); flip(d, true); flash(r === 'L' ? .4 : .7)
        if (!pending().length) finishUI() } })
    if (!pending().length) finishUI()
  })()
}
window.__s7reveal = ids => reveal(ids.map((id, i) => ({ c: X.eff ? X.eff(byId(id)) : byId(id), isNew: i % 2 === 0, star: false, dia: 3 })), BANNERS[0], ids.length)
// Legendary / Supreme walkout: letterbox, slanted art panel, rarity stamp, the name wipes in
function walkout(c) { return new Promise(res => {
  const r = c.myth ? 'Y' : c.r, col = RCOL[r], I = c.intro || {}
  const w = document.createElement('div'); w.className = 'p2-wo r-' + r; w.style.setProperty('--c1', col); w.style.setProperty('--c2', r === 'Y' ? '#ffd23a' : r === 'X' ? (I.col2 || '#fff') : '#fff3c8')
  const nm = String(c.name || '').toUpperCase()
  w.innerHTML = `${r === 'X' || r === 'Y' ? '<i class="supi-ink a"></i><i class="supi-ink b"></i><i class="supi-ink c"></i>' : ''}${r === 'Y' ? '<i class="my-halo"></i><i class="my-halo b"></i><i class="my-stars"></i><i class="my-stamp">◆ MYTHIC ◆</i>' : ''}
    <div class="sc2-bg"><i class="sc2-grad"></i><div class="sc2-type a">${(nm + ' · ').repeat(6)}</div><div class="sc2-type b">${(nm + ' · ').repeat(6)}</div></div>
    <div class="sc2-panel"><div class="sc2-art" style="background-image:url('${hurl(c.url)}');background-position:50% ${(c.fy ?? .3) * 100}%"></div><i class="sc2-sweep"></i><i class="sc2-edge"></i></div>
    <div class="sc2-copy"><div class="sc2-tag"><i></i><span>${r === 'Y' ? 'MYTHIC PULL' : r === 'X' ? 'SUPREME PULL' : 'LEGENDARY PULL'}</span></div><div class="sc2-name"><b>${nm}</b></div><div class="sc2-ver">${c.ver || ''}</div><div class="sc2-rule"></div>${(r === 'X' || r === 'Y') && I.line ? `<div class="sc2-line">${I.line}</div>` : ''}</div>
    <i class="sc2-bar t"></i><i class="sc2-bar b"></i><i class="sc2-flash"></i><div class="p2-wo-tap">TAP</div>`
  document.body.append(w)
  let gone = false; const done = () => { if (gone) return; gone = true; w.classList.add('out'); setTimeout(() => { w.remove(); res() }, 300) }
  setTimeout(() => w.onclick = done, 900); setTimeout(done, r === 'Y' ? 5600 : r === 'X' ? 4200 : 3000)
}) }
// Summon: banner list on the left, one big living showcase in the middle (featured fighters rotate
// with a slow push-in, god rays, drifting Dragon Balls), pull buttons bottom right.
// Add banners to BANNERS with { feat: [ids], art?: url } and they appear here automatically.
let SBAN = 0, SROT = null
function summon(el) {
  el.classList.add('ss-page', 'ss-summon-page', 'sm5p')
  const P0 = pool(), coins = X.P().coins
  const featOf = b => { if (b.all) { const un = unreleased(); return [...new Map(Object.values(X.BYKEY).filter(c => c && c.r === 'X' && c.next && !c.src && !un.has(c.id)).map(c => [c.id, c])).values()].sort((p, q) => (p.tierRank || 999) - (q.tierRank || 999)).slice(0, 5).map(c => X.eff(c)) }; const f = (b.feat || []).map(byId).filter(Boolean); return (f.length ? f : P0.filter(c => c.r === (b.id === 'premium' ? 'M' : 'L')).slice(0, 4)).map(c => X.eff(c)) }
  syncBanners(); if (SBAN >= BANNERS.length) SBAN = 0
  const B = BANNERS[SBAN], F = featOf(B)
  el.innerHTML = `${topBar('SUMMON')}
    <section class="sm5" style="--bc:${B.col}">
      <div class="sm5-amb" style="background-image:url('${F[0] ? turl(F[0].url) : ''}')"></div>
      <div class="sm5-art">${F.map((c, k) => `<i data-k="${k}" class="${k ? '' : 'on'}" style="background-image:url('${hurl(c.url)}')"></i>`).join('')}</div><i class="sm5-shade"></i><i class="sm5-sweep"></i>
      <div class="sm5-info"><span class="sm5-tag">${B.tag || 'SUMMON'}</span><h2>${B.name}</h2><p>${B.sub}</p>${['p2t', 'p3a', 'p3b', 'an1'].includes(B.id) ? '<button class="tr-trbtn" data-trailer>▶ WATCH TRAILER</button>' : ''}
        <div class="sm5-who"><small>${B.all ? 'IN THIS BANNER' : B.feat ? 'RATE UP FIGHTERS' : 'TOP FIGHTERS'}</small><div class="sm5-faces">${F.slice(0, 5).map((c, k) => `<button class="sm5-face ${k ? '' : 'on'}" data-k="${k}" style="--cc:${B.col}"><i style="background-image:url('${turl(c.url)}')"></i></button>`).join('')}</div>
        <div class="sm5-name"><b>${esc(F[0]?.name || '')}</b><small>${esc(F[0]?.ver || '')}</small></div></div></div>
      <div class="sm5-cardwrap"><div class="sm5-card">${F.map((c, k) => `<div class="sm5-cv ${k ? '' : 'on'}" data-k="${k}">${sCard(c, { w: '100%' })}</div>`).join('')}<i class="sm5-glare"></i></div>${B.feat && !B.all ? '<span class="sm5-up">RATE UP</span>' : ''}</div>
      <aside class="sm3-pull">
        <div class="sm3-rates">${['X', 'M', 'L', 'R'].filter(r => B.rates[r]).map(r => `<div class="r-${r}"><small>${RNAME[r]}</small><b>${B.rates[r]}%</b></div>`).join('')}</div>
        ${B.feat && !B.all ? `<div class="sm3-line">Featured fighters take ${B.featRate || 0}% of Super pulls</div>` : ''}
        ${B.guarantee ? '<div class="sm3-line">x10 guarantees a Super or better</div>' : ''}
        <div class="sm5-balls" title="Pity progress">${Array.from({ length: 7 }, (_, k) => `<i class="${k < Math.floor((1 - pityLeft(B) / PITY_AT[pityTop(B)]) * 7) ? 'lit' : ''}"><b>${'★'.repeat(k + 1)}</b></i>`).join('')}</div><div class="sm3-pity"><span>PITY</span><b>${pityLeft(B)}</b><small>pulls until a guaranteed featured ${RNAME[pityTop(B)] || ''}${B.stepup ? ` · STEP ${(pityState()['su_' + B.id] || 0) + 1}/10 → ${((pityState()['su_' + B.id] || 0) + 1) % 5 === 0 ? (((pityState()['su_' + B.id] || 0) + 1) % 10 === 0 ? 'SUPREME GUARANTEED' : 'LEGENDARY GUARANTEED') : 'next guarantee on multi ' + (Math.floor((pityState()['su_' + B.id] || 0) / 5) * 5 + 5)}` : ''}${B.ends ? ' · ends in ' + cdown(Date.parse(B.ends) - Date.now()) : ''}</small><i style="--p:${Math.round((1 - pityLeft(B) / PITY_AT[pityTop(B)]) * 100)}%"></i></div>
        <button class="sm3-btn x1" data-n="1" ${coins < B.cost ? 'disabled' : ''}><b>SUMMON x1</b><small>${B.cost.toLocaleString()} COINS</small></button>
        <button class="sm3-btn x10" data-n="10" ${coins < cost10(B) ? 'disabled' : ''}><b>SUMMON x10</b><small>${cost10(B).toLocaleString()} COINS · 10% OFF</small></button>
        ${freeReady() ? `<button class="sm3-free" data-free>FREE SUMMON · ${ST7().free.charges} READY</button>` : '<div class="sm3-line dim">Free summon every 12 hours</div>'}
      </aside>
    </section>
    <nav class="sm5-tabs">${BANNERS.map((b, i) => { const f = featOf(b)[0]
      return `<button class="sm5-tab ${i === SBAN ? 'on' : ''}" data-ban="${i}" style="--bc:${b.col}"><i style="background-image:url('${f ? turl(f.url) : ''}')"></i><b>${b.name}</b><small>${b.tag || b.sub}</small></button>` }).join('')}</nav>
    <div class="ss-vig"></div>${bottomNav('summon')}`
  kiShop(el); el.querySelector('.ki-open')?.classList.add('ki-sum')
  el.querySelectorAll('[data-ban]').forEach(t => t.onclick = () => { SBAN = +t.dataset.ban; X.rerender() })
  el.querySelectorAll('[data-n]').forEach(bt => bt.onclick = () => pull(B, +bt.dataset.n, false))
  const fb = el.querySelector('[data-free]'); if (fb) fb.onclick = () => pull(BANNERS[0], 1, true)
  warmSummons()
  el.querySelector('[data-trailer]')?.addEventListener('click', () => (B.id === 'an1' ? playAnni : /^p3/.test(B.id) ? playTrailer3 : playTrailer)(g => X.go(g)))
  { const tb = el.querySelector('.sm5-tabs'); if (tb) { // banner strip: wheel, drag and arrows scroll it sideways
    tb.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); tb.scrollLeft += e.deltaY * 1.4 } }, { passive: false })
    let dx = null, sl = 0, moved = 0
    tb.addEventListener('pointerdown', e => { dx = e.clientX; sl = tb.scrollLeft; moved = 0 })
    removeEventListener('pointermove', window.__smMv || (() => {})); removeEventListener('pointerup', window.__smUp || (() => {}))
    window.__smMv = e => { if (dx == null) return; const d = e.clientX - dx; if (Math.abs(d) > 4) moved = 1; tb.scrollLeft = sl - d }; window.__smUp = () => { dx = null }
    addEventListener('pointermove', window.__smMv); addEventListener('pointerup', window.__smUp)
    tb.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = 0 } }, true)
    const wrap = document.createElement('div'); wrap.className = 'sm5-arrows'; wrap.innerHTML = '<button data-d="-1">‹</button><button data-d="1">›</button>'; el.append(wrap)
    wrap.onclick = e => { const d = +e.target.dataset.d; if (d) tb.scrollLeft += d * tb.clientWidth * .8 }
    const on = tb.querySelector('.on'); if (on) tb.scrollLeft = on.offsetLeft - 40 } }
  const faces = [...el.querySelectorAll('.sm5-face')], arts = [...el.querySelectorAll('.sm5-art i')], cvs = [...el.querySelectorAll('.sm5-cv')], nm = el.querySelector('.sm5-name'), sw = el.querySelector('.sm5-sweep'), amb = el.querySelector('.sm5-amb')
  const pick = k => { faces.forEach((x, j) => x.classList.toggle('on', j === k)); arts.forEach((x, j) => x.classList.toggle('on', j === k)); cvs.forEach((x, j) => x.classList.toggle('on', j === k))
    nm.innerHTML = '<b>' + esc(F[k].name) + '</b><small>' + esc(F[k].ver || '') + '</small>'; amb.style.backgroundImage = "url('" + turl(F[k].url) + "')"; sw.style.animation = 'none'; void sw.offsetWidth; sw.style.animation = '' }
  faces.forEach((x, k) => { x.onmouseenter = () => pick(k); x.onclick = () => pick(k) })
  const cw = el.querySelector('.sm5-cardwrap'), cd = el.querySelector('.sm5-card')
  if (cw) { cw.onmousemove = ev => { const r = cw.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5; cd.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 16}deg) scale(1.03)`; cd.style.setProperty('--gx', (x + .5) * 100 + '%'); cd.style.setProperty('--gy', (y + .5) * 100 + '%') }; cw.onmouseleave = () => cd.style.transform = '' }
  el.onmousemove = ev => { el.style.setProperty('--px', (ev.clientX / innerWidth - .5).toFixed(3)); el.style.setProperty('--py', (ev.clientY / innerHeight - .5).toFixed(3)) }
  el.querySelectorAll('.sm5-tab').forEach(t => { const b = BANNERS[+t.dataset.ban], f0 = featOf(b)[0]; t.onmouseenter = () => { if (f0 && +t.dataset.ban !== SBAN) { amb.style.backgroundImage = "url('" + turl(f0.url) + "')"; el.classList.add('peek') } }; t.onmouseleave = () => { el.classList.remove('peek'); amb.style.backgroundImage = "url('" + turl(F[cvs.findIndex(c => c.classList.contains('on'))].url) + "')" } })
  wire(el)
}
// Shop: six fighters a day, same for everyone on that date, bought outright for coins.
const SHOP_COST = { R: 3000, L: 12000, M: 30000 }
function shopToday() {
  const d = new Date().toISOString().slice(0, 10); let h = 0; for (const ch of d) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const rnd = () => (h = (h * 1103515245 + 12345) >>> 0) / 4294967296
  const P0 = pool().sort((a, b) => a.key.localeCompare(b.key)), pickR = (r, n) => { const L = P0.filter(c => c.r === r), out = []; while (L.length && out.length < n) out.push(L.splice(Math.floor(rnd() * L.length), 1)[0]); return out }
  return [...pickR('M', 1), ...pickR('L', 2), ...pickR('R', 3)]
}
// Dead Zone fighters go on permanent sale once you clear their zone
function dzShop(C, coins) {
  const S = ST7(), rows = (S.deadzones || []).filter(z => (z.shop || []).length)
  if (!rows.length) return ''
  return `<div class="sh-dz">${rows.map(z => { const ok = ((S.rzAll || {})[z.id] || []).length >= z.stages.length
    return `<div class="sh-dzrow glass ch2"><div class="ss-kick">${esc(z.name.toUpperCase())} · DEAD ZONE UNLOCKS</div><small>${ok ? 'Always in stock.' : 'Clear every ' + esc(z.name) + ' stage to unlock.'}</small>
      <div class="sh-dzl">${z.shop.map(byId).filter(Boolean).map(c => { const e = X.eff(c), cost = SHOP_COST[c.r], o = C[c.key]
        return `<div class="sh-dzi ${ok ? '' : 'locked'}">${sCard(e, { name: false })}<button class="ss-btn c ch" ${ok ? `data-buy="${esc(c.key)}"` : ''} ${!ok || coins < cost ? 'disabled' : ''}><b>${ok ? cost.toLocaleString() : 'LOCKED'}</b>${ok ? '<small>' + (o ? '+1★' : 'COINS') + '</small>' : ''}</button></div>` }).join('')}</div></div>` }).join('')}</div>`
}
const FEST_ITEMS = [['vegito', 1500, 'SUPER VEGITO', 'Supreme · 1 per player', 'nx_vegito_super', 1], ['gohan', 600, 'ULTIMATE GOHAN', 'Legendary · up to 3', 'nx_gohan_ultimate', 3], ['buu', 600, 'SUPER BUU (GOHAN)', 'Legendary · up to 3', 'nx_super_buu_gohan', 3], ['goku4', 1500, 'SSJ4 GOKU (DAIMA)', 'Supreme · 1 per player', 'nx_goku_ssj4_daima', 1], ['gomah', 600, 'GOMAH', 'Legendary · up to 3', 'nx_gomah', 3], ['vegeta3', 600, 'SSJ3 VEGETA (DAIMA)', 'Legendary · up to 3', 'nx_vegeta_ssj3_daima', 3], ['gogetab', 2000, 'GOGETA BLUE', 'Supreme · 1 per player', 'nx_gogeta_blue', 1], ['beast', 2000, 'BEAST GOHAN', 'Supreme · 1 per player', 'nx_gohan_beast', 1], ['broly', 700, 'FULL POWER BROLY', 'Legendary · up to 3', 'nx_broly_fp', 3], ['piccolo', 700, 'ORANGE PICCOLO', 'Legendary · up to 3', 'nx_piccolo_orange', 3], ['elite', 250, 'ELITE GEAR BOX', 'Random ELITE gold gear', null, 10], ['gold', 80, 'GOLD GEAR BOX', 'Random gold gear', null, 20], ['coins', 100, '100,000 COINS', 'Coin pack', null, 10]]
const FEST_SUP = [['nx_vegito_super'], ['nx_goku_ssj4_daima'], ['nx_gogeta_blue', 'nx_gohan_beast']]
let FSOPEN = false
function festShop(el) {
  document.querySelector('.fs-ov')?.remove()
  const live = FEST[0].t <= Date.now() || (() => { try { return localStorage.getItem('s7-festpreview') === 'on' } catch { return false } })(); if (!live) return
  const F = X.P().s7fest || { tok: 0, b: {}, fin: 0 }, C = X.P().club.cards, owned = FEST_SUP.filter(g => g.some(id => { const c = byId(id); return c && C[c.key] })).length
  const box = document.createElement('section'); box.className = 'fs-shop'
  box.innerHTML = `<div class="fs-hd"><div><span>SEVEN STARS FESTIVAL</span><h3>FESTIVAL SHOP</h3><small>Earn tokens from Festival summons (+1 single, +12 multi), first clears of every Festival Dead Zone, and +400 for clearing each Story Event. Tokens carry across all 3 parts.</small></div><b class="fs-tok">✦ ${(F.tok || 0).toLocaleString()}</b></div>
    <div class="fs-grid">${FEST_ITEMS.map(([k, cost, n, sub, id, lim]) => { const c = id && byId(id), left = lim - ((F.b || {})[k] || 0)
      return `<div class="fs-it">${c ? `<i style="background-image:url('${turl(c.url)}')"></i>` : `<i class="fs-ic">${k === 'coins' ? '🪙' : k === 'elite' ? '★' : '⚙'}</i>`}<b>${n}</b><small>${sub} · ${left} left</small><button class="ss-btn y ch" data-fest="${k}" ${left <= 0 || (F.tok || 0) < cost ? 'disabled' : ''}><b>✦ ${cost}</b></button></div>` }).join('')}</div>
    <div class="fs-fin"><span>FESTIVAL FINALE</span><b>Own a Festival Supreme from every part (${owned}/3)</b><small>Super Vegito · SSJ4 Goku (Daima) · Gogeta Blue or Beast Gohan — 1,000,000 coins + 3 ELITE gear</small><button class="ss-btn y ch fs-finb" ${owned < 3 || F.fin ? 'disabled' : ''}><b>${F.fin ? 'CLAIMED' : 'CLAIM'}</b></button></div>`
  const ov = document.createElement('div'); ov.className = 'syn-ov fs-ov'; ov.append(box); ov.onclick = e => { if (e.target === ov) { ov.remove(); FSOPEN = false } }
  const btn = document.createElement('button'); btn.className = 'fs-open'; btn.innerHTML = `<span>SEVEN STARS FESTIVAL</span><b>FESTIVAL SHOP</b><em>✦ ${(F.tok || 0).toLocaleString()}</em>`
  btn.onclick = () => { FSOPEN = true; document.body.append(ov) }; el.append(btn)
  if (FSOPEN) document.body.append(ov)
  const cl = document.createElement('button'); cl.className = 'syn-x'; cl.textContent = '✕'; cl.onclick = () => { ov.remove(); FSOPEN = false }; box.prepend(cl)
  box.querySelectorAll('[data-fest]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await X.act('s7festBuy', { item: b.dataset.fest }); if (!r.error) { X.toast(r.msg, 'ok'); X.rerender() } else b.disabled = false })
  const fb = box.querySelector('.fs-finb'); if (fb) fb.onclick = async () => { fb.disabled = true; const r = await X.act('s7festFinale'); if (!r.error) { X.toast(r.msg, 'ok'); X.rerender() } }
}
// KI EXCHANGE: trade coins for Ki Coins (1,000 each), spend Ki Coins on any released fighter.
// Mode rewards (story/chronicle/DZ) and fighters featured on a live banner stay out of it.
const KI_RATE = 1000, KI_PRICE = { R: 50, L: 200, M: 800, X: 2500 }, KI_RN = { Y: 'MYTHIC', X: 'SUPREME', M: 'LEGENDARY', L: 'SUPER', R: 'WARRIOR' }
let KIOPEN = false, KITAB = 'M'
function kiList() {
  const un = unreleased(), hot = new Set(BANNERS_ALL.filter(b => !b.all && tLive(b)).flatMap(b => b.feat || []))
  return [...new Map(Object.values(X.BYKEY).filter(c => c && c.next && c.key && !c.src && KI_PRICE[c.r] && !c.myth && !un.has(c.id) && !hot.has(c.id)).map(c => [c.id, c])).values()]
}
function kiShop(el) {
  document.querySelector('.ki-ov')?.remove()
  const P = X.P(), kc = P.kiCoins || 0, C = P.club.cards, all = kiList(), list = all.filter(c => c.r === KITAB).sort((a, b) => (b.added || 0) - (a.added || 0) || (b.ovr || 0) - (a.ovr || 0))
  const box = document.createElement('section'); box.className = 'fs-shop ki-shop'
  box.innerHTML = `<div class="fs-hd"><div><span>SEVEN STARS</span><h3>KI EXCHANGE</h3><small>Trade coins for Ki Coins (1 Ki Coin = ${KI_RATE.toLocaleString()} coins), then pick any fighter you want. Duplicates add a star. Story, Chronicle and Dead Zone rewards and fighters on a live banner are not sold here.</small></div><b class="fs-tok">◎ ${kc.toLocaleString()}</b></div>
    <div class="ki-trade"><span>EXCHANGE COINS · you have ${(P.coins || 0).toLocaleString()}</span>${[10, 100, 1000].map(n => `<button class="ss-btn c ch" data-kt="${n}" ${(P.coins || 0) < n * KI_RATE ? 'disabled' : ''}><b>+${n.toLocaleString()} ◎</b><small>${(n * KI_RATE).toLocaleString()} COINS</small></button>`).join('')}</div>
    <div class="ki-tabs">${['X', 'M', 'L', 'R'].map(r => `<button class="${r === KITAB ? 'on' : ''}" data-kr="${r}">${KI_RN[r]} <em>◎ ${KI_PRICE[r]}</em></button>`).join('')}</div>
    <div class="fs-grid ki-grid">${list.map(c => { const o = C[c.key]
      return `<div class="fs-it"><i style="background-image:url('${turl(c.url)}')"></i><b>${esc(c.name)}</b><small>${esc(c.ver || '')}${o ? ' · OWNED ' + Math.min(7, o.dia || 3) + '★' : ' · NEW'}</small><button class="ss-btn y ch" data-ki="${esc(c.id)}" ${kc < KI_PRICE[c.r] ? 'disabled' : ''}><b>◎ ${KI_PRICE[c.r].toLocaleString()}</b></button></div>` }).join('') || '<p class="ki-none">Nothing in this rarity right now.</p>'}</div>`
  const ov = document.createElement('div'); ov.className = 'syn-ov fs-ov ki-ov'; ov.append(box); ov.onclick = e => { if (e.target === ov) { ov.remove(); KIOPEN = false } }
  const btn = document.createElement('button'); btn.className = 'fs-open ki-open'; btn.innerHTML = `<span>TRADE COINS FOR FIGHTERS</span><b>KI EXCHANGE</b><em>◎ ${kc.toLocaleString()}</em>`
  btn.onclick = () => { KIOPEN = true; document.body.append(ov) }; el.append(btn)
  if (KIOPEN) document.body.append(ov)
  const cl = document.createElement('button'); cl.className = 'syn-x'; cl.textContent = '✕'; cl.onclick = () => { ov.remove(); KIOPEN = false }; box.prepend(cl)
  box.querySelectorAll('[data-kr]').forEach(b => b.onclick = () => { KITAB = b.dataset.kr; X.rerender() })
  box.querySelectorAll('[data-kt]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await X.act('s7kiTrade', { n: +b.dataset.kt }); if (!r.error) { X.toast(r.msg, 'ok'); X.rerender() } else { X.toast(r.error); b.disabled = false } })
  box.querySelectorAll('[data-ki]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await X.act('s7kiBuy', { id: b.dataset.ki }); if (!r.error) { X.toast(r.msg, 'ok'); const c = byId(b.dataset.ki); if (c && window.__s7unlock) window.__s7unlock(c.key); X.rerender() } else { X.toast(r.error); b.disabled = false } })
}
function shop(el) {
  el.classList.add('ss-page', 'ss-shop-page')
  const items = shopToday(), C = X.P().club.cards, coins = X.P().coins
  const msLeft = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z').getTime() + 864e5 - Date.now()
  el.innerHTML = `${scene('frieza', items.slice(0, 1).map(c => X.eff(c)))}${layers('SHOP', '#62ffd1')}${topBar('SHOP')}
    <div class="sh-head"><div class="ss-kick">DAILY FIGHTERS</div><small>NEW STOCK IN ${Math.floor(msLeft / 36e5)}H ${Math.floor(msLeft / 6e4) % 60}M</small></div>
    <div class="sh-grid">${items.map((c, i) => { const e = X.eff(c), o = C[c.key], cost = SHOP_COST[c.r]
      return `<div class="sh-it glass ch2" style="--i:${i}">${sCard(e, { name: true })}
        <div class="sh-meta">${o ? `<span class="own">OWNED · ${Math.min(7, o.dia || 3)}★${(o.dia || 3) >= 7 ? ' MAX' : ' → +1★'}</span>` : '<span class="new">NEW FIGHTER</span>'}</div>
        <button class="ss-btn ${c.r === 'M' ? 'y' : 'c'} ch" data-buy="${esc(c.key)}" ${coins < cost ? 'disabled' : ''}><b>${cost.toLocaleString()}</b><small>COINS</small></button></div>` }).join('')}</div>
    ${dzShop(C, coins)}
    <div class="ss-vig"></div>${bottomNav('shop')}`
  festShop(el); kiShop(el)
  el.querySelectorAll('[data-buy]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await X.act('s7buy', { key: b.dataset.buy }); if (!r.error) X.rerender(); else b.disabled = false })
  wire(el)
}
function missions(el) {
  el.classList.add('ss-page', 'ss-mis-page')
  const R = ST7().rewards || [], groups = ['DAILY', 'WEEKLY', 'COLLECTION', 'LIFETIME']
  el.innerHTML = `${scene('cell', [])}${layers('MISSIONS', '#9fd8ff')}${topBar('MISSIONS')}
    <div class="mi-top">${claimable() ? `<button class="ss-btn y ch mi-all"><b>CLAIM ALL</b><small>${claimable()} READY</small></button>` : ''}</div>
    <div class="mi-cols">${groups.map(g => `<div class="mi-col glass ch2"><div class="ss-kick">${g}</div>
      ${R.filter(r => r.group === g).map((r, i) => `<div class="mi-r ${r.claimed ? 'cl' : r.done ? 'dn' : ''}" style="--i:${i}">
        <div class="mi-t"><b>${esc(r.name)}</b><small>${Math.min(r.prog, r.need)} / ${r.need}</small></div>
        <div class="mi-bar"><i style="transform:scaleX(${Math.min(1, r.prog / r.need)})"></i></div>
        <span class="mi-c">+${r.coins.toLocaleString()}</span>
        ${r.claimed ? '<span class="mi-st">CLAIMED</span>' : r.done ? `<button class="ss-btn y ch mi-cb" data-id="${esc(r.id)}"><b>CLAIM</b></button>` : ''}</div>`).join('')}</div>`).join('')}</div>
    <div class="ss-vig"></div>${bottomNav('missions')}`
  el.querySelectorAll('[data-id]').forEach(b => b.onclick = async () => { b.disabled = true; await X.act('claim', { id: b.dataset.id }); X.rerender() })
  const all = el.querySelector('.mi-all'); if (all) all.onclick = async () => { all.disabled = true; await X.act('claimAll'); X.rerender() }
  wire(el)
}
function openMenu() {
  if (document.querySelector('.s7-menu')) return
  const o = document.createElement('div'); o.className = 's7-menu'
  const t = (k, label, sub, badge) => `<button class="mn-t glass ch2" data-k="${k}"><b>${label}</b><small>${sub}</small>${badge ? `<em class="ss-badge">${badge}</em>` : ''}</button>`
  o.innerHTML = `<div class="mn-bd"></div><div class="mn-box"><div class="ss-kick">MENU</div><div class="mn-grid">
    ${t('summon', 'SUMMON', freeReady() ? 'Free summon ready' : 'Pull new fighters', freeReady() ? 1 : 0)}
    ${t('shop', 'SHOP', 'Daily fighters for coins')}
    ${t('missions', 'MISSIONS', 'Daily · Weekly · Collection', claimable())}
    ${t('story', 'STORY', 'Four sagas, 27 stages')}
    ${t('cards', 'FIGHTERS', 'Your whole roster')}
    ${t('team', 'SQUAD', 'Formation & saved squads')}
    ${t('patch', 'NEWS', 'Patch notes')}
    ${t('howto', 'HOW TO PLAY', 'The battle rules')}</div></div>`
  document.body.append(o)
  const close = () => o.remove()
  o.querySelector('.mn-bd').onclick = close
  o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; close(); if (k === 'patch') return X.openPatchNotes && X.openPatchNotes(); if (k === 'howto') return X.tutorial && X.tutorial(); X.go(k) })
}


// ================= BATTLES HUB + MODES (Daily Boss, Dead Zone, Chronicle Break shell) =================
const byId = id => Object.values(X.BYKEY).find(c => c && c.id === id)
const needSquad = () => { const t = (X.P().team || []).filter(Boolean); if (t.length < 3) { X.toast('Pick three fighters in your squad first'); return null } return t }
// QoL "new" badges: how many unclaimed first-clear rewards each mode still has
const CH_SEEN = 'aut-s7-chron-seen-saiyan_moon'
function modeBadges() {
  const out = { story: 0, deadzone: 0, arcs: 0, chronicle: 0 }
  try { const p = storyProgress(); S7_SAGAS.forEach((sg, i) => { if (sagaOpen(i, p)) out.story += sg.stages.filter(st => !p[stageId(sg, st)]).length }) } catch { }
  try { const S = ST7(), rz = S.rzAll || {}; for (const z of S.deadzones || []) out.deadzone += z.stages.length - (rz[z.id] || []).length } catch { }
  try { const ap = arcProgress(); for (const a of S7_ARCS_GET()) out.arcs += Math.max(0, a.chapters.length - (ap[a.id] || 0)) } catch { }
  try { out.chronicle = localStorage.getItem(CH_SEEN) ? 0 : 1 } catch { }
  return out
}
const fmtLeft = ms => { ms = Math.max(0, ms); return Math.floor(ms / 36e5) + 'H ' + (Math.floor(ms / 6e4) % 60) + 'M' }
function battles(el) {
  el.classList.add('ss-page', 'ss-bat-page')
  const S = ST7(), B = S.boss, ZS = (S.deadzones || []).filter(z => !z.ultra), rz = S.rzAll || {}, p = storyProgress()
  const storyDone = S7_SAGAS.reduce((n, sg) => n + sg.stages.filter(st => p[stageId(sg, st)]).length, 0), storyAll = S7_SAGAS.reduce((n, sg) => n + sg.stages.length, 0)
  const bossLeft = B ? B.tries - (B.me ? B.me.tries : 0) : 0, bc = B && X.BYKEY[B.key]
  const dz = ZS.find(z => (rz[z.id] || []).length < z.stages.length) || ZS[ZS.length - 1], dzDone = dz ? (rz[dz.id] || []).length : 0, dzBoss = dz && byId(dz.stages[dz.stages.length - 1].boss)
  const MB = modeBadges(), nb = n => n > 0 ? (n > 99 ? '99+' : n) : 0
  const tile = (k, cls, title, sub, info, art, badge) => `<button class="bt-t glass ch2 ${cls}" data-ss="${k}">${art ? `<i class="bt-art" style="background-image:url('${hurl(art.url)}')"></i>` : ''}
    <div class="bt-tx"><small>${sub}</small><b>${title}</b><span>${info}</span></div>${badge ? `<em class="ss-badge">${badge}</em>` : ''}</button>`
  el.innerHTML = `${scene('saiyan', bc ? [X.eff(bc)] : [])}${layers('BATTLES', '#ff4a5a')}${topBar('BATTLES')}
    <div class="bt-grid">
      ${topLive() ? tile('top', 'top', 'TOURNAMENT OF POWER', 'FESTIVAL EVENT · FREE-FOR-ALL', '4 UNIVERSES · 1 SURVIVOR', byId('nx_jiren_fp'), 'NEW') : ''}
      ${tile('story', 'story', 'STORY', 'FOUR SAGAS', storyDone + ' / ' + storyAll + ' STAGES CLEARED', byId('nx_goku_ssj_rage') || squadCards()[0], nb(MB.story))}
      ${tile('boss', 'boss', 'DAILY BOSS', 'NEW BOSS IN ' + (B ? fmtLeft(B.ends - Date.now()) : '-'), bc ? bc.name + ' · ' + bossLeft + ' / ' + B.tries + ' ATTEMPTS LEFT' : 'NO BOSS TODAY', bc, bossLeft > 0 ? bossLeft : 0)}
      ${tile('deadzone', 'dz', 'DEAD ZONE', 'THE HARDEST FIGHTS', dz ? dz.name.toUpperCase() + ' · ' + dzDone + ' / ' + dz.stages.length : 'LOCKED', dzBoss, nb(MB.deadzone))}
      ${(() => { const U = (ST7().deadzones || []).filter(z => z.ultra), u = U.find(z => (rz[z.id] || []).length < z.stages.length) || U[U.length - 1], lk = false && u && u.after && !((rz[u.after] || []).length >= ((ST7().deadzones || []).find(z => z.id === u.after)?.stages.length || 99))
        return u ? tile('ultra', 'dz', 'ULTRA ZONE', 'HARDER THAN DEAD ZONES', lk ? 'CLEAR COOLER\'S REVENGE TO UNLOCK' : u.name.toUpperCase() + ' · ' + (rz[u.id] || []).length + ' / ' + u.stages.length, byId(u.stages[u.stages.length - 1].boss), lk ? 0 : 'NEW') : '' })()}
      ${tile('climb', 'dz', 'ENDLESS CLIMB', '50 PHASES · ONE RUN', (X.P().s7climb?.run ? 'PHASE ' + X.P().s7climb.run.phase + ' / 50' : 'BEST ' + (X.P().s7climb?.best || 0) + ' / 50'), byId('nx_gogeta_blue'), X.P().s7climb?.run ? 'RUN' : 0)}
      ${tile('sigtest', 'sig', 'SIGNATURE MOVES', 'EVERY LEGENDARY ULTIMATE', 'WATCH THEM ALL', byId('nx_beerus'))}
      ${tile('arcs', 'arcs', 'STORY ARCS', S7_ARCS_GET().length ? S7_ARCS_GET().length + ' ARCS' : 'COMING SOON', S7_ARCS_GET().length ? 'SHORT STORIES WITH CUTSCENES' : 'NEW ARCS ON THE WAY', byId('nx_goku_ssj') || squadCards()[0], nb(MB.arcs))}
      ${tile('chronicle', 'chron', 'CHRONICLE BREAK', 'NEW · FULL MOON', 'YOUR OWN TEAM AGAINST HISTORY', byId('nx_great_ape_vegeta') || byId('nx_bardock'), MB.chronicle ? 'NEW' : 0)}
    </div>
    <div class="ss-vig"></div>${bottomNav('battle')}`
  wire(el)
}
function bossMode(el) {
  el.classList.add('ss-page', 'ss-boss-page')
  const B = ST7().boss
  if (!B) { el.innerHTML = `${layers('DAILY BOSS', '#ff4a5a')}${topBar('DAILY BOSS')}<div class="md-empty glass ch2">No boss today.</div>${bottomNav('battle')}`; return wire(el) }
  const c = X.eff(X.BYKEY[B.key]), me = B.me || { tries: 0, best: 0, total: 0, got: [] }, left = B.tries - me.tries
  el.innerHTML = `${scene('buu', [c])}${layers('DAILY BOSS', '#ff4a5a')}${topBar('DAILY BOSS')}
    <div class="bs-card">${sCard(c, {})}</div>
    <div class="bs-info glass ch2">
      <div class="ss-kick">TODAY'S BOSS · NEW IN ${fmtLeft(B.ends - Date.now())}</div>
      <h2>${esc(c.name)}</h2><div class="bs-ver">${esc(c.ver || '')}</div>
      <div class="bs-ab"><b>${esc(B.ab.name)}</b><span>${esc(B.ab.d)}</span></div>
      <p class="bs-p">Your squad of three against one boss that hits 50% harder than normal. You won't knock it out - deal as much damage as you can. Your best attempt today unlocks the rewards below.</p>
      <div class="bs-stats"><span><b>${me.best.toLocaleString()}</b>BEST DAMAGE</span><span><b>${left} / ${B.tries}</b>ATTEMPTS LEFT</span><span><b>${me.total.toLocaleString()}</b>TOTAL TODAY</span></div>
      <div class="qol-row"><button class="ss-btn y ch bs-go" ${left > 0 ? '' : 'disabled'}><b>${left > 0 ? 'FIGHT THE BOSS' : 'COME BACK TOMORROW'}</b></button><button class="ss-btn c ch qol-counter"><b>AUTO COUNTER SQUAD</b></button>${lastSquadBtn('boss')}</div>
    </div>
    <div class="bs-rw">${B.rw.map((r, i) => `<div class="bs-t glass ${me.got.includes(i) ? 'got' : ''}"><b>${r.at.toLocaleString()}</b><small>DAMAGE</small><span>${me.got.includes(i) ? '✓ ' : ''}${esc(r.label)}</span></div>`).join('')}</div>
    <div class="ss-vig"></div>${bottomNav('battle')}`
  el.querySelector('.qol-counter').onclick = () => useCounter([c]); wireLast(el)
  el.querySelector('.bs-go').onclick = () => { const t = needSquad(); if (!t) return; rememberSquad('boss')
    X.startBattle({ mode: 'boss', id: 0, boss: B.hpMult, hp: Math.round(B.hpMult / 2), atk: 1.5, bossAb: B.ab, label: 'Daily Boss · ' + c.name, name: c.name, level: 5, team: [B.key], playerTeam: t, s7arena: 'buu' }) }
  wire(el)
}
let DZSEL = -1
const REWARDS_DZ = { s7dz1: null, s7dz2: 'nx_goku_ssjb_kk' }
// zones split into parts list every part's unlock instead of one clear reward
const partCards = Z => (Z.stages || []).map(st => st.reward && st.reward.card).filter(Boolean).map(byId).filter(Boolean)
// ULTRA ZONE: team-rule check (same rule as engine ultraOk), medal bar + Ultra Shop
const ultraOk = (c, only, used) => { if (!only || !c) return true; const k = (c.cls || '').toUpperCase()
  if (only.noR && only.noR.includes(c.r)) return false; if (only.noCls && only.noCls.includes(k)) return false; if (only.cls && !only.cls.includes(k)) return false
  if (only.tags && !(c.cat || []).some(t => only.tags.includes(t))) return false; if (only.noTags && (c.cat || []).some(t => only.noTags.includes(t))) return false; if (only.fresh && (used || []).includes(c.key)) return false; return true }
const ultraBar = () => { const U = X.P().s7ultra || {}; return `<div class="uz-bar"><span>⚡ ULTRA MEDALS <b>${(U.med || 0).toLocaleString()}</b></span>${U.copy ? `<span>ASCENSION COPIES <b>${U.copy}</b></span>` : ''}<button class="ss-btn y ch" data-ushop><b>ULTRA SHOP</b></button></div>` }
function ultraShop() {
  document.querySelector('.uz-ov')?.remove()
  const U = X.P().s7ultra || { med: 0, b: {} }, SH = ST7().ultraShop || {}
  const box = document.createElement('section'); box.className = 'fs-shop uz-shop'
  box.innerHTML = `<div class="fs-hd"><div><span>ULTRA ZONE</span><h3>ULTRA SHOP</h3><small>Earn medals from Ultra Zone clears (first clears pay the most, replays a third).</small></div><b class="fs-tok">⚡ ${(U.med || 0).toLocaleString()}</b></div>
    <div class="fs-grid">${Object.entries(SH).map(([k, it]) => { const c = it.id && byId(it.id), left = it.lim - ((U.b || {})[k] || 0)
      return `<div class="fs-it">${c ? `<i style="background-image:url('${turl(c.url)}')"></i>` : `<i class="fs-ic">${k === 'coins' ? '🪙' : k === 'gems' ? '◆' : k === 'copy' ? '✦' : k === 'ticket' ? '🎟' : '★'}</i>`}<b>${esc(it.name)}</b><small>${esc(it.sub)} · ${left} left</small><button class="ss-btn y ch" data-ubuy="${k}" ${left <= 0 || (U.med || 0) < it.cost ? 'disabled' : ''}><b>⚡ ${it.cost}</b></button></div>` }).join('')}</div>`
  const ov = document.createElement('div'); ov.className = 'syn-ov fs-ov uz-ov'; ov.append(box); ov.onclick = e => { if (e.target === ov) ov.remove() }
  const cl = document.createElement('button'); cl.className = 'syn-x'; cl.textContent = '✕'; cl.onclick = () => ov.remove(); box.prepend(cl)
  box.querySelectorAll('[data-ubuy]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await X.act('s7ultraBuy', { item: b.dataset.ubuy }); if (!r.error) { X.toast(r.msg, 'ok'); X.rerender(); ultraShop() } else { X.toast(r.error, 'err'); b.disabled = false } })
  document.body.append(ov)
}
let UZSEL = -1
const ultraPage = el => deadZone(el, true)
function deadZone(el, ultra = false) {
  el.classList.add('ss-page', 'ss-dz-page'); el.classList.toggle('ss-uz-page', ultra)
  const S = ST7(), ZL = (S.deadzones || []).filter(z => !!z.ultra === ultra), rzA = S.rzAll || {}
  let SEL = ultra ? UZSEL : DZSEL
  if (SEL < 0) SEL = Math.max(0, ZL.findIndex(z => (rzA[z.id] || []).length < z.stages.length))
  if (ultra) UZSEL = SEL; else DZSEL = SEL
  const NAME = ultra ? 'ULTRA ZONE' : 'DEAD ZONE', COL = ultra ? '#b07cff' : '#ff3a4a'
  const Z = ZL[SEL] || ZL[0]
  const zDone = z => z && ((S.rzAll || {})[z.id] || []).length >= z.stages.length
  const zLocked = z => false // every Dead Zone / Ultra Zone and stage is open, no clear-order locks
  const rw = Z && byId(REWARDS_DZ[Z.id]), pcs = Z ? partCards(Z) : []; el.classList.toggle('has-rw', !!rw || pcs.length > 0)
  if (!Z) { el.innerHTML = `${layers(NAME, COL)}${topBar(NAME)}<div class="md-empty glass ch2">${ultra ? 'Ultra Zone' : 'Dead Zone'} is not open yet.</div>${bottomNav('battle')}`; return wire(el) }
  const done = (S.rzAll || {})[Z.id] || []
  el.innerHTML = `${scene('buu', [byId(Z.stages[Z.stages.length - 1].boss)].filter(Boolean).map(c => X.eff(c)))}${layers(NAME, COL)}${topBar(NAME)}
    <div class="dz-tabs">${ZL.map((z, i) => `<button class="ss-btn ${i === SEL ? 'y' : 'c'} ch" data-zt="${i}" class-lock="${zLocked(z) ? 1 : 0}">${zLocked(z) ? '<svg class="lk" viewBox="0 0 16 16"><path d="M4 7V5a4 4 0 0 1 8 0v2h1v8H3V7zm2 0h4V5a2 2 0 0 0-4 0z" fill="currentColor"/></svg>' : ''}<b>${esc(z.name.toUpperCase())}</b></button>`).join('')}</div>
    ${rw ? `<div class="dz-reward glass ch2"><small>CLEAR REWARD</small>${sCard(rw,{name:false})}<b>${esc(rw.name)}</b></div>` : pcs.length ? `<div class="dz-reward dz-parts glass ch2"><small>PART UNLOCKS</small><div>${pcs.map(c => `<span class="${X.P().club.cards[c.key] ? 'got' : ''}">${sCard(c, { name: false })}<b>${esc(c.name)}</b></span>`).join('')}</div></div>` : ''}
    <div class="qol-dzlast">${lastSquadBtn('deadzone')}</div><div class="dz-head ${Z.ultra ? 'uz' : ''}"><div class="ss-kick">${esc(Z.sub.toUpperCase())}</div><h2>${esc(Z.name.toUpperCase())}</h2><small>${done.length} / ${Z.stages.length} CLEARED · ${Z.ultra ? 'Every stage has a team rule. Only the newest power gets through.' : 'Built to be lost to. Read the rules, bring the counter.'}</small></div>
    <div class="dz-list">${Z.ultra ? ultraBar() : ''}${Z.stages.map((st, i) => { const open = st.n === 1 || done.includes(st.n - 1), clr = done.includes(st.n), boss = byId(st.boss)
      return `<div class="dz-st glass ch2 ${open ? '' : 'locked'} ${clr ? 'done' : ''} ${st.final ? 'final' : ''}" style="--i:${i}">
        <div class="dz-art" style="background-image:url('${boss ? boss.url : ''}')"><span>${Z.ultra ? 'UZ' : 'DZ'}-${st.n}${st.final ? ' · FINAL' : ''}</span></div>
        <div class="dz-body"><b>${esc(st.name.toUpperCase())}${clr ? ' <em>✓ CLEARED</em>' : ''}</b>
          <div class="dz-foes">${st.enemy.map(byId).filter(Boolean).map(c => esc(c.name)).join(' · ')} <i>· ENEMY HP x${st.hp} · ATK x${st.atk}</i></div>
          ${st.only ? `<div class="uz-rule"><b>TEAM RULE</b> ${esc(st.only.txt)}</div>` : ''}<div class="dz-rules">${st.rules.map(r => `<span><b>${esc(r[0])}</b> ${esc(r[1])}</span>`).join('')}</div>
          <div class="dz-weak">WEAK TO: ${st.weak.map(esc).join(', ')} <i>(+${st.weakB}% damage)</i></div>
          <div class="dz-tip">${esc(st.tip)}</div></div>
        <div class="dz-side">${st.part ? `<span class="dz-part">PART · ${esc(st.part)}</span>` : ''}<span class="dz-rw">${Z.ultra ? (clr ? 'REPLAY: ' + Math.round(st.medals / 3) : st.medals + ' MEDALS + ' + (100000 * st.n).toLocaleString()) + (clr ? ' MEDALS' : ' COINS' + (st.card && byId(st.card) ? ' + ' + esc(byId(st.card).name) : '')) : (clr ? 'REPLAY: 1,500' : st.reward.coins.toLocaleString()) + ' COINS' + (!clr && st.reward?.card && byId(st.reward.card) ? ' + ' + esc(byId(st.reward.card).name) : '')}</span>
          <button class="ss-btn ${st.final ? 'y' : 'c'} ch" data-dz="${i}" ${open ? '' : 'disabled'}><b>${open ? (clr ? 'REPLAY' : 'FIGHT') : 'LOCKED'}</b></button>${open ? `<button class="ss-btn c ch qol-ctr" data-ctr="${i}"><b>COUNTER SQUAD</b></button>` : ''}</div></div>` }).join('')}</div>
    <div class="ss-vig"></div>${bottomNav('battle')}`
  el.querySelectorAll('[data-zt]').forEach(b => b.onclick = () => { if (ultra) UZSEL = +b.dataset.zt; else DZSEL = +b.dataset.zt; deadZone(el, ultra) })
  el.querySelectorAll('[data-ushop]').forEach(b => b.onclick = () => ultraShop())
  el.querySelectorAll('[data-ctr]').forEach(b => b.onclick = () => { const st = Z.stages[+b.dataset.ctr]; useCounter(st.enemy.map(byId).filter(Boolean).map(c => X.eff(c)), st.weak || []) }); wireLast(el)
  el.querySelectorAll('[data-dz]').forEach(b => b.onclick = () => { const t = needSquad(); if (!t) return; rememberSquad('deadzone')
    const st = Z.stages[+b.dataset.dz], team = st.enemy.map(byId).filter(Boolean).map(c => c.key)
    if (Z.ultra && st.only) { const used = Object.values(((X.P().s7ultra || {}).used || {})[Z.id] || {}).flat(), bad = t.map(k => X.BYKEY[k]).filter(c => c && !ultraOk(c, st.only, st.only.fresh ? used : [])); if (bad.length) return X.toast('Team rule: ' + st.only.txt + '. Swap out ' + bad.map(c => c.name).join(', ') + '.', 'err') }
    const dmg = st.rules.reduce((n, r) => n + (r[2].dmg || 0), 0)
    X.startBattle({ mode: 'redzone', id: Z.id + ':' + st.n, label: (Z.ultra ? 'Ultra Zone · ' : 'Dead Zone · ') + st.name, name: st.name, level: 5, hp: st.hp, atk: +(st.atk * (1 + dmg / 100)).toFixed(3), team, playerTeam: t,
      pveFloor: st.n, pveFinal: st.final, s7arena: 'buu', hitCap: st.cap ?? Z.cap ?? .2, bossId: st.boss, rules: Object.assign({ weakTo: st.weak, weakB: st.weakB, resist: st.resist }, ...st.rules.map(r => r[2])) }) })
  { const tb = el.querySelector('.dz-tabs'); if (tb) { tb.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { tb.scrollLeft += e.deltaY; e.preventDefault() } }, { passive: false }); tb.querySelector('.ss-btn.y')?.scrollIntoView({ inline: 'center', block: 'nearest' }) } }
  wire(el)
}
// ================= ENDLESS CLIMB =================
let CLSEL = []
const climbHas = id => !!byId(id)
function climbStage() {
  const C = X.P().s7climb, R = C?.run; if (!R || R.rest) return null
  const ph = climbPhase(R.phase, climbHas), alive = R.squad.filter(k => !R.st[k]?.ko && X.BYKEY[k])
  if (!alive.length) return null
  return { mode: 'redzone', id: 'climb:' + R.phase, label: 'Endless Climb · Phase ' + R.phase, name: ph.name, level: 5, hp: ph.hp, atk: ph.atk,
    team: ph.enemy.map(id => byId(id).key), playerTeam: alive, pveLineup: alive.slice(0, 3).map((_, i) => i), pveFloor: Math.min(10, 1 + Math.floor(R.phase / 5)), s7arena: 'buu', hitCap: ph.cap, bossId: ph.boss,
    rules: { ...ph.rules }, turnLimit: ph.limit, limitText: 'TURN LIMIT',
    climb: { phase: R.phase, st: R.st, ki: R.ki, gauge: R.gauge, immune: ph.immune, next: () => { const nx = climbStage(); if (!nx) X.go('climb'); return nx } } }
}
const CL_RING = ['red', 'yellow', 'purple', 'green', 'blue'], CL_COL = { red: '#ff4a5a', yellow: '#ffcc33', purple: '#b07cff', green: '#3ee08f', blue: '#4aa8ff' }
const clBeatenBy = t => CL_RING[(CL_RING.indexOf(t) + 4) % 5] // the colour that beats t
let CLFILT = 'all'
function climbPage(el) {
  el.classList.add('ss-page', 'ss-cl-page')
  const C = X.P().s7climb || { best: 0, mile: {} }, R = C.run, cur = R ? R.phase : 0, best = C.best || 0
  const card = (c, extra = '', inner = '') => `<div class="clc ${extra}" style="--tc:${CL_COL[c.t] || '#888'}"><i style="background-image:url('${turl(c.url)}')"></i><b>${c.name}</b>${inner}</div>`
  const btn = (attr, label, cls = '', sub = '') => `<button class="ec-btn ${cls}" ${attr}><span>${label}</span>${sub ? `<small>${sub}</small>` : ''}<i></i></button>`
  const track = Array.from({ length: 50 }, (_, i) => i + 1).map(n => { const m = CLIMB_MILE[n]
    return `<div class="ec-tk ${n < cur ? 'done' : n === cur ? 'now' : n <= best ? 'best' : ''} ${n >= 49 ? 'fin' : ''}">${m ? `<em class="${C.mile?.[n] ? 'got' : ''}">${n}</em>` : ''}${CLIMB_REST.includes(n) ? '<s>✚</s>' : ''}</div>` }).join('')
  let main
  if (!R) {
    const team = squadCards(), sel = team.filter(Boolean)
    CLSEL = sel.map(c => c.key)
    const slots = Array.from({ length: 6 }, (_, i) => team[i] ? `<div class="ec-slot full"><u>${i < 3 ? (i === 0 ? 'L' : i + 1) : 'B' + (i - 2)}</u>${card(team[i])}</div>` : `<div class="ec-slot"><u>${i < 3 ? i + 1 : 'B' + (i - 2)}</u><span>+</span><small>EMPTY</small></div>`).join('')
    const cov = CL_RING.map(t => { const n = sel.filter(c => c.t === t).length; return `<div class="ec-cv ${n ? 'on' : ''}" style="--tc:${CL_COL[t]}"><i>${Array.from({ length: 3 }, (_, j) => `<b class="${j < n ? 'f' : ''}"></b>`).join('')}</i><small>${t.toUpperCase()}</small></div>` }).join('')
    main = `<div class="ec-sec"><h3><b>01</b>YOUR TEAM<span>${sel.length} / 6 · LEADER, LINKS & AURAS APPLY</span></h3><div class="ec-slots">${slots}</div></div>
      <div class="ec-row"><div class="ec-cover"><h4>COLOUR COVER</h4><div>${cov}</div></div>
        <div class="ec-go">${btn('data-clteam', 'EDIT TEAM', 'ghost')} ${btn('data-clstart ' + (sel.length >= 3 ? '' : 'disabled'), sel.length >= 3 ? 'BEGIN THE CLIMB' : 'NEED 3+ FIGHTERS', 'gold big', sel.length >= 3 ? 'PHASE 1 · 3 TURNS' : 'SET YOUR TEAM FIRST')}</div></div>
      <div class="ec-how"><div><b>01</b><span>Your whole team climbs: 3 fighters plus the bench. Fill all six slots, every fighter is a life.</span></div><div><b>02</b><span>The team is locked for the run. K.O.'d fighters stay down; the run ends when all fall.</span></div><div><b>03</b><span>Cover colours: every phase punishes fighters that are weak to the enemy.</span></div></div>`
  } else {
    const ph = climbPhase(R.phase, climbHas), foes = ph.enemy.map(id => byId(id)).filter(Boolean), counters = [...new Set(foes.map(c => clBeatenBy(c.t)))]
    const sq = R.squad.map((k, i) => { const c = X.BYKEY[k]; if (!c) return ''; const e = X.eff(c), v = R.st[k] || { hp: 1 }, hp = Math.round((v.ko ? 0 : v.hp) * 100)
      return `<div class="ec-sq ${v.ko ? 'ko' : ''} ${hp < 35 && !v.ko ? 'low' : ''}">${card(e)}<div class="ec-hp"><i><u style="width:${hp}%"></u></i><span>${v.ko ? 'K.O.' : hp + '%'}</span><b>▲${v.climbS || 0}</b></div>${R.rest && v.ko ? btn(`data-clrev="${k}"`, 'REVIVE', 'teal sm') : ''}</div>` }).join('')
    main = `<div class="ec-brief"><div class="ec-ph"><small>${ph.boss ? 'THE FINALE' : R.phase <= 15 ? 'WARM-UP' : R.phase >= 41 ? 'POWERFUL OPPONENTS' : 'THE CLIMB'}</small><h2>PHASE <b>${R.phase}</b></h2><span>${ph.name.toUpperCase()}</span></div>
        <div class="ec-intel"><div><small>TURN LIMIT</small><b>${ph.limit}</b></div>${ph.immune ? `<div class="warn"><small>RESISTS</small><b>${ph.immune.toUpperCase()}</b></div>` : ''}${ph.rule ? `<div class="warn"><small>RULE</small><b>${ph.rule}</b></div>` : ''}
          <div class="bring"><small>BRING</small><b>${counters.map(t => `<i style="--tc:${CL_COL[t]}">${t.toUpperCase()}</i>`).join('')}</b></div></div></div>
      <div class="ec-vs"><div class="ec-foes">${foes.map(c => card(X.eff(c), 'foe')).join('')}</div><div class="ec-vsx">VS</div><div class="ec-note">Off-colour fighters deal <b>45% less</b> and take <b>50% more</b> damage here. Running out of turns K.O.s your lead fighter.</div><div class="ec-acts">${btn('data-clgo ' + (R.rest ? 'disabled' : ''), 'FIGHT PHASE ' + R.phase, 'gold big', 'NEXT 3 STANDING FIGHT')}${btn('data-clquit', 'ABANDON RUN', 'ghost')}</div></div>
      ${R.rest ? `<div class="ec-rest"><div><b>✚ REST STOP</b><span>Heal every fighter 50%, or revive one K.O.'d fighter at 50%.</span></div>${btn('data-clheal', 'HEAL SQUAD 50%', 'teal')}</div>` : ''}
      <div class="ec-sec"><h3><b>▲</b>YOUR SQUAD<span>${R.squad.filter(k => !R.st[k]?.ko).length} STANDING</span></h3><div class="ec-squad">${sq}</div></div>
`
  }
  const rules = [['⏱', 'TURN LIMITS', '3 · 8 · 9 · 8 turns by stage. Time up K.O.s your lead.'], ['☠', 'PERMADEATH', 'K.O.\'d fighters stay down. Run ends when all six fall.'],
    ['▲', 'CLIMB STACKS', 'Every Special or Ultimate: +5% damage, +2% damage reduction (max 30%).'], ['◆', 'COLOUR', 'Off-colour: −45% damage dealt, +50% taken.'], ['✚', 'REST STOPS', 'After phases 10, 20, 30, 40.']]
  el.innerHTML = `${scene('saiyan', [])}${topBar('ENDLESS CLIMB')}
    <div class="ec">
      <header class="ec-hero"><div class="ec-t"><small>SURVIVAL MODE · 50 PHASES · ONE RUN</small><h1>ENDLESS <b>CLIMB</b></h1></div>
        <div class="ec-stats"><div><small>BEST</small><b>${best}<i>/50</i></b></div><div class="${R ? 'live' : ''}"><small>${R ? 'RUN LIVE' : 'NO RUN'}</small><b>${R ? 'P' + cur : '—'}</b></div><div><small>CLEARS</small><b>${C.cleared || 0}</b></div></div></header>
      <div class="ec-track"><div class="ec-tks">${track}</div></div>
      <div class="ec-body"><section class="ec-panel"><div class="in">${main}</div></section>
        <aside class="ec-panel side"><div class="in"><h3><b>i</b>RULES</h3>${rules.map(([i, t, d]) => `<div class="ec-rule"><i>${i}</i><div><b>${t}</b><span>${d}</span></div></div>`).join('')}
          <h3><b>★</b>MILESTONES</h3>${Object.entries(CLIMB_MILE).map(([n, m]) => `<div class="ec-ms ${C.mile?.[n] ? 'got' : ''} ${+n <= best ? 'hit' : ''}"><b>${n}</b><span>${m.label.split(' · ').map(x => `<i>${x}</i>`).join('')}</span></div>`).join('')}</div></aside></div>
    </div><div class="ss-vig"></div>${bottomNav('battle')}`
  el.querySelectorAll('[data-clp]').forEach(b => b.onclick = () => { const k = b.dataset.clp; CLSEL = CLSEL.includes(k) ? CLSEL.filter(x => x !== k) : CLSEL.length < 6 ? [...CLSEL, k] : CLSEL; const y = el.querySelector('.ec-grid')?.scrollTop; climbPage(el); const g = el.querySelector('.ec-grid'); if (g) g.scrollTop = y || 0 })
  el.querySelectorAll('[data-clf]').forEach(b => b.onclick = () => { CLFILT = b.dataset.clf; climbPage(el) })
  const tm = el.querySelector('[data-clteam]'); if (tm) tm.onclick = () => X.go('team')
  const st = el.querySelector('[data-clstart]'); if (st) st.onclick = async () => { const r = await X.act('climbStart', { squad: CLSEL }); if (r.error) return X.toast(r.error); X.rerender() }
  const go = el.querySelector('[data-clgo]'); if (go) go.onclick = () => { const s = climbStage(); if (s) X.startBattle(s) }
  const q = el.querySelector('[data-clquit]'); if (q) q.onclick = async () => { if (!confirm('Abandon this run? Your best phase is kept.')) return; await X.act('climbAbandon'); X.rerender() }
  const hl = el.querySelector('[data-clheal]'); if (hl) hl.onclick = async () => { await X.act('climbRest', { pick: 'heal' }); X.rerender() }
  el.querySelectorAll('[data-clrev]').forEach(b => b.onclick = async () => { await X.act('climbRest', { pick: 'revive', key: b.dataset.clrev }); X.rerender() })
  wire(el)
}
// ================= CHRONICLE BREAK =================
// Your own squad drops into a decisive Dragon Ball moment and rewrites it. The data (scenes, choices,
// fights, endings) lives in chronicle.js as s7 entries; the engine's chron* actions track progress.
// Story text uses the main game's scene player (X.storyScene) and choice overlay (.chr-choice).
let CSEL = null
const S7CH = () => CHRONICLES.filter(c => c.s7 && (!c.ends || Date.now() < Date.parse(c.ends))).sort((a, b) => (b.event ? 1 : 0) - (a.event ? 1 : 0))
const chState = () => (X.ST().chron || X.P().chron || {})
const SOON = [['NAMEK', 'THE FINAL FIVE MINUTES'], ['THE CELL GAMES', 'A SON SURPASSES HIS FATHER'], ['RESURRECTION ‘F’', 'THE GOLDEN EMPEROR']]
function chronicle(el) {
  try { localStorage.setItem(CH_SEEN, '1') } catch { }
  el.classList.add('ss-page', 'ss-chron-page')
  const C = CSEL && chronById(CSEL)
  if (C) return chMoment(el, C)
  const st = chState()
  el.innerHTML = `${scene('saiyan', [])}${layers('CHRONICLE', '#ff4a2a')}${topBar('CHRONICLE BREAK')}
    <div class="ch-hub"><div class="ch-head"><div class="ss-kick">時間干渉 · CHRONICLE BREAK</div><h2>REWRITE HISTORY</h2>
      <p>Drop your own squad into the moments that decided Dragon Ball, and change how they end. Every path is a different fight. Every ending pays out once.</p></div>
    <div class="ch-grid">${S7CH().map((C, i) => { const R = st[C.id] || { endings: [] }, tot = ENDING_COUNT(C), got = (R.endings || []).length, h = byId(C.hero), v = byId(C.villain)
      return `<button class="ch-tile ch2" data-ch="${C.id}" style="--c1:${C.col};--c2:${C.col2};--i:${i}">
        <i class="cht-v" style="background-image:url('${v ? v.url : ''}')"></i><i class="cht-h" style="background-image:url('${h ? h.url : ''}')"></i><i class="cht-g"></i>
        <span class="cht-era">${esc(C.era)}</span><span class="cht-t"><b>${esc(C.name)}</b><em>${esc(C.title)}</em></span>
        <span class="cht-p">${Array.from({ length: tot }, (_, k) => `<i class="${k < got ? 'on' : ''}"></i>`).join('')}<small>${got}/${tot} ENDINGS</small></span></button>` }).join('')}
      ${SOON.map(([n, t]) => `<div class="ch-tile soon ch2"><span class="cht-era">COMING SOON</span><span class="cht-t"><b>${n}</b><em>${t}</em></span></div>`).join('')}</div></div>
    <div class="ss-vig"></div>${bottomNav('battle')}`
  el.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { CSEL = b.dataset.ch; X.rerender() })
  wire(el)
}
const RULE_TXT = { dmg: v => '+' + v + '% damage', dr: v => v + '% less damage taken', spec: v => '+' + v + '% Special damage', ultStart: v => v + '% Ultimate gauge at start' }
function chMoment(el, C) {
  const R = chState()[C.id] || { node: 'start', endings: [] }, N = C.nodes[R.node] || C.nodes.start, ends = R.endings || []
  const h = byId(C.hero), v = byId(C.villain)
  const cast = lines => { const m = new Map(); for (const [w] of lines) { const c = byId(w); if (c) m.set(w, c) } return m }
  const bg = v ? v.url : ''
  const play = (lines, title, done) => lines && lines.length && X.storyScene ? X.storyScene(lines, title, bg, done, cast(lines), v) : done()
  let panel = ''
  if (N.type === 'choice') panel = `<div class="ss-kick">${R.node === 'start' ? 'STEP INTO THE MOMENT' : 'A NEW CHOICE'}</div><h3>${esc(N.title)}</h3><p>${R.node === 'start' ? 'The rift is open. What you do next decides how this ends.' : 'History is already bending. Choose how to finish it.'}</p>
      <button class="ss-btn y ch" data-go-ch><b>${R.node === 'start' ? 'ENTER THE MOMENT' : 'CONTINUE'}</b></button>`
  else if (N.type === 'fight') panel = `<div class="ss-kick">FIGHT${N.final ? ' · FINAL BATTLE' : ''}</div><h3>${esc(N.name)}</h3>
      <div class="chm-foes">${N.enemy.map(byId).filter(Boolean).map(c => sCard(X.eff ? X.eff(c) : c, { name: false })).join('')}</div>
      <ul class="chm-brief">${(N.brief || []).map(t => `<li>${esc(t)}</li>`).join('')}<li class="sc-x">Enemy HP x${N.hp} · ATK x${N.atk}</li></ul>
      ${R.rules ? `<div class="chm-buff">YOUR EDGE: ${Object.entries(R.rules).map(([k, x]) => (RULE_TXT[k] || (() => k))(x)).join(' · ')}</div>` : ''}
      ${N.final ? '<div class="chm-true">★ Win without losing a fighter to unlock the TRUE ENDING</div>' : ''}
      <div class="chm-btns"><button class="ss-btn y ch" data-fight-ch><b>FIGHT</b></button><button class="ss-btn c ch" data-reset-ch><b>ABANDON PATH</b></button></div>`
  else panel = `<div class="ss-kick">⏳ TIMELINE REWRITTEN</div><h3>${esc(N.name)}</h3><p>${esc(N.text)}</p><button class="ss-btn y ch" data-reset-ch><b>REWRITE IT AGAIN</b></button>`
  // timeline: each starting choice and the nodes down its path
  const paths = C.nodes.start.choices.map(ch => { const list = []; let k = ch.next, g = 0; while (k && C.nodes[k] && g++ < 12) { const n = C.nodes[k]; list.push([k, n]); k = n.type === 'choice' ? n.choices[0].next : n.next } return { ch, list } })
  const tree = paths.map(p => `<div class="chm-path ${p.list.some(([k]) => k === R.node) ? 'on' : ''}"><span class="chm-lab">${esc(p.ch.label)}</span>${p.list.map(([k, n]) => { const d = n.type === 'ending' && ends.includes(n.id)
    return `<span class="chm-node ${n.type} ${k === R.node ? 'cur' : ''} ${d ? 'done' : ''}"><i></i><small>${esc(n.type === 'fight' ? n.name : n.type === 'ending' ? (d ? n.name : '???') : n.title)}</small></span>` }).join('')}</div>`).join('')
  const allE = [...Object.values(C.nodes).filter(n => n.type === 'ending'), C.trueEnding && { ...C.trueEnding, isTrue: 1 }].filter(Boolean)
  const endRow = allE.map(E => { const got = ends.includes(E.id), rw = E.reward || {}, rcs = [...(rw.cards || []), ...(rw.card ? [rw.card] : [])].map(byId).filter(Boolean), rc = rcs[0]
    const pay = [rw.coins && rw.coins.toLocaleString() + ' COINS', rw.premium && rw.premium + ' PREMIUM DROPS'].filter(Boolean).join(' · ')
    return `<div class="chm-end ${got ? 'got' : ''} ${E.isTrue ? 'true' : ''}">${rc ? sCard(rc, { cls: got ? '' : 'unowned' }) : `<div class="chm-pay"><b>${pay || 'REWARD'}</b></div>`}
      <small>${E.isTrue ? '★ TRUE ENDING' : 'ENDING'}</small><b>${got ? esc(E.name) : '???'}</b><em>${rc ? esc(rcs.map(c => c.name).join(' + ')) : esc(pay)}</em></div>` }).join('')
  el.innerHTML = `${scene(C.arena || 'saiyan', [])}${layers('CHRONICLE', C.col)}${topBar('CHRONICLE BREAK')}
    <div class="chm" style="--c1:${C.col};--c2:${C.col2}">
      <button class="chm-back" data-back-ch>‹ ALL MOMENTS</button>
      <div class="chm-banner ch2"><i class="chb-v" style="background-image:url('${v ? v.url : ''}')"></i><i class="chb-h" style="background-image:url('${h ? h.url : ''}')"></i><i class="chb-g"></i>
        <div class="chb-t"><small>${esc(C.era)} · CHRONICLE BREAK</small><h2>${esc(C.name)}</h2><em>${esc(C.title)}</em></div></div>
      <div class="chm-cols"><div class="chm-left">
        <div class="chm-canon glass ch2"><small>ORIGINAL HISTORY</small><p>${esc(C.canon)}</p></div>
        <div class="chm-tree glass ch2"><div class="ss-kick">TIMELINE</div><div class="chm-root ${R.node === 'start' ? 'cur' : ''}"><i></i><b>THE MOMENT</b></div>${tree}</div></div>
        <div class="chm-act glass ch2 ${N.type}">${panel}</div></div>
      <div class="chm-ends"><div class="ss-kick">ENDINGS · ${ends.length}/${allE.length}</div><div class="chm-erow">${endRow}</div></div>
    </div><div class="ss-vig"></div>${bottomNav('battle')}`
  el.querySelector('[data-back-ch]').onclick = () => { CSEL = null; X.rerender() }
  const go = el.querySelector('[data-go-ch]'); if (go) go.onclick = () => play(N.scene, N.title, () => chChoice(C, N))
  const rs = el.querySelector('[data-reset-ch]'); if (rs) rs.onclick = async () => { if (N.type === 'fight' && !confirm('Abandon this path and go back to the start of the moment?')) return; await X.act('chronReset', { id: C.id }); X.rerender() }
  const fb = el.querySelector('[data-fight-ch]'); if (fb) fb.onclick = () => { const t = needSquad(); if (!t) return
    play(N.scene, N.name, () => X.startBattle({
      mode: 'chronicle', id: 'chron:' + C.id + ':' + R.node, label: 'CHRONICLE BREAK', name: N.name, level: 5, boost: 1, hp: N.hp, atk: N.atk,
      team: N.enemy.map(id => 'Next/' + id + '.webp'), playerTeam: t, rules: N.rules || {}, encounter: N.encounter,
      bossAb: N.bossAb ? { id: N.bossAb, ...BOSS_AB[N.bossAb], ...(N.abName ? { name: N.abName, warn: '⚠ ' + N.abName + ' INCOMING · GUARD!' } : {}) } : null,
      turnLimit: N.turnLimit && Math.round(N.turnLimit * 1.6), limitText: N.limitText, fury: N.fury, youRules: R.rules ? { ...R.rules } : null,
      chronicle: { id: C.id, node: R.node }, s7arena: C.arena || 'saiyan' })) }
  wire(el)
}
// the decision screen: the main game's .chr-choice overlay, fed S7 art
function chChoice(C, N) {
  const o = document.createElement('div'); o.className = 'chr-choice s7-choice'
  o.style.setProperty('--c1', C.col); o.style.setProperty('--c2', C.col2)
  const v = byId(C.villain)
  o.innerHTML = `<i class="cc-bg" style="background-image:url('${v ? v.url : ''}')"></i><i class="cc-rift"></i><header><small>⏳ DECISIVE MOMENT</small><b>${esc(N.title)}</b><span>Choose how history changes.</span></header><div class="cc-row"></div><button class="cc-x">✕</button>`
  const row = o.querySelector('.cc-row')
  N.choices.forEach((ch, i) => {
    const a = byId(ch.art), b = document.createElement('button'); b.className = 'cc-opt'; b.style.animationDelay = (i * .12) + 's'
    b.innerHTML = `<i class="cc-art" style="background-image:url('${a ? a.url : ''}');background-position:${Math.round(((a && a.fx) ?? .5) * 100)}% ${Math.round(((a && a.fy) ?? .25) * 100)}%"></i><i class="cc-glow"></i><span class="cc-tag">${ch.tag}</span><span class="cc-txt"><b>${esc(ch.label)}</b><em>${esc(ch.desc)}</em></span><span class="cc-pick">CHOOSE ›</span>`
    b.onclick = async () => { o.classList.add('picked'); b.classList.add('chosen'); const r = await X.act('chronChoose', { id: C.id, choice: ch.id }); setTimeout(() => { o.remove(); if (r.error) X.toast(r.error); X.rerender() }, 650) }
    row.append(b)
  })
  o.querySelector('.cc-x').onclick = () => o.remove()
  document.body.append(o)
}
