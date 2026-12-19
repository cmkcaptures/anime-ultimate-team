// Console-style sub screens: one shared frame (tabs, focus grid, detail panel, key prompts)
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]
let ac
const snd = (f, d = .05, type = 'triangle', v = .03) => { try { ac ||= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, ac.currentTime); o.frequency.exponentialRampToValueAtTime(f * .5, ac.currentTime + d); g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d) } catch { } }

// item: { t, s, k (art key), ac, tag, lock, big, stats:[[label,value]], bars:[[label,0-100]], d, btn, go }
function frame(app, { title, sub, ac: accent, tabs, cols = 3, go, save, toast }) {
  const name = (save.name || 'ROOKIE').toUpperCase(), rank = save.rank || 99
  let t = 0, f = 0, alive = true
  app.innerHTML = `<div class="h2 s2 live" style="--ac:${accent}">
    <div class="h2-art"><div class="a0"></div><div class="a1"></div><span class="h2-sweep"></span></div><div class="h2-shade s2-shade"></div>
    <header class="h2-top"><button class="s2-back" aria-label="Back"><kbd>ESC</kbd>BACK</button>
      <div class="s2-ttl"><b>${title}</b><small>${sub}</small></div><span class="sp"></span>
      <div class="pp"><span class="rk"><small>RANK</small><b>#${rank}</b></span><span class="who"><b>${name}</b><small>Rookie Pro</small></span></div>
      <span class="cy"><i class="g">¥</i><b>24,500</b></span><span class="cy"><i class="s">◆</i><b>${(save.gems ?? 3000).toLocaleString()}</b></span></header>
    <nav class="s2-tabs"><kbd>Q</kbd>${tabs.map((x, i) => `<button data-t="${i}">${x.n}</button>`).join('')}<kbd>E</kbd><span class="ul"></span></nav>
    <section class="s2-grid" style="--cols:${cols}"></section>
    <aside class="s2-det"></aside>
    <footer class="h2-keys"><span><kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd>Move</span><span><kbd>Q</kbd><kbd>E</kbd>Tabs</span><span><kbd>ENTER</kbd>Select</span><span><kbd>ESC</kbd>Back</span></footer>
    <div class="s2-toast"></div>
  </div>`
  const root = $('.s2', app), grid = $('.s2-grid', root), det = $('.s2-det', root), A = [$('.a0', root), $('.a1', root)]
  let layer = 0, lastArt = ''
  const setArt = k => { if (!k || k === lastArt) return; lastArt = k; const nx = A[layer ^ 1]; nx.style.backgroundImage = `url(art/${k}.webp)`; nx.classList.add('on'); A[layer].classList.remove('on'); layer ^= 1 }
  const items = () => tabs[t].items
  const say = m => { const el = $('.s2-toast', root); el.textContent = m; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on') }
  const drawTabs = () => { const bs = $$('.s2-tabs button', root); bs.forEach((b, i) => b.classList.toggle('on', i === t)); const b = bs[t], ul = $('.s2-tabs .ul', root); ul.style.width = b.offsetWidth + 'px'; ul.style.transform = `translateX(${b.offsetLeft}px)` }
  const drawGrid = () => {
    grid.innerHTML = items().map((it, i) => `<button class="s2-t ${it.big ? 'big' : ''} ${it.lock ? 'lock' : ''}" data-i="${i}" style="--ac:${it.ac || accent};--i:${i}">
      <span class="pic"${it.k ? ` style="background-image:url(art/${it.k}.webp)"` : ''}>${it.k ? '' : `<em>${it.ic || it.t[0]}</em>`}</span><span class="fade"></span>
      ${it.tag ? `<span class="tg">${it.tag}</span>` : ''}${it.lock ? '<span class="lk">LOCKED</span>' : ''}
      <span class="tx"><small>${it.s || ''}</small><b>${it.t}</b></span>${it.n != null ? `<span class="cnt">×${it.n}</span>` : ''}</button>`).join('')
    $$('.s2-t', grid).forEach((b, i) => { b.onmouseenter = () => f !== i && focus(i); b.onclick = () => { focus(i, true); act() } })
    root.classList.remove('swap'); void root.offsetWidth; root.classList.add('swap') }
  const focus = (i, quiet) => { const L = items().length; f = Math.max(0, Math.min(L - 1, i)); const it = items()[f]
    $$('.s2-t', grid).forEach((b, j) => b.classList.toggle('on', j === f))
    root.style.setProperty('--ac', it.ac || accent); setArt(it.k || tabs[t].k)
    det.innerHTML = `<span class="k">${tabs[t].n}</span><b class="t">${it.t}</b>${it.s ? `<small class="s">${it.s}</small>` : ''}
      ${it.stats ? `<div class="st">${it.stats.map(([l, v]) => `<span><b>${v}</b>${l}</span>`).join('')}</div>` : ''}
      ${it.bars ? `<div class="bars">${it.bars.map(([l, v]) => `<div><span>${l}</span><i><em style="width:${v}%"></em></i><b>${v}</b></div>`).join('')}</div>` : ''}
      <p class="d">${it.d || ''}</p>${it.lock ? `<span class="lkd">${it.lock}</span>` : `<button class="go">${it.btn || 'SELECT'}<kbd>ENTER</kbd></button>`}`
    $('.go', det) && ($('.go', det).onclick = act)
    det.classList.remove('in'); void det.offsetWidth; det.classList.add('in')
    if (!quiet) snd(1100, .04) }
  const tab = d => { t = (t + d + tabs.length) % tabs.length; f = 0; drawTabs(); drawGrid(); focus(0, true); snd(700, .06) }
  const act = () => { const it = items()[f]; if (it.lock) { snd(120, .2, 'square'); return say(it.lock) } const b = $$('.s2-t', grid)[f]; b?.classList.add('press'); snd(260, .16, 'square', .05)
    setTimeout(() => it.go ? go(it.go) : say(it.toast || `${it.t}: coming soon`), 220) }
  const back = () => { snd(400, .1); go('home') }
  $$('.s2-tabs button', root).forEach((b, i) => b.onclick = () => i !== t && tab(i - t))
  $$('.s2-tabs kbd', root).forEach((k, i) => { k.style.cursor = 'pointer'; k.onclick = () => tab(i ? 1 : -1) })
  $('.s2-back', root).onclick = back
  const key = e => { const k = e.key, c = +getComputedStyle(grid).getPropertyValue('--cols') || cols
    if (k === 'ArrowRight' || k === 'd') { e.preventDefault(); focus(f + 1) } else if (k === 'ArrowLeft' || k === 'a') { e.preventDefault(); focus(f - 1) }
    else if (k === 'ArrowDown' || k === 's') { e.preventDefault(); focus(f + c) } else if (k === 'ArrowUp' || k === 'w') { e.preventDefault(); focus(f - c) }
    else if (k === 'q' || k === 'Q') tab(-1); else if (k === 'e' || k === 'E') tab(1)
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); act() } else if (k === 'Escape' || k === 'Backspace') { e.preventDefault(); back() } }
  addEventListener('keydown', key)
  const par = e => { root.style.setProperty('--px', e.clientX / innerWidth - .5); root.style.setProperty('--py', e.clientY / innerHeight - .5) }
  addEventListener('pointermove', par)
  requestAnimationFrame(() => { if (!alive) return; drawTabs(); drawGrid(); focus(0, true) })
  return () => { alive = false; removeEventListener('keydown', key); removeEventListener('pointermove', par) }
}

const G = '#33d158', R = '#ec1f2e', Y = '#ffd60a', C = '#29d3ff', O = '#ff6a10', V = '#8a5aff'

export const battle2 = (app, o) => frame(app, { ...o, title: 'BATTLE', sub: 'Choose your fight', ac: R, cols: 3, tabs: [
  { n: 'STORY', k: 'hawks', items: [
    { t: 'DEBUT NIGHT', s: 'Chapter 1', k: 'hawks', ac: Y, tag: 'NEW', big: true, go: 'story', btn: 'PLAY', stats: [['STAGES', '1 / 3'], ['BEST', '—'], ['STAMINA', '10']], d: 'Your first night on the chart. A villain attack hits the broadcast hall and Mirko and Hawks need a hand.' },
    { t: 'WORK STUDY', s: 'Chapter 2', k: 'mirko', lock: 'Clear Chapter 1 to open', d: 'Mirko takes you on patrol. She does not slow down for rookies.' },
    { t: 'THE NOMU NIGHT', s: 'Chapter 3', k: 'nomu', lock: 'Clear Chapter 2 to open', d: 'High-end Nomu appear across the city at once.' },
    { t: 'DEKU', s: 'Side story', k: 'deku', lock: 'Reach rank #80 to open', d: 'Cutaway: what the rival is doing while you climb.' }] },
  { n: 'EVENTS', k: 'nomu', items: [
    { t: 'NIGHT PATROL', s: 'Uses your team', k: 'endeavor', ac: G, tag: 'XP', big: true, go: 'patrol', btn: 'FIGHT', stats: [['TEAM', 'YOURS'], ['REWARD', 'XP'], ['REPEAT', 'ANY TIME']], d: 'Street villains and a Nomu. Fight with the team you built in the Agency and level your cards.' },
    { t: 'NOMU SURGE', s: 'Dead Zone', k: 'nomu', ac: R, tag: '2X REWARDS', stats: [['LEVEL', 'HARD'], ['ENDS', '2D 4H'], ['STAGE', '4 / 12']], d: 'Waves of Nomu with regenerating guard layers. Break them before they heal.' },
    { t: 'TOP 10 RUSH', s: 'Ranking event', k: 'endeavor', lock: 'Clear Chapter 4 to open', d: 'Fight through the current top ten heroes in one run.' },
    { t: 'LEAGUE RAID', s: 'Boss event', k: 'shigaraki', lock: 'Coming soon', d: 'The League of Villains moves on the city.' }] },
  { n: 'VERSUS', k: 'endeavor', items: [
    { t: 'RANKED', s: 'Season 1 · Silver II', k: 'endeavor', ac: C, big: true, stats: [['RECORD', '14-6'], ['TO GOLD', '+120'], ['RANK', 'SILVER II']], d: 'Fight other agencies. Every win moves you on the live chart.' },
    { t: 'FRIENDLY', s: 'No rank change', k: 'mirko', ac: G, d: 'Spar with friends. Nothing on the line.' },
    { t: 'TRAINING', s: 'No stamina', k: 'allmight', ac: Y, d: 'Test teams and kits against a dummy squad.' }] }] })

export const shop2 = (app, o) => frame(app, { ...o, title: 'RECRUIT', sub: 'Banners · Shop', ac: O, cols: 3, tabs: [
  { n: 'BANNERS', k: 'allmight', items: [
    { t: 'NEW ERA', s: 'Featured banner', k: 'endeavor', ac: O, tag: 'OPEN', big: true, btn: 'RECRUIT', go: 'recruit', stats: [['SUPREME', '3%'], ['PITY', '42 / 80'], ['ENDS', '6D 11H']], d: 'Heroes from the first chart of the new era. One free recruit today, then 150 ★ per pull.' },
    { t: 'SYMBOL OF PEACE', s: 'Legend banner', k: 'allmight', ac: Y, stats: [['RATE UP', 'ALL MIGHT'], ['ENDS', '13D']], d: 'A limited banner for the hero who started it all.' },
    { t: 'VILLAINS', s: 'Villain banner', k: 'shigaraki', ac: V, stats: [['RATE UP', 'LEAGUE']], d: 'Villain cards rate up. Some fights need a monster.' }] },
  { n: 'SHOP', k: 'deku', items: [
    { t: 'STAMINA DRINK ×5', s: '300 ¥', ic: '⚡', ac: C, d: 'Refills stamina so you can keep playing story stages.' },
    { t: 'SUPPORT GEAR PACK', s: '800 ¥', ic: '⚙', ac: V, d: '3 random pieces of support gear.' },
    { t: 'RECRUIT TICKET', s: '120 ★', ic: '✦', ac: R, d: 'One free pull on any banner.' },
    { t: 'TRAINING WEIGHTS', s: '200 ¥', ic: '▣', ac: G, d: '500 XP for one card.' },
    { t: 'HERO LICENSE', s: '50 ★', ic: '★', ac: Y, d: 'Raises a card\u2019s level cap by 10.' },
    { t: 'GEM SHARD ×10', s: '400 ¥', ic: '◆', ac: C, d: 'Collect 50 to trade for a star ticket.' }] }] })

export const team2 = (app, o) => frame(app, { ...o, title: 'AGENCY', sub: 'Team · Roster', ac: G, cols: 3, tabs: [
  { n: 'TEAM', k: 'mirko', items: [
    { t: 'YOU', s: 'Leader · Emitter', ic: '99', ac: Y, bars: [['POW', 70], ['DEF', 62], ['SPD', 66], ['QRK', 72]], d: 'Your hero. Debut Night passive: +15% damage, more while Strain is high.', btn: 'EDIT' },
    { t: 'MIRKO', s: 'Fighter · Mutant', k: 'mirko', ac: '#c8c4e0', bars: [['POW', 92], ['DEF', 58], ['SPD', 90], ['QRK', 60]], d: 'Unstoppable: every kick lands harder than the last. Team-up with you: Rabbit Quake.', btn: 'SWAP' },
    { t: 'HAWKS', s: 'Fighter · Emitter', k: 'hawks', ac: R, bars: [['POW', 76], ['DEF', 54], ['SPD', 99], ['QRK', 84]], d: 'Too Fast: strikes early and shields his team with feathers.', btn: 'SWAP' },
    { t: 'SIDEKICK', s: 'Bench slot 1', ic: '+', ac: '#5a6680', d: 'Sidekicks swap in when a fighter is knocked out.', btn: 'ADD' },
    { t: 'SIDEKICK', s: 'Bench slot 2', ic: '+', ac: '#5a6680', d: 'Sidekicks swap in when a fighter is knocked out.', btn: 'ADD' }] },
  { n: 'ROSTER', k: 'endeavor', items: [
    { t: 'MIRKO', s: 'Rabbit Hero · #5', k: 'mirko', ac: '#c8c4e0', d: 'Mutant. Fast, relentless kicks.' },
    { t: 'HAWKS', s: 'Wing Hero · #2', k: 'hawks', ac: R, d: 'Emitter. Speed and feather control.' },
    { t: 'ENDEAVOR', s: 'Flame Hero · #1', k: 'endeavor', lock: 'Recruit from the New Era banner', d: 'The number one hero.' },
    { t: 'ALL MIGHT', s: 'Symbol of Peace', k: 'allmight', lock: 'Recruit from the Legend banner', d: 'Retired. Still the legend.' },
    { t: 'DEKU', s: 'Rival', k: 'deku', lock: 'Unlocks through the story', d: 'Your rival on the climb.' }] }] })

export const items2 = (app, o) => frame(app, { ...o, title: 'WORKSHOP', sub: 'Items · Support gear', ac: V, cols: 4, tabs: [
  { n: 'ITEMS', k: 'deku', items: [
    { t: 'STAMINA DRINK', s: 'Use', ic: '⚡', ac: C, n: 12, btn: 'USE', d: 'Refills 30 stamina.' },
    { t: 'RECOVERY KISS', s: 'Use', ic: '♥', ac: '#ff5aa8', n: 3, btn: 'USE', d: 'Fully heals one fighter between Dead Zone rounds.' },
    { t: 'TRAINING WEIGHTS', s: 'Train', ic: '▣', ac: G, n: 40, btn: 'USE', d: 'Gives a card 500 XP.' },
    { t: 'QUIRK NOTES', s: 'Train', ic: '✎', ac: Y, n: 5, btn: 'USE', d: 'Reveals a hidden boss move before the fight.' },
    { t: 'HERO LICENSE', s: 'Train', ic: '★', ac: O, n: 1, btn: 'USE', d: 'Raises a card\u2019s level cap by 10.' },
    { t: 'RECRUIT TICKET', s: 'Ticket', ic: '✦', ac: R, n: 2, btn: 'USE', d: 'One free pull on any banner.' },
    { t: 'GEM SHARD', s: 'Ticket', ic: '◆', ac: C, n: 30, btn: 'TRADE', d: 'Collect 50 to trade for a star ticket.' }] },
  { n: 'GEAR', k: 'hawks', items: [
    { t: 'SUPPORT GAUNTLET', s: '+8% Power', ic: '✊', ac: V, n: 1, btn: 'EQUIP', d: 'Fits any fighter.' },
    { t: 'CAPTURE TAPE', s: '+6% Defence', ic: '⛨', ac: C, n: 2, btn: 'EQUIP', d: 'Small chance to stun on hit.' },
    { t: 'STRAIN LIMITER', s: '−15% Strain', ic: '⚙', ac: Y, lock: 'Craft it in the Workshop', d: 'Each Quirk move builds less Strain.' }] }] })
