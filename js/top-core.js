// Tournament of Power - free-for-all core. Pure logic (no DOM) so it can be simulated in node.
// 4 universes on one stage, each with 1 active fighter + bench. Last universe standing wins;
// if the round limit runs out, most fighters left wins (ties: total HP%).

export const TOP_EVENT = { id: 'top1', ends: '2026-12-24T18:00:00Z', rounds: 20 }
const WHEEL = ['red', 'yellow', 'purple', 'green', 'blue'] // each colour beats the next one

// Rival universes. Each run picks one lineup and one personality per universe.
export const UNIVERSES = [
  { id: 'u11', name: 'UNIVERSE 11', sub: 'PRIDE TROOPERS', col: '#ff4a5a', power: 1.1, pers: ['kingslayer'],
    lineups: [['nx_jiren_fp', 'nx_toppo', 'nx_dyspo'], ['nx_jiren_lb', 'nx_toppo_god', 'nx_dyspo'], ['nx_jiren_fp', 'nx_toppo_god', 'nx_dyspo']] },
  { id: 'u6', name: 'UNIVERSE 6', sub: 'SAIYANS OF SADALA', col: '#4fe08a', power: .95, pers: ['predator', 'grudge', 'opportunist'],
    lineups: [['nx_hit_top', 'nx_caulifla', 'nx_kale_berserk'], ['nx_kefla', 'nx_hit_top', 'nx_cabba_ssj'], ['nx_champa', 'nx_vados', 'nx_hit_top'], ['nx_hit_top', 'nx_cabba', 'nx_frost']] },
  { id: 'u10', name: 'UNIVERSE 10', sub: 'ZERO MORTALS', col: '#b46bff', power: 1.15, pers: ['grudge', 'opportunist', 'predator'],
    lineups: [['nx_goku_black', 'nx_zamasu']] },
]
export const PERS = {
  kingslayer: { name: 'HUNTS THE LEADER', d: 'Always goes after whoever is winning.' },
  predator: { name: 'PREDATOR', d: 'Picks off the weakest fighter on stage.' },
  grudge: { name: 'GRUDGE', d: 'Hits back at whoever hurt it most.' },
  opportunist: { name: 'OPPORTUNIST', d: 'Goes for any fighter it can finish.' },
}
export const PERKS = [
  { id: 'dmg', name: 'SAIYAN PRIDE', d: '+20% damage for the rest of the run' },
  { id: 'heal', name: 'SENZU BEAN', d: 'Heal every fighter 30%' },
  { id: 'ki', name: 'KI CONTROL', d: '+1 Ki every turn' },
  { id: 'dr', name: 'IRON WILL', d: 'Take 15% less damage' },
  { id: 'revive', name: 'SECOND WIND', d: 'Revive a fallen fighter on 40% HP' },
  { id: 'spcost', name: 'FOCUSED KI', d: 'Specials cost 4 Ki instead of 5' },
  { id: 'dodge', name: 'AFTERIMAGE', d: '+10% dodge' },
  { id: 'first', name: 'OPENING STRIKE', d: 'Your first hit each round deals +50%' },
  { id: 'koki', name: 'BLOODLUST', d: '+3 Ki whenever you KO a fighter' },
  { id: 'guard', name: 'BARRIER', d: 'Guard also heals 8%' },
]
export const EVENTS = [
  { id: 'crack', name: 'THE ARENA CRACKS', d: 'Every fighter on stage takes 8% damage' },
  { id: 'zeno', name: 'ZENO IS GETTING BORED', d: 'The timer drops by 3 rounds' },
  { id: 'surge', name: 'ENERGY SURGE', d: 'Every universe gains +3 Ki' },
  { id: 'priest', name: "GRAND PRIEST'S WARNING", d: 'The next hit anyone lands deals double damage' },
  { id: 'glare', name: "DESTROYER'S GLARE", d: 'The leading universe takes 20% more damage for 2 rounds' },
]

export function makeRng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 }
const pick = (r, a) => a[Math.floor(r() * a.length)]
const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

function fighter(c, mult = 1, atkMult = 1, lead) {
  const st = c.st || [80, 80, 80, 80, 80, 80], e = c.pas?.e || {}, X = c.r === 'X'
  const lp = lead && (c.cat || []).some(t => lead.cats.includes(t)) ? lead.pct : 0
  const max = Math.round((2600 + (c.ovr || 85) * 20) * (1 + lp / 100) * mult)
  return { c, id: c.id, name: c.name, ver: c.ver, url: c.url, col: c.t, r: c.r,
    max, hp: max, atk: ((st[0] + st[3]) / 2) * atkMult * (1 + lp / 200),
    dmg: Math.min(X ? 70 : 55, e.dmg || 0), dr: Math.min(X ? 45 : 40, e.dr || 0), dodge: Math.min(X ? 25 : 20, e.dodge || 0), kiT: Math.min(2, e.s7kiTurn || 0), ko: false, form: c.form && c.form.pas ? c.form : null, formTurn: c.formTurn || 99 }
}

// team: player cards (effective). byId: id -> card. seed: run seed. diff: 1 = normal.
export function newRun(team, byId, seed = Date.now(), diff = 1) {
  const r = makeRng(seed)
  const lead = team[0]?.lead
  const you = { id: 'u7', name: 'UNIVERSE 7', sub: 'YOUR TEAM', col: '#ffcf3a', you: true, f: team.filter(Boolean).map(c => fighter(c, 1, 1, lead)), a: 0, ki: 3, perks: [], threat: {}, erased: 0 }
  const rivals = shuffle(r, UNIVERSES).map(U => {
    const line = pick(r, U.lineups).map(byId).filter(Boolean), n = line.length
    const hpM = 0.7 * U.power * diff * (n < 3 ? 1.35 : 1), atkM = 0.8 * U.power * diff
    return { id: U.id, name: U.name, sub: U.sub, col: U.col, pers: pick(r, U.pers), f: line.map(c => fighter(c, hpM, atkM, line[0]?.lead)), a: 0, ki: 3, threat: {}, erased: 0 }
  })
  const U = [you, ...rivals]
  for (const u of rivals) u.rival = pick(r, rivals.filter(v => v !== u)).id // AI universes have their own feuds
  const allRival = rivals.flatMap(u => u.f.map(f => [u.id, f.id]))
  const bounty = pick(r, allRival)
  return { seed, r, U, round: 1, max: TOP_EVENT.rounds, log: [], bounty: { u: bounty[0], f: bounty[1], got: false }, priest: false, glare: null, glareT: 0,
    order: [], erasedOrder: [], koByYou: 0, firstHit: true, pendingPerk: 0, over: false, evNext: 4, event: null }
}

export const act = u => u.f[u.a]
export const aliveU = s => s.U.filter(u => !u.erased)
const left = u => u.f.filter(f => !f.ko).length
const hpPct = u => u.f.reduce((n, f) => n + (f.ko ? 0 : f.hp / f.max), 0)
export const standing = s => aliveU(s).slice().sort((a, b) => left(b) - left(a) || hpPct(b) - hpPct(a))
export const kiCost = (s, u, kind) => kind === 'special' ? (u.perks?.includes('spcost') ? 4 : 5) : kind === 'blast' ? 2 : 0
const perkN = (u, id) => (u.perks || []).filter(p => p === id).length

function colourMult(a, d) {
  const i = WHEEL.indexOf(a), j = WHEEL.indexOf(d); if (i < 0 || j < 0) return 1
  if ((i + 1) % 5 === j) return 1.3; if ((j + 1) % 5 === i) return .8; return 1
}

// One attack. Returns an event object for the UI.
export function hit(s, A, D, kind) {
  const a = act(A), d = act(D), r = s.r
  const ev = { t: 'hit', from: A.id, to: D.id, kind, af: a.id, df: d.id, dmg: 0, miss: false, ko: false, erased: false }
  A.ki = Math.max(0, A.ki - kiCost(s, A, kind)); if (kind === 'strike') A.ki = Math.min(10, A.ki + 1)
  const dodge = d.dodge + 10 * perkN(D, 'dodge') - (kind === 'special' ? 100 : 0)
  if (r() * 100 < dodge) { ev.miss = true; return ev }
  let m = { strike: 1, blast: 1.55, special: 2.9 }[kind]
  m *= 1 + (a.dmg + 20 * perkN(A, 'dmg')) / 100
  m *= 1 - Math.min(55, d.dr + 15 * perkN(D, 'dr')) / 100
  m *= colourMult(a.col, d.col)
  if (D.guard) m *= .5
  if (A.you && s.firstHit && A.perks.includes('first')) m *= 1.5
  if (A.you) s.firstHit = false
  if (s.priest) { m *= 2; s.priest = false; ev.priest = true }
  if (s.glare === D.id && s.glareT > 0) m *= 1.2
  const dmg = Math.max(1, Math.round(a.atk * 4.1 * m * (.9 + r() * .2)))
  d.hp = Math.max(0, d.hp - dmg); ev.dmg = dmg
  D.threat[A.id] = (D.threat[A.id] || 0) + dmg; if (A.you) s.youThreat = (s.youThreat || 0) + dmg
  if (d.hp <= 0) {
    d.ko = true; ev.ko = true
    if (A.you) { s.koByYou++; if (A.perks.includes('koki')) A.ki = Math.min(10, A.ki + 3) }
    if (A.you && s.bounty.u === D.id && s.bounty.f === d.id) { s.bounty.got = true; ev.bounty = true }
    const nx = D.f.findIndex(f => !f.ko)
    if (nx < 0) { D.erased = 1; ev.erased = true; s.erasedOrder.push(D.id); if (A.you) A.kills = (A.kills || 0) + 1; if (!D.you && aliveU(s).some(u => u.you)) s.pendingPerk++ }
    else D.a = nx
  }
  return ev
}

// AI: choose who to hit and how.
export function aiTarget(s, A) {
  const foes = aliveU(s).filter(u => u !== A), r = s.r
  if (!foes.length) return null
  const P = A.pers
  let T
  if (P === 'kingslayer') { const st = standing(s).filter(u => u !== A), top = st.filter(u => left(u) === left(st[0]) && Math.abs(hpPct(u) - hpPct(st[0])) < .15); T = pick(r, top) }
  else if (P === 'predator') { const w = shuffle(r, foes).sort((x, y) => act(x).hp / act(x).max - act(y).hp / act(y).max)[0]; if (act(w).hp / act(w).max < .9 && r() < .6) T = w }
  else if (P === 'grudge') { const g = Object.entries(A.threat).filter(([id]) => foes.some(u => u.id === id)), tot = g.reduce((n, x) => n + x[1], 0); if (tot > 0 && r() < .7) { let x = r() * tot; for (const [id, v] of g) { x -= v; if (x <= 0) { T = foes.find(u => u.id === id); break } } } }
  else if (P === 'opportunist') T = shuffle(r, foes).find(u => act(u).hp < act(A).atk * 4.1 * 1.3) || null
  if (!T && A.rival && r() < .45) T = foes.find(u => u.id === A.rival) || null
  if (!T) T = pick(r, foes)
  // everyone fears Universe 7: a pull toward the player, stronger the more damage they dealt last round
  const you = foes.find(u => u.you)
  if (you && T !== you && r() < .05 + Math.min(.2, (s.youThreat || 0) / 12000)) T = you
  return T
}
export function aiKind(s, A) {
  const sp = kiCost(s, A, 'special')
  if (A.ki >= sp && s.r() < .85) return 'special'
  if (A.ki >= 2 && s.r() < .45) return 'blast'
  return 'strike'
}

export function startRound(s) {
  s.forms = []
  for (const u of aliveU(s)) for (const f of u.f) if (f.form && !f.ko && (s.round >= f.formTurn || f.hp / f.max <= .5)) { // battle transformations (SSJ4 Goku)
    const e = f.form.pas.e || {}, X = f.r === 'X'
    f.name = f.c.name; f.ver = f.form.name; f.url = f.form.url
    f.dmg = Math.min(X ? 70 : 55, e.dmg || 0); f.dr = Math.min(X ? 45 : 40, e.dr || 0); f.dodge = Math.min(X ? 25 : 20, e.dodge || 0); f.kiT = Math.min(2, e.s7kiTurn || 0)
    f.atk *= 1.15; f.hp = Math.min(f.max, f.hp + Math.round(f.max * .2)); f.form = null; s.forms.push({ u: u.id, name: f.name, ver: f.ver })
  }
  for (const u of aliveU(s)) {
    u.guard = false
    u.ki = Math.min(10, u.ki + 2 + act(u).kiT + perkN(u, 'ki'))
  }
  s.firstHit = true
  if (s.glareT > 0) s.glareT--
}

export function rollEvent(s) {
  if (s.round < s.evNext) return null
  s.evNext += 4
  const E = pick(s.r, EVENTS), out = { t: 'event', id: E.id, name: E.name, d: E.d }
  if (E.id === 'crack') for (const u of aliveU(s)) { const f = act(u); f.hp = Math.max(1, f.hp - Math.round(f.max * .08)) }
  if (E.id === 'zeno') s.max = Math.max(s.round + 1, s.max - 3)
  if (E.id === 'surge') for (const u of aliveU(s)) u.ki = Math.min(10, u.ki + 3)
  if (E.id === 'priest') s.priest = true
  if (E.id === 'glare') { s.glare = standing(s)[0].id; s.glareT = 2; out.d = standing(s)[0].name + ' takes 20% more damage for 2 rounds' }
  s.event = out
  return out
}

export function applyPerk(s, id) {
  const Y = s.U[0]; Y.perks.push(id)
  if (id === 'heal') for (const f of Y.f) if (!f.ko) f.hp = Math.min(f.max, f.hp + Math.round(f.max * .3))
  if (id === 'revive') { const f = Y.f.find(f => f.ko); if (f) { f.ko = false; f.hp = Math.round(f.max * .4) } }
  s.pendingPerk = Math.max(0, s.pendingPerk - 1)
}
export function perkChoices(s) {
  const Y = s.U[0], pool = PERKS.filter(p => (p.id !== 'revive' || Y.f.some(f => f.ko)) && !(['spcost', 'first', 'guard'].includes(p.id) && Y.perks.includes(p.id)))
  return shuffle(s.r, pool).slice(0, 3)
}

export function switchTo(s, u, i) { if (!u.f[i] || u.f[i].ko || i === u.a) return false; u.a = i; return true }
export function guard(s, u) { u.guard = true; u.ki = Math.min(10, u.ki + 2); if (u.perks?.includes('guard')) { const f = act(u); f.hp = Math.min(f.max, f.hp + Math.round(f.max * .08)) } }

// AI universes act after the player. Returns the list of events.
export function aiPhase(s) {
  const out = []
  for (const A of s.U.slice(1)) {
    if (A.erased || s.over) continue
    const f = act(A)
    if (f.hp / f.max < .22 && s.r() < .35) { const j = A.f.findIndex((g, k) => k !== A.a && !g.ko && g.hp / g.max > .5); if (j >= 0) { A.a = j; out.push({ t: 'switch', u: A.id, f: act(A).id }) } }
    const T = aiTarget(s, A); if (!T) continue
    out.push(hit(s, A, T, aiKind(s, A)))
    checkEnd(s)
  }
  return out
}

export function endRound(s) {
  s.youThreat = 0
  for (const u of s.U) for (const k in u.threat) u.threat[k] *= .5
  if (!s.over) { s.round++; if (s.round > s.max) finishByTimer(s) }
}
export function checkEnd(s) {
  const al = aliveU(s)
  if (s.U[0].erased) { s.over = true; s.place = al.length + 1; return true }
  if (al.length === 1) { s.over = true; s.place = 1; return true }
  return false
}
function finishByTimer(s) { s.over = true; s.timeout = true; s.place = standing(s).indexOf(s.U[0]) + 1 }

// Headless AI-for-the-player, for the simulator only.
export function autoPlayer(s) {
  const Y = s.U[0], f = act(Y)
  if (f.hp / f.max < .2) { const j = Y.f.findIndex((g, k) => k !== Y.a && !g.ko && g.hp / g.max > .5); if (j >= 0) Y.a = j }
  const foes = aliveU(s).filter(u => !u.you)
  const T = foes.find(u => act(u).hp < act(Y).atk * 4.1 * 2.9) || foes.slice().sort((x, y) => act(x).hp - act(y).hp)[0]
  const sp = kiCost(s, Y, 'special')
  if (Y.ki >= sp) return { T, kind: 'special' }
  if (f.hp / f.max < .35 && Y.ki < 3) return { guard: true }
  return { T, kind: Y.ki >= 2 && Y.ki < sp - 1 ? 'blast' : 'strike' }
}
