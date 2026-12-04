// Seven Stars balance sim: runs whole 3v3 PvE battles headlessly and reports
// win rates and fight length. Node: node tools/s7-balance.cjs [runs]
const fs = require('fs'), path = require('path'), os = require('os')
;(async () => {
  const root = process.cwd(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aut-s7-'))
  fs.cpSync(path.join(root, 'js'), path.join(dir, 'js'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}')
  fs.appendFileSync(path.join(dir, 'js/battle.js'),
    '\nexport const QA = { fighter, newSide, playArt, ultimate, nextAlive, planPveTurn, refill, applyLeader, applyAuras, applyLinks, applyMultiverse, act, alive, GAUGE_MAX }')
  // S7 mode is decided at import time by window.AUT_NEXT
  global.window = { AUT_NEXT: true, __SIM: true }
  global.innerWidth = 1365; global.addEventListener = () => {}
  global.document = { fonts: { load: async () => [] } }
  global.localStorage = { getItem: () => null, setItem: () => {} }

  const B0 = await import('file://' + path.join(dir, 'js/battle.js'))
  const R = await import('file://' + path.join(dir, 'js/pve-turns.js'))
  const q = B0.QA
  const cards = JSON.parse(fs.readFileSync('cards-list.json'))
  const NEXT = cards.filter(c => c.next)
  const byId = id => { const c = NEXT.find(x => x.id === id); if (!c) throw new Error('no card ' + id); return c }

  function setup(a, b) {
    const B = { you: q.newSide(a), ai: q.newSide(b), turn: 1, over: false }
    R.installTurnSide(B.you, true); R.installTurnSide(B.ai)
    q.applyLeader(B.you); q.applyLeader(B.ai)
    q.applyAuras(B.you, 3); q.applyAuras(B.ai, 3)
    q.applyLinks(B.you); q.applyLinks(B.ai)
    q.applyMultiverse(B.you); q.applyMultiverse(B.ai)
    B.you.kiBonus = B.ai.kiBonus = 0; B.ai.ki = B.ai.ki + 1 // second mover compensation
    B.you.pveTurns = 1; B.ai.pveTurns = 1
    q.refill(B.you); q.refill(B.ai)
    return B
  }
  // one whole battle; both sides driven by the same PvE brain, so the result is about the
  // cards and not about who is holding the controller
  function battle(a, b, seed) {
    const B = setup(a, b)
    B.you.rngS = seed; B.ai.rngS = seed * 7 + 13
    for (let turn = 1; turn <= 60; turn++) {
      for (const who of ['you', 'ai']) {
        const me = B[who], foe = B[who === 'you' ? 'ai' : 'you']
        R.beginTurnSide(me)
        // the live game grants energy on the turn roll, outside refill()
        me.ki = me.ki + (me.pveTurns <= 1 ? 0 : 3)
        q.refill(me)
        q.planPveTurn(B, who)
        if (q.act(foe).ko && !q.nextAlive(foe)) return { win: who === 'you', turns: turn }
        if (q.act(me).ko) q.nextAlive(me)
      }
    }
    const hp = s => q.alive(s).reduce((n, f) => n + f.hp, 0)
    return { win: hp(B.you) >= hp(B.ai), turns: 60, timeout: true }
  }
  function series(a, b, runs) {
    let w = 0, t = 0, to = 0
    for (let i = 1; i <= runs; i++) { const r = battle(a, b, i * 101); if (r.win) w++; t += r.turns; if (r.timeout) to++ }
    return { pct: Math.round(w / runs * 100), turns: +(t / runs).toFixed(1), timeouts: to }
  }

  // diagnostics: how much is the result about the cards, and how much about who moved first?
  function diag(runs) {
    const T = ids => ids.map(byId)
    const M = T(['nx_kid_buu', 'nx_gohan_ssj2', 'nx_goku_ssj_rage'])
    const L = T(['nx_super_buu', 'nx_frieza_final', 'nx_android17_18'])
    const L2 = T(['nx_vegeta_namek', 'nx_frieza_1st', 'nx_ginyu_force'])
    const out = []
    out.push(['mirror Mythic (first mover win%)', series(M, M, runs).pct])
    out.push(['mirror Legendary (first mover win%)', series(L, L, runs).pct])
    out.push(['L-A first vs L-B', series(L, L2, runs).pct])
    out.push(['L-B first vs L-A', series(L2, L, runs).pct])
    // leader energy: same squad, leader swapped for one whose Leader Skill grants +1 Energy
    const noKi = T(['nx_super_buu', 'nx_frieza_final', 'nx_android17_18'])
    const withKi = T(['nx_android17_18', 'nx_super_buu', 'nx_frieza_final'])
    out.push(['+1 Energy leader vs +0 (same 3 cards)', series(withKi, noKi, runs).pct])
    out.push(['+0 Energy leader vs +1 (same 3 cards)', series(noKi, withKi, runs).pct])
    console.log('')
    console.log('DIAGNOSTICS')
    for (const [k, v] of out) console.log('  ' + k.padEnd(42), String(v).padStart(3) + '%')
  }

  const RUNS = +(process.argv[2] || 40)
  const team = (...ids) => ids.map(byId)
  const MATCHES = [
    ['Mythic core vs Rare team', team('nx_kid_buu', 'nx_gohan_ssj2', 'nx_goku_ssj_rage'), team('nx_yamcha', 'nx_saibamen', 'nx_cui')],
    ['Mythic core vs Legendary team', team('nx_kid_buu', 'nx_gohan_ssj2', 'nx_goku_ssj_rage'), team('nx_super_buu', 'nx_frieza_final', 'nx_android17_18')],
    ['Legendary vs Legendary', team('nx_super_buu', 'nx_frieza_final', 'nx_android17_18'), team('nx_vegeta_namek', 'nx_frieza_1st', 'nx_ginyu_force')],
    ['Legendary vs Rare', team('nx_vegeta_namek', 'nx_frieza_1st', 'nx_ginyu_force'), team('nx_yamcha', 'nx_saibamen', 'nx_cui')],
    ['Rare vs Rare', team('nx_yamcha', 'nx_krillin', 'nx_zarbon'), team('nx_cui', 'nx_dodoria', 'nx_saibamen')],
    ['Mirror (Mythic)', team('nx_kid_buu', 'nx_gohan_ssj2', 'nx_goku_ssj_rage'), team('nx_kid_buu', 'nx_gohan_ssj2', 'nx_goku_ssj_rage')],
    ['Majin synergy vs mixed Legendary', team('nx_kid_buu', 'nx_super_buu', 'nx_fat_buu'), team('nx_frieza_final', 'nx_android17_18', 'nx_gohan_cape')],
    ['Saiyan synergy vs mixed Legendary', team('nx_gohan_ssj2', 'nx_goku_ssj_rage', 'nx_vegeta_namek'), team('nx_frieza_final', 'nx_android17_18', 'nx_gohan_cape')],
    ['Starter trio vs Saibamen wave', team('nx_goku_saiyan', 'nx_vegeta_saiyan', 'nx_piccolo_saiyan'), team('nx_saibamen', 'nx_saibamen', 'nx_saibamen')],
    ['Built Legendary (Majin) vs Mythic core', team('nx_super_buu', 'nx_fat_buu', 'nx_buuhan'), team('nx_kid_buu', 'nx_gohan_ssj2', 'nx_goku_ssj_rage')],
    ['Built Legendary (Saiyan) vs Mythic core', team('nx_vegeta_namek', 'nx_goku_saiyan', 'nx_gohan_cape'), team('nx_kid_buu', 'nx_gohan_ssj2', 'nx_goku_ssj_rage')],
    ['Built Mythic (Saiyan) vs built Legendary (Saiyan)', team('nx_gohan_ssj2', 'nx_goku_ssj_rage', 'nx_great_ape_vegeta'), team('nx_vegeta_namek', 'nx_goku_saiyan', 'nx_gohan_cape')],
    ['Built Legendary (Saiyan) vs built Mythic (Saiyan)', team('nx_vegeta_namek', 'nx_goku_saiyan', 'nx_gohan_cape'), team('nx_gohan_ssj2', 'nx_goku_ssj_rage', 'nx_great_ape_vegeta')],
    ['Built Rare (Frieza Force) vs mixed Legendary', team('nx_zarbon', 'nx_cui', 'nx_dodoria'), team('nx_tien', 'nx_nappa', 'nx_gohan_kid')],
    ['Starter trio vs Nappa line', team('nx_goku_saiyan', 'nx_vegeta_saiyan', 'nx_piccolo_saiyan'), team('nx_nappa', 'nx_great_ape_vegeta', 'nx_cui')],
  ]
  console.log('runs per match:', RUNS, '\n')
  console.log('MATCH'.padEnd(38), 'WIN%  TURNS  TIMEOUTS')
  for (const [name, a, b] of MATCHES) {
    const r = series(a, b, RUNS)
    console.log(name.padEnd(38), String(r.pct).padStart(4), String(r.turns).padStart(6), String(r.timeouts).padStart(9))
  }
  diag(RUNS)
  fs.rmSync(dir, { recursive: true, force: true })
})().catch(e => { console.error(e); process.exitCode = 1 })
