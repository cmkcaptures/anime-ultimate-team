// ENDLESS CLIMB: 50 phases in one run. Pure data, shared by the game (seven-stars.js / engine.js) and tools/s7-climb-sim.cjs.
// HP/ATK go through s7StageScale like Dead Zones. Turn limits: 1-15 one turn, 16-40 two, 41-48 three, 49-50 four.
export const CLIMB_N = 50
export const CLIMB_REST = [10, 20, 30, 40]
export const CLIMB_MILE = {
  10: { coins: 60000, gearShards: 1000, label: '60,000 coins · ◈1,000 gear shards' },
  20: { coins: 100000, gearShards: 2000, gear: 'G', label: '100,000 coins · ◈2,000 gear shards · Gold gear' },
  30: { coins: 150000, gearShards: 3000, gear: 'G', label: '150,000 coins · ◈3,000 gear shards · Gold gear' },
  40: { coins: 200000, gearShards: 4000, lgear: 1, label: '200,000 coins · ◈4,000 gear shards · Legendary gear' },
  45: { coins: 250000, lgear: 1, premium: 2, label: '250,000 coins · Legendary gear · 2 Premium Drops' },
  50: { coins: 750000, gearShards: 10000, lgear: 2, premium: 5, title: 'LIMIT BREAKER', label: '750,000 coins · ◈10,000 gear shards · 2 Legendary gear · 5 Premium Drops · title LIMIT BREAKER' },
}
// enemies are hand-picked so each phase reads like a real fight; ids that are missing are skipped at runtime
const P = [
  // 1-15 · ONE TURN · warm-ups
  ['nx_saibamen'], ['nx_nappa'], ['nx_vegeta_saiyan'], ['nx_dodoria'], ['nx_zarbon'],
  ['nx_ginyu_force'], ['nx_frieza_1st'], ['nx_android16'], ['nx_android17_18'], ['nx_cell_1st'],
  ['nx_dabura'], ['nx_frieza_final'], ['nx_cell_perfect'], ['nx_fat_buu'], ['nx_broly_ssj'],
  // 16-40 · TWO TURNS · three-fighter teams
  ['nx_cui', 'nx_dodoria', 'nx_zarbon'], ['nx_android17_18', 'nx_android16', 'nx_cell_1st'], ['nx_cell_perfect', 'nx_cell_absorb', 'nx_android13'],
  ['nx_frieza_100', 'nx_cooler', 'nx_metal_cooler'], ['nx_super_buu', 'nx_dabura', 'nx_babidi'], ['nx_turles', 'nx_king_piccolo', 'nx_cooler'],
  ['nx_janemba', 'nx_hirudegarn_super', 'nx_bojack_unbound'], ['nx_beerus', 'nx_whis', 'nx_champa'], ['nx_golden_frieza', 'nx_frieza_100', 'nx_metal_cooler'],
  ['nx_hit', 'nx_cabba_ssj', 'nx_frost'], ['nx_goku_black', 'nx_zamasu', 'nx_goku_black'], ['nx_jiren_fp', 'nx_toppo', 'nx_dyspo'],
  ['nx_kefla', 'nx_caulifla', 'nx_kale_berserk'], ['nx_broly_fp', 'nx_frieza_golden_top', 'nx_android17_top'], ['nx_omega_shenron', 'nx_syn_shenron', 'nx_nuova_shenron'],
  ['nx_baby_vegeta', 'nx_super17', 'nx_eis_shenron'], ['nx_gomah', 'nx_panzy', 'nx_vegeta_ssj3_daima'], ['nx_cell_max', 'nx_gamma', 'nx_piccolo_orange'],
  ['nx_majin_vegeta', 'nx_kid_buu', 'nx_super_buu_gohan'], ['nx_cooler_ff', 'nx_mecha_frieza', 'nx_golden_frieza'], ['nx_zamasu_merged', 'nx_goku_black', 'nx_zamasu'],
  ['nx_jiren_lb', 'nx_toppo_god', 'nx_dyspo'], ['nx_beerus', 'nx_goku_ssjb', 'nx_vegeta_ssjb'], ['nx_gogeta_ssj4', 'nx_omega_shenron', 'nx_oceanus_shenron'],
  ['nx_gogeta_super', 'nx_zamasu_merged', 'nx_goku_black'],
  // 41-48 · THREE TURNS · Powerful Opponents
  ['nx_cooler_ff', 'nx_frieza_golden_hell', 'nx_mecha_frieza'], ['nx_omega_shenron', 'nx_baby_vegeta', 'nx_super17'], ['nx_jiren_lb', 'nx_toppo_god', 'nx_kefla'],
  ['nx_zamasu_merged', 'nx_goku_black', 'nx_zamasu'], ['nx_broly_fp', 'nx_kefla', 'nx_jiren_fp'], ['nx_cell_max', 'nx_gohan_beast', 'nx_piccolo_orange'],
  ['nx_goku_mui', 'nx_vegeta_ssbe', 'nx_jiren_lb'], ['nx_gogeta_ssj4', 'nx_gogeta_super', 'nx_tag_ssg_gv'],
  // 49-50 · FOUR TURNS · finale
  ['nx_vegito_super'], ['nx_gogeta_blue'],
]
// strike / blast / special immunity (special also blocks Ultimates)
const IMM = { 22: 'strike', 27: 'blast', 31: 'special', 35: 'strike', 38: 'blast', 42: 'special', 44: 'strike', 46: 'blast', 48: 'special' }
const RULE = { 18: ['ENRAGED', { dmg: 20 }], 25: ['EVASIVE', { dodge: 15 }], 29: ['ENRAGED', { dmg: 25 }], 33: ['EVASIVE', { dodge: 20 }], 37: ['ENRAGED', { dmg: 30 }], 41: ['ENRAGED', { dmg: 30 }], 43: ['EVASIVE', { dodge: 20 }], 45: ['ENRAGED', { dmg: 35 }], 47: ['EVASIVE', { dodge: 25 }], 49: ['ENRAGED', { dmg: 40 }], 50: ['ENRAGED', { dmg: 50 }] }
// CLIMB_THR: enemy HP multiplier a fresh, full-HP top-3 squad beats half the time in each phase (tools/s7-climb-sim.cjs THRESH mode).
// Each phase's real HP is THR x a share that rises through the run: early phases are easy stack-builders, late ones need the stacks.
export let CLIMB_THR = [2.75,1.52,1.3,1.59,2.75,2.0,1.31,1.95,1.56,2.41,1.53,1.63,1.11,1.25,1.42,2.28,1.98,1.03,1.72,2.31,1.64,1.09,1.67,1.94,1.88,1.19,0.94,2.28,0.98,0.98,1.19,0.91,0.92,1.2,0.66,0.95,0.97,1.03,0.91,0.72,1.11,0.83,1.42,0.86,1.13,1.0,0.84,0.33,0.72,0.8]
export const CLIMB_TUNE = { atk0: .7, atkG: .008, m1: .35, m15: .45, m40: .55, m48: .6, m50: .7, fixed: null }
const share = n => { const T = CLIMB_TUNE, L = (a, b, x0, x1) => a + (b - a) * (n - x0) / (x1 - x0)
  return n <= 15 ? L(T.m1, T.m15, 1, 15) : n <= 40 ? L(T.m15, T.m40, 15, 40) : n <= 48 ? L(T.m40, T.m48, 40, 48) : L(T.m48, T.m50, 48, 50) }
export function climbPhase(n, has = () => true) {
  const T = CLIMB_TUNE, raw = P[n - 1] || P[P.length - 1]
  let enemy = raw.filter(has); if (!enemy.length) enemy = raw.slice(0, 1)
  const limit = n <= 15 ? 2 : n <= 40 ? 6 : n <= 48 ? 7 : 6
  const hp = T.fixed != null ? T.fixed : +Math.max(.15, (CLIMB_THR ? CLIMB_THR[n - 1] : 1) * share(n)).toFixed(3)
  const atk = +(T.atk0 + T.atkG * (n - 1)).toFixed(3)
  const r = RULE[n]
  return { n, enemy, limit, hp, atk, immune: IMM[n] || null, rule: r ? r[0] : null, rules: r ? r[1] : {}, boss: n >= 49 ? enemy[0] : null, cap: n >= 49 ? .12 : null,
    name: n === 49 ? 'The Ultimate Fusion' : n === 50 ? 'Beyond the Limit' : n % 10 === 0 ? 'Checkpoint ' + n : 'Phase ' + n }
}
