// Seven Stars Dead Zone tuner. Rebuilds each fight in the same order the live game does
// (installTurnSide -> stage rules -> no enemy healing -> leaders/auras -> baselineTurnEnemies ->
// s7StageScale) and binary-searches the enemy HP multiplier where each squad stops winning.
// Win rates are near-binary (both sides run the same PvE brain): treat it as a threshold finder.
//   node tools/s7-dz-tune.cjs [runs]
const fs = require('fs'), path = require('path'), os = require('os')
;(async () => {
  const root = process.cwd(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aut-dz-'))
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
  const q = M.QA
  const NEXT = JSON.parse(fs.readFileSync('cards-list.json')).filter(c => c.next)
  const byId = id => { const c = NEXT.find(x => x.id === id); if (!c) throw new Error('no card ' + id); return c }
  // the zone lives in engine.js; pull the literal out rather than booting the whole engine
  const src = fs.readFileSync('js/engine.js', 'utf8'), a = src.indexOf('const S7_DEADZONES = '), b = src.indexOf('\nconst dzList')
  const ZONES = eval(src.slice(a + 'const S7_DEADZONES = '.length, b))
  const Z = ZONES[+(process.argv[4] || 0)]

  function battle(you, st, hp, atk, seed) {
    const B = { you: q.newSide(you.map(byId)), ai: q.newSide(st.enemy.map(byId)), turn: 1 }
    R.installTurnSide(B.you, true); R.installTurnSide(B.ai)
    const rules = Object.assign({ weakTo: st.weak, weakB: st.weakB, resist: st.resist }, ...st.rules.map(r => r[2]))
    for (const f of B.ai.team) { f.pe = { ...(f.pe || {}), ...rules, dmg: ((f.pe || {}).dmg || 0) + (rules.dmg || 0) }; if (rules.endure) f.endure = (f.endure || 0) + rules.endure; f.deadZoneEnemy = true
      for (const k of ['regen', 'teamHeal', 's7heal', 'koHeal', 'drain', 'bigHitHeal', 'ultHeal']) delete f.pe[k] }
    q.applyLeader(B.you); q.applyLeader(B.ai); q.applyAuras(B.you, 3); q.applyAuras(B.ai, 5)
    q.applyLinks(B.you); q.applyLinks(B.ai); q.applyMultiverse(B.you); q.applyMultiverse(B.ai)
    B.you.kiBonus = B.ai.kiBonus = 0; B.you.pveTurns = 1; B.ai.pveTurns = 1
    R.baselineTurnEnemies(B.ai, { pveFloor: st.n, rules })
    M.s7StageScale(B.ai, { hp, atk })
    const CAP = process.env.CAP === undefined ? (st.cap ?? Z.cap ?? .2) : +process.env.CAP; if (CAP) for (const f of B.ai.team) if (f.card.id === st.boss) f.s7hitCap = CAP
    B.ai.ki = B.ai.ki + 1
    q.refill(B.you); q.refill(B.ai)
    B.you.rngS = seed; B.ai.rngS = seed * 7 + 13
    for (let turn = 1; turn <= 60; turn++) for (const who of ['you', 'ai']) {
      const me = B[who], foe = B[who === 'you' ? 'ai' : 'you']
      R.beginTurnSide(me); me.ki = me.ki + (me.pveTurns <= 1 ? 0 : 3); q.refill(me)
      q.planPveTurn(B, who)
      if (q.act(foe).ko && !q.nextAlive(foe)) return who === 'you'
      if (q.act(me).ko) q.nextAlive(me)
    }
    return false
  }
  const runs = +(process.argv[2] || 16)
  const win = (sq, st, hp, atk) => { let w = 0; for (let i = 1; i <= runs; i++) if (battle(sq, st, hp, atk, i * 101)) w++; return w / runs }
  const thresh = (sq, st, atk) => { if (win(sq, st, 1, atk) < .5) return '<1'; let lo = 1, hi = 1; while (win(sq, st, hi * 2, atk) >= .5 && hi < 64) hi *= 2; lo = hi; hi = hi * 2
    for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (win(sq, st, m, atk) >= .5) lo = m; else hi = m } return +lo.toFixed(2) }
  const META = process.env.SQUAD ? process.env.SQUAD.split(',') : ['nx_gohan_ssj2', 'nx_goku_vegeta_buu', 'nx_goku_ssj_rage'], STARTER = ['nx_goku_saiyan', 'nx_vegeta_saiyan', 'nx_piccolo_saiyan']
  const COUNTER = { 1: ['nx_tien', 'nx_piccolo_saiyan', 'nx_gohan_ssj2'], 2: ['nx_goku_ssj_rage', 'nx_goku_vegeta_buu', 'nx_vegeta_namek'],
    3: ['nx_great_ape_vegeta', 'nx_gohan_cape', 'nx_goku_vegeta_buu'], 4: ['nx_trunks_ssj', 'nx_gohan_ssj2', 'nx_goku_ssj_rage'], 5: ['nx_gohan_ssj2', 'nx_trunks_ssj', 'nx_goku_vegeta_buu'] }
  if (process.argv[4]) { const GODS = ['nx_beerus', 'nx_golden_frieza', 'nx_goku_ssjb']; COUNTER[1] = COUNTER[2] = COUNTER[3] = GODS }
  const ATK = (process.argv[3] || '1.3,1.4,1.5,1.6,1.75').split(',').map(Number)
  console.log('runs', runs, '· HP threshold (enemy HP mult where squad drops below 50%) at atk per stage', ATK.join(','))
  console.log('STAGE'.padEnd(26) + 'starter'.padStart(10) + 'meta M'.padStart(10) + 'counter'.padStart(10))
  for (const st of Z.stages) { const atk = (process.argv[4] ? st.atk : ATK[st.n - 1]) * (1 + ((st.rules.find(r => r[2].dmg) || [0, 0, { dmg: 0 }])[2].dmg) / 100)
    console.log(('DZ-' + st.n + ' ' + st.name).padEnd(26) + [STARTER, META, COUNTER[st.n] || ['nx_beerus', 'nx_golden_frieza', 'nx_goku_ssjb']].map(s => String(thresh(s, st, atk)).padStart(10)).join('')) }
  fs.rmSync(dir, { recursive: true, force: true })
})()
