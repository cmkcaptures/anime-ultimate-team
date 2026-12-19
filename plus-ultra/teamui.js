// Agency: build your team. 3 fighters (slot 1 leads) + 3 support. Live team power, Leader skill, Bonds, type spread, support effects.
import { KITS } from './kits.js'
import { TYPE_NAME } from './engine.js'
import { owned, team, setTeam, bonds, spread, power, lvl, need, canFight, BONDS, stars, rar, RLAB, maxLv } from './team.js'
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]
const ART = k => `art/${k}.webp`
let ac; const snd = (f, d = .05) => { try { ac ||= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.03, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d * 3); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d * 3) } catch { } }

export function agency(app, { go, save }) {
  let T = team(), sel = 0, alive = true
  app.innerHTML = `<div class="h2 ag live">
    <div class="ag-bg"></div>
    <header class="h2-top"><button class="s2-back" aria-label="Back"><kbd>ESC</kbd>BACK</button>
      <div class="s2-ttl"><b>AGENCY</b><small>Build your team</small></div><span class="sp"></span>
      <div class="ag-pow"><small>TEAM POWER</small><b>0</b><em></em></div></header>
    <section class="ag-main">
      <div class="ag-lab">FIGHTERS <small>Slot 1 is your Leader</small></div><div class="ag-f"></div>
      <div class="ag-lab">SUPPORT <small>Don't fight. Their bonus and their Bonds still count</small></div><div class="ag-s"></div>
    </section>
    <aside class="ag-side"></aside>
    <section class="ag-ros"><div class="ag-lab">ROSTER <small>Pick a slot, then a card</small></div><div class="ag-list"></div></section>
    <footer class="h2-keys"><span><kbd>CLICK</kbd>Slot, then card</span><span><kbd>←</kbd><kbd>→</kbd>Slot</span><span><kbd>DEL</kbd>Empty support</span><span><kbd>ESC</kbd>Back</span></footer>
    <div class="s2-toast"></div></div>`
  const root = $('.ag', app)
  const say = m => { const el = $('.s2-toast', root); el.textContent = m; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on') }
  const O = owned()
  const card = (k, i, big) => { if (!k) return `<button class="ag-c empty ${sel === i ? 'sel' : ''}" data-i="${i}"><span class="plus">+</span><small>${i < 3 ? 'FIGHTER' : 'SUPPORT'}</small></button>`
    const K = KITS[k]; return `<button class="ag-c ${big ? 'big' : ''} ${sel === i ? 'sel' : ''}" data-i="${i}" data-r="${rar(k)}" style="--c:${K.c}">${rar(k) ? `<span class="rbd r-${rar(k)}">${RLAB[rar(k)]}</span>` : ''}<span class="pic" style="background-image:url(${ART(k)})"></span><span class="sh"></span>
      ${i === 0 ? '<span class="lead">LEADER</span>' : ''}<span class="lv">Lv <b>${lvl(k)}</b><small>/${maxLv(k)}</small>${stars(k) ? `<i class="stz">${"★".repeat(stars(k))}</i>` : ""}</span><span class="tp t-${K.type}">${TYPE_NAME[K.type]}</span>
      <span class="nm"><b>${K.name}</b><small>${i >= 3 ? (K.sup?.n || 'Support') : K.hero}</small></span></button>` }

  function draw(flash) {
    const P = power(T), prev = +$('.ag-pow b', root).dataset.v || P
    $('.ag-pow b', root).textContent = P.toLocaleString(); $('.ag-pow b', root).dataset.v = P
    const dEl = $('.ag-pow em', root); if (flash && P !== prev) { dEl.textContent = (P > prev ? '+' : '') + (P - prev); dEl.className = P > prev ? 'up on' : 'dn on'; setTimeout(() => dEl.className = '', 1200) }
    $('.ag-f', root).innerHTML = T.slice(0, 3).map((k, i) => card(k, i, 1)).join('')
    $('.ag-s', root).innerHTML = T.slice(3).map((k, i) => card(k, i + 3)).join('')
    const L = T[0] && KITS[T[0]].lead, B = bonds(T), sp = spread(T)
    const sideB = BONDS.filter(b => !B.find(x => x.id === b.id) && b.in.some(k => O[k]))
    $('.ag-side', root).innerHTML = `
      <div class="ag-box lead"><h4>LEADER SKILL</h4>${L ? `<b>${L.n}</b><p>${L.t}</p>` : '<p class="mute">Put a hero in slot 1</p>'}</div>
      <div class="ag-box"><h4>BONDS <small>${B.filter(b => b.now).length} active</small></h4>
        ${B.map(b => `<div class="bd ${b.now ? 'on' : ''}"><div class="bh"><b>${b.n}</b><span>${b.in.map(k => `<i class="${b.have.includes(k) ? 'got' : ''}" style="background-image:url(${ART(k)})" title="${KITS[k]?.name || k.toUpperCase()}"></i>`).join('')}</span></div>
          <p>${b.now ? b.now[2] : `Needs ${b.next[0]}: ${b.next[2]}`}${b.now && b.next ? `<em> · ${b.next[0]}: ${b.next[2]}</em>` : ''}</p></div>`).join('') || '<p class="mute">No Bonds yet. Teams of heroes who belong together get bonuses.</p>'}
        ${sideB.length ? `<p class="hintb">Also possible: ${sideB.map(b => b.n).join(', ')}</p>` : ''}</div>
      <div class="ag-box"><h4>TYPE SPREAD</h4>${sp ? `<b class="${sp.m.def < 0 ? 'warn' : ''}">${sp.n}</b><p>${sp.t}</p>` : '<p class="mute">Mix three types for Balanced Squad, or go all one type for All In</p>'}
        <div class="tys">${T.slice(0, 3).map(k => k ? `<span class="tp t-${KITS[k].type}">${TYPE_NAME[KITS[k].type]}</span>` : '').join('')}</div></div>
      <div class="ag-box"><h4>SUPPORT EFFECTS</h4>${T.slice(3).filter(Boolean).map(k => `<p><b>${KITS[k].sup.n}</b> ${KITS[k].sup.t}</p>`).join('') || '<p class="mute">Empty. Every support card adds a bonus.</p>'}</div>`
    const list = Object.keys(O).filter(k => KITS[k])
    $('.ag-list', root).innerHTML = list.map(k => { const K = KITS[k], c = O[k], inT = T.indexOf(k), bad = sel < 3 && !canFight(k)
      return `<button class="ag-r ${inT >= 0 ? 'in' : ''} ${bad ? 'bad' : ''}" data-k="${k}" data-r="${rar(k)}" style="--c:${K.c}">${rar(k) ? `<span class="rbd r-${rar(k)}">${RLAB[rar(k)]}</span>` : ''}<span class="pic" style="background-image:url(${ART(k)})"></span>
        <span class="nm"><b>${K.name}</b><small>Lv ${c.lv}/${maxLv(k)}${c.st ? ' ' + '★'.repeat(c.st) : ''} · ${K.supOnly ? 'Support only' : TYPE_NAME[K.type]}</small><i class="xp"><i style="width:${c.lv >= maxLv(k) ? 100 : c.xp / need(c.lv) * 100}%"></i></i></span>${inT >= 0 ? `<span class="tag">${inT === 0 ? 'LEADER' : inT < 3 ? 'FIGHTER' : 'SUPPORT'}</span>` : ''}
        <span class="dl"></span></button>` }).join('')
    // power preview on hover
    $$('.ag-r', root).forEach(b => { b.onmouseenter = () => { const t2 = place([...T], b.dataset.k); if (!t2) return; const d = power(t2) - power(T); $('.dl', b).textContent = d ? (d > 0 ? '+' : '') + d : ''; $('.dl', b).className = 'dl ' + (d > 0 ? 'up' : d < 0 ? 'dn' : '') } })
  }
  function place(t, k) { if (sel < 3 && !canFight(k)) return null; const was = t.indexOf(k)
    if (was >= 0) { if (was === sel) return t; if (was < 3 && sel >= 3 && !t[sel]) return null; [t[was], t[sel]] = [t[sel], t[was]] } else t[sel] = k
    if (t.slice(0, 3).some(x => !x)) return null; return t }
  root.addEventListener('click', e => {
    if (e.target.closest('.s2-back')) return go('home')
    const s = e.target.closest('.ag-c'); if (s) { sel = +s.dataset.i; snd(600); return draw() }
    const r = e.target.closest('.ag-r'); if (r) { const k = r.dataset.k, t2 = place([...T], k)
      if (!t2) { snd(180, .08); return say(sel < 3 && !canFight(k) ? `${KITS[k].name} is support only` : 'You need 3 fighters') }
      T = t2; setTeam(T); snd(880); snd(1320, .04); draw(1); if (sel < 5) { sel++; draw() } } })
  const key = e => { if (!alive) return; if (e.key === 'Escape') return go('home')
    if (e.key === 'ArrowRight' || e.key === 'd') { sel = (sel + 1) % 6; draw() } if (e.key === 'ArrowLeft' || e.key === 'a') { sel = (sel + 5) % 6; draw() }
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel >= 3 && T[sel]) { T[sel] = null; setTeam(T); draw(1) } }
  addEventListener('keydown', key)
  $('.ag-pow b', root).dataset.v = power(T); draw()
  return () => { alive = false; removeEventListener('keydown', key) }
}
