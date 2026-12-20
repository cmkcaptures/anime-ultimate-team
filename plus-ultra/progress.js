// Billboard climb + daily missions. All state lives in pu_save.
import { SAVE, store } from './opening.js'
import { addGems } from './team.js'

// ---------- Billboard ----------
export const MILES = [
  { r: 90, n: 'Rising Rookie', t: 'Your name makes the late-night news.', g: 300 },
  { r: 75, n: 'Name in Lights', t: 'First billboard ad in Musutafu.', g: 500 },
  { r: 50, n: 'Top 50', t: 'Agencies start calling you for team-ups.', g: 1000 },
  { r: 25, n: 'Top 25', t: 'You get your own merch line.', g: 1500 },
  { r: 10, n: 'Top Ten', t: 'A seat at the Top Ten press conference.', g: 3000 },
  { r: 1, n: 'Number One', t: 'The Symbol the public has been waiting for.', g: 10000 }]
export const rank = () => SAVE().rank || 99
// S rank wins jump 3 places, A jumps 2, anything else 1. Returns milestones reached this time.
// rival agencies guard these ranks (modes.js GATES): you can't pass one until you beat them
export const GATE_R = [90, 75, 50, 25, 10, 1]
export const capAt = from => { const b = SAVE().gates || [], g = GATE_R.find(r => from > r && !b.includes(r)); return g ? g + 1 : 1 }
export function climb(grade) { const from = rank(), cap = capAt(from), to = Math.min(from, Math.max(cap, from - ({ S: 3, A: 2 }[grade] || 1))), got = SAVE().miles || []
  const hit = MILES.filter(m => to <= m.r && !got.includes(m.r)); hit.forEach(m => addGems(m.g))
  store({ rank: to, miles: [...got, ...hit.map(m => m.r)] }); return { from, to, hit, blocked: to === cap && cap > 1 } }
// who sits around you on the chart
const TOP = { 1: 'ENDEAVOR', 2: 'HAWKS', 3: 'BEST JEANIST', 4: 'EDGESHOT', 5: 'MIRKO', 6: 'CRUST', 7: 'KAMUI WOODS', 8: 'WASH', 9: 'RYUKYU', 10: 'YOROI MUSHA' }
const NEAR = ['GANG ORCA', 'FAT GUM', 'NIGHTEYE AGENCY', 'MT. LADY', 'DEATH ARMS', 'BACKDRAFT', 'GUNHEAD', 'SNIPE', 'UWABAMI', 'NATIVE', 'MANUAL', 'POPSTEP', 'CAPTAIN CELEBRITY', 'SHISHIDO', 'RAGDOLL', 'TIGER', 'PIXIE-BOB', 'MANDALAY', 'SELKIE', 'SIRIUS', 'CEMENTOSS', 'MIDNIGHT', 'PRESENT MIC', 'ERASERHEAD']
export const heroAt = r => TOP[r] || NEAR[(r * 7) % NEAR.length]
export const dekuAt = () => Math.max(1, rank() - 2)   // the rival always sits just ahead of you

// ---------- Daily missions ----------
export const MISSIONS = [
  { id: 'win', n: 'Win 2 battles', need: 2, g: 150 },
  { id: 's', n: 'Win a battle with S rank', need: 1, g: 200 },
  { id: 'rec', n: 'Recruit once', need: 1, g: 100 },
  { id: 'lvl', n: 'Level up a card', need: 1, g: 100 }]
export const ALL_BONUS = 300
const day = () => new Date().toDateString()
export function daily() { const d = SAVE().daily; return d && d.d === day() ? d : { d: day(), p: {}, c: [] } }
export function track(id, n = 1) { const d = daily(); d.p = { ...d.p, [id]: (d.p[id] || 0) + n }; store({ daily: d }) }
export const ready = m => (daily().p[m.id] || 0) >= m.need && !daily().c.includes(m.id)
export const claimable = () => MISSIONS.filter(ready).length + (allDone() && !daily().c.includes('all') ? 1 : 0)
export const allDone = () => MISSIONS.every(m => daily().c.includes(m.id))
export function claim(id) { const d = daily(), m = MISSIONS.find(x => x.id === id)
  if (id === 'all') { if (!allDone() || d.c.includes('all')) return 0; addGems(ALL_BONUS); store({ daily: { ...d, c: [...d.c, 'all'] } }); return ALL_BONUS }
  if (!m || !ready(m)) return 0; addGems(m.g); store({ daily: { ...d, c: [...d.c, id] } }); return m.g }
export const resetIn = () => { const n = new Date(), t = new Date(n); t.setHours(24, 0, 0, 0); const m = (t - n) / 6e4 | 0; return `${m / 60 | 0}H ${m % 60}M` }
