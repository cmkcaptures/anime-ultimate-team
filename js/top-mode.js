// Tournament of Power - screens. Logic lives in top-core.js.
import * as T from './top-core.js?v=tp3'

const sleep = ms => new Promise(r => setTimeout(r, ms))
const KIND = { strike: 'STRIKE', blast: 'BLAST', special: 'SPECIAL' }
let RUN = null, TGT = null, BUSY = false, FEED = [], STATE = 'intro', RESULT = null

export const topLive = () => Date.now() < Date.parse(T.TOP_EVENT.ends)

export function topPage(el, H) {
  const { X, esc } = H
  el.classList.add('ss-page', 'tp')
  if (STATE === 'intro' || !RUN) return intro(el, H)
  if (STATE === 'result') return result(el, H)
  arena(el, H)
}

function cdown(ms) { const h = Math.max(0, Math.floor(ms / 36e5)), d = Math.floor(h / 24); return d ? d + 'd ' + (h % 24) + 'h' : h + 'h ' + Math.floor(ms % 36e5 / 6e4) + 'm' }

function intro(el, H) {
  const { esc, squadCards, X } = H, team = squadCards().filter(Boolean).slice(0, 3), rec = X.P().s7top || {}
  el.innerHTML = `${H.topBar('TOURNAMENT OF POWER')}
  <div class="tp-intro">
    <div class="tp-hero"><small>FESTIVAL EVENT · ENDS IN ${cdown(Date.parse(T.TOP_EVENT.ends) - Date.now())}</small><h1>TOURNAMENT<br>OF POWER</h1>
      <p>Four universes. One stage. The losers are erased.</p>
      <ul class="tp-rules">
        <li><b>FREE-FOR-ALL</b>Your team (Universe 7) against 3 rival universes, all fighting at once. They fight each other too.</li>
        <li><b>PICK YOUR TARGET</b>Every turn choose who to hit, and how: Strike, Blast, Special or Guard.</li>
        <li><b>${T.TOP_EVENT.rounds} ROUNDS</b>Erase everyone, or have the most fighters left when time runs out.</li>
        <li><b>EVERY RUN IS DIFFERENT</b>Random line-ups, AI personalities, arena events, a hidden bounty, and a perk every time a universe falls.</li>
      </ul>
      <div class="tp-rew"><span><b>1ST</b>120,000</span><span><b>2ND</b>45,000</span><span><b>3RD</b>20,000</span><span><b>BOUNTY</b>+30,000</span><span><b>FIRST WIN</b>+200,000</span></div>
      ${rec.runs ? `<div class="tp-rec">YOUR RECORD · ${rec.wins || 0} WIN${rec.wins === 1 ? '' : 'S'} · BEST ${['', '1ST', '2ND', '3RD', '4TH'][rec.best || 4]} · ${rec.runs} RUN${rec.runs === 1 ? '' : 'S'}</div>` : ''}
    </div>
    <div class="tp-squad"><small>UNIVERSE 7 · YOUR SQUAD</small><div class="tp-sq">${team.map(c => `<div class="tp-sqc c-${c.t}"><i style="background-image:url('${H.turl(c.url)}')"></i><b>${esc(c.name)}</b><em>${esc(c.ver || '')}</em></div>`).join('')}</div>
      ${team.length < 3 ? '<p class="tp-warn">You need 3 fighters in your squad.</p>' : ''}
      <button class="tp-start" ${team.length < 3 ? 'disabled' : ''}>ENTER THE ARENA</button></div>
  </div>${H.bottomNav('battle')}`
  el.querySelector('.tp-start').onclick = () => {
    RUN = T.newRun(team, H.byId, Date.now() % 1e9 | 0); FEED = []; TGT = null; STATE = 'arena'
    T.startRound(RUN); log('THE TOURNAMENT OF POWER BEGINS', 'sys'); H.X.rerender()
  }
}

function log(t, cls = '') { FEED.unshift({ t, cls }); FEED.length = Math.min(FEED.length, 40) }
const uname = id => RUN.U.find(u => u.id === id)

function uPanel(u, H, you) {
  const { esc } = H, f = T.act(u), pct = f.hp / f.max * 100
  const bnt = RUN.bounty.u === u.id && !RUN.bounty.got
  return `<div class="tp-u ${you ? 'you' : ''} ${u.erased ? 'erased' : ''} ${TGT === u.id ? 'tgt' : ''} c-${f.col}" data-u="${u.id}" style="--uc:${u.col}">
    <div class="tp-uh"><b>${u.name}</b><small>${u.sub}</small>${u.pers ? `<em title="${esc(T.PERS[u.pers].d)}">${T.PERS[u.pers].name}</em>` : ''}</div>
    <div class="tp-art"><i style="background-image:url('${H.turl(f.url)}')"></i>${bnt && f.id === RUN.bounty.f ? '<span class="tp-bnt">BOUNTY</span>' : ''}${u.guard ? '<span class="tp-grd">GUARD</span>' : ''}
      <div class="tp-fn"><b>${esc(f.name)}</b><small>${esc(f.ver || '')}</small></div></div>
    <div class="tp-hp"><i style="width:${pct}%" class="${pct < 30 ? 'lo' : ''}"></i><span>${Math.ceil(f.hp).toLocaleString()} / ${f.max.toLocaleString()}</span></div>
    <div class="tp-ki">${Array.from({ length: 10 }, (_, i) => `<i class="${i < u.ki ? 'on' : ''}"></i>`).join('')}<b>${u.ki} KI</b></div>
    <div class="tp-bench">${u.f.map((g, i) => `<button class="${g.ko ? 'ko' : ''} ${i === u.a ? 'on' : ''} ${bnt && g.id === RUN.bounty.f ? 'b' : ''}" data-sw="${you ? i : ''}" title="${esc(g.name)}"><i style="background-image:url('${H.turl(g.url)}')"></i><s style="width:${g.ko ? 0 : g.hp / g.max * 100}%"></s></button>`).join('')}</div>
    ${u.erased ? '<div class="tp-stamp">ERASED</div>' : ''}</div>`
}

function arena(el, H) {
  const s = RUN, Y = s.U[0], rivals = s.U.slice(1), sp = T.kiCost(s, Y, 'special')
  const tgtOk = TGT && !uname(TGT)?.erased
  el.innerHTML = `<div class="tp-bg"></div>
  <div class="tp-top"><div class="tp-title"><small>TOURNAMENT OF POWER</small><b>ROUND ${Math.min(s.round, s.max)} <i>/ ${s.max}</i></b></div>
    <div class="tp-clock"><i style="width:${Math.max(0, (s.max - s.round + 1) / T.TOP_EVENT.rounds * 100)}%"></i></div>
    ${s.event ? `<div class="tp-ev"><small>ARENA EVENT</small><b>${s.event.name}</b><span>${s.event.d}</span></div>` : ''}
    <button class="tp-quit">FORFEIT</button></div>
  <div class="tp-rivals">${rivals.map(u => uPanel(u, H)).join('')}</div>
  <div class="tp-low">
    ${uPanel(Y, H, true)}
    <div class="tp-acts">
      <div class="tp-hint">${BUSY ? 'THE OTHER UNIVERSES ARE MOVING…' : tgtOk ? 'TARGET: ' + uname(TGT).name + ' · ' + T.act(uname(TGT)).name : 'PICK A UNIVERSE TO ATTACK'}</div>
      <div class="tp-btns">
        <button data-k="strike" ${!tgtOk || BUSY ? 'disabled' : ''}><b>STRIKE</b><small>+1 KI</small></button>
        <button data-k="blast" ${!tgtOk || BUSY || Y.ki < 2 ? 'disabled' : ''}><b>BLAST</b><small>2 KI · ×1.5</small></button>
        <button data-k="special" class="sp" ${!tgtOk || BUSY || Y.ki < sp ? 'disabled' : ''}><b>SPECIAL</b><small>${sp} KI · ×2.9 · NEVER MISSES</small></button>
        <button data-k="guard" class="gd" ${BUSY ? 'disabled' : ''}><b>GUARD</b><small>+2 KI · HALF DAMAGE</small></button>
      </div>
      <div class="tp-perks">${Y.perks.map(p => `<span>${T.PERKS.find(x => x.id === p).name}</span>`).join('') || '<em>Perks you earn show here</em>'}${s.switched ? '' : '<em class="sw">Tap a bench fighter to switch (free, once a round)</em>'}</div>
    </div>
    <div class="tp-feed"><b>LIVE FEED</b>${FEED.slice(0, 9).map(l => `<p class="${l.cls}">${l.t}</p>`).join('')}</div>
  </div>`
  el.querySelectorAll('.tp-rivals .tp-u:not(.erased)').forEach(p => p.onclick = () => { if (BUSY) return; TGT = p.dataset.u; H.X.rerender() })
  el.querySelectorAll('.tp-u.you [data-sw]').forEach(b => b.onclick = e => { e.stopPropagation(); if (BUSY || s.switched) return; if (T.switchTo(s, Y, +b.dataset.sw)) { s.switched = true; log('UNIVERSE 7 tags in ' + T.act(Y).name, 'you'); H.X.rerender() } })
  el.querySelectorAll('.tp-btns button').forEach(b => b.onclick = () => turn(b.dataset.k, el, H))
  el.querySelector('.tp-quit').onclick = () => { if (confirm('Forfeit the tournament? Your universe will be erased.')) { s.U[0].erased = 1; s.over = true; s.place = T.aliveU(s).length + 1; finish(H) } }
}

// floating damage + shake on a panel
function fx(el, id, ev) {
  const p = el.querySelector(`.tp-u[data-u="${id}"]`); if (!p) return
  const n = document.createElement('div'); n.className = 'tp-dmg ' + (ev.miss ? 'miss' : ev.kind)
  n.textContent = ev.miss ? 'DODGED' : (ev.priest ? '×2 ' : '') + ev.dmg.toLocaleString()
  p.append(n); setTimeout(() => n.remove(), 1100)
  if (!ev.miss) { p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit') }
  const a = el.querySelector(`.tp-u[data-u="${ev.from}"]`); if (a) { a.classList.remove('lunge'); void a.offsetWidth; a.classList.add('lunge') }
}

function say(ev) {
  if (ev.t === 'switch') return log(uname(ev.u).name + ' tags in ' + T.act(uname(ev.u)).name)
  const A = uname(ev.from), D = uname(ev.to), af = A.f.find(f => f.id === ev.af), df = D.f.find(f => f.id === ev.df)
  const cls = A.you ? 'you' : D.you ? 'onyou' : ''
  if (ev.miss) log(`${df.name} dodged ${af.name}'s ${KIND[ev.kind].toLowerCase()}`, cls)
  else log(`${af.name} ${ev.kind === 'special' ? 'unleashed a Special on' : ev.kind === 'blast' ? 'blasted' : 'hit'} ${df.name} for ${ev.dmg.toLocaleString()}${ev.priest ? ' (×2)' : ''}`, cls)
  if (ev.ko) log(`${df.name} is OUT!${ev.bounty ? ' BOUNTY CLAIMED!' : ''}`, 'ko')
  if (ev.erased) log(`${D.name} HAS BEEN ERASED`, 'erase')
}

async function turn(k, el, H) {
  const s = RUN, Y = s.U[0]
  if (BUSY || s.over) return
  if (k !== 'guard' && (!TGT || uname(TGT).erased)) return
  BUSY = true
  if (k === 'guard') { T.guard(s, Y); log('UNIVERSE 7 braces for impact', 'you'); H.X.rerender() }
  else { const ev = T.hit(s, Y, uname(TGT), k); say(ev); H.X.rerender(); fx(document.querySelector('.tp') || el, TGT, ev); if (ev.erased) await banner(uname(ev.to).name + ' ERASED', uname(ev.to).col) }
  T.checkEnd(s)
  await sleep(650)
  await perks(H)
  if (!s.over) {
    for (const A of s.U.slice(1)) {
      if (A.erased || s.over) continue
      const out = aiOne(s, A)
      for (const ev of out) { say(ev); H.X.rerender(); if (ev.t === 'hit') fx(document.querySelector('.tp'), ev.to, ev); if (ev.erased) await banner(uname(ev.to).name + ' ERASED', uname(ev.to).col); await sleep(ev.t === 'hit' ? 700 : 300) }
      T.checkEnd(s)
      await perks(H)
    }
  }
  if (TGT && uname(TGT).erased) TGT = null
  T.endRound(s)
  if (s.over) return finish(H)
  T.startRound(s); s.switched = false
  for (const fm of s.forms || []) { log(fm.name + ' TRANSFORMS · ' + fm.ver, 'ko'); await banner(fm.ver, '#ff3b3b', fm.name + ' transforms!') }
  const e = T.rollEvent(s); if (e) { log('ARENA EVENT · ' + e.name, 'sys'); await banner(e.name, '#ffcf3a', e.d) } else s.event = null
  if (s.over) return finish(H)
  BUSY = false; H.X.rerender()
}
// one AI universe's move (same as top-core's aiPhase, one at a time so the UI can animate it)
function aiOne(s, A) {
  const out = [], f = T.act(A)
  if (f.hp / f.max < .22 && s.r() < .35) { const j = A.f.findIndex((g, k) => k !== A.a && !g.ko && g.hp / g.max > .5); if (j >= 0) { A.a = j; out.push({ t: 'switch', u: A.id }) } }
  const D = T.aiTarget(s, A); if (D) out.push(T.hit(s, A, D, T.aiKind(s, A)))
  return out
}

function banner(t, col, sub = '') {
  return new Promise(res => {
    const b = document.createElement('div'); b.className = 'tp-banner'; b.style.setProperty('--bc', col)
    b.innerHTML = `<b>${t}</b>${sub ? `<small>${sub}</small>` : ''}`; document.body.append(b)
    setTimeout(() => { b.classList.add('out'); setTimeout(() => { b.remove(); res() }, 300) }, 1500)
  })
}

function perks(H) {
  const s = RUN
  if (!s.pendingPerk || s.U[0].erased || s.over) return Promise.resolve()
  return new Promise(res => {
    const ch = T.perkChoices(s), m = document.createElement('div'); m.className = 'tp-perk'
    m.innerHTML = `<div class="tp-pk"><small>A UNIVERSE HAS FALLEN</small><h2>CHOOSE A PERK</h2><div class="tp-pc">${ch.map(p => `<button data-p="${p.id}"><b>${p.name}</b><span>${p.d}</span></button>`).join('')}</div></div>`
    document.body.append(m)
    m.querySelectorAll('[data-p]').forEach(b => b.onclick = async () => { T.applyPerk(s, b.dataset.p); log('PERK · ' + T.PERKS.find(x => x.id === b.dataset.p).name, 'sys'); m.remove(); H.X.rerender(); res(perks(H)) })
  })
}

async function finish(H) {
  const s = RUN; BUSY = false
  let r = {}
  try { r = await H.X.act('topResult', { place: s.place, bounty: s.bounty.got, erased: s.U[0].kills || 0 }) || {} } catch { }
  RESULT = { place: s.place, timeout: s.timeout, kos: s.koByYou, erased: s.U[0].kills || 0, bounty: s.bounty.got, coins: r.coins || 0, first: r.first, rounds: Math.min(s.round, s.max) }
  STATE = 'result'; H.X.rerender()
}

function result(el, H) {
  const R = RESULT, win = R.place === 1
  el.innerHTML = `<div class="tp-bg"></div><div class="tp-res ${win ? 'win' : ''}">
    <small>TOURNAMENT OF POWER</small>
    <h1>${win ? 'LAST UNIVERSE STANDING' : ['', '', '2ND PLACE', '3RD PLACE', 'ERASED'][R.place]}</h1>
    <p>${win ? (R.timeout ? 'Time ran out and Universe 7 had the most fighters left.' : 'Every rival universe has been erased.') : R.place === 4 ? 'Universe 7 was the first to fall.' : 'Universe 7 was erased.'}</p>
    <div class="tp-stats"><span><b>${R.rounds}</b>ROUNDS</span><span><b>${R.kos}</b>KOS</span><span><b>${R.erased}</b>UNIVERSES ERASED</span><span><b>${R.bounty ? '✓' : '-'}</b>BOUNTY</span></div>
    <div class="tp-coins">+${R.coins.toLocaleString()} COINS${R.first ? ' · FIRST WIN BONUS!' : ''}</div>
    <div class="tp-rbtn"><button class="tp-start" data-again>PLAY AGAIN</button><button data-back>BACK</button></div></div>`
  el.querySelector('[data-again]').onclick = () => { STATE = 'intro'; RUN = null; H.X.rerender() }
  el.querySelector('[data-back]').onclick = () => { STATE = 'intro'; RUN = null; H.X.go('battle') }
}
