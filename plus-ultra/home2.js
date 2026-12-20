// Console-style home: focus menu, big character render, button prompts, title screen
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]

const NEWS = [['BILLBOARD', 'New chart drops in 2 days. Endeavor holds #1.'], ['EVENT', 'Night Patrol is open. Level up your team.'], ['BANNER', 'New Era banner is live with a free recruit.'], ['NEWS', 'Villain sightings rising in the industrial district.']]

let titled = false
import { sfx } from './fx.js'
import { freeReady, BANNERS } from './pull.js'
import { MILES, claimable, daily } from './progress.js'
import { team as myTeam, owned, need } from './team.js'
const snd = f => sfx(f >= 1000 ? 'hover' : f >= 600 ? 'ui' : f >= 450 ? 'start' : f >= 300 ? 'back' : f >= 200 ? 'select' : 'deny')

export function home2(app, { go, save }) {
  const name = (save.name || 'ROOKIE').toUpperCase(), rank = save.rank || 99, done1 = !!save.ch1done, free = freeReady(), tn = myTeam().filter(Boolean).length,
    O = owned(), alv = Math.max(1, Object.values(O).reduce((n, c) => n + (c.lv || 1), 0) - Object.keys(O).length + 1), apc = Math.round(Object.values(O).reduce((n, c) => n + (c.xp || 0) / need(c.lv || 1), 0) / Math.max(1, Object.keys(O).length) * 100),
    next = MILES.find(m => rank > m.r), cl = claimable(), done = daily().c.length,
    ptitle = rank <= 10 ? 'Top Ten Hero' : rank <= 50 ? 'Rising Pro' : 'Rookie Pro'
  const OPTS = [
    { go: 'story', l: 'STORY', s: 'Road to Number One', ac: '#ffd60a', art: 'hawks', tag: done1 ? (save.sfDone ? '' : 'NEW SIDE STORY') : 'START HERE',
      t: done1 ? 'CHAPTER 2 · THE RIVAL' : 'CHAPTER 1 · DEBUT NIGHT', d: done1 ? 'New side story: the UA Sports Festival. Then take your team into the sim against the finalists. Chapter 2 is in the works.' : 'The new Billboard Chart is live. You debut at #99. A villain attack is about to make your name.', p: done1 ? .1 : 0, pl: done1 ? 'CH 1 CLEARED' : 'CH 1 / 10' },
    { go: 'battle', l: 'BATTLE', s: 'Patrol · Exhibition', ac: '#ec1f2e', art: 'nomu',
      t: 'BATTLE', d: 'Night Patrol against villains, or an Exhibition match against a rival agency. Win XP and Gems and level up your cards.', p: 1, pl: '2 MODES OPEN' },
    { go: 'team', l: 'AGENCY', s: 'Team · Bonds', ac: '#33d158', art: 'mirko',
      t: 'YOUR AGENCY', d: 'Pick 3 fighters, a leader and 3 supports. Bonds and leader skills power up the whole team.', p: tn / 6, pl: `${tn} / 6 SLOTS` },
    { go: 'recruit', l: 'RECRUIT', s: 'Banners', ac: '#ff6a10', art: 'todoroki', tag: free ? 'FREE PULL' : 'NEW BANNER',
      t: 'SPORTS FESTIVAL BANNER', d: free ? 'Your daily free recruit is ready. Deku, Todoroki and Bakugo are rate up.' : 'Triple SSR rate up: Deku, Todoroki, Bakugo. Your next free recruit comes tomorrow.', p: .2, pl: 'ENDS ' + BANNERS[0].ends },
    { go: 'billboard', l: 'BILLBOARD', s: 'The Hero Chart', ac: '#ffd60a', art: 'endeavor', tag: '',
      t: `RANK #${rank}`, d: next ? `${rank - next.r} places to ${next.n}. Win battles to climb: S rank jumps 3 places.` : 'You are the Number One hero.', p: (99 - rank) / 98, pl: next ? `NEXT · #${next.r}` : 'NUMBER ONE' },
    { go: 'missions', l: 'MISSIONS', s: 'Daily', ac: '#2ad8ff', art: 'hawks', tag: cl ? `${cl} READY` : '',
      t: 'DAILY MISSIONS', d: cl ? `${cl} reward${cl > 1 ? 's' : ''} waiting. Missions reset at midnight.` : 'Win battles, recruit and level up cards for daily Gems.', p: done / 5, pl: `${done} / 5 DONE` },
    { l: 'WORKSHOP', s: 'Coming soon', ac: '#8a5aff', art: 'deku', tag: 'SOON', soon: 1,
      t: 'SUPPORT GEAR', d: 'Gear that boosts Quirks and cuts Strain. This part of the game is still being built.', p: 0, pl: 'IN DEVELOPMENT' }]
  let f = 0, n = 0, alive = true
  app.innerHTML = `<div class="h2">
    <div class="h2-art"><div class="a0"></div><div class="a1"></div><span class="h2-sweep"></span></div>
    <div class="h2-shade"></div>
    <header class="h2-top">
      <div class="pp"><span class="rk"><small>RANK</small><b>#${rank}</b></span><span class="who"><b>${name}</b><small>${ptitle} · Agency LV ${alv}</small><i><em style="width:${apc}%"></em></i></span></div>
      <span class="sp"></span>
      <button class="h2-set" aria-label="Settings">⚙</button><span class="cy"><i class="s">◆</i><b>${(save.gems ?? 3000).toLocaleString()}</b></span>
      <span class="clk"></span>
    </header>
    <div class="h2-logo"><b>PLUS ULTRA</b><span>ROAD TO NUMBER ONE</span></div>
    <nav class="h2-menu">${OPTS.map((o, i) => `<button class="hop ${o.soon ? 'soon' : ''}" data-i="${i}" style="--ac:${o.ac};--i:${i}"><span class="bar"></span><span class="n">0${i + 1}</span><span class="tx"><b>${o.l}</b><small>${o.s}</small></span>${o.tag ? `<span class="tg">${o.tag}</span>` : ''}</button>`).join('')}<span class="hl"></span></nav>
    <aside class="h2-info"><span class="k"></span><b class="t"></b><p class="d"></p><div class="pr"><i><em></em></i><span></span></div><span class="go">ENTER<em>▶</em></span></aside>
    <div class="h2-news"><span class="q">Q</span><div class="nw"><small></small><span></span></div><span class="q">E</span><div class="dots">${NEWS.map(() => '<i></i>').join('')}</div></div>
    <footer class="h2-keys"><span><kbd>↑</kbd><kbd>↓</kbd>Select</span><span><kbd>ENTER</kbd>Confirm</span><span><kbd>Q</kbd><kbd>E</kbd>News</span><span><kbd>O</kbd>Settings</span><span><kbd>ESC</kbd>Title</span></footer>
    <div class="h2-title"><div class="h2-logo big"><b>PLUS ULTRA</b><span>ROAD TO NUMBER ONE</span></div><p>PRESS ANY KEY</p><small>A fan-made hero card battler</small></div>
  </div>`
  const root = $('.h2', app), ops = $$('.hop', root), hl = $('.hl', root), A = [$('.a0', root), $('.a1', root)]
  let layer = 0
  const setArt = k => { const nx = A[layer ^ 1]; nx.style.backgroundImage = `url(art/${k}.webp)`; nx.classList.add('on'); A[layer].classList.remove('on'); layer ^= 1
    const sw = $('.h2-sweep', root); sw.classList.remove('go'); void sw.offsetWidth; sw.classList.add('go') }
  const focus = (i, quiet) => { f = (i + OPTS.length) % OPTS.length; const o = OPTS[f]
    ops.forEach((b, j) => b.classList.toggle('on', j === f))
    const b = ops[f]; hl.style.transform = `translateY(${b.offsetTop}px)`; hl.style.height = b.offsetHeight + 'px'; hl.style.setProperty('--ac', o.ac)
    root.style.setProperty('--ac', o.ac); setArt(o.art)
    const inf = $('.h2-info', root); inf.classList.remove('in'); void inf.offsetWidth; inf.classList.add('in')
    $('.k', inf).textContent = o.l; $('.t', inf).textContent = o.t; $('.d', inf).textContent = o.d; $('.pr em', inf).style.width = o.p * 100 + '%'; $('.pr span', inf).textContent = o.pl; $('.go', inf).style.visibility = o.soon ? 'hidden' : ''
    if (!quiet) snd(1100, .04) }
  const news = d => { n = (n + d + NEWS.length) % NEWS.length; const w = $('.nw', root); w.classList.remove('in'); void w.offsetWidth; w.classList.add('in'); $('small', w).textContent = NEWS[n][0]; $('span', w).textContent = NEWS[n][1]; $$('.dots i', root).forEach((x, j) => x.classList.toggle('on', j === n)) }
  const pick = () => { const b = ops[f]; if (OPTS[f].soon) { snd(120); b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(0)' }], 260); return } b.classList.add('press'); snd(260, .16, 'square', .05); setTimeout(() => go(OPTS[f].go), 260) }
  ops.forEach((b, i) => { b.onmouseenter = () => f !== i && focus(i); b.onclick = () => { focus(i, true); pick() } })
  $('.h2-info .go', root).onclick = pick
  $('.h2-set', root).onclick = () => { snd(700); go('settings') }
  $$('.h2-news .q', root).forEach((q, i) => q.onclick = () => news(i ? 1 : -1))

  const title = $('.h2-title', root)
  const enter = () => { if (title.classList.contains('gone')) return; title.classList.add('gone'); root.classList.add('live'); snd(520, .3, 'sawtooth', .04); titled = true }
  if (titled) { title.classList.add('gone', 'skip'); root.classList.add('live') }
  title.onclick = enter

  const key = e => { if (!title.classList.contains('gone')) { e.preventDefault(); return enter() }
    const k = e.key
    if (k === 'ArrowDown' || k === 's') { e.preventDefault(); focus(f + 1) } else if (k === 'ArrowUp' || k === 'w') { e.preventDefault(); focus(f - 1) }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); pick() } else if (k === 'q' || k === 'Q') news(-1); else if (k === 'e' || k === 'E') news(1)
    else if (k === 'o' || k === 'O') go('settings')
    else if (k === 'Escape') { titled = false; title.classList.remove('gone', 'skip'); root.classList.remove('live') } }
  addEventListener('keydown', key)
  const par = e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; root.style.setProperty('--px', x); root.style.setProperty('--py', y) }
  addEventListener('pointermove', par)
  const clk = () => { if (!alive) return; const c = $('.clk', root); if (c) c.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) }
  clk(); const t1 = setInterval(clk, 10000), t2 = setInterval(() => news(1), 6000)
  requestAnimationFrame(() => { focus(0, true); news(0) })
  return () => { alive = false; removeEventListener('keydown', key); removeEventListener('pointermove', par); clearInterval(t1); clearInterval(t2) }
}
