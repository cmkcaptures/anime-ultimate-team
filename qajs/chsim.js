(async () => {
  await new Promise(r => setTimeout(r, 4000));
  [...document.querySelectorAll('button')].find(b => /GOT IT/.test(b.textContent))?.click()
  const { CHRONICLES, BOSS_AB } = await import('./chronicle.js?v=chr3')
  const L = await (await fetch('cards-list.json?x=' + Date.now())).json(), K = id => L.find(c => c.id === id).key
  const TEAM = ['boruto_two_blue_vortex', 'shanks_divine_departure', 'kokushibo_moon_eyes', 'goku_jiren_mui_clash', 'gogeta_blue_soul_punisher', 'gohan_ultimate_awakened'].map(K)
  const run = (C, nid, N) => new Promise(res => {
    document.querySelectorAll('#arena, .arena, .ar-ov').forEach(x => x.remove())
    const t = setTimeout(() => res({ won: null }), 60000)
    window.__simDone = (won, B) => { clearTimeout(t); res({ won, turns: B.turn, lost: B.you.team.filter(f => f.ko).length, bossHp: Math.round(B.ai.team.reduce((a, f) => a + Math.max(0, f.hp), 0) / B.ai.team.reduce((a, f) => a + f.max, 0) * 100) }) }
    try { window.__startBattle({ mode: 'chronicle', id: 'chron:' + C.id + ':' + nid, label: 'CB', name: N.name, level: 5, boost: N.boost, team: window.__campTeam(N.enemy), playerTeam: TEAM, rules: N.rules || {}, encounter: N.encounter, bossAb: N.bossAb ? { id: N.bossAb, ...BOSS_AB[N.bossAb] } : null, youRules: N.youRules || null, chronicle: { id: C.id, node: nid } }) } catch (e) { clearTimeout(t); return res({ err: e.message }) }
    setTimeout(() => { const ab = document.querySelector('.ar-auto'); if (ab) { ab.click(); ab.click() } }, 50)
  })
  window.__res = []
  for (const C of CHRONICLES.filter(c => ['wci', 'alvarez', 'masters'].includes(c.id))) for (const [nid, N] of Object.entries(C.nodes)) { if (N.type !== 'fight') continue; for (let i = 0; i < 2; i++) { const r = await run(C, nid, N); window.__res.push(C.id + ' ' + nid + ': ' + (r.err ? 'ERR ' + r.err : r.won === true ? 'WIN t' + r.turns + ' lost ' + r.lost : r.won === false ? 'LOSS t' + r.turns + ' boss ' + r.bossHp + '%' : 'TIMEOUT')) } }
  window.__done = 1
})()
