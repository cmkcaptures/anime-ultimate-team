// node tools/top-sim.mjs [runs] [diff] -- win/placement rates for squads in the Tournament of Power mode
import fs from 'fs'
const T = await import('../js/top-core.js')
const C = JSON.parse(fs.readFileSync('cards-list.json', 'utf8')).filter(c => c.next), byId = id => C.find(c => c.id === id)
const runs = +(process.argv[2] || 200), diff = +(process.argv[3] || 1)
const SQ = { 'SUPREMES (Vegito/Gogeta/Gohan)': ['nx_vegito_super', 'nx_gogeta_super', 'nx_gohan_ultimate'], 'DAIMA': ['nx_goku_ssj4_daima', 'nx_vegeta_ssj3_daima', 'nx_panzy'],
  'MUI/UI/17': ['nx_goku_mui', 'nx_goku_ui_sign', 'nx_android17_top'], 'MID (SSJ2 Gohan/Goku+Vegeta/SSJ Goku)': ['nx_gohan_ssj2', 'nx_goku_vegeta_buu', 'nx_goku_ssj_rage'], 'STARTER': ['nx_goku_saiyan', 'nx_vegeta_saiyan', 'nx_piccolo_saiyan'] }
for (const [n, ids] of Object.entries(SQ)) {
  const pl = [0, 0, 0, 0, 0]; let rnds = 0
  for (let i = 0; i < runs; i++) {
    const s = T.newRun(ids.map(byId), byId, i * 7919 + 1, diff)
    while (!s.over) {
      T.startRound(s); T.rollEvent(s)
      const m = T.autoPlayer(s); if (m.guard) T.guard(s, s.U[0]); else if (m.T) T.hit(s, s.U[0], m.T, m.kind)
      T.checkEnd(s); while (s.pendingPerk > 0) T.applyPerk(s, T.perkChoices(s)[0].id)
      if (!s.over) T.aiPhase(s); while (s.pendingPerk > 0 && !s.U[0].erased) T.applyPerk(s, T.perkChoices(s)[0].id)
      T.endRound(s)
    }
    pl[s.place]++; rnds += s.round
  }
  console.log(n.padEnd(40), 'win', (pl[1] / runs * 100).toFixed(0) + '%', ' 2nd', (pl[2] / runs * 100).toFixed(0) + '%', ' 3rd', (pl[3] / runs * 100).toFixed(0) + '%', ' 4th', (pl[4] / runs * 100).toFixed(0) + '%', ' rounds', (rnds / runs).toFixed(1))
}
