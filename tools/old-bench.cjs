// Old-game card power bench: every playable card fights a fixed panel of same-rarity opponents 1v1
// (both sides on the PvE planner = Auto), both sides of the initiative. Prints win% per card, grouped by rarity.
// node tools/old-bench.cjs [panelSize] [ids...]   → writes tools/old-bench.json
const fs = require('fs'), path = require('path'), os = require('os')
;(async () => {
  const root = process.cwd(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aut-ob-'))
  fs.cpSync(path.join(root, 'js'), path.join(dir, 'js'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}')
  fs.appendFileSync(path.join(dir, 'js/battle.js'), '\nexport const QA = { newSide, planPveTurn, nextAlive, refill, applyLeader, act }')
  global.window = { __SIM: true }; global.innerWidth = 1365; global.addEventListener = () => {}
  global.document = { fonts: { load: async () => [] } }; global.localStorage = { getItem: () => null, setItem: () => {} }
  const M = await import('file://' + path.join(dir, 'js/battle.js')), R = await import('file://' + path.join(dir, 'js/pve-turns.js'))
  const q = M.QA
  const ALL = JSON.parse(fs.readFileSync(process.env.CARDS || 'cards-list.json')).filter(c => !c.next && !c.season && c.pas && c.st)
  const panelN = +(process.argv[2] || 10), only = process.argv.slice(3)
  function fight(a, b, seed) {
    const B = { you: q.newSide([a]), ai: q.newSide([b]), turn: 1 }
    R.installTurnSide(B.you, true); R.installTurnSide(B.ai, true); B.you.pveTurns = B.ai.pveTurns = 1
    q.refill(B.you); q.refill(B.ai); B.you.rngS = seed; B.ai.rngS = seed * 7 + 13
    const order = seed % 2 ? ['you', 'ai'] : ['ai', 'you']
    for (let t = 1; t <= 40; t++) for (const who of order) {
      const me = B[who], foe = B[who === 'you' ? 'ai' : 'you']
      R.beginTurnSide(me); q.refill(me)
      try { q.planPveTurn(B, who) } catch (e) { return { err: e.message } }
      if (q.act(foe).ko) return { win: who === 'you' }
      if (q.act(me).ko) return { win: who !== 'you' }
    }
    const ha = B.you.team[0].hp / B.you.team[0].max, hb = B.ai.team[0].hp / B.ai.team[0].max
    return { win: ha > hb, timeout: 1 }
  }
  const byR = {}; for (const c of ALL) (byR[c.r] ||= []).push(c)
  const panel = r => { const L = byR[r] || []; const step = Math.max(1, Math.floor(L.length / panelN)); return L.filter((_, i) => i % step === 0).slice(0, panelN) }
  const out = {}, errs = {}
  for (const c of ALL) {
    if (only.length && !only.includes(c.id)) continue
    let w = 0, n = 0
    for (const o of panel(c.r)) { if (o.id === c.id) continue; for (const s of [101, 202]) { for (const flip of [0, 1]) { const r = flip ? fight(o, c, s) : fight(c, o, s); if (r.err) { errs[c.id] = r.err; continue } n++; if (flip ? !r.win : r.win) w++ } } }
    out[c.id] = { r: c.r, name: c.name + ' · ' + (c.ver || ''), ovr: c.ovr, win: n ? Math.round(w / n * 100) : null }
  }
  fs.writeFileSync('tools/old-bench.json', JSON.stringify(out))
  for (const r of 'CURELMX') { const L = Object.values(out).filter(x => x.r === r).sort((a, b) => b.win - a.win); if (!L.length) continue
    const avg = Math.round(L.reduce((n, x) => n + x.win, 0) / L.length)
    console.log(`\n== ${r} (${L.length} cards, avg ${avg}%)  top:`, L.slice(0, 6).map(x => x.name + ' ' + x.win + '%').join(' | '), '\n   bottom:', L.slice(-4).map(x => x.name + ' ' + x.win + '%').join(' | ')) }
  console.log('\nerrors:', Object.keys(errs).length, Object.entries(errs).slice(0, 5))
  fs.rmSync(dir, { recursive: true, force: true })
})().catch(e => { console.error(e); process.exitCode = 1 })
