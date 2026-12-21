// Ultra Zone tuner. For each stage: best Part 1 squad vs best Part 2 / ascended squad that both meet the stage's team rule
// (picked by tier rank), then the enemy-HP multiplier each still beats (>50% of runs).
// Goal: stage hp sits below the P2 threshold and above the P1 one.   node tools/s7-ultra-tune.cjs [zoneId] [runs]
const fs = require('fs'), path = require('path'), os = require('os')
;(async () => {
  const root = process.cwd(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aut-uz-'))
  fs.cpSync(path.join(root, 'js'), path.join(dir, 'js'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}')
  fs.appendFileSync(path.join(dir, 'js/battle.js'), '\nexport const QA = { newSide, planPveTurn, nextAlive, refill, applyLeader, applyAuras, applyLinks, applyMultiverse, act, alive }')
  global.window = { AUT_NEXT: true, __SIM: true }; global.innerWidth = 1365; global.addEventListener = () => {}
  global.document = { fonts: { load: async () => [] } }; global.localStorage = { getItem: () => null, setItem: () => {} }
  const M = await import('file://' + path.join(dir, 'js/battle.js')), R = await import('file://' + path.join(dir, 'js/pve-turns.js')), q = M.QA
  const ALL = JSON.parse(fs.readFileSync('cards-list.json')).filter(c => c.next && c.r)
  // ascended versions count as Part 2 power
  const asc = ALL.filter(c => c.zenkai).map(c => { const z = c.zenkai, x = JSON.parse(JSON.stringify(c)); x.id += '_asc'; x.key = x.id; x.asc = 1; x.st = x.st.map(v => Math.round(v * 1.06))
    const e = x.pas.e = x.pas.e || {}; for (const k in z.e || {}) e[k] = typeof z.e[k] === 'number' ? (e[k] || 0) + z.e[k] : z.e[k]; if (z.s7k) e.s7k = { ...(e.s7k || {}), ...z.s7k }; return x })
  const POOL = [...ALL, ...asc], byId = id => POOL.find(x => x.id === id)
  const src = fs.readFileSync('js/engine.js', 'utf8'), a = src.indexOf('const S7_DEADZONES = '), b = src.indexOf('\nconst ULTRA_SHOP')
  const ZONES = eval(src.slice(a + 'const S7_DEADZONES = '.length, b)), Z = ZONES.find(z => z.id === (process.argv[2] || 's7uz1'))
  const okRule = (c, only, used) => { if (!only) return true; const k = (c.cls || '').toUpperCase()
    if (only.noR && only.noR.includes(c.r)) return false; if (only.noCls && only.noCls.includes(k)) return false; if (only.cls && !only.cls.includes(k)) return false
    if (only.tags && !(c.cat || []).some(t => only.tags.includes(t))) return false; if (only.noTags && (c.cat || []).some(t => only.noTags.includes(t))) return false; if (only.fresh && used.has(c.id.replace(/_asc$/, ''))) return false; return true }
  const rank = c => (c.asc ? (byId(c.id.replace(/_asc$/, '')).tierRank || 999) - 25 : c.tierRank || 999)
  function fight(you, st, hp, seed) {
    const B = { you: q.newSide(you), ai: q.newSide(st.enemy.map(byId)), turn: 1 }
    R.installTurnSide(B.you, true); R.installTurnSide(B.ai)
    const rules = Object.assign({ weakTo: st.weak, weakB: st.weakB, resist: st.resist }, ...st.rules.map(r => r[2]))
    for (const f of B.ai.team) { f.pe = { ...(f.pe || {}), ...rules, dmg: ((f.pe || {}).dmg || 0) + (rules.dmg || 0) }; if (rules.endure) f.endure = (f.endure || 0) + rules.endure; if (rules.shield) f.shieldHp = 0; f.deadZoneEnemy = true
      for (const k of ['regen', 'teamHeal', 's7heal', 'koHeal', 'drain', 'bigHitHeal', 'ultHeal']) delete f.pe[k] }
    q.applyLeader(B.you); q.applyLeader(B.ai); q.applyAuras(B.you, 3); q.applyAuras(B.ai, 5); q.applyLinks(B.you); q.applyLinks(B.ai); q.applyMultiverse(B.you); q.applyMultiverse(B.ai)
    B.you.kiBonus = B.ai.kiBonus = 0; B.you.pveTurns = 1; B.ai.pveTurns = 1
    R.baselineTurnEnemies(B.ai, { pveFloor: st.n, rules }); M.s7StageScale(B.ai, { hp, atk: st.atk })
    if (rules.shield) for (const f of B.ai.team) f.shieldHp = Math.round(f.max * rules.shield / 100)
    for (const f of B.ai.team) if (f.card.id === st.boss) f.s7hitCap = st.cap ?? Z.cap ?? .2
    B.ai.ki += 1; q.refill(B.you); q.refill(B.ai); B.you.rngS = seed; B.ai.rngS = seed * 7 + 13
    for (let t = 1; t <= 60; t++) for (const who of ['you', 'ai']) {
      const me = B[who], foe = B[who === 'you' ? 'ai' : 'you']
      R.beginTurnSide(me); me.ki = me.ki + (me.pveTurns <= 1 ? 0 : 3); q.refill(me); q.planPveTurn(B, who)
      if (q.act(foe).ko && !q.nextAlive(foe)) return who === 'you'
      if (q.act(me).ko && !q.nextAlive(me)) return false
    }
    return false
  }
  const RUNS = +(process.argv[3] || 8)
  const win = (sq, st, hp) => { let w = 0; for (let i = 1; i <= RUNS; i++) if (fight(sq, st, hp, i * 101)) w++; return w / RUNS >= .5 }
  const thr = (sq, st) => { let lo = Math.log(.05), hi = Math.log(40); if (!win(sq, st, Math.exp(lo))) return 0; if (win(sq, st, Math.exp(hi))) return 40
    for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2; if (win(sq, st, Math.exp(m))) lo = m; else hi = m } return Math.exp(lo) }
  const used = new Set()
  console.log('stage'.padEnd(26), 'hp now', ' P1 beats', ' P2 beats', ' -> verdict')
  for (const st of Z.stages) {
    const ok = c => c.id !== st.boss && okRule(c, st.only, used)
    const p1 = ALL.filter(c => !c.p2 && ok(c)).sort((x, y) => rank(x) - rank(y)).slice(0, 3)
    const p2 = POOL.filter(c => (c.p2 || c.asc) && ok(c)).filter((c, i, A) => !A.some(o => o !== c && o.id.replace(/_asc$/, '') === c.id.replace(/_asc$/, '') && o.asc && !c.asc)).sort((x, y) => rank(x) - rank(y)).slice(0, 3)
    p2.forEach(c => used.add(c.id.replace(/_asc$/, '')))
    const t1 = p1.length ? thr(p1, st) : 0, t2 = p2.length ? thr(p2, st) : 0
    const verdict = t2 > st.hp && t1 < st.hp ? 'OK' : t2 <= st.hp ? 'TOO HARD for P2' : 'P1 CAN WIN'
    console.log(('UZ-' + st.n + ' ' + st.name).padEnd(26), String(st.hp).padStart(6), t1.toFixed(2).padStart(9), t2.toFixed(2).padStart(9), ' ', verdict, ' suggest hp', (Math.sqrt(Math.max(t1, .05) * Math.max(t2, .05))).toFixed(2))
    console.log('   P1:', p1.map(c => c.id).join(', '), '\n   P2:', p2.map(c => c.id).join(', '))
  }
  fs.rmSync(dir, { recursive: true, force: true })
})().catch(e => { console.error(e); process.exitCode = 1 })
