// Fight rules. No drawing. 3 vs 3, speed timeline, Quirk Energy + Strain + Plus Ultra, type wheel, guard break,
// enemy intents, team-ups, DBL-style damage lines. Every action pushes events the screen plays back.
import { KITS } from './kits.js'

export const TYPES = { emitter: 'transform', transform: 'mutant', mutant: 'emitter' }   // key beats value
export const TYPE_NAME = { emitter: 'Emitter', transform: 'Transformation', mutant: 'Mutant' }
const edge = (a, b) => TYPES[a] === b ? 1.3 : TYPES[b] === a ? .8 : 1
const AV = 1000, RED_CAP = .7, E_MAX = 6
export const COST = { attack: 0, skill: 2, special: 4 }
const STRAIN = { attack: 0, skill: 22, special: 36, ult: 25, team: 20 }
const say = (S, t, o = {}) => S.ev.push({ t, ...o })

function unit(k, side, slot, o = {}) {
  const K = KITS[k], s = K.stats
  const u = { k, side, slot, name: K.name, hero: K.hero, type: K.type, max: Math.round(s.hp * (o.hp || 1)), atk: s.atk, def: s.def, spd: s.spd,
    gmax: s.guard * (o.guard || 1), layers: o.layers || 1, energy: 2, strain: 0, gauge: 0, pu: 0, st: {}, turns: 0, hits: 0, ko: false, av: 0, rules: o.rules || null, ph: 0 }
  const m = o.m; if (m) { u.max = Math.round(u.max * (1 + (m.hp || 0))); u.atk *= 1 + (m.atk || 0); u.def *= 1 + (m.def || 0); u.spd *= 1 + (m.spd || 0); u.gmax *= 1 + (m.guard || 0); u.energy = Math.min(6, u.energy + (m.en || 0)); u.gauge = Math.min(100, m.gauge || 0) }
  u.hp = u.max; u.guard = u.gmax; return u
}
export function start(mine, foes, { rng = Math.random, boss = {}, fair = false, mods = {} } = {}) {
  const S = { rng, fair, ev: [], over: null, last: null, tick: 0, dmg: 0, puUsed: 0, teams: 0, breaks: 0, combo: 0, lastA: null, q: 1, dq: 1, perf: 0, counters: 0, maxCombo: 0,
    t: [{ u: mine.map((k, i) => unit(k, 0, i, { m: mods[k] })) }, { u: foes.map((k, i) => unit(k, 1, i, boss[k])) }] }
  for (const u of all(S)) { u.av = AV / u.spd * (.9 + rng() * .2); if (u.side) plan(S, u) }
  next(S); return S
}
export const all = S => [...S.t[0].u, ...S.t[1].u]
export const alive = (S, i) => S.t[i].u.filter(u => !u.ko)
export const kit = u => KITS[u.k]
const spd = u => u.spd * (u.st.slow ? .7 : 1) * (u.pu ? 1.25 : 1)
export const order = (S, n = 9) => { const L = all(S).filter(u => !u.ko).map(u => ({ u, av: u.av })), out = []
  for (let i = 0; i < n && L.length; i++) { const m = L.reduce((a, b) => a.av <= b.av ? a : b); out.push(m.u); const d = m.av; L.forEach(q => q.av -= d); m.av = AV / spd(m.u) } return out }

// ---------- damage lines ----------
function ok(S, u, w, v) { if (!w) return true
  if (w.hpBelow != null && u.hp / u.max >= w.hpBelow) return false
  if (w.hpAbove != null && u.hp / u.max < w.hpAbove) return false
  if (w.pu && !u.pu) return false
  if (w.strainAbove != null && u.strain < w.strainAbove) return false
  if (w.foeBroken && !(v && v.st.broken)) return false
  if (w.foeMind && !(v && v.st.mind)) return false
  if (w.foeBurn && !(v && v.st.burn)) return false
  if (w.foeStun && !(v && v.st.stun)) return false
  if (w.faster && !(v && spd(u) > spd(v))) return false
  if (w.foeLow != null && !(v && v.hp / v.max < w.foeLow)) return false
  if (w.ally && !S.t[u.side].u.some(q => q.k === w.ally && !q.ko)) return false
  return true }
export function lines(S, u, v) { let up = 0, down = 0
  for (const L of kit(u).pass.lines || []) { if (!ok(S, u, L.when, v)) continue; const n = L.per === 'turn' ? u.turns : L.per === 'hit' ? u.hits : 1; up += Math.min(L.max ?? 9, (L.up || 0) * n); down += Math.min(L.max ?? 9, (L.down || 0) * n) }
  if (u.pu) up += .6; if (u.st.crash) down -= .3; if (u.st.guard) down += .45; if (u.st.weak) down -= u.st.weak.v; if (u.st.up) up += u.st.up.v
  return { up, down: Math.min(RED_CAP, down) } }

// ---------- timeline ----------
function next(S) {
  if (S.over) return
  const L = all(S).filter(u => !u.ko), u = L.reduce((a, b) => a.av <= b.av ? a : b), d = u.av
  L.forEach(q => q.av -= d); S.cur = u; S.tick++; begin(S, u)
}
function begin(S, u) {
  u.turns++; delete u.st.guard
  if (u.st.burn) { hurt(S, u, u.st.burn.d, { dot: 'Burn' }); if (--u.st.burn.t <= 0) delete u.st.burn; if (u.ko) return end(S, u, 1) }
  const R = u.rules?.regen ?? kit(u).pass.regen, blk = u.rules && (u.st.burn || u.st.broken)
  if (blk && R) say(S, 'status', { u: u.k, side: u.side, text: 'REGEN BLOCKED', good: true })
  if (R && !blk && u.hp > 0) { const h = Math.round(u.max * R); u.hp = Math.min(u.max, u.hp + h); say(S, 'heal', { u: u.k, side: u.side, v: h, hp: u.hp }) }
  // strain left at max: the drawback hits
  if (u.strain >= 100 && !u.pu) drawback(S, u)
  if (u.pu && --u.pu === 0) { u.st.crash = { t: 2 }; u.strain = 0; say(S, 'crash', { u: u.k, side: u.side }) }
  if (u.rules?.ccRes && (u.st.stun || u.st.mind)) u.ccT = u.turns
  if (u.st.broken || u.st.stun) { say(S, 'skip', { u: u.k, side: u.side, why: u.st.broken ? 'Broken' : 'Stunned' }); delete u.st.broken; delete u.st.stun; if (u.guard <= 0) u.guard = u.gmax; return end(S, u, 1) }
  // brainwashed: hits one of its own teammates (itself if alone), then the turn ends
  if (u.st.mind) { delete u.st.mind; const A = alive(S, u.side).filter(q => q !== u), v = A.length ? A[Math.floor(S.rng() * A.length)] : u
    say(S, 'status', { u: u.k, side: u.side, text: 'BRAINWASHED', good: false }); say(S, 'move', { u: u.k, side: u.side, a: 'attack', n: 'Brainwashed', fx: kit(u).fx, tg: [v.k], ally: 1 })
    hit(S, u, v, { n: 'Brainwashed', mult: 1.1, gd: 1 }); return end(S, u, 1) }
  say(S, 'turn', { u: u.k, side: u.side })
  if (u.side === 1) { if (S.fair) auto(S); else S.wait = 1 }
}
// the screen calls this after the player had their chance to block
export function foeGo(S, dq = 1) { if (!S.wait) return; S.wait = 0; S.dq = dq; ai(S, S.cur) }
function drawback(S, u) { const D = kit(u).drawback
  say(S, 'drawback', { u: u.k, side: u.side, n: D.n })
  if (D.t === 'self') hurt(S, u, Math.round(u.max * (D.v || .12)), { self: 1 })
  if (D.t === 'lock') u.st.erased = { t: 1 }
  if (D.t === 'stun') u.st.stun = 1
  if (D.t === 'weak') u.st.weak = { v: D.v || .25, t: 2 }
  u.strain = 60 }
function tick(u) { for (const k of ['slow', 'weak', 'up', 'erased', 'crash', 'taunt', 'mark']) if (u.st[k] && --u.st[k].t <= 0) delete u.st[k] }
function end(S, u, skipped) {
  tick(u); u.av = u.again ? 0 : AV / spd(u); delete u.again; S.last = skipped ? null : u
  if (u.side === 1 && !u.ko) plan(S, u)
  const w = [0, 1].find(i => alive(S, i).length === 0)
  if (w != null) { S.over = w === 1 ? 'win' : 'lose'; say(S, 'over', { r: S.over }); return }
  next(S)
}

// ---------- intents ----------
export const INTENT = { attack: ['⚔', 'Attack'], skill: ['✦', 'Quirk Skill'], special: ['⚡', 'Charging a Special'], ult: ['☠', 'ULTIMATE incoming'], rest: ['🛡', 'Guarding'] }
function plan(S, u) { let a = 'attack'
  const ev = u.rules?.every; if (ev && u.turns % ev === ev - 1) u.gauge = 100
  if (u.gauge >= 100) a = 'ult'; else if (u.energy >= COST.special && S.rng() < .65) a = 'special'; else if (u.energy >= COST.skill && S.rng() < .6) a = 'skill'; else if (u.hp / u.max < .3 && S.rng() < .25) a = 'rest'
  u.intent = a }

// ---------- what can I press ----------
export const partner = (S, u) => { const p = kit(u).team; if (!p) return null; const q = S.t[u.side].u.find(x => x.k === p.with && !x.ko); return q && q.energy >= 3 && u.energy >= 3 ? q : null }
export function can(S, u, a) {
  if (a === 'rest' || a === 'attack') return true
  if (a === 'plus') return u.strain >= 100 && !u.pu && !u.st.crash
  if (u.st.erased && a !== 'attack') return false
  if (a === 'ult') return u.gauge >= 100
  if (a === 'team') return !!partner(S, u)
  return u.pu ? true : u.energy >= COST[a]
}
export const move = (u, a) => a === 'team' ? kit(u).team.move : kit(u).moves[a]
export const needsTarget = m => m && !['all', 'self', 'allies'].includes(m.tgt)
export function preview(S, u, v, a) { const M = move(u, a); if (!M || !M.mult) return null; return Math.round(calc(S, u, v, M, 1)) }

// ---------- doing it ----------
export function act(S, a, tgt = 0) {
  const u = S.cur; if (!u || S.over) return
  if (a === 'plus') { u.pu = 3; u.st.up = null; delete u.st.up; S.puUsed++; say(S, 'plus', { u: u.k, side: u.side }); return }   // free action, same turn continues
  if (u.side === 0) { if (a === 'rest' || S.q < 1 || a === S.lastA) S.combo = 0; else if (S.lastA) S.combo = Math.min(5, S.combo + 1); S.lastA = a === 'rest' ? null : a; S.maxCombo = Math.max(S.maxCombo, S.combo); if (S.combo) say(S, 'combo', { n: S.combo }) }
  if (a === 'rest') { u.st.guard = 1; u.strain = Math.max(0, u.strain - 40); u.energy = Math.min(E_MAX, u.energy + 2); u.guard = Math.min(u.gmax, u.guard + u.gmax * .35); say(S, 'rest', { u: u.k, side: u.side }); return end(S, u) }
  const M = move(u, a), O = S.t[1 - u.side]
  if (a === 'ult') u.gauge = 0
  else if (a === 'team') { const p = partner(S, u); p.energy -= 3; u.energy -= 3; S.teams++ }
  else if (!u.pu) u.energy = Math.min(E_MAX, u.energy - (COST[a] || 0) + (a === 'attack' ? 2 : 0))
  else if (a === 'attack') u.energy = Math.min(E_MAX, u.energy + 2)
  if (!u.pu) u.strain = Math.min(100, u.strain + (STRAIN[a] || 0) * (kit(u).strainX || 1))
  let T = M.tgt === 'all' ? alive(S, 1 - u.side) : M.tgt === 'self' ? [u] : M.tgt === 'allies' ? alive(S, u.side) : [O.u[tgt] && !O.u[tgt].ko ? O.u[tgt] : alive(S, 1 - u.side)[0]]
  if (needsTarget(M)) { const tn = alive(S, 1 - u.side).find(q => q.st.taunt); if (tn) T = [tn] }
  say(S, 'move', { u: u.k, side: u.side, a, n: M.n, fx: M.fx || kit(u).fx, tg: T.map(q => q.k), team: a === 'team' ? kit(u).team.with : null })
  if (M.mult) for (const v of T) hit(S, u, v, M)
  for (const f of M.eff || []) for (const v of (f.on === 'self' ? [u] : f.on === 'allies' ? alive(S, u.side) : T)) effect(S, u, v, f)
  if (u.strain >= 100 && !u.pu && u.side === 0) say(S, 'maxed', { u: u.k })
  if (u.side === 1 && S.dq <= .45 && M.mult && !u.ko) { const c = T.find(v => !v.ko && v.side === 0); if (c) { S.counters++; S.dq = 1; say(S, 'counter', { u: c.k, side: 0, tg: [u.k] }); hit(S, c, u, { n: 'Counter', mult: .9, gd: 2 }) } }
  S.q = 1; S.dq = 1
  end(S, u)
}
function calc(S, u, v, M, mute) {
  const L = lines(S, u, v), D = lines(S, v, u)
  let d = u.atk * M.mult * (1 + L.up) * (1 - D.down) * edge(u.type, v.type) * (100 / (100 + v.def))
  if (v.st.broken) d *= 1.5
  if (v.rules?.armor && !v.st.broken) d *= 1 - v.rules.armor
  d *= u.side === 0 ? S.q * (1 + .08 * S.combo) : S.dq
  return d
}
function hit(S, u, v, M) {
  const n = M.hits || 1
  for (let h = 0; h < n && !v.ko; h++) {
    let d = Math.round(calc(S, u, v, M) / n * (.95 + S.rng() * .1))
    if (v.st.shield) { const s = Math.min(v.st.shield, d); v.st.shield -= s; d -= s; if (v.st.shield <= 0) delete v.st.shield }
    const weak = edge(u.type, v.type) > 1
    if (!v.st.broken) { v.guard -= (M.gd || 1) * 10 / n * (weak ? 1.7 : 1); if (v.guard <= 0) brk(S, u, v) }
    u.hits++; u.gauge = Math.min(100, u.gauge + 9 / n * (M.mult > 2 ? 1.4 : 1))
    hurt(S, v, d, { weak, big: d > v.max * .16, from: u.k, g: Math.max(0, v.guard) / v.gmax, h, n })
    if (u.side === 0) { S.dmg += d; u.dealt = (u.dealt || 0) + d }
  }
}
function brk(S, u, v) { S.breaks++
  if (v.layers > 1) { v.layers--; v.guard = v.gmax; say(S, 'break', { u: v.k, side: v.side, left: v.layers }); return }
  v.guard = 0; v.st.broken = 1; v.av += AV / spd(v) * .4
  const lost = v.intent === 'special' || v.intent === 'ult' || (v.rules?.every && v.gauge >= 100); if (v.side === 1) v.intent = 'attack'; if (lost && v.rules) v.gauge = 0
  say(S, 'break', { u: v.k, side: v.side, left: 0, stop: lost }) }
function hurt(S, v, d, o = {}) {
  if (v.ko || d <= 0) return
  v.hp = Math.max(0, v.hp - d); v.gauge = Math.min(100, v.gauge + 5)
  const P = v.rules?.phases; if (P && v.hp > 0) while (v.ph < P.length && v.hp / v.max <= P[v.ph]) { v.ph++; v.layers = v.rules.relayer || 3; v.guard = v.gmax; v.st.up = { v: (v.st.up?.v || 0) + (v.rules.rage || .2), t: 99 }; say(S, 'status', { u: v.k, side: v.side, text: 'EVOLVED · GUARD RESTORED', good: false }) }
  say(S, 'hit', { u: v.k, side: v.side, d, hp: v.hp, ...o })
  if (v.hp <= 0) { v.ko = true; say(S, 'ko', { u: v.k, side: v.side }) }
}
function effect(S, u, v, f) { if (v.ko) return
  const t = f.t
  if (t === 'burn') v.st.burn = { t: f.d || 2, d: Math.round(u.atk * (f.v || .25)) }
  if (t === 'slow') v.st.slow = { t: f.d || 2 }
  const imm = v.rules?.ccRes && v.ccT === v.turns
  if (imm && (t === 'stun' || t === 'mind')) { say(S, 'status', { u: v.k, side: v.side, text: 'ADAPTED · IMMUNE', good: false }); return }
  if (t === 'stun' && (f.ch == null || S.rng() < f.ch)) v.st.stun = 1
  if (t === 'erase') v.st.erased = { t: f.d || 2 }
  if (t === 'push') v.av += AV / spd(v) * (f.v || .3)
  if (t === 'shield') v.st.shield = (v.st.shield || 0) + Math.round(v.max * f.v)
  if (t === 'heal') v.hp = Math.min(v.max, v.hp + Math.round(v.max * f.v))
  if (t === 'up') v.st.up = { v: f.v, t: f.d || 2 }
  if (t === 'weak') v.st.weak = { v: f.v, t: f.d || 2 }
  if (t === 'taunt') v.st.taunt = { t: f.d || 2 }
  if (t === 'cool') v.strain = Math.max(0, v.strain - f.v)
  if (t === 'mind' && (f.ch == null || S.rng() < f.ch)) v.st.mind = 1
  if (t === 'again') v.again = 1
  if (t === 'energy') v.energy = Math.min(E_MAX, v.energy + f.v)
  const L = { burn: 'BURN', slow: 'SLOWED', stun: 'STUNNED', erase: 'QUIRK ERASED', push: 'PUSHED BACK', shield: 'SHIELD', heal: 'HEAL', up: `DMG +${Math.round((f.v || 0) * 100)}%`, weak: `DEF DOWN`, taunt: 'TAUNT', mind: 'BRAINWASHED', again: 'EXTRA TURN', cool: 'STRAIN DOWN', energy: '+ENERGY' }[t]
  if (L && (t !== 'stun' || v.st.stun) && (t !== 'mind' || v.st.mind)) say(S, 'status', { u: v.k, side: v.side, text: L, good: ['shield', 'heal', 'up', 'taunt', 'cool', 'energy', 'again'].includes(t) })
}

// ---------- brains ----------
function pickTarget(S, u, op) { const F = alive(S, op); return F.reduce((b, v) => score(u, v) > score(u, b) ? v : b, F[0]) }
const score = (u, v) => edge(u.type, v.type) * (v.st.broken ? 1.6 : 1) * (1.5 - v.hp / v.max)
function ai(S, u) { let a = u.intent; if (a !== 'rest' && !can(S, u, a)) a = 'attack'; const t = pickTarget(S, u, 0); act(S, a, S.t[0].u.indexOf(t)) }
export function auto(S) { const u = S.cur, op = 1 - u.side
  if (can(S, u, 'plus')) act(S, 'plus')
  const a = can(S, u, 'ult') ? 'ult' : can(S, u, 'team') ? 'team' : u.strain >= 80 && !u.pu ? 'rest' : can(S, u, 'special') ? 'special' : can(S, u, 'skill') ? 'skill' : 'attack'
  const t = pickTarget(S, u, op); act(S, a, S.t[op].u.indexOf(t)) }

// ---------- hero rating ----------
export function rating(S) { const ko = S.t[0].u.filter(u => u.ko).length, sp = S.tick
  let p = 60 + (S.over === 'win' ? 20 : -40) - ko * 12 + Math.max(0, 30 - sp) + S.breaks * 3 + S.puUsed * 5 + S.teams * 6 + S.counters * 4 + S.maxCombo * 2
  const g = p >= 100 ? 'S' : p >= 82 ? 'A' : p >= 62 ? 'B' : 'C'
  return { g, pts: Math.max(0, Math.round(p * 4)), parts: [['Victory', S.over === 'win'], ['Speed', `${sp} actions`], ['Guard breaks', S.breaks], ['Plus Ultra', S.puUsed], ['Counters', S.counters], ['Best combo', S.maxCombo ? 'x' + (S.maxCombo + 1) : '-'], ['Heroes down', ko]] } }
