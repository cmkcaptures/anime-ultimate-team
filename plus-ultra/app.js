import { battle2, shop2, team2, items2 } from './screens2.js'
import { settings } from './settings.js'
import { music } from './music.js'
import { home2 } from './home2.js'
import { agency } from './teamui.js'
import { recruit } from './recruit.js'
import { debutAfter, xpScreen } from './story.js'
import { team as myTeam, mods, award, addGems } from './team.js'
import { fight } from './fight.js'
import { opening, firstFight, SAVE } from './opening.js'
// Plus Ultra: every screen. Card art drops in from art/<key>.webp; until then each card shows a big letter
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]
const app = $('#app')

// simple line icons
const I = {
  fist: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 10V6.5a1.5 1.5 0 013 0V9h.5V5.5a1.5 1.5 0 013 0V9h.5V6a1.5 1.5 0 013 0v3h.5V7.5a1.5 1.5 0 013 0V14a7 7 0 01-7 7h-1a6 6 0 01-6-6v-2.5L5 11a1.5 1.5 0 012-2z"/></svg>',
  vs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path d="M3 5l4 14 4-14M21 7c-1-2-6-2-6 1.5S21 11 21 15s-5 4-6 2"/></svg>',
  team: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="7" r="3.5"/><circle cx="5" cy="9" r="2.5"/><circle cx="19" cy="9" r="2.5"/><path d="M5 21v-3a7 7 0 0114 0v3zM0 20v-2a5 5 0 015-5h1a8 8 0 00-2 5v2zM24 20v-2a5 5 0 00-5-5h-1a8 8 0 012 5v2z"/></svg>',
  shop: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 8h18l-1.5 13h-15zM8 8V6a4 4 0 018 0v2h-2V6a2 2 0 00-4 0v2z"/></svg>',
  item: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 2h6v2h-1v5l6 10a2 2 0 01-2 3H6a2 2 0 01-2-3l6-10V4H9z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="5" width="18" height="14"/><path d="M3 6l9 7 9-7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 3L5 12l10 9v-6h6V9h-6z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 4h7a3 3 0 013 3v14a3 3 0 00-3-3H3zM21 4h-6a2 2 0 00-1 .3V20a3 3 0 012-1h5z"/></svg>',
  skull: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a9 9 0 00-9 9c0 3 1.5 5 3 6v3h3v-2h2v2h2v-2h2v2h3v-3c1.5-1 3-3 3-6a9 9 0 00-9-9zM8.5 9a2 2 0 110 4 2 2 0 010-4zm7 0a2 2 0 110 4 2 2 0 010-4zM12 14l1.5 2.5h-3z"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12v3h3v3a5 5 0 01-5 5 6 6 0 01-3 2v3h4v3H7v-3h4v-3a6 6 0 01-3-2 5 5 0 01-5-5V6h3zm-1 5v1a3 3 0 001.5 2.6A9 9 0 016 8zm14 0h-1a9 9 0 01-.5 3.6A3 3 0 0019 9z"/></svg>',
  weight: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M1 10h2V7h3v10H3v-3H1zM23 10h-2V7h-3v10h3v-3h2zM7 11h10v2H7zM7 5h3v14H7zM14 5h3v14h-3z"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21l-9-9a5.5 5.5 0 018-7.5L12 5l1-1a5.5 5.5 0 018 7.5z"/></svg>',
  ticket: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 6h20v4a2 2 0 000 4v4H2v-4a2 2 0 000-4zm13 1v2h2V7zm0 4v2h2v-2zm0 4v2h2v-2z"/></svg>',
  badge: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1l3 3h4v4l3 3-3 3v4h-4l-3 3-3-3H5v-4l-3-3 3-3V4h4zm0 6l-1.5 3.2L7 10.6l2.6 2.3-.7 3.5L12 14.7l3.1 1.7-.7-3.5 2.6-2.3-3.5-.4z"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 2h11l4 4v16H5zm10 1v4h4M8 10h9v1.5H8zm0 3.5h9V15H8zm0 3.5h6v1.5H8z"/></svg>',
  wrench: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 6.5a5.5 5.5 0 01-7.6 5.1L5 20a2 2 0 01-3-3l8.4-8.4A5.5 5.5 0 0117.5 1l-3 3 1 3 3 1z"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1l9 4v6c0 6-4 10.5-9 12-5-1.5-9-6-9-12V5z"/></svg>',
  gem: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12l4 6-10 12L2 9zm1.5 2L5 9h4l2-4zm5.5 0l2 4h4l-2.5-4z"/></svg>'
}

// the cast: names label your card art. Lines are our own, not quotes
const CAST = [
  { k: 'deku', n: 'IZUKU MIDORIYA', h: 'DEKU', q: 'POWER STOCKPILE', r: 5, c1: '#2fd15a', say: ['Every fight is a notebook page. I am taking notes.', 'Full power. Arms first, apologies later!', 'Somebody needs help. That is enough of a reason.'], fx: 'KRA-KOOM!' },
  { k: 'bakugo', n: 'KATSUKI BAKUGO', h: 'BAKUGO', q: 'EXPLOSION', r: 5, c1: '#ff7a10', say: ['Second place is just first loser. Move.', 'Sweat, spark, boom. Easy maths.', 'I win. Then I win again. Then you go home.'], fx: 'BA-BOOM!' },
  { k: 'todoroki', n: 'SHOTO TODOROKI', h: 'TODOROKI', q: 'HALF COLD HALF HOT', r: 4, c1: '#4aa8ff', say: ['Left or right. Wrong answer either way.', 'Cold to stop you. Heat to finish it.', 'I fight with all of it now.'], fx: 'KSSHHH!' },
  { k: 'allmight', n: 'TOSHINORI YAGI', h: 'ALL MIGHT', q: 'POWER STOCKPILE', r: 6, c1: '#ffcf1a', say: ['Chin up, young one! A hero smiles first.', 'One punch for every person watching!', 'The world needs a symbol. Today, that is us.'], fx: 'DOOOM!' },
  { k: 'uraraka', n: 'OCHACO URARAKA', h: 'URARAKA', q: 'ZERO GRAVITY', r: 4, c1: '#ff6aa8', say: ['Touch, float, drop. Done!', 'Up you go. Mind the ceiling.', 'Saving people is the whole job. All of them.'], fx: 'FWOOSH!' },
  { k: 'shigaraki', n: 'TOMURA SHIGARAKI', h: 'SHIGARAKI', q: 'DECAY', r: 6, c1: '#9a90c0', say: ['Everything here is already falling apart. I just help.', 'Five fingers. That is all it takes.', 'Your heroes broke this world first.'], fx: 'KRRRK...' }]
const NEWS = ['Hero rankings: the new top ten drops tonight', 'Festival entries are now open', 'Villain sightings rising in the industrial district', 'Dead Zone boss returns this weekend', 'New banner now live', 'Work-studies begin Monday for first years']
const save = { hi: +(localStorage.pu_hero || 0) }

// ---------- shared ----------
let world = null
function stage(grade) {
  if (!world) { world = document.createElement('div'); world.className = 'world'; world.innerHTML = '<div class="grade"></div><div class="dotsL"></div><div class="dotsR"></div><div class="lines"></div><div class="vig"></div>'; document.body.prepend(world); import('./bg3d.js').then(m => m.city(world)).catch(() => { }) }
  world.querySelector('.grade').className = 'grade ' + (grade || '')
}
const top = () => `<header class="top">
  <button class="me" data-go="team"><span class="av">AGENCY</span><span><b>YOUR AGENCY</b><span class="xp">LV 12 <i></i> RANK #4,213</span></span></button>
  <span class="sp"></span>
  <span class="cur"><span class="c">¥</span><b>24,500</b><span class="plus">+</span></span>
  <span class="cur"><span class="c t">★</span><b>1,280</b><span class="plus">+</span></span>
  <button class="ib" aria-label="Mail">${I.mail}<span class="dot"></span></button>
  <button class="ib" aria-label="Settings">${I.gear}</button>
</header>`
const ticker = () => `<div class="tick"><span class="lab"><i></i>HERO NEWS</span><span class="run">${NEWS.map(n => `<b>★</b>${n}`).join('')}</span></div>`
const head = (title, sub, info) => `<div class="hd"><button class="back" data-go="home">${I.back}BACK</button><div class="stamp"><span class="a">${title}</span><span class="b">${sub}</span></div><span class="sp"></span><div class="info">${info || ''}</div></div>`
const art = (el, k) => { if (!k) return; const img = new Image(); img.onload = () => { el.style.backgroundImage = `url(${img.src})`; el.textContent = '' }; img.src = `art/${k}.webp` }

const boom = (w, x, y) => { const s = document.createElement('span'); s.className = 'sfx'; s.textContent = w; s.style.left = x - 90 + 'px'; s.style.top = y - 60 + 'px'; document.body.append(s); setTimeout(() => s.remove(), 800)
  for (let i = 0; i < 10; i++) { const p = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 80; p.className = 'spark'; p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.setProperty('--x', Math.cos(a) * d + 'px'); p.style.setProperty('--y', Math.sin(a) * d + 'px'); p.style.setProperty('--r', a * 57 + 90 + 'deg'); document.body.append(p); setTimeout(() => p.remove(), 520) } }

// ---------- home ----------
function home() {
  stage('')
  const MENU = [['battle', 'BATTLE', 'STORY · DEAD ZONE', I.fist, 'var(--red)', 'NEW CHAPTER', 1], ['battle', 'PVP', 'RANKED · SILVER II', I.vs, 'var(--cyan)'], ['team', 'TEAM', '3 FIGHTERS · 2 SUPPORT', I.team, 'var(--grn)'], ['shop', 'SHOP', 'NEW BANNER', I.shop, 'var(--yel)', 'FREE PULL'], ['items', 'ITEMS', 'GEAR · TRAINING', I.item, 'var(--vio)']]
  app.innerHTML = `${top()}<div class="stamp"><span class="a">PLUS ULTRA</span><span class="b">HERO CARD BATTLE</span></div>
  <main class="home">
    <nav class="menu">
      ${MENU.map(([g, l, d, ic, ac, bd, hero], i) => `<button class="mi ${hero ? 'hero sel' : ''}" style="--i:${i};--ac:${ac}" data-go="${g}"><span class="ic">${ic}</span><span class="lb">${l}</span><span class="ds">${d}</span>${bd ? `<span class="bd">${bd}</span>` : ''}</button>`).join('')}
      <div class="pnl miss"><span class="tag y"><span>DAILY MISSION</span></span><div class="row"><span>Rescue 5 civilians in battle</span><b>3 / 5</b></div><div class="bar"><i style="width:60%"></i></div></div>
    </nav>
    <section class="cast">
      ${CAST.map((x, i) => `<button class="st ${i === save.hi ? 'on' : ''}" data-h="${i}" style="--c1:${x.c1};--i:${i}" aria-label="${x.n}">
        <span class="bgc"></span><span class="rays"></span><span class="ini">${x.h[0]}</span><span class="art" data-k="${x.k}"></span><span class="gl"></span><span class="edge"></span>
        <span class="rar">${'<i></i>'.repeat(x.r)}</span><span class="nm">${x.n}</span>
        <span class="meta"><span>${x.q}</span><b>${x.h}</b></span><span class="ink"></span></button>`).join('')}
      <div class="say"><b></b><span></span></div>
    </section>
  </main>
  <div class="keys"><span><b>TAP</b>a hero</span><span><b>↑↓</b>menu</span><span><b>ENTER</b>go</span></div>${ticker()}`
  $$('.st .art').forEach(el => art(el, el.dataset.k))
  const say = $('.say'); let t; const q = {}
  const talk = i => { const x = CAST[i]; say.querySelector('b').textContent = x.h; say.querySelector('span').textContent = x.say[(q[i] = (q[i] ?? -1) + 1) % x.say.length]; say.classList.add('on'); clearTimeout(t); t = setTimeout(() => say.classList.remove('on'), 2800) }
  $$('.st').forEach(b => b.onclick = e => { const i = +b.dataset.h; $$('.st').forEach(o => o.classList.toggle('on', o === b)); save.hi = i; localStorage.pu_hero = i; talk(i); boom(CAST[i].fx, e.clientX, e.clientY) })
  const items = $$('.mi'); items.forEach(b => b.onmouseenter = () => items.forEach(o => o.classList.toggle('sel', o === b)))
  const key = e => { const k = items.findIndex(o => o.classList.contains('sel')); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = (k + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length; items.forEach((o, j) => o.classList.toggle('sel', j === n)) } else if (e.key === 'Enter' && k >= 0 && document.activeElement === document.body) items[k].click() }
  addEventListener('keydown', key); off.push(() => removeEventListener('keydown', key))
  setTimeout(() => talk(save.hi), 900)
}

// ---------- battle ----------
function battle() {
  stage('red')
  app.innerHTML = `${top()}<main class="scr">${head('BATTLE', 'CHOOSE YOUR FIGHT', 'STAMINA <b>84 / 100</b>')}
  <div class="body b-grid">
    <button class="mode lg" data-go="story" style="--m1:#ffb000;--m2:#b0300a;grid-row:1/3"><span class="glyph">${I.book}</span><span class="tp"><span class="tag y"><span>STORY</span></span><span class="tag r"><span>NEW CHAPTER</span></span></span>
      <span class="sub">CHAPTER 1</span><span class="big">DEBUT NIGHT</span><div class="chap">${'d,d,d,d,c,,,,'.split(',').map(c => `<i class="${c}"></i>`).join('')}</div>
      <div class="stats"><span><b>4 / 9</b>STAGES</span><span><b>11</b>STARS</span><span><b>A</b>BEST RANK</span></div><span class="btn go"><span>CONTINUE</span></span><span class="ink"></span></button>
    <button class="mode" style="--m1:#3a1030;--m2:#12060e"><span class="glyph">${I.skull}</span><span class="tp"><span class="tag r"><span>DEAD ZONE</span></span></span><span class="sub">THIS WEEK</span><span class="big">THE BRUTE</span><div class="stats"><span><b>HARD</b>LEVEL</span><span><b>2d 4h</b>LEFT</span></div><span class="ink"></span></button>
    <button class="mode" style="--m1:#1a6aff;--m2:#0a1a6a"><span class="glyph">${I.vs}</span><span class="tp"><span class="tag"><span>PVP</span></span></span><span class="sub">RANKED SEASON 1</span><span class="big">SILVER II</span><div class="stats"><span><b>14-6</b>RECORD</span><span><b>+120</b>TO GOLD</span></div><span class="ink"></span></button>
    <button class="mode" style="--m1:#1aa890;--m2:#06302a"><span class="glyph">${I.weight}</span><span class="tp"><span class="tag"><span>TRAINING</span></span></span><span class="sub">NO STAMINA</span><span class="big">TRAINING<br>GROUND</span><span class="ink"></span></button>
    <button class="mode" style="--m1:#8a5aff;--m2:#1a0a3a"><span class="glyph">${I.trophy}</span><span class="tp"><span class="tag"><span>EVENT</span></span></span><span class="sub">HERO RANKINGS</span><span class="big">TOP 10 RUSH</span><span class="lockd">CLEAR CHAPTER 4 TO OPEN</span><span class="ink"></span></button>
  </div></main>${ticker()}`
}

// ---------- shop ----------
function shop() {
  stage('gold')
  const DEALS = [[I.item, 'Stamina drink ×5', 'Refill fast', '300 ¥'], [I.wrench, 'Support gear pack', '3 random pieces', '800 ¥'], [I.ticket, 'Recruit ticket', 'One free pull', '120 ★'], [I.gem, 'Starter bundle', 'Once only', '£2.99']]
  app.innerHTML = `${top()}<main class="scr">${head('SHOP', 'RECRUIT HEROES', 'PITY <b>42 / 80</b>')}
  <div class="body s-grid">
    <div class="ban"><span class="rays"></span><span class="timer"><span class="tag y"><span>FEATURED</span></span><span class="tag"><span>6D 11H LEFT</span></span></span>
      <div class="l"><span class="sub">RATE UP</span><span class="big">THE NUMBER<br>ONE</span><span class="rate"><b>3%</b> Supreme · <b>12%</b> Legendary</span>
        <div class="pulls"><button class="btn"><span>RECRUIT ×1</span><small>150 ★</small></button><button class="btn rd"><span>RECRUIT ×10</span><small>1,500 ★</small></button></div></div>
      <div class="cards">${[CAST[0], CAST[3], CAST[1]].map(x => `<span class="cd" data-k="${x.k}" style="--c1:${x.c1}">${x.h[0]}</span>`).join('')}</div></div>
    <div class="side">
      <button class="mode sb" style="--m1:#4a3a70;--m2:#0e0a1a"><span class="glyph">${I.skull}</span><span class="tag r"><span>VILLAINS</span></span><span class="big">VILLAIN<br>BANNER</span><span class="sub">Villain cards rate up</span><span class="ink"></span></button>
      <button class="mode sb" style="--m1:#1a8a5a;--m2:#06201a"><span class="glyph">${I.ticket}</span><span class="tag y"><span>FREE</span></span><span class="big">DAILY PULL</span><span class="sub">Ready now · resets 05:00</span><span class="ink"></span></button>
    </div>
    <div class="deals"><span class="hdr">DAILY DEALS</span>${DEALS.map(([ic, n, s, p]) => `<button class="pnl deal">${ic}<span><b>${n}</b><span class="sub">${s}</span></span><span class="pr">${p}</span></button>`).join('')}</div>
  </div></main>${ticker()}`
  $$('.cd').forEach(el => art(el, el.dataset.k))
}

// ---------- team ----------
function team() {
  stage('blue')
  const F = [[CAST[0], 'LEADER', 40, [92, 70, 84, 66]], [CAST[1], 'FIGHTER', 38, [96, 58, 80, 60]], [CAST[2], 'FIGHTER', 35, [84, 78, 70, 82]]]
  const st = v => [['POW', v[0], 'var(--red)'], ['DEF', v[1], 'var(--blue)'], ['SPD', v[2], 'var(--grn)'], ['QRK', v[3], 'var(--yel)']].map(([l, n, c]) => `<div class="stat" style="--sc:${c}"><span>${l}</span><div class="bar"><i style="width:${n}%"></i></div><em>${n}</em></div>`).join('')
  app.innerHTML = `${top()}<main class="scr">${head('TEAM', 'YOUR LINE-UP', 'TEAM POWER <b>12,480</b>')}
  <div class="body t-grid">
    ${F.map(([x, pos, lv, s]) => `<button class="slot" style="--c1:${x.c1}"><span class="pos"><span class="tag ${pos === 'LEADER' ? 'y' : ''}"><span>${pos}</span></span></span><span class="lv"><small>LV </small>${lv}</span><span class="pic" data-k="${x.k}">${x.h[0]}</span><span class="inf"><span class="q">${x.q}</span><b>${x.h}</b>${st(s)}</span></button>`).join('')}
    <div class="supp">${[CAST[4], { h: '+', q: 'EMPTY SLOT', c1: '#2a2540', k: '' }].map(x => `<button class="slot mini" style="--c1:${x.c1}"><span class="pos"><span class="tag"><span>SUPPORT</span></span></span><span class="pic" data-k="${x.k}">${x.h[0]}</span><span class="inf"><span class="q">${x.q}</span><b>${x.k ? x.h : 'Add support'}</b></span></button>`).join('')}</div>
    <div class="pnl syn"><span class="tag y"><span>TEAM BONUS</span></span><span class="pw">12,480</span><span class="sub">TEAM POWER</span>
      <div class="ln" style="--ac:var(--grn)"><b>SAME CLASS</b>3 students from one class: +10% Speed</div>
      <div class="ln" style="--ac:var(--org)"><b>OLD RIVALS</b>Deku and Bakugo together: assists hit 20% harder</div>
      <div class="ln" style="--ac:var(--cyan)"><b>FIRE AND ICE</b>Todoroki with any fire user: a free steam screen</div>
      <div class="btns"><button class="btn"><span>EDIT</span></button><button class="btn dk"><span>AUTO BEST</span></button></div></div>
  </div></main>${ticker()}`
  $$('.pic[data-k]').forEach(el => art(el, el.dataset.k))
}

// ---------- items ----------
const ITEMS = [
  ['Stamina Drink', 'use', I.item, 'var(--cyan)', 12, 'Refills 30 stamina so you can keep fighting story stages.'],
  ['Recovery Kiss', 'use', I.heart, 'var(--pink)', 3, 'Fully heals one fighter between Dead Zone rounds.'],
  ['Training Weights', 'train', I.weight, 'var(--grn)', 40, 'Gives a card 500 XP. Stack them to level a whole team.'],
  ['Quirk Notes', 'train', I.note, 'var(--yel)', 5, 'Reveals one hidden Quirk move before a boss fight.'],
  ['Hero License', 'train', I.badge, 'var(--org)', 1, 'Raises a card\u2019s level cap by 10.'],
  ['Recruit Ticket', 'tickets', I.ticket, 'var(--red)', 2, 'One free pull on any banner.'],
  ['Support Gauntlet', 'gear', I.wrench, 'var(--vio)', 1, '+8% Power. Fits any fighter.'],
  ['Capture Tape', 'gear', I.shield, 'var(--blue)', 2, '+6% Defence and a small chance to stun on hit.'],
  ['Gem Shard', 'tickets', I.gem, 'var(--cyan)', 30, 'Collect 50 to trade for a star ticket.']]
function items(tab = 'all', sel = 0) {
  stage('vio')
  const list = ITEMS.filter(x => tab === 'all' || x[1] === tab), it = list[sel] || list[0]
  app.innerHTML = `${top()}<main class="scr">${head('ITEMS', 'GEAR · TRAINING · TICKETS', `SLOTS <b>${ITEMS.length} / 200</b>`)}
  <div class="body i-grid">
    <div class="inv"><div class="tabs">${[['all', 'ALL'], ['use', 'RECOVERY'], ['train', 'TRAINING'], ['gear', 'GEAR'], ['tickets', 'TICKETS']].map(([k, l]) => `<button class="${k === tab ? 'on' : ''}" data-t="${k}">${l}</button>`).join('')}</div>
      <div class="cells">${list.map(([n, , ic, ac, c], i) => `<button class="pnl cell ${i === sel ? 'on' : ''}" style="--ac:${ac}" data-i="${i}"><span class="rr"></span><span class="n">×${c}</span><span class="ic">${ic}</span><b>${n}</b></button>`).join('')}</div></div>
    ${it ? `<div class="pnl det" style="--ac:${it[3]}"><span class="tag y"><span>${it[1].toUpperCase()}</span></span><span class="ic">${it[2]}</span><span class="big">${it[0]}</span><p>${it[5]}</p><div class="own"><span>OWNED</span><b>×${it[4]}</b></div><div class="btns"><button class="btn"><span>USE</span></button><button class="btn dk"><span>GET MORE</span></button></div></div>` : ''}
  </div></main>${ticker()}`
  $$('[data-t]').forEach(b => b.onclick = () => { app.classList.remove('in'); items(b.dataset.t, 0); wire() })
  $$('[data-i]').forEach(b => b.onclick = () => { app.classList.remove('in'); items(tab, +b.dataset.i); wire() })
}

// ---------- routing ----------
function story() { stage('red'); let stop
  const after = (n, R) => debutAfter(app, { name: n, R, done: () => go('team') })
  const fightNow = n => { stop = firstFight(app, n, (win, R) => win ? after(n, R) : fightNow(n)) }
  stop = opening(app, n => fightNow(n)); off.push(() => stop && stop()) }
function fightTest() { stage('red'); let stop; const n = SAVE().name || 'ROOKIE'; const f = () => { stop = firstFight(app, n, (win, R) => win ? debutAfter(app, { name: n, R, done: () => go('team') }) : f()) }; f(); off.push(() => stop && stop()) }
function patrol() { stage('red'); let stop; const T = myTeam(), mine = T.slice(0, 3)
  const f = () => { stop = fight(app, { mine, foes: ['thug1', 'nomu', 'thug2'], mods: mods(T), title: 'NIGHT PATROL', sub: 'Your team', bg: 'amcity', onQuit: () => go('battle'), onEnd: async (win, R) => { if (!win) return f(); const ups = award(T, 90 + Math.round(R.pts / 4)); addGems(100); await xpScreen(app, ups, { title: 'PATROL CLEARED', btn: 'BACK TO AGENCY', note: '+100 Gems' }); go('team') } }) }
  f(); off.push(() => stop && stop()) }
function versus() { stage('blue'); let stop; const T = myTeam(), mine = T.slice(0, 3), pros = ['mirko', 'hawks', 'endeavor'].sort(() => Math.random() - .5)
  const f = () => { stop = fight(app, { mine, foes: pros, mods: mods(T), title: 'EXHIBITION', sub: 'vs Rival Agency', bg: 'kamino', onQuit: () => go('battle'), onEnd: async (win, R) => { if (!win) return go('battle'); const ups = award(T, 60 + Math.round(R.pts / 6)); addGems(50); await xpScreen(app, ups, { title: 'EXHIBITION WON', btn: 'BACK', note: '+50 Gems' }); go('battle') } }) }
  f(); off.push(() => stop && stop()) }
function homeNew() { stage(''); off.push(home2(app, { go, save: SAVE() })) }
const scr2 = (fn, g) => () => { stage(g); off.push(fn(app, { go, save: SAVE() })) }
const SCREENS = { home: homeNew, versus, settings: () => { stage(''); off.push(settings(app, { go })) }, old: home, battle: scr2(battle2, 'red'), shop: scr2(shop2, 'gold'), team: () => { stage('blue'); off.push(agency(app, { go, save: SAVE() })) }, patrol, recruit: () => { stage('gold'); off.push(recruit(app, { go })) }, items: scr2(items2, 'vio'), oldbattle: battle, story, fight: fightTest, debut: () => { stage('red'); debutAfter(app, { name: SAVE().name, R: { g: 'S', pts: 400 }, done: () => go('team') }) } }
let off = []
const wire = () => $$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go))
function go(p, now) {
  const run = () => { off.forEach(f => f()); off = []; app.classList.remove('in'); void app.offsetWidth; app.classList.add('in'); (SCREENS[p] || home)(); wire(); music({ patrol: 'fight', versus: 'fight', fight: 'fight', story: 'epic', debut: 'epic' }[p] || 'menu'); if (location.hash.slice(1) !== p) history.replaceState(null, '', '#' + p) }
  if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) return run()
  const w = $('.wipe'); w.querySelector('span').textContent = ''; w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); setTimeout(run, 280)
}
go(location.hash.slice(1) || 'home', true)
addEventListener('hashchange', () => { const p = location.hash.slice(1); if (SCREENS[p]) go(p, true) })

// ---------- polish: 3D tilt, shine, count-ups, punchy sounds ----------
let ac; const snd = (f = 180, d = .12, type = 'square', vol = .05) => { try { ac ||= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, ac.currentTime); o.frequency.exponentialRampToValueAtTime(f * .4, ac.currentTime + d); g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d) } catch { } }
const TILT = '.mode, .slot, .ban, .deal, .cell, .miss'
document.addEventListener('pointermove', e => { const el = e.target.closest?.(TILT); document.querySelectorAll('.tilt').forEach(o => o !== el && (o.classList.remove('tilt'), o.style.removeProperty('--rx'), o.style.removeProperty('--ry')))
  if (!el) return; const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
  el.classList.add('tilt'); el.style.setProperty('--rx', (.5 - y) * 6 + 'deg'); el.style.setProperty('--ry', (x - .5) * 8 + 'deg'); el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%') })
let lastHover
document.addEventListener('pointerover', e => { const el = e.target.closest?.('.mi, .mode, .slot, .cell, .tabs button, .btn, .st'); if (el && el !== lastHover) { lastHover = el; snd(900, .04, 'triangle', .02) } })
document.addEventListener('click', e => { if (e.target.closest('button')) snd(220, .14, 'square', .04) })
const countUp = () => document.querySelectorAll('.syn .pw, .hd .info b, .cur b').forEach(el => { const m = el.textContent.match(/^([\d,]+)$/); if (!m) return; const end = +m[1].replace(/,/g, ''); if (end < 50) return; const t0 = performance.now(); const step = now => { const k = Math.min(1, (now - t0) / 700), v = Math.round(end * (1 - Math.pow(1 - k, 3))); el.textContent = v.toLocaleString('en-GB'); if (k < 1) requestAnimationFrame(step) }; requestAnimationFrame(step) })
new MutationObserver(() => { clearTimeout(countUp.t); countUp.t = setTimeout(countUp, 60) }).observe(app, { childList: true })
countUp()
