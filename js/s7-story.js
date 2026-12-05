// Seven Stars story ladder: four sagas, each ending on its hardest fight.
// `floor` drives the enemy scaling in baselineTurnEnemies (HP x1.12 at floor 1 up to x1.47 at 12+,
// plus +10% attack and +6% defence across that range), so it is the main difficulty dial.
// A one-enemy stage gets double HP from the same function, which is what makes the duels work.
// `ult` gives the enemy a head start on their Ultimate gauge. Tuned with tools/s7-balance.cjs.
export const S7_SAGAS = [
  {
    id: 'saiyan', name: 'SAIYAN SAGA', sub: "They came for the Dragon Balls",
    stages: [
      { n: 1, name: "Saibamen Ambush", floor: 1, hp: 1.02, atk: 1, team: ["nx_saibamen", "nx_saibamen", "nx_saibamen"] },
      { n: 2, name: "The Scout Dies First", floor: 2, hp: 0.96, atk: 1.02, team: ["nx_saibamen", "nx_saibamen", "nx_nappa"] },
      { n: 3, name: "Nappa Rampages", floor: 3, hp: 0.85, atk: 1.05, team: ["nx_nappa", "nx_saibamen", "nx_cui"] },
      { n: 4, name: "The Prince Steps In", floor: 4, hp: 0.91, atk: 1.08, team: ["nx_vegeta_saiyan", "nx_nappa", "nx_saibamen"] },
      { n: 5, name: "Moonlight", floor: 6, hp: 0.92, atk: 1.12, ult: 30, boss: true, team: ["nx_great_ape_vegeta", "nx_vegeta_saiyan", "nx_nappa"] },
    ],
  },
  {
    id: 'frieza', name: 'FRIEZA SAGA', sub: "Namek is burning",
    stages: [
      { n: 1, name: "Frieza Force Patrol", floor: 3, hp: 1.21, atk: 1.1, team: ["nx_cui", "nx_dodoria", "nx_zarbon"] },
      { n: 2, name: "Dodoria's Hunt", floor: 4, hp: 1.27, atk: 1.13, team: ["nx_dodoria", "nx_cui", "nx_zarbon"] },
      { n: 3, name: "Zarbon's Transformation", floor: 5, hp: 1.14, atk: 1.16, team: ["nx_zarbon", "nx_dodoria", "nx_cui"] },
      { n: 4, name: "The Ginyu Force", floor: 6, hp: 1.29, atk: 1.19, team: ["nx_ginyu_force", "nx_zarbon", "nx_cui"] },
      { n: 5, name: "First Form", floor: 7, hp: 0.96, atk: 1.22, team: ["nx_frieza_1st", "nx_ginyu_force", "nx_zarbon"] },
      { n: 6, name: "Emperor of the Universe", floor: 9, hp: 0.99, atk: 1.27, ult: 40, boss: true, team: ["nx_frieza_final", "nx_frieza_1st", "nx_ginyu_force"] },
    ],
  },
  {
    id: 'cell', name: 'ANDROID & CELL SAGA', sub: "A future that already lost",
    stages: [
      { n: 1, name: "Red Ribbon Revived", floor: 5, hp: 1.15, atk: 1.22, team: ["nx_android16", "nx_cell_1st", "nx_vegeta_ssj"] },
      { n: 2, name: "The Twins", floor: 7, hp: 1.05, atk: 1.26, team: ["nx_android17_18", "nx_android16", "nx_vegeta_ssj"] },
      { n: 3, name: "Something Is Hunting Them", floor: 8, hp: 1.02, atk: 1.29, team: ["nx_cell_1st", "nx_android16", "nx_goku_ssj"] },
      { n: 4, name: "Absorption", floor: 9, hp: 0.94, atk: 1.32, team: ["nx_cell_1st", "nx_android17_18", "nx_android16"] },
      { n: 5, name: "The Cell Games", floor: 11, hp: 1.12, atk: 1.38, ult: 40, boss: true, team: ["nx_android17_18", "nx_cell_1st", "nx_android16"] },
    ],
  },
  {
    id: 'buu', name: 'BUU SAGA', sub: "Something older than all of it",
    stages: [
      { n: 1, name: "The Demon King", floor: 7, hp: 1.14, atk: 1.34, team: ["nx_dabura", "nx_vegeta_ssj", "nx_cell_1st"] },
      { n: 2, name: "Majin Awakened", floor: 9, hp: 0.99, atk: 1.38, team: ["nx_fat_buu", "nx_dabura", "nx_vegeta_ssj"] },
      { n: 3, name: "Malice Incarnate", floor: 10, hp: 0.84, atk: 1.42, team: ["nx_super_buu", "nx_fat_buu", "nx_dabura"] },
      { n: 4, name: "He Took Gohan", floor: 11, hp: 0.78, atk: 1.46, ult: 30, team: ["nx_super_buu", "nx_fat_buu", "nx_dabura"] },
      // This stage has been retuned twice and is sensitive: all three Buus are Mythics, so their
      // signature Ultimates carry it, and the team is all-purple, so a squad that brings yellow
      // counters the whole boss. That counter is deliberate - it is the one fight where picking
      // colours on purpose is the difference - but it means the HP dial is steep here.
      // Measured: 0.94 -> 100%, 1.02 -> 93%, 1.08 -> 73%, 1.15 -> 43%, 1.35 -> 0%.
      { n: 5, name: "Pure Evil", floor: 14, hp: 0.81, atk: 1.55, ult: 50, boss: true, team: ["nx_kid_buu", "nx_super_buu", "nx_fat_buu"] },
    ],
  },
  {
    // Dragon Ball Super: Battle of Gods + Resurrection 'F'. Every stage's first clear recruits one
    // story-only fighter (reward); hp from tools/s7-story-tune.cjs super. Those cards are never in banners or the shop (src: 'story').
    id: 'super', arena: 'buu', name: 'DRAGON BALL SUPER', sub: "Gods walk among Saiyans",
    stages: [
      { n: 1, name: "The Angel Watches", floor: 14, hp: 0.72, atk: 1.55, reward: "nx_whis", team: ["nx_whis", "nx_super_buu", "nx_fat_buu"] },
      { n: 2, name: "Born of Five Saiyans", floor: 15, hp: 0.52, atk: 1.6, reward: "nx_goku_ssjg", team: ["nx_goku_ssjg", "nx_whis", "nx_kid_buu"] },
      { n: 3, name: "Wrath of the Destroyer", floor: 16, hp: 0.63, atk: 1.65, ult: 40, boss: true, reward: "nx_beerus", team: ["nx_beerus", "nx_whis", "nx_goku_ssjg"] },
      { n: 4, name: "Frieza Returns", floor: 16, hp: 0.6, atk: 1.65, reward: "nx_vegeta_ssjb", team: ["nx_frieza_final", "nx_ginyu_force", "nx_frieza_1st"] },
      { n: 5, name: "Golden Terror", floor: 17, hp: 0.76, atk: 1.7, reward: "nx_goku_ssjb", team: ["nx_golden_frieza", "nx_frieza_final", "nx_ginyu_force"] },
      { n: 6, name: "Resurrection 'F'", floor: 18, hp: 0.62, atk: 1.75, ult: 50, boss: true, reward: "nx_golden_frieza", team: ["nx_golden_frieza", "nx_vegeta_ssjb", "nx_goku_ssjb"] },
    ],
  },
]

export const S7_STORY_KEY = 'aut-next-story-v1'
export const stageId = (saga, st) => saga.id + '-' + st.n
// one flat ladder: a saga opens once the saga before it is cleared
// progress lives in the account save (profile.s7story) so it follows you across devices; localStorage is a fallback/mirror
const prof = () => window.AUT_ENGINE && window.AUT_ENGINE.save && window.AUT_ENGINE.save.profile
export function storyProgress() {
  let l = {}; try { l = JSON.parse(localStorage.getItem(S7_STORY_KEY)) || {} } catch { }
  const P = prof(), c = (P && P.s7story) || {}, p = { ...l, ...c }
  if (P && Object.keys(p).length > Object.keys(c).length) { P.s7story = p; window.AUT_ENGINE.persist && window.AUT_ENGINE.persist() }
  return p
}
export function clearStage(id) {
  const p = storyProgress(); p[id] = true
  try { localStorage.setItem(S7_STORY_KEY, JSON.stringify(p)) } catch { }
  const P = prof(); if (P) { P.s7story = p; window.AUT_ENGINE.persist && window.AUT_ENGINE.persist(true) }
  return p
}
export function sagaCleared(saga, p = storyProgress()) { return saga.stages.every(st => p[stageId(saga, st)]) }
export function sagaOpen(i, p = storyProgress()) { return i === 0 || sagaCleared(S7_SAGAS[i - 1], p) }
// stages unlock in order inside a saga
export function stageOpen(saga, idx, p = storyProgress()) { return idx === 0 || !!p[stageId(saga, saga.stages[idx - 1])] }
