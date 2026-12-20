// Console-style sub screens: one shared frame (tabs, focus grid, detail panel, key prompts)
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]
import { sfx } from './fx.js'
const snd = f => sfx(f >= 1000 ? 'hover' : f >= 600 ? 'ui' : f >= 450 ? 'start' : f >= 300 ? 'back' : f >= 200 ? 'select' : 'deny')

// item: { t, s, k (art key), ac, tag, lock, big, stats:[[label,value]], bars:[[label,0-100]], d, btn, go }
function frame(app, { title, sub, ac: accent, tabs, cols = 3, go, save, toast }) {
  const name = (save.name || 'ROOKIE').toUpperCase(), rank = save.rank || 99
  let t = 0, f = 0, alive = true
  app.innerHTML = `<div class="h2 s2 live" style="--ac:${accent}">
    <div class="h2-art"><div class="a0"></div><div class="a1"></div><span class="h2-sweep"></span></div><div class="h2-shade s2-shade"></div>
    <header class="h2-top"><button class="s2-back" aria-label="Back"><kbd>ESC</kbd>BACK</button>
      <div class="s2-ttl"><b>${title}</b><small>${sub}</small></div><span class="sp"></span>
      <div class="pp"><span class="rk"><small>RANK</small><b>#${rank}</b></span><span class="who"><b>${name}</b><small>Rookie Pro</small></span></div>
      <span class="cy"><i class="s">◆</i><b>${(save.gems ?? 3000).toLocaleString()}</b></span></header>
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

import { patToday, patLeft, PAT_RUNS, DZ, dzDone } from './modes.js'
const G = '#33d158', R = '#ec1f2e', Y = '#ffd60a', C = '#29d3ff', O = '#ff6a10', V = '#8a5aff'

export const battle2 = (app, o) => frame(app, { ...o, title: 'BATTLE', sub: 'Choose your fight', ac: R, cols: 3, tabs: [
  { n: 'EVENTS', k: 'nomu', items: [
    { t: 'DAILY PATROL', s: patToday().n, k: 'endeavor', ac: G, tag: patLeft() ? patLeft() + ' LEFT TODAY' : 'PRACTICE', big: true, go: 'patrol', btn: 'FIGHT', stats: [['RUNS', patLeft() + ' / ' + PAT_RUNS], ['GEMS', '+100'], ['1ST RUN', '+200']], d: 'The villains change every day. Three paid runs a day climb the Billboard and pay gems; after that it\u2019s XP practice.' },
    { t: 'DEAD ZONE', s: 'Brutal bosses', k: 'nomu', ac: R, tag: dzDone().length + ' / ' + DZ.length + ' CLEARED', go: 'deadzone', btn: 'ENTER', stats: [['STAGES', String(DZ.length)], ['TOP PRIZE', '5,000']], d: 'Four nightmare bosses built to break teams. Read their weakness and build a team to counter it.' },
    { t: 'TOP 10 RUSH', s: 'Ranking event', k: 'endeavor', lock: 'Coming soon', d: 'Fight through the current top ten heroes in one run.' },
    { t: 'LEAGUE RAID', s: 'Boss event', k: 'shigaraki', lock: 'Coming soon', d: 'The League of Villains moves on the city.' }] },
  { n: 'VERSUS', k: 'endeavor', items: [
    { t: 'EXHIBITION', s: 'vs a rival agency', k: 'hawks', ac: C, tag: 'OPEN', big: true, go: 'versus', btn: 'FIGHT', stats: [['FOES', '3 PROS'], ['GEMS', '+50'], ['XP', 'YES']], d: 'Your team against three pro heroes from a rival agency. No villains, no mercy.' },
    { t: 'RANKED', s: 'Season 1', k: 'endeavor', lock: 'Coming soon', d: 'Fight other agencies and climb the live chart.' }] }] })
