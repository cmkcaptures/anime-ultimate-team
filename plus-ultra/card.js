// v3 premium card face. Drop pcard(k) into any box with a 2:3 shape; it scales with the box width (container units).
import { profile } from './profile.js'
import { KITS } from './kits.js'
import { rar, lvl, stars, maxLv } from './team.js'
import { TYPE_NAME } from './engine.js'
const KJ = { endeavor: '炎', mirko: '兎', hawks: '翼', allmight: '平和', you: '志', deku: '緑', nomu: '脳', shigaraki: '崩', todoroki: '氷炎', bakugo: '爆', iida: '速', shinso: '洗脳', tokoyami: '影', momo: '創', dabi: '蒼炎', toga: '血', uraraka: '浮' }
const TY = { emitter: '放', transform: '変', mutant: '異' }
const NO = { allmight: '001', endeavor: '012', hawks: '018', mirko: '047', you: '099', deku: '104', todoroki: '105', bakugo: '106', iida: '107', shinso: '108', tokoyami: '109', momo: '110', uraraka: '111', dabi: '201', toga: '202' }
const short = n => n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'K' : '' + Math.round(n)
export function rating(k) { const K = KITS[k]; if (!K) return 0; const s = K.stats, l = lvl(k), st = stars(k)
  if (K.supOnly) return Math.min(99, 95 + st)
  return Math.min(99, Math.round(36 + s.atk / 12 + s.hp / 300 + s.spd / 12 + (l - 1) / 3 + st)) }
export function pcard(k, { foot = '', foe = false } = {}) {
  const K = KITS[k], r = foe ? 'foe' : (rar(k) || 'X').toLowerCase(), s = K.stats, l = lvl(k), m = 1 + .03 * (l - 1), st = Math.max(1, { sr: 1, ssr: 2, lr: 3 }[r] || 1)
  const sp = Array.from({ length: 10 }, (_, i) => `<i class="pc-sp" style="left:${(i * 37 + 7) % 95}%;animation-duration:${3 + (i % 4)}s;animation-delay:-${i * .7}s"></i>`).join('')
  const stats = K.supOnly ? `<span class="pc-wide">${K.sup?.n || 'Support'}<small>SUPPORT ONLY</small></span>` : [['HP', s.hp * m], ['ATK', s.atk * m], ['DEF', s.def * m], ['SPD', s.spd]].map(([n, v]) => `<span>${short(v)}<small>${n}</small></span>`).join('')
  return `<div class="pc pc-${r}" data-k="${k}"${foe ? " data-foe=\"1\"" : ""}><div class="pc-aura"></div><div class="pc-f1"></div><div class="pc-f2"></div><div class="pc-f3"></div>
    <div class="pc-in"><div class="pc-burst"></div><div class="pc-glow"></div><div class="pc-kj">${KJ[k] || '英'}</div><div class="pc-art" style="background-image:url(art/${k}.webp)"></div><div class="pc-foil"></div><div class="pc-dots"></div><div class="pc-sweep"></div><div class="pc-base"></div>${sp}</div>
    ${[1, 2, 3, 4].map(i => `<svg class="pc-orn pc-o${i}" viewBox="0 0 54 54"><path d="M2 2h30l-6 6H10v16l-6 6V2zM14 14h10l-10 10z"/><circle cx="8" cy="8" r="3"/></svg>`).join('')}
    <div class="pc-ty" title="${TYPE_NAME[K.type]}">${TY[K.type] || '英'}</div>
    <div class="pc-st">${'<i></i>'.repeat(st)}</div><div class="pc-nm"><b>${K.name}</b><small>${K.hero}</small></div>
    <div class="pc-stats">${stats}</div><div class="pc-no">${foot || (foe ? 'VILLAIN' : `LV ${l}/${maxLv(k)} · No.${NO[k] || '000'}`)}</div></div>`
}
// 3D tilt + foil follow for any .pc under root
export function tilt(root) {
  root.addEventListener('pointermove', e => { if (document.body.classList.contains('lite')) return; const c = e.target.closest?.('.pc'); if (!c) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5
    c.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 18}deg)`; c.style.setProperty('--fx', x * 60 + '%'); c.style.setProperty('--fy', y * 60 + '%') })
  root.addEventListener('pointerout', e => { const c = e.target.closest?.('.pc'); if (c && !c.contains(e.relatedTarget)) c.style.transform = '' })
}
profile.bind(pcard)
