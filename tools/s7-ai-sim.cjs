// AI quality sim: mirror matches, counts combos per side and win rate of NEW vs OLD brain.  node tools/s7-ai-sim.cjs
const fs = require('fs'), path = require('path'), os = require('os')
;(async () => {
  const root = process.cwd(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aut-ai-'))
  fs.cpSync(path.join(root, 'js'), path.join(dir, 'js'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}')
  fs.appendFileSync(path.join(dir, 'js/battle.js'), '\nexport const QA = { newSide, planPveTurn, nextAlive, refill, applyLeader, applyAuras, applyLinks, applyMultiverse, act, alive }')
  global.window = { AUT_NEXT: true, __SIM: true }; global.innerWidth = 1365; global.addEventListener = () => {}
  global.document = { fonts: { load: async () => [] } }; global.localStorage = { getItem: () => null, setItem: () => {} }
  const M = await import('file://' + path.join(dir, 'js/battle.js')), R = await import('file://' + path.join(dir, 'js/pve-turns.js')), q = M.QA
  const NEXT = JSON.parse(fs.readFileSync('cards-list.json')).filter(c => c.next && c.r && c.r !== 'X')
  const byId = id => NEXT.find(x => x.id === id)
  const teams = []; for (let i = 0; i < +(process.env.NT || 40); i++) { const r = (i * 7919) % NEXT.length; teams.push([0, 1, 2].map(k => NEXT[(r + k * 37 + i) % NEXT.length].id)) }
  function battle(t1, t2, seed, st) {
    const B = { you: q.newSide(t1.map(byId)), ai: q.newSide(t2.map(byId)), turn: 1 }
    R.installTurnSide(B.you, true); R.installTurnSide(B.ai)
    for (const s of [B.you, B.ai]) { q.applyLeader(s); q.applyAuras(s, 3); q.applyLinks(s); q.applyMultiverse(s); s.kiBonus = 0; s.pveTurns = 1 }
    q.refill(B.you); q.refill(B.ai); B.you.rngS = seed; B.ai.rngS = seed * 7 + 13
    for (let t = 1; t <= 60; t++) for (const who of ['you', 'ai']) {
      const me = B[who], foe = B[who === 'you' ? 'ai' : 'you']
      R.beginTurnSide(me); me.ki = me.ki + (me.pveTurns <= 1 ? 0 : 3); q.refill(me)
      let guard = 0; while (guard++ < 12) { const ev = q.planPveTurn(B, who); if (!ev.length) break; for (const e of ev) { if (e.combo) st[who].c++; if (e.art) st[who].cards++ } if (q.act(foe).ko || q.act(me).ko) break }
      if (q.act(foe).ko && !q.nextAlive(foe)) return who
      if (q.act(me).ko) q.nextAlive(me)
    }
    return 'draw'
  }
  for (const mode of (process.env.MODES || 'none,ai,you').split(',')) {
    window.__s7v1 = mode === 'none' ? null : mode; window.__gv = process.env.GV ? +process.env.GV : null; window.__kiv = process.env.KIV ? +process.env.KIV : null; window.__kivWho = 'you'; window.__cb = process.env.CB ? +process.env.CB : null; window.__cbWho = 'you'
    const st = { you: { c: 0, cards: 0 }, ai: { c: 0, cards: 0 } }, w = { you: 0, ai: 0, draw: 0 }
    for (let i = 0; i < teams.length; i++) for (const sw of [0, 1]) { const a = teams[i], b = teams[(i + 11) % teams.length]; w[battle(sw ? b : a, sw ? a : b, i * 31 + sw + 1, st)]++ }
    console.log((mode === 'none' ? 'both NEW ' : 'V1=' + mode).padEnd(9), 'wins you/ai/draw', w.you, w.ai, w.draw, '| combos/100 cards you', (100 * st.you.c / Math.max(1, st.you.cards)).toFixed(1), 'ai', (100 * st.ai.c / Math.max(1, st.ai.cards)).toFixed(1))
  }
})()
