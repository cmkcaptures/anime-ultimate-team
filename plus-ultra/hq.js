// Billboard chart screen, daily missions screen, and the milestone pop-up after a win.
import { sfx } from './fx.js'
import { SAVE } from './opening.js'
import { gateAt } from './modes.js'
import { KITS } from './kits.js'
import { MILES, rank, heroAt, dekuAt, MISSIONS, ALL_BONUS, daily, claim, allDone, resetIn } from './progress.js'
import { gems } from './team.js'
const $ = (q, el = document) => el.querySelector(q)
const top = (t, s) => `<header class="h2-top"><button class="s2-back"><kbd>ESC</kbd>BACK</button><div class="s2-ttl"><b>${t}</b><small>${s}</small></div><span class="sp"></span>
  <span class="rc-gem"><i>◆</i><b class="hq-g">${gems().toLocaleString()}</b><small>GEMS</small></span></header>`
const esc = (app, go) => { const k = e => { if (e.key === 'Escape') { removeEventListener('keydown', k); go('home') } }; addEventListener('keydown', k); app.querySelector('.s2-back').onclick = () => go('home'); return () => removeEventListener('keydown', k) }

export function billboard(app, { go }) {
  const r = rank(), me = (SAVE().name || 'ROOKIE').toUpperCase(), dk = dekuAt(), got = SAVE().miles || [], next = MILES.find(m => r > m.r)
  const rows = []; for (let i = Math.max(1, r - 6); i <= Math.min(120, r + 4); i++) rows.push(i)
  const prog = m => Math.max(0, Math.min(1, (99 - r) / (99 - m.r)))
  app.innerHTML = `<div class="hq bb2">${top('BILLBOARD', 'The Hero Chart')}
    <section class="bb2-me"><small>YOUR RANK</small><b>#${r}</b><em>${next ? `${r - next.r} places to <i>${next.n}</i>` : 'You are the Number One hero.'}</em>
      <p>Win battles to climb. S rank = 3 places, A rank = 2, any win = 1. Rival agencies guard every milestone.</p></section>
    ${(() => { const g = gateAt(r); if (!g) return ''; const atGate = r === g.r + 1; return `<section class="bb2-gate ${atGate ? 'hot' : ''}"><small>${atGate ? 'BLOCKED · RANK BATTLE' : 'NEXT RIVAL AGENCY'}</small><b>${g.n}</b><em>${g.s}</em>
      <span class="pics">${g.foes.map(f => `<i style="background-image:url(art/${f}.webp);--c:${KITS[f].c}"></i>`).join('')}</span><p>Guards <b>#${g.r}</b> · ◆ ${g.g.toLocaleString()} first win</p>
      <button class="bb2-go" ${atGate ? '' : 'disabled'}>${atGate ? 'CHALLENGE' : `Reach #${g.r + 1} to challenge`}</button></section>` })()}
    <section class="bb2-chart">${rows.map((i, n) => `<div class="bb2-r ${i === r ? 'me' : ''} ${i === dk && i !== r ? 'dk' : ''} ${i <= 10 ? 't10' : ''}" style="--i:${n}"><em>#${i}</em><b>${i === r ? me : i === dk ? 'DEKU' : heroAt(i)}</b>${i === r ? '<span>YOU</span>' : i === dk ? '<span class="bb2-rv">RIVAL</span>' : ''}</div>`).join('')}</section>
    <section class="bb2-miles"><h4>MILESTONES</h4>${MILES.map(m => { const done = got.includes(m.r); return `<div class="bb2-m ${done ? 'done' : ''}">
      <span class="rk">#${m.r}</span><div><b>${m.n}</b><small>${m.t}</small><i class="bar"><i style="width:${done ? 100 : prog(m) * 100}%"></i></i></div><span class="rw">${done ? '✓' : `◆ ${m.g.toLocaleString()}`}</span></div>` }).join('')}</section>
    <footer class="h2-keys"><span><kbd>ESC</kbd>Back</span></footer></div>`
  const gb = app.querySelector('.bb2-go'); if (gb) gb.onclick = () => { sfx('start'); go('gate') }
  return esc(app, go)
}

export function missions(app, { go }) {
  const draw = () => { const d = daily()
    app.innerHTML = `<div class="hq ms">${top('MISSIONS', 'Daily · resets in ' + resetIn())}
      <section class="ms-list">${MISSIONS.map((m, i) => { const p = Math.min(m.need, d.p[m.id] || 0), done = d.c.includes(m.id), ok = p >= m.need && !done
        return `<div class="ms-r ${done ? 'done' : ''} ${ok ? 'ok' : ''}" style="--i:${i}"><div class="tx"><b>${m.n}</b><i class="bar"><i style="width:${p / m.need * 100}%"></i></i><small>${p} / ${m.need}</small></div>
          <span class="rw">◆ ${m.g}</span><button data-c="${m.id}" ${ok ? '' : 'disabled'}>${done ? 'CLAIMED' : ok ? 'CLAIM' : 'IN PROGRESS'}</button></div>` }).join('')}
        <div class="ms-r all ${d.c.includes('all') ? 'done' : ''} ${allDone() && !d.c.includes('all') ? 'ok' : ''}"><div class="tx"><b>Clear every mission</b><small>Daily bonus</small></div><span class="rw">◆ ${ALL_BONUS}</span>
          <button data-c="all" ${allDone() && !d.c.includes('all') ? '' : 'disabled'}>${d.c.includes('all') ? 'CLAIMED' : allDone() ? 'CLAIM' : 'LOCKED'}</button></div></section>
      <footer class="h2-keys"><span><kbd>ESC</kbd>Back</span></footer></div>`
    app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const g = claim(b.dataset.c); if (g) { sfx('win'); draw() } })
    off = esc(app, go) }
  let off = () => { }; draw(); return () => off()
}

// shown after a win that crosses a milestone
export function milePop(app, hits) { return new Promise(res => { if (!hits.length) return res()
  const m = hits[hits.length - 1], o = document.createElement('div'); o.className = 'mp'
  o.innerHTML = `<div class="mp-in"><small>BILLBOARD MILESTONE</small><b>#${m.r}</b><h3>${m.n}</h3><p>${m.t}</p><em>◆ ${hits.reduce((a, x) => a + x.g, 0).toLocaleString()} GEMS</em><button>CONTINUE <kbd>ENTER</kbd></button></div>`
  app.append(o); sfx('ult'); setTimeout(() => sfx('win'), 600)
  const done = () => { removeEventListener('keydown', k); o.remove(); res() }, k = e => { if (e.key === 'Enter' || e.key === 'Escape') done() }
  setTimeout(() => addEventListener('keydown', k), 600); o.querySelector('button').onclick = done }) }
