// The rules of a fight, with no drawing in it. Each action returns a list of events the screen plays back one at a time.
import { CARDS } from './roster.js?v=6b1c9373'
import { KITS, BASE } from './kits.js?v=6b1c9373'
const BEATS = { red: 'yellow', yellow: 'purple', purple: 'green', green: 'blue', blue: 'red' }
export const edge = (a, b) => BEATS[a] === b ? 1.2 : BEATS[b] === a ? .85 : 1
const CREW = { Pirates: 'pow', Marines: 'def', Revolutionaries: 'tec' } // 2 / 4 / 6 from one side
const COST = { strike: 1, ult: 5, assist: 2 }
export const costOf = (u, a) => a === 'special' ? KITS[u.k].haki ? 3 : 2 : COST[a] || 0
const unit = (k, boost, hp = 1) => { const c = CARDS.find(x => x.k === k), q = KITS[k], [h, p] = BASE[c.rarity]; return { k, name: c.name, side: c.side, color: c.color, rarity: c.rarity, max: Math.round(h * q.s.hp * boost * hp), hp: Math.round(h * q.s.hp * boost * hp), pow: p * q.s.pow * boost, spd: q.s.spd, tec: q.s.tec, def: q.s.def, gauge: 0, haki: 1, rest: 0, shield: 0, buffs: [], m: { pow: 0, spd: 0, tec: 0, def: 0 } } }
function team(ks, boost, hp) { const t = { u: ks.slice(0, 3).filter(Boolean).map(k => unit(k, boost, hp)), b: ks.slice(3, 6).filter(Boolean).map(k => ({ ...unit(k, boost), used: false })), a: 0, st: 4, turns: 0, free: false }, all = [...t.u, ...t.b], bonus = []
  const give = (m, why) => { for (const u of t.u) if ((!m.side || u.side === m.side) && (!m.tag || (KITS[u.k].tags || []).includes(m.tag))) for (const s of ['pow', 'spd', 'tec', 'def']) if (m[s]) u.m[s] += m[s]; bonus.push(why) }
  give(KITS[ks[0]].capM, `Captain ${t.u[0].name}: ${KITS[ks[0]].captain}`); for (const u of t.b) if (KITS[u.k].benchM) give(KITS[u.k].benchM, `${u.name} on the bench: ${KITS[u.k].bench}`)
  for (const s in CREW) { const n = all.filter(u => u.side === s).length, v = n >= 6 ? .1 : n >= 4 ? .06 : n >= 2 ? .03 : 0; if (v) give({ [CREW[s]]: v, side: s }, `${n} ${s}: ${Math.round(v * 100)}% more ${{ pow: 'Power', def: 'Defence', tec: 'Technique' }[CREW[s]]}`) }
  for (const u of t.u) for (const s in u.m) u.m[s] = Math.min(.25, u.m[s]); t.bonus = bonus; return t }
export function start(mine, foes, { rng = Math.random, boost = 1, hp = 1, smart = 1, quiet = false, rule = '', gear = {}, ball = 0 } = {}) { const S = { t: [team(mine, 1), team(foes, boost, hp)], n: 1, over: null, need: null, rng, smart, quiet, rule, ev: [] }; S.t[0].ball = ball; for (const s in gear) S.t[0].u.forEach(u => u.m[s] += gear[s]); if (rule === 'garp1') S.t[1].u[0].m.pow += .2
  for (const i of [0, 1]) { const T = S.t[i], O = S.t[1 - i]; if (T.b.some(u => u.k === 'nami1')) T.st++; if (T.b.some(u => u.k === 'usopp1')) O.u.forEach(u => u.m.def -= .05) }
  S.turn = stat(S, 0, act(S, 0), 'spd') >= stat(S, 1, act(S, 1), 'spd') ? 0 : 1; S.t[1 - S.turn].st += 2; return S }
export const act = (S, i) => S.t[i].u[S.t[i].a]
export function stat(S, i, u, s) { let v = 1 + u.m[s] + u.buffs.reduce((q, b) => q + (b[s] || 0), 0); if (u.k === 'luffy1' && s === 'pow') v += (u.rage || 0) * .05; if (u.k === 'koby1') v += (u.grow || 0) * .04; if (s === 'spd' && act(S, 1 - i).k === 'dragon1' && act(S, 1 - i).hp > 0) v -= .1; return u[s] * Math.max(.4, v) }
const say = (S, type, o = {}) => { if (!S.quiet) S.ev.push({ type, ...o, t: JSON.parse(JSON.stringify(S.t)), turn: S.turn, n: S.n }) }
export const flush = S => S.ev.splice(0)
const alive = t => t.u.filter(u => u.hp > 0).length
function fallen(S, i) { const u = act(S, i); if (u.hp > 0 || S.over !== null) return; say(S, 'ko', { i, name: u.name }); if (!alive(S.t[i])) { S.over = 1 - i; say(S, 'over', { win: 1 - i }) } else S.need = i }
function hurt(S, i, u, d, o = {}) { if (o.breaks && u.shield) { u.shield = 0; say(S, 'note', { i, text: 'Shield smashed' }) } const s = Math.min(u.shield, d); u.shield -= s; u.hp = Math.max(0, u.hp - (d - s)); return d }
function strikeAt(S, i, u, mult, mv, kind) { const j = 1 - i, v = act(S, j), T = S.t[j], R = S.rng, aff = { i: j }
  if (v.dodge && kind !== 'ball') { v.dodge = 0; u.arm = 0; u.blind = 0; say(S, 'hit', { ...aff, miss: 1, kind, mv, fx: mv.fx, hits: mv.hits }); return false }
  const gap = (stat(S, j, v, 'spd') - stat(S, i, u, 'spd')) / stat(S, i, u, 'spd'); if (kind === 'strike' && R() < Math.max(0, Math.min(.12, gap * .35))) { u.arm = 0; say(S, 'hit', { ...aff, miss: 1, kind, mv, fx: mv.fx }); return false }
  let def = stat(S, j, v, 'def'); if (u.arm) def *= .5; if (u.k === 'garp1' && kind === 'special' && !u.first) { def *= .5; u.first = 1 }
  let d = stat(S, i, u, 'pow') * mult / (1 + .5 * def / 100) * edge(u.color, v.color) * (.95 + R() * .1), crit = R() < .06 + Math.max(0, stat(S, i, u, 'tec') - 90) * .004 + (u.k === 'zoro1' && v.hp > v.max / 2 ? .2 : 0) + (S.t[i].b.some(q => q.k === 'zoro1') ? .05 : 0); if (crit) d *= 1.5
  if (u.k === 'garp1' && v.side === 'Pirates') d *= 1.15; if (u.fresh && u.k === 'sanji1') d *= 1.3; u.fresh = 0; if (u.blind) { d *= .6; u.blind = 0 }
  if (kind === 'strike') { if (v.k === 'luffy1') d *= .8; if (v.k === 'smoker1' && !u.arm) d *= .7 } if (v.side === 'Revolutionaries' && [...T.u, ...T.b].some(q => q.k === 'dragon1' && q.hp > 0)) d *= .9; if (S.rule === 'zoro1' && j === 1 && v.hp < v.max / 2) d *= .75; if (KITS[u.k].fruit && T.b.some(q => q.k === 'smoker1')) d *= .95
  u.arm = 0; d = Math.round(d); hurt(S, j, v, d, mv); if (v.k === 'luffy1') v.rage = Math.min(5, (v.rage || 0) + 1); v.gauge = Math.min(100, v.gauge + 8)
  say(S, 'hit', { ...aff, d, crit, kind, mv, fx: mv.fx, hits: mv.hits, edge: edge(u.color, v.color) }); return true }
const NAMES = { pow: 'Power', def: 'Defence', spd: 'Speed' }
function extras(S, i, u, mv, landed) { const j = 1 - i, v = act(S, j), R = S.rng; if (mv.dodge) { u.dodge = 1; say(S, 'note', { i, good: 1, text: 'Ready to dodge' }) } if (mv.storm) u.storm = 1; if (!landed || v.hp <= 0) return
  if (mv.debuff) { v.buffs.push({ ...mv.debuff, t: 2, bad: 1 }); const s = Object.keys(mv.debuff)[0]; say(S, 'note', { i: j, text: `${NAMES[s]} down` }) } if (mv.drain) { const n = Math.min(mv.drain, S.t[j].st); S.t[j].st -= n; say(S, 'note', { i: j, text: `Lost ${n} Stamina` }) } if (mv.trap) { v.trap = mv.trap; say(S, 'note', { i: j, text: 'Cannot switch' }) } if (mv.burn) { v.burn = { t: mv.burn, d: Math.round(u.pow * .28) }; say(S, 'note', { i: j, text: 'Burning' }) } if (mv.stun && R() < mv.stun) { v.stun = 1; say(S, 'note', { i: j, text: 'Stunned' }) }
  if (mv.blow) { const T = S.t[j], o = T.u.map((q, k) => k).filter(k => k !== T.a && T.u[k].hp > 0); if (o.length) { v.rest = 2; T.a = o[R() * o.length | 0]; act(S, j).fresh = 1; say(S, 'enter', { i: j, text: `${v.name} is blown away` }) } } }
// why an action is not allowed, or '' when it is
export function block(S, i, a) { const T = S.t[i], u = act(S, i); if (S.over !== null) return 'The fight is over'; if (S.need !== null) return S.need === i && a.a === 'enter' && a.i !== T.a && T.u[a.i]?.hp > 0 ? '' : 'Pick who comes in'; if (S.turn !== i) return 'Not your turn'
  if (a.a === 'end') return ''; if (a.a === 'assist') { const b = T.b[a.i]; return !b ? 'No one there' : b.used ? `${b.name} already helped this fight` : T.st < 2 ? 'Needs 2 Stamina' : '' }
  if (a.a === 'ball') return !T.ball ? 'No Rumble Ball left' : u.hp >= u.max ? `${u.name} is at full health` : ''
  if (u.stun) return `${u.name} is stunned`; if (a.a === 'switch') { const v = T.u[a.i]; return !v || a.i === T.a ? 'Already fighting' : v.hp <= 0 ? `${v.name} is knocked out` : u.trap ? `${u.name} is trapped in smoke` : v.rest ? `${v.name} needs ${v.rest} more ${v.rest > 1 ? 'turns' : 'turn'} of rest` : '' }
  if (a.a === 'haki') { const H = KITS[u.k].haki || [], c = a.h === 'conq' ? 3 : 1; return !H.includes(a.h) ? `${u.name} does not have this Haki` : a.h === 'conq' && u.conq ? 'Already used this fight' : u.haki < c ? `Needs ${c} Haki` : (a.h === 'obs' && u.dodge) || (a.h === 'arm' && u.arm) ? 'Already active' : '' }
  if (a.a === 'ult' && u.gauge < 100) return `Ultimate is ${Math.floor(u.gauge)}% charged`; const c = costOf(u, a.a); return T.st < c ? `Needs ${c} Stamina` : '' }
export function go(S, i, a) { if (block(S, i, a)) return false; const T = S.t[i], u = act(S, i), K = KITS[u.k]
  if (a.a === 'enter') { T.a = a.i; act(S, i).fresh = 1; S.need = null; say(S, 'enter', { i }); return true }
  if (a.a === 'end') { endTurn(S); return true }
  if (a.a === 'ball') { T.ball--; const h = Math.round(Math.min(u.max * .35, u.max - u.hp)); u.hp += h; say(S, 'heal', { i, d: h }); return true }
  if (a.a === 'switch') { const skip = T.free && T.b.some(q => q.k === 'dragon1'); u.rest = skip ? 0 : S.rule === 'smoker1' && i === 0 ? 3 : 2; T.free = false; T.a = a.i; act(S, i).fresh = 1; say(S, 'enter', { i }); return true }
  if (a.a === 'haki') { if (a.h === 'obs') { u.haki--; u.dodge = 1 } if (a.h === 'arm') { u.haki--; u.arm = 1 } if (a.h === 'conq') { u.haki = 0; u.conq = 1; for (const v of S.t[1 - i].u) if (v.hp > 0) v.buffs.push({ pow: -.15, def: -.15, t: 2, bad: 1 }); const v = act(S, 1 - i); if (v.rarity === 'Common') v.stun = 1 } say(S, 'haki', { i, h: a.h }); return true }
  if (a.a === 'assist') { const b = T.b[a.i]; b.used = true; T.st -= 2; const v = act(S, 1 - i); say(S, 'assist', { i, k: b.k, name: b.name, color: b.color })
    if (b.color === 'red') { strikeAt(S, i, b, 1.9, { n: 'Assist', fx: K.strike.fx === 'shot' ? 'punch' : 'smash' }, 'ball'); fallen(S, 1 - i) } if (b.color === 'yellow') { T.st = Math.min(10, T.st + 4); say(S, 'note', { i, good: 1, text: '+4 Stamina' }) } if (b.color === 'purple') { v.buffs.push({ pow: -.2, def: -.2, t: 2, bad: 1 }); say(S, 'note', { i: 1 - i, text: 'Power and Defence down' }) } if (b.color === 'green') { u.buffs = u.buffs.filter(q => !q.bad); u.burn = u.stun = u.trap = u.blind = 0; u.buffs.push({ spd: .25, t: 2 }); say(S, 'note', { i, good: 1, text: 'Cleared, Speed up' }) } if (b.color === 'blue') { u.shield += Math.round(u.max * .18); say(S, 'note', { i, good: 1, text: 'Shielded' }) } return true }
  const mv = K[a.a]; T.st -= costOf(u, a.a); let mult = a.a === 'strike' ? 1 : a.a === 'special' ? K.haki ? 3.2 : 2.2 : mv.power || 4.5, bluff = false; if (a.a === 'ult') { u.gauge = 0; if (u.storm) { mult *= 1.25; u.storm = 0 } if (mv.bluff && S.rng() < mv.bluff) { mult *= .5; bluff = true } }
  say(S, 'move', { i, a: a.a, name: mv.n, bluff }); const ok = strikeAt(S, i, u, mult, mv, a.a); if (a.a !== 'ult') u.gauge = Math.min(100, u.gauge + (a.a === 'special' ? costOf(u, 'special') * 13 : 12)); if (bluff) say(S, 'note', { i, text: 'It was a bluff!' }); if (ok && a.a !== 'strike' && K.haki) u.haki = Math.min(3, u.haki + 1)
  const v = act(S, 1 - i); if (a.a === 'strike' && ok && v.hp > 0) { if (u.k === 'usopp1' && S.rng() < .25) { v.blind = 1; say(S, 'note', { i: 1 - i, text: 'Blinded' }) } if (u.k === 'smoker1' && KITS[v.k].fruit && !v.buffs.some(b => b.sea)) { v.buffs.push({ pow: -.1, t: 2, bad: 1, sea: 1 }); say(S, 'note', { i: 1 - i, text: 'Power down' }) } }
  extras(S, i, u, mv, ok); fallen(S, 1 - i); return true }
export function begin(S) { const i = S.turn, T = S.t[i], u = act(S, i); T.turns++; if (T.turns > 1) T.st = Math.min(10, T.st + 3); T.free = true; for (const q of T.u) if (q.rest) q.rest--; u.dodge = 0; if (T.turns > 1) u.haki = Math.min(3, u.haki + 1); if (u.k === 'koby1') u.grow = Math.min(5, (u.grow || 0) + 1); say(S, 'turn', { i })
  if (T.b.some(q => q.k === 'sanji1') && u.hp < u.max) { const h = Math.round(Math.min(u.max * .03, u.max - u.hp)); u.hp += h; say(S, 'heal', { i, d: h, text: 'Sanji cooked' }) }
  if (T.turns % 3 === 0) { const g = T.b.find(q => q.k === 'garp1'); if (g) { say(S, 'assist', { i, k: g.k, name: g.name, color: 'red', free: 1 }); strikeAt(S, i, g, .7, { n: 'Cannonball', fx: 'cannon' }, 'ball'); fallen(S, 1 - i) } }
  if (S.rule && i === 1) { if (S.rule === 'luffy1' && u.hp < u.max) { const h = Math.round(Math.min(u.max * .02, u.max - u.hp)); u.hp += h; say(S, 'heal', { i, d: h }) } if (S.rule === 'sanji1') T.st = Math.min(10, T.st + 1); if (S.rule === 'nami1') u.gauge = Math.min(100, u.gauge + 15); if (S.rule === 'dragon1' && T.turns % 3 === 0) { strikeAt(S, 1, u, .9, { n: 'Lightning', fx: 'bolt' }, 'ball'); fallen(S, 0) } if (S.need !== null || S.over !== null) return }
  if (u.burn && S.over === null) { hurt(S, i, u, u.burn.d); say(S, 'burn', { i, d: u.burn.d }); if (--u.burn.t <= 0) u.burn = 0; fallen(S, i) } }
function endTurn(S) { const T = S.t[S.turn], u = act(S, S.turn); u.stun = 0; if (u.trap) u.trap--; for (const q of T.u) { q.buffs.forEach(b => b.t--); q.buffs = q.buffs.filter(b => b.t > 0) } S.turn = 1 - S.turn; S.n++; begin(S) }
// the computer picks one action at a time
export function think(S, i) { const T = S.t[i], u = act(S, i), v = act(S, 1 - i), R = S.rng, ok = a => !block(S, i, a), K = KITS[u.k]
  if (S.need === i) { const o = T.u.map((q, k) => k).filter(k => k !== T.a && T.u[k].hp > 0); return { a: 'enter', i: o.sort((a, b) => edge(T.u[b].color, v.color) / edge(v.color, T.u[b].color) - edge(T.u[a].color, v.color) / edge(v.color, T.u[a].color))[0] } }
  if (R() > S.smart) { const o = ['strike', 'special', 'strike'].map(a => ({ a })).filter(ok); return o.length && R() < .85 ? o[R() * o.length | 0] : { a: 'end' } }
  if (ok({ a: 'haki', h: 'conq' }) && v.hp > v.max * .3) return { a: 'haki', h: 'conq' }
  if (ok({ a: 'ult' })) return ok({ a: 'haki', h: 'arm' }) ? { a: 'haki', h: 'arm' } : { a: 'ult' }
  const val = q => edge(q.color, v.color) / edge(v.color, q.color) * (.6 + .4 * q.hp / q.max); if (T.st >= 2 && u.gauge < 100) for (const k of [0, 1, 2]) if (ok({ a: 'switch', i: k }) && val(T.u[k]) > val(u) * 1.3) return { a: 'switch', i: k }
  for (const k of [0, 1, 2]) if (ok({ a: 'assist', i: k })) { const c = T.b[k].color; if (c === 'yellow' && T.st <= 6 || c === 'red' && T.st >= 3 || c === 'purple' && T.st >= 4 || c === 'blue' && u.hp < u.max * .7 || c === 'green' && (u.burn || u.trap || u.buffs.some(b => b.bad))) return { a: 'assist', i: k } }
  if (u.gauge >= 100 && T.st < 5 && T.st + 3 >= 5) return { a: 'end' }
  if (ok({ a: 'special' })) return ok({ a: 'haki', h: 'arm' }) ? { a: 'haki', h: 'arm' } : { a: 'special' }
  if (K.haki && T.st < 3 && v.hp > stat(S, i, u, 'pow') * .6) return ok({ a: 'haki', h: 'obs' }) && u.haki > 1 ? { a: 'haki', h: 'obs' } : { a: 'end' }
  return ok({ a: 'strike' }) ? { a: 'strike' } : { a: 'end' } }
