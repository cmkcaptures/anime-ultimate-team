// A/B test for the Seven Stars battle brain: random mirrored 3v3 squads, new brain vs old brain.
//   node tools/s7-brain-ab.cjs [fights]
const fs = require('fs'), path = require('path'), os = require('os')
;(async () => {
  const root = process.cwd(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aut-ab-'))
  fs.cpSync(path.join(root, 'js'), path.join(dir, 'js'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}')
  fs.appendFileSync(path.join(dir, 'js/battle.js'), '\nexport const QA = { newSide, planPveTurn, nextAlive, refill, applyLeader, applyAuras, applyLinks, applyMultiverse, act, alive }')
  global.window = { AUT_NEXT: true, __SIM: true }
  global.innerWidth = 1365; global.addEventListener = () => {}
  global.document = { fonts: { load: async () => [] } }
  global.localStorage = { getItem: () => null, setItem: () => {} }
  const M = await import('file://' + path.join(dir, 'js/battle.js')), R = await import('file://' + path.join(dir, 'js/pve-turns.js')), q = M.QA
  const NEXT = JSON.parse(fs.readFileSync('cards-list.json')).filter(c => c.next && c.r !== 'X')
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  const pick = () => { const t = []; while (t.length < 3) { const c = NEXT[Math.floor(rnd() * NEXT.length)]; if (!t.includes(c)) t.push(c) } return t }
  function fight(A, Bt, oldSide, seed) {
    window.__s7oldBrain = oldSide
    const B = { you: q.newSide(A), ai: q.newSide(Bt), turn: 1 }
    R.installTurnSide(B.you, true); R.installTurnSide(B.ai, true)
    for (const x of [B.you, B.ai]) { q.applyLeader(x); q.applyAuras(x, 3); q.applyLinks(x); q.applyMultiverse(x); x.kiBonus = 0; x.pveTurns = 1 }
    q.refill(B.you); q.refill(B.ai); B.you.rngS = seed; B.ai.rngS = seed * 7 + 13
    for (let turn = 1; turn <= 60; turn++) for (const who of (turn % 2 ? ['you', 'ai'] : ['ai', 'you'])) {
      const me = B[who], foe = B[who === 'you' ? 'ai' : 'you']
      R.beginTurnSide(me); me.ki = Math.min(10, me.ki + (me.pveTurns <= 1 ? 0 : 3)); q.refill(me)
      q.planPveTurn(B, who)
      if (q.act(foe).ko && !q.nextAlive(foe)) return who
      if (q.act(me).ko) q.nextAlive(me)
    }
    return 'draw'
  }
  const N = +(process.argv[2] || 200); let w = 0, l = 0, d = 0
  for (let i = 0; i < N; i++) { const A = pick(), Bt = pick()
    for (const [x, y] of [[A, Bt], [Bt, A]]) { const r = fight(x, y, 'ai', i * 31 + 1); if (r === 'you') w++; else if (r === 'ai') l++; else d++ } }
  console.log('new brain wins', w, 'old brain wins', l, 'draws', d, '→ new win rate', (100 * w / (w + l)).toFixed(1) + '%')
  fs.rmSync(dir, { recursive: true, force: true })
})()
