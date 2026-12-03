// SEVEN STARS UI (Dragon Ball-only game at /next/). Bright landscape console-style screens:
// Home (hero, saga, STORY/BATTLE, My Squad) and Squad Formation (sprites on platforms, leader panel, collection).
// Installed by app.js only when window.AUT_NEXT is set. AUT is untouched.
let X = null
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const spriteStyle = (c, pose = 0) => c?.sprite ? `background-image:url('${c.sprite.url}');background-size:${c.sprite.cols * 100}% ${c.sprite.rows * 100}%;background-position:${(pose % c.sprite.cols) / (c.sprite.cols - 1) * 100}% ${Math.floor(pose / c.sprite.cols) / (c.sprite.rows - 1) * 100}%` : `background-image:url('${c?.url}');background-size:cover;background-position:50% ${Math.round((c?.fy ?? .22) * 100)}%`
const face = c => c ? `<i class="ss-face" style="background-image:url('${c.url}');background-position:50% ${Math.round((c.fy ?? .2) * 100)}%"></i>` : '<i class="ss-face empty"></i>'
const stars = n => '★'.repeat(Math.max(1, Math.min(7, n || 3)))

function logo() { return `<div class="ss-logo"><b>SEVEN</b><b>STARS</b><i class="ss-ball"><s></s><s></s><s></s><s></s></i></div>` }
function topBar(title) {
  const P = X.P()
  return `<div class="ss-top">${logo()}${title ? `<button class="ss-back" data-ss="home">‹</button><h1 class="ss-title">${esc(title)}</h1>` : ''}
    <div class="ss-cur"><span class="ss-pill gem"><i></i>${(P.premium || 0).toLocaleString()}</span><span class="ss-pill coin"><i>Z</i>${(P.coins || 0).toLocaleString()}</span><button class="ss-gear" title="Settings">⚙</button></div></div>`
}
function bottomNav(active) {
  const it = (k, label, ico) => `<button class="ss-nb ${active === k ? 'on' : ''}" data-ss="${k}"><span class="ico">${ico}</span><b>${label}</b></button>`
  return `<nav class="ss-nav">${it('cards', 'FIGHTERS', '✦')}${it('team', 'SQUAD', '👥')}<button class="ss-home ${active === 'home' ? 'on' : ''}" data-ss="home"><i class="ss-ball big"><s></s><s></s><s></s><s></s></i><b>HOME</b></button>${it('battle', 'BATTLES', '⚔')}${it('menu', 'MENU', '☰')}</nav>`
}
function wire(el) {
  el.querySelectorAll('[data-ss]').forEach(b => b.onclick = () => { const k = b.dataset.ss; if (k === 'menu') return X.toast('Menu coming soon'); X.go(k) })
}
const squadCards = () => X.P().team.map(k => k && X.BYKEY[k]).map(c => c ? X.eff(c) : null)

// ---------------- HOME ----------------
function home(el) {
  const team = squadCards(), lead = team[0], P = X.P()
  el.classList.add('ss-page', 'ss-home-page')
  el.innerHTML = `<div class="ss-bg"></div>${topBar('')}
    <div class="ss-profile">${face(lead)}<div><b>${esc((P.name || 'PLAYER').toUpperCase())}</b><small>RANK ${X.level()}</small></div></div>
    <div class="ss-quick"><button><span>📰</span><b>NEWS</b></button><button><span>🎁</span><b>GIFTS</b></button><button><span>✔</span><b>MISSIONS</b></button></div>
    <div class="ss-hero" style="${spriteStyle(lead, 0)}"></div>
    <div class="ss-saga"><small>— CONTINUE YOUR SAGA —</small><h2>SAIYAN SAGA</h2><span class="ss-tag">CHAPTER 1 · STAGE 1</span><div class="ss-prog"><i style="width:12%"></i><small>0 / 8 CLEARED</small></div></div>
    <button class="ss-big story" data-act="story"><b>STORY</b><small>CONTINUE</small><span>›</span></button>
    <button class="ss-big battle" data-ss="battle"><b>BATTLE</b><small>CHOOSE A FIGHT</small><span>›</span></button>
    <div class="ss-mysquad" data-ss="team"><b>MY<br>SQUAD</b>${team.slice(0, 3).map(c => `<span class="ss-dia">${face(c)}</span>`).join('')}<em>✎ EDIT</em></div>
    <button class="ss-event"><i style="${team[1] ? `background-image:url('${team[1].url}')` : ''}"></i><b>THE SAIYAN<br>INVASION</b><small>CHAPTER 1</small><span>›</span></button>
    ${bottomNav('home')}`
  el.querySelector('[data-act=story]').onclick = () => X.toast('Story mode is next on the roadmap!')
  wire(el)
}

// ---------------- SQUAD FORMATION ----------------
let SEL = 0
function squad(el) {
  const P = X.P(), team = squadCards(), lead = team[0]
  el.classList.add('ss-page', 'ss-squad-page')
  const LI = X.leaderInfo(team.slice(0, 3).filter(Boolean)), power = X.teamPower(team.filter(Boolean))
  const leadTxt = lead?.lead ? `${lead.lead.cats.join(' & ').toUpperCase()}` : '—'
  const plat = (i, cls) => { const c = team[i]; return `<div class="ss-plat ${cls} ${SEL === i ? 'sel' : ''}" data-slot="${i}">${i === 0 ? '<span class="ss-lead-tag">LEADER</span>' : ''}<div class="ss-sprite" style="${c ? spriteStyle(c, 0) : ''}"></div><i class="ss-pad"></i><b>${c ? esc(c.name) : '+'}</b></div>` }
  const owned = X.owned().map(c => X.eff(c))
  el.innerHTML = `<div class="ss-bg ss-cap"></div>${topBar('SQUAD FORMATION')}
    <div class="ss-teams">${[1, 2, 3, 4, 5, 6].map(n => `<button class="${n === 1 ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="ss-count">${team.slice(0, 3).filter(Boolean).length} / 3 BATTLE FIGHTERS</div>
    <div class="ss-stage">${plat(1, 'l')}${plat(0, 'c')}${plat(2, 'r')}</div>
    <div class="ss-options"><b>LINEUP OPTIONS</b><small>Extra choices before battle</small>${[3, 4, 5].map(i => `<button class="ss-opt ${SEL === i ? 'sel' : ''}" data-slot="${i}">${team[i] ? face(team[i]) : '+'}</button>`).join('')}</div>
    <aside class="ss-panel">
      <div class="ss-pn"><h2>${esc(lead?.name || '—')}</h2><span class="ss-lead-badge">✓ LEADER</span></div>
      <div class="ss-ver">${esc(lead?.ver || '')}</div><div class="ss-stars">${stars(lead?.dia)}</div>
      <div class="ss-skill"><span class="lab">LEADER SKILL</span><b>${esc(leadTxt)}</b><ul>${lead?.lead ? `<li>+${lead.lead.pct}% HP</li><li>+${lead.lead.pct}% ATK &amp; DEF</li>${lead.lead.ki ? `<li>+${lead.lead.ki} Energy per turn</li>` : ''}` : ''}</ul></div>
      <div class="ss-z"><span class="lab">Z ABILITY</span><p>${esc(lead?.pas?.d?.split('Z Ability:')[1] || '')}</p></div>
      <div class="ss-pow"><span class="lab">SQUAD POWER</span><b>${power.toLocaleString()}</b></div>
      <div class="ss-boost">${LI.n}/3 FIGHTERS BOOSTED BY LEADER</div>
      <button class="ss-save">SAVE SQUAD</button>
    </aside>
    <div class="ss-coll"><h3>FIGHTER<br>COLLECTION</h3><div class="ss-row">${owned.map(c => `<button class="ss-cc ${P.team.includes(c.key) ? 'in' : ''}" data-key="${esc(c.key)}">${face(c)}</button>`).join('')}${Array.from({ length: Math.max(0, 6 - owned.length) }, () => '<span class="ss-cc lock">🔒</span>').join('')}</div>
      <div class="ss-filt"><button class="on">ALL</button><button>SAIYANS</button><button>NAMEKIANS</button></div></div>
    ${bottomNav('team')}`
  // tap a slot to select it, tap a fighter to place them there (swaps if already in the squad)
  el.querySelectorAll('[data-slot]').forEach(s => s.onclick = () => { SEL = +s.dataset.slot; X.rerender() })
  el.querySelectorAll('.ss-cc[data-key]').forEach(b => b.onclick = async () => {
    const k = b.dataset.key, t = P.team.slice(), from = t.indexOf(k)
    if (from >= 0) [t[from], t[SEL]] = [t[SEL], t[from]]; else t[SEL] = k
    const r = await X.act('team', { team: t }); if (!r.error) X.rerender()
  })
  el.querySelector('.ss-save').onclick = () => X.toast('Squad saved', 'ok')
  wire(el)
}

export function installS7(ctx) {
  X = ctx
  document.body.classList.add('s7')
  ctx.PAGES.home = home
  ctx.PAGES.team = squad
}
