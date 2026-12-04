// Seven Stars signature Ultimates: fires each Mythic's Ultimate against the same control
// target and reports what it actually did. Node: node tools/s7-ults.cjs
const fs = require('fs'), path = require('path'), os = require('os')
;(async () => {
  const root = process.cwd(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aut-ult-'))
  fs.cpSync(path.join(root, 'js'), path.join(dir, 'js'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}')
  fs.appendFileSync(path.join(dir, 'js/battle.js'),
    '\nexport const QA = { fighter, newSide, ultimate, applyLeader, applyAuras, applyLinks, applyMultiverse, act, alive, GAUGE_MAX }')
  global.window = { AUT_NEXT: true, __SIM: true }
  global.innerWidth = 1365; global.addEventListener = () => {}
  global.document = { fonts: { load: async () => [] } }
  global.localStorage = { getItem: () => null, setItem: () => {} }

  const B0 = await import('file://' + path.join(dir, 'js/battle.js'))
  const R = await import('file://' + path.join(dir, 'js/pve-turns.js'))
  const q = B0.QA
  const cards = JSON.parse(fs.readFileSync('cards-list.json')).filter(c => c.next)
  const byId = id => cards.find(x => x.id === id)
  // control target: three identical Sparkings, so every row is comparable
  const FOE = ['nx_tien', 'nx_tien', 'nx_tien'].map(byId).filter(Boolean)
  const foeIds = FOE.length === 3 ? FOE : cards.filter(c => c.r === 'L').slice(0, 1).flatMap(c => [c, c, c])

  function fire(card, { selfHp = 1, foeHp = 1 } = {}) {
    const mate = cards.filter(c => c.r === 'L')[0]
    const B = { you: q.newSide([card, mate, mate]), ai: q.newSide(foeIds), turn: 3, over: false }
    R.installTurnSide(B.you, true); R.installTurnSide(B.ai)
    for (const s of [B.you, B.ai]) { q.applyLeader(s); q.applyAuras(s, 3); q.applyLinks(s); q.applyMultiverse(s) }
    const a = q.act(B.you), d = q.act(B.ai)
    a.hp = Math.round(a.max * selfHp)
    for (const f of B.ai.team) f.hp = Math.round(f.max * foeHp)
    B.you.gauge = q.GAUGE_MAX; B.you.ki = 8; B.you.pveUlt = false; B.you.pveTurns = 3
    const before = { hp: a.hp, ki: B.you.ki }
    const ev = q.ultimate(B, 'you')
    if (!ev) return null
    // count the hits, not the HP delta: HP delta silently drops overkill and makes an
    // execution Ultimate look weaker the better it is doing
    const dmg = B.ai.team.map(f => ev.hits.filter(h => h.t === f).reduce((n, h) => n + (h.dmg || 0), 0))
    return {
      dmg,
      kos: B.ai.team.filter(f => f.ko).length,
      selfHeal: a.hp - before.hp,
      energy: B.you.ki - (before.ki - 5),
      gauge: B.you.gauge,
      // total the event's hits directly: identical cards can share a fighter object, so
      // bucketing hits per team member over-counts
      total: ev.hits.reduce((n, h) => n + (h.dmg || 0), 0),
    }
  }

  const MY = cards.filter(c => c.r === 'M' && c.pas && c.pas.e && c.pas.e.s7Ult)
  console.log('target: 3x ' + foeIds[0].name + ' (' + foeIds[0].ovr + ' OVR), each ' + q.newSide(foeIds).team[0].max.toLocaleString() + ' HP\n')
  const pad = (s, n) => String(s).padEnd(n)
  console.log(pad('CARD', 20) + pad('SIGNATURE', 26) + pad('DAMAGE (active/bench)', 30) + 'EXTRA')
  // crits make a single firing swing by 40%+, so every number here is a mean over many
  const RUNS = +process.argv[2] || 400
  const avg = (card, opt) => {
    const rs = []; for (let i = 0; i < RUNS; i++) { const r = fire(card, opt); if (r) rs.push(r) }
    if (!rs.length) return null
    const m = k => rs.reduce((n, r) => n + r[k], 0) / rs.length
    return { dmg: rs[0].dmg.map((_, i) => Math.round(rs.reduce((n, r) => n + r.dmg[i], 0) / rs.length)),
      total: Math.round(m('total')), kos: m('kos'), selfHeal: Math.round(m('selfHeal')),
      energy: Math.round(m('energy')), gauge: Math.round(m('gauge')) }
  }
  for (const c of MY) {
    // a card that heals itself has to be hurt first or the heal silently caps at full
    const r = avg(c, { selfHp: c.pas.e.s7Ult === 'buu' ? .5 : 1 })
    if (!r) { console.log(pad(c.name, 20) + 'no ultimate fired'); continue }
    const extra = [r.kos >= .5 ? Math.round(r.kos * 10) / 10 + ' KO' : '', r.selfHeal > 0 ? '+' + r.selfHeal.toLocaleString() + ' HP' : '',
      r.energy > 0 ? '+' + r.energy + ' energy' : '', r.gauge > 0 ? '+' + r.gauge + '% gauge' : ''].filter(Boolean).join(', ')
    console.log(pad(c.name.slice(0, 18), 20) + pad(c.mv, 26) +
      pad(r.dmg.map(n => n.toLocaleString()).join(' / ') + '  = ' + r.total.toLocaleString(), 30) + (extra || '-'))
  }
  // the two conditional ones: show the swing across the range they scale on
  console.log('\nscaling:')
  const gohan = MY.find(c => c.pas.e.s7Ult === 'gohan'), trunks = MY.find(c => c.pas.e.s7Ult === 'trunks')
  if (gohan) for (const hp of [1, .6, .25]) console.log('  GOHAN at ' + Math.round(hp * 100) + '% own HP: ' + avg(gohan, { selfHp: hp }).total.toLocaleString())
  if (trunks) for (const hp of [1, .5, .2]) console.log('  TRUNKS vs target at ' + Math.round(hp * 100) + '% HP: ' + fire(trunks, { foeHp: hp }).total.toLocaleString())
  fs.rmSync(dir, { recursive: true, force: true })
})()
