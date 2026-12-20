// Difficulty curve for the Seven Stars story ladder: runs each stage against a few
// representative player squads and reports win rate and length.  node tools/s7-story-sim.cjs [runs]
const fs = require('fs'), path = require('path'), os = require('os')
;(async () => {
  const root = process.cwd(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aut-story-'))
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
  const S = await import('file://' + path.join(dir, 'js/s7-story.js'))
  const q = M.QA
  const NEXT = JSON.parse(fs.readFileSync('cards-list.json')).filter(c => c.next)
  const byId = id => { const c = NEXT.find(x => x.id === id); if (!c) throw new Error('no card ' + id); return c }

  function battle(you, stage, seed) {
    const foes = stage.team.map(byId)
    const B = { you: q.newSide(you.map(byId)), ai: q.newSide(foes), turn: 1 }
    R.installTurnSide(B.you, true); R.installTurnSide(B.ai)
    q.applyLeader(B.you); q.applyLeader(B.ai)
    q.applyAuras(B.you, 3); q.applyAuras(B.ai, 3)
    q.applyLinks(B.you); q.applyLinks(B.ai); q.applyMultiverse(B.you); q.applyMultiverse(B.ai)
    B.you.kiBonus = B.ai.kiBonus = 0
    B.you.pveTurns = 1; B.ai.pveTurns = 1
    // the live game scales story enemies by floor, and doubles a lone enemy's HP
    R.baselineTurnEnemies(B.ai, { n: stage.floor, pveFloor: stage.floor })
    M.s7StageScale(B.ai, stage)
    B.ai.ki = B.ai.ki + 1
    if (stage.ult) B.ai.gauge = Math.max(B.ai.gauge, stage.ult)
    q.refill(B.you); q.refill(B.ai)
    B.you.rngS = seed; B.ai.rngS = seed * 7 + 13
    for (let turn = 1; turn <= 60; turn++) {
      for (const who of ['you', 'ai']) {
        const me = B[who], foe = B[who === 'you' ? 'ai' : 'you']
        R.beginTurnSide(me); me.ki = me.ki + (me.pveTurns <= 1 ? 0 : 3); q.refill(me)
        q.planPveTurn(B, who)
        if (q.act(foe).ko && !q.nextAlive(foe)) return { win: who === 'you', turns: turn, hp: Math.round(B.you.team.reduce((a, f) => a + Math.max(0, f.hp), 0) / B.you.team.reduce((a, f) => a + f.max, 0) * 100) }
        if (q.act(me).ko) q.nextAlive(me)
      }
    }
    return { win: false, turns: 60, timeout: true }
  }
  const SQUADS = process.env.SQ ? { 'YOUR TEAM': ['nx_vegito_super', 'nx_gogeta_super', 'nx_gohan_ultimate'], 'MUI+UI+17': ['nx_goku_mui', 'nx_goku_ui_sign', 'nx_android17_top'], 'built M': ['nx_gohan_ssj2', 'nx_goku_ssj_rage', 'nx_great_ape_vegeta'] } : {
    'REAL starter': ['nx_gohan_wild', 'nx_krillin', 'nx_goten_trunks'],
    'starter alt': ['nx_cabba', 'nx_yamcha', 'nx_pan_gt'],
    'starter (3L)': ['nx_goku_saiyan', 'nx_vegeta_saiyan', 'nx_piccolo_saiyan'],
    'rares (3R)': ['nx_yamcha', 'nx_krillin', 'nx_tien'],
    'built L': ['nx_vegeta_namek', 'nx_goku_saiyan', 'nx_gohan_cape'],
    'built M': ['nx_gohan_ssj2', 'nx_goku_ssj_rage', 'nx_great_ape_vegeta'],
  }
  const runs = +(process.argv[2] || 30)
  const pct = (sq, st) => { let w = 0, t = 0, h = 0; for (let i = 1; i <= runs; i++) { const r = battle(sq, st, i * 101); if (r.win) { w++; h += r.hp || 0 } t += r.turns } return [Math.round(w / runs * 100), +(t / runs).toFixed(0), w ? Math.round(h / w) : 0] }
  console.log('runs:', runs, '· win% (avg turns) per squad\n')
  console.log('STAGE'.padEnd(34) + Object.keys(SQUADS).map(k => k.padStart(13)).join(''))
  for (const saga of S.S7_SAGAS) {
    console.log('— ' + saga.name)
    for (const st of saga.stages) {
      const row = Object.values(SQUADS).map(sq => { const [p, t, h] = pct(sq, st); return (p + '% ' + t + 't hp' + h).padStart(17) })
      console.log(('  ' + st.n + '. ' + st.name + (st.boss ? ' ★' : '')).padEnd(34) + row.join(''))
    }
  }
  fs.rmSync(dir, { recursive: true, force: true })
})().catch(e => { console.error(e); process.exitCode = 1 })
