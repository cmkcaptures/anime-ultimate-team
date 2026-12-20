// The fight screen. Builds the DOM once, then plays engine events back with hit-stop, particles, cut-ins and sound.
import { auto, foeGo, start, act, can, move, needsTarget, preview, order, lines, kit, alive, INTENT, TYPE_NAME, TYPES, COST, partner, rating } from './engine.js'
import { KITS } from './kits.js'
import { rar, RLAB } from './team.js'
import { pcard } from './card.js'
import { watch as gfxWatch } from './gfx.js'
import { burst, trail, aura, shatter, heal, stop, shake, sfx, muted, pace } from './fx.js'
import { intros, cam, impact, ring, ultScene, timing } from './fightfx.js'

const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]
const pct = v => Math.max(0, Math.min(100, v * 100))
const SIL = '<svg class="sil" viewBox="0 0 100 160" aria-hidden="true"><path d="M50 6c9 0 15 7 15 16s-6 17-15 17-15-8-15-17S41 6 50 6zM30 44c6-3 13-4 20-4s14 1 20 4l12 6 14 30-9 5-13-22-2 30 6 60H70l-8-48h-4l-8 48H38l6-60-2-30-13 22-9-5 14-30z"/></svg>'
const ART = k => `art/${k}.webp`

export function fight(app, { mine, foes, boss, mods = {}, title = 'FIGHT', sub = '', tips = [], bg = 'amcity', onEnd = () => { }, onQuit = () => { location.hash = '#home' } }) {
  setTimeout(gfxWatch, 4000); const S = start(mine, foes, { boss, mods })
  let busy = false, sel = null, tipI = 0, lastHero = null
  const disp = new Map(), id = (side, k) => `${side}-${k}`
  for (const u of [...S.t[0].u, ...S.t[1].u]) disp.set(id(u.side, u.k), { hp: u.hp, g: 1 })
  const grade = $('.world .grade'); if (grade) grade.className = 'grade red'

  app.innerHTML = `<div class="fight in">
    <div class="f-scene" aria-hidden="true"><span class="bgart" style="background-image:url(art/bg_${bg}.webp)"></span><span class="tint"></span><span class="beams"></span><span class="floor"></span><span class="embers">${Array.from({ length: 26 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${5 + (i * 7) % 7}s;--dl:-${(i * 11) % 9}s;--s:${2 + (i % 3)}px"></i>`).join('')}</span><span class="vig"></span></div>
    <div class="f-top"><button class="f-pause" aria-label="Pause"><i></i><i></i></button><div class="f-title"><b>${title}</b><span>${sub}</span></div><div class="f-order" aria-label="Turn order"></div>
      <button class="f-auto ${localStorage.pu_auto === '1' ? 'on' : ''}" aria-label="Auto battle"><kbd>A</kbd>AUTO</button><button class="f-spd" aria-label="Battle speed"><kbd>S</kbd><b>${pace.v}x</b></button>
      <button class="f-mute ib" aria-label="Sound on or off">${muted.v ? '🔇' : '🔊'}</button></div>
    <div class="f-stage">
      <div class="f-side hero">${S.t[0].u.map((u, i) => fighter(u, i)).join('')}</div>
      <div class="f-vs"><span class="seam"></span><b>VS</b></div>
      <div class="f-side foe">${S.t[1].u.map((u, i) => fighter(u, i)).join('')}</div>
    </div>
    <div class="f-hud"></div>
    <div class="f-tip" hidden><b>TIP</b><span></span><button>Got it</button></div>
    <div class="f-feed" aria-live="polite"></div>
    <div class="f-combo" hidden><b>0</b><span>COMBO</span><small></small></div>
  </div>`
  const root = $('.fight', app), hud = $('.f-hud', root), feed = $('.f-feed', root)
  $$('.f-pl .art', root).forEach(el => { const i = new Image(); i.onload = () => { el.style.backgroundImage = `url(${i.src})`; el.parentElement.classList.add('has-art') }; i.src = ART(el.dataset.k) })
  let autoOn = localStorage.pu_auto === '1'
  const toggleAuto = () => { autoOn = !autoOn; localStorage.pu_auto = autoOn ? '1' : '0'; $('.f-auto', root).classList.toggle('on', autoOn); sfx('ui'); if (autoOn && !busy) drawHud() }
  const cycleSpd = () => { pace.v = pace.v >= 3 ? 1 : pace.v + 1; localStorage.pu_speed = pace.v; $('.f-spd b', root).textContent = pace.v + 'x'; sfx('ui') }
  $('.f-auto', root).onclick = toggleAuto; $('.f-spd', root).onclick = cycleSpd
  const speedT = setInterval(() => { if (!root.isConnected) return clearInterval(speedT); if (pace.v > 1) document.getAnimations().forEach(a => { if (a.playbackRate !== pace.v) a.playbackRate = pace.v }) }, 120)
  let paused = false
  const pauseBox = document.createElement('div'); pauseBox.className = 'f-pz'; pauseBox.hidden = true; root.append(pauseBox)
  const drawPause = (armed = false) => { pauseBox.innerHTML = `<div class="pz-in"><small>${title}</small><b>PAUSED</b>
      <button data-p="resume" class="pri">RESUME<kbd>ESC</kbd></button>
      <button data-p="auto">AUTO BATTLE<em>${autoOn ? 'ON' : 'OFF'}</em></button>
      <button data-p="spd">SPEED<em>${pace.v}x</em></button>
      <button data-p="quit" class="${armed ? 'armed' : 'dng'}">${armed ? 'CONFIRM RETREAT · NO REWARDS' : 'RETREAT'}</button></div>`
    pauseBox.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = b.dataset.p; sfx('ui')
      if (p === 'resume') setPause(false); if (p === 'auto') { toggleAuto(); drawPause() } if (p === 'spd') { cycleSpd(); drawPause() }
      if (p === 'quit') { if (!armed) return drawPause(true); removeEventListener('keydown', keys); S.over = 'quit'; root.remove(); onQuit() } }) }
  const setPause = on => { paused = on; pauseBox.hidden = !on; if (on) { drawPause(); sfx('back') } else { sfx('select'); if (!busy) drawHud() } }
  $('.f-pause', root).onclick = () => setPause(!paused)
  $('.f-mute', root).onclick = e => { muted.v = !muted.v; localStorage.pu_mute = muted.v ? '1' : '0'; e.currentTarget.textContent = muted.v ? '🔇' : '🔊' }

  function fighter(u, i) { const K = kit(u)
    return `<div class="f-u ${u.side ? 'foe' : 'hero'}" data-id="${id(u.side, u.k)}" style="--c:${K.c};--i:${i}">
      ${u.side ? `<div class="f-int" title=""></div>` : ''}
      <button class="f-pl pcb" aria-label="${K.name}">${pcard(u.k, { foe: !!u.side, foot: u.side ? 'VILLAIN' : '' })}<span class="bgx"></span><span class="art" data-k="${u.k}"></span>${SIL}<span class="ini">${K.name[0]}</span><span class="sh"></span><span class="cn"><b>${K.name}</b><small>${K.hero}</small></span><span class="fl"></span><span class="tp t-${u.type}">${TYPE_NAME[u.type]}</span><span class="orb"></span></button>
      <div class="f-info"><div class="f-nm"><b>${K.name}</b><span>${K.hero}</span></div>
        <div class="bar hp"><i class="lag"></i><i class="v"></i><em></em></div>
        <div class="bar gd">${'<s></s>'.repeat(u.layers)}<i class="v"></i></div>
        ${u.side ? '' : `<div class="bar sn"><i class="v"></i><span>STRAIN</span></div><div class="pips"></div>`}
        <div class="chips"></div></div></div>` }
  const el = (side, k) => $(`.f-u[data-id="${id(side, k)}"]`, root)
  const center = (side, k, dy = 0) => { const r = $('.f-pl', el(side, k)).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * (.42 + dy)] }

  // ---------- update one fighter's bars and chips ----------
  function upd(u, live = false) { const e = el(u.side, u.k), d = disp.get(id(u.side, u.k)); if (!e) return
    const hp = live ? u.hp : d.hp
    $('.hp .v', e).style.width = pct(hp / u.max) + '%'; $('.hp .lag', e).style.width = pct(hp / u.max) + '%'; $('.hp em', e).textContent = hp.toLocaleString()
    $('.gd .v', e).style.width = pct(live ? Math.max(0, u.guard) / u.gmax : d.g) + '%'
    const gs = $$('.gd s', e); gs.forEach((s, j) => s.classList.toggle('gone', j >= u.layers))
    if (!u.side) { const sn = $('.sn', e); $('.v', sn).style.width = u.pu ? '100%' : u.strain + '%'; sn.classList.toggle('max', u.strain >= 100 && !u.pu); sn.classList.toggle('pu', !!u.pu); $('.pips', e).innerHTML = Array.from({ length: 6 }, (_, j) => `<i class="${j < u.energy ? 'on' : ''}"></i>`).join('') }
    const L = lines(S, u, null), ch = []
        if (u.pu) ch.push('<i class="pu">PLUS ULTRA</i>'); if (u.st.crash) ch.push('<i class="bad">CRASH</i>'); if (u.st.erased) ch.push('<i class="bad">ERASED</i>'); if (u.st.slow) ch.push('<i class="bad">SLOW</i>'); if (u.st.burn) ch.push('<i class="bad">BURN</i>'); if (u.st.shield) ch.push('<i class="st">SHIELD</i>'); if (u.st.taunt) ch.push('<i class="st">TAUNT</i>'); if (u.st.weak) ch.push('<i class="bad">DEF DOWN</i>')
    $('.chips', e).innerHTML = ch.join('')
    e.classList.toggle('ko', u.ko); e.classList.toggle('broken', !!u.st.broken)
    if (u.side) { const it = $('.f-int', e), [ic, nm] = INTENT[u.intent] || INTENT.attack; it.innerHTML = u.ko ? '' : `<span>${ic}</span><em>${nm}</em>`; it.className = `f-int i-${u.intent}` } }
  const updAll = live => [...S.t[0].u, ...S.t[1].u].forEach(u => upd(u, live))

  function drawOrder() { $('.f-order', root).innerHTML = order(S, 8).map((u, i) => `<i class="${u.side ? 'foe' : 'hero'} ${i ? '' : 'now'}" style="--c:${kit(u).c};background-image:url(${ART(u.k)})" title="${kit(u).name}"></i>`).join('') + '<span class="ord-l">NEXT</span>' }

  // ---------- the action bar for the hero whose turn it is ----------
  function drawHud() { const u = S.cur
    root.classList.toggle('mine', !!(u && !u.side && !busy && !S.over))
    $$('.f-u', root).forEach(x => x.classList.remove('turn', 'tgt')); if (u) el(u.side, u.k).classList.add('turn')
    if (autoOn && u && !u.side && !busy && !S.over) { if (paused) { setTimeout(drawHud, 200); return } hud.innerHTML = '<div class="f-wait">AUTO</div>'; setTimeout(() => { if (autoOn && !busy && S.cur === u && !S.over) { busy = true; auto(S); play() } else drawHud() }, 350 / pace.v); return }
    if (!u || u.side || busy || S.over) { hud.innerHTML = `<div class="f-wait">${S.over ? '' : busy ? '' : 'ENEMY TURN'}</div>`; return }
    const K = kit(u), L = lines(S, u, null), p = partner(S, u)
    const card = (a, key) => { const m = move(u, a), okk = can(S, u, a); const cost = a === 'ult' ? `${Math.round(u.gauge)}%` : a === 'team' ? '3+3' : u.pu ? 'FREE' : COST[a] ? COST[a] : '+2'
      return `<button class="mv m-${a} ${sel === a ? 'sel' : ''}" data-a="${a}" ${okk ? '' : 'disabled'}><kbd>${key}</kbd><span class="c">${cost}</span><b>${m.n}</b><small>${m.d || ''}</small>${a === 'ult' ? `<i class="fillu" style="width:${u.gauge}%"></i>` : ''}</button>` }
    const IC = { attack: '✊', skill: '◆', special: '✸', team: '⚡', rest: '↻' }
    const cmd = (a, key) => { const m = a === 'rest' ? { n: 'Rest', d: 'Guard up, −40 Strain, +2 Energy' } : move(u, a), okk = can(S, u, a), cst = u.pu ? 'FREE' : a === 'team' ? '3+3' : COST[a] ? '◆'.repeat(COST[a] / 2) : '+2'
      return `<button class="cm c-${a} ${sel === a ? 'sel' : ''}" data-a="${a}" ${okk ? '' : 'disabled'}><kbd>${key}</kbd><span class="ic">${IC[a]}</span><span class="tx"><b>${m.n}</b><small>${m.d || ''}</small></span><span class="cs">${cst}</span></button>` }
    const um = move(u, 'ult'), uok = can(S, u, 'ult'), pok = can(S, u, 'plus'), g = Math.round(u.gauge)
    const tile = a => { const m = a === 'rest' ? { n: 'Rest', d: 'Guard up · −40 Strain · +2 Energy' } : move(u, a), okk = can(S, u, a), key = { attack: 1, skill: 2, special: 3, team: 5, rest: 'R' }[a]
      const cst = u.pu ? '<em>FREE</em>' : a === 'team' ? '<span class="pp">' + '<i></i>'.repeat(3) + '</span>' : COST[a] ? '<span class="pp">' + '<i></i>'.repeat(Math.max(1, COST[a] / 2)) + '</span>' : '<em>+2 EN</em>'
      return `<button class="cl c-${a} ${sel === a ? 'sel' : ''}" data-a="${a}" data-d="${(m.d || '').replace(/"/g, '&quot;')}" ${okk ? '' : 'disabled'}><span class="g">${key}</span><b>${m.n}</b>${cst}</button>` }
    hud.innerHTML = `<div class="bx"><div class="bx-hero" style="--c:${K.c}"><span class="bx-por" style="background-image:url(${ART(u.k)})"></span>
        <div class="bx-inf"><div class="bx-nm"><b>${K.name}</b><span class="tp t-${u.type}">${TYPE_NAME[u.type]} › ${TYPE_NAME[TYPES[u.type]]}</span></div>
          <div class="bx-bar hp"><i style="width:${pct(u.hp / u.max)}%"></i><em>HP</em><em class="r">${u.hp.toLocaleString()} / ${u.max.toLocaleString()}</em></div>
          <div class="bx-bar sn ${u.strain >= 100 ? 'max' : ''}"><i style="width:${u.pu ? 100 : u.strain}%"></i><em>STRAIN</em><em class="r">${u.pu ? 'PLUS ULTRA' : u.strain + ' / 100'}</em></div>
          <div class="bx-en"><span>ENERGY</span>${Array.from({ length: 6 }, (_, j) => `<i class="${j < u.energy ? 'on' : ''}"></i>`).join('')}</div>
          <div class="bx-ln">${L.up ? `<i class="up">DMG +${Math.round(L.up * 100)}%</i>` : ''}${L.down ? `<i class="dn">DMG TAKEN −${Math.round(L.down * 100)}%</i>` : ''}</div></div></div>
      <div class="bx-cmds"><p class="bx-desc"></p>${tile('attack')}${tile('skill')}${tile('special')}${p ? tile('team') : ''}${tile('rest')}</div>
      <div class="ults"><button class="pu2 ${pok ? 'ready' : ''}" data-a="plus" ${pok ? '' : 'disabled'}><kbd>P</kbd><b>PLUS ULTRA</b><small>${u.pu ? `${u.pu} turns left` : u.st.crash ? 'Crashed' : pok ? 'Go beyond!' : `Strain ${u.strain}/100`}</small></button>
        <button class="ub ${uok ? 'ready' : ''} ${sel === 'ult' ? 'sel' : ''}" data-a="ult" ${uok ? '' : 'disabled'} style="--g:${g}"><span class="ring"></span><span class="core"><kbd>4</kbd><b>${uok ? 'ULT' : g + '%'}</b><small>${um.n}</small></span></button></div></div>
      <p class="bx-hint">${sel ? (needsTarget(move(u, sel)) ? '▼ Pick a villain to hit · ESC to cancel' : '') : ''}</p>`
    if (sel && needsTarget(move(u, sel))) $$('.f-u.foe', root).forEach(x => { if (!x.classList.contains('ko')) x.classList.add('tgt') })
    if (u !== lastHero) { lastHero = u; banner(`<b>${K.name}</b>'S TURN`) }
    tip() }

  function banner(h) { const b = document.createElement('div'); b.className = 'f-ban'; b.innerHTML = h; root.append(b); setTimeout(() => b.remove(), 1100) }
  function tip() { const T = tips[tipI]; const box = $('.f-tip', root); if (!T) return box.hidden = true; if (T.when && !T.when(S)) return box.hidden = true; box.hidden = false; $('span', box).innerHTML = T.text }
  $('.f-tip button', root).onclick = () => { tipI++; tip(); sfx('ui') }

  // ---------- input ----------
  root.addEventListener('click', e => { if (paused || busy || S.over || !S.cur || S.cur.side) return
    const b = e.target.closest('[data-a]'); if (b && !b.disabled) return choose(b.dataset.a)
    const t = e.target.closest('.f-u.foe.tgt'); if (t && sel) { const k = t.dataset.id.split('-')[1]; go(sel, S.t[1].u.findIndex(x => x.k === k)) } })
  root.addEventListener('mouseover', e => { const t = e.target.closest('.f-u.foe.tgt'); $$('.f-prev', root).forEach(x => x.remove()); if (!t || !sel) return
    const k = t.dataset.id.split('-')[1], v = S.t[1].u.find(x => x.k === k), d = preview(S, S.cur, v, sel); if (d == null) return
    const weak = TYPES[S.cur.type] === v.type, res = TYPES[v.type] === S.cur.type
    t.insertAdjacentHTML('beforeend', `<div class="f-prev">~<b>${d.toLocaleString()}</b>${weak ? '<em class="w">WEAK! +30%</em>' : res ? '<em class="r">RESIST −20%</em>' : ''}${d >= v.hp ? '<em class="ko">KO</em>' : ''}</div>`); sfx('hover') })
  root.addEventListener('mouseover', e => { const c = e.target.closest('.cl'), h = $('.bx-desc', root); if (h) h.textContent = c ? c.dataset.d : '' })
  root.addEventListener('mouseover', e => { if (e.target.closest('.cl:not(:disabled), .pu2.ready, .ub.ready')) sfx('hover') })
  const keys = e => { const kk = e.key.toLowerCase(); if (e.key === 'Escape' && (paused || !sel) && !S.over) return setPause(!paused); if (paused) return; if (kk === 'a' && !e.repeat) return toggleAuto(); if (kk === 's' && !e.repeat) return cycleSpd()
    if (busy || S.over || !S.cur || S.cur.side) return; const m = { 1: 'attack', 2: 'skill', 3: 'special', 4: 'ult', 5: 'team', r: 'rest', p: 'plus' }[e.key.toLowerCase()]; if (m && can(S, S.cur, m)) choose(m); if (e.key === 'Escape') { sel = null; drawHud() } }
  addEventListener('keydown', keys)
  function choose(a) { sfx('select')
    if (a === 'plus') { act(S, 'plus'); return play() }
    if (a === 'rest' || !needsTarget(move(S.cur, a))) return go(a, 0)
    sel = a; drawHud() }
  const Q = { perfect: 1.3, good: 1.1, miss: .85 }, DQ = { perfect: .4, good: .7, miss: 1 }
  async function go(a, t) { sel = null; $$('.f-prev', root).forEach(x => x.remove()); const m = move(S.cur, a)
    act(S, a, t); play() }
  async function defend() { const f = S.cur, K = kit(f); busy = true; drawHud()
    if (autoOn) { await stop(300); foeGo(S, DQ.good); return play() }
    if (f.intent === 'rest' || !f.intent) { await stop(400); foeGo(S, 1); return play() }
    const it = INTENT[f.intent] || INTENT.attack; el(1, f.k)?.classList.add('turn'); cam(root, el(1, f.k), 1.12, 300); await stop(350)
    const r = await timing(root, { kind: 'def', c: '#ff2a3a', sub: `${K.name} · ${it[1]}`, title: 'BLOCK!' }); foeGo(S, DQ[r]); play() }
  function combo() { const c = $('.f-combo', root); if (!S.combo) { c.hidden = true; return } c.hidden = false; $('b', c).textContent = 'x' + (S.combo + 1); $('small', c).textContent = `+${S.combo * 8}% DMG`; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop') }

  // ---------- playback ----------
  const say = (h, cls = '') => { feed.innerHTML = `<p class="${cls}">${h}</p>` }
  const nm = k => KITS[k]?.name || k
  async function play() { busy = true; drawHud()
    while (S.ev.length) { const e = S.ev.shift(), U = e.u ? (e.side != null ? S.t[e.side].u.find(x => x.k === e.u) : null) : null
      if (e.t === 'turn') { cam(root, null); drawOrder(); continue }
      if (e.t === 'combo') { combo(); continue }
      if (e.t === 'counter') { const a = el(0, e.u); say(`<b>${nm(e.u)}</b> COUNTERS!`, 'good'); banner('<b>COUNTER!</b>'); cam(root, a, 1.2, 200); a.classList.add('dr'); setTimeout(() => a.classList.remove('dr'), 260); curFx = KITS[e.u].fx; curBig = 1.6; sfx('whoosh'); await stop(260); continue }
      if (e.t === 'move') { const a = el(e.side, e.u), dir = e.side ? 'dl' : 'dr'
        const tgEl = e.tg[0] && e.tg[0] !== e.u ? el(1 - e.side, e.tg[0]) || null : null
        if (e.a === 'ult' || e.team) { await ultScene(root, e, KITS); say(`<b>${nm(e.u)}</b> · ${e.n}`) }
        else { say(`<b>${nm(e.u)}</b> · ${e.n}`); sfx('whoosh'); cam(root, a, e.a === 'attack' ? 1.1 : 1.16, 260); await stop(e.a === 'attack' ? 200 : 320) }
        if (tgEl) cam(root, tgEl, e.a === 'ult' || e.team ? 1.3 : e.a === 'special' ? 1.22 : 1.14, 220)
        a.classList.add(dir); if (tgEl) { const [x1, y1] = center(e.side, e.u), [x2, y2] = center(1 - e.side, e.tg[0]); trail(x1, y1, x2, y2, e.fx) }
        await stop(e.a === 'attack' ? 160 : 260); setTimeout(() => a.classList.remove(dir), 260); e._fx = e.fx; curFx = e.fx; curBig = e.a === 'ult' || e.team ? 2.4 : e.a === 'special' ? 1.5 : 1; continue }
      if (e.t === 'hit') { const d = disp.get(id(e.side, e.u)); d.hp = e.hp; if (e.g != null) d.g = e.g; const x = el(e.side, e.u), [cx, cy] = center(e.side, e.u)
        if (!e.dot && !e.self) { burst(cx, cy, curFx, curBig * (e.big ? 1.3 : 1)); ring(cx, cy, e.weak ? '#ffd60a' : '#fff', curBig); if (e.big || curBig > 1.4) impact(root, curBig) } x.classList.remove('hit'); void x.offsetWidth; x.classList.add('hit')
        pop(x, e.d.toLocaleString(), e.weak ? 'weak' : e.big ? 'big' : e.self ? 'self' : '', e.weak ? 'WEAK!' : '')
        if (e.big || curBig > 2) { shake(root, curBig > 2 ? 2 : 1.2); sfx('big'); await stop(110) } else { sfx('hit', e.n > 1 ? .7 : 1); await stop(e.n > 1 ? 60 : 85) }
        upd(U); await stop(e.n > 1 ? 70 : 150); continue }
      if (e.t === 'break') { const x = el(e.side, e.u), [cx, cy] = center(e.side, e.u); shatter(cx, cy); sfx('break'); shake(root, 1.4); stamp(x, e.left ? `GUARD ${e.left} LEFT` : 'BREAK!'); if (e.stop) say(`<b>${nm(e.u)}</b>'s attack is interrupted!`, 'good'); disp.get(id(e.side, e.u)).g = e.left ? 1 : 0; upd(U); await stop(500); continue }
      if (e.t === 'ko') { const x = el(e.side, e.u); sfx('ko'); x.classList.add('ko'); say(`<b>${nm(e.u)}</b> is down!`, e.side ? 'good' : 'bad'); await stop(600); continue }
      if (e.t === 'plus') { const x = el(e.side, e.u), [cx, cy] = center(e.side, e.u); sfx('plus'); root.classList.add('pu-flash'); setTimeout(() => root.classList.remove('pu-flash'), 900); aura(cx, cy, '#ff3a2a', 70); stamp(x, 'PLUS ULTRA!', 'pu'); say(`<b>${nm(e.u)}</b> goes <b>PLUS ULTRA!</b> Free Quirk moves and +60% damage for 3 turns`, 'good'); upd(U, 1); await stop(900); continue }
      if (e.t === 'crash') { say(`<b>${nm(e.u)}</b> crashes after Plus Ultra. Defence down`, 'bad'); upd(U, 1); await stop(500); continue }
      if (e.t === 'drawback') { const x = el(e.side, e.u); stamp(x, 'STRAIN!', 'bad'); say(`<b>${nm(e.u)}</b>: ${e.n}`, 'bad'); sfx('sting'); await stop(650); continue }
      if (e.t === 'maxed') { say(`<b>${nm(e.u)}</b>'s Strain is maxed! Go <b>PLUS ULTRA</b> or <b>Rest</b>, or the drawback hits next turn`, 'warn'); continue }
      if (e.t === 'heal') { const [cx, cy] = center(e.side, e.u); heal(cx, cy); sfx('heal'); disp.get(id(e.side, e.u)).hp = e.hp; pop(el(e.side, e.u), '+' + e.v.toLocaleString(), 'heal'); upd(U); await stop(350); continue }
      if (e.t === 'status') { pop(el(e.side, e.u), e.text, e.good ? 'good' : 'bad'); upd(U, 1); await stop(260); continue }
      if (e.t === 'rest') { say(`<b>${nm(e.u)}</b> catches their breath. Strain down`); pop(el(e.side, e.u), 'REST', 'good'); upd(U, 1); await stop(400); continue }
      if (e.t === 'skip') { pop(el(e.side, e.u), e.why.toUpperCase(), 'bad'); await stop(450); continue }
      if (e.t === 'over') { busy = false; updAll(1); await stop(500); return finish() }
    }
    for (const u of [...S.t[0].u, ...S.t[1].u]) { const d = disp.get(id(u.side, u.k)); d.hp = u.hp; d.g = Math.max(0, u.guard) / u.gmax }
    cam(root, null); combo(); if (S.wait && !S.over) { updAll(1); drawOrder(); return defend() }
    busy = false; updAll(1); drawOrder(); drawHud() }
  let curFx = 'punch', curBig = 1

  function pop(x, t, c = '', tag = '') { const p = document.createElement('span'); p.className = `f-pop ${c}`; p.innerHTML = `${tag ? `<small>${tag}</small>` : ''}${t}`; p.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px'); x.append(p); setTimeout(() => p.remove(), 1200) }
  function stamp(x, t, c = '') { const s = document.createElement('span'); s.className = `f-stamp ${c}`; s.textContent = t; x.append(s); setTimeout(() => s.remove(), 1300) }
  async function cutin(e) { const K = KITS[e.u], T = e.team ? KITS[e.team] : null
    sfx(e.team ? 'plus' : 'ult'); const c = document.createElement('div'); c.className = `f-cut ${e.side ? 'foe' : ''}`; c.style.setProperty('--c', K.c)
    c.innerHTML = `<div class="lines"></div><div class="pnl a"><span class="art" style="background-image:url(${ART(e.u)})"></span>${SIL}</div>${T ? `<div class="pnl b" style="--c:${T.c}"><span class="art" style="background-image:url(${ART(e.team)})"></span>${SIL}</div>` : ''}
      <div class="txt"><small>${e.team ? 'TEAM-UP' : e.side ? 'VILLAIN ULTIMATE' : 'ULTIMATE'}</small><b>${e.n}</b></div>`
    root.append(c); await stop(1500); c.classList.add('out'); await stop(260); c.remove() }

  function finish() { root.classList.remove('mine'); hud.innerHTML = ''; const R = rating(S), win = S.over === 'win'
    sfx(win ? 'win' : 'sting')
    const hs = S.t[0].u, M = hs.filter(x => !x.ko).sort((x, y) => (y.dealt || 0) - (x.dealt || 0))[0] || hs[0]
    const box = document.createElement('div'); box.className = `f-end2 ${win ? 'win' : 'lose'}`
    box.innerHTML = `<span class="fe-bg"></span><span class="fe-mvp" style="background-image:url(${ART(M.k)})"></span><span class="fe-sh"></span>
      <div class="fe-ban"><small>${title}</small><b>${win ? 'VICTORY' : 'DEFEAT'}</b>${win ? `<em>MVP · ${kit(M).name}</em>` : '<em>Regroup and try again</em>'}</div>
      <div class="fe-pn">${win ? `<div class="fe-gr g-${R.g}"><small>HERO RATING</small><b>${R.g}</b></div>` : ''}
        <ul>${R.parts.map(([k, v], i) => `<li style="--i:${i}"><span>${k}</span><b>${v === true ? '✓' : v === false ? '✗' : v}</b></li>`).join('')}</ul>
        ${win ? `<div class="fe-rp"><small>RANK POINTS</small><b data-n="${R.pts}">+0</b></div>` : ''}
        ${win ? '' : '<button class="fe-go alt" data-end="back">BACK<kbd>ESC</kbd></button>'}<button class="fe-go" data-end="next">${win ? 'CONTINUE' : 'TRY AGAIN'}<kbd>ENTER</kbd></button></div>`
    const rp = box.querySelector('.fe-rp b'); if (rp) { const n = +rp.dataset.n, t0 = performance.now() + 900; const tick = now => { const k = Math.max(0, Math.min(1, (now - t0) / 900)); rp.textContent = '+' + Math.round(n * k); if (k < 1) requestAnimationFrame(tick) }; requestAnimationFrame(tick) }
    const ek = e => { const b = e.key === 'Enter' ? '[data-end=next]' : e.key === 'Escape' && !win ? '[data-end=back]' : ''; if (b) { removeEventListener('keydown', ek); box.querySelector(b).click() } }; setTimeout(() => addEventListener('keydown', ek), 900)
    root.append(box)
    $('[data-end=next]', box).onclick = () => { removeEventListener('keydown', keys); onEnd(win, R) }
    const bk = $('[data-end=back]', box); if (bk) bk.onclick = () => { removeEventListener('keydown', keys); S.over = 'quit'; root.remove(); onQuit() } }

  updAll(1); drawOrder(); root.classList.add('intro')
  ;(async () => { if (localStorage.pu_nointro !== '1') { try { await Promise.race([intros(root, S, KITS), new Promise(r => setTimeout(r, 30000))]) } catch (e) { console.warn('intro', e) } root.querySelectorAll('.fi').forEach(b => b.remove()); document.querySelectorAll('.cg').forEach(b => b.remove()) } root.classList.remove('intro'); setTimeout(() => root.classList.remove('in'), 1400); banner(`<b>${title}</b>`); sfx('charge'); setTimeout(() => play(), 700) })()
  return () => removeEventListener('keydown', keys)
}
