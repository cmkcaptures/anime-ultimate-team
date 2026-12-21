// Endless Climb run simulator: plays phases 1-50 back to back with HP/KO/buffs/stacks carried (climbApply/climbSnap),
// turn limits, immunity and the finale hit cap. Picks the 3 healthiest survivors each phase (ties: most stacks).
//   SQUAD=a,b,c,d,e,f node tools/s7-climb-sim.cjs [runs]
const fs = require('fs'), path = require('path'), os = require('os')
;(async () => {
  const root = process.cwd(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aut-cl-'))
  fs.cpSync(path.join(root, 'js'), path.join(dir, 'js'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}')
  fs.appendFileSync(path.join(dir, 'js/battle.js'), '\nexport const QA = { newSide, planPveTurn, nextAlive, refill, applyLeader, applyAuras, applyLinks, applyMultiverse, act, alive }')
  global.window = { AUT_NEXT: true, __SIM: true }; global.innerWidth = 1365; global.addEventListener = () => {}
  global.document = { fonts: { load: async () => [] } }; global.localStorage = { getItem: () => null, setItem: () => {} }
  const M = await import('file://' + path.join(dir, 'js/battle.js')), R = await import('file://' + path.join(dir, 'js/pve-turns.js')), CL = await import('file://' + path.join(dir, 'js/climb.js'))
  if (process.env.TUNE) Object.assign(CL.CLIMB_TUNE, JSON.parse(process.env.TUNE))
  const q = M.QA, NEXT = JSON.parse(fs.readFileSync('cards-list.json')).filter(c => c.next)
  const byId = id => NEXT.find(x => x.id === id), has = id => !!byId(id)
  function phase(cards, ph, C, seed) {
    const B = { you: q.newSide(cards), ai: q.newSide(ph.enemy.map(byId)), turn: 1 }
    R.installTurnSide(B.you, true); R.installTurnSide(B.ai)
    for (const f of B.ai.team) { f.pe = { ...(f.pe || {}), ...ph.rules, dmg: ((f.pe || {}).dmg || 0) + (ph.rules.dmg || 0) }; f.deadZoneEnemy = true; for (const k of ['regen', 'teamHeal', 's7heal', 'koHeal', 'drain', 'bigHitHeal', 'ultHeal']) delete f.pe[k] }
    q.applyLeader(B.you); q.applyLeader(B.ai); q.applyAuras(B.you, 3); q.applyAuras(B.ai, 5); q.applyLinks(B.you); q.applyLinks(B.ai); q.applyMultiverse(B.you); q.applyMultiverse(B.ai)
    B.you.kiBonus = B.ai.kiBonus = 0; B.you.pveTurns = 1; B.ai.pveTurns = 1
    R.baselineTurnEnemies(B.ai, { pveFloor: Math.min(10, 1 + Math.floor(ph.n / 5)), rules: ph.rules }); M.s7StageScale(B.ai, { hp: ph.hp, atk: ph.atk })
    if (ph.cap) for (const f of B.ai.team) if (f.card.id === ph.boss) f.s7hitCap = ph.cap
    if (!process.env.NOCLIMB) M.climbApply(B, { ...C, immune: ph.immune })
    B.ai.ki += 1; q.refill(B.you); q.refill(B.ai); B.you.rngS = seed; B.ai.rngS = seed * 7 + 13
    for (let t = 1; t <= ph.limit; t++) for (const who of ['you', 'ai']) {
      const me = B[who], foe = B[who === 'you' ? 'ai' : 'you']
      R.beginTurnSide(me); me.ki = me.ki + (me.pveTurns <= 1 ? 0 : 3); q.refill(me); const k0 = me.ki, hd = (me.hand || []).join(','), evs = q.planPveTurn(B, who)
      if (process.env.DBG2 && who === 'you') console.log('  t', t, 'ki', k0, '->', me.ki, 'active', q.act(me).card.id, q.act(me).hp + '/' + q.act(me).max, 'foe', q.act(foe).card.id, q.act(foe).hp, 'dodge', JSON.stringify(q.act(foe).pe?.dodge), 'imm', q.act(foe).climbImm, 'hand', hd, 'ev', evs.map(e => e.art || e.kind || Object.keys(e).join('.')).join(' '), 'acted', me.pveActed)
      if (q.act(foe).ko && !q.nextAlive(foe)) return { won: who === 'you', B }
      if (q.act(me).ko && !q.nextAlive(me)) return { won: false, B }
    }
    if (process.env.DBG) console.log('ph', ph.n, 'enemy hp left', B.ai.team.map(f => f.hp + '/' + f.max).join(' '), 'dealt', B.you.team.map(f => f.dealt).join('/'))
    { const f = q.act(B.you); if (f && !f.ko) { f.ko = true; f.hp = 0 } }
    return { won: false, B, time: 1 }
  }
  function run(squad, seed) {
    let st = {}, ki = null, gauge = null, fails = 0
    for (let n = +(process.env.START || 1); n <= CL.CLIMB_N; n++) {
      const alive = squad.filter(id => !st[byId(id).key]?.ko); if (!alive.length) return [n, 'wiped']
      alive.sort((a, b) => ((st[byId(b).key]?.hp ?? 1) - (st[byId(a).key]?.hp ?? 1)) || ((st[byId(b).key]?.climbS || 0) - (st[byId(a).key]?.climbS || 0)))
      const ph = CL.climbPhase(n, has), r = phase(alive.slice(0, 3).map(byId), ph, { st, ki, gauge }, seed * 131 + n)
      st = M.climbSnap(r.B, st); ki = r.B.you.ki; gauge = r.B.you.gauge
      if (process.env.DBG3) console.log('  ph', n, r.won ? 'W' : r.time ? 'TIME' : 'KO', Object.values(st).map(v => v.ko ? 'X' : Math.round(v.hp * 100)).join(' '))
      if (!r.won) { ki = gauge = null; fails++; if (squad.every(id => st[byId(id).key]?.ko)) return [n, 'all down', st, fails]; n--; continue }
      if (CL.CLIMB_REST.includes(n)) { const dead = Object.values(st).find(v => v.ko); if (dead) { dead.ko = 0; dead.hp = .5 } else for (const v of Object.values(st)) if (!v.ko) v.hp = Math.min(1, v.hp + .5) }
    }
    return [51, 'CLEAR', st, fails]
  }
  if (process.env.THRESH) { const sq = (process.env.SQUAD || 'nx_gohan_beast,nx_tag_ssg_gv,nx_goku_ssj4_daima').split(',').slice(0, 3).map(byId), R0 = +(process.argv[2] || 6)
    for (const n of process.env.THRESH.split(',').map(Number)) { const base = CL.climbPhase(n, has)
      const win = m => { let w = 0; for (let i = 1; i <= R0; i++) if (phase(sq, { ...base, hp: base.hp * m }, {}, i * 977).won) w++; return w / R0 }
      let lo = 0, hi = 1; while (win(hi) >= .5 && hi < 64) { lo = hi; hi *= 2 } for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; if (win(m) >= .5) lo = m; else hi = m }
      console.log('phase', n, 'limit', base.limit, 'phase hp', base.hp, 'beatable up to x' + lo.toFixed(2), '=> hp', (base.hp * lo).toFixed(2)) }
    fs.rmSync(dir, { recursive: true, force: true }); return }
  const runs = +(process.argv[2] || 6), SQ = (process.env.SQUAD || 'nx_gohan_beast,nx_tag_ssg_gv,nx_goku_ssj4_daima,nx_vegito_super,nx_cooler_ff,nx_zamasu_merged').split(',')
  const out = []; for (let i = 1; i <= runs; i++) { const [n, why, st, fails] = run(SQ, i); out.push(n); console.log('run', i, n > 50 ? 'CLEARED' : 'died at phase ' + n + ' (' + why + ')', 'lost', fails, 'stacks', Object.values(st || {}).map(v => v.climbS || 0).join('/')) }
  out.sort((a, b) => a - b); console.log('median reach', out[out.length >> 1], 'clears', out.filter(n => n > 50).length + '/' + runs)
  fs.rmSync(dir, { recursive: true, force: true })
})()
// THRESH mode: fresh top-3 squad, find the HP multiplier (on top of the phase's own) it beats 50% of the time
