// Re-rank every Seven Stars card: benches all cards in parallel (s7-card-bench.cjs) and writes
// tier / tierRank / tierScore into cards-list.json. Run after adding or rebalancing cards:  node tools/s7-tierlist.cjs
const { execFile } = require('child_process'), fs = require('fs'), path = require('path')
const F = path.join(__dirname, '..', 'cards-list.json'), A = JSON.parse(fs.readFileSync(F, 'utf8'))
const ids = A.filter(c => c.next && c.r).map(c => c.id), N = 8, parts = Array.from({ length: N }, (_, i) => ids.filter((_, j) => j % N === i))
const TIERS = [[2.5, 'SS'], [1.6, 'S'], [1.15, 'A'], [0.85, 'B'], [0.6, 'C'], [0, 'D']]
Promise.all(parts.map(p => new Promise(res => execFile('node', [path.join(__dirname, 's7-card-bench.cjs'), ...p], { maxBuffer: 1e7 }, (e, out) => res(out || '')))))
  .then(outs => {
    const sc = {}; for (const l of outs.join('\n').split('\n')) { const m = l.match(/^(\S+)\s+th x([\d.]+)/); if (m) sc[m[1]] = +m[2] }
    const order = Object.keys(sc).sort((a, b) => sc[b] - sc[a])
    for (const c of A) if (sc[c.id] != null) { c.tierScore = sc[c.id]; c.tierRank = order.indexOf(c.id) + 1; c.tier = TIERS.find(([t]) => sc[c.id] >= t)[1] }
    fs.writeFileSync(F, JSON.stringify(A)); console.log('ranked', order.length, '· top:', order.slice(0, 5).join(', '))
  })
