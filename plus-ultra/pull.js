// Recruiting: banners, rates, pity, duplicates (each dupe = +1 star, +5% HP/Attack, max 5). Items fill the low end.
import { SAVE, store } from './opening.js'
import { owned, gems, addGems, award, team } from './team.js'
export const COST1 = 150, COST10 = 1500
export const RAR = { R: { n: 'R', c: '#7ab8ff', w: 'PRO' }, SR: { n: 'SR', c: '#c07aff', w: 'ELITE' }, SSR: { n: 'SSR', c: '#ffd60a', w: 'TOP TEN' }, LR: { n: 'LEGEND', c: '#ff4ad8', w: 'LEGEND' } }
// pool entries: card k or item i
export const BANNERS = [
  { id: 'era', n: 'NEW ERA', s: 'The first chart after the Symbol retired', art: 'endeavor', ac: '#ff6a10', up: 'endeavor', ends: '6D 11H',
    pool: { LR: [{ k: 'allmight' }], SSR: [{ k: 'endeavor', w: 3 }, { k: 'hawks' }], SR: [{ k: 'mirko' }, { k: 'hawks' }], R: [{ i: 'weights', n: 'Training Weights', d: '+300 XP to your team' }, { i: 'gems', n: 'Gem Pouch', d: '+50 Gems' }] } },
  { id: 'peace', n: 'SYMBOL OF PEACE', s: 'Legend banner · All Might rate up', art: 'allmight', ac: '#ffd60a', up: 'allmight', ends: '13D', rate: { LR: .03 },
    pool: { LR: [{ k: 'allmight' }], SSR: [{ k: 'endeavor' }, { k: 'hawks' }], SR: [{ k: 'mirko' }, { k: 'hawks' }], R: [{ i: 'weights', n: 'Training Weights', d: '+300 XP to your team' }, { i: 'gems', n: 'Gem Pouch', d: '+50 Gems' }] } }]
const RATE = { LR: .015, SSR: .065, SR: .22 }, PITY = 80
export const pity = id => SAVE().pity?.[id] || 0
const pickW = a => { const s = a.reduce((n, x) => n + (x.w || 1), 0); let r = Math.random() * s; return a.find(x => (r -= x.w || 1) < 0) || a[0] }
function roll(B, floor) { const R = { ...RATE, ...B.rate }, x = Math.random(); let r = x < R.LR ? 'LR' : x < R.LR + R.SSR ? 'SSR' : x < R.LR + R.SSR + R.SR ? 'SR' : 'R'
  if (floor === 'SR' && r === 'R') r = 'SR'; if (floor === 'LR') r = 'LR'; return { r, ...pickW(B.pool[r]) } }
export const today = () => new Date().toISOString().slice(0, 10)
export const freeReady = () => SAVE().freeDay !== today()
export function pull(B, n, free) { if (free && !freeReady()) free = false; const cost = free ? 0 : n === 10 ? COST10 : COST1; if (gems() < cost) return null
  if (free) store({ freeDay: today() }); else addGems(-cost); const out = [], P = { ...(SAVE().pity || {}) }; let p = P[B.id] || 0
  for (let i = 0; i < n; i++) { p++; const g = roll(B, p >= PITY ? 'LR' : n === 10 && i === 9 && !out.some(o => o.r !== 'R') ? 'SR' : null); if (g.r === 'LR') p = 0; out.push(g) }
  P[B.id] = p; store({ pity: P })
  // apply
  const o = structuredClone(owned()); let xp = 0, gm = 0
  for (const g of out) { if (g.k) { if (!o[g.k]) { o[g.k] = { lv: 1, xp: 0, st: 0 }; g.isNew = 1 } else { const s = o[g.k].st || 0; if (s < 5) { o[g.k].st = s + 1; g.star = s + 1 } else { gm += 100; g.max = 1 } } }
    else if (g.i === 'weights') xp += 300; else if (g.i === 'gems') gm += 50 }
  store({ owned: o }); if (gm) addGems(gm); if (xp) award(team(), xp)
  return out }
