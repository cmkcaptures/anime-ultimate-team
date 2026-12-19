// Console-style home: focus menu, big character render, button prompts, title screen
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]

const OPTS = [
  { go: 'story', l: 'STORY', s: 'Road to Number One', ac: '#ffd60a', art: 'hawks', tag: 'NEW CHAPTER',
    t: 'CHAPTER 1 · DEBUT NIGHT', d: 'The new Billboard Chart is live. You debut at #99. A villain attack is about to make your name.', p: 0.1, pl: 'CH 1 / 10' },
  { go: 'battle', l: 'BATTLE', s: 'Dead Zone · Events', ac: '#ec1f2e', art: 'nomu',
    t: 'DEAD ZONE · NOMU SURGE', d: 'High-end Nomu flood the district. Break their guard layers before they regenerate.', p: 0.35, pl: 'STAGE 4 / 12' },
  { go: 'battle', l: 'VERSUS', s: 'Ranked · Silver II', ac: '#29d3ff', art: 'endeavor',
    t: 'RANKED SEASON 1', d: 'Climb against other agencies. Every win moves you on the live chart.', p: 0.6, pl: 'SILVER II' },
  { go: 'team', l: 'AGENCY', s: 'Team · Sidekicks', ac: '#33d158', art: 'mirko',
    t: 'YOUR AGENCY', d: 'Pick 3 fighters and 2 sidekicks. Team-ups unlock when partners fight together.', p: 0.5, pl: '5 / 5 SLOTS' },
  { go: 'recruit', l: 'RECRUIT', s: 'New Era banner', ac: '#ff6a10', art: 'allmight', tag: 'FREE PULL',
    t: 'NEW ERA BANNER', d: 'Featured heroes from the first chart of the new era. One free recruit today.', p: 0.2, pl: 'ENDS 6D' },
  { go: 'items', l: 'WORKSHOP', s: 'Gear · Support items', ac: '#8a5aff', art: 'deku',
    t: 'SUPPORT GEAR', d: 'Craft and upgrade support items that boost Quirks and reduce Strain.', p: 0.75, pl: '12 ITEMS' }]

const NEWS = [['BILLBOARD', 'New chart drops in 2 days. Endeavor holds #1.'], ['EVENT', 'Nomu Surge: double rewards this weekend.'], ['BANNER', 'New Era banner is live with a free recruit.'], ['NEWS', 'Villain sightings rising in the industrial district.']]

let titled = false
let ac
const snd = (f, d = .06, type = 'triangle', v = .03) => { try { ac ||= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, ac.currentTime); o.frequency.exponentialRampToValueAtTime(f * .5, ac.currentTime + d); g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d) } catch { } }

export function home2(app, { go, save }) {
  const name = (save.name || 'ROOKIE').toUpperCase(), rank = save.rank || 99
  let f = 0, n = 0, alive = true
  app.innerHTML = `<div class="h2">
    <div class="h2-art"><div class="a0"></div><div class="a1"></div><span class="h2-sweep"></span></div>
    <div class="h2-shade"></div>
    <header class="h2-top">
      <div class="pp"><span class="rk"><small>RANK</small><b>#${rank}</b></span><span class="who"><b>${name}</b><small>Rookie Pro · Agency LV 1</small><i><em style="width:34%"></em></i></span></div>
      <span class="sp"></span>
      <span class="cy"><i class="g">¥</i><b>24,500</b></span><span class="cy"><i class="s">◆</i><b>${(save.gems ?? 3000).toLocaleString()}</b></span>
      <span class="clk"></span>
    </header>
    <div class="h2-logo"><b>PLUS ULTRA</b><span>ROAD TO NUMBER ONE</span></div>
    <nav class="h2-menu">${OPTS.map((o, i) => `<button class="hop" data-i="${i}" style="--ac:${o.ac};--i:${i}"><span class="bar"></span><span class="n">0${i + 1}</span><span class="tx"><b>${o.l}</b><small>${o.s}</small></span>${o.tag ? `<span class="tg">${o.tag}</span>` : ''}</button>`).join('')}<span class="hl"></span></nav>
    <aside class="h2-info"><span class="k"></span><b class="t"></b><p class="d"></p><div class="pr"><i><em></em></i><span></span></div><span class="go">ENTER<em>▶</em></span></aside>
    <div class="h2-news"><span class="q">Q</span><div class="nw"><small></small><span></span></div><span class="q">E</span><div class="dots">${NEWS.map(() => '<i></i>').join('')}</div></div>
    <footer class="h2-keys"><span><kbd>↑</kbd><kbd>↓</kbd>Select</span><span><kbd>ENTER</kbd>Confirm</span><span><kbd>Q</kbd><kbd>E</kbd>News</span><span><kbd>ESC</kbd>Title</span></footer>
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
    $('.k', inf).textContent = o.l; $('.t', inf).textContent = o.t; $('.d', inf).textContent = o.d; $('.pr em', inf).style.width = o.p * 100 + '%'; $('.pr span', inf).textContent = o.pl
    if (!quiet) snd(1100, .04) }
  const news = d => { n = (n + d + NEWS.length) % NEWS.length; const w = $('.nw', root); w.classList.remove('in'); void w.offsetWidth; w.classList.add('in'); $('small', w).textContent = NEWS[n][0]; $('span', w).textContent = NEWS[n][1]; $$('.dots i', root).forEach((x, j) => x.classList.toggle('on', j === n)) }
  const pick = () => { const b = ops[f]; b.classList.add('press'); snd(260, .16, 'square', .05); setTimeout(() => go(OPTS[f].go), 260) }
  ops.forEach((b, i) => { b.onmouseenter = () => f !== i && focus(i); b.onclick = () => { focus(i, true); pick() } })
  $('.h2-info .go', root).onclick = pick
  $$('.h2-news .q', root).forEach((q, i) => q.onclick = () => news(i ? 1 : -1))

  const title = $('.h2-title', root)
  const enter = () => { if (title.classList.contains('gone')) return; title.classList.add('gone'); root.classList.add('live'); snd(520, .3, 'sawtooth', .04); titled = true }
  if (titled) { title.classList.add('gone', 'skip'); root.classList.add('live') }
  title.onclick = enter

  const key = e => { if (!title.classList.contains('gone')) { e.preventDefault(); return enter() }
    const k = e.key
    if (k === 'ArrowDown' || k === 's') { e.preventDefault(); focus(f + 1) } else if (k === 'ArrowUp' || k === 'w') { e.preventDefault(); focus(f - 1) }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); pick() } else if (k === 'q' || k === 'Q') news(-1); else if (k === 'e' || k === 'E') news(1)
    else if (k === 'Escape') { titled = false; title.classList.remove('gone', 'skip'); root.classList.remove('live') } }
  addEventListener('keydown', key)
  const par = e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; root.style.setProperty('--px', x); root.style.setProperty('--py', y) }
  addEventListener('pointermove', par)
  const clk = () => { if (!alive) return; const c = $('.clk', root); if (c) c.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) }
  clk(); const t1 = setInterval(clk, 10000), t2 = setInterval(() => news(1), 6000)
  requestAnimationFrame(() => { focus(0, true); news(0) })
  return () => { alive = false; removeEventListener('keydown', key); removeEventListener('pointermove', par); clearInterval(t1); clearInterval(t2) }
}
