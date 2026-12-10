// Finds, for each story stage, the enemy HP multiplier where the squad you are expected to own
// stops winning, then prints the multiplier to use. Win rates here are near-binary because both
// sides run the same PvE brain, so this is a threshold finder, not a probability model.
// A human picks targets and times Ultimates better than the brain does, so stages are set below
// the threshold and bosses close to it.  node tools/s7-story-tune.cjs
const fs = require('fs'), path = require('path'), os = require('os')
;(async () => {
  const root = process.cwd(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aut-tune-'))
  fs.cpSync(path.join(root, 'js'), path.join(dir, 'js'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}')
  fs.appendFileSync(path.join(dir, 'js/battle.js'),
    '\nexport const QA = { newSide, planPveTurn, nextAlive, refill, applyLeader, applyAuras, applyLinks, applyMultiverse, act, alive }')
  global.window = { AUT_NEXT: true, __SIM: true }
  global.innerWidth = 1365; global.addEventListener = () => {}
  global.document = { fonts: { load: async () => [] } }
  global.localStorage = { getItem: () => null, setItem: () => {} }
  const M = await import('file://' + path.join(dir, 'js/battle.js'))
  const R = await import('file://' + path.join(dir, 'js/pve-turns.js'))
  const S = await import('file://' + path.join(dir, 'js/chronicle.js'))
  const q = M.QA
  const NEXT = JSON.parse(fs.readFileSync('cards-list.json')).filter(c => c.next)
  const byId = id => { const c = NEXT.find(x => x.id === id); if (!c) throw new Error('no card ' + id); return c }

  function battle(you, stage, hp, seed) {
    stage = { ...stage, team: stage.enemy, floor: 12 }
    const B = { you: q.newSide(you.map(byId)), ai: q.newSide(stage.team.map(byId)), turn: 1 }
    R.installTurnSide(B.you, true); R.installTurnSide(B.ai)
    q.applyLeader(B.you); q.applyLeader(B.ai); q.applyAuras(B.you, 3); q.applyAuras(B.ai, 3)
    q.applyLinks(B.you); q.applyLinks(B.ai); q.applyMultiverse(B.you); q.applyMultiverse(B.ai)
    B.you.kiBonus = B.ai.kiBonus = 0
    B.you.pveTurns = 1; B.ai.pveTurns = 1
    R.baselineTurnEnemies(B.ai, { n: stage.floor, pveFloor: stage.floor })
    M.s7StageScale(B.ai, { hp, atk: stage.atk })
    B.ai.ki = B.ai.ki + 1
    if (stage.ult) B.ai.gauge = Math.max(B.ai.gauge, stage.ult)
    q.refill(B.you); q.refill(B.ai)
    B.you.rngS = seed; B.ai.rngS = seed * 7 + 13
    const lim = stage.turnLimit ? Math.round(stage.turnLimit * +(process.env.LIMMUL || 1.6)) : 70
    for (let t = 1; t <= lim; t++) for (const who of ['you', 'ai']) {
      if (who === 'ai' && stage.bossAb && t % 3 === 0) for (const f of B.you.team) if (!f.ko) f.hp = Math.max(1, f.hp - Math.round(f.max * .12))
      const me = B[who], foe = B[who === 'you' ? 'ai' : 'you']
      R.beginTurnSide(me); me.ki = me.ki + (me.pveTurns <= 1 ? 0 : 3); q.refill(me)
      q.planPveTurn(B, who)
      if (q.act(foe).ko && !q.nextAlive(foe)) return who === 'you'
      if (q.act(me).ko) q.nextAlive(me)
    }
    return false
  }
  const rate = (sq, st, hp, runs = 12) => { let w = 0; for (let i = 1; i <= runs; i++) if (battle(sq, st, hp, i * 101)) w++; return w / runs }
  // highest HP multiplier the expected squad still clears more than half the time
  function threshold(sq, st) {
    let lo = .2, hi = 14
    if (rate(sq, st, lo) < .5) return lo
    for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; if (rate(sq, st, mid) >= .5) lo = mid; else hi = mid }
    return lo
  }
  const SQ = { top: ['nx_beerus', 'nx_golden_frieza', 'nx_gohan_ssj2'], mid: ['nx_goku_ssjb', 'nx_vegeta_ssjb', 'nx_goku_ssj4'], early: ['nx_goku_ssj', 'nx_vegeta_ssj', 'nx_gohan_cape'] }
  const C = S.CHRONICLES.find(c => c.id === (process.argv[2] || 'planet_vegeta'))
  for (const [k, N] of Object.entries(C.nodes)) { if (N.type !== 'fight') continue
    const r = Object.entries(SQ).map(([n, sq]) => n + ' ' + rate(sq, N, N.hp, 20).toFixed(2) + ' (th x' + threshold(sq, N).toFixed(2) + ')')
    console.log((k + ' ' + N.name).padEnd(34), 'hp x' + N.hp, 'atk x' + N.atk, '|', r.join(' | ')) }
  fs.rmSync(dir, { recursive: true, force: true })
})().catch(e => { console.error(e); process.exitCode = 1 })
