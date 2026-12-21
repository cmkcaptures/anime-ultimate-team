// Tier list worker (run by s7-tierlist.cjs). Scores cards on the hardest content:
//   dz    - the card on its own (no leader skill, plain fillers with no auras) vs the hardest Dead Zone bosses:
//           log-mean enemy-HP threshold it can still beat -> needs to take hits AND deal damage
//   climb - Endless Climb run with the same plain fillers, stacks carried between phases -> phases reached
//   team  - (MODE=team) the card leading its 2 best aura partners, leader skill on, vs the same Dead Zones
// Usage: node tools/s7-tier-worker.cjs id1 id2 ...   (MODE=team PART=json-of-partners for pass 2)
// Prints one JSON line per card.
const fs = require('fs'), path = require('path'), os = require('os')
;(async () => {
  const root = process.cwd(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aut-tier-'))
  fs.cpSync(path.join(root, 'js'), path.join(dir, 'js'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}')
  fs.appendFileSync(path.join(dir, 'js/battle.js'), '\nexport const QA = { newSide, planPveTurn, nextAlive, refill, applyLeader, applyAuras, applyLinks, applyMultiverse, act, alive }')
  global.window = { AUT_NEXT: true, __SIM: true }; global.innerWidth = 1365; global.addEventListener = () => {}
  global.document = { fonts: { load: async () => [] } }; global.localStorage = { getItem: () => null, setItem: () => {} }
  const M = await import('file://' + path.join(dir, 'js/battle.js')), R = await import('file://' + path.join(dir, 'js/pve-turns.js')), CL = await import('file://' + path.join(dir, 'js/climb.js'))
  const q = M.QA, NEXT = JSON.parse(fs.readFileSync('cards-list.json')).filter(c => c.next)
  const RAW = id => { const c = NEXT.find(x => x.id === id); if (!c) throw new Error('no card ' + id); return c }
  // solo version: no leader skill; fillers: no leader, no auras/tags, so only the tested card matters
  const solo = c => ({ ...c, lead: null })
  const filler = id => ({ ...RAW(id), lead: null, cat: [], aura: [], key: 'filler:' + id, id: 'filler_' + id })
  const FILL = [filler('nx_goku_ssj'), filler('nx_vegeta_ssj')]
  const DUMMY = filler('nx_piccolo_saiyan')
  const byId = id => NEXT.find(x => x.id === id)
  const src = fs.readFileSync('js/engine.js', 'utf8'), a = src.indexOf('const S7_DEADZONES = '), b = src.indexOf('\nconst dzList')
  const ZONES = eval(src.slice(a + 'const S7_DEADZONES = '.length, b))
  // hardest stages: final bosses of the Part 2/3 zones
  const PICK = [['s7fz3', 3], ['s7fz4', 3], ['s7dz7', 4], ['s7dz8', 3], ['s7dz9', 0]]
  const STAGES = PICK.map(([z, n]) => { const Z = ZONES.find(x => x.id === z); if (!Z) return null; const st = n ? Z.stages.find(s => s.n === n) : Z.stages[Z.stages.length - 1]; return st && { st, cap: st.cap ?? Z.cap ?? .2 } }).filter(Boolean)

  function dzFight(cards, { st, cap }, hp, seed, rec) {
    const B = { you: q.newSide(cards), ai: q.newSide(st.enemy.map(byId)), turn: 1 }
    R.installTurnSide(B.you, true); R.installTurnSide(B.ai)
    const rules = Object.assign({ weakTo: st.weak, weakB: st.weakB, resist: st.resist }, ...st.rules.map(r => r[2]))
    for (const f of B.ai.team) { f.pe = { ...(f.pe || {}), ...rules, dmg: ((f.pe || {}).dmg || 0) + (rules.dmg || 0) }; if (rules.endure) f.endure = (f.endure || 0) + rules.endure; f.deadZoneEnemy = true
      for (const k of ['regen', 'teamHeal', 's7heal', 'koHeal', 'drain', 'bigHitHeal', 'ultHeal']) delete f.pe[k] }
    q.applyLeader(B.you); q.applyLeader(B.ai); q.applyAuras(B.you, 3); q.applyAuras(B.ai, 5); q.applyLinks(B.you); q.applyLinks(B.ai); q.applyMultiverse(B.you); q.applyMultiverse(B.ai)
    B.you.kiBonus = B.ai.kiBonus = 0; B.you.pveTurns = 1; B.ai.pveTurns = 1
    R.baselineTurnEnemies(B.ai, { pveFloor: st.n, rules }); M.s7StageScale(B.ai, { hp, atk: st.atk })
    if (cap) for (const f of B.ai.team) if (f.card.id === st.boss) f.s7hitCap = cap
    B.ai.ki += 1; q.refill(B.you); q.refill(B.ai); B.you.rngS = seed; B.ai.rngS = seed * 7 + 13
    for (let t = 1; t <= 60; t++) for (const who of ['you', 'ai']) {
      const me = B[who], foe = B[who === 'you' ? 'ai' : 'you']
      R.beginTurnSide(me); me.ki = me.ki + (me.pveTurns <= 1 ? 0 : 3); q.refill(me)
      const hp0 = rec && B.you.team.map(f => f.ko ? 0 : f.hp), act0 = rec && q.act(B.you)
      q.planPveTurn(B, who)
      if (rec) { const lost = B.you.team.reduce((n, f, k) => n + Math.max(0, hp0[k] - (f.ko ? 0 : f.hp)), 0)
        if (who === 'ai') { rec.eTurns++; rec.eDmg += lost / B.you.team.reduce((n, f) => n + f.max, 0); if (act0 && act0.card.id === rec.id) { rec.absorbed += Math.max(0, hp0[B.you.team.indexOf(act0)] - (act0.ko ? 0 : act0.hp)) / act0.max; if (!act0.ko) rec.held++ } }
        else if (act0 && act0.card.id === rec.id) rec.myTurns++ }
      if (q.act(foe).ko && !q.nextAlive(foe)) { if (rec) fin(B, rec); return who === 'you' }
      if (q.act(me).ko && !q.nextAlive(me)) { if (rec) fin(B, rec); return false }
    }
    if (rec) fin(B, rec)
    return false
  }
  // end-of-fight totals: the tested card's own damage, and damage dealt by everyone else (fillers)
  function fin(B, rec) { const em = B.ai.team.reduce((n, f) => n + f.max, 0)
    for (const f of B.you.team) { const d = (f.dealt || 0) / em; if (f.card.id === rec.id) rec.dealt += d; else rec.others += d } }
  const newRec = id => ({ id, held: 0, eTurns: 0, eDmg: 0, absorbed: 0, myTurns: 0, dealt: 0, others: 0 })
  // role numbers at fixed stage HP (x1), averaged over stages and seeds:
  //   atk  = share of enemy HP the card deals per turn it is active (info only)
  //   tot  = total share of enemy HP it deals before going down (used for the DAMAGE role: burst + staying alive)
  //   tank = enemy turns it stands through as the active fighter (HP, damage reduction, dodge, heals all count)
  //   sup  = how much more damage the fillers deal with this card on the bench vs a plain card
  //   dis  = how much less damage the enemy deals per turn with this card on the team vs a plain card
  function roleStats(c, mates) {
    const lead = { atk: 0, tank: 0 }, wc = { oth: 0, ed: 0 }, wd = { oth: 0, ed: 0 }, n = STAGES.length * RUNS
    for (const S of STAGES) for (let i = 1; i <= RUNS; i++) {
      const r = newRec(c.id); dzFight([solo(c), ...FILL], S, 1, i * 101, r); lead.atk += r.dealt / Math.max(1, r.myTurns); lead.tot = (lead.tot || 0) + r.dealt; lead.tank += r.held
      const rc = newRec(c.id); dzFight([...mates, solo(c)], S, 1, i * 101, rc); wc.oth += rc.others; wc.ed += rc.eDmg / Math.max(1, rc.eTurns)
      const rd = newRec(DUMMY.id); dzFight([...mates, DUMMY], S, 1, i * 101, rd); wd.oth += rd.others; wd.ed += rd.eDmg / Math.max(1, rd.eTurns)
    }
    return { tot: lead.tot / n, atk: lead.atk / n, tank: lead.tank / n, sup: (wc.oth + 1e-3) / (wd.oth + 1e-3), dis: (wd.ed + 1e-4) / (wc.ed + 1e-4) }
  }
  const RUNS = 6
  const win = (cards, S, hp) => { let w = 0; for (let i = 1; i <= RUNS; i++) if (dzFight(cards, S, hp, i * 101)) w++; return w / RUNS >= .5 }
  // log-scale bisection on the stage HP multiplier between x0.02 and x8
  function thr(cards, S) { let lo = Math.log(.02), hi = Math.log(8); if (!win(cards, S, Math.exp(lo))) return .02; if (win(cards, S, Math.exp(hi))) return 8
    for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (win(cards, S, Math.exp(m))) lo = m; else hi = m } return Math.exp(lo) }
  const dzScore = cards => Math.exp(STAGES.reduce((s, S) => s + Math.log(thr(cards, S)), 0) / STAGES.length)

  // Endless Climb, same rules as tools/s7-climb-sim.cjs
  function phase(cards, ph, C, seed) {
    const B = { you: q.newSide(cards), ai: q.newSide(ph.enemy.map(byId)), turn: 1 }
    R.installTurnSide(B.you, true); R.installTurnSide(B.ai)
    for (const f of B.ai.team) { f.pe = { ...(f.pe || {}), ...ph.rules, dmg: ((f.pe || {}).dmg || 0) + (ph.rules.dmg || 0) }; f.deadZoneEnemy = true; for (const k of ['regen', 'teamHeal', 's7heal', 'koHeal', 'drain', 'bigHitHeal', 'ultHeal']) delete f.pe[k] }
    q.applyLeader(B.you); q.applyLeader(B.ai); q.applyAuras(B.you, 3); q.applyAuras(B.ai, 5); q.applyLinks(B.you); q.applyLinks(B.ai); q.applyMultiverse(B.you); q.applyMultiverse(B.ai)
    B.you.kiBonus = B.ai.kiBonus = 0; B.you.pveTurns = 1; B.ai.pveTurns = 1
    R.baselineTurnEnemies(B.ai, { pveFloor: Math.min(10, 1 + Math.floor(ph.n / 5)), rules: ph.rules }); M.s7StageScale(B.ai, { hp: ph.hp, atk: ph.atk })
    if (ph.cap) for (const f of B.ai.team) if (f.card.id === ph.boss) f.s7hitCap = ph.cap
    M.climbApply(B, { ...C, immune: ph.immune })
    B.ai.ki += 1; q.refill(B.you); q.refill(B.ai); B.you.rngS = seed; B.ai.rngS = seed * 7 + 13
    for (let t = 1; t <= ph.limit; t++) for (const who of ['you', 'ai']) {
      const me = B[who], foe = B[who === 'you' ? 'ai' : 'you']
      R.beginTurnSide(me); me.ki = me.ki + (me.pveTurns <= 1 ? 0 : 3); q.refill(me); q.planPveTurn(B, who)
      if (q.act(foe).ko && !q.nextAlive(foe)) return { won: who === 'you', B }
      if (q.act(me).ko && !q.nextAlive(me)) return { won: false, B }
    }
    { const f = q.act(B.you); if (f && !f.ko) { f.ko = true; f.hp = 0 } }
    return { won: false, B }
  }
  // tested card always leads while alive; climb ends when it is KO'd (its own run, not the fillers')
  function climbRun(cards, seed) {
    let st = {}, ki = null, gauge = null, cleared = 0, tries = 0
    const has = id => !!byId(id), me = cards[0].key
    for (let n = 1; n <= CL.CLIMB_N && tries < 80; n++, tries++) {
      if (st[me]?.ko) break
      const alive = cards.filter(c => !st[c.key]?.ko); if (!alive.length) break
      const ph = CL.climbPhase(n, has), r = phase(alive, ph, { st, ki, gauge }, seed * 131 + n)
      st = M.climbSnap(r.B, st); ki = r.B.you.ki; gauge = r.B.you.gauge
      if (!r.won) { ki = gauge = null; n--; continue }
      cleared = n
      if (CL.CLIMB_REST.includes(n)) { for (const v of Object.values(st)) if (v.ko) { v.ko = 0; v.hp = .5 } else v.hp = Math.min(1, v.hp + .5) }
    }
    return cleared
  }
  const climbScore = cards => { const r = [1, 2, 3].map(s => climbRun(cards, s)); return r.reduce((x, y) => x + y, 0) / r.length }

  const ids = process.argv.slice(2), PART = process.env.PART ? JSON.parse(fs.readFileSync(process.env.PART, 'utf8')) : {}
  for (const id of ids) {
    const c = RAW(id), out = { id }
    if (process.env.MODE === 'team') { out.team = dzScore([c, ...(PART[id] || []).map(RAW)]); const m = [...(PART[id] || []).map(RAW).map(solo), ...FILL].slice(0, 2); const r = roleStats(c, m); out.sup = r.sup; out.dis = r.dis }
    else { out.dz = dzScore([solo(c), ...FILL]); out.climb = climbScore([solo(c), ...FILL]); const r = roleStats(c, FILL); out.atk = r.atk; out.tot = r.tot; out.tank = r.tank }
    console.log(JSON.stringify(out))
  }
  fs.rmSync(dir, { recursive: true, force: true })
})().catch(e => { console.error(e); process.exitCode = 1 })
