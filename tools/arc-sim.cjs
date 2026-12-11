// Old-game Story Arc difficulty sim: node tools/arc-sim.cjs <arcId> [runs]
// Mirrors the live arc setup: story cast + arc storyBoost, enemy baseline + foeBoost, both sides on the PvE planner (= Auto).
const fs = require('fs'), path = require('path'), os = require('os')
;(async () => {
  const root = process.cwd(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aut-arc-'))
  fs.cpSync(path.join(root, 'js'), path.join(dir, 'js'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}')
  fs.appendFileSync(path.join(dir, 'js/battle.js'), '\nexport const QA = { newSide, planPveTurn, nextAlive, refill, applyLeader, act }')
  const src = fs.readFileSync(path.join(dir, 'js/engine.js'), 'utf8'), want = process.argv[2] || 'ble_rescue', i = src.indexOf("{ id: '" + want + "'"), j = src.indexOf("\n  { id: '", i + 5)
  global.window = { __SIM: true }; global.innerWidth = 1365; global.addEventListener = () => {}
  global.document = { fonts: { load: async () => [] } }; global.localStorage = { getItem: () => null, setItem: () => {} }
  const ARCS = [eval('(' + src.slice(i, j).trim().replace(/,$/, '') + ')')]
  const M = await import('file://' + path.join(dir, 'js/battle.js')), R = await import('file://' + path.join(dir, 'js/pve-turns.js')), PB = await import('file://' + path.join(dir, 'js/pve-balance.js'))
  const q = M.QA, ALL = JSON.parse(fs.readFileSync('cards-list.json')).filter(c => !c.next), byId = id => ALL.find(c => c.id === id)
  const arc = ARCS.find(a => a.id === (process.argv[2] || 'ble_rescue')), runs = +(process.argv[3] || 40)
  function fight(ch, ci, seed) {
    const you = [ch.player].flat().map(byId), B = { you: q.newSide(you), ai: q.newSide([byId(ch.enemy)]), turn: 1 }
    R.installTurnSide(B.you, true); R.installTurnSide(B.ai); q.applyLeader(B.you); B.you.pveTurns = B.ai.pveTurns = 1
    const bal = PB.pveBalance('arc', B.you.team, { floor: ci + 1, episodes: arc.chapters.length, baseBoost: ch.boost })
    const cb = (ch.playerBoost || 1) * bal.storyBoost
    for (const f of B.you.team) { f.hp = f.max = Math.round(f.max * cb); for (const k of ['pwr', 'ki', 'def']) f[k] = Math.round(f[k] * (1 + (cb - 1) * .6)) }
    R.baselineTurnEnemies(B.ai, { pveFloor: ci + 1 })
    if (ch.foeBoost) for (const f of B.ai.team) { const b = ch.foeBoost; f.max = f.hp = Math.round(f.max * b); f.pwr = Math.round(f.pwr * (1 + (b - 1) * .6)); f.ki = Math.round(f.ki * (1 + (b - 1) * .6)); f.def = Math.round(f.def * (1 + (b - 1) * .3)) }
    q.refill(B.you); q.refill(B.ai); B.you.rngS = seed; B.ai.rngS = seed * 7 + 13
    for (let t = 1; t <= 60; t++) for (const who of ['you', 'ai']) {
      const me = B[who], foe = B[who === 'you' ? 'ai' : 'you']
      R.beginTurnSide(me); q.refill(me); q.planPveTurn(B, who)
      if (q.act(foe).ko && !q.nextAlive(foe)) return { win: who === 'you', t, hp: Math.round(q.act(B.you).ko ? 0 : B.you.team.reduce((n, f) => n + Math.max(0, f.hp), 0) / B.you.team.reduce((n, f) => n + f.max, 0) * 100) }
      if (q.act(me).ko) q.nextAlive(me)
    }
    return { win: false, t: 60 }
  }
  if (process.env.FB) process.env.FB.split(',').forEach((v, k) => { if (arc.chapters[k] && v) arc.chapters[k].foeBoost = +v })
  arc.chapters.forEach((ch, ci) => { let w = 0, t = 0, hp = 0; for (let r = 1; r <= runs; r++) { const x = fight(ch, ci, r * 101); if (x.win) { w++; hp += x.hp } t += x.t }
    console.log(`${ci + 1}. ${ch.name.padEnd(28)} win ${String(Math.round(w / runs * 100)).padStart(3)}%  avg turns ${(t / runs).toFixed(1)}  HP left on wins ${w ? Math.round(hp / w) : '-'}%  foeBoost ${ch.foeBoost}`) })
})()
