// Hold any card (~0.45s) to open its full profile. Works everywhere a v3 card (.pc) is shown.
import { KITS } from './kits.js'
import { rar, lvl, stars, maxLv, BONDS, RLAB } from './team.js'
import { TYPE_NAME } from './engine.js'
let pcardFn = null
export const profile = { bind: f => { pcardFn = f } }
const fmt = n => Math.round(n).toLocaleString()
const MV = { attack: ['ATTACK', '#9aa4b8'], skill: ['SKILL', '#29d3ff'], special: ['SPECIAL', '#ffd60a'], ult: ['ULTIMATE', '#ff3a4a'] }
const tgt = t => t === 'all' ? 'All enemies' : t === 'self' ? 'Self' : t === 'team' ? 'Team' : 'Single enemy'
function open(k, foe) {
  const K = KITS[k]; if (!K || document.querySelector('.pf')) return
  const r = foe ? '' : rar(k), l = lvl(k), m = 1 + .03 * (l - 1), s = K.stats
  const stat = [['HP', s.hp * m, 5000], ['ATTACK', s.atk * m, 500], ['DEFENCE', s.def * m, 80], ['SPEED', s.spd, 160], ['GUARD', s.guard || 0, 100]]
  const moves = Object.entries(K.moves || {}).map(([id, mv]) => `<div class="pf-mv" style="--mc:${MV[id]?.[1] || '#fff'}"><span class="pf-tag">${MV[id]?.[0] || id}</span><b>${mv.n}</b>
    <em>${mv.mult ? '×' + mv.mult + ' power' : ''}${mv.tgt || mv.mult ? ' · ' + tgt(mv.tgt) : ''}${mv.gd ? ' · ' + mv.gd + ' guard dmg' : ''}</em>${mv.d ? `<p>${mv.d}</p>` : ''}</div>`).join('')
  const ab = (lab, c, o) => o ? `<div class="pf-ab" style="--mc:${c}"><span class="pf-tag">${lab}</span><b>${o.n}</b><p>${o.t || o.text || ''}</p></div>` : ''
  const bonds = BONDS.filter(b => b.in.includes(k)).map(b => `<div class="pf-bd"><b>${b.n}</b><span>${b.in.map(x => KITS[x]?.name || x.toUpperCase()).join(' · ')}</span><p>${b.steps.map(([n, , t]) => `${n} together: ${t}`).join('<br>')}</p></div>`).join('')
  const o = document.createElement('div'); o.className = 'pf'; o.style.setProperty('--c', K.c || '#ffd60a')
  o.innerHTML = `<div class="pf-bg" style="background-image:url(art/bg_${k}.webp)"></div>
    <div class="pf-card">${pcardFn ? pcardFn(k, { foe }).replace('class="pc ', 'class="pc live ') : ''}</div>
    <div class="pf-info">
      <div class="pf-kick">${foe ? '<i class="v">VILLAIN</i>' : r ? `<i class="r-${r}">${RLAB[r]}</i>` : '<i>HERO</i>'}<i>${TYPE_NAME[K.type] || ''}</i>${(K.tags || []).map(t => `<i class="t">${t}</i>`).join('')}</div>
      <h1>${K.name}</h1><h2>${K.hero || ''}</h2>
      ${foe ? '' : `<div class="pf-lv">LV <b>${l}</b> / ${maxLv(k)} ${stars(k) ? '· ' + '★'.repeat(stars(k)) : ''}</div>`}
      <div class="pf-cols"><div>
        <h3>STATS</h3><div class="pf-stats">${stat.map(([n, v, mx]) => `<div><span>${n}</span><i><u style="width:${Math.min(100, v / mx * 100)}%"></u></i><b>${fmt(v)}</b></div>`).join('')}</div>
        ${K.supOnly ? '' : `<h3>MOVES</h3>${moves}`}
      </div><div>
        <h3>ABILITIES</h3>${ab('PASSIVE', '#b98aff', K.pass)}${ab('LEADER', '#ffd60a', K.lead)}${ab('SUPPORT', '#2fd15a', K.sup)}${K.drawback ? `<div class="pf-ab" style="--mc:#ff4a5a"><span class="pf-tag">DRAWBACK</span><p>${K.drawback.n}</p></div>` : ''}
        ${bonds ? `<h3>BONDS</h3>${bonds}` : ''}
      </div></div>
    </div>
    <button class="pf-x">CLOSE <kbd>ESC</kbd></button>`
  document.body.append(o)
  const close = () => { removeEventListener('keydown', ky, true); o.classList.add('out'); setTimeout(() => o.remove(), 180) }
  const ky = e => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); close() } }
  addEventListener('keydown', ky, true)
  o.addEventListener('click', e => { if (e.target === o || e.target.closest('.pf-x') || e.target.classList.contains('pf-bg')) close() })
}
// long-press detection
let T = 0, sx = 0, sy = 0, fired = false
addEventListener('pointerdown', e => {
  const c = e.target.closest?.('.pc[data-k]'); if (!c || e.button > 0 || c.closest('.pf')) return
  sx = e.clientX; sy = e.clientY; fired = false; clearTimeout(T)
  c.classList.add('pf-hold')
  T = setTimeout(() => { fired = true; c.classList.remove('pf-hold'); open(c.dataset.k, !!c.dataset.foe) }, 450)
}, true)
const cancel = () => { clearTimeout(T); document.querySelectorAll('.pf-hold').forEach(x => x.classList.remove('pf-hold')) }
addEventListener('pointerup', cancel, true); addEventListener('pointercancel', cancel, true)
addEventListener('pointermove', e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) cancel() }, true)
// swallow the click that follows a long-press so it doesn't also select/equip the card
addEventListener('click', e => { if (fired) { fired = false; if (!e.target.closest('.pf')) { e.preventDefault(); e.stopImmediatePropagation() } } }, true)
addEventListener('contextmenu', e => { if (e.target.closest?.('.pc[data-k]')) e.preventDefault() }, true)
