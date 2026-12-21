// Seven Stars tier list, built on the hardest content (Role 35% · Dead Zone 25% · Endless Climb 20% · Team 20%).
//   pass 1: each card alone (no leader skill, plain fillers) vs the hardest Dead Zone bosses + an Endless Climb run
//   pass 2: each card leading its 2 best aura partners (by pass-1 Dead Zone score), leader skill on, vs the same Dead Zones
// Writes tier / tierRank / tierScore (0-10) and tierDZ / tierCL / tierTM letters into cards-list.json.
//   node tools/s7-tierlist.cjs
const { execFile } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os')
const F = path.join(__dirname, '..', 'cards-list.json'), A = JSON.parse(fs.readFileSync(F, 'utf8'))
const W = path.join(__dirname, 's7-tier-worker.cjs'), N = Math.max(4, os.cpus().length - 1)
const cards = A.filter(c => c.next && c.r), ids = cards.map(c => c.id)
const run = (list, env = {}) => Promise.all(Array.from({ length: N }, (_, i) => list.filter((_, j) => j % N === i)).filter(p => p.length).map(p => new Promise(res =>
  execFile('node', [W, ...p], { maxBuffer: 1e8, env: { ...process.env, ...env } }, (e, out, err) => { if (e) console.error(err); res(out || '') }))))
  .then(o => { const r = {}; for (const l of o.join('\n').split('\n')) if (l.startsWith('{')) { const j = JSON.parse(l); r[j.id] = j } return r })
// percentile 0..1, ties share their average rank
const pct = (sc) => { const k = Object.keys(sc).sort((a, b) => sc[a] - sc[b]), out = {}; let i = 0
  while (i < k.length) { let j = i; while (j + 1 < k.length && sc[k[j + 1]] === sc[k[i]]) j++; for (let t = i; t <= j; t++) out[k[t]] = k.length > 1 ? ((i + j) / 2) / (k.length - 1) : 1; i = j + 1 } return out }
const LET = p => p >= .92 ? 'SS' : p >= .77 ? 'S' : p >= .52 ? 'A' : p >= .27 ? 'B' : p >= .1 ? 'C' : 'D'
;(async () => {
  const t0 = Date.now(), p1 = await run(ids); console.log('pass 1 done', ((Date.now() - t0) / 1000 | 0) + 's')
  const by = Object.fromEntries(cards.map(c => [c.id, c])), PART = {}
  for (const c of cards) {
    const cats = (c.cat || []).filter(t => t !== 'Dragon Ball')
    PART[c.id] = cards.filter(o => o.id !== c.id && o.name !== c.name && p1[o.id] && (o.cat || []).some(t => cats.includes(t)))
      .sort((a, b) => p1[b.id].dz - p1[a.id].dz).slice(0, 2).map(o => o.id)
  }
  const pf = path.join(os.tmpdir(), 's7-tier-part.json'); fs.writeFileSync(pf, JSON.stringify(PART))
  const p2 = await run(ids, { MODE: 'team', PART: pf }); console.log('pass 2 done', ((Date.now() - t0) / 1000 | 0) + 's')
  const ok = ids.filter(id => p1[id] && p2[id]), pick = k => Object.fromEntries(ok.map(id => [id, k === 'team' ? p2[id].team : p1[id][k]]))
  const D = pct(pick('dz')), C = pct(pick('climb')), T = pct(pick('team'))
  // ROLE: how well the card does its own job, graded only against cards of the same type
  const grp = c => { const k = (c.cls || '').toUpperCase(); return ['DEFENSE', 'TANK'].includes(k) ? 'DEF' : k === 'SUPPORT' ? 'SUP' : ['ALL AROUND', 'BALANCE'].includes(k) ? 'ALL' : 'ATK' }
  const RL = {}, RK = {}
  for (const g of ['ATK', 'DEF', 'SUP', 'ALL']) { const m = ok.filter(id => grp(by[id]) === g); if (!m.length) continue
    const pg = k => pct(Object.fromEntries(m.map(id => [id, k === 'sup' || k === 'dis' ? p2[id][k] : p1[id][k]])))
    if (g === 'ATK') { const a = pg('atk'); for (const id of m) { RL[id] = a[id]; RK[id] = 'DAMAGE' } }
    if (g === 'DEF') { const a = pg('tank'); for (const id of m) { RL[id] = a[id]; RK[id] = 'TANKING' } }
    if (g === 'ALL') { const a = pg('atk'), t = pg('tank'); for (const id of m) { RL[id] = (a[id] + t[id]) / 2; RK[id] = 'DAMAGE + TANKING' } }
    if (g === 'SUP') { const su = pg('sup'), di = pg('dis'); for (const id of m) { RL[id] = Math.max(su[id], di[id]); RK[id] = su[id] >= di[id] ? 'SUPPORT' : 'DISRUPTION' } } }
  const fin = Object.fromEntries(ok.map(id => [id, .35 * RL[id] + .25 * D[id] + .2 * C[id] + .2 * T[id]])), FP = pct(fin)
  const order = ok.sort((a, b) => fin[b] - fin[a])
  for (const c of A) if (fin[c.id] != null) Object.assign(c, { tierScore: +(fin[c.id] * 10).toFixed(2), tierRank: order.indexOf(c.id) + 1, tier: LET(FP[c.id]), tierDZ: LET(D[c.id]), tierCL: LET(C[c.id]), tierTM: LET(T[c.id]), tierRL: LET(RL[c.id]), tierRole: RK[c.id], tierTeam: PART[c.id] })
  fs.writeFileSync(F, JSON.stringify(A))
  console.log('ranked', order.length)
  for (const id of order.slice(0, 25)) { const c = by[id]; console.log(String(c.tierRank).padStart(3), c.tier.padEnd(2), c.tierScore.toFixed(2), id.padEnd(26), 'DZ', c.tierDZ.padEnd(2), 'CL', c.tierCL.padEnd(2), 'TM', c.tierTM.padEnd(2), 'RL', c.tierRL.padEnd(2), (c.tierRole || '').padEnd(16), 'dz', p1[id].dz.toFixed(2), 'climb', p1[id].climb.toFixed(1), 'team', p2[id].team.toFixed(2)) }
})()
