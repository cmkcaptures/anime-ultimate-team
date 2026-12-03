// SEVEN STARS UI (Dragon Ball-only game at /next/). Deep Space treatment: dark navy, glow pools,
// glass chamfered panels, cards shown as cards. Installed by app.js when window.AUT_NEXT is set.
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
const RNAME = { M: 'MYTHIC', X: 'RAINBOW', L: 'LEGEND', E: 'EPIC', R: 'RARE', C: 'COMMON' }
const stars = n => '★'.repeat(Math.max(1, Math.min(7, n || 3)))
// a card, shown as a card
function sCard(c, { cls = '', w = '', name = true, key = true } = {}) {
  if (!c) return `<div class="sc-empty ${cls}" style="${w ? 'width:' + w : ''}">+</div>`
  return `<div class="sc ${cls}" style="${w ? 'width:' + w : ''}"${key ? ` data-key="${esc(c.key)}"` : ''}>
    <u style="background-image:url('${c.url}')"></u>
    <span class="rr">${RNAME[c.r] || 'CARD'}</span><span class="st">${stars(c.dia)}</span>
    ${name ? `<span class="nm"><b>${esc(c.name)}</b><s>${esc(c.ver || '')}</s></span>` : ''}</div>`
}
function logo() { return `<div class="ss-logo"><b>SEVEN</b><b>STARS</b></div>` }
function topBar(title) {
  const P = X.P()
  return `${logo()}${title ? `<h1 class="ss-title">${esc(title)}</h1>` : ''}
    <div class="ss-cur"><span class="ss-pill gem glass ch"><i></i>${(P.premium || 0).toLocaleString()}</span>
    <span class="ss-pill coin glass ch"><i></i>${(P.coins || 0).toLocaleString()}</span>
    <button class="ss-gear glass">${IC.gear}</button></div>`
}
function bottomNav(active) {
  const it = (k, label, ico) => `<button class="ss-nb glass ch ${active === k ? 'on' : ''}" data-ss="${k}"><span class="ico">${ico}</span>${label}</button>`
  return `<nav class="ss-nav">${it('cards', 'FIGHTERS', IC.fighters)}${it('team', 'SQUAD', IC.squad)}
    <button class="ss-home ${active === 'home' ? 'on' : ''}" data-ss="home"><i class="ss-ball"></i>HOME</button>
    ${it('battle', 'BATTLES', IC.battles)}${it('menu', 'MENU', IC.menu)}</nav>`
}
const layers = () => `<div class="ss-grid"></div><div class="ss-mote"></div>`
function wire(el) {
  el.querySelectorAll('[data-ss]').forEach(b => b.onclick = () => { const k = b.dataset.ss; if (k === 'menu') return X.toast('Menu coming soon'); X.go(k) })
}
const squadCards = () => X.P().team.map(k => k && X.BYKEY[k]).map(c => c ? X.eff(c) : null)

// ---------------- HOME ----------------
function home(el) {
  const team = squadCards(), lead = team[0], P = X.P(), done = 0, total = 8
  el.classList.add('ss-page', 'ss-home-page')
  el.innerHTML = `${layers()}${topBar('')}
    <div class="ss-pool" style="left:7vw;top:15vh;width:52vh;height:52vh"></div>
    <div class="ss-heroCard">${sCard(lead, { cls: 'lead', key: false })}</div>
    <div class="ss-heroChips">${lead?.lead ? `<span class="chip ki">LEADER</span><span class="chip up">${esc(lead.lead.cats[0].toUpperCase())} +${lead.lead.pct}%</span>` : ''}</div>
    <div class="ss-saga"><div class="ss-kick">CONTINUE YOUR SAGA</div><h2>SAIYAN SAGA</h2>
      <span class="ss-tag glass">CHAPTER 1 • STAGE ${done + 1}</span>
      <div class="ss-seg" style="margin-top:1.2vh">${Array.from({ length: total }, (_, i) => `<s class="${i < done ? 'f' : ''}"></s>`).join('')}</div></div>
    <button class="ss-btn y ch ss-story" data-act="story"><b>STORY</b><small>CONTINUE</small><i>›</i></button>
    <button class="ss-btn c ch ss-battle" data-ss="battle"><b>BATTLE</b><small>CHOOSE A FIGHT</small><i>›</i></button>
    <div class="ss-mysquad glass ch" data-ss="team"><b>MY<br>SQUAD</b>
      ${team.slice(0, 3).map((c, i) => sCard(c, { cls: i === 0 ? 'lead' : '', name: false, key: false, w: '6vh' })).join('')}
      <em>${IC.edit} EDIT</em></div>
    <button class="ss-event glass ch">${sCard(team[1], { name: false, key: false, w: '4.6vh' })}
      <div><b>THE SAIYAN INVASION</b><br><small>CHAPTER 1</small></div></button>
    <div class="ss-vig"></div>${bottomNav('home')}`
  el.querySelector('[data-act=story]').onclick = () => X.toast('Story mode is next on the roadmap!')
  wire(el)
}

// ---------------- SQUAD FORMATION ----------------
let SEL = 0
function squad(el) {
  const P = X.P(), team = squadCards(), lead = team[0]
  el.classList.add('ss-page', 'ss-squad-page')
  const LI = X.leaderInfo(team.slice(0, 3).filter(Boolean)), power = X.teamPower(team.filter(Boolean))
  const owned = X.owned().map(c => X.eff(c))
  const slot = (i, big) => team[i]
    ? sCard(team[i], { cls: (i === 0 ? 'lead ' : '') + (SEL === i ? 'sel ' : '') + (big ? 'big' : ''), key: false }).replace('<div class="sc ', `<div data-slot="${i}" class="sc `)
    : `<div class="sc-empty ${SEL === i ? 'sel' : ''} ${big ? 'big' : ''}" data-slot="${i}">+</div>`
  // gear rig: same 3-slot shape as the main game (Gold / Silver / Bronze), no items wired up yet
  const rig = `<div class="ss-rig"><span class="lab">GEAR</span>
    <div class="ss-rigrow">
      <div class="ss-slot g"><i>G</i><b>+</b><small>SLOT 1</small></div>
      <div class="ss-slot s"><i>S</i><b>+</b><small>SLOT 2</small></div>
      <div class="ss-slot b"><i>B</i><b>+</b><small>SLOT 3</small></div>
      <div class="ss-rigtot"><b>+0</b><small>GEAR POWER</small></div></div></div>`
  el.innerHTML = `${layers()}${topBar('SQUAD FORMATION')}
    <div class="ss-teams">${[1, 2, 3, 4, 5, 6].map(n => `<button class="glass ch ${n === 1 ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="ss-pool" style="left:12vw;top:22vh;width:44vh;height:44vh"></div>
    <div class="ss-front"><div class="ss-kick">BATTLE FIGHTERS &nbsp;${team.slice(0, 3).filter(Boolean).length} / 3</div>
      <div class="ss-row3">${slot(1)}${slot(0, true)}${slot(2)}</div></div>
    <div class="ss-bench"><div class="ss-kick">LINEUP OPTIONS &nbsp;${team.slice(3, 6).filter(Boolean).length} / 3</div>
      <div class="ss-rowb">${[3, 4, 5].map(i => slot(i)).join('')}</div></div>
    <aside class="ss-panel glass ch2">
      <div class="ss-pn"><h2>${esc(lead?.name || '—')}</h2>${lead ? '<span class="ss-badge">LEADER</span>' : ''}</div>
      <div style="display:flex;gap:.6vw;align-items:center"><span class="ss-ver">${esc(lead?.ver || '')}</span><span class="ss-stars">${stars(lead?.dia)}</span></div>
      <div class="ss-skill"><span class="lab">LEADER SKILL</span><b>${lead?.lead ? esc(lead.lead.cats.join(' & ').toUpperCase()) : '—'}</b>
        <ul>${lead?.lead ? `<li>+${lead.lead.pct}% HP</li><li>+${lead.lead.pct}% ATK &amp; DEF</li>${lead.lead.ki ? `<li>+${lead.lead.ki} Energy per turn</li>` : ''}` : '<li>No leader set</li>'}</ul></div>
      <div class="ss-z"><span class="lab cy">Z ABILITY</span><p>${esc((lead?.pas?.d || '').split('Z Ability:')[1] || '—')}</p></div>
      ${rig}
      <div class="ss-pow"><span>SQUAD POWER</span><b>${power.toLocaleString()}</b></div>
      <div class="ss-boost">+${LI.lead ? LI.lead.pct : 0}% TEAM BOOST · ${LI.n}/3 BOOSTED</div>
      <button class="ss-btn y ss-save"><b>SAVE SQUAD</b></button></aside>
    <div class="ss-coll glass"><b>FIGHTER<br>COLLECTION</b>
      <button class="ss-gear glass" style="border-radius:.4vh">${IC.filter}</button>
      <div class="ss-row">${owned.map(c => sCard(c, { cls: P.team.includes(c.key) ? 'lead' : '', name: false })).join('')}
        ${Array.from({ length: Math.max(0, 6 - owned.length) }, () => '<div class="sc-empty"></div>').join('')}</div>
      <div class="ss-filt"><button class="glass ch on">ALL</button><button class="glass ch">SAIYANS</button><button class="glass ch">NAMEKIANS</button></div></div>
    <div class="ss-vig"></div>${bottomNav('team')}`
  el.querySelectorAll('[data-slot]').forEach(s => s.onclick = () => { SEL = +s.dataset.slot; X.rerender() })
  el.querySelectorAll('.ss-coll .sc[data-key]').forEach(b => b.onclick = async () => {
    const k = b.dataset.key, t = P.team.slice(), from = t.indexOf(k)
    if (from >= 0) [t[from], t[SEL]] = [t[SEL], t[from]]; else t[SEL] = k
    const r = await X.act('team', { team: t }); if (!r.error) X.rerender()
  })
  el.querySelectorAll('.ss-slot').forEach(s => s.onclick = () => X.toast('Gear comes to Seven Stars next'))
  el.querySelector('.ss-save').onclick = () => X.toast('Squad saved', 'ok')
  wire(el)
}

// ---------------- FIGHTERS ----------------
let FSEL = null, FFIL = 'ALL'
function fighters(el) {
  const P = X.P(), owned = X.owned().map(c => X.eff(c))
  const cats = ['ALL', ...Array.from(new Set(owned.flatMap(c => c.cat || []))).slice(0, 5)]
  if (FFIL !== 'ALL' && !cats.includes(FFIL)) FFIL = 'ALL'
  const list = FFIL === 'ALL' ? owned : owned.filter(c => (c.cat || []).includes(FFIL))
  const cur = list.find(c => c.key === FSEL) || list[0] || null
  el.classList.add('ss-page', 'ss-squad-page', 'ss-fighters-page')
  el.innerHTML = `${layers()}${topBar('FIGHTERS')}
    <div class="ss-pool" style="left:16vh;top:20vh;width:46vh;height:46vh"></div>
    <div class="ss-fcount"><b>${list.length}</b><small>FIGHTER${list.length === 1 ? '' : 'S'}</small></div>
    <div class="ss-ffilt">${cats.map(c => `<button class="glass ch ${c === FFIL ? 'on' : ''}" data-fil="${esc(c)}">${esc(c.toUpperCase())}</button>`).join('')}</div>
    <div class="ss-fgrid">${list.map(c => sCard(c, { cls: (cur && c.key === cur.key ? 'sel ' : '') + (P.team.includes(c.key) ? 'inteam' : '') })).join('')}
      ${Array.from({ length: Math.max(0, 8 - list.length) }, () => '<div class="sc-empty"></div>').join('')}</div>
    ${cur ? `<aside class="ss-panel glass ch2">
      <div class="ss-pn"><h2>${esc(cur.name)}</h2>${P.team.includes(cur.key) ? '<span class="ss-badge">IN SQUAD</span>' : ''}</div>
      <div style="display:flex;gap:.6vh;align-items:center"><span class="ss-ver">${esc(cur.ver || '')}</span><span class="ss-stars">${stars(cur.dia)}</span></div>
      <div class="ss-fovr"><small>OVR</small><b>${cur.ovr || 0}</b><span class="chip ki">${esc(cur.role || 'FIGHTER')}</span></div>
      <div class="ss-fstats">${['PWR', 'SPD', 'ENG', 'TEC', 'DEF', 'IQ'].map((k, i) => `<div><small>${k}</small><b>${(cur.st || [])[i] ?? '-'}</b></div>`).join('')}</div>
      <div class="ss-fcats">${(cur.cat || []).map(t => `<span class="chip ki">${esc(t.toUpperCase())}</span>`).join('') || '<span class="chip ki">NO CATEGORIES</span>'}</div>
      ${cur.lead ? `<div class="ss-skill"><span class="lab">LEADER SKILL</span><b>${esc(cur.lead.cats.join(' & ').toUpperCase())}</b>
        <ul><li>+${cur.lead.pct}% HP</li><li>+${cur.lead.pct}% ATK &amp; DEF</li>${cur.lead.ki ? `<li>+${cur.lead.ki} Energy per turn</li>` : ''}</ul></div>` : ''}
      <div class="ss-z"><span class="lab cy">Z ABILITY</span><p>${esc((cur.pas?.d || '').split('Z Ability:')[1] || '—')}</p></div>
      <button class="ss-btn y ss-save" data-ss="team"><b>EDIT SQUAD</b></button></aside>` : ''}
    <div class="ss-vig"></div>${bottomNav('cards')}`
  el.querySelectorAll('[data-fil]').forEach(b => b.onclick = () => { FFIL = b.dataset.fil; X.rerender() })
  el.querySelectorAll('.ss-fgrid .sc[data-key]').forEach(b => b.onclick = () => { FSEL = b.dataset.key; X.rerender() })
  wire(el)
}

export function installS7(ctx) {
  X = ctx
  document.body.classList.add('s7')
  ctx.PAGES.home = home
  ctx.PAGES.team = squad
  ctx.PAGES.cards = fighters
}
