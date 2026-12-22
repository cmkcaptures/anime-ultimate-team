import { S7, isTurnPve, installTurnSide, canTurnSwitch, turnSwitchLeaving, beginTurnSide, damageTurnGauge, fixedTurnHand, s7PlayedCard, preserveRunHp, baselineTurnEnemies, choosePveLineup } from './pve-turns.js?v=ki13xh'
import { batchTax, batchDefense, batchTag, batchSpecial, batchUltimate, rewriteLethalHit, batchSupportSpecial } from './first-batch.js?v=balance-pass-1'
import { chroniclePage } from './chronicle-ui.js?v=s7ch3c'
import { superCut, hasSuper } from './super-fx.js?v=s7sig29'
import { playScene } from './summon-fx.js?v=3'
import { ultraCut, victoryPose, teamCut } from './ult-fx.js?v=claude-ta-2'
import { CRUCIBLE_STAGES, CRUCIBLE_ITEMS, crucibleReward, crucibleRewardText } from './crucible.js?v=claude-gshard'
import { newGenBalance, newGenIntent, newGenFailed, newGenWarning } from './new-gen-zones.js?v=top1'
import { fusionCaptainSave } from './fusion-captains.js?v=1'
import { draftPage } from './draft-page.js?v=1'
import { shrineWaveSurvive, shrineActive, tojiLink } from './shrine-wave.js?v=2'
import { fairyTag, fairySurvive, fairyCharge, fairyAfterArt } from './fairy-tail.js?v=1'
import { gtForm, gtSurvive, gtArt } from './gt-goku.js?v=1'
import { pveSquadPower, pveBalance, deadZoneIntent, deadZonePunishment } from './pve-balance.js?v=claude-2'
import { TRANSFER_CAMPAIGN, CAMPAIGN_ART, campaignMission, campaignScale, missionId } from './transfer-campaign.js?v=claude-1'
import { RESCUE_NAMES } from './last-door.js?v=claude-dzbal-1'
import { recordWaveArt, waveArtTax } from './wave.js?v=wave-1'
import { rivalryLead, chargeBarrier, hakaiStep, VEGETA } from './rivalry.js?v=claude-dzbal-1'
import { artPreview, battleInfo, fighterStatuses } from './battle-tools.js?v=pve-turns1'
import { addBattleRecap, addTurningPoints, createTurningPoints, recordWarMvp, warRecap } from './battle-recap.js?v=turning-1'
import { fitWarPreset, warCardAllowed, warLineupError, warScore, WAR_REWARD, WAR_TITLE } from './war.js?v=qol-1'
// AUT Battle — turn-based hybrid of DB Legends (Arts cards, Energy, Ultimates, switching) and TCG Pocket (turns, energy, bench).
// PvE: choose three fighters, one active, one action per turn. Legacy live PvP uses its synchronized six-card rules.
import { TIER, TYPE, thumbURL } from './cardkit.js?v=s7b8bbf'
import { sfx, sfxOn, music } from './sfx.js?v=qol2'
import { createFX } from './fx2d.js?v=mobile-render'
import { nextTransformation, enterTransformation, advanceFormTurn } from './transformations.js?v=nc1'

let X = null // app context: { h, $, cardImg, eff, BYKEY, POOL, P, act, go, toast, tierCol, ANAME }
export function initBattle(ctx) { X = ctx }
export const storyScene = (...a) => scene(...a)

// ---------------- type matchups: each type beats the next one in the ring ----------------
const AUT_RING = ['ki', 'curse', 'chak', 'haki', 'mana', 'quirk', 'ego', 'breath', 'nen', 'magic', 'devil', 'stand', 'ghoul', 'reiatsu', 'kaiju', 'psychic', 'flame', 'hero']
// Seven Stars colour wheel (Micke, 4 Dec 2026): Red > Yellow > Purple > Green > Blue > Red.
// beats() is "the next one round the ring", so the order here IS the wheel.
// Seven Stars calls the resource Ki (cap 10); the main game keeps Energy
const EN = () => S7 ? 'Ki' : 'Energy'
const S7_RING = ['red', 'yellow', 'purple', 'green', 'blue']
export const S7_COLOURS = S7_RING
const RING = S7 ? S7_RING : AUT_RING
const tOf = c => c.t || (S7 ? 'red' : 'ki')
export const beats = (a, b) => RING[(RING.indexOf(a) + 1) % RING.length] === b
// team combos: these pairs on the same team link up
export const TEAM_COMBOS = [
  { a: 'NARUTO', b: 'SASUKE', n: 'RASENGAN × CHIDORI' }, { a: 'GOKU', b: 'VEGETA', n: 'FINAL KAMEHAMEHA' }, { a: 'DEKU', b: 'BAKUGO', n: 'WONDER DUO' },
  { a: 'GOJO', b: 'GETO', n: 'STRONGEST DUO' }, { a: 'GOJO', b: 'SUKUNA', n: 'STRONGEST VS KING' }, { a: 'ICHIGO', b: 'AIZEN', n: 'BEYOND TRANSCENDENCE' },
  { a: 'LUFFY', b: 'ZORO', n: 'CAPTAIN & FIRST MATE' }, { a: 'GON', b: 'KILLUA', n: 'BEST FRIENDS' }, { a: 'TANJIRO', b: 'ZENITSU', n: 'KAMADO SQUAD' },
  { a: 'ASTA', b: 'YUNO', n: 'RIVALS TO WIZARD KING' }, { a: 'NATSU', b: 'GRAY', n: 'FIRE & ICE' }, { a: 'ITADORI', b: 'TODO', n: 'BEST FRIENDS' },
  { a: 'JOTARO', b: 'DIO', n: 'ZA WARUDO CLASH' }, { a: 'SHINRA', b: 'SHO', n: 'KUSAKABE BROTHERS' }, { a: 'MADARA', b: 'OBITO', n: 'EYE OF THE MOON' },
  { a: 'ITACHI', b: 'SASUKE', n: 'UCHIHA BROTHERS' }, { a: 'DENJI', b: 'POWER', n: 'DEVIL DUO' }, { a: 'YAMI', b: 'ASTA', n: 'SURPASS YOUR LIMITS' },
]
// each pair's Team Attack recreates one moment from their story, with its own effect
// dmg/splash = % max HP to the active enemy / enemy bench; stun = enemy loses a turn; heal = team heal %; buff = team +dmg% for the battle;
// shred = enemy active -25% DEF; exec = KO the active enemy if below this % HP; gauge = +Ultimate; ki = +Energy
export const TEAM_MOMENTS = {
  'NARUTO|SASUKE': { m: 'The Valley of the End: the final clash, this time side by side.', dmg: 40, exec: 25 },
  'GOKU|VEGETA': { m: 'Final Kamehameha: two Saiyan princes pour everything into one beam.', dmg: 28, splash: 18 },
  'DEKU|BAKUGO': { m: 'Heroes Rising: One For All passed between rivals for one final punch.', dmg: 30, buff: 15 },
  'GOJO|GETO': { m: 'The Strongest Duo: the year they were unstoppable together.', dmg: 22, stun: 1 },
  'GOJO|SUKUNA': { m: 'Shinjuku Showdown: Hollow Purple meets the World-Cutting Slash.', dmg: 45 },
  'ICHIGO|AIZEN': { m: 'Beyond Transcendence: the power that sealed a god, turned on the enemy.', dmg: 38, shred: 1 },
  'LUFFY|ZORO': { m: 'The Onigashima Rooftop: captain and first mate against an Emperor.', dmg: 30, buff: 12, gauge: 30 },
  'GON|KILLUA': { m: 'Jajanken × Godspeed: best friends moving as one.', dmg: 26, stun: 1 },
  'TANJIRO|ZENITSU': { m: 'Hinokami × Thunderclap: the Kamado squad strikes in a single breath.', dmg: 32, splash: 10 },
  'ASTA|YUNO': { m: 'Rivals to Wizard King: black and star magic, back to back.', dmg: 30, ki: 3 },
  'NATSU|GRAY': { m: 'Unison Raid: fire and ice combined into one blast.', dmg: 24, splash: 20 },
  'ITADORI|TODO': { m: 'Black Flash × Boogie Woogie: brothers in spirit against Mahito.', dmg: 34, stun: 1 },
  'JOTARO|DIO': { m: 'Za Warudo Clash: time stops for everyone but them.', dmg: 30, stun: 1 },
  'SHINRA|SHO': { m: 'The Kusakabe Brothers: Adolla Link restores what was lost.', dmg: 28, heal: 15 },
  'MADARA|OBITO': { m: 'Eye of the Moon: the Infinite Tsukuyomi rises.', dmg: 20, splash: 15, stun: 1 },
  'ITACHI|SASUKE': { m: 'The Uchiha Brothers vs Kabuto: Izanami, one last time together.', dmg: 26, heal: 12, shred: 1 },
  'DENJI|POWER': { m: 'The Devil Duo: blood and chainsaws, no plan at all.', dmg: 30, heal: 10 },
  'YAMI|ASTA': { m: 'Surpass Your Limits: Dark Cloaked Dimension Slash.', dmg: 36, exec: 20 },
}
export function combosFor(cards) { const names = new Set(); for (const c of cards) if (c) for (const p of c.name.split(' & ')) names.add(p.trim()); return TEAM_COMBOS.filter(x => names.has(x.a) && names.has(x.b)) }
// series synergy: 3+ fighters from one series boost the whole team's damage
export const SYN = { 3: 4, 4: 6, 5: 8, 6: 10 }
// leader skill: the leader boosts every fighter that shares one of its categories
export const leadHits = (lead, c) => !!(lead && c && lead.cats.some(k => k === c.anime || (c.cat || []).includes(k)))
// ---- TEAM AURAS: every fighter buffs teammates that match one of its aura tags; grows with diamonds ----
const ROLE_TAG = { FIGHTER: 'Fighters', TANK: 'Tanks', SHOOTER: 'Shooters', ASSASSIN: 'Assassins', SUPPORT: 'Supports' }
// Seven Stars categories (tags). Cards list theirs in card.cat; Leader Skill = card.lead (Dokkan-style),
// Z Ability = card.aura (Legends-style: buffs allies with that tag, scaled by the card's diamonds).
export const S7_CATS = ['Saiyans', 'Hybrid Saiyans', 'Earthlings', 'Majin', 'Gods', 'Namekians', 'Movie Bosses', 'Androids', 'Future Fighters', 'Daima', 'Dragon Ball', 'Fused Fighters', 'Kids', 'Regeneration', 'Son Family', 'Vegeta Family', 'Universe Reps', 'GT', 'Girls', 'Frieza Force', 'Movie Made', 'Powerful Opponent', 'Frost Demons', 'Movie Heroes', 'Team Bardock']
export const AURA_PCT = (typeof window !== 'undefined' && !!window.AUT_NEXT) ? { 3: 6, 4: 8, 5: 10, 6: 12, 7: 15 } : { 3: 3, 4: 4, 5: 5, 6: 7, 7: 10 }, AURA_CAP = (typeof window !== 'undefined' && !!window.AUT_NEXT) ? 60 : 40
export const tagsOf = c => ['S:' + c.anime, c.faction, ...(c.cat || []), ...(c.arch || []), ROLE_TAG[c.role] || 'Fighters']
export const auraHits = (src, c) => !!(src && c && src.aura && src.aura.some(t => tagsOf(c).includes(t)))
// ---- SQUAD BOND: fighters that share a team aura tag protect each other (rewards themed favourite teams) ----
export function squadBond(cards) {
  const team = cards.filter(Boolean); let best = { n: 0, tag: null }
  for (const t of new Set(team.flatMap(c => [...(c.aura || []), ...(c.arch || [])]))) { const n = team.filter(c => tagsOf(c).includes(t) || (c.aura || []).includes(t)).length; if (n > best.n) best = { n, tag: t } }
  const tier = best.n >= 6 ? 3 : best.n >= 5 ? 2 : best.n >= 4 ? 1 : 0
  return { ...best, tier, dr: [0, 10, 15, 20][tier], regen: [0, 0, 2, 3][tier], save: tier === 3 }
}
function applySquadBond(side) {
  if ((typeof window !== 'undefined' && !!window.AUT_NEXT)) { side.bond = { tier: 0, n: 0, dr: 0 }; return } const b = squadBond(side.team.map(f => f.card)); if (side.turnPve) { b.tier = b.n >= 3 ? 1 : 0; b.dr = b.tier ? 8 : 0; b.regen = 0; b.save = false } side.bond = b; if (!b.tier) return
  for (const f of side.team) { f.pe = { ...(f.pe || {}) }; f.pe.dr = Math.min(45, (f.pe.dr || 0) + b.dr); if (b.regen) f.pe.regen = (f.pe.regen || 0) + b.regen }
  if (b.save && side.team[0]) side.team[0].endure = (side.team[0].endure || 0) + 1
}
// ---- MULTIVERSE: reward for mixing series (the counterweight to single-series synergy) ----
export function multiverse(cards) { const n = new Set(cards.filter(Boolean).map(c => c.anime)).size; return { n, pct: n >= 5 ? 12 : n >= 4 ? 8 : n >= 3 ? 5 : 0, ki: n >= 5 ? 1 : 0 } }
function applyMultiverse(side) {
  if ((typeof window !== 'undefined' && !!window.AUT_NEXT)) { side.multi = { n: 1, pct: 0, ki: 0 }; return }
  const m = multiverse(side.team.map(f => f.card)); if (side.turnPve) { m.pct = m.n >= 3 ? 5 : m.n >= 2 ? 3 : 0; m.ki = 0 } side.multi = m; if (!m.pct) return
  for (const f of side.team) { f.max = f.hp = Math.round(f.max * (1 + m.pct / 100)); const k = 1 + m.pct / 100; f.pwr = Math.round(f.pwr * k); f.ki = Math.round(f.ki * k); f.def = Math.round(f.def * k) }
  side.kiBonus = (side.kiBonus || 0) + m.ki
}
export function teamAuras(cards, defDia = 3) { return cards.map(c => { if (!c) return 0; let b = 0; for (const s of cards) if (s && auraHits(s, c)) b += AURA_PCT[Math.min(7, Math.max(3, s.dia || defDia))]; return Math.min(AURA_CAP, b) }) }
function applyAuras(side, defDia) { const b = teamAuras(side.team.map(f => f.card), defDia); side.team.forEach((f, i) => { const x = b[i]; if (!x) return; f.max = f.hp = Math.round(f.max * (1 + x / 100)); const k = 1 + x / 200; f.pwr = Math.round(f.pwr * k); f.ki = Math.round(f.ki * k); f.def = Math.round(f.def * k); f.auraB = x }); side.auraAvg = Math.round(b.reduce((n, v) => n + v, 0) / Math.max(1, b.length)) }
// ---- LINK SKILLS: neighbours in the lineup (Leader → Main 1 → Main 2 → Sub 1 → Sub 2 → Sub 3) link up ----
export const LINKS = [
  { n: 'Saiyan Rivals', a: ['GOKU', 'VEGETA'], pct: 12 }, { n: 'Father & Son', a: ['GOKU', 'GOHAN', 'GOTEN'], pct: 10 }, { n: 'Mentor & Student', a: ['GOHAN', 'PICCOLO'], pct: 10 },
  { n: 'Team 7', a: ['NARUTO', 'SASUKE', 'SAKURA', 'KAKASHI'], pct: 10 }, { n: 'Uchiha Blood', a: ['SASUKE', 'ITACHI', 'MADARA', 'OBITO'], pct: 8 },
  { n: 'Monster Trio', a: ['LUFFY', 'ZORO', 'SANJI'], pct: 10 }, { n: 'ASL Brothers', a: ['LUFFY', 'ACE', 'SABO'], pct: 10 }, { n: 'Emperors', a: ['SHANKS', 'KAIDO', 'BIG MOM', 'BLACKBEARD', 'LUFFY'], pct: 8 },
  { n: 'The Strongest', a: ['GOJO', 'YUTA', 'ITADORI', 'MEGUMI', 'NOBARA'], pct: 10 }, { n: 'King of Curses', a: ['SUKUNA', 'MAHITO', 'JOGO', 'GETO', 'KENJAKU'], pct: 8 },
  { n: 'Kamado Bond', a: ['TANJIRO', 'NEZUKO', 'ZENITSU', 'INOSUKE', 'KAMABOKO'], pct: 10 }, { n: 'Hashira', a: ['RENGOKU', 'GIYU', 'TENGEN', 'SHINOBU', 'MITSURI', 'OBANAI', 'MUICHIRO', 'GYOMEI', 'SANEMI'], pct: 8 },
  { n: 'Urameshi Team', a: ['YUSUKE', 'KUWABARA', 'KURAMA', 'HIEI', 'GENKAI', 'TEAM URAMESHI'], pct: 10 },
  { n: 'Deku & Kacchan', a: ['DEKU', 'BAKUGO', 'ALL MIGHT'], pct: 10 }, { n: 'Soul Reapers', a: ['ICHIGO', 'RUKIA', 'RENJI', 'URAHARA', 'YAMAMOTO', 'KENPACHI', 'BYAKUYA', 'UNOHANA'], pct: 8 },
  { n: 'Seven Deadly Sins', a: ['MELIODAS', 'ESCANOR', 'BAN', 'KING', 'ELIZABETH', 'DIANE', 'GOWTHER', 'MERLIN'], pct: 10, anime: 'SDS' }, { n: 'Hunters', a: ['GON', 'KILLUA', 'KURAPIKA', 'HISOKA'], pct: 8 },
  { n: 'Survey Corps', a: ['LEVI', 'EREN', 'MIKASA', 'ARMIN', 'HANGE'], pct: 8 }, { n: 'Devil Hunters', a: ['DENJI', 'POWER', 'AKI', 'KISHIBE', 'KOBENI', 'MAKIMA'], pct: 8 },
  { n: 'Shinazugawa Brothers', a: ['SANEMI', 'GENYA'], pct: 12, anime: 'DS' },
  { n: 'Ice Zanpakutō', a: ['RUKIA', 'TŌSHIRŌ'], pct: 12, anime: 'BLE' },
  { n: 'Water and Ice', a: ['JUVIA', 'GRAY'], pct: 12, anime: 'FT' },
  { n: 'Sword Masters', cat: 'Swordsmen', pct: 5 }, { n: 'Dark Alliance', cat: 'Villains', pct: 5 }, { n: 'Tag Partners', cat: 'Tag Teams', pct: 4 }, { n: 'Power Surge', cat: 'Transformations', pct: 4 },
  { n: 'Comrades', fac: 1, pct: 6 },
]
const LINK_CAP = 30
const memOf = (L, c) => L.anime && c.anime !== L.anime ? [] : L.a.filter(m => c.name === m || c.name.startsWith(m + ' ') || c.name.includes(' ' + m) || c.name.includes(m + ' &') || c.name.includes('& ' + m))
export function linkPair(c1, c2) { if (!c1 || !c2) return []; const out = []
  for (const L of LINKS) {
    if (L.a) { const m1 = memOf(L, c1), m2 = memOf(L, c2); if (m1.length && m2.length && new Set([...m1, ...m2]).size >= 2) out.push(L) }
    else if (L.cat) { if ((c1.cat || []).includes(L.cat) && (c2.cat || []).includes(L.cat)) out.push(L) }
    else if (L.fac && c1.faction && c1.faction === c2.faction) out.push(L)
  } return out }
export function teamLinks(cards) { const pct = cards.map(() => 0), active = []
  for (let i = 0; i < cards.length - 1; i++) { const L = linkPair(cards[i], cards[i + 1]); if (!L.length) continue; const v = L.reduce((n, x) => n + x.pct, 0); pct[i] += v; pct[i + 1] += v; active.push({ i, j: i + 1, links: L }) }
  return { pct: pct.map(v => Math.min(LINK_CAP, v)), active } }
function applyLinks(side) { const { pct } = teamLinks(side.team.map(f => f.card)); side.team.forEach((f, i) => { const x = pct[i]; if (!x) return; f.max = f.hp = Math.round(f.max * (1 + x / 100)); const k = 1 + x / 200; f.pwr = Math.round(f.pwr * k); f.ki = Math.round(f.ki * k); f.def = Math.round(f.def * k); f.linkB = x }) }
export function leaderInfo(cards) { const L = cards[0], lead = L && L.lead; if (!lead) return { lead: null, n: 0 }; return { lead, leader: L, n: cards.filter(c => c && leadHits(lead, c)).length } }
function applyLeader(side) { const L = side.team[0] && side.team[0].card, lead = L && L.lead; if (!lead) return; side.kiBonus = lead.ki || 0; let n = 0
  for (const f of side.team) if (leadHits(lead, f.card)) { n++; f.max = f.hp = Math.round(f.max * (1 + lead.pct / 100)); const k = 1 + lead.pct / 200; f.pwr = Math.round(f.pwr * k); f.ki = Math.round(f.ki * k); f.def = Math.round(f.def * k); f.boosted = 1 }
  side.leadN = n }
export function synergy(cards) { const n = {}; for (const c of cards) if (c) n[c.anime] = (n[c.anime] || 0) + 1; let best = null; for (const a in n) if (!best || n[a] > n[best]) best = a; const k = best ? n[best] : 0; return { anime: best, n: k, bonus: SYN[Math.min(6, k)] || 0 } }
const matchup = (att, def) => { const m = beats(tOf(att.card), tOf(def.card)) ? 1.3 : beats(tOf(def.card), tOf(att.card)) ? .8 : 1; if (m < 1 && att.pe && att.pe.typeNeutral) return 1; if (m > 1 && def.pe && def.pe.typeNeutral) return 1; if (m < 1 && att.climbOn) return .55; if (m > 1 && def.climbOn) return 1.5; return m }
const tcol = c => (TYPE[tOf(c)] || TYPE.ki).c[0]
const tname = c => (TYPE[tOf(c)] || TYPE.ki).en
const weakTo = t => RING[(RING.indexOf(t) - 1 + RING.length) % RING.length]

// ---------------- rules ----------------
const ICON = {"strike":"<svg viewBox=\"0 0 64 64\"><path d=\"M14 30c0-4 3-7 7-7h2v-5a5 5 0 0 1 10 0v2a5 5 0 0 1 10 0v3a5 5 0 0 1 9 3v12c0 9-7 16-16 16h-6c-9 0-16-7-16-16z\" fill=\"currentColor\"/><path d=\"M4 16l10 6M2 28h10M6 40l9-4\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\"/></svg>","blast":"<svg viewBox=\"0 0 64 64\"><circle cx=\"32\" cy=\"32\" r=\"13\" fill=\"currentColor\"/><circle cx=\"32\" cy=\"32\" r=\"21\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" opacity=\".55\"/><circle cx=\"32\" cy=\"32\" r=\"28\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" opacity=\".3\"/></svg>","guard":"<svg viewBox=\"0 0 64 64\"><path d=\"M32 4l22 8v16c0 15-10 26-22 32C20 54 10 43 10 28V12z\" fill=\"currentColor\"/><path d=\"M22 32l7 7 13-14\" stroke=\"#0b0d12\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>","special":"<svg viewBox=\"0 0 64 64\"><path d=\"M32 2l6 20 20-6-14 16 14 16-20-6-6 20-6-20-20 6 14-16L6 16l20 6z\" fill=\"currentColor\"/></svg>"}
const KI_PER_TURN = 3, KI_MAX = 10, HAND = 4, GAUGE_MAX = 100
// What an Ultimate costs on a turn-based PvE board. Seven Stars charges 5, the main game 4;
// this was hardcoded as 4 in the HUD label and in the "why can't I" check.
const ULT_KI = S7 ? 5 : 4
const ARTS = {
  strike: { name: 'STRIKE', cost: 1, col: '#ff4a5a', desc: 'Fast hit · PWR' },
  blast: { name: 'BLAST', cost: 2, col: '#ffc23a', desc: 'Energy blast · ENG' },
  guard: { name: 'GUARD', cost: 1, col: '#3dffa0', desc: 'Block 50–75% of the next hit. Stronger against heavy damage.' },
  special: { name: 'SPECIAL', cost: 4, col: '#4aa8ff', desc: 'Signature move' },
  burst: { name: 'BURST', cost: 0, col: '#ff3b6b', desc: 'Spend ALL Energy · huge hit', tactic: 1 },
  charge: { name: 'POWER CHARGE', cost: 1, col: '#ff9a00', desc: 'Next attack +35%, stacks', tactic: 1 },
  transfer: { name: 'ENERGY LINK', cost: 0, col: '#3ab8ff', desc: 'Bench feeds you +2 Energy', tactic: 1 },
  heal: { name: 'RECOVER', cost: 2, col: '#2fe0b0', desc: 'Heal your fighter 18%', tactic: 1 },
  cleanse: { name: 'CLEANSE', cost: 1, col: '#c9a8ff', desc: 'Remove burn/freeze · Guard up', tactic: 1 },
  senzu: { name: 'SENZU BEAN', cost: 2, col: '#6ad04a', desc: 'Full heal · clears burn/freeze', tactic: 1, item: 'items/senzu.jpg' },
  cylinder: { name: 'MAGIC CYLINDER', cost: 2, col: '#ff3d6a', desc: 'Next hit bounces back', tactic: 1, item: 'items/cylinder.jpg' },
  rumble: { name: "RUMBLE BALL", cost: 2, col: '#ff7ab0', desc: "Heal 35% · next attack +25%", tactic: 1, item: 'items/rumble.jpg' },
  finger: { name: "CURSED FINGER", cost: 1, col: '#8a0a2a', desc: "Next attack +60% · lose 10% HP", tactic: 1, item: 'items/finger.jpg' },
  deathnote: { name: "DEATH NOTE", cost: 3, col: '#111', desc: "Enemy KO'd in 3 turns", tactic: 1, item: 'items/deathnote.jpg' },
  hogyoku: { name: "HOGYOKU", cost: 2, col: '#7a3aff', desc: "Survive a KO · +15% stats", tactic: 1, item: 'items/hogyoku.jpg' },
  wing: { name: "RAINBOW WING", cost: 3, col: '#ff9a1a', desc: "Revive a KO'd ally at 40%", tactic: 1, item: 'items/wing.jpg' },
  scroll: { name: "SEALING SCROLL", cost: 2, col: '#c8a050', desc: "Seal the enemy passive", tactic: 1, item: 'items/scroll.jpg' },
  void: { name: 'INFINITE VOID', cost: 4, col: '#4ac8ff', desc: 'Enemy loses a turn, all Energy, half Ultimate', tactic: 1, item: 'items/void.jpg' },
  toon: { name: 'TOON FORCE', cost: 3, col: '#ffffff', desc: 'Dodge all + reflect 50% for 2 turns, then rest', tactic: 1, item: 'items/toon.jpg' },
  izanagi: { name: 'IZANAGI', cost: 3, col: '#c81e2a', desc: 'Undo the last enemy turn · user -30% dmg', tactic: 1, item: 'items/izanagi.jpg' },
  clock: { name: "TIME MAGIC CLOCK", cost: 3, col: '#3a8aff', desc: "Enemy skips their next turn", tactic: 1, item: 'items/clock.jpg' },
}
// tribes: field 3+ of a tribe for its bonus
// real dragons and dragon slayers (not Dragon Ball)
export const DRAGONS = ['NATSU', 'ACNOLOGIA', 'IGNEEL', 'SHENRON', 'GARCHOMP', 'DURALUDON', 'CHARIZARD', 'RESHIRAM', 'ZEKROM', 'SLIFER']
export const isDragon = c => DRAGONS.some(n => c.name.includes(n)) || (/KAIDO/.test(c.name) && /DRAGON/.test(c.ver || ''))
const TAC_ICON = { burst: '💥', charge: '⚡', transfer: '🔗', heal: '✚', cleanse: '✦', senzu: '', cylinder: '', rumble: '', finger: '', deathnote: '', hogyoku: '', wing: '', scroll: '', clock: '', void: '', toon: '', izanagi: '' }
const pctOf = c => { if ([14, 20].includes(c.pas?.e?.shinobi)) return 145; const pattern = c.pas?.e?.gtForm ? /(\d+)%/ : /(\d+)%\s*PWR/; const m = pattern.exec((c.tx || []).join(' ')); return m ? +m[1] : 220 }
const isAoe = c => /all enemies/i.test((c.tx || []).join(' '))
const kitTxt = c => (c.tx || []).join(' ')
const kitNum = (c, re) => { const m = re.exec(kitTxt(c)); return m ? +m[1] : 0 }
// applies a card's kit bonuses after its Special / Ultimate lands
function kitEffects(me, a) {
  const c = a.card, notes = []
  if (PE(a).zerefRevive && (a.zerefUsed || 0) < 2 && me.team.some(f => f.ko && f !== a)) {
    const marked = me.team[me.reviveMark], f = marked && marked.ko ? marked : me.team.filter(x => x.ko && x !== a).sort((x, y) => y.card.ovr - x.card.ovr)[0]
    if (f) { f.ko = false; f.hp = 0; healHP(f, f.max * .5); a.zerefUsed = (a.zerefUsed || 0) + 1; me.reviveMark = null; notes.push('ANKHSERAM · ' + f.card.name + ' REVIVED') }
  }
  const th = kitNum(c, /Heal the whole team (\d+)% max HP/); if (th) { for (const f of me.team) if (!f.ko) healHP(f, f.max * th / 100); notes.push('TEAM +' + th + '%') }
  const heal = kitNum(c, /Heal (\d+)% max HP/); if (heal) { const h = healHP(a, a.max * heal / 100); notes.push('+' + h.toLocaleString() + ' HP') }
  const ki = kitNum(c, /Gain (\d+) Energy/); if (ki) { me.ki = Math.min(KI_MAX, me.ki + ki); notes.push('+' + ki + ' ENERGY') }
  const g = kitNum(c, /Ultimate gauge by (\d+)%/); if (g) { me.gauge = Math.min(GAUGE_MAX, me.gauge + g); notes.push('+' + g + '% ULT') }
  if (/Gain Guard/.test(kitTxt(c))) { a.guard = 1; notes.push('GUARD UP') }
  return notes
}
function fighter(card, lvl = 0) {
  const [pwr, spd, ki, tec, def, iq] = card.st || [70, 70, 70, 70, 70, 70]
  const hp = Math.round((card.ovr * 40 + def * 12 + (card.tag ? 600 : 0)) * (card.awoke ? 1.1 : 1)) + Math.round((card.gearHp || 0) / 100)
  const e = (card.pas && card.pas.e) || {}, boost = 1 + (e.allStats || 0) / 100
  const f = { card, key: card.key, hp, max: hp, pwr: Math.round(pwr * boost), spd: Math.round(spd * boost) + (e.spd || 0), ki: Math.round(ki * boost), tec: Math.round(tec * boost), def: Math.round(def * boost), iq, guard: 0, ko: false, lvl, dealt: 0, kos: 0, fort: 0,
    pe: e, endure: e.endure || 0, revive: e.revive || 0, firstNull: e.firstNull || 0, hitsTaken: 0, turns: 0, rage: 0, shieldHp: e.shield ? Math.round(hp * e.shield / 100) : 0, burn: 0, burnT: 0, attacks: 0, ultFired: 0, ultDodge: e.ultDodge || 0, sealed: 0, opened: 0, arise: 0 }
  if (e.emperor) { f.pwr = Math.round(f.pwr * 1.1); f.ki = Math.round(f.ki * 1.1); f.def = Math.round(f.def * 1.1) }
  if (!S7) { // old game: 4 stats. Power = all damage, Speed = turn order + crit + dodge, Energy = Ultimate charge + Energy over time, Defence = damage taken + HP
    const s4 = card.s4, P = s4 ? Math.round(s4[0] * boost) : Math.max(f.pwr, f.ki), Sp = s4 ? Math.round(s4[1] * boost) + (e.spd || 0) : Math.round((f.spd + f.tec) / 2)
    f.en = Math.round((s4 ? s4[2] : ki) * boost); f.pwr = f.ki = P; f.spd = f.tec = Sp; if (s4) f.def = Math.round(s4[3] * boost)
    f.spdDodge = Math.max(0, (Sp - 60) / 5); f.enBank = 0
  }
  return f
}
function drawArt(f, s) {
  // the fighter's role nudges which arts show up (fighters strike, supports blast/guard)
  const r = rnd(s), role = f.card.role
  if (r < .14) return 'special'
  if (r < (role === 'TANK' || role === 'SUPPORT' ? .34 : .24)) return 'guard'
  if (r < (role === 'SHOOTER' || role === 'SUPPORT' ? .64 : .52)) return 'blast'
  return 'strike'
}
// ---- shared dice for live PvP: each side rolls from its own seeded stream, identical on both devices ----
const rnd = s => { if (!s || s.rngS == null) return Math.random(); const a = s.rngS = (s.rngS + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
function newSide(cards) { return { team: cards.map(c => fighter(c)), active: 0, ki: 4, gauge: 0, hand: [], switched: false, seq: [] } }
const act = s => s.team[s.active]
const alive = s => s.team.filter(f => !f.ko)
const unwritten = f => f?.card.pas?.e?.lastDoor === 'sever'
const PE = f => (unwritten(f) ? f.pe : f && !f.crSealUntil && !f.silverSealed && !f.sealed && !f.aizenSealed && !(f.erasedUntil > 0) && (f.partnerSide ? f.pe.partner : f.pe)) || {}
const canTagPartner = (f, turn) => !!f.pe.partner && !f.ko && f.partnerTurn !== turn
const partnerNames = f => f.pe.partners || ['ANDROID 17', 'GOLDEN FRIEZA']
function tagPartner(f, turn, side) {
  if (!canTagPartner(f, turn)) return false
  f.partnerTurn = turn
  f.partnerSide = !f.partnerSide
  if (f.pe.tagGuard) f.guard = 1
  if (side && f.pe.team7 && !f.partnerSide) side.ki = Math.min(KI_MAX, side.ki + 2)
  if (side && f.pe.gyro && f.partnerSide) side.gauge = Math.min(GAUGE_MAX, side.gauge + 15)
  pasNote(f, partnerNames(f)[Number(f.partnerSide)] + ' TAGS IN')
  if (S7) { const k = PE(f).s7k, ti = k?.tagIn // Part 2 tag units: swapping in pays off
    if (k?.gauge?.swap) f.s7g = Math.min(100, (f.s7g ?? (k.gauge.start || 0)) + k.gauge.swap)
    if (ti) { if (ti.dmg) s7addBuff(f, { dmg: ti.dmg, t: 1 }); if (ti.heal) f.hp = Math.min(f.max, f.hp + Math.round(f.max * ti.heal / 100)); if (ti.ki && side) side.ki = Math.min(10, side.ki + ti.ki) } }
  return true
}
function tagFusionKid(f, turn) {
  if (f.pe.fusionStage !== 1 || f.ko || f.fcTagTurn === turn) return false
  f.fcTagTurn = turn
  f.fcTrunks = !f.fcTrunks
  pasNote(f, f.fcTrunks ? 'TRUNKS TAGS IN' : 'GOTEN TAGS IN')
  return true
}
function autoTagPartner(f, turn) {
  if (f.pe.fusionStage === 1 && !!(f.fcAttacks & (f.fcTrunks ? 2 : 1)) && f.fcAttacks !== 3) tagFusionKid(f, turn)

  if (f.pe.team7 || f.pe.beastDuo || f.pe.gyro || f.pe.tagGuard || f.card.id === 'gon_vs_killua_best_friends') return
  const ready = f.pe.deadCalm ? f.sunCounter : f.pe.sashMark ? f.sashReady : f.pe.storeFlame ? f.flame >= 3 : f.hp >= f.max * .6
  if (!!ready !== !!f.partnerSide) tagPartner(f, turn)
}
const rangedHit = (fighter, kind) => kind === 'blast' || kind === 'burst' || (kind === 'special' && fighter.card.rangedSpecial)
// Avoid feeding an absorber if a different attack is affordable. Otherwise
// spend an Art so an all-ranged hand can draw a replacement next turn.
function avoidAbsorbedArts(side, opponent) {
  const fighter = act(side), target = act(opponent)
  return PE(target).absorbRanged && !PE(fighter).antiKit &&
    side.hand.some(kind => ATTACK_ARTS.includes(kind) && !rangedHit(fighter, kind) && artCost(fighter, kind, side, opponent) <= side.ki)
}
function absorbBlast(att, def) {
  if (def.absorbSource !== att.key) { def.absorbSource = att.key; def.absorbed = 0 }
  const steps = Math.max(1, 4 - def.absorbed)
  def.absorbed = Math.min(4, def.absorbed + 1)
  for (const k of ['pwr', 'ki', 'def']) def[k] += Math.ceil(Math.max(0, att[k] - def[k]) / steps)
}
let PASLOG = null // events the UI shows when a passive triggers
// ---- Seven Stars Part 2 kits: pe.s7k = { team, entry, onSpecial, onHit, lowHp, afterDodge, allyKO, vsPO, sp* } ----
const s7buf = (f, k) => (f.s7b || []).reduce((s, x) => s + (x[k] || 0), 0)
function s7team(f, side) {
  const t = PE(f).s7k?.team; if (!t || !side) return null
  if (f.s7teamOk === undefined) f.s7teamOk = side.team.filter(g => g !== f && (g.card.cat || []).some(c => t.tags.includes(c))).length >= (t.n || 2)
  return f.s7teamOk ? t : (t.miss || null) // miss = penalty outside the right team (Daima SSJ3s)
}
// THE CREW (Team Bardock): a bonus for every OTHER fighter in the lineup who carries the tag
function s7crew(f, side, key) { const c = PE(f).s7k?.crew; if (!c || !side) return 0; if (f.s7crewN === undefined) f.s7crewN = side.team.filter(g => g !== f && (g.card.cat || []).includes(c.tag)).length; return f.s7crewN * (c[key] || 0) }
// partner bonuses survive a transformation (id becomes "<id>_form")
const s7is = (g, id) => !!g.card && String(g.card.id).replace(/_form$/, '') === id
// AUTO DODGE (Ultra Instinct): sure-dodges the first N hits each turn, then a chance; PERFECT turns dodge everything. Attacks that can't be dodged still land.
function s7auto(def, A, D) {
  const u = PE(def).s7k?.autoUI; if (!u) return ''
  const turn = (A?.pveTurns || 0) + ':' + (D?.pveTurns || 0); if (def.s7adT !== turn) { def.s7adT = turn; def.s7adN = 0 }
  if (def.s7perfTo != null && (D?.pveTurns || 0) <= def.s7perfTo) return 'PERFECT DODGE'
  if (def.s7adN < (u.first || 0)) { def.s7adN++; return 'AUTO DODGE' }
  return u.chance && rnd(A || D) * 100 < u.chance ? 'AUTO DODGE' : ''
}
// everything a transformation grants on the spot
export function s7entryFoe(me, foe) {
  const f = me && act(me), en = f && !f.ko && PE(f).s7k?.entry; if (!en || !foe || f.s7showDone || !(en.steal || en.wipe)) return
  f.s7showDone = 1; const n = Math.min(en.steal || 0, foe.ki || 0); foe.ki -= n; me.ki = Math.min(KI_MAX, me.ki + n)
  if (en.wipe) for (const g of foe.team) if (g.s7b) g.s7b = g.s7b.filter(b => !((b.dmg || 0) > 0 || (b.dr || 0) > 0 || (b.dodge || 0) > 0 || (b.taken || 0) < 0))
  pasNote(f, (en.name || 'ENTRY') + ' · ' + (n ? '+' + n + ' KI STOLEN · ' : '') + 'BUFFS WIPED')
}
export function s7onForm(f, side) {
  const of = f.pe?.s7k?.onForm; if (!of) return
  if (of.heal) f.hp = Math.min(f.max, f.hp + Math.round(f.max * of.heal / 100))
  if (of.cleanse && f.s7b) f.s7b = f.s7b.filter(b => !((b.dmg || 0) < 0 || (b.dr || 0) < 0 || (b.dodge || 0) < 0 || (b.taken || 0) > 0))
  if (of.perfect) f.s7perfTo = (side.pveTurns || 0) + of.perfect - 1
  if (of.dmg || of.dr) s7addBuff(f, { dmg: of.dmg || 0, dr: of.dr || 0, t: of.t || 3 })
  side.ki = Math.min(KI_MAX, side.ki + (of.ki || 0))
  for (const g of side.team) if (!g.ko && (g.card.cat || []).some(c => (of.teamTags || []).includes(c))) s7addBuff(g, { dmg: of.teamDmg || 0, t: of.t || 2 })
  pasNote(f, of.name)
}
function s7addBuff(f, x, note) { (f.s7b = f.s7b || []).push(x); if (note) pasNote(f, note) }
// Support kits: a living Support on your team (active or on the bench) lifts the other fighters that share its tags
function s7sup(f, side, key) { if (!side) return 0; let n = 0; for (const g of side.team) { if (g === f || g.ko) continue; const u = PE(g).s7k?.support; if (u && u[key] && (!u.tags || (f.card.cat || []).some(c => u.tags.includes(c)))) { n += u[key]; if (u.plus?.[key] && (f.card.cat || []).some(c => u.plus.tags.includes(c))) n += u.plus[key] } } return n }
function s7kOff(att, A, kind) {
  const k = PE(att).s7k; if (!k) return s7buf(att, 'dmg') + s7sup(att, A, 'dmg') + (att.s7tsk || 0) + (PE(att).fbLast && att.hp < att.max * .5 ? 20 : 0)
  let m = s7buf(att, 'dmg') + s7sup(att, A, 'dmg') + (att.s7tsk || 0) + (s7team(att, A)?.dmg || 0) + (att.s7ramp || 0)
  m += s7crew(att, A, 'dmg')
  if (att.s7dodgeBonus) { m += att.s7dodgeBonus; att.s7dodgeBonus = 0 }
  m += att.s7dgStack || 0
  if (k.partner && A && A.team.some(g => g !== att && s7is(g, k.partner.id))) m += k.partner.dmg || 0
  if (k.gauge) { if (att.s7g == null) att.s7g = k.gauge.start || 0; m += Math.min(100, att.s7g) * (k.gauge.per ?? .5); if (k.gauge.pride) m += (att.s7pride || 0) * (k.gauge.pride.dmg || 0); if (k.gauge.rage) m += (att.s7rage || 0) * (k.gauge.rage.dmg || 0) }
  if (k.takenStack) m += Math.min(k.takenStack.max || 40, (k.takenStack.per || 4) * (att.s7taken || 0))
  const tf = k.turnFirst; if (tf && A && (A.pveTurns || 0) >= (tf.from || 3) && att.s7tfT !== (A.pveTurns || 0)) m += tf.dmg || 0
  if (PE(att).fbLast && att.hp < att.max * .5) m += 20
  if (k.rot && A) { const ph = (A.pveTurns || 0) % 3; if (ph === 0 && kind === 'strike') m += k.rot; if (ph === 1 && kind === 'blast') m += k.rot }
  if (att.s7dbl && kind !== 'pass') { att.s7dbl = 0; m += 100 + m; pasNote(att, 'LEGEND OF THE SUPER SAIYAN') }
  if (k.x10 && kind === 'special' && !att.s7x10Done && (att.s7hits || 0) >= (k.x10.at || 10)) { att.s7x10Done = 1; m += 100; pasNote(att, k.x10.name || '10X') }
  const sk = k.onHit?.stack ? k.onHit : k.onLand?.stack ? k.onLand : null
  if (sk) { const st = Math.min(sk.stackMax || 30, sk.stack * (att.s7hits || 0)); m += kind === 'special' && sk === k.onHit ? st * 2 : st }
  return m
}
// Seven Stars: ALL damage reduction (card, kit buffs, team, bench, low-HP) adds into one total, capped at 50% (Supreme 60%).
// Powerful Opponents punch through a quarter of it (a Supreme only loses a tenth).
function s7kDef(def, D, att, kind, baseDR = 0) {
  if (def.climbImm && (def.climbImm === kind || (def.climbImm === 'special' && kind === 'ult'))) { if (!def.climbImmNote) { def.climbImmNote = 1; pasNote(def, 'RESISTS ' + def.climbImm.toUpperCase()) } return .25 }
  const k = PE(def).s7k || {}
  const bl = (k.blastDR && kind === 'blast' ? k.blastDR : 0) + (k.strikeDR && kind === 'strike' ? k.strikeDR : 0)
  const kitDR = s7buf(def, 'dr') + (PE(def).s7k ? (s7team(def, D)?.dr || 0) + (k.vsPO && (att.card.cat || []).includes('Powerful Opponent') ? k.vsPO : 0) : 0)
  const rd = k.rot && D && (D.pveTurns || 0) % 3 === 2 ? k.rot : 0
  const sup = s7buf(def, 'taken') + (k.spWeak && kind === 'special' ? k.spWeak : 0)
  const pr = (k.partner && D && D.team.some(g => g !== def && s7is(g, k.partner.id)) ? k.partner.dr || 0 : 0) + (k.drRamp ? Math.min(k.drRamp.max || 40, (k.drRamp.per || 4) * (def.s7on || 0)) : 0)
  const sp = s7sup(def, D, 'dr') + (k.gauge?.fullDr && (def.s7g || 0) >= 100 ? k.gauge.fullDr : 0) + (k.gauge?.dr ? Math.min(100, def.s7g || 0) * k.gauge.dr : 0) - (k.tire && (def.s7on || 0) > (k.tire.after || 6) ? k.tire.taken || 15 : 0)
  const X = def.card?.r === 'X'
  let tot = baseDR + kitDR + sp + bl + rd + pr + s7crew(def, D, 'dr') - sup
  if (tot > 0 && (att.card?.cat || []).includes('Powerful Opponent')) tot *= X ? .9 : .75
  if (tot > 0 && att.s7pn && (kind === 'special' || kind === 'ult')) { tot = 0; att.s7pn = 0 } // LIMIT BREAK: next Special ignores damage reduction
  if (tot > 0 && PE(att).s7k?.gauge?.fullPierce && (att.s7g || 0) >= 100) tot = 0 // full gauge: hits ignore damage reduction
  if (def.climbS) tot += Math.min(CLIMB_DR_CAP, def.climbS * CLIMB_DR)
  if (k.gauge?.pride && def.s7pride) tot += def.s7pride * (k.gauge.pride.dr || 0)
  if (k.gauge?.rage && def.s7rage) tot += def.s7rage * (k.gauge.rage.dr || 0)
  if (tot > 0 && kind === 'strike' && PE(att).s7k?.pierceEvery && (att.s7on || 0) % PE(att).s7k.pierceEvery === 0) tot = 0 // Vegito Blue SPIRIT SWORD: every Nth turn on the field, Strikes ignore damage reduction
  if (tot > 0 && PE(att).s7k?.gauge?.halfPierce && (att.s7g || 0) >= 100) tot *= .5 // full attack gauge: hits ignore half the damage reduction
  const capd = Math.min((X ? 60 : 50) + (def.card?.p2 ? 5 : 0) + (def.climbOn ? 10 : 0), Math.max(-50, tot))
  // Ultra Zone ULTRA PRESSURE: every 1% of damage reduction missing below 50% adds ultraPress% damage taken
  const press = PE(att).ultraPress ? 1 + Math.max(0, 50 - capd) * PE(att).ultraPress / 100 : 1
  return (1 - capd / 100) * press
}
const s7dg = (def, D) => PE(def).s7k ? (s7team(def, D)?.dodge || 0) + s7buf(def, 'dodge') : 0
function s7capKi(f, side, key, cap, n) {
  const turn = side.pveTurns || 0; if (f[key + 'T'] !== turn) { f[key + 'T'] = turn; f[key] = 0 }
  if (f[key] >= cap) return; f[key]++; side.ki = Math.min(10, side.ki + n)
}
// GAUGE BURST (Daima SSJ3s, Fat Buu): at 100% the gauge fires an effect, then drops back to `reset`
function s7burst(f, side, foe) {
  const b = PE(f).s7k?.gauge?.burst; if (!b || f.ko || (f.s7g || 0) < 100) return
  f.s7g = b.reset ?? 50
  if (b.heal) f.hp = Math.min(f.max, f.hp + Math.round(f.max * b.heal / 100))
  if (b.ki && side) side.ki = Math.min(10, side.ki + b.ki)
  if (b.pierce) f.s7pn = 1
  if (b.double) f.s7dbl = 1 // MYTHIC Goku: next attack x2, ignores DR, can't be dodged
  if (b.block) f.s7dodgeNext = Math.max(f.s7dodgeNext || 0, b.block)
  if (b.weakenFoe && foe && !foe.ko) s7addBuff(foe, { dmg: -b.weakenFoe, t: b.t || 3 })
  if (b.ally && side) for (const g of side.team) if (g !== f && !g.ko && g.card.id === b.ally.id) { g.hp = Math.min(g.max, g.hp + Math.round(g.max * (b.ally.heal || 0) / 100)); side.ki = Math.min(10, side.ki + (b.ally.ki || 0)); pasNote(g, b.ally.name || 'BOND') }
  pasNote(f, b.name || 'BURST')
}
function s7kAfterHit(att, def, A, D, r, kind) {
  if (att.climbOn && (kind === 'special' || kind === 'ult') && r.dmg > 0) { const mk = (A?.pveTurns || 0) + ':' + (A?.pveCount || 0) + ':' + kind; if (att.climbMk !== mk) { att.climbMk = mk; att.climbS = Math.min(CLIMB_MAX, (att.climbS || 0) + 1); if (att.climbS % 5 === 0) pasNote(att, 'CLIMB STACK ×' + att.climbS) } }
  const ka = PE(att).s7k
  if (ka?.gauge?.rage && ka.gauge[kind] && !att.ko && (att.s7g || 0) >= 100) { att.s7rOv = (att.s7rOv || 0) + ka.gauge[kind]; while (att.s7rOv >= 100) { att.s7rOv -= 100; att.s7rage = (att.s7rage || 0) + 1; pasNote(att, (ka.gauge.rage.name || 'RAGE') + ' ×' + att.s7rage) } }
  if (ka?.gauge && ka.gauge[kind] && !att.ko) { const was = att.s7g ?? (ka.gauge.start || 0); att.s7g = Math.min(100, was + ka.gauge[kind]); if (was < 100 && att.s7g >= 100) pasNote(att, (ka.gauge.name || 'GAUGE') + ' MAXED') }
  if (ka && r.dmg > 0 && !att.ko) { // attacker-side: heal on landing a hit, Special life-steal
    const l = ka.onLand; if (l && (!l.kind || l.kind === kind)) { if (l.stack) att.s7hits = (att.s7hits || 0) + 1; if (l.heal) att.hp = Math.min(att.max, att.hp + Math.round(att.max * l.heal / 100)); if (A && l.ki) s7capKi(att, A, 's7lk', l.kiCap || 1, l.ki) }
    if (ka.spLeech && kind === 'special') att.hp = Math.min(att.max, att.hp + Math.round(r.dmg * ka.spLeech / 100))
    const hx = ka.hex; if (hx && !att.s7hexDone && D && !def.ko) { att.s7hexDone = 1; if (hx.gauge) { D.gauge = Math.max(0, (D.gauge || 0) - hx.gauge); def.pveGauge = Math.max(0, (def.pveGauge || 0) - hx.gauge); pasNote(att, (hx.name || 'HEX') + ' · -' + hx.gauge + ' GAUGE') } D.ki = Math.max(0, D.ki - (hx.ki ?? 2)); if (def.s7b) for (const b of def.s7b) { if (b.dmg > 0) b.dmg = Math.round(b.dmg / 2); if (b.dr > 0) b.dr = Math.round(b.dr / 2) } if (hx.strip && def.s7b) def.s7b = def.s7b.filter(b => !((b.dmg || 0) > 0 || (b.dr || 0) > 0 || (b.dodge || 0) > 0 || (b.taken || 0) < 0)); if (hx.weak) s7addBuff(def, { dmg: -hx.weak, t: hx.weakT || 2 }); pasNote(att, hx.name || 'DECREE') }
    const se = ka.seal; if (se && D && D.ki > 0 && !def.ko && rnd(A || D) * 100 < (se.pct || 30) * ((def.card.cat || []).includes('Powerful Opponent') ? (se.poMult || 1) : 1)) { D.ki = Math.max(0, D.ki - (se.ki || 2)); pasNote(att, se.name || 'SEALED') }
    const dl = ka.drainLand; if (dl && D && D.ki > 0) { const turn = A?.pveTurns || 0; if (att.s7dlT !== turn) { att.s7dlT = turn; att.s7dl = 0 } if (att.s7dl < (dl.cap || 1)) { att.s7dl++; D.ki = Math.max(0, D.ki - (dl.ki || 1)); pasNote(att, (dl.name || 'KI DRAIN') + ' · -' + (dl.ki || 1) + ' KI') } }
    const sh = ka.shred; if (sh && !def.ko) { def.s7shN = def.s7shN || 0; if (def.s7shN < (sh.max || 4)) { def.s7shN++; s7addBuff(def, { taken: sh.pct || 5, t: 99 }); pasNote(att, (sh.name || 'SHRED') + ' · -' + def.s7shN * (sh.pct || 5) + '% DR') } }
    const kk = ka.onKill; if (kk && def.ko) { if (kk.heal) att.hp = Math.min(att.max, att.hp + Math.round(att.max * kk.heal / 100)); att.s7ramp = Math.min(kk.max || 30, (att.s7ramp || 0) + (kk.dmg || 15)); pasNote(att, (kk.name || 'ON A ROLL') + ' · +' + att.s7ramp + '%') }
    const dh = ka.firstDouble; if (dh && !att.s7dhDone && !def.ko) { att.s7dhDone = 1; const x = Math.round(r.dmg * (dh.pct || 100) / 100); def.hp = Math.max(1, def.hp - x); att.dealt = (att.dealt || 0) + x; pasNote(att, (dh.name || 'DOUBLE HIT') + ' · ' + x.toLocaleString()) }
    const fu = ka.followUp; if (fu && (!fu.kind || fu.kind === kind) && !def.ko && (!fu.chance || rnd(A || D) * 100 < fu.chance)) { const x = Math.round(r.dmg * (fu.pct + (PE(att).fbFollow || 0)) / 100); def.hp = Math.max(1, def.hp - x); att.dealt = (att.dealt || 0) + x; pasNote(att, (fu.name || 'FOLLOW-UP') + ' · ' + x.toLocaleString()) }
  }
  const kd = PE(def).s7k
  if (kd?.gauge?.hit && r.dmg > 0 && !def.ko) { const add = (kind === 'special' || kind === 'ult') && kd.gauge.hitSp ? kd.gauge.hitSp : kd.gauge.hit, was = def.s7g ?? (kd.gauge.start || 0)
    def.s7g = Math.min(100, was + add)
    if (kd.gauge.pride) { const ov = Math.max(0, was + add - 100); if (ov > 0) { def.s7pOv = (def.s7pOv || 0) + ov; while (def.s7pOv >= 100) { def.s7pOv -= 100; def.s7pride = (def.s7pride || 0) + 1; pasNote(def, (kd.gauge.pride.name || 'PRIDE') + ' ×' + def.s7pride) } } } }
  if (kd?.lowGuard && !def.s7lgDone && r.dmg > 0 && !def.ko && def.hp / def.max < (kd.lowGuard.at || .3)) { def.s7lgDone = 1; def.guard = 1; if (kd.gauge) def.s7g = Math.min(100, (def.s7g || 0) + (kd.lowGuard.gauge || 0)); pasNote(def, kd.lowGuard.name || 'GUARD UP') }
  if (kd?.takenStack && r.dmg > 0 && !def.ko) def.s7taken = (def.s7taken || 0) + 1
  const rt = kd?.retaliate; if (rt && r.dmg > 0 && !att.ko && (att.s7rtN || 0) < (rt.max || 3)) { att.s7rtN = (att.s7rtN || 0) + 1; s7addBuff(att, { dmg: -(rt.dmg || 10), t: rt.t || 2 }); pasNote(def, (rt.name || 'DISRUPTED') + ' · -' + (rt.dmg || 10) + '% DMG') }
  if (kd?.gauge?.fullCounter && (def.s7g || 0) >= 100 && r.dmg > 0 && !def.ko && !att.ko && rnd(D || A) * 100 < 35) { const x = Math.round(r.dmg * .7); att.hp = Math.max(1, att.hp - x); def.dealt = (def.dealt || 0) + x; pasNote(def, (kd.gauge.name || 'GAUGE') + ' · COUNTER ' + x.toLocaleString()) }
  if (ka && r.dmg > 0 && !att.ko && D) { const g = ka.gauge
    if (A && ka.turnFirst) att.s7tfT = A.pveTurns || 0
    if (g?.kiBreak && D.ki > 0 && rnd(A || D) * 100 < Math.min(100, att.s7g || 0) * g.kiBreak) { D.ki = Math.max(0, D.ki - 1); pasNote(att, 'KI BREAK') }
    if (g?.fullStrip && (att.s7g || 0) >= 100 && def.s7b?.length) { const i = def.s7b.findIndex(b => (b.dmg || 0) > 0 || (b.dr || 0) > 0 || (b.taken || 0) < 0 || (b.dodge || 0) > 0); if (i >= 0) { def.s7b.splice(i, 1); pasNote(att, 'BUFF STRIPPED') } }
    const sx = ka.strip; if (sx && def.s7b?.length && rnd(A || D) * 100 < (sx.pct || 30)) { const i = def.s7b.findIndex(b => (b.dmg || 0) > 0 || (b.dr || 0) > 0 || (b.taken || 0) < 0 || (b.dodge || 0) > 0); if (i >= 0) { def.s7b.splice(i, 1); pasNote(att, sx.name || 'BUFF WIPED') } }
    const sn = ka.stun; if (sn && !def.ko && A && def.s7snT !== (A.pveTurns || 0) && rnd(A || D) * 100 < (sn.pct || 25)) { def.s7snT = A.pveTurns || 0; def.frozen = 1; pasNote(att, (sn.name || 'STUNNED')) }
    const wk = ka.weaken; if (wk && (!wk.kind || wk.kind === kind) && !def.ko && (def.s7wk || 0) < (wk.max || 3) && rnd(A || D) * 100 < (wk.pct || 30)) { def.s7wk = (def.s7wk || 0) + 1; s7addBuff(def, { dmg: -(wk.dmg || 10), t: wk.t || 2 }); pasNote(att, (wk.name || 'WEAKENED') + ' · -' + (wk.dmg || 10) + '% DMG') } }
  s7burst(att, A, def); s7burst(def, D, att)
  // Ultra Zone boss rules (merged into the boss pe): FREEZE every Nth enemy turn, TIDE is stopped by Specials
  { const ua = PE(att), ud = PE(def)
    if (ua.freezeEvery && r.dmg > 0 && !def.ko && A && (A.pveTurns || 0) % ua.freezeEvery === 0 && def.s7snT !== (A.pveTurns || 0)) { def.s7snT = A.pveTurns || 0; def.frozen = 1; pasNote(att, 'FREEZE · ' + def.card.name.toUpperCase() + ' LOSES A TURN') }
    if (ud.tide && r.dmg > 0 && (kind === 'special' || kind === 'ult') && !def.tideHit) { def.tideHit = 1; pasNote(att, 'TIDE BROKEN') } }
  if (kd && r.dmg > 0 && !def.ko) {
    if (kd.onBlast && kind === 'blast' && D) s7capKi(def, D, 's7bk', kd.onBlast.kiCap || 1, kd.onBlast.ki || 1)
    const o = kd.onHit; if (o) { if (D && o.ki) s7capKi(def, D, 's7hk', o.kiCap || 1, o.ki); if (o.stack) def.s7hits = (def.s7hits || 0) + 1 }
    const bh = kd.bigHit; if (bh && r.dmg >= def.max * (bh.at || .25)) { if (D) D.ki = Math.min(10, D.ki + (bh.ki || 2)); def.s7ramp = Math.min(bh.max || 30, (def.s7ramp || 0) + (bh.dmg || 10)); pasNote(def, (bh.name || 'PRIDE') + ' · +' + def.s7ramp + '% DMG') }
    const pg = kd.prideGuard; if (pg && !def.s7pgDone && !att.ko && def.hp / def.max > .5) { def.s7pgDone = 1; const x = Math.round(r.dmg * (pg.mult || 1.2)); att.hp = Math.max(1, att.hp - x); def.dealt = (def.dealt || 0) + x; def.hp = Math.min(def.max, def.hp + Math.round(def.max * (pg.heal || 0) / 100)); pasNote(def, pg.name || 'PRIDEFUL GUARD') }
    const cn = kd.counter; if (cn && !att.ko && rnd(D || A) * 100 < (cn.pct || 30)) { const x = Math.round(r.dmg * (cn.mult || .6)); att.hp = Math.max(1, att.hp - x); def.dealt = (def.dealt || 0) + x; pasNote(def, (cn.name || 'COUNTER') + ' · ' + x.toLocaleString()) }
    const l = kd.lowHp; if (l && !def.s7lowDone && def.hp / def.max <= (l.at || .5)) {
      def.s7lowDone = 1; if (l.heal) def.hp = Math.min(def.max, def.hp + Math.round(def.max * l.heal / 100)); if (D && l.ki) D.ki = Math.min(10, D.ki + l.ki)
      if (l.block) def.s7dodgeNext = Math.max(def.s7dodgeNext || 0, l.block)
      s7addBuff(def, { dmg: l.dmg || 0, taken: l.taken || 0, t: l.t || 2 }, l.name)
    }
  }
  if (kd?.afterDodge && /DODG/.test(r.miss || '') && !def.ko) { const o = kd.afterDodge; def.s7dodgeBonus = o.dmg || 0; if (o.land) def.s7hits = (def.s7hits || 0) + 1; if (o.hitMax) { const tk = (A?.pveTurns || 0) + ':' + (D?.pveTurns || 0); if (def.s7ctT !== tk) { def.s7ctT = tk; def.s7ctN = 0 } } const ctOk = !o.hitMax || def.s7ctN++ < o.hitMax; if (o.stack) def.s7dgStack = Math.min(o.stackMax || 30, (def.s7dgStack || 0) + o.stack); if (o.steal && A) A.ki = Math.max(0, (A.ki || 0) - o.steal); if (D && o.ki) s7capKi(def, D, 's7dk', o.kiCap || 1, o.ki); if (o.hit && ctOk && !att.ko) { const x = Math.round(att.max * o.hit / 100); att.hp = Math.max(1, att.hp - x); def.dealt = (def.dealt || 0) + x; pasNote(def, (o.name || 'COUNTER') + ' · ' + x.toLocaleString()) } else pasNote(def, o.name || 'COUNTER READY') }
  if (def.ko && D && !def.s7koSeen) { def.s7koSeen = 1; const tc = PE(def).s7k?.torch; if (tc) { D.ki = Math.min(10, D.ki + (tc.ki || 0)); for (const g of D.team) if (g !== def && !g.ko) s7addBuff(g, { dmg: tc.dmg || 0, t: tc.t || 2 }); pasNote(def, tc.name) } for (const g of D.team) { const a = PE(g).s7k?.allyKO; if (a && g !== def && !g.ko && !g.s7akoDone) { g.s7akoDone = 1; D.ki = Math.min(10, D.ki + (a.ki || 0)); s7addBuff(g, { dmg: a.dmg || 0, t: a.t || 2 }, a.name) } } }
}
const pasNote = (f, extra) => {
  if (!PASLOG || !f?.card?.pas) return
  f.recapPassives = (f.recapPassives || 0) + 1
  PASLOG.push({ f, name: f.card.pas.n, extra })
}
// bench passives: everyone waiting on the bench helps the active fighter
const PASSIVE = { SUPPORT: ['heal', 4, 'MEDIC'], TANK: ['dr', 6, 'BULWARK'], ASSASSIN: ['crit', 4, 'KILLER INSTINCT'], FIGHTER: ['dmg', 3, 'BATTLE CRY'], SHOOTER: ['gauge', 5, 'SPOTTER'], STRIKER: ['gauge', 5, 'SPOTTER'] }
function passives(s) {
  if (s.turnPve) return { heal: 0, dr: 0, crit: 0, dmg: 0, gauge: 0 }
  const p = { heal: 0, dr: 0, crit: 0, dmg: 0, gauge: 0 }
  s.team.forEach((f, i) => { if (i === s.active || f.ko) return; const q = PASSIVE[f.card.role]; if (q) p[q[0]] += q[1] })
  p.dr = Math.min(p.dr, 18); p.dmg = Math.min(p.dmg, 12); p.crit = Math.min(p.crit, 12); p.heal = Math.min(p.heal, 12); p.gauge = Math.min(p.gauge, 15)
  return p
}
function drawOne(s) { if (s.deck) { if (!s.pile || !s.pile.length) { s.pile = []; for (const [k, v] of Object.entries(s.deck)) for (let i = 0; i < v; i++) s.pile.push(k); for (let i = s.pile.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [s.pile[i], s.pile[j]] = [s.pile[j], s.pile[i]] } } return s.pile.pop() } return drawArt(act(s), s) }
const ATTACK_ARTS = ['strike', 'blast', 'special', 'burst']
const turnClock = side => side?.formTurn || 0
const storyStrikeDiscount = (f, art, side) => art === 'strike' && PE(f).storyRush && f.storyStrikeClock !== turnClock(side) ? 1 : 0
const artCost = (f, art, side, opponent) => Math.max(0, (side?.turnPve ? (art === 'strike' ? (S7 ? 1 : 0) : art === 'blast' ? (S7 ? 2 : 0) : art === 'special' ? (f.pveFreeSpecial ? 0 : S7 ? 3 : 2) : ARTS[art].cost) : ARTS[art].cost) + (f.fcFrostTax && ATTACK_ARTS.includes(art) ? 2 : 0) - (art === 'special' && f.crDiscount ? 2 : 0) - (art === 'special' && gtForm(f) === 2 && f.gtDiscountTurn === turnClock(side) ? 2 : 0) - storyStrikeDiscount(f, art, side) + Number(!!f.gravityArts && ATTACK_ARTS.includes(art)) + Number(!!f.sageTax && ATTACK_ARTS.includes(art)) + waveArtTax(side, opponent && act(opponent), ATTACK_ARTS.includes(art), PE) + (ATTACK_ARTS.includes(art) ? batchTax(art, side, opponent, PE) : 0))
const healHP = (f, amount) => {
  if (f.deadZoneEnemy) return 0 // Dead Zones: enemies never heal
  const reduced = amount > 0 && f.hp < f.max && f.crHealCut
  if (reduced) f.crHealCut = false
  const gain = Math.min(f.max - f.hp, Math.round(amount * (f.curseOwner ? .5 : 1) * (reduced ? .5 : 1) * (f.crucibleHalf ? .5 : 1)))
  f.hp += gain
  if (gain > 0) f.recapHealing = (f.recapHealing || 0) + gain
  return gain
}
const addFlame = f => { f.flame = Math.min(3, (f.flame || 0) + 1) }
const artBit = { strike: 1, blast: 2, special: 4 }
function setActive(side, index, forced = false) {
  if (side.active === index) return
  const leaving = act(side)
  if (!forced) turnSwitchLeaving(side, leaving)
  if (!side.turnPve) leaving.heat = 0
  if (leaving.pe.shisuiFlicker) leaving.flickerEntry = null
  side.active = index
  side.switchSerial = (side.switchSerial || 0) + 1
  const entering = act(side)
  const kit = PE(leaving)
  if (!forced && !leaving.ko && kit.storyCover && !leaving.storyCoverUsed) {
    leaving.storyCoverUsed = true
    entering.shieldHp = Math.max(entering.shieldHp, Math.round(entering.max * kit.storyCover))
    side.ki = Math.min(KI_MAX, side.ki + (kit.storyCoverEnergy || 0))
    pasNote(leaving, kit.storyCoverEnergy ? 'COVER · SHIELD AND +1 ENERGY' : 'COVER · SHIELD')
  }
  if (entering.pe.shisuiFlicker) entering.flickerEntry = side.formTurn || 0
}
function refill(s) {
  if (s.turnPve) { fixedTurnHand(s, ARTS, gtForm(act(s)) === 4, () => rnd(s)); return }
  while (s.hand.length < HAND) s.hand.push(drawOne(s))
  // never get stuck: a hand with no attacks swaps its oldest card for a fresh draw (up to 3 tries)
  for (let t = 0; t < 3 && !s.hand.some(a => ATTACK_ARTS.includes(a)); t++) { s.hand.shift(); s.hand.push(drawOne(s)) }
}
const weakestBench = (side, active) => side?.team.filter(f => f !== active && !f.ko).sort((a, b) => a.hp - b.hp)[0]
function syncReworkMatchup(side, foe) {
  const a = act(side), d = act(foe)
  a.aizenSealed = d.aizenSealed = false
  const sealA = !!PE(d).aizen, sealD = !!PE(a).aizen
  a.aizenSealed = sealA
  d.aizenSealed = sealD
  for (const [f, enemy] of [[a, d], [d, a]]) if (PE(f).garou) {
    for (const stat of ['pwr', 'ki', 'def']) f[stat] = Math.max(f[stat], enemy[stat])
  }
}
const basicArt = kind => kind === 'strike' || kind === 'blast'
const shinobiAlly = (side, id, excluded) => side?.team.find(f => f !== excluded && !f.ko && PE(f).shinobi === id)
const sealActive = (fighter, side) => (fighter.shinobiSeal || 0) > (side?.formTurn || 0)

const crewMember = f => f.card.anime === 'OP' &&
  ['Straw Hat Pirates', 'Straw Hats'].includes(f.card.faction)
const crewOpening = (attacker, target, side) => {
  if (!crewMember(attacker) || !target.crewOpening) return null
  return side?.team.find(f => f.key === target.crewOpening && f.card.name !== attacker.card.name)
}

function surviveHogyoku(fighter) {
  if (fighter.hp > 0 || !fighter.hogyokuSave) return false
  fighter.hogyokuSave = false
  fighter.hp = 1
  pasNote(fighter, 'HŌGYOKU · SURVIVED AT 1 HP')
  return true
}

function newGenSignatureBudget(att, def, side, kind) {
  // Specials and Ultimates share a per-target budget across their follow-up hits.
  if (!att.newGenBoss || !['strike', 'blast', 'special', 'ult', 'burst'].includes(kind)) return null // every boss attack shares one per-turn budget per target
  if (!side.newGenSignature || side.newGenSignature.turn !== (side.formTurn || 0)) {
    side.newGenSignature = { turn: side.formTurn || 0, targets: new WeakMap() }
  }
  const { targets } = side.newGenSignature
  const fraction = (att.ngEnrage === 2 && !isAoe(att.card) ? .7 : .45) + (side.newGenPunished ? .15 : 0) // late single-target bosses can finish fighters
  const limit = Math.max(1, Math.floor(def.max * fraction))
  const remaining = Math.max(0, limit - (targets.get(def) || 0))
  return { remaining, spend: damage => targets.set(def, limit - remaining + damage) }
}

// ---- rework kits (old game, cards with rwk) ----
const RWK = f => (f && f.card && f.card.rwk) || {}
function rwPre(att, def, kind, A, D) {
  const k = RWK(att), q = RWK(def); let m = 1, pierce = 0, noDodge = 0
  if (k.low && att.hp / att.max < k.low[0] / 100) m *= 1 + k.low[1] / 100
  if (att.rwHollowT > 0 && k.hollow) m *= 1 + k.hollow[1] / 100
  if (kind === 'special' && k.mark && (def.rwMark || 0) >= k.mark) { m *= 1 + k.markSp / 100; def.rwMark = 0; pasNote(att, 'NIGEKI KESSATSU') }
  if (kind === 'special' && k.spDouble) { m *= 1.6; pasNote(att, 'SHUNKŌ · 2 HITS') }
  if (kind === 'special' && k.spNoDodge) noDodge = 1
  if (kind === 'ult' && k.ultPierce) pierce = 1
  if (A?.rwTeamDmg) m *= 1 + A.rwTeamDmg / 100
  if (q.low && def.hp / def.max < q.low[0] / 100) m *= 1 - q.low[2] / 100
  if (D?.rwTeamDrT > 0) m *= 1 - (D.rwTeamDr || 0) / 100
  return { m, pierce, noDodge }
}
function rwAfter(att, def, kind, res, A, D) {
  const k = RWK(att), q = RWK(def)
  if (/DODG/.test(res.miss || '') && q.dodgeEnergy && D && def.rwDodgeT !== turnClock(D)) { def.rwDodgeT = turnClock(D); D.ki = Math.min(KI_MAX, D.ki + 1); pasNote(def, 'FLASH STEP · +1 ENERGY') }
  if (!(res.dmg > 0) || def.ko && !q.hollow) return
  if (k.mark) def.rwMark = Math.min(k.mark, (def.rwMark || 0) + 1)
  if (k.frost && (def.rwFrost || 0) < k.frost) { def.rwFrost = (def.rwFrost || 0) + 1; def.spd = Math.round(def.spd * (1 - k.frostSpd / 100)) }
  if (kind === 'special' && k.spFreeze && (def.rwFrost || 0) >= k.frost) { def.frozen = 1; def.rwFrost = 0; pasNote(att, 'TSUKISHIRO · FROZEN') }
  if (kind === 'special' && k.spTeamDr && A) { A.rwTeamDr = k.spTeamDr; A.rwTeamDrT = 2; pasNote(att, 'PETAL WALL · TEAM -' + k.spTeamDr + '% DMG') }
  if (kind === 'ult') {
    if (k.ultFreeze && !def.ko) { def.frozen = 1; pasNote(att, 'FROZEN') }
    if (k.ultTeamHeal && A) for (const f of A.team) if (!f.ko) healHP(f, f.max * k.ultTeamHeal / 100)
    if (k.senkei && !att.rwSenkei && D) { att.rwSenkei = 1; D.rwNoSwitch = k.senkei; pasNote(att, 'SENKEI · NO ESCAPE') }
    if (k.ultReturn && att.rwAbsorbed && !def.ko) { def.hp = Math.max(1, def.hp - Math.round(att.rwAbsorbed * k.ultReturn / 100)); att.rwAbsorbed = 0; pasNote(att, 'CERO DOBLE · RETURNED') }
  }
  if (def.ko && q.hollow && !def.rwHollowUsed) { def.rwHollowUsed = 1; def.ko = false; def.hp = Math.round(def.max * q.hollow[0] / 100); def.rwHollowT = q.hollow[2]; pasNote(def, 'HOLLOW MASK · BACK AT ' + q.hollow[0] + '%') }
}
function rwAbsorb(att, def, base, stat, kind, D) {
  const q = RWK(def); if (!q.absorbBlast || kind !== 'blast' || !D || def.rwAbsorbT === turnClock(D)) return null
  def.rwAbsorbT = turnClock(D); def.rwAbsorbed = Math.round(base * (stat / 80) * (100 / (60 + def.def * .5))); D.ki = Math.min(KI_MAX, D.ki + 1); pasNote(def, 'ABSORBED · +1 ENERGY')
  return { dmg: 0, hpDamage: 0, crit: false, mu: 1, miss: 'ABSORBED' }
}
function hit(att, def, base, stat, pierce, A, D, kind, ranged = rangedHit(att, kind), mod = {}) {
  if (!S7 && !def.ko && !att.ko) { const ab = rwAbsorb(att, def, base, stat, kind, D); if (ab) return ab }
  if ((A?.turnPve || D?.turnPve) && (att.ko || def.ko)) return { dmg: 0, hpDamage: 0, crit: false, mu: 1, miss: 'KO' }
  if (!S7 && ['strike', 'blast', 'special', 'ult'].includes(kind)) { const r = rwPre(att, def, kind, A, D); base *= r.m; if (r.pierce) pierce = true; if (r.noDodge) mod = { ...mod, noDodge: 1 } }
  const result = legacyHit(att, def, base, stat, pierce, A, D, kind, ranged, mod)
  if (!S7) rwAfter(att, def, kind, result, A, D)
  damageTurnGauge(D, def, result)
  if (S7) s7kAfterHit(att, def, A, D, result, kind)
  if (S7 && A && def.ko && PE(att).s7koKi && !def.s7koPaid) { def.s7koPaid = 1; A.ki = Math.min(10, A.ki + PE(att).s7koKi); pasNote(att, 'KO · +' + PE(att).s7koKi + ' KI') }
  return result
}
function legacyHit(att, def, base, stat, pierce, A, D, kind, ranged = rangedHit(att, kind), mod = {}) {
  const pa = A ? passives(A) : {}, pd = D ? passives(D) : {}, ea = PE(att), ed = ea.antiKit || mod.sever ? {} : PE(def) // Toji: enemy defensive kit is cancelled
  const offensive = ['strike', 'blast', 'special', 'ult'].includes(kind)
  if (S7 && ea.s7k?.turnFirst && A && (A.pveTurns || 0) >= (ea.s7k.turnFirst.from || 3) && att.s7tfT !== (A.pveTurns || 0)) mod = { ...mod, noDodge: 1 }
  if (S7 && offensive && (ea.s7k?.noDodge || A?.team.some(g => !g.ko && PE(g).s7k?.judge))) mod = { ...mod, noDodge: 1 } // Mastered Ultra Instinct / Belmod THE JUDGE
  if (S7 && att.s7dbl) mod = { ...mod, noDodge: 1, ignoreDR: 1 }
  if (S7 && kind === 'special' && ea.s7k?.spIgnoreDR) mod = { ...mod, ignoreDR: 1 } // Ultimate Gohan / Revived Zamasu
  if (S7 && kind === 'special' && ea.s7k) mod = { ...mod, noDodge: mod.noDodge || ea.s7k.spNoDodge || (ea.s7k.x10 && !att.s7x10Done && (att.s7hits || 0) >= (ea.s7k.x10.at || 10)), halfDR: ea.s7k.spHalfDR }
  if (S7 && ea.s7k?.gauge && (att.s7g || 0) >= 100) mod = { ...mod, noDodge: 1 }
  const gtAction = A?.reworkAction
  if (offensive && ea.gtForm === 5 && gtAction != null) {
    if (att.gtPierceTurn !== turnClock(A)) {
      att.gtPierceTurn = turnClock(A)
      att.gtPierceAction = gtAction
    }
    if (att.gtPierceAction === gtAction) { pierce = true; mod = { ...mod, noDodge: true } }
  }
  if (kind === 'ult' && ea.ftErza) {
    mod = { ...mod, noDodge: true }
    if (att.ftErzaBreakTurn === turnClock(A)) base *= 1.5
  }
  const ice = (kind === 'special' || kind === 'ult') && def.ftIce
  if (ice) base *= 1.4
  let sharinganRead = false
  if (offensive && ed.storyRead && A && !unwritten(att)) {
    const entry = (A.switchSerial || 0) + ':' + att.key
    if (def.storyObserved?.entry !== entry) {
      def.storyObserved = { entry }
      def.storyPierce = null
    }
    const observation = def.storyObserved
    const action = A.reworkAction || 0
    if (observation.action !== action) {
      if (!observation.used && observation.kind === kind) {
        observation.used = true
        observation.repeated = action
        def.storyPierce = entry
        pasNote(def, 'SHARINGAN READ · DAMAGE REDUCED')
      }
      observation.kind = kind
      observation.action = action
    }
    sharinganRead = observation.used && observation.repeated === action
  }
  const mark = offensive && def.storyMark
  const useMark = mark && A?.team.some(f => f.key === mark.source) && mark.source !== att.key

  const raidOpening = offensive && A?.raidOpening
  if (raidOpening) base *= 1.35
  if (offensive && A?.courtRepeat) base *= .65
  if (offensive && att.ifritIgnited) base *= 1.35
  const clock = A?.formTurn || 0
  const attackKit = ea.shinobi, defenseKit = ed.shinobi
  if (offensive && !mod.noDodge && ed.batch === 'yoruichi' && A && D && def === act(D) && def.batchFlashTurn !== clock) {
    def.batchFlashTurn = clock
    if (D.waveArtRunning) D.waveDodgeTarget = def
    D.ki = Math.min(KI_MAX, D.ki + 1)
    D.gauge = Math.min(GAUGE_MAX, D.gauge + 10)
    def.batchFlash = true
    hit(def, att, 360, def.pwr, true, D, A, 'counter')
    pasNote(def, 'FLASH GODDESS · COUNTER · +1 ENERGY · +10% ULT')
    return { dmg: 0, hpDamage: 0, crit: false, mu: 1, miss: 'DODGED' }
  }
  if (kind !== 'redirect' && !mod.sever) {
    if (defenseKit === 22 && basicArt(kind) && (def.card.maxed || def.card.dia >= 7) && !def.sageDodged) {
      def.sageDodged = true
      att.sageTax = (A?.formTurn || 0) + 2
      if (A) hit(def, att, 100, def.pwr, false, D, A, 'counter')
      pasNote(def, 'SNAKE SAGE COUNTER')
      return { dmg: 0, crit: false, mu: 1, miss: 'DODGED' }
    }
    if (!mod.noDodge && offensive && ed.nikaDodge && def.nikaTurn !== clock) {
      def.nikaTurn = clock
      if (D?.waveArtRunning) D.waveDodgeTarget = def
      pasNote(def, 'RUBBER WORLD · DODGED')
      return { dmg: 0, crit: false, mu: 1, miss: 'DODGED' }
    }
    if (offensive && ranged && ed.magicEater && def.magicTurn !== clock) {
      def.magicTurn = clock
      if (D) D.ki = Math.min(KI_MAX, D.ki + 2)
      if (D?.waveArtRunning) D.waveDodgeTarget = def
      pasNote(def, 'MAGIC EATER · +2 ENERGY')
      return { dmg: 0, crit: false, mu: 1, miss: 'ABSORBED' }
    }
    if (!mod.noDodge && D?.waveArtRunning && D.waveDodgeTarget === def) return { dmg: 0, crit: false, mu: 1, miss: 'DODGED' }
    if (!mod.noDodge && ed.godspeed && !def.waveDodged) {
      def.waveDodged = true
      if (D?.waveArtRunning) D.waveDodgeTarget = def
      pasNote(def, 'GODSPEED · DODGED')
      return { dmg: 0, crit: false, mu: 1, miss: 'DODGED' }
    }
    // defensive dodges / nullifies first
    if (def.cylinder && A !== D) { def.cylinder = 0; const r = Math.round(base * (stat / 80) * (100 / (60 + att.def * .5)) * 1.2); att.hp = Math.max(0, att.hp - r); if (att.hp <= 0 && !surviveHogyoku(att) && !gtSurvive(att, A) && !shrineWaveSurvive(att, pasNote) && !fusionCaptainSave(att, A, pasNote) && !fairySurvive(att, A, PE, pasNote)) att.ko = true; att.taken = (att.taken || 0) + r; pasNote(def, 'MAGIC CYLINDER · ' + r.toLocaleString() + ' REFLECTED'); return { dmg: 0, crit: false, mu: 1, miss: 'REFLECTED' } }
    if (offensive && kind === 'blast' && A && D && (ed.samehada || ed.ukitakeReturn)) {
      const turn = turnClock(A)
      if (def.releaseAbsorbTurn !== turn) {
        def.releaseAbsorbTurn = turn
        if (ed.samehada) {
          def.samehadaCharge = Math.min(3, (def.samehadaCharge || 0) + 1)
          healHP(def, def.max * .12)
          if (A.ki > 0) { A.ki--; D.ki = Math.min(KI_MAX, D.ki + 1) }
        } else {
          def.ukitakeCharge = true
          D.ki = Math.min(KI_MAX, D.ki + 2)
        }
        pasNote(def, ed.samehada ? 'SAMEHADA · BLAST ABSORBED' : 'TWIN FISH · BLAST STORED')
        return { dmg: 0, hpDamage: 0, crit: false, mu: 1, miss: 'ABSORBED' }
      }
    }
    if (offensive && A && D && ed.vermilionEye && !mod.noDodge) {
      const action = A.reworkAction, turn = turnClock(A)
      const previous = def.vermilionObserved
      if (!previous || previous.action !== action || previous.turn !== turn) {
        def.vermilionObserved = { action, turn, kind }
        if (previous?.kind === kind && def.vermilionCounterTurn !== turn) {
          def.vermilionCounterTurn = turn
          def.vermilionReady = true
          if (D.waveArtRunning) D.waveDodgeTarget = def
          hit(def, att, 530, def.pwr, true, D, A, 'counter')
          pasNote(def, 'VERMILION EYE · COUNTER')
          return { dmg: 0, hpDamage: 0, crit: false, mu: 1, miss: 'DODGED' }
        }
      }
    }
    if (ed.absorbRanged && ranged) {
      if (kind === 'blast') {
        const alreadyMatched = def.absorbSource === att.key && def.absorbed === 4
        absorbBlast(att, def)
        if (!alreadyMatched && def.absorbed === 4) PASLOG?.push({ f: def, highlight: 'reached or exceeded ' + att.card.name + '’s Power, Energy and Defense after absorbing four blasts.' })
      }
      if (D) D.ki = Math.min(KI_MAX, D.ki + 1)
      pasNote(def, kind === 'blast' ? `BLAST ABSORBED · ${def.absorbed}/4 · +1 ENERGY` : 'ENERGY ABSORBED · +1 ENERGY')
      return { dmg: 0, crit: false, mu: 1, miss: 'ABSORBED' }
    }
    if (def.firstNull > 0 && !ea.antiKit) { def.firstNull--; pasNote(def, 'NULLIFIED'); return { dmg: 0, crit: false, mu: 1, miss: 'NULLIFIED' } }
    if (kind === 'ult' && !ea.antiKit && !mod.noDodge && def.ultDodge > 0) { def.ultDodge--; pasNote(def, 'ERASED'); return { dmg: 0, crit: false, mu: 1, miss: 'ERASED' } }
    if (S7 && offensive && !mod.noDodge && def.s7dodgeNext > 0) { def.s7dodgeNext--; pasNote(def, 'DODGED'); return { dmg: 0, crit: false, mu: 1, miss: 'DODGED' } }
    if (S7 && offensive && !mod.noDodge) { const ad = s7auto(def, A, D); if (ad) { pasNote(def, ad); return { dmg: 0, crit: false, mu: 1, miss: 'DODGED' } } }
    const s7dv = S7 ? Math.min(def.card?.r === 'X' || def.card?.myth ? 30 : 25, (ed.dodge || 0) + s7dg(def, D)) : (ed.dodge || 0) + (def.spdDodge || 0) // Seven Stars: dodge cap 25% (Supreme 30%)
    if (!mod.noDodge && s7dv && rnd(A || D) * 100 < s7dv) {
      if (D && ed.uiEnergy && def.uiEnergyTurn !== clock) {
        def.uiEnergyTurn = clock
        D.ki = Math.min(KI_MAX, D.ki + 2)
      }
      if (ed.muiCounter && offensive && A && D && def.muiCounterTurn !== clock) {
        def.muiCounterTurn = clock
        const counter = hit(def, att, 220, def.pwr, false, D, A, 'counter')
        pasNote(def, 'ULTRA INSTINCT COUNTER · ' + counter.dmg + ' DMG')
      }
      pasNote(def, 'DODGE'); return { dmg: 0, crit: false, mu: 1, miss: 'DODGE' } }
    if (!D?.team.some(f => f !== def && !f.ko && !D.antithesisUsed && PE(f).lastDoor === 'antithesis') && ea.onePunch && kind === 'strike' && !att.shisuiArtDamp && !(ed.remSacrifice && !def.waveRemUsed) && !(ed.yhwach && !def.futureUsed) && !D?.team.some(f => !f.ko && PE(f).choso && !D.chosoSaved) && !D?.team.some(f => f !== def && !f.ko && PE(f).shinobi === 17 && !f.bondUsed) && !def.campaignTell && !def.encounterPhase && !def.scoreBoss && !def.deadZoneEnemy && !(ed.crew === 'asura' && def.endure > 0) && def.rivalBarrier == null && def.card.r !== 'X' && rnd(A || D) * 100 < ea.onePunch) { const d0 = def.hp; if (!ea.antiKit && rewriteLethalHit(def, D, PE, healHP, pasNote)) return { dmg: 0, hpDamage: 0, crit: false, mu: 1, miss: 'REJECTED' }; def.hp = 0; if (!surviveHogyoku(def)) { if (gtSurvive(def, D)) pasNote(def, 'SAIYAN RESOLVE · SURVIVED'); else if (!shrineWaveSurvive(def, pasNote) && !fusionCaptainSave(def, D, pasNote) && !fairySurvive(def, D, PE, pasNote)) { def.ko = true; att.kos++ } } att.dealt += d0; pasNote(att, 'ONE PUNCH'); return { dmg: d0, crit: true, mu: 1 } }
  }
  if (offensive && !mod.noDodge && ed.batch && def.batchDodge && (ed.batch !== 'juvia' || kind === 'strike')) {
    def.batchDodge = false
    if (D?.waveArtRunning) D.waveDodgeTarget = def
    if (ed.batch === 'muichiro') def.batchCounter = true
    if (ed.batch === 'mirio' && A && D && !att.ko) hit(def, att, 510, def.pwr, true, D, A, 'counter')
    pasNote(def, ed.batch === 'mirio' ? 'PERMEATION COUNTER' : 'DODGED')
    return { dmg: 0, crit: false, mu: 1, miss: 'DODGED' }
  }
  if (offensive && att.batchChill) {
    if (att.batchChillAction == null) att.batchChillAction = A?.reworkAction ?? 0
    if (att.batchChillAction === (A?.reworkAction ?? 0)) base *= .5
    else att.batchChill = false
  }
  const opening = offensive && !mod.followup && crewOpening(att, def, A)
  if (opening && ea.crew === 'asura' && kind === 'ult') base *= 1.25
  let ignoreDef = mod.ignoreDef || 0
  if (offensive && A && def.sharinganReveal && def.sharinganReveal !== att.key) {
    def.sharinganReveal = null
    ignoreDef = Math.max(ignoreDef, .15)
  }
  const crit = rnd(A || D) < .08 + att.tec / 1200 + (pa.crit || 0) / 100 + (ea.crit || 0) / 100 || (ea.every3crit && (att.attacks + 1) % 3 === 0)
  const elemental = matchup(att, def)
  const mu = mod.sever ? Math.max(1, elemental) : elemental
  let dmg = base * (stat / 80) * (100 / (60 + def.def * .5 * (1 - (def.shred || 0) / 100) * (1 - ignoreDef))) * (0.92 + rnd(A || D) * .16) * (crit ? (ea.critMult || 1.5) : 1) * mu
  const tagB = att.card.tag ? kitNum(att.card, /\+(\d+)% damage/) : 0; if (tagB) dmg *= 1 + tagB / 100
  // attacker passive multipliers
  // Aokiji cancels the stage bonus when he takes the hit.
  const worldMonarch = ed.stopWorldMonarch ? (ea.worldMonarch || 0) : 0
  const reversed = (att.reversalUntil || 0) > clock
  const suppressBuffs = reversed || sealActive(att, A)
  let m = 1 + ((ea.dmg || 0) - worldMonarch) / 100 + (suppressBuffs ? 0 : (att.rage || 0) + (att.arise || 0)) / 100
  if (ea.ramp && !suppressBuffs) m += Math.min(ea.rampMax || 99, ea.ramp * att.turns) / 100
  if (ea.stack && !suppressBuffs) m += Math.min(ea.stackMax || 99, ea.stack * att.hitsTaken) / 100
  if (ea.dmgLow && att.hp / att.max * 100 < (ea.lowAt || 50)) m += ea.dmgLow / 100
  if (ea.ablaze && att.hp / att.max < .3) m += ea.ablaze / 100
  if (ea.exec && def.hp / def.max < .4) { m += ea.exec / 100; pasNote(att, 'EXECUTE +' + ea.exec + '%') }
  if (ea.vsHigh && def.card.ovr > att.card.ovr) m += ea.vsHigh / 100
  if (ea.vsCat?.some(tag => (def.card.cat || []).includes(tag))) m += ea.vsCatB / 100
  if (ea.vsAnime && def.card.anime === ea.vsAnime) m += ea.vsAnimeB / 100
  if (ea.rika) { m += ea.rika / 100; pasNote(att, 'RIKA +' + ea.rika + '%') }
  if (ea.blackflash && rnd(A || D) * 100 < ea.blackflash) { m *= 2.5; pasNote(att, "BLACK FLASH") }
  if (S7 && D) for (const g of D.team) { const au = !g.ko && PE(g).s7k?.aura; if (au) m -= (au.dmg || 0) / 100 } // ANGEL'S AURA (Whis): the whole enemy team hits softer
  if (ed.resistCat?.some(tag => tagsOf(att.card).includes(tag))) m -= (ed.resistCatB || 0) / 100 // Dead Zone rule: enemies shrug off a chosen aura
  const isSpecialOrUltimate = kind === 'special' || kind === 'ult'
  if (ed.weakTo) {
    const hitsWeakness = ed.weakTo.some(t => tagsOf(att.card).includes(t)) ||
      (ed.championWeakness && ea.championWeakness && isSpecialOrUltimate)
    if (hitsWeakness) { m += (ed.weakB || 50) / 100; att.hitWeak = 1 }
    else m -= (def.deadZoneEnemy ? Math.min(30, ed.resist || 0) : (ed.resist || 0)) / 100
  }
  if (ea.vsRole && def.card.role === ea.vsRole) m += ea.vsRoleB / 100
  if (ea.vsType && ea.vsType.includes(def.card.t)) m += ea.vsTypeB / 100
  if (ea.avenge && A && A.team.some(f => f.ko && f !== att)) m += ea.avenge / 100
  if (ea.lastStand && A && alive(A).length === 1) m += ea.lastStand / 100
  if (ea.prideStack && D) m += ea.prideStack * alive(D).length / 100
  if (kind === 'strike' && ea.strikeBoost) m += ea.strikeBoost / 100
  if (kind === 'special' && ea.spec) m += ea.spec / 100
  if (kind === 'ult' && ea.ultBoost && !(ea.ultBoost === 60 && att.ultFired)) m += ea.ultBoost / 100
  if (ea.opener && !att.opened) { m += ea.opener / 100; att.opened = 1 }
  if (A && !suppressBuffs) {
    m += (A.teamDmg || 0) / 100
    if (A.team.some(f => f !== att && !f.ko && PE(f).batch === 'soiFon')) m += .2
    if (att.card.faction === 'Espada' || att.card.cat?.includes('Espada')) {
      const nelBonus = A.team.reduce((best, f) => f !== att && !f.ko ? Math.max(best, PE(f).nelEspada || 0) : best, 0)
      m += nelBonus / 100
    }
    if ((A.batchResolveUntil ?? -1) >= turnClock(A)) m += .2
  }
  if (ed.vuln) m += ed.vuln / 100
  if (ea.hellfire) m += (att.heat || 0) * .10
  if (ed.hellfire) m += (def.heat || 0) * .05
  if (ea.sickleMark && dmg > 0 && def.sashOwner === att.key) {
    def.sashOwner = null; att.sashReady = false; m += .35
    def.burn = Math.max(def.burn, 6); def.burnT = Math.max(def.burnT, 3)
    pasNote(att, 'BLOOD SICKLE · MARK CONSUMED')
  }
  if (ea.wheel) m += Math.min(32, 8 * att.hitsTaken) / 100
  // ---- Seven Stars kits (Dragon Ball Super / GT batch). Keys live in card.pas.e. ----
  if (S7 && offensive) {
    if (ea.s7ramp) m += Math.min(ea.s7rampMax || 30, ea.s7ramp * (att.s7on || 0)) / 100
    if (ea.s7exec && def.hp / def.max < (ea.s7execAt || .4)) m += ea.s7exec / 100
    if (ea.s7hiKi && A && A.ki >= 6) m += .15
    if (ea.s7avenge && A && A.team.some(f => f.ko && f !== att)) m += .1
    if (ea.s7low && kind === 'special') m += ea.s7low / 100 * (1 - att.hp / att.max)
    if (ea.s7k || att.s7b || A?.team?.some(g => PE(g).s7k?.support)) m += s7kOff(att, A, kind) / 100
    if (ea.s7k?.vs && (def.card.cat || []).some(c => ea.s7k.vs.cats.includes(c))) m += ea.s7k.vs.dmg / 100
    if (ea.s7k?.vsWeak && def.s7wk) m += ea.s7k.vsWeak / 100 // Ultimate Gohan: hits weakened enemies harder
    if (ea.s7k?.vsLow && def.hp / def.max < .5) m += ea.s7k.vsLow / 100
    if (ea.s7k?.vsHigh && (ea.s7k.vsHighAll || kind === 'special' || kind === 'ult') && def.hp / def.max > .5) m += ea.s7k.vsHigh / 100
    if (ea.s7golden && A) m += Math.max(5, 20 - 5 * Math.max(0, (A.pveTurns || 1) - 1)) / 100
    if (att.climbS) m += att.climbS * CLIMB_DMG / 100
    if (!att.climbOn) m = Math.min(m, 1 + (att.card?.r === 'X' || att.card?.myth ? 1 : .8) + (att.card?.p2 ? .5 : 0)) // all damage bonuses together cap at +80% (Supreme +100%); Part 2 units +130% (Supreme +150%)
  }
  dmg *= m * (att.embersSpent ? .75 : 1) * (A?.campaignDamage || 1) * (att.ngEnrage && att.hp < att.max * .5 ? (att.hp < att.max * .25 ? (att.ngEnrage === 2 ? 1.9 : 1.6) : (att.ngEnrage === 2 ? 1.45 : 1.3)) : 1) // late New Gen bosses enrage when low
  if (sharinganRead) dmg *= .6
  if (useMark && mark.kind === 'dogs') dmg *= 1.15
  if (pa.dmg) dmg *= 1 + pa.dmg / 100
  if (pd.dr && !mod.sever) dmg *= 1 - pd.dr / 100
  if (ed.deadCalm && def.deadCalm) { def.deadCalm = false; def.sunCounter = true; dmg *= .5; pasNote(def, 'DEAD CALM · COUNTER READY') }
  if (!S7 && ed.dr && !ea.trueDmg && !mod.ignoreDR) { dmg *= 1 - ed.dr * (mod.halfDR && ed.dr > 0 ? .5 : 1) / 100; if (ed.dr >= 10) pasNote(def, '-' + ed.dr + '% DMG') }
  if (S7 && offensive && !ea.trueDmg) {
    if (ed.s7spDR && (kind === 'special' || kind === 'ult')) dmg *= 1 - ed.s7spDR / 100
    if (ed.s7hiKi && D && D.ki >= 6) dmg *= .9
    if (ed.s7avenge && D && D.team.some(f => f.ko && f !== def)) dmg *= .9
    dmg *= s7kDef(def, D, att, kind, ea.trueDmg || mod.ignoreDR ? 0 : (ed.dr || 0) * (mod.halfDR && ed.dr > 0 ? .5 : 1))
  }
  if (S7 && offensive && ed.s7store) def.s7store = (def.s7store || 0) + dmg * ed.s7store / 100
  if (S7 && kind === 'special' && ea.s7store && att.s7store) { dmg += att.s7store; pasNote(att, 'REVENGE · +' + Math.round(att.s7store)); att.s7store = 0 }
  if (worldMonarch) { dmg *= .6; pasNote(def, 'ICE WALL · -40% DMG') }
  if (ed.adapt && !ea.trueDmg && !mod.ignoreDR) dmg *= 1 - Math.min(ed.adaptMax || 30, ed.adapt * def.hitsTaken) / 100
  if (ed.wheel && !mod.ignoreDR) { const seen = def.wheelSeen || (def.wheelSeen = {}); dmg *= 1 - Math.min(48, 12 * def.hitsTaken) / 100; if (seen[kind]) dmg *= .8; else seen[kind] = 1; if (def.hitsTaken < 4) pasNote(def, def.hitsTaken === 3 ? 'FULLY ADAPTED' : 'WHEEL TURNS · ' + (def.hitsTaken + 1)) }
  if (def.fort && !mod.sever) dmg *= .7
  if (offensive && ranged && ed.truthOrbs &&
      (def.orbTurn !== clock || (A?.reworkAction && def.orbAction === A.reworkAction))) {
    def.orbTurn = clock
    def.orbAction = A?.reworkAction
    dmg *= .5
  }
  if (ea.hiei && def.burnT) dmg *= 1.35
  if (ea.magicEater && isDragon(def.card)) dmg *= 1.3
  if (ea.mugetsu) dmg *= att.ultFired ? 1.1 : 1.25
  if (ea.kashimo && att.ultFired && kind !== 'ult') dmg *= 1.2
  if (att.reworkDamp) dmg *= .5
  if (offensive && D && !ea.antiKit && !mod.sever && !unwritten(att)) {
    const hypnosis = D.team.find(f => !f.ko && PE(f).aizen)
    if (hypnosis && (D.hypnosisTurn !== clock || (A?.reworkAction && D.hypnosisAction === A.reworkAction))) {
      D.hypnosisTurn = clock
      D.hypnosisAction = A?.reworkAction
      dmg *= .5
    }
  }
  if (A?.kuramaTarget === def.key) dmg *= 1.25
  if (A?.waveParasite === def.key) dmg *= 1.2
  if (ed.dweller && kind === 'blast') {
    const prevented = Math.round(dmg * .3)
    def.waveStored = prevented
    dmg -= prevented
  }
  if (offensive && att.uzuhikoWeaken) { dmg *= .75; att.uzuhikoWeaken = false }
  if (offensive && reversed) dmg *= .85
  if (offensive && !suppressBuffs && attackKit === 9 && att.turns <= 2) dmg *= 1.3
  if (offensive && !suppressBuffs && att.karmaSurge) { dmg *= 1.25; att.karmaSurge = false }
  if (basicArt(kind) && attackKit === 5 && def.karmaMark === att.key) { dmg *= 1.3; def.karmaMark = null }
  if (offensive && def.sunMoonMark && def.sunMoonMark !== att.key) { dmg *= 1.2; def.sunMoonMark = null }
  if (defenseKit === 8 && basicArt(kind) && def.hp > def.max / 2) dmg *= .8
  if (defenseKit === 14 && !mod.ignoreDR) dmg *= .8
  if (defenseKit === 21 && !mod.ignoreDR) {
    def.susanooStored = Math.min(Math.round(def.max * .4), (def.susanooStored || 0) + Math.round(dmg * .25))
    dmg *= .75
  }
  if (offensive && ranged && !def.rangedRead && [4, 6, 7].includes(defenseKit)) {
    def.rangedRead = true
    if (defenseKit === 4) dmg *= .65
    if (defenseKit === 6) def.amplifiedReturn = true
    else if (D) D.ki = Math.min(KI_MAX, D.ki + 1)
  }
  if (att.shisuiArtDamp) dmg *= .5
  const flicker = kind === 'strike' && ed.shisuiFlicker && def.flickerEntry != null && !def.flickerUsed
  if (flicker) { dmg *= .5; def.flickerUsed = true; pasNote(def, 'BODY FLICKER · STRIKE DAMAGE HALVED') }
  const flickerPierce = kind === 'strike' && ea.shisuiFlicker && att.flickerPierce
  if (flickerPierce) att.flickerPierce = false
  const barrier = chargeBarrier(def, kind, ranged)
  if (!mod.sever) dmg *= barrier.multiplier * (def.rivalFlame ? .6 : 1)
  if (barrier.remaining != null) pasNote(def, barrier.remaining ? 'DESTRUCTION BARRIER · ' + barrier.remaining + '/3' : 'DESTRUCTION BARRIER BROKEN')
  const pierceAll = pierce || flickerPierce || ea.pierce || (ea.wheel && att.hitsTaken >= 4) || (kind === 'strike' && ea.pierceStrike) || (kind === 'special' && ea.pierceSpec)
  if (sealActive(def, D)) clearShinobiBuffs(def)
  const signatureBudget = A && newGenSignatureBudget(att, def, A, kind)
  if (signatureBudget) dmg = Math.min(dmg, signatureBudget.remaining)
  const piercedGuard = !!def.guard && !!pierceAll
  const blocked = def.guard && !pierceAll
  if (blocked && offensive && ed.crVegeta) {
    def.crShineCharge = Math.min(3, (def.crShineCharge || 0) + 1)
    pasNote(def, 'FINAL SHINE · ' + def.crShineCharge * 20 + '% BONUS')
  }
  if (offensive && ed.queen && def.guard && pierceAll) {
    def.queenCharge = 0
    pasNote(def, 'BRACHIO LAUNCHERS · DISARMED')
  }
  if (def.guard) {
    if (blocked) {
      dmg = guardedDamage(dmg, def.max, ed.guardStrong)
      if (offensive && ed.batch === 'gyomei') def.batchCounter = true
    }
    const merlin = offensive && blocked && !ea.antiKit && !mod.sever && D?.team.find(f => !f.ko && PE(f).batch === 'merlin' && f.batchGuardTurn !== turnClock(D))
    if (merlin) { merlin.batchGuardTurn = turnClock(D); pasNote(merlin, 'INFINITY · GUARD EXTENDED') }
    else def.guard = 0
  }
  dmg = mod.fixedDamage ?? (Math.max(1, Math.round(dmg)) + (mod.stored || 0))
  if (def.gtSaved && def.gtSaveTurn === turnClock(D)) dmg = Math.round(dmg * .5)
  if (ed.gtForm === 1 && !def.turns) dmg = Math.round(dmg * .75)
  if (signatureBudget) {
    dmg = Math.min(dmg, signatureBudget.remaining)
    signatureBudget.spend(dmg)
  }
  const shieldBeforeHit = def.shieldHp
  if (mod.batchStrip) def.shieldHp = 0
  if (def.shieldHp > 0) { const s2 = Math.min(def.shieldHp, dmg); def.shieldHp -= s2; dmg -= s2; if (s2) { def.recapShielded = (def.recapShielded || 0) + s2; pasNote(def, 'SHIELD') } }
  if (ed.elasticLove && shieldBeforeHit > 0 && def.shieldHp === 0) def.elasticCharged = true
  if (offensive && ea.batch === 'gildarts' && (piercedGuard || (shieldBeforeHit > 0 && !def.shieldHp))) {
    att.batchCrush = true
    pasNote(att, 'CRUSH · FOLLOW-UP READY')
  }
  if (offensive && !ea.antiKit && !mod.sever) {
    const remaining = batchDefense(att, def, dmg, D, mod.area || (kind === 'special' && isAoe(att.card)), PE, pasNote)
    if (dmg > 0 && remaining === 0) return { dmg: 0, hpDamage: 0, crit: false, mu, miss: 'INTERCEPTED' }
    dmg = remaining
  }
  const shibai = offensive && !mod.sever && !mod.area && !(kind === 'special' && isAoe(att.card)) && kind !== 'burst' && !ea.antiKit && shinobiAlly(D, 14, def)
  if (shibai && dmg > 0 && alive(D).filter(f => f !== shibai).every(f => f.hp / f.max >= def.hp / def.max)) {
    const share = Math.round(dmg * .3)
    const redirected = Math.min(shibai.hp, Math.round(share * .8))
    dmg -= share
    shibai.hp -= redirected
    shibai.taken = (shibai.taken || 0) + redirected
    if (!shibai.hp && !surviveHogyoku(shibai)) { shibai.ko = true; att.kos++ }
    att.dealt += redirected
    pasNote(shibai, 'DIVINE VESSEL')
  }
  const jinbe = offensive && !mod.sever && !mod.area && kind !== 'burst' && !(kind === 'special' && isAoe(att.card)) &&
    !ea.antiKit && dmg > 0 && def.hp < def.max / 2 &&
    D?.team.find(ally => ally !== def && !ally.ko && !ally.helmUsed && PE(ally).crew === 'helm')
  if (jinbe) {
    jinbe.helmUsed = true
    const share = Math.round(dmg * .35)
    dmg -= share
    const redirected = hit(att, jinbe, 0, stat, true, A, D, 'redirect', false, { fixedDamage: share })
    if (!jinbe.ko && !att.ko) {
      hit(jinbe, att, 110, jinbe.pwr, false, D, A, 'counter')
      if (!att.ko) att.crewOpening = jinbe.key
    }
    pasNote(jinbe, 'FISH-MAN KARATE · ' + redirected.dmg + ' DAMAGE TAKEN')
  }
  const uryu = offensive && !mod.sever && dmg >= def.hp && def.hp > 0 && !D?.antithesisUsed &&
    D?.team.find(ally => ally !== def && !ally.ko && PE(ally).lastDoor === 'antithesis')
  if (uryu && !att.ko) {
    D.antithesisUsed = true
    const reversal = Math.min(dmg, Math.round(att.max * .5), att.hp)
    att.hp -= reversal
    if (!att.hp && !surviveHogyoku(att)) { att.ko = true; uryu.kos++ }
    uryu.dealt += reversal
    pasNote(uryu, 'ANTITHESIS · ' + reversal + ' DAMAGE REVERSED')
    return { dmg: 0, crit: false, mu, miss: 'REVERSED' }
  }
  if (raidOpening && dmg > 0) { A.raidOpening = false; pasNote(att, 'RAID OPENING') }
  if (useMark && dmg > 0) {
    def.storyMark = null
    if (mark.kind === 'quincy') A.ki = Math.min(KI_MAX, A.ki + 1)
    pasNote(att, mark.kind === 'quincy' ? 'COVERING FIRE · +1 ENERGY' : 'DIVINE DOGS · FOLLOW-UP')
  }
  const previousHP = def.hp
  if (def.newGenBoss) dmg = Math.min(dmg, Math.ceil(def.max * def.newGenIncomingHitCap))
  // SEVEN STARS PvE (DBL-style): arts chip, Specials swing, only an Ultimate can take a big chunk in one go
  const kHC = PE(def).s7k?.hitCap; if (kHC && !def.s7hitCap) def.s7hitCap = kHC
  if (S7 && D?.turnPve && !def.s7hitCap) { const lim = kind === 'ult' ? .6 : kind === 'special' ? .38 : kind === 'strike' || kind === 'blast' ? .2 : .25; dmg = Math.min(dmg, Math.ceil(def.max * lim)) }
  if (def.s7hitCap) { const cap = Math.ceil(def.max * def.s7hitCap); if (dmg > cap) { dmg = cap; if (!def.s7capNote) { def.s7capNote = 1; pasNote(def, 'TOO STRONG · ONE HIT CAN ONLY TAKE ' + Math.round(def.s7hitCap * 100) + '%') } } }
  if (dmg >= def.hp && !ea.antiKit && !mod.sever && rewriteLethalHit(def, D, PE, healHP, pasNote))
    return { dmg: 0, hpDamage: 0, crit: false, mu, miss: 'REJECTED' }
  const hpDamage = Math.min(def.hp, dmg)
  if (offensive && hpDamage > 0) {
    if (D?.team.some(f => !f.ko && PE(f).batch === 'orihime')) def.batchLastHit = hpDamage
    if (ed.batch === 'diane') def.batchQuake = Math.min(3, (def.batchQuake || 0) + 1)
  }
  def.hp = Math.max(0, def.hp - dmg); if (def.hp < 1) def.hp = 0; att.dealt += dmg; def.hitsTaken++
  if (D && hpDamage > 0 && (ed.gtForm === 1 || ed.gtForm === 4) && def.gtHitTurn !== turnClock(D)) {
    def.gtHitTurn = turnClock(D)
    if (ed.gtForm === 1) {
      D.ki = Math.min(KI_MAX, D.ki + 1)
      D.gauge = Math.min(GAUGE_MAX, D.gauge + 15)
      pasNote(def, 'SAIYAN RESOLVE · +1 ENERGY · +15% ULT')
    } else {
      def.gtRage = Math.min(3, (def.gtRage || 0) + 1)
      pasNote(def, 'GREAT APE RAGE · ' + def.gtRage + '/3')
    }
  }
  if (ea.crToji === 1 && shieldBeforeHit > 0 && def.shieldHp === 0) att.crBrokeShield = true
  if (hpDamage > 0) {
    fairyCharge(D, def, turnClock(D), PE, pasNote)
    if (ice) {
      def.ftIce = null
      if (ice === att.key && ea.ftGray) healHP(att, att.max * .2)
      pasNote(att, 'DEVIL ICE · SHATTERED')
    }
  }
  // on-hit passives
  if (dmg > 0 && kind === 'strike' && ea.lifeErosion && A && D && att.erosionTurn !== (A.formTurn || 0)) {
    att.erosionTurn = A.formTurn || 0
    const removed = Math.min(def.max - 1, Math.round((def.startingMax || def.max) * .08))
    def.max -= removed
    def.hp = Math.min(def.hp, def.max)
    D.ki = Math.max(0, D.ki - 1)
    pasNote(att, `LIFE FORCE EROSION · −${removed} MAX HP`)
  }
  if (ed.bodyMagic && !def.bodyRestored && def.hp > 0 && def.hp < def.max * .5) {
    def.bodyRestored = true
    healHP(def, def.max * .4)
    def.rage += 25
    pasNote(def, 'BODY MAGIC · REGENERATED')
  }
  if (ea.sashMark && dmg > 0) { def.sashOwner = att.key; att.sashReady = true }
  if (ea.hellfire && dmg > 0) { def.burn = Math.max(def.burn, 3 + (att.heat || 0)); def.burnT = Math.max(def.burnT, 3) }
  if (ea.drain && !ea.noHeal) healHP(att, Math.round((ea.hpDrain ? hpDamage : dmg) * ea.drain / 100))
  if (ed.reflect && dmg > 0 && !(ea.pierceReflect && isSpecialOrUltimate)) { const rf = Math.round((def.card.id === 'meliodas_vs_escanor' ? hpDamage : dmg) * ed.reflect / 100); att.hp = Math.max(1, att.hp - rf); pasNote(def, 'REFLECT ' + rf) }
  if (ed.thorns) att.hp = Math.max(1, att.hp - Math.round(att.max * ed.thorns / 100))
  if (ea.shred) def.shred = Math.min(30, (def.shred || 0) + ea.shred)
  if (hpDamage > 0) {
    if (ea.artBurn && !PE(def).natsuRework && (ea.hiei || kind === 'strike' || kind === 'special')) {
      def.burn = Math.max(def.burn, ea.artBurn); def.burnT = Math.max(def.burnT, 3)
    }
    if (ea.worldCut && (kind === 'special' || kind === 'ult')) {
      def.max = Math.max(Math.round((def.startingMax || def.max) * .7), def.max - Math.round((def.startingMax || def.max) * .1)) // never below 70% of starting max HP
      def.hp = Math.min(def.hp, def.max)
    }
    if (A && D && (def.sealed || def.aizenSealed || def.erasedUntil > 0) && !A.chainReward && A.team.some(f => !f.ko && PE(f).chainJail)) {
      A.chainReward = true
      A.ki = Math.min(KI_MAX, A.ki + 1)
      A.gauge = Math.min(GAUGE_MAX, A.gauge + 10)
    }
  }
  if (kind !== 'redirect' && ea.burn && !PE(def).natsuRework) { def.burn = Math.max(def.burn, ea.burn); def.burnT = 3 }
  if (kind !== 'redirect' && ea.energyBurn && D) D.ki = Math.max(0, D.ki - ea.energyBurn)
  if (kind !== 'redirect' && ea.freeze && rnd(A || D) * 100 < ea.freeze) { def.frozen = 1; pasNote(att, 'FROZEN') }
  if (kind !== 'redirect' && ea.gaugeDeny) def.gaugeDeny = ea.gaugeDeny
  if (ed.bigHitHeal && dmg > def.max * .2 && def.hp > 0) healHP(def, Math.round(def.max * ed.bigHitHeal / 100))
  if (kind !== 'redirect' && ea.recoil) att.hp = Math.max(1, att.hp - Math.round(att.max * ea.recoil / 100))
  // knockouts, with survive / revive passives
  if (def.scoreBoss && def.hp <= 0) def.hp = Math.max(1, Math.round(def.max * .3))
  if (def.campaignTell && def.hp < def.max * .35) def.hp = Math.ceil(def.max * .35)
  if (def.hp === 0 && !def.ko && def.encounterPhase && D) {
    def.encounterPhase = false
    def.hp = Math.max(1, Math.round(def.max * .35))
    def.rage = (def.rage || 0) + 25
    D.gauge = GAUGE_MAX
    if (def.deadZoneEnemy) def.guard = 1
    pasNote(def, 'FINAL STAND · ULTIMATE READY')
  }
  if (def.hp === 0 && def.absorbHost) { const v = def.absorbHost; def.absorbHost = null; v.ko = false; v.absorbed = false; v.hp = Math.max(1, v.absorbHp || 1); pasNote(v, 'BREAKS FREE') }
  if (def.hp === 0 && !def.ko) surviveHogyoku(def)
  if (def.hp === 0 && !def.ko && gtSurvive(def, D)) pasNote(def, 'SAIYAN RESOLVE · SURVIVED AT 25% HP')
  if (def.hp === 0 && !def.ko && !shrineWaveSurvive(def, pasNote)) fusionCaptainSave(def, D, pasNote)
  if (def.hp === 0 && !def.ko) {
    const noSurvive = !def.newGenBoss && (ea.noSurvive || mod.noSurvive)
    if (!noSurvive) fairySurvive(def, D, PE, pasNote)
  }
  if (def.hp === 0 && !def.ko) {
    const noSurvive = !def.newGenBoss && (ea.noSurvive || mod.noSurvive)
    if (noSurvive && (def.endure > 0 || def.revive > 0 || (ed.ablaze && !def.ablazeUsed))) { def.endure = 0; def.revive = 0; def.ablazeUsed = 1; pasNote(att, 'NO SECOND CHANCES') }
    const choso = !noSurvive && !D?.chosoSaved && D?.team.find(f => !f.ko && PE(f).choso)
    const protector = !noSurvive && !ea.antiKit && D?.team.find(f => f !== def && !f.ko && !f.bondUsed && PE(f).shinobi === 17)
    if (protector && !protector.bondUsed) {
      protector.bondUsed = true
      def.hp = 1
      def.shieldHp = Math.max(def.shieldHp, Math.round(def.max * .2))
      if (A && !att.ko && !['counter', 'redirect'].includes(kind)) hit(protector, att, 120, protector.pwr, false, D, A, 'counter')
      pasNote(protector, 'PROTECTIVE BOND')
    } else if (!noSurvive && ed.hollowInstinct && !def.hollowInstinctUsed && D) {
      def.hollowInstinctUsed = true
      def.hp = Math.max(1, Math.round(def.max * .4))
      D.gauge = GAUGE_MAX
      pasNote(def, 'HOLLOW INSTINCT · SURVIVED · ULTIMATE READY')
    } else if (!noSurvive && ed.yhwach && !def.futureUsed) {
      def.futureUsed = true
      healHP(def, def.max * .4)
      if (D) D.gauge = GAUGE_MAX
      pasNote(def, 'REWRITE THE FUTURE')
    } else if (choso) {
      D.chosoSaved = true
      def.hp = 1
      for (const ally of D.team) if (!ally.ko) ally.shieldHp = Math.max(ally.shieldHp || 0, Math.round(ally.max * .2))
      pasNote(choso, 'BLOOD OF THE ELDEST')
    } else if (!noSurvive && ed.remSacrifice && !def.waveRemUsed) {
      def.waveRemUsed = true
      def.hp = 1
      for (const ally of D?.team || [def]) if (!ally.ko) ally.shieldHp = Math.max(ally.shieldHp, Math.round(ally.max * .15))
      pasNote(def, 'REM’S SACRIFICE · TEAM SHIELDED')
    } else if (def.endure > 0) {
      def.endure--; def.hp = 1
      pasNote(def, 'ENDURED')
      if (ed.endureRage) def.rage += ed.endureRage
      if (ed.koFury) { def.rage += ed.koFury; def.koFuryT = 3; def.koFuryAmt = (def.koFuryAmt || 0) + ed.koFury }
      if (ed.endureEnergy && D) D.ki = Math.min(KI_MAX, D.ki + ed.endureEnergy)
      if (ed.ironShadow && !def.shadowEscaped) { def.shadowEscaped = true; def.iron = Math.min(3, (def.iron || 0) + 2); pasNote(def, 'SHADOW ESCAPE') }
      if (ed.lastEmbers && !def.lastStand && D) { def.lastStand = true; D.gauge = GAUGE_MAX; pasNote(def, 'LAST EMBERS · ULTIMATE READY') }
      if (def.pe.forcedTag && !def.sealed && !def.erasedUntil && !def.forcedTagged) {
        def.forcedTagged = true; def.partnerSide = !def.partnerSide
        pasNote(def, partnerNames(def)[Number(def.partnerSide)] + ' TAKES OVER')
      }
    }
    else if (!noSurvive && D && D.angel && D.angel !== def) { D.angel.angelUsed = 1; D.angel = null; def.hp = 1; pasNote(def, 'SAVED') }
    else if (ed.ablaze && !def.ablazeUsed && def.hp / def.max < .3) { def.ablazeUsed = 1; def.hp = 1; pasNote(def, 'HEART ABLAZE') }
    else if (def.revive > 0 && !mod.noRevive) { healHP(def, def.max * def.revive / 100); def.revive = 0;
      if (ed.ashRally && D) for (const ally of D.team) if (ally !== def && !ally.ko) {
        healHP(ally, ally.max * .15)
        ally.guard = 1
      }
      if (ed.jackpot) { def.rage = (def.rage || 0) + ed.jackpot; pasNote(def, 'JACKPOT! FULLY HEALED') } else pasNote(def, 'REVIVED') }
    else if (S7 && !noSurvive && !mod.noRevive && D && D.team.some(g => g !== def && !g.ko && !g.s7guardUsed && PE(g).s7k?.guardian)) { const g = D.team.find(g => g !== def && !g.ko && !g.s7guardUsed && PE(g).s7k?.guardian); g.s7guardUsed = 1; def.hp = 1; const gh = PE(g).s7k.guardian; if (gh.heal) healHP(def, def.max * gh.heal / 100); if (!gh.free) g.hp = Math.max(1, Math.round(g.hp / 2)); pasNote(def, PE(g).s7k.guardian.name || 'SAVED') }
    else if (S7 && !noSurvive && !mod.noRevive && ed.s7k?.survive && !def.s7survUsed) { def.s7survUsed = 1; def.hp = 1; healHP(def, def.max * (ed.s7k.survive.heal || 0) / 100); { const sv = ed.s7k.survive; if (D && sv.ki) D.ki = Math.min(KI_MAX, D.ki + sv.ki); if (sv.dodgeT) s7addBuff(def, { dodge: 100, t: sv.dodgeT }); if (sv.dmg) s7addBuff(def, { dmg: sv.dmg, t: sv.t || 3 }); if (sv.maxRamp) def.s7on = 99; if (sv.gauge) def.s7g = sv.gauge
        // REVIVAL units: come back in their second form (new art + kit), keep damage stacks
        if (sv.revive && def.card.form && !def.transformed) { const fm = def.card.form; def.transformed = 1; def.s7oldUrl = def.card.url; def.s7revPending = 1
          def.pe = { ...fm.pas.e }; def.s7teamOk = undefined; def.card = { ...def.card, url: fm.url, ver: fm.name, mv: fm.mv, fy: fm.fy ?? def.card.fy, kit: fm.kit || def.card.kit, id: def.card.id + '_form', key: def.card.key + '#form', pas: fm.pas }; def.key = def.card.key
          def.hp = Math.max(def.hp, Math.round(def.max * (sv.revive / 100))); const ro = fm.pas.e.s7k?.onRevive || {}
          if (ro.block) def.s7dodgeNext = Math.max(def.s7dodgeNext || 0, ro.block); if (ro.gauge) def.s7g = ro.gauge
          if (ro.foeDmg && A) for (const g of A.team) if (!g.ko) s7addBuff(g, { dmg: -ro.foeDmg, t: ro.t || 3 })
        } }
      pasNote(def, ed.s7k.survive.name || 'SURVIVED') }
    else {
      def.ko = true; att.kos++
      // KO NUKE (Tapion): going down cashes in a huge hit on whoever KO'd him, weakens them and fires up the team
      const kn = S7 && ed.s7k?.koNuke; if (kn && !att.ko) { const x = Math.round(att.max * (kn.pct || 35) / 100); att.hp = Math.max(1, att.hp - x); def.dealt = (def.dealt || 0) + x; if (kn.weaken) s7addBuff(att, { dmg: -kn.weaken, t: kn.t || 3 }); if (kn.team && D) for (const g of D.team) if (g !== def && !g.ko) s7addBuff(g, { dmg: kn.team, t: kn.t || 3 }); pasNote(def, (kn.name || 'LAST STAND') + ' · ' + x.toLocaleString()) }
      // TORA'S ARMBAND: going down fires up a living Bardock, or the rest of the crew if he isn't there
      const ab = S7 && ed.s7k?.armband; if (ab && D) { const L = D.team.filter(g => g !== def && !g.ko), bd = L.filter(g => /BARDOCK/i.test(g.card.name || ''))
        if (bd.length) for (const g of bd) { s7addBuff(g, { dmg: ab.dmg, t: 99 }); healHP(g, g.max * ab.heal / 100); pasNote(def, (ab.name || 'ARMBAND') + ' · BARDOCK +' + ab.dmg + '% DMG') }
        else { let any = 0; for (const g of L) if ((g.card.cat || []).includes(ab.tag)) { any = 1; s7addBuff(g, { dmg: ab.crew, t: 99 }) } if (any) pasNote(def, (ab.name || 'ARMBAND') + ' · THE CREW +' + ab.crew + '% DMG') } }
      // Evolved Vegeta: every ally who falls raises his damage for good
      if (S7 && D) for (const g of D.team) { const ad = g !== def && !g.ko && PE(g).s7k?.allyDown; if (ad) { s7addBuff(g, { dmg: ad.dmg, t: 99 }); pasNote(g, (ad.name || 'PRIDE') + ' · +' + ad.dmg + '% DMG') } }
      // SHUGESH: every crew member who falls makes him angrier
      if (S7 && D && (def.card.cat || []).includes('Team Bardock')) for (const g of D.team) { const ck = g !== def && !g.ko && PE(g).s7k?.crewKO; if (ck) { s7addBuff(g, { dmg: ck.dmg, t: 99 }); healHP(g, g.max * ck.heal / 100); pasNote(g, (ck.name || 'FOR THE CREW') + ' · +' + ck.dmg + '% DMG') } }
      // Part 2 kits: allyKO (once per fight) - a teammate going down powers up whoever has it (Beast Gohan's BEAST AWAKENING)
      if (S7 && D) for (const g of D.team) { const ak = g !== def && !g.ko && !g.s7akUsed && PE(g).s7k?.allyKO; if (ak) { g.s7akUsed = 1; s7addBuff(g, { dmg: ak.dmg || 30, t: ak.t || 3 }); pasNote(g, (ak.name || 'AWAKENED') + ' · +' + (ak.dmg || 30) + '% DMG') } }
      if (ea.curseWarding && def.curseOwner === att.key && A && D && act(A) === att) {
        const next = alive(D)[0]
        if (next) next.curseOwner = att.key
        A.ki = Math.min(KI_MAX, A.ki + 2)
        pasNote(att, 'CURSE TRANSFER · +2 ENERGY')
      }
      if (ea.arise) att.arise = (att.arise || 0) + ea.arise
      if (ea.koHeal) healHP(att, Math.round(att.max * ea.koHeal / 100))
    }
  }
  if (hpDamage > 0 && defenseKit === 24 && !def.sharinganRead) {
    def.sharinganRead = true
    att.sharinganReveal = def.key
  }
  if (!def.ko && hpDamage > 0) {
    if (defenseKit === 12 && !def.beastGuard && previousHP >= def.max / 2 && def.hp < def.max / 2) {
      def.beastGuard = true
      def.shieldHp = Math.max(def.shieldHp, Math.round(def.max * .2))
    }
    if (defenseKit === 16 && !def.karmaSurged && def.hp <= def.max / 2 && D) {
      def.karmaSurged = def.karmaSurge = true
      D.ki = Math.min(KI_MAX, D.ki + 1)
    }
  }
  if (opening && hpDamage > 0) {
    def.crewOpening = null
    const setup = PE(opening).crew
    if (!opening.ko && setup === 'bounce') {
      opening.shieldHp = Math.max(opening.shieldHp, Math.round(opening.max * .15))
      pasNote(opening, 'CREW FOLLOW-UP · SHIELD')
    }
    if (!opening.ko && setup === 'cook') {
      const weakest = alive(A).reduce((low, f) => !low || f.hp / f.max < low.hp / low.max ? f : low, null)
      if (weakest) healHP(weakest, weakest.max * .15)
      pasNote(opening, 'CREW FOLLOW-UP · HEAL')
    }
  }
  if (blocked && offensive && ed.queen && !def.ko && !att.ko && D && A) {
    def.queenCharge = (def.queenCharge || 0) + 1
    if (def.queenCharge >= 2) {
      def.queenCharge = 0
      hit(def, att, 200, def.ki, true, D, A, 'counter', true)
      pasNote(def, 'BRACHIO LAUNCHERS · COUNTER')
    } else pasNote(def, 'BRACHIO LAUNCHERS · 1/2')
  }
  if (blocked && offensive && ed.crew === 'prayer' && !def.ko && D && A &&
      def.prayerTurn !== (D.formTurn || 0)) {
    def.prayerTurn = D.formTurn || 0
    def.prayer = Math.min(3, (def.prayer || 0) + 1)
    if (!att.ko) hit(def, att, 110, def.pwr, false, D, A, 'counter')
    pasNote(def, 'PRAYER · ' + def.prayer + '/3')
  }
  if (flicker && !def.ko) def.flickerPierce = true
  if (ea.jackpot && !att.ko && rnd(A || D) < .12) { healHP(att, Math.round(att.max * .25)); pasNote(att, 'JACKPOT ROLL · +25% HP') }
  att.attacks++
  return { dmg, crit, mu, hpDamage, blocked: !!blocked, ...(piercedGuard ? { piercedGuard } : {}), ...(opening && hpDamage > 0 ? { usedOpening: true } : {}) }
}
// returns a list of events for the UI to animate
const COMBOS = [
  { seq: ['strike', 'strike', 'blast'], name: 'RUSH COMBO', bonus: .45 },
  { seq: ['blast', 'strike', 'strike'], name: 'BURST CHAIN', bonus: .35 },
  { seq: ['guard', 'special'], name: 'COUNTER ART', bonus: .3 },
  { seq: ['strike', 'blast', 'special'], name: 'FULL ASSAULT', bonus: .6 },
]
function comboFor(seq) { for (const c of COMBOS) { const n = c.seq.length; if (seq.length >= n && c.seq.every((a, i) => seq[seq.length - n + i] === a)) return c } return null }
function storySpecial(attacker, target, side, foe) {
  const kit = PE(attacker)
  const clock = turnClock(side)
  const rush = kit.storyRush && attacker.storyRushClock === clock
  const jet = kit.storyJet && attacker.storyJetClock === clock
  const clay = kit.storyClay && target.storyClayOwner === attacker.key
  const read = kit.storyRead && attacker.storyPierce === (foe.switchSerial || 0) + ':' + target.key
  if (rush) attacker.storyRushClock = null
  if (clay) target.storyClayOwner = null
  if (read) attacker.storyPierce = null
  return { multiplier: (1 + (rush ? kit.storyRush / 100 : 0)) * (jet ? 1.2 : 1) * (clay ? 1.25 : 1),
    pierce: !!(read || (rush && kit.storyRush >= 35)), ignoreDef: kit.storyQuincy ? .2 : 0 }
}

function ghostDetonation(target, side, enemy, extra) {
  if (!target.fcGhost) return null
  const owner = enemy.team.find(f => f.key === target.fcGhost && !f.ko && PE(f).fusionStage === 2)
  delete target.fcGhost
  if (!owner) return null
  pasNote(owner, 'GHOST DETONATION · ' + target.card.name)
  const hits = [target, extra].filter(Boolean).filter(f => !f.ko).map(f => ({
    t: f, ...hit(owner, f, f === target ? 490 : 290, owner.ki, true, enemy, side, 'counter', false, { area: !!extra, noDodge: true }),
  }))
  return { art: 'strike', move: 'GHOST DETONATION', hits }
}

function playArt(B, who, idx) {
  const me = B[who], foe = B[who === 'you' ? 'ai' : 'you'], art = me.hand[idx], a = act(me), d = act(foe)
  if (!ARTS[art] || (me.turnPve && me.pveActed && !S7)) return null
  const cost = artCost(a, art, me, foe)
  if (me.ki < cost || a.ko || d.ko) return null
  if (B.noDeathNote && art === 'deathnote') return null
  if (art === 'wing' && !me.team.some(fighter => fighter.ko)) return null
  if (art === 'special' && me.confiscated && !unwritten(a)) return null
  if (art === 'burst' && me.ki < 2) return null
  const firstStoryStrike = storyStrikeDiscount(a, art, me)
  if (firstStoryStrike) a.storyStrikeClock = turnClock(me)
  me.ki -= cost; me.hand.splice(idx, 1); if (S7 && me.turnPve) { s7PlayedCard(me, art); fixedTurnHand(me, ARTS, gtForm(a) === 4, () => rnd(me)) }
  if (me.turnPve) { if (S7) me.pveCount = (me.pveCount || 0) + 1; else me.pveActed = true; if (ARTS[art].item) me.pveItems[art]--; if (!S7 && (art === 'strike' || art === 'blast')) me.ki++; if (art === 'special') a.pveFreeSpecial = false }
  if (ATTACK_ARTS.includes(art)) {
    if (foe.team.some(f => !f.ko && PE(f).batch === 'gowther')) me.batchMemory = art
    else me.batchMemory = null
    a.fcFrostTax = false
    const ghost = ghostDetonation(a, me, foe)
    if (ghost && a.ko) return { ...ghost, who: who === 'you' ? 'ai' : 'you' }
  }
  if (who === 'you' && B.dzIntent) {
    const intent = B.dzIntent
    if (intent.art === art) intent.triggered = true
    if (intent.kind === 'mix' && ATTACK_ARTS.includes(art)) {
      if (intent.lastArt === art) intent.triggered = true
      intent.lastArt = art
    }
  }
  if (ATTACK_ARTS.includes(art)) {
    a.sageTax = false
    a.shinobiActedRound = B.turn
    if (PE(a).shinobi === 9 && a.turns <= 2) a.hp = Math.max(1, a.hp - Math.round(a.max * .06))
  }
  if (a.gravityArts && ATTACK_ARTS.includes(art)) a.gravityArts--
  if (ATTACK_ARTS.includes(art)) me.waveAttacked = true
  const brief = art === 'special' && me.waveBrief
  if (brief) me.waveBrief = false
  if (!unwritten(a)) recordWaveArt(me, foe, art, PE, KI_MAX, pasNote)
  const ev = { who, art, hits: [] }
  const crushReady = a.batchCrush
  const gt = gtForm(a), apeArt = gtArt(a, art)
  if (apeArt) ev.move = apeArt.name
  if (art === 'special' && gt === 2) delete a.gtDiscountTurn
  me.reworkAction = (me.reworkAction || 0) + 1
  a.reworkDamp = !unwritten(a) && a.futureDamp && ATTACK_ARTS.includes(art)
  if (ARTS[art].tactic && art !== 'burst') {
    if (art === 'charge') { me.chargeNext = (me.chargeNext || 0) + 35; ev.tactic = 'NEXT ATTACK +' + me.chargeNext + '%' }
    else if (art === 'transfer') { me.ki = Math.min(KI_MAX, me.ki + 2); ev.tactic = '+2 ENERGY' }
    else if (art === 'heal') { const h = healHP(a, a.max * .18); ev.tactic = '+' + h.toLocaleString() + ' HP' }
    else if (art === 'cleanse') { a.burnT = 0; a.frozen = 0; a.doom = 0; a.guard = 1; ev.tactic = 'CLEANSED · GUARD UP' }
    else if (art === 'senzu') { const h = healHP(a, a.max - a.hp); a.burnT = 0; a.frozen = 0; ev.tactic = 'SENZU BEAN · +' + h.toLocaleString() + ' HP' }
    else if (art === 'cylinder') { a.cylinder = 1; ev.tactic = 'TRAP SET · MAGIC CYLINDER' }
    else if (art === 'rumble') { const h = healHP(a, a.max * .35); me.chargeNext = (me.chargeNext || 0) + 25; ev.tactic = 'RUMBLE BALL · +' + h.toLocaleString() + ' HP · NEXT +25%' }
    else if (art === 'finger') { a.hp = Math.max(1, a.hp - Math.round(a.max * .1)); me.chargeNext = (me.chargeNext || 0) + 60; ev.tactic = 'CURSED FINGER · NEXT ATTACK +60%' }
    else if (art === 'deathnote') {
      if (d.campaignTell || d.rivalBarrier != null || d.scoreBoss || d.encounterPhase || d.deadZoneEnemy) ev.tactic = d.card.name + ' RESISTS DEATH NOTE'
      else { d.doom = 3; ev.tactic = 'DEATH NOTE · ' + d.card.name + ' HAS 3 TURNS' }
    }
    else if (art === 'hogyoku') { a.hogyokuSave = true; for (const k of ['pwr', 'ki', 'def']) a[k] = Math.round(a[k] * 1.15); ev.tactic = 'HOGYOKU · EVOLVED' }
    else if (art === 'wing' && me.wingUsed) ev.tactic = 'RAINBOW WING · ALREADY USED THIS BATTLE'
    else if (art === 'wing') { const f = me.team.find(x => x.ko); if (f) { me.wingUsed = 1; f.ko = false; healHP(f, f.max * .4); ev.tactic = 'RAINBOW WING · ' + f.card.name + ' REVIVED' } else ev.tactic = 'RAINBOW WING · NO ONE TO REVIVE' }
    else if (art === 'scroll') { d.sealed = 1; ev.tactic = 'SEALED · ' + d.card.name + "'S PASSIVE" }
    else if (art === 'clock') { foe.skip = 1; ev.tactic = 'TIME STOP · ENEMY LOSES A TURN' }
    else if (art === 'void') { if (B.pvp) ev.tactic = 'INFINITE VOID IS DISABLED IN PVP'; else { foe.skip = 1; foe.ki = 0; foe.gauge = Math.floor((foe.gauge || 0) / 2); ev.tactic = 'DOMAIN EXPANSION · INFINITE VOID' } }
    else if (art === 'toon') { if (!a.toonT) { a.toonBase = { dodge: (a.pe || {}).dodge || 0, reflect: (a.pe || {}).reflect || 0 }; a.pe = { ...(a.pe || {}), dodge: a.toonBase.dodge + 100, reflect: a.toonBase.reflect + 50 } } a.toonT = 2; ev.tactic = 'GEAR 5 · TOON FORCE (2 TURNS)' }
    else if (art === 'izanagi') { const snap = me.izaSnap; if (B.pvp) ev.tactic = 'IZANAGI IS DISABLED IN PVP'; else if (!snap) ev.tactic = 'IZANAGI · NOTHING TO UNDO YET'; else { me.team.forEach((f, i) => { if (snap[i]) { f.hp = snap[i][0]; f.ko = snap[i][1] } }); me.izaSnap = null; a.pwr = Math.round(a.pwr * .7); a.ki = Math.round(a.ki * .7); ev.tactic = 'IZANAGI · THE LAST TURN NEVER HAPPENED' } }
    return ev
  }
  me.seq.push(art)
  const combo = me.turnPve && !S7 ? null : comboFor(me.seq), dmgArts = me.seq.filter(x => x !== 'guard').length
  let chain = me.turnPve ? (S7 ? 1 + Math.min(.35, .07 * Math.max(0, (me.pveCount || 1) - 1)) + (combo ? combo.bonus * .5 : 0) : 1) : 1 + Math.min(.32, Math.max(0, dmgArts - 1) * .08) + (combo ? combo.bonus : 0)
  if (art !== 'guard' && me.chargeNext) { chain *= 1 + me.chargeNext / 100; ev.charged = me.chargeNext; me.chargeNext = 0 }
  if (combo) { ev.combo = combo.name; me.seq = [] }
  ev.chain = art === 'guard' ? 0 : me.turnPve ? (S7 ? me.pveCount || 1 : 1) : dmgArts
  const pierce = /Ignores Guard/.test(kitTxt(a.card)), kit = PE(a)
  let finishingForm = false, frostEcho = false
  foe.waveArtRunning = ATTACK_ARTS.includes(art)
  a.shisuiArtDamp = !unwritten(a) && !!a.shisuiDamp && ATTACK_ARTS.includes(art)
  if (art === 'guard') {
    a.guard = 1; ev.guard = true
    if (gt === 4) { a.gtRemembered = true; pasNote(a, 'REMEMBER PAN · SSJ4 READY') }
    if (kit.deadCalm) a.deadCalm = true
    if (kit.ironShadow) a.iron = Math.min(3, (a.iron || 0) + 1)
    if (kit.shadowDrive) a.shadowStrike = true
  }
  else if (art === 'strike') {
    const blackFlash = kit.crYuji && a.crBlackFlash
    if (blackFlash) { a.crBlackFlash = false; ev.move = 'BLACK FLASH' }
    const redLightning = kit.ftRedLightning && a.ftLightningTurn !== turnClock(me)
    if (redLightning) a.ftLightningTurn = turnClock(me)
    const ea = PE(a), n = ea.tripleStrike ? 3 : 1, per = ea.tripleStrike ? .4 : 1
    if (ea.galaxyImpact && d.shieldHp > 0) me.gauge = Math.min(GAUGE_MAX, me.gauge + 10)
    const iron = ea.ironShadow && a.iron > 0, shadow = ea.shadowDrive && a.shadowStrike
    if (iron) { a.iron--; healHP(a, a.max * .12); pasNote(a, 'IRON SHADOW · HEALED') }
    if (shadow) a.shadowStrike = false
    for (let i = 0; i < n; i++) ev.hits.push({ t: d, ...hit(a, d, 260 * chain * per * (gt === 4 ? 1.8 : blackFlash ? 1.75 : 1), a.pwr, iron || shadow || redLightning || blackFlash, me, foe, 'strike') })
    if (shadow && d.ko) me.ki = Math.min(KI_MAX, me.ki + 2)
    if (ea.doubleStrike && rnd(me) * 100 < ea.doubleStrike && !d.ko) { ev.hits.push({ t: d, ...hit(a, d, 260 * chain * .6, a.pwr, false, me, foe, 'strike') }); pasNote(a, 'DOUBLE STRIKE') }
    if (gt === 4) for (const t of alive(foe)) if (t !== d) ev.hits.push({ t, ...hit(a, t, 145 * chain, a.pwr, false, me, foe, 'strike', false, { area: true }) })
    if (blackFlash && ev.hits.some(hit => hit.dmg > 0)) {
      d.crHealCut = true
      pasNote(a, 'BLACK FLASH · NEXT HEAL HALVED')
    }
    if (redLightning) for (const target of alive(foe)) if (target !== d)
      ev.hits.push({ t: target, ...hit(a, target, 185 * chain, a.pwr, true, me, foe, 'strike', false, { area: true }) })
    if (ea.benchChip) { const b = alive(foe).filter(f => f !== d)[0]; if (b) ev.hits.push({ t: b, ...hit(a, b, 260 * ea.benchChip / 100, a.pwr, false, me, foe, 'strike') }) }
    if ((ea.zoro || ea.repeatStrike) && !d.ko) ev.hits.push({ t: d, ...hit(a, d, 130 * chain, a.pwr, false, me, foe, 'strike') })
    const bench = ea.benchStrike && weakestBench(foe, d)
    if (bench) ev.hits.push({ t: bench, ...hit(a, bench, 130 * chain, a.pwr, false, me, foe, 'strike') })
    if (ev.hits.some(x => x.t === d && x.hpDamage > 0)) {
      if (firstStoryStrike) a.storyRushClock = turnClock(me)
      if (ea.storyJet) a.storyJetClock = turnClock(me)
      if (ea.storyDogs && a.storyMarkClock !== turnClock(me) && !d.ko) {
        a.storyMarkClock = turnClock(me)
        d.storyMark = { kind: 'dogs', source: a.key }
      }
    }
    if (ea.chainBoost) a.rage = Math.min(40, (a.rage || 0) + ea.chainBoost)
  }
  else if (art === 'burst') { const k = me.ki + cost, spent = me.ki; me.ki = 0; const drag = me.team.filter(f => !f.ko && isDragon(f.card)).length >= 3; ev.move = 'BURST · ' + spent + ' ENERGY' + (drag ? ' · DRAGON FURY' : ''); ev.hits.push({ t: d, ...hit(a, d, 210 * spent * chain * (drag ? 1.5 : 1), Math.max(a.pwr, a.ki), false, me, foe, 'special', true) }) }
  else if (art === 'blast') {
    const rageBeam = gt === 4 && a.gtRage > 0
    if (rageBeam) a.gtRage--
    ev.hits.push({ t: d, ...hit(a, d, 420 * chain * (rageBeam ? 1.75 : 1), a.ki, rageBeam, me, foe, 'blast') })
    if (ev.hits[0].hpDamage > 0 && !d.ko && a.storyBlastClock !== turnClock(me)) {
      if (kit.storyQuincy) d.storyMark = { kind: 'quincy', source: a.key }
      if (kit.storyClay) d.storyClayOwner = a.key
      if (kit.storyQuincy || kit.storyClay) a.storyBlastClock = turnClock(me)
    }
    if (kit.frostClone && a.cloneReady) {
      a.cloneReady = false; frostEcho = true
      if (!d.ko) ev.hits.push({ t: d, ...hit(a, d, 231 * chain, a.ki, false, me, foe, 'blast') })
      pasNote(a, 'FROST CLONE')
    }
  }
  else if (art === 'special') {
    const batch = kit.batch
    const stone = batch === 'gyomei' && a.batchCounter
    const mist = batch === 'muichiro' && a.batchCounter
    const lotus = batch === 'lee' && a.batchStrikes >= 2
    const blood = batch === 'sanemi' && a.hp < a.max * .6
    const orange = batch === 'piccolo' ? a.batchCharge || 0 : 0
    const scarlet = kit.vermilionEye && a.vermilionReady
    const love = kit.elasticLove && a.elasticCharged
    const hornet = batch === 'soiFon'
    const markedHornet = hornet && d.batchHornet === a.key
    const flash = batch === 'yoruichi' && a.batchFlash
    const tide = batch === 'harribel' ? a.batchTide || 0 : 0
    const story = storySpecial(a, d, me, foe)
    let base = pctOf(a.card) * 3.2 * chain * story.multiplier
    if (stone) base *= 1.55
    if (flash || scarlet) base *= 1.3
    if (love) base *= 1.45
    if (markedHornet) base *= 1.5
    if (blood) base *= 1.45
    if (lotus) { base *= 1.6; a.hp = Math.max(1, a.hp - Math.round(a.max * .08)); a.batchStrikes = 0 }
    const clock = turnClock(me)
    const lightPierce = kit.ftStingForce && a.ftStingPierceTurn !== clock
    const trunksGuard = kit.fusionStage === 1 && a.fcTrunks && a.fcTrunksProc !== clock
    const petalPierce = kit.captainPetals && a.fcPetalTurn !== clock
    if (trunksGuard) a.fcTrunksProc = clock
    if (petalPierce) { a.fcPetalTurn = clock; d.shieldHp = 0 }
    const slayerSpear = kit.crToji === 2 && a.crSpearTurn !== clock
    const dragonFist = kit.crGoku && !a.crFistLanded
    if (a.crDiscount) a.crDiscount = false
    if (slayerSpear) {
      a.crSpearTurn = clock
      d.shieldHp = 0
    }
    const clearHeart = kit.ftErza && a.ftErzaSpecialTurn !== clock
    const brokeDefense = clearHeart && (d.guard || d.shieldHp > 0)
    if (lightPierce) a.ftStingPierceTurn = clock
    if (clearHeart) a.ftErzaSpecialTurn = clock
    if (clearHeart || a.ftMeteor) d.shieldHp = 0
    if (brokeDefense) {
      a.ftErzaBreakTurn = clock
      me.ki = Math.min(KI_MAX, me.ki + 2)
      pasNote(a, 'CLEAR HEART · +2 ENERGY')
    }
    if (a.ftMeteor) { a.ftMeteor = false; base *= 1.35 }
    if (a.ftTwinSpecial) { a.ftTwinSpecial = false; base *= 1.3 }
    if (kit.ftIgnia && d.burnT > 0) base *= 1.45
    if (kit.stripSpecial || kit.zoro || kit.chainJail) d.shieldHp = 0
    if (kit.chainJail && !d.ko) d.erasedUntil = d.turns + 1
    const read = kit.skillHunter && foe.waveBasic
    if (brief) base *= 1.25
    if (read === 'strike') base *= 1.5
    if (read === 'guard') d.shieldHp = 0
    if (kit.remSacrifice && d.hp * 2 < d.max) base *= 1.35
    const stored = kit.dweller ? (a.waveStored || 0) : 0
    if (kit.dweller) a.waveStored = 0
    const wavePierce = brief || read === 'guard'
    ev.move = a.card.mv
    finishingForm = kit.sunCycle && a.sunArts === 7
    const sunCounter = kit.sunCounter && a.sunCounter
    const dragonFlame = kit.igneelFlame && a.flame === 3
    const pairedFlame = kit.spendFlame && a.flame > 0
    const knight = kit.knightOpener && !a.knightUsed && d.card.ovr > a.card.ovr
    if (kit.knightOpener) a.knightUsed = true
    if (finishingForm) { a.sunArts = 0; base *= 1.55; ev.move = 'THIRTEENTH FORM' }
    if (sunCounter) { a.sunCounter = false; base *= 1.45 }
    if (pairedFlame) { base *= 1 + a.flame * .2; a.flame = 0 }
    if (dragonFlame) {
      a.flame = 0
      for (const ally of alive(me)) ally.shieldHp = Math.max(ally.shieldHp, Math.round(ally.max * .15))
      pasNote(a, 'FIRE DRAGON KING · TEAM SHIELDED')
    }
    if (knight) base *= 1.35
    if (kit.overheat && d.burnT) base *= 1.3
    if (kit.overheat && a.lastSpecialTurn === B.turn) a.hp = Math.max(1, a.hp - Math.round(a.max * .08))
    a.lastSpecialTurn = B.turn
    if (kit.zoro) {
      for (let i = 0; i < 3 && !d.ko; i++) ev.hits.push({ t: d, ...hit(a, d, base * .5, a.pwr, true, me, foe, 'special') })
    } else if (isAoe(a.card) || dragonFlame || pairedFlame) for (const t of alive(foe)) ev.hits.push({ t, ...hit(a, t, (t === d ? base * .75 : base * .3) * (t !== d && PE(a).aoeBoost ? 1 + PE(a).aoeBoost / 100 : 1), Math.max(a.pwr, a.ki), pierce || wavePierce || dragonFlame, me, foe, 'special') })
    else if (PE(a).twinSpec || kit.godspeed) { ev.hits.push({ t: d, ...hit(a, d, base * .6, Math.max(a.pwr, a.ki), pierce || wavePierce, me, foe, 'special') }); if (!d.ko) ev.hits.push({ t: d, ...hit(a, d, base * .6, Math.max(a.pwr, a.ki), pierce || wavePierce, me, foe, 'special') }) }
    else ev.hits.push({ t: d, ...hit(a, d, base, Math.max(a.pwr, a.ki), pierce || wavePierce || finishingForm || sunCounter || story.pierce || lightPierce || clearHeart || slayerSpear || dragonFist || trunksGuard || petalPierce || stone || mist || lotus || blood || flash || hornet || orange > 0 || tide > 0, me, foe, 'special', undefined, { ignoreDef: story.ignoreDef, ignoreDR: finishingForm, noRevive: finishingForm, stored: stored + orange + tide, batchStrip: stone || flash || hornet || scarlet, noDodge: !!(slayerSpear || flash) }) })
    if (kit.storyClone && !a.ko && !d.ko && ev.hits[0]?.hpDamage > 0)
      ev.hits.push({ t: d, ...hit(a, d, base * .5, a.pwr, false, me, foe, 'special') })
    const bench = kit.benchSpecial && weakestBench(foe, d)
    if (bench) ev.hits.push({ t: bench, ...hit(a, bench, base * .5, a.pwr, true, me, foe, 'special') })
    const landed = ev.hits.some(x => (x.hpDamage ?? x.dmg) > 0)
    if (batch === 'orihimeFinal' && !a.ko) batchSupportSpecial(me, healHP)
    if (kit.nelEspada && !a.ko) {
      const support = kit.nelRelease ? .22 : .18
      for (const ally of alive(me)) {
        healHP(ally, ally.max * support)
        ally.shieldHp = Math.max(ally.shieldHp, Math.round(ally.max * support))
      }
    }
    if (kit.resonance && landed && !d.ko) d.nobaraMark = a.key
    if (landed && !a.ko) {
      if (scarlet) { a.vermilionReady = false; me.ki = Math.min(KI_MAX, me.ki + 2) }
      if (love) {
        a.elasticCharged = false
        const ally = alive(me).reduce((weakest, f) => f.hp / f.max < weakest.hp / weakest.max ? f : weakest, a)
        ally.shieldHp = Math.max(ally.shieldHp, Math.round(ally.max * .25))
      }
      const ukitake = !d.ko && alive(me).find(f => f !== a && PE(f).ukitakeReturn && f.ukitakeCharge)
      if (ukitake) {
        ukitake.ukitakeCharge = false
        ev.hits.push({ t: d, ...hit(ukitake, d, 520, ukitake.ki, true, me, foe, 'counter') })
        pasNote(ukitake, 'TWIN FISH RETURN')
      }
    }
    if (landed && batch && !a.ko) {
      if (hornet) {
        d.batchHornet = markedHornet || d.ko ? null : a.key
        if (markedHornet) {
          me.ki = Math.min(KI_MAX, me.ki + 2)
          pasNote(a, 'NIGEKI KESSATSU · +2 ENERGY')
        } else if (!d.ko) pasNote(d, 'SUZUMEBACHI · MARKED')
      }
      if (stone || mist) a.batchCounter = false
      if (flash) a.batchFlash = false
      if (tide) { a.batchTide = 0; pasNote(a, 'TIBURÓN · STORED DAMAGE RELEASED') }
      if (batch === 'yoruichi' && !d.ko) {
        d.batchThunder = a.key
        pasNote(d, 'SHUNKŌ · THUNDER MARK')
      }
      if (mist) me.ki = Math.min(KI_MAX, me.ki + 2)
      if (orange) { a.batchCharge = 0; pasNote(a, 'ORANGE COVER CHANGE · POWER RETURNED') }
      if (blood) for (const enemy of alive(foe)) if (enemy !== d)
        ev.hits.push({ t: enemy, ...hit(a, enemy, base * .35, a.pwr, true, me, foe, 'counter') })
      if (!d.ko || batch === 'genya' || (batch === 'toga' && a.batchCopy)) {
        const follow = batchSpecial(a, d, me, foe, PE, healHP, pasNote)
        if (follow && !d.ko) ev.hits.push({ t: d, ...hit(a, d, follow, a.pwr, true, me, foe, 'counter') })
      }
      if (batch === 'rukia' && !d.ko) d.batchChillAction = null
    }
    if (landed && trunksGuard) a.guard = 1
    if (landed && !d.ko) {
      if (kit.fusionStage === 2) { d.fcGhost = a.key; pasNote(d, 'GHOST PLANTED') }
      if (petalPierce) { d.fcPetals = a.key; pasNote(d, 'PETALS · MARKED') }
      if (kit.captainFrost && a.fcFrostTurn !== clock) {
        a.fcFrostTurn = clock
        d.fcFrost = a.key
        d.fcFrostTax = true
        pasNote(d, 'FROST · NEXT ATTACK COSTS +2 ENERGY')
      }
    }
    if (landed && (kit.crToji === 1 || kit.crSukuna === 1)) a.crSpecialLanded = true
    if (landed && slayerSpear) {
      d.crSealUntil = turnClock(foe) + 1
      a.crSealTurn = clock
      a.crSealTarget = d.key
      if (d.ko) me.ki = Math.min(KI_MAX, me.ki + 2)
      pasNote(d, 'CURSED TOOL MASTERY · PASSIVE SEALED')
    }
    if (landed && dragonFist) {
      a.crFistLanded = true
      me.ki = Math.min(KI_MAX, me.ki + 3)
      me.gauge = Math.min(GAUGE_MAX, me.gauge + 25)
      pasNote(a, 'DRAGON FIST · +3 ENERGY · +25% ULT')
    }
    if (landed && kit.crSukuna === 2 && shrineActive(a, foe) && (foe.switchSerial || 0) === a.crShrineSwitch) {
      d.crShrineMark = a.key
      pasNote(d, 'MALEVOLENT SHRINE · MARKED')
    }
    if (landed && lightPierce) {
      me.ki = Math.min(KI_MAX, me.ki + 2)
      pasNote(a, 'DRAGON FORCE · +2 ENERGY')
    }
    if (landed) {
      me.ki = Math.min(KI_MAX, me.ki + (kit.refundRework || Number(!!kit.zoro)))
      if (kit.drainSpecial) foe.ki = Math.max(0, foe.ki - kit.drainSpecial)
      if (kit.kuramaMark) me.kuramaTarget = d.key
      if (kit.choso) healHP(a, ev.hits.reduce((n, x) => n + (x.hpDamage || 0), 0) * .15)
      if (kit.todoroki) { d.burn = Math.max(8, d.burn || 0); d.burnT = 3 }
    }
    if (kit.natsuRework) { healHP(a, a.max * .12); me.ki = Math.min(KI_MAX, me.ki + 2) }
    if (kit.yuta) for (const ally of alive(me)) healHP(ally, ally.max * .1)
    if (kit.truthOrbs && landed) a.shieldHp = Math.max(a.shieldHp || 0, Math.round(a.max * .2))
    if (kit.conjunction) me.conjunction = true
    if (kit.hundredHeal && !a.ko) for (const ally of alive(me)) {
      healHP(ally, ally.max * .15)
      ally.shieldHp = Math.max(ally.shieldHp, Math.round(ally.max * .15))
    }
    if (kit.gravityKing) foe.ki = Math.max(0, foe.ki - 1)
    if (read === 'blast' || (kit.godspeed && landed)) me.ki = Math.min(KI_MAX, me.ki + 2)
    if (landed && kit.parasite) me.waveParasite = d.key
    if (landed && kit.bungee && !d.ko) {
      for (const enemy of foe.team) if (enemy.waveGum === a.key) enemy.waveGum = null
      d.waveGum = a.key
    }
    if (kit.frostClone) a.cloneReady = true
    if (landed) {
      if (knight) me.ki = Math.min(KI_MAX, me.ki + 2)
      if (kit.gravity && !d.ko) d.gravityArts = 2
      if (kit.curseWarding && !d.ko) d.curseOwner = a.key
      if (kit.erasure && !a.erased && !d.ko) { a.erased = true; d.erasedUntil = d.turns + 1; pasNote(a, 'ERASURE · PASSIVE OFF') }
    }
    if (kit.hellfire && a.heat === 4) for (const f of alive(foe)) if (f !== d) { f.burn = Math.max(f.burn, 7); f.burnT = Math.max(f.burnT, 3) }
    for (const ally of alive(me)) if (ally !== a && PE(ally).storeFlame) addFlame(ally)
    if (PE(a).splash) for (const t of alive(foe)) if (t !== d) ev.hits.push({ t, ...hit(a, t, base * PE(a).splash / 100, Math.max(a.pwr, a.ki), pierce, me, foe, 'special') })
    if (d.rivalBarrier == null && PE(a).shambles && !a.shamUsed && a.hp / a.max < d.hp / d.max) { a.shamUsed = 1; const pa = a.hp / a.max, pd = d.hp / d.max; a.hp = Math.round(a.max * pd); d.hp = Math.max(1, Math.round(d.max * pa)); pasNote(a, 'SHAMBLES') }
  }
  if (a.ko) ev.waveCounter = true
  if (kit.crYuji && (art === 'strike' || art === 'special') && ev.hits.some(hit => hit.dmg > 0)) {
    const clock = turnClock(me)
    if (a.crYujiTurn !== clock) { a.crYujiTurn = clock; a.crYujiArts = 0 }
    a.crYujiArts |= art === 'strike' ? 1 : 2
    if (a.crYujiArts === 3 && a.crYujiPrimed !== clock) {
      a.crYujiPrimed = clock
      a.crBlackFlash = true
      pasNote(a, 'BLACK FLASH READY')
    }
  }
  if (kit.fusionStage === 1 && ATTACK_ARTS.includes(art) && ev.hits.some(hit => hit.dmg > 0)) {
    a.fcAttacks = (a.fcAttacks || 0) | (a.fcTrunks ? 2 : 1)
    if (!a.fcTrunks && art === 'strike' && a.fcGotenProc !== turnClock(me)) {
      a.fcGotenProc = turnClock(me)
      me.ki = Math.min(KI_MAX, me.ki + 2)
      pasNote(a, 'GOTEN · +2 ENERGY')
    }
  }
  if (!a.ko && ev.hits.some(result => result.dmg > 0)) {
    if (kit.batch === 'lee' && art === 'strike') a.batchStrikes = Math.min(2, (a.batchStrikes || 0) + 1)
    if (kit.batch === 'gildarts' && art === 'strike' && crushReady) {
      const target = weakestBench(foe, d)
      if (target) {
        a.batchCrush = false
        ev.hits.push({ t: target, ...hit(a, target, 470, a.pwr, true, me, foe, 'counter') })
      }
    }
    if (a.card.anime === 'FT' && a.card.name.startsWith('GRAY') && d.batchWater && !d.ko &&
        alive(me).some(f => f.key === d.batchWater && PE(f).batch === 'juvia')) {
      d.batchWater = null
      ev.hits.push({ t: d, ...hit(a, d, 500, a.ki, true, me, foe, 'counter') })
      pasNote(a, 'WATER AND ICE · FOLLOW-UP')
    }
  }
  fairyAfterArt(a, d, me, art, ev.hits, PE, pasNote)
  const dealt = ev.hits.reduce((n, x) => n + x.dmg, 0)
  if (a.reworkDamp && dealt > 0) a.futureDamp = false
  a.reworkDamp = false
  foe.waveArtRunning = false
  foe.waveDodgeTarget = null
  if (dealt > 0 && a.waveGum && !a.ko) {
    const hisoka = foe.team.find(f => f.key === a.waveGum && !f.ko && PE(f).bungee)
    a.waveGum = null
    if (hisoka) {
      const counter = hit(hisoka, a, 180, hisoka.pwr, false, foe, me, 'counter')
      ev.waveCounter = a.ko
      me.waveDodgeTarget = null
      ev.kit = ['BUNGEE GUM COUNTER · ' + counter.dmg + ' DMG']
      pasNote(hisoka, ev.kit[0])
    }
  }
  if (a.shisuiArtDamp) {
    if (dealt > 0) { a.shisuiDamp = false; pasNote(a, 'KOTOAMATSUKAMI · DAMAGE HALVED') }
    a.shisuiArtDamp = false
  }
  if (kit.shisuiFlicker && dealt > 0 && (art === 'strike' || art === 'special')) {
    if (art === 'special' && a.flickerEntry === (me.formTurn || 0)) me.ki = Math.min(KI_MAX, me.ki + 1)
    if (!a.shisuiSpent && a.shisuiMarkedTurn !== B.turn) {
      if (a.shisuiReadTurn !== B.turn) { a.shisuiReadTurn = B.turn; a.shisuiReads = [] }
      for (const { t, dmg } of ev.hits) {
        if (!dmg || !t || t.ko) continue
        const index = foe.team.indexOf(t)
        a.shisuiReads[index] = (a.shisuiReads[index] || 0) | artBit[art]
        if (a.shisuiReads[index] === 5) {
          a.shisuiMark = t.card.key
          a.shisuiMarkedTurn = B.turn
          pasNote(a, 'KOTOAMATSUKAMI MARK · ' + t.card.name)
          break
        }
      }
    }
  }
  if (gt === 1 && ATTACK_ARTS.includes(art)) a.gtAttacks = (a.gtAttacks || 0) + 1
  if (gt === 2 && ATTACK_ARTS.includes(art)) {
    const clock = turnClock(me)
    if (art === 'special') {
      if (ev.hits.some(h => h.dmg > 0)) a.gtSpecialLanded = true
      if (a.gtSpecialTurn !== clock) { a.gtSpecialTurn = clock; a.guard = 1 }
    }
    if (a.gtMixTurn !== clock) { a.gtMixTurn = clock; a.gtFirstArt = art }
    else if (a.gtFirstArt && a.gtFirstArt !== art) {
      a.gtFirstArt = null
      a.gtDiscountTurn = clock
      if (me.turnPve) a.pveFreeSpecial = true; else if (me.hand.length < 4) me.hand.push('special')
      else me.hand[3] = 'special'
      pasNote(a, 'GOLDEN MOMENTUM · DISCOUNTED SPECIAL')
    }
  }
  if (dealt > 0 && kit.hokageResolve && (art === 'strike' || art === 'blast')) {
    const clock = me.formTurn || 0
    if (a.resolveGaugeTurn !== clock) { a.resolveGaugeTurn = clock; a.resolveGaugeArts = 0 }
    if (a.resolveGaugeArts !== 3) {
      a.resolveGaugeArts |= artBit[art]
      if (a.resolveGaugeArts === 3) { me.gauge = Math.min(GAUGE_MAX, me.gauge + 15); pasNote(a, 'HOKAGE’S RESOLVE · +15% ULT') }
    }
  }
  if (S7 && art === 'special' && kit.s7k) {
    const k = kit.s7k, o = k.onSpecial
    if (o) { const cur = (a.s7b || []).filter(x => x.sp); if (cur.length < (o.max || 1)) s7addBuff(a, { dmg: o.dmg || 0, dr: o.dr || 0, t: o.t || 2, sp: 1 }, o.name); else cur.forEach(x => { x.t = o.t || 2 }) }
    if (k.spHpCost) a.hp = Math.max(1, Math.round(a.hp * (1 - k.spHpCost / 100)))
    if (k.spKi && dealt > 0) me.ki = Math.min(10, me.ki + k.spKi)
    if (k.onHit?.stack) a.s7hits = 0
    if (k.spTeamStack) { const ts = k.spTeamStack; for (const g of me.team) if (!g.ko) g.s7tsk = Math.min(ts.max || 30, (g.s7tsk || 0) + (ts.dmg || 5)); if (ts.drain) foe.ki = Math.max(0, foe.ki - ts.drain); pasNote(a, (ts.name || 'TEAM UP') + ' · TEAM +' + a.s7tsk + '%') }
  }
  if (dealt > 0 && art === 'special' && kit.kuramaSpecial && a.kuramaEnergyTurn !== (me.formTurn || 0)) {
    a.kuramaEnergyTurn = me.formTurn || 0
    me.ki = Math.min(KI_MAX, me.ki + 1)
    pasNote(a, 'KURAMA CHAKRA · +1 ENERGY')
  }
  if (dealt > 0 && kit.ichigoResolve && (art === 'strike' || art === 'special') && a.ichigoChargeTurn !== (me.formTurn || 0) && (a.ichigoCharge || 0) < 3) {
    a.ichigoChargeTurn = me.formTurn || 0
    a.ichigoCharge = Math.min(3, (a.ichigoCharge || 0) + (art === 'special' ? 2 : 1))
    pasNote(a, a.ichigoCharge === 3 ? 'FINAL GETSUGA READY' : 'RESOLVE · ' + a.ichigoCharge + '/3')
  }
  if (dealt > 0 && artBit[art]) {
    if (kit.sunCycle && !finishingForm && a.sunArts !== 7) {
      a.sunArts = (a.sunArts || 0) | artBit[art]
      if (a.sunArts === 7) pasNote(a, 'THIRTEENTH FORM READY')
    }
    if (kit.resolve && !a.violetReady) {
      if (a.resolveTurn !== B.turn) { a.resolveTurn = B.turn; a.resolveArts = 0 }
      a.resolveArts |= artBit[art]
      a.violetReady = a.resolveArts === 7
      if (a.violetReady) pasNote(a, 'VIOLET FLASH READY')
    }
  }
  if (me.turnPve) { me.gauge += art === 'special' ? 30 : 20; if (!S7) me.seq = me.seq.slice(-8) }
  else { me.gauge = Math.min(GAUGE_MAX, me.gauge + (6 + dealt / 90) * (1 + (PE(a).gaugeBoost || 0) / 100)); foe.gauge = Math.min(GAUGE_MAX, foe.gauge + dealt / 140 * (frostEcho ? .5 : 1) * (1 - (d.gaugeDeny || 0) / 100)) }
  if (art === 'special') ev.kit = [...(ev.kit || []), ...kitEffects(me, a)]
  return ev
}
const ULT = { FIGHTER: ['BARRAGE', 'Three crushing hits'], ASSASSIN: ['EXECUTION', 'Pierces Guard · +60% vs targets under 40% HP'], SUPPORT: ['RALLY', 'Big hit · heals the whole team 20%'], TANK: ['FORTRESS', 'Big hit · takes 30% less damage until your next turn'], SHOOTER: ['OVERDRIVE', 'Hits every enemy hard'], STRIKER: ['OVERDRIVE', 'Hits every enemy hard'] }
const RELEASE_ULTIMATES = {
  ichigo: ['CERO OF THE HOLLOW', 'Strips shields, pierces Guard, hits all enemies and refunds 15% Ultimate gauge on a damaging hit'],
  ulquiorra: ['LANZA DEL RELÁMPAGO', 'Strips shields and pierces Guard across the enemy team'],
  grimmjow: ['PANTERA EXECUTION', 'Strips shields, pierces Guard and refunds 3 Energy on a knockout'],
}
// Seven Stars signature cards name their own Ultimate (SUPER BREATH, not the generic FORTRESS)
const ultOf = c => (S7 && c.pas?.e?.s7Ult && c.mv ? [c.mv, c.ultD || ''] : null) ||
  RELEASE_ULTIMATES[c.pas?.e?.releaseUltimate] || defaultUltimate(c)
const defaultUltimate = c => c.pas?.e?.batch === 'soiFon' ? ['JAKUHŌ RAIKŌBEN', 'Strips shields, pierces Guard and detonates the Hornet mark'] :
  c.pas?.e?.batch === 'orihimeFinal' ? ['I REJECT THIS FUTURE', 'Heals, shields and buffs your team'] :
  c.pas?.e?.batch === 'yoruichi' ? ['RAIJIN SENKI', 'Detonates Thunder marks for +50% damage and refunds Energy and gauge'] :
  c.pas?.e?.batch === 'harribel' ? ['CASCADA', 'Hits all enemies, spends stored damage and shields your team'] :
  c.pas?.e?.batch === 'star' ? ['NEW ORDER', 'Choose Protect or Suppress'] :
  c.pas?.e?.batch === 'merlin' ? ['INFINITY', 'Strip buffs and refund Energy and Ultimate gauge'] :
  c.pas?.e?.batch === 'rukia' ? ['WHITE MOON', 'Hits all enemies and shatters ice'] :
  c.pas?.e?.batch === 'diane' ? ['MOTHER CATASTROPHE', 'Hits all enemies and spends accumulated charges'] :
  c.pas?.e?.fusionStage === 2 ? ['SUPER GHOST KAMIKAZE ATTACK', 'Hits all enemies and detonates planted ghosts'] :
  c.pas?.e?.captainPetals ? ['SENKEI', '+60% damage against Petal marks'] :
  c.pas?.e?.captainFrost ? ['DAIGUREN HYŌRINMARU', 'Hits all enemies and shatters Frost'] :
  c.pas?.e?.crVegeta ? ['FINAL SHINE ATTACK', 'Deals up to +60% damage after blocking attacks'] :
  c.pas?.e?.crSukuna === 2 ? ['WORLD CUTTING SLASH', 'Pierces Guard and deals 50% more damage to Shrine-marked enemies'] :
  c.pas?.e?.gtForm === 4 ? ['RAMPAGE', 'Crush the active enemy and hit the entire bench'] :
  c.pas?.e?.gtForm === 5 ? ['10× KAMEHAMEHA', 'Break shields and fire at the active enemy'] : c.tag ? ['DUO FINISH', 'Both partners strike · double hit'] : (ULT[c.role] || ULT.FIGHTER)
function signatureUltimate(f, target) {
  if (PE(f).shinobi || PE(f).crew || PE(f).villain || PE(f).lastDoor) return [f.card.mv, f.card.pas.d]
  const e = PE(f)
  if (e.storyRush || e.storyRead || e.storyClone || e.storyQuincy || e.storyJet || e.storyClay) return [f.card.mv, f.card.pas.d]
  if (e.zoro) return ['THREE THOUSAND WORLDS', 'Pierces Guard and blocks survival and revival']
  if (e.choso) return ['PIERCING BLOOD', 'Pierces Guard and hits the weakest bench fighter too']
  if (e.yhwach) return ['THE ALMIGHTY', 'Halves the target’s next damaging Art']
  if (e.mugetsu && !f.ultFired) return ['MUGETSU', 'Double-strength hit that blocks survival and revival']
  if (f.card.id === VEGETA && target?.rivalBarrier === 0) return ['FINAL EXPLOSION', 'Massive single hit against Toppo after breaking the barrier']
  if (e.shisuiFlicker && !f.shisuiSpent && target && f.shisuiMark === target.card.key) return ['KOTOAMATSUKAMI', 'Pierces Guard and halves the survivor’s next damaging Art']
  if (e.ichigoResolve && f.ichigoCharge === 3) return ['FINAL GETSUGA', 'Pierces Guard, blocks survival and revives, and restores 15% max HP if it deals damage']
  if (e.galaxyImpact && !f.galaxyUsed) return ['GALAXY IMPACT', 'Removes every enemy shield before hitting the enemy team']
  if (e.lastEmbers && f.lastStand && !f.embersSpent) return ['UNITED STATES OF SMASH', 'Pierces Guard and blocks Endure and Revive']
  if (e.resolve && f.violetReady) return ['VIOLET FLASH', 'Pierces Guard and hits harder against high HP']
  return null
}
function restorationTarget(side) {
  if (side.shinobiRestored) return undefined
  return side.team.filter(f => f.ko).sort((a, b) => b.card.ovr - a.card.ovr)[0]
}

function clearShinobiBuffs(fighter, damageOnly = false) {
  fighter.rage = fighter.arise = fighter.heat = 0
  fighter.karmaSurge = fighter.amplifiedReturn = false
  if (!damageOnly) {
    fighter.shieldHp = fighter.guard = fighter.fort = 0
  }
}

function ultimate(B, who, choice) {
  const me = B[who], foe = B[who === 'you' ? 'ai' : 'you'], a = act(me), d = act(foe)
  // Seven Stars: Extremes (rarity R) are the Legends EX tier - no Ultimate at all, by design.
  if (S7 && a.card && (a.card.r === 'R' || a.card.noUlt)) return null
  if (S7 && foe.team.some(f => !f.ko && PE(f).ultSeal && (me.pveTurns || 0) <= PE(f).ultSeal)) { if (!me.sealNote) { me.sealNote = 1; pasNote(a, 'ULTIMATE SEALED') } return null }
  if (me.gauge < GAUGE_MAX || a.ko || d.ko || (me.turnPve && (S7 ? (me.pveUlt || me.ki < 5) : (me.pveActed || me.ki < 4)))) return null
  if (me.turnPve) { if (S7) { me.pveUlt = true; me.ki -= 5; me.pveCount = (me.pveCount || 0) + 1 } else { me.pveActed = true; me.ki -= 4 } }
  me.reworkAction = (me.reworkAction || 0) + 1
  me.gauge = 0
  const ghost = ghostDetonation(a, me, foe)
  if (ghost && a.ko) return { ...ghost, who: who === 'you' ? 'ai' : 'you' }
  me.seq = []; me.ultTurn = B.turn; a.shinobiActedRound = B.turn
  const [uname] = ultOf(a.card), ev = { who, art: 'ultimate', move: a.card.mv, ult: uname, hits: [] }
  const awk = !!(a.card.maxed || (a.card.dia || 0) >= 7); if (awk) { ev.awakened = 1; me.ki = Math.min(KI_MAX, me.ki + 2); healHP(a, Math.round(a.max * .15)) }
  const base = pctOf(a.card) * 6 * (awk ? 1.35 : 1), stat = Math.max(a.pwr, a.ki), pierce = /Ignores Guard/.test(kitTxt(a.card))
  const kit = PE(a).shinobi
  const crew = PE(a).crew
  const villain = PE(a).villain
  const storyKit = PE(a)
  const storySignature = storyKit.storyRush || storyKit.storyRead || storyKit.storyClone || storyKit.storyQuincy || storyKit.storyJet || storyKit.storyClay
  const lastDoor = PE(a).lastDoor
  const sever = lastDoor === 'sever'
  const quirkDefenders = new Set()
  const opposingKit = PE(d).shinobi
  const single = storyKit.releaseUltimate === 'grimmjow' || (!storyKit.releaseUltimate && !storyKit.nelRelease && !storyKit.samehada && (storyKit.nelEspada || storyKit.resonance || ['star', 'merlin', 'yoruichi', 'soiFon'].includes(storyKit.batch) || PE(a).captainPetals || gtForm(a) === 5 || !!PE(a).crVegeta || PE(a).crSukuna === 2 || !!(kit || crew || villain || lastDoor || storySignature) || (!PE(a).ultAoe && !a.pe.team7 && !a.pe.beastDuo &&
    (a.card.tag || ['BARRAGE', 'EXECUTION', 'RALLY', 'FORTRESS'].includes(uname)) && !PE(a).galaxyImpact && !PE(a).choso)))
  const damaging = kit !== 14 && kit !== 20 && storyKit.batch !== 'orihimeFinal' && !PE(a).antiKit
  const minato = single && damaging && !sever && shinobiAlly(foe, 18, d)
  const interceptor = minato && !minato.raijinUsed ? minato : null
  const isshiki = damaging && !sever && !interceptor && opposingKit === 3 && !d.isshikiUsed
  if (kit === 9 && a.turns <= 2) a.hp = Math.max(1, a.hp - Math.round(a.max * .06))
  const dodged = new Set()
  const H = (t, b, p, mod) => {
    let reduction = 1
    if (t === d && interceptor) {
      if (!interceptor.raijinUsed) { interceptor.raijinUsed = true; pasNote(interceptor, 'FLYING RAIJIN') }
      t = interceptor
      reduction = .5
    }
    if (t === d && isshiki) { reduction = .3; d.isshikiUsed = true }
    if (t !== d && (a.deadZoneEnemy || a.ngEnrage)) reduction *= .3 // Dead Zone / Crucible bosses: bench splash is much weaker
    if (a.ko || t.ko) return
    if (!sever && !PE(a).antiKit && PE(t).villain === 'overload') {
      if (!t.quirkGuardUsed) {
        t.quirkGuardUsed = t.quirkCharged = true
        quirkDefenders.add(t)
        pasNote(t, 'QUIRK OVERLOAD · ULTIMATE CHARGED')
      }
      if (quirkDefenders.has(t)) reduction *= .4
    }
    if (dodged.has(t)) { ev.hits.push({ t, dmg: 0, miss: 'DODGED' }); return }
    const prior = t.waveDodged
    ev.hits.push({ t, ...hit(a, t, b * reduction, stat, p || PE(a).pierce, me, foe, 'ult', undefined, { area: !single, ...mod, stored: Math.round((mod?.stored || 0) * reduction), fixedDamage: mod?.fixedDamage == null ? undefined : Math.round(mod.fixedDamage * reduction) }) })
    if (a.ko) ev.waveCounter = true
    foe.waveDodgeTarget = null
    if ((!prior && t.waveDodged) || ((PE(t).nikaDodge || ['mirio', 'muichiro', 'yoruichi'].includes(PE(t).batch)) && ev.hits.at(-1).miss === 'DODGED') || (PE(t).magicEater && ev.hits.at(-1).miss === 'ABSORBED')) dodged.add(t)
    return ev.hits.at(-1)
  }
  const finish = () => {
    const defender = interceptor?.raijinUsed ? interceptor : isshiki && d.isshikiUsed ? d : null
    if (defender && !defender.ko && !a.ko) {
      const counter = hit(defender, a, isshiki ? 120 : 100, defender.pwr, false, foe, me, 'counter')
      pasNote(defender, 'COUNTER · ' + counter.dmg.toLocaleString() + ' DMG')
      if (a.ko) ev.waveCounter = true
    }
    ev.kit = [...(ev.kit || []), ...kitEffects(me, a)]
    a.ultFired = 1
    return ev
  }
  const ea = PE(a)
  // Seven Stars signature Ultimates. One branch per Mythic, each written to the character rather
  // than to a stat line: Extremes have no Ultimate at all and Sparkings use the generic ones, so
  // this is what a Mythic is actually for.
  if (S7 && ea.s7Ult) {
    const sig = ea.s7Ult
    if (sig === 'ape') {
      // SUPER BREATH - ten times the power, aimed at the whole battlefield. The widest hit in the
      // game, and it ignores Guard, but it gives Vegeta nothing back.
      for (const t of alive(foe)) H(t, base * (t === d ? 1.25 : .75), true, { area: true })
      return finish()
    }
    if (sig === 'buu') {
      // PLANET BURST - he throws the planet away and walks out of the crater. Team-wide, then he
      // regenerates, because nothing that happens to him sticks.
      for (const t of alive(foe)) H(t, base * (t === d ? 1.1 : .65), false, { area: true })
      if (ev.hits.some(x => x.dmg > 0)) { healHP(a, Math.round(a.max * .2)); pasNote(a, 'REGENERATION · +20% HP') }
      return finish()
    }
    if (sig === 'gohan') {
      // FATHER-SON KAMEHAMEHA - the anger needs somewhere to go. The more beaten up Gohan is, the
      // harder it lands: 1.3x at full HP, up to 2.0x on his last legs.
      const rage = 1.3 + .7 * (1 - a.hp / a.max)
      if (rage > 1.6) pasNote(a, 'RAGE · ×' + rage.toFixed(2))
      H(d, base * rage, true, { area: false })
      return finish()
    }
    if (sig === 'goku') {
      // SUPER KAMEHAMEHA - clean, enormous, and he is already winding up the next one.
      H(d, base * 1.4, true, { area: false })
      if (ev.hits.some(x => x.dmg > 0)) { me.ki = Math.min(KI_MAX, me.ki + 3); pasNote(a, 'NOT DONE YET · +3 ENERGY') }
      return finish()
    }
    if (sig === 'trunks') {
      // BURNING ATTACK - he already knows how this ends and came back to cut it short. An execution:
      // it scales with how hurt the target already is, and a kill refunds most of the gauge.
      const exec = 1 + 1 * (1 - d.hp / d.max)
      H(d, base * exec, true, { area: false })
      if (d.ko) { me.gauge = Math.min(GAUGE_MAX, me.gauge + Math.round(GAUGE_MAX * .4)); pasNote(a, 'CUT IT SHORT · +40% ULT') }
      return finish()
    }
    if (sig === 'beerus') {
      // SPHERE OF DESTRUCTION - the whole field, through any Guard. A god doesn't pay for it: +2 Energy.
      for (const t of alive(foe)) H(t, base * (t === d ? 1.15 : .7), true, { area: true })
      if (ev.hits.some(x => x.dmg > 0)) { me.ki = Math.min(10, me.ki + 2); pasNote(a, 'DESTROYER · +2 KI') }
      return finish()
    }
    if (sig === 'golden') {
      // NOVA STRIKE - one golden charge through Guard. A KO hands back 30% of the gauge and 2 Energy.
      H(d, base * 1.45, true, { area: false })
      if (d.ko) { me.gauge = Math.min(GAUGE_MAX, me.gauge + Math.round(GAUGE_MAX * .3)); me.ki = Math.min(10, me.ki + 2); pasNote(a, 'GOLDEN · +30% ULT +2 KI') }
      return finish()
    }
    if (sig === 'dragonfist') {
      // DRAGON FIST - one colossal punch through Guard; if the target falls the dragon carries into the next enemy
      H(d, base * 1.6, true)
      if (ev.hits.some(x => x.t.ko)) { const nx = alive(foe).find(t => t !== d); if (nx) H(nx, base * .6, true, { area: true }); me.ki = Math.min(KI_MAX, me.ki + 3); pasNote(a, 'THE DRAGON ROARS · +3 KI') }
      else pasNote(a, 'DRAGON FIST')
      return finish()
    }
    if (sig === 'spiritsword') {
      // SPIRIT SWORD - Super Vegito's ki blade through Guard: the target loses 2 Ki; if it falls the slash carries on and Vegito gains 3 Ki
      H(d, base * 1.55, true)
      foe.ki = Math.max(0, (foe.ki || 0) - 2)
      if (ev.hits.some(x => x.t.ko)) { const nx = alive(foe).find(t => t !== d); if (nx) H(nx, base * .55, true, { area: true }); me.ki = Math.min(KI_MAX, me.ki + 3); pasNote(a, 'REMEMBER IT · +3 KI') }
      else pasNote(a, 'SPIRIT SWORD · ENEMY -2 KI')
      return finish()
    }
    if (sig === 'minusball') {
      // MINUS ENERGY POWER BALL - Omega's negative energy over the whole enemy team through Guard; every enemy loses 1 Ki and he heals 15%
      for (const t of alive(foe)) H(t, base * (t === d ? 1.6 : .85), true, { area: true })
      foe.ki = Math.max(0, (foe.ki || 0) - 1); healHP(a, Math.round(a.max * .15))
      pasNote(a, 'MINUS ENERGY · ENEMY -1 KI')
      return finish()
    }
    if (sig === 'dragonthunder') {
      // DRAGON THUNDER - Syn's lightning through Guard: the enemy loses 2 Ki and he drinks 20% of the damage
      H(d, base * 1.5, true)
      foe.ki = Math.max(0, (foe.ki || 0) - 2)
      const got = ev.hits.reduce((n, x) => n + (x.dmg || 0), 0); if (got) healHP(a, Math.round(got * .2))
      pasNote(a, 'NEGATIVE KARMA · ENEMY -2 KI')
      return finish()
    }
    if (sig === 'rivalsclash') {
      // RIVALS' CLASH - SSJ2 Goku's Kamehameha then Majin Vegeta's Big Bang through Guard; scales with turns on the field
      const on = 1 + Math.min(.36, .06 * (a.s7on || 0))
      H(d, base * .85 * on, true)
      if (!d.ko) H(d, base * .85 * on, true)
      pasNote(a, 'KAMEHAMEHA × BIG BANG · x' + on.toFixed(2))
      return finish()
    }
    if (sig === 'bustercannon') {
      // BUSTER CANNON - one huge blast; +20% while Trunks is above 70% HP
      H(d, base * 1.6 * (a.hp / a.max > .7 ? 1.2 : 1), true)
      return finish()
    }
    if (sig === 'tenxkame') {
      // 10x KAMEHAMEHA - SSJ4 Goku through Guard, Pan follows up and strips the target's buffs; +25% against Villains
      const vil = ((d.card.arch || []).includes('Villain') || (d.card.cat || []).includes('Villains')) ? 1.25 : 1
      H(d, base * 1.55 * vil, true)
      if (!d.ko) { d.s7b = []; d.s7ramp = 0; H(d, base * .4 * vil, false) }
      if (ev.hits.some(x => x.t.ko)) { me.ki = Math.min(KI_MAX, me.ki + 2); pasNote(a, 'FOR OLD TIMES SAKE · +2 KI') } else pasNote(a, 'PAN FOLLOWS UP · BUFFS ERASED')
      return finish()
    }
    if (sig === 'soulpunisher') {
      // SOUL PUNISHER - a purifying light through Guard: the target loses every buff, Gogeta heals 15%,
      // and if the target falls the light carries into the next enemy and Gogeta keeps 3 Ki.
      d.s7b = []; d.s7ramp = 0; d.s7hits = 0; d.s7dodgeBonus = 0
      H(d, base * 1.5, true)
      a.hp = Math.min(a.max, a.hp + Math.round(a.max * .15))
      if (ev.hits.some(x => x.t.ko)) { const nx = alive(foe).find(t => t !== d); if (nx) H(nx, base * .5, true, { area: true }); me.ki = Math.min(KI_MAX, me.ki + 3); pasNote(a, 'PURIFIED · +3 KI') }
      else pasNote(a, 'SOUL PUNISHER · BUFFS ERASED')
      return finish()
    }
    if (sig === 'blackkame') {
      // BLACK KAMEHAMEHA - through Guard, and the dark energy drains 2 Ki from the enemy team
      H(d, base * 1.4, true)
      foe.ki = Math.max(0, (foe.ki || 0) - 2)
      if (ev.hits.some(x => x.t.ko)) { me.ki = Math.min(KI_MAX, me.ki + 2); pasNote(a, 'ZERO MORTALS · +2 KI') } else pasNote(a, 'ENEMY -2 KI')
      return finish()
    }
    if (sig === 'hellstorm') {
      // HELL'S STORM - Super 17 absorbs the enemy's energy and fires it back through Guard
      H(d, base * .85, true)
      const took = Math.min(2, foe.ki || 0); foe.ki = Math.max(0, (foe.ki || 0) - 2); me.ki = Math.min(KI_MAX, me.ki + 2)
      if (ev.hits.some(x => x.t.ko)) { me.ki = Math.min(KI_MAX, me.ki + 2); pasNote(a, 'ENERGY ABSORBED · +4 KI') } else pasNote(a, 'ENEMY -' + took + ' KI · +2 KI')
      return finish()
    }
    if (sig === 'deadlybomber') {
      // S.S. DEADLY BOMBER - Android 13's red bomb; heals the team, and hits far harder once he has absorbed the cores
      const full = /_form$/.test(a.card.id || '')
      H(d, base * (full ? 1.55 : 1.25), true)
      for (const g of me.team) if (!g.ko) healHP(g, Math.round(g.max * .15))
      if (full) for (const g of me.team) if (!g.ko && (g.card.cat || []).some(c => c === 'Androids' || c === 'Movie Bosses')) s7addBuff(g, { dmg: 20, t: 2 })
      pasNote(a, full ? 'ABSORBED CORES · TEAM +20% DMG' : 'TEAM HEALED 15%')
      return finish()
    }
    if (sig === 'gohanbojack') {
      // SUPER KAMEHAMEHA - the one-handed wave that ended Bojack: stronger the more hurt Gohan is
      H(d, base * (a.hp / a.max < .5 ? 1.75 : 1.45), true)
      if (ev.hits.some(x => x.t.ko)) { me.ki = Math.min(KI_MAX, me.ki + 2); pasNote(a, 'NOT ON MY PLANET · +2 KI') } else pasNote(a, a.hp / a.max < .5 ? 'ONE-HANDED KAMEHAMEHA · +30%' : 'SUPER KAMEHAMEHA')
      return finish()
    }
    if (sig === 'mastermasenko') {
      // MASTER & STUDENT MASENKO - Gohan's Masenko and Trunks's Burning Attack land as one blast through Guard.
      // If the target falls, what's left of the blast carries into the next enemy.
      H(d, base * 1.4, true)
      if (ev.hits.some(x => x.t.ko)) { const nx = alive(foe).find(t => t !== d); if (nx) H(nx, base * .45, true, { area: true }); me.ki = Math.min(KI_MAX, me.ki + 2); pasNote(a, 'FOR THE FUTURE · +2 KI') }
      else pasNote(a, 'MASTER & STUDENT')
      return finish()
    }
    if (sig === 'silverdragon') {
      // SILVER DRAGON FLASH - Mastered Ultra Instinct: an undodgeable silver rush, then his body dodges the whole next turn.
      H(d, base * 2.0, true, { noDodge: true })
      a.s7dodgeNext = Math.max(a.s7dodgeNext || 0, 3)
      pasNote(a, ev.hits.some(x => x.t.ko) ? 'MASTERED · SILVER DRAGON' : 'MASTERED · DODGING EVERYTHING')
      return finish()
    }
    if (sig === 'finalthree') {
      // FINAL THREE COMBINATION - Goku, Frieza and 17 hit as one. Undodgeable, +30% against a Powerful Opponent.
      const po = (d.card.cat || []).includes('Powerful Opponent')
      H(d, base * 2.2 * (po ? 1.3 : 1), true, { noDodge: true })
      pasNote(a, po ? 'UNIVERSE 7 TOGETHER · +30% VS POWERFUL OPPONENT' : 'UNIVERSE 7 TOGETHER')
      return finish()
    }
    if (sig === 'powerimpactod') {
      // POWER IMPACT OVERDRIVE - Jiren past his limit. Through Guard once he is below half HP.
      const lim = a.hp / a.max < .5
      H(d, base * 1.6, lim)
      pasNote(a, lim ? 'LIMIT BROKEN · THROUGH GUARD' : 'POWER IMPACT OVERDRIVE')
      return finish()
    }
    if (sig === 'hakai') {
      // HAKAI - Toppo's destruction energy: x1.7 and every buff on the target is erased.
      H(d, base * 1.7, true)
      if (!d.ko) d.s7b = (d.s7b || []).filter(x => (x.taken || 0) > 0)
      pasNote(a, 'HAKAI · BUFFS ERASED')
      return finish()
    }
    if (sig === 'finalexplosion') {
      // FINAL EXPLOSION - Blue Evolved Vegeta throws everything. Through Guard, x2.0 when he is below 30% HP.
      const last = a.hp / a.max < .3
      H(d, base * (last ? 2.0 : 1.6), true)
      pasNote(a, last ? 'PRIDE OF THE PRINCE · x2.0' : 'FINAL EXPLOSION')
      return finish()
    }
    if (sig === 'gigaray') {
      // GIGANTIC RAY - Kefla's wide blast, +30% against an enemy under half HP.
      const hurt = d.hp / d.max < .5
      H(d, base * 1.5 * (hurt ? 1.3 : 1), true)
      pasNote(a, hurt ? 'GIGANTIC RAY · +30%' : 'GIGANTIC RAY')
      return finish()
    }
    // ---- Festival Part 2 / Part 3 signatures ----
    if (sig === 'daima10x') {
      // 10X KAMEHAMEHA - SSJ4 Goku (Daima): one crimson-and-blue wave through Guard that can't be dodged; +3 Ki back
      H(d, base * 1.75, true, { noDodge: true }); me.ki = Math.min(KI_MAX, me.ki + 3)
      if (ev.hits.some(x => x.t.ko)) { const nx = alive(foe).find(t => t !== d); if (nx) H(nx, base * .55, true, { area: true }) }
      pasNote(a, '10X KAMEHAMEHA · +3 KI'); return finish()
    }
    if (sig === 'thirdeye') {
      // THIRD EYE - Gomah: the eye opens, the enemy team loses 3 Ki and the target's buffs are halved
      H(d, base * 1.45, true); foe.ki = Math.max(0, (foe.ki || 0) - 3)
      for (const b of d.s7b || []) { if (b.dmg > 0) b.dmg = Math.round(b.dmg / 2); if (b.dr > 0) b.dr = Math.round(b.dr / 2) }
      pasNote(a, 'THIRD EYE · ENEMY -3 KI'); return finish()
    }
    if (sig === 'galick3') {
      // GALICK CANNON - SSJ3 Vegeta (Daima): through Guard, then he plants his feet (-25% taken for 2 turns)
      H(d, base * 1.5, true); s7addBuff(a, { dr: 25, t: 2 }, 'PRINCE STANDS FIRM · -25% TAKEN'); return finish()
    }
    if (sig === 'soulpunisher2') {
      // SOUL PUNISHER (BLUE) - Gogeta Blue: can't be dodged, through Guard, strips every buff, heals 15%
      d.s7b = []; d.s7ramp = 0; d.s7hits = 0; d.s7dodgeBonus = 0
      H(d, base * 1.85, true, { noDodge: true }); a.hp = Math.min(a.max, a.hp + Math.round(a.max * .15))
      if (ev.hits.some(x => x.t.ko)) { const nx = alive(foe).find(t => t !== d); if (nx) H(nx, base * .6, true, { area: true }); me.ki = Math.min(KI_MAX, me.ki + 3) }
      pasNote(a, 'PURIFIED'); return finish()
    }
    if (sig === 'supernova') { // Final Form Cooler: whole team, can't be dodged; a full Emperor's Wall adds x1.4 and drains 2 Ki
      const full = (a.s7g || 0) >= 100, x = full ? 1.4 : 1
      for (const t of alive(foe)) H(t, base * (t === d ? 1.6 : .7) * x, true, { area: t !== d, noDodge: true })
      if (full) foe.ki = Math.max(0, (foe.ki || 0) - 2); pasNote(a, 'SUPERNOVA' + (full ? ' · FULL WALL · -2 KI' : '')); return finish()
    }
    if (sig === 'deathsaucer') { H(d, base * 2, true, { noDodge: true }); if (!d.ko) s7addBuff(d, { dmg: -20, t: 2 }); pasNote(a, 'DEATH SAUCER · TARGET -20% DMG'); return finish() }
    if (sig === 'lasthope') { // Future Gohan: big hit, splash, half DR ignored; full Last Hope heals the team 20%
      for (const t of alive(foe)) H(t, base * (t === d ? 1.8 : .5), true, { area: t !== d, halfDR: true })
      if ((a.s7g || 0) >= 100 && me) for (const g of me.team) if (!g.ko) g.hp = Math.min(g.max, g.hp + Math.round(g.max * .2))
      pasNote(a, (a.s7g || 0) >= 100 ? 'LAST HOPE · TEAM HEALED' : 'MASENKO'); return finish() }
    if (sig === 'prideflash') { // Super Vegeta: x1.6, +1% per PRIDE gauge point, +10% per PRIDE stack
      H(d, base * (1.6 + Math.min(100, a.s7g || 0) / 100 + (a.s7pride || 0) * .1), true, { noDodge: true }); pasNote(a, 'FINAL FLASH'); return finish() }
    if (sig === 'finalkame2') { H(d, base * 2.8 * (1 + (a.s7hits || 0) * .01), true, { noDodge: true }); pasNote(a, 'FINAL KAMEHAMEHA'); return finish() } // Vegito Blue
    if (sig === 'omegablaster') { const x = 1 + (a.s7taken || 0) * .01; for (const t of alive(foe)) H(t, base * (t === d ? 2.4 : 1.2) * x, true, { area: t !== d }); pasNote(a, 'OMEGA BLASTER'); return finish() } // Z Broly
    if (sig === 'burningattack') { H(d, base * 2.0, true, { noDodge: true }); pasNote(a, 'BURNING ATTACK'); return finish() } // SSJ Trunks (Android 13 movie)
    if (sig === 'brotherskame') { // SSJ Goten & Gohan: x2.4, heals the team 10% when the Brothers stacks are maxed
      H(d, base * 2.4, true); const mx = (a.s7hits || 0) >= 10; if (mx) for (const g of me.team) if (!g.ko) g.hp = Math.min(g.max, g.hp + Math.round(g.max * .1)); pasNote(a, mx ? "BROTHERS' KAMEHAMEHA · TEAM HEALED" : "BROTHERS' KAMEHAMEHA"); return finish() }
    if (sig === 'dragonfistdaima') { H(d, base * 2.6, true, { noDodge: true }); a.s7g = Math.min(100, (a.s7g || 0) + 30); pasNote(a, 'DRAGON FIST · +30% GAUGE'); return finish() } // SSJ3 Mini Goku (Daima)
    if (sig === 'galickmini') { H(d, base * 2.2, true); a.s7g = Math.min(100, (a.s7g || 0) + 30); s7addBuff(a, { dr: 20, t: 2 }); pasNote(a, 'GALICK GUN · +30% GAUGE'); return finish() } // SSJ3 Mini Vegeta (Daima)
    if (sig === 'hakai') { d.s7b = []; d.s7ramp = 0; d.s7dodgeBonus = 0; H(d, base * 2.5, true, { noDodge: true }); if (!d.ko) { const x = Math.round(d.max * .1); d.hp = Math.max(1, d.hp - x); a.dealt = (a.dealt || 0) + x } pasNote(a, 'HAKAI · BUFFS DESTROYED'); return finish() } // Beerus (Battle of Gods)
    if (sig === 'kaiokenx20') { H(d, base * 2.6, true, { noDodge: true }); pasNote(a, 'KAIOKEN ×20 KAMEHAMEHA'); return finish() } // SSB Kaioken Goku (ToP)
    if (sig === 'destructobarrage') { H(d, base * 2.2, true, { halfDR: true }); if (!d.ko) s7addBuff(d, { dmg: -20, t: 2 }); pasNote(a, 'DESTRUCTO DISC BARRAGE · TARGET -20% DMG'); return finish() } // Krillin (Earthlings' Stand)
    if (sig === 'neotribeam') { H(d, base * 2.8, true, { noDodge: true }); a.hp = Math.max(1, a.hp - Math.round(a.max * .1)); pasNote(a, 'NEO TRI-BEAM'); return finish() } // Tien (Earthlings' Stand)
    if (sig === 'wolffang') { H(d, base * 2.5, true); const nx = alive(foe).find(t => t !== d); if (nx) H(nx, base * .8, true, { area: true }); pasNote(a, 'WOLF FANG FIST · SPIRIT BALL'); return finish() } // Yamcha (Earthlings' Stand)
    if (sig === 'katanaslash') { d.s7b = []; H(d, base * 2.2, true); pasNote(a, 'KATANA SLASH · BUFFS WIPED'); return finish() } // Yajirobe (Earthlings' Stand)
    if (sig === 'awakenedrush') { H(d, base * 3.2, true, { noDodge: true, ignoreDR: true }); pasNote(a, 'AWAKENED RUSH'); return finish() } // Ultimate Gohan (Super Hero)
    if (sig === 'littlehero') { d.s7b = []; H(d, base * 1.8, true); if (!d.ko) d.s7noKi = 1; pasNote(a, 'LITTLE HERO · BUFFS WIPED'); return finish() } // Pan (Super Hero)
    if (sig === 'armbandblast') { H(d, base * 2.9, true, { noDodge: true, ignoreDR: true }); pasNote(a, 'ELITE FINISHER'); return finish() } // Tora
    if (sig === 'scarletbarrage') { for (const t of alive(foe)) H(t, base * (t === d ? 2 : .8), true, { area: t !== d }); foe.ki = Math.max(0, (foe.ki || 0) - 2); pasNote(a, 'SCARLET BARRAGE · -2 KI'); return finish() } // Fasha
    if (sig === 'groundbreaker') { H(d, base * 2.2, true); for (const g of me.team) if (!g.ko) g.shieldHp = Math.max(g.shieldHp || 0, Math.round(g.max * .15)); pasNote(a, 'GROUND BREAKER · TEAM SHIELD'); return finish() } // Borgos
    if (sig === 'wreckingcharge') { H(d, base * 2.6, true); a.hp = Math.min(a.max, a.hp + Math.round(a.max * .1)); pasNote(a, 'WRECKING CHARGE'); return finish() } // Shugesh
    if (sig === 'holylight') { d.s7b = []; H(d, base * 2.6, true); pasNote(a, 'HOLY LIGHT GRENADE · BUFFS WIPED'); return finish() } // Revival Zamasu
    if (sig === 'holywrath') { H(d, base * 3.4, true, { noDodge: true, ignoreDR: true }); const nx = alive(foe).find(t => t !== d); if (nx) H(nx, base, true, { area: true }); pasNote(a, 'HOLY WRATH'); return finish() } // Revived Zamasu
    if (sig === 'signkame') { H(d, base * 2.9, true, { noDodge: true }); pasNote(a, 'SIGN KAMEHAMEHA'); return finish() } // Goku UI -Sign-
    if (sig === 'divinekame') { H(d, base * 3.8, true, { noDodge: true, ignoreDR: true }); pasNote(a, 'DIVINE KAMEHAMEHA'); return finish() } // Goku Mastered UI
    if (sig === 'gammaburst') { const low = 1 + .5 * (1 - a.hp / a.max); H(d, base * 3 * low, true, { noDodge: true }); pasNote(a, 'GAMMA BURST FLASH' + (low > 1.25 ? ' · PRIDE' : '')); return finish() } // Vegeta SSB Evolved: up to x1.5 when hurt
    if (sig === 'jesterhakai') { H(d, base * 2.2, true, { noDodge: true }); if (!d.ko) { d.s7b = (d.s7b || []).filter(b => !((b.dmg || 0) > 0 || (b.dr || 0) > 0 || (b.dodge || 0) > 0 || (b.taken || 0) < 0)); s7addBuff(d, { dmg: -25, t: 2 }) } foe.ki = Math.max(0, (foe.ki || 0) - 2); pasNote(a, "JESTER'S HAKAI · -2 KI"); return finish() } // Belmod
    if (sig === 'furiousrush') { H(d, base * 3.6, true, { noDodge: true }); pasNote(a, 'FURIOUS RUSH'); return finish() } // MYTHIC SSJ Goku (Namek)
    if (sig === 'spiritcannon') { // Bardock: Riot Javelin in base form, Final Spirit Cannon once transformed
      if (a.transformed) { H(d, base * 2.6, true, { noDodge: true }); pasNote(a, 'FINAL SPIRIT CANNON') } else { H(d, base * 1.8, true); pasNote(a, 'RIOT JAVELIN') } return finish() }
    if (sig === 'anilazacannon') { // Anilaza: big blast, target deals 25% less for 2 turns
      H(d, base * 1.8, true); if (!d.ko) s7addBuff(d, { dmg: -25, t: 2 }); pasNote(a, 'ANILAZA CANNON · TARGET -25% DMG'); return finish() }
    if (sig === 'goldenbeam') { // Golden Frieza (ToP): strong hit, whole team +15% damage for 3 turns
      H(d, base * 2.2, true, { noDodge: true }); for (const g of me.team) if (!g.ko) s7addBuff(g, { dmg: 15, t: 3 }); pasNote(a, 'GOLDEN DEATH BEAM · TEAM +15%'); return finish() }
    if (sig === 'gigarage') { // Kefla: one nuke, +1% per Potara Surge stack, can't be dodged
      H(d, base * 2.4 * (1 + (a.s7hits || 0) * .01), true, { noDodge: true }); pasNote(a, 'GIGANTIC RAGE'); return finish() }
    if (sig === 'holywrath') { // Merged Zamasu: a blade of light through Guard on the target, splash to the rest; full Divine Judgement adds x1.3
      const x = (a.s7g || 0) >= 100 ? 1.3 : 1
      for (const t of alive(foe)) H(t, base * (t === d ? 1.9 : .6) * x, true, { area: t !== d, noDodge: true })
      pasNote(a, x > 1 ? 'HOLY WRATH · JUDGEMENT' : 'HOLY WRATH'); return finish() }
    if (sig === 'galickgun7') { H(d, base * 1.7, true, { noDodge: true }); pasNote(a, 'GALICK GUN'); return finish() }
    if (sig === 'aperoar') { for (const t of alive(foe)) H(t, base * (t === d ? 1.5 : .7), true, { area: t !== d }); foe.ki = Math.max(0, (foe.ki || 0) - 2); pasNote(a, 'GREAT APE ROAR · ENEMY -2 KI'); return finish() }
    if (sig === 'volley3') { for (let q = 0; q < 3 && !d.ko; q++) H(d, base * .5, false, {}); pasNote(a, 'SQUADRON VOLLEY'); return finish() }
    if (sig === 'golden2') { H(d, base * 1.8, true, { noDodge: true }); if (!d.ko) s7addBuff(d, { taken: 20, t: 2 }); pasNote(a, 'GOLDEN DEATH BEAM · TARGET -20% DR'); return finish() }
    if (sig === 'godlycombo' || sig === 'finalshine') {
      // Part 2 tags: Goku & Vegeta together. Scales with the Tag Gauge; a full gauge is the combined finisher and resets it
      const gz = Math.min(100, a.s7g || 0) / 100, full = gz >= 1, mult = (sig === 'finalshine' ? 1.7 : 1.6) + .7 * gz
      H(d, base * mult, true, { noDodge: true }); if (sig === 'finalshine') foe.ki = Math.max(0, (foe.ki || 0) - 3)
      if (full) { a.s7g = 0; pasNote(a, (sig === 'finalshine' ? 'FINAL SHINE KAMEHAMEHA' : 'GODLY COMBINATION') + ' · x' + mult.toFixed(2)) } else { a.s7g = Math.min(100, (a.s7g || 0) + 20); pasNote(a, 'TAG · x' + mult.toFixed(2)) }
      return finish()
    }
    if (sig === 'beastcannon') {
      // SPECIAL BEAM CANNON - Beast Gohan: hits harder the fuller his gauge (up to x2.3), can't be dodged, enemy -2 Ki
      const gz = Math.min(100, a.s7g || 0) / 100
      H(d, base * (1.6 + .7 * gz), true, { noDodge: true }); foe.ki = Math.max(0, (foe.ki || 0) - 2); a.s7g = Math.min(100, (a.s7g || 0) + 25)
      pasNote(a, 'BEAST · x' + (1.6 + .7 * gz).toFixed(2) + ' · ENEMY -2 KI'); return finish()
    }
    if (sig === 'gigaroar') {
      // GIGANTIC ROAR - Full Power Broly: an eruption across the whole enemy team, then +25% dmg for 3 turns
      for (const t of alive(foe)) H(t, base * (t === d ? 1.4 : .8), true, { area: true })
      s7addBuff(a, { dmg: 25, t: 3 }, 'ROAR · +25% DMG'); return finish()
    }
    if (sig === 'hellzone') {
      // HELLZONE GRENADE - Orange Piccolo: a cage of ki shells through Guard; he heals 10% and takes -20% for 2 turns
      H(d, base * 1.4, true); a.hp = Math.min(a.max, a.hp + Math.round(a.max * .1)); s7addBuff(a, { dr: 20, t: 2 }, 'HELLZONE · -20% TAKEN'); return finish()
    }
    if (sig === 'instinctkame') {
      // INSTINCT KAMEHAMEHA - Ultra Instinct -Sign-: an undodgeable silver wave through Guard. Saiyan allies
      // feed off it (+2 Ki) and his body stays ahead of the enemy's next turn (3 auto-dodges).
      H(d, base * 1.8, true, { noDodge: true })
      if (me.team.some(g => !g.ko && (g.card.cat || []).includes('Saiyans'))) me.ki = Math.min(KI_MAX, me.ki + 2)
      a.s7dodgeNext = Math.max(a.s7dodgeNext || 0, 2)
      pasNote(a, ev.hits.some(x => x.t.ko) ? 'INSTINCT · +2 KI' : 'SIGN · 2 DODGES READY')
      return finish()
    }
    if (sig === 'powerimpact') {
      // POWER IMPACT - Jiren closes the distance and the air itself detonates. +50% against a team that is
      // out of energy, and it tears 3 Ki out of them.
      const low = (foe.ki || 0) <= 3
      H(d, base * 1.7 * (low ? 1.5 : 1), true)
      foe.ki = Math.max(0, (foe.ki || 0) - 3)
      pasNote(a, (low ? 'NO ENERGY LEFT · +50% · ' : '') + 'ENEMY -3 KI')
      return finish()
    }
    if (sig === 'tfinalflash') {
      // FINAL FLASH (Future Trunks, rage) - one huge beam through Guard; +30% for every fallen ally (max +60%)
      const fall = Math.min(2, me.team.filter(f => f.ko && f !== a).length)
      H(d, base * 1.45 * (1 + .3 * fall), true)
      pasNote(a, fall ? 'RAGE OF A LOST FUTURE · +' + (30 * fall) + '%' : 'FINAL FLASH')
      return finish()
    }
    if (sig === 'kaioken20') {
      // x20 KAIOKEN KAMEHAMEHA - two beams through Guard, costs Goku 10% HP
      H(d, base * .85, true)
      if (!d.ko) H(d, base * .85, true)
      a.hp = Math.max(1, a.hp - Math.round(a.max * .1))
      pasNote(a, 'KAIOKEN ×20 · -10% HP')
      return finish()
    }
    if (sig === 'finalflash') {
      // FINAL FLASH - Vegeta's pride in one beam through Guard. +35% against a Powerful Opponent; a KO pays 3 Ki.
      const po = (d.card.cat || []).includes('Powerful Opponent')
      H(d, base * 1.4 * (po ? 1.3 : 1), true)
      if (ev.hits.some(x => x.t.ko)) { me.ki = Math.min(KI_MAX, me.ki + 3); pasNote(a, 'PRINCE OF SAIYANS · +3 KI') } else pasNote(a, po ? 'FINAL FLASH · +30% VS POWERFUL OPPONENT' : 'FINAL FLASH')
      return finish()
    }
    if (sig === 'finalshine') {
      // FINAL SHINE ATTACK - SSJ4 Vegeta's green-white wave through Guard. Harder with another GT / SSJ4 fighter beside him.
      const pal = me.team.some(g => g !== a && !g.ko && (g.card.cat || []).some(c => c === 'GT' || c === 'Super Saiyan 4'))
      H(d, base * 1.65 * (pal ? 1.3 : 1), true)
      if (ev.hits.some(x => x.t.ko)) { me.ki = Math.min(KI_MAX, me.ki + 3); pasNote(a, 'FINAL SHINE · +3 KI') } else pasNote(a, pal ? 'SAIYAN BOND · +30%' : 'FINAL SHINE ATTACK')
      return finish()
    }
    if (sig === 'gogeta4') {
      // BIG BANG KAMEHAMEHA - one colossal beam through Guard. If the target falls, the leftover
      // energy rolls on into the next enemy and Gogeta keeps 3 Ki; if not, he lands a second x100 hit.
      H(d, base * 1.55, true)
      if (ev.hits.some(x => x.t.ko)) { const nx = alive(foe).find(t => t !== d); if (nx) H(nx, base * .5, true, { area: true }); me.ki = Math.min(KI_MAX, me.ki + 3); pasNote(a, 'NO ESCAPE · +3 KI') }
      else { H(d, base * .35, true); pasNote(a, '×100 · BIG BANG') }
      return finish()
    }
    if (sig === 'majinvegeta') {
      // FINAL EXPLOSION - he spends himself to erase everything in front of him. Every enemy, through
      // Guard. He pays 20% of his current HP, and if anyone falls he is already charging the next one.
      for (const t of alive(foe)) H(t, base * (t === d ? .95 : .6), true, { area: true })
      a.hp = Math.max(1, Math.round(a.hp * .75))
      if (ev.hits.some(x => x.t.ko)) { me.ki = Math.min(KI_MAX, me.ki + 2); pasNote(a, 'NO MASTER · +2 KI') } else pasNote(a, 'FINAL EXPLOSION · -25% HP')
      return finish()
    }
    if (sig === 'bardock') {
      // FINAL SPIRIT CANNON - the father who lived. Through Guard, +25% for every ally already down
      // (he has been here before), and if it lands he refuses to fall: +15% HP.
      const down = me.team.filter(x => x.ko).length
      H(d, base * (1.3 + .25 * down), true, { area: false })
      if (ev.hits.some(x => x.dmg > 0)) { healHP(a, Math.round(a.max * .15)); pasNote(a, 'FATE DEFIED · +15% HP' + (down ? ' · +' + down * 25 + '% DMG' : '')) }
      return finish()
    }
    if (sig === 'showdown') {
      // SAIYAN SHOWDOWN - they attack as one unit. Two hits, and the second one ignores Guard.
      H(d, base * .72, false, { area: false })
      if (!d.ko) H(d, base * .72, true, { area: false })
      return finish()
    }
  }
  if (ea.fusionStage === 1) a.fcAttacks = (a.fcAttacks || 0) | (a.fcTrunks ? 2 : 1)
  if (ea.fusionStage === 2) {
    let detonations = 0
    for (const target of alive(foe)) {
      const planted = target.fcGhost === a.key
      if (planted) { delete target.fcGhost; detonations++ }
      H(target, base * (target === d ? 1.05 : .54) + (planted ? base * .45 : 0), true)
    }
    me.ki = Math.min(KI_MAX, me.ki + Math.min(3, detonations))
    return finish()
  }
  if (ea.captainPetals) {
    const petals = d.fcPetals === a.key
    H(d, base * (petals ? 1.6 : 1), true)
    if (!ev.hits.some(hit => hit.dmg > 0)) return finish()
    if (petals) delete d.fcPetals
    const toshiro = !me.fcCaptainCombo && me.team.find(f => !f.ko && PE(f).captainFrost && f.key === d.fcFrost)
    if (toshiro) {
      me.fcCaptainCombo = true
      delete d.fcFrost; delete d.fcFrostTax
      if (!d.ko) H(d, base * .65, true)
      me.gauge = Math.min(GAUGE_MAX, me.gauge + 30)
      pasNote(toshiro, 'CAPTAIN COMBO · +30% ULT')
    }
    return finish()
  }
  if (ea.releaseUltimate) {
    const finisher = ea.releaseUltimate === 'grimmjow'
    for (const enemy of finisher ? [d] : alive(foe)) {
      H(enemy, base * (enemy === d ? (finisher ? 1.2 : 1) : .6), true, { batchStrip: true })
    }
    if (ea.releaseUltimate === 'ichigo' && ev.hits.some(hit => hit.hpDamage > 0))
      me.gauge = Math.min(GAUGE_MAX, me.gauge + 15)
    if (finisher && ev.hits.some(hit => hit.t.ko && hit.hpDamage > 0))
      me.ki = Math.min(KI_MAX, me.ki + 3)
    return finish()
  }
  if (ea.nelEspada && !ea.nelRelease) {
    H(d, base, false)
    return finish()
  }
  if (ea.nelRelease || ea.samehada) {
    const charge = ea.samehada ? a.samehadaCharge || 0 : 0
    a.samehadaCharge = 0
    for (const enemy of alive(foe))
      H(enemy, base * (enemy === d ? 1 : .55) * (1 + charge * .15), true, { batchStrip: !!ea.nelRelease })
    if (ea.nelRelease) me.ki = Math.min(KI_MAX, me.ki + 4)
    else for (const ally of alive(me)) ally.shieldHp = Math.max(ally.shieldHp, Math.round(ally.max * (.12 + charge * .06)))
    return finish()
  }
  if (ea.resonance) {
    const target = alive(foe).find(f => f.nobaraMark === a.key) || d
    const marked = target.nobaraMark === a.key
    if (marked) { target.nobaraMark = null; me.gauge = Math.min(GAUGE_MAX, me.gauge + 25) }
    H(target, base * (marked ? 1.5 : 1), true)
    return finish()
  }
  if (batchUltimate(a, d, me, foe, choice, base, H, PE, pasNote, healHP)) return finish()
  if (ea.crVegeta) {
    H(d, base * (1 + (a.crShineCharge || 0) * .2), true)
    a.crShineCharge = 0
    return finish()
  }
  if (ea.crSukuna === 2) {
    const marked = d.crShrineMark === a.key
    H(d, base * (marked ? 1.5 : 1), true)
    if (marked && ev.hits.some(hit => hit.dmg > 0)) d.crShrineMark = null
    return finish()
  }
  const gt = gtForm(a)
  if (gt === 3) a.gtApeReady = true
  if (gt === 4) {
    for (const target of alive(foe)) H(target, base * (target === d ? 1.35 : .57), false)
    return finish()
  }
  if (gt === 5) {
    d.shieldHp = 0
    H(d, base * 1.45, pierce)
    return finish()
  }
  if (storySignature) {
    ev.ult = a.card.mv
    const story = storySpecial(a, interceptor || d, me, foe)
    H(d, base * story.multiplier, pierce || story.pierce, { ignoreDef: story.ignoreDef })
    if (ea.storyClone && ev.hits[0]?.hpDamage > 0) H(d, base * .5, false)
    return finish()
  }
  if (lastDoor) {
    ev.ult = a.card.mv
    const target = interceptor || d
    if (sever) target.shieldHp = 0
    H(d, base * (sever ? 1.25 : 1), sever, { sever, ignoreDR: sever, noDodge: sever })
    if (!sever && !target.ko && ev.hits[0] && !ev.hits[0].miss && !unwritten(target)) {
      clearShinobiBuffs(target)
      target.silverSealed = (foe.formTurn || 0) + 2
      pasNote(a, 'STILL SILVER · PASSIVE SEALED')
    }
    return finish()
  }
  if (villain) {
    ev.ult = a.card.mv
    const target = interceptor || d
    const stain = villain === 'stain'
    const charged = !stain && a.quirkCharged
    if (charged) { a.quirkCharged = false; ev.overloadSpent = true }
    H(d, base * (charged ? 1.5 : 1), stain || pierce, { ignoreDef: stain ? .3 : 0 })
    if (charged) foe.ki = Math.max(0, foe.ki - 2)
    if (stain && ev.hits[0]?.hpDamage > 0) {
      if (target.ko) me.gauge = Math.min(GAUGE_MAX, me.gauge + 50)
      else { target.frozen = 1; pasNote(a, 'BLOODCURDLE') }
    }
    return finish()
  }
  if (crew) {
    ev.ult = a.card.mv
    const target = interceptor || d
    const opening = crewOpening(a, target, me)
    const prayer = a.prayer || 0
    if (crew === 'prayer') ev.prayerSpent = prayer
    const breaksGuard = ['bounce', 'asura', 'prayer'].includes(crew)
    const ignoreDef = crew === 'asura' ? .35 : crew === 'prayer' && prayer === 3 ? .3 : 0
    if (crew === 'prayer') a.prayer = 0
    H(d, base * (crew === 'prayer' ? 1 + prayer * .2 : 1), breaksGuard, { ignoreDef })
    const first = ev.hits[0]
    if (first?.hpDamage > 0 && !target.ko) {
      if (crew === 'cook') {
        target.burn = Math.max(target.burn, 5)
        target.burnT = Math.max(target.burnT, 2)
      }
      if (['bounce', 'cook'].includes(crew) && !target.crewOpening && !first.usedOpening) target.crewOpening = a.key
      if (crew === 'snake' && opening && first.usedOpening) {
        H(d, 0, true, { noDodge: true, followup: true, fixedDamage: Math.round(first.hpDamage * .5 / (interceptor ? .5 : isshiki ? .3 : 1)) })
      }
    }
    return finish()
  }
  if (kit) {
    ev.ult = a.card.mv
    const markedTarget = interceptor || d
    if (kit === 14) {
      const target = choice === undefined ? restorationTarget(me) : Number.isInteger(choice) ? me.team[choice] : undefined
      if (!me.shinobiRestored && target?.ko) {
        me.shinobiRestored = true
        target.ko = false
        target.hp = Math.max(1, Math.round(target.max * .35))
        target.shieldHp = Math.round(target.max * .15)
        target.burnT = target.doom = target.frozen = 0
        ev.ult = 'RESTORATION'
        ev.kit = [target.card.name + ' REVIVED']
      } else {
        foe.teamDmg = foe.chargeNext = 0
        for (const enemy of alive(foe)) {
          clearShinobiBuffs(enemy, true)
          enemy.reversalUntil = (foe.formTurn || 0) + 2
        }
        ev.ult = 'SHINJUTSU REVERSAL'
        ev.kit = ['DAMAGE BUFFS REMOVED · −15% DAMAGE']
      }
    } else if (kit === 20) {
      const allies = alive(me)
      for (const ally of allies) healHP(ally, ally.max * .25)
      me.ki = Math.min(KI_MAX, me.ki + allies.length - 1)
      ev.kit = ['TEAM HEAL · ENERGY RESTORED']
    } else {
      let scale = 1, mod = {}
      if (kit === 2 && !foe.ki) scale = 1.2
      if (kit === 6 && a.amplifiedReturn && !sealActive(a, me) && (a.reversalUntil || 0) <= (me.formTurn || 0)) { scale = 1.3; a.amplifiedReturn = false }
      if (kit === 10) { scale = markedTarget.hp < markedTarget.max / 2 ? 1.2 : 1; mod.noDodge = true }
      if (kit === 11) mod.ignoreDef = .25
      if (kit === 13) {
        clearShinobiBuffs(markedTarget)
        markedTarget.shinobiSeal = (foe.formTurn || 0) + 3
      }
      if (kit === 19 && markedTarget.shinobiActedRound !== B.turn) scale = 1.25
      if (kit === 21) { mod.stored = a.susanooStored || 0; a.susanooStored = 0 }
      const shieldBroken = kit === 25 && markedTarget.shieldHp > 0
      if (kit === 25) { markedTarget.shieldHp = 0; mod.ignoreDef = .3 }
      if ([12, 17].includes(kit)) {
        H(d, base * .62, pierce)
        H(d, base * .62, true)
      } else H(d, base * scale, pierce, mod)
      const primary = ev.hits[0]
      if (primary && !primary.miss) {
        if (kit === 1) { markedTarget.uzuhikoTurns = 3; markedTarget.uzuhikoWeaken = true }
        if (kit === 2 && scale === 1) foe.ki = Math.max(0, foe.ki - 1)
        if (kit === 5) markedTarget.karmaMark = a.key
        if (kit === 23) markedTarget.sunMoonMark = a.key
        const ratio = shieldBroken ? .6 : kit === 15 ? .35 : 0
        if (ratio && !markedTarget.ko && !a.ko && primary.dmg) {
          H(d, 0, true, { fixedDamage: Math.round(primary.dmg * ratio / (interceptor ? .5 : isshiki ? .3 : 1)) })
        }
      }
    }
  } else if (ea.zoro || (ea.mugetsu && !a.ultFired) || ea.choso || ea.yhwach) {
    ev.ult = ea.zoro ? 'THREE THOUSAND WORLDS' : ea.mugetsu ? 'MUGETSU' : ea.choso ? 'PIERCING BLOOD' : 'THE ALMIGHTY'
    H(d, base * (ea.mugetsu ? 2 : ea.zoro ? 1.45 : 1), true, { noSurvive: !!(ea.zoro || ea.mugetsu), noRevive: !!(ea.zoro || ea.mugetsu) })
    const bench = ea.choso && weakestBench(foe, d)
    if (bench) H(bench, base * .55, true)
    if (ea.yhwach && !d.ko) d.futureDamp = true
  } else if (a.card.id === VEGETA && d.rivalBarrier === 0) {
    ev.ult = 'FINAL EXPLOSION'
    H(d, base * 1.85, true)
  } else if (ea.shisuiFlicker && !a.shisuiSpent && a.shisuiMark === d.card.key) {
    ev.ult = 'KOTOAMATSUKAMI'
    a.shisuiSpent = true
    H(d, base * 1.3, true)
    if (!d.ko) d.shisuiDamp = true
  } else if (ea.ichigoResolve && a.ichigoCharge === 3) {
    a.ichigoCharge = 0
    ev.ult = 'FINAL GETSUGA'
    H(d, base * 1.5, true, { noSurvive: true, noRevive: true })
    if (ev.hits.some(hit => hit.dmg > 0)) healHP(a, a.max * .15)
  } else if (ea.galaxyImpact && !a.galaxyUsed) {
    a.galaxyUsed = true
    ev.ult = 'GALAXY IMPACT'
    ev.shieldsBroken = foe.team.filter(enemy => enemy.shieldHp > 0).length
    for (const enemy of foe.team) enemy.shieldHp = 0
    for (const enemy of alive(foe)) H(enemy, base * (enemy === d ? 1 : .65), true)
  } else if (ea.lastEmbers && a.lastStand && !a.embersSpent) {
    ev.ult = 'UNITED STATES OF SMASH'
    H(d, base * 1.6, true, { noSurvive: true })
    a.embersSpent = true
  } else if (ea.resolve && a.violetReady) {
    ev.ult = 'VIOLET FLASH'
    H(d, base * (1 + .5 * d.hp / d.max), true)
    a.violetReady = false; a.resolveArts = 0
  } else if (ea.sacrifice) { for (const t of [d]) H(t, base * ea.sacrifice, true); a.hp = 0; a.ko = true; pasNote(a, 'GATE OF DEATH'); ev.kit = []; a.ultFired = 1; return ev }
  if (kit || ev.ult !== uname) return finish()
  if (a.pe.team7 || a.pe.beastDuo) {
    ev.ult = a.pe.team7 ? 'RASENGAN × CHIDORI' : 'BEAST & ORANGE'
    for (const t of alive(foe)) {
      const ratio = a.pe.team7 ? (t === d ? .68 : .38) : (t === d ? .85 : .28)
      H(t, base * ratio, true)
      H(t, base * ratio, true)
    }
    return finish()
  }
  if (ea.ultAoe) { for (const t of alive(foe)) H(t, t === d ? base * (ea.yusuke ? 1.5 : 1) : base * .55);
    if (ea.yuta) for (const ally of alive(me)) ally.guard = 1
    if (ea.todoroki && !d.ko) d.frozen = 1; if (ea.ultHeal) healHP(a, Math.round(a.max * ea.ultHeal / 100)); return finish() }
  if (ea.doubleUlt || ea.twinUlt) { const k = ea.twinUlt ? .6 : 1; H(d, base * k); if (!d.ko) H(d, base * k); else if (!me.turnPve) { const n = alive(foe)[0]; if (n) H(n, base * k * .7) } return finish() }
  if (ea.ultHeal) healHP(a, Math.round(a.max * ea.ultHeal / 100))
  if (ea.natsuRework) { healHP(a, a.max * .12); me.ki = Math.min(KI_MAX, me.ki + 2) }
  if (a.card.tag) { H(d, base * .62, pierce); H(d, base * .62, true) }
  else if (uname === 'BARRAGE') { H(d, base * .45, pierce || (ea.kashimo && !a.ultFired)); H(d, base * .45, pierce || (ea.kashimo && !a.ultFired)); H(d, base * .45, true) }
  else if (uname === 'EXECUTION') H(d, base * (d.hp / d.max < .4 ? 1.6 : 1.05), true)
  else if (uname === 'RALLY') { H(d, base * .9, pierce); for (const f of me.team) if (!f.ko) healHP(f, Math.round(f.max * .2)); ev.rally = true }
  else if (uname === 'FORTRESS') { H(d, base * .95, pierce); a.fort = 1; a.guard = 1; ev.fort = true }
  else for (const t of alive(foe)) H(t, t === d ? base * .85 : base * .45, pierce)
  return finish()
}
function switchFighter(B, who, index) {
  const side = B[who], foe = B[who === 'you' ? 'ai' : 'you'], leaving = act(side)
  if (index === side.active || (side.turnPve && !canTurnSwitch(side, index))) return null
  if (!S7 && side.rwNoSwitch > 0 && !act(side).ko) return null
  const standardTag = !side.turnPve && (side.seq.includes('special') || side.ultTurn === B.turn)
  setActive(side, index)
  if (S7) s7entryFoe(B[who], who === 'you' ? B.ai : B.you) // Belmod's SHOWTIME lands the moment he steps in
  const entering = act(side), target = act(foe)
  const wingAssist = batchTag(side, leaving, entering, PE, healHP, pasNote)
  const fairyAssist = fairyTag(side, leaving, entering, PE, KI_MAX, pasNote)
  const duoAssist = tojiLink(leaving, entering, side, target, pasNote)
  const ghost = ghostDetonation(leaving, side, foe, entering)
  const trapWho = who === 'you' ? 'ai' : 'you'
  let trap = ghost && { ...ghost, who: trapWho }
  const nobara = !leaving.ko && leaving.nobaraMark &&
    foe.team.find(f => f.key === leaving.nobaraMark && !f.ko && PE(f).resonance)
  if (nobara) {
    leaving.nobaraMark = null
    trap = { who: trapWho, art: 'special', move: 'RESONANCE', before: trap,
      hits: [{ t: leaving, ...hit(nobara, leaving, 690, nobara.ki, true, foe, side, 'counter') }] }
  }
  const petals = !entering.ko && leaving.fcPetals && foe.team.find(f => f.key === leaving.fcPetals && !f.ko && PE(f).captainPetals)
  if (petals) {
    delete leaving.fcPetals
    entering.fcPetals = petals.key
    trap = { who: trapWho, art: 'strike', move: 'THOUSAND PETALS', before: trap,
      hits: [{ t: entering, ...hit(petals, entering, 340, petals.pwr, true, foe, side, 'counter') }] }
  }
  if (!entering.ko && !target.ko && PE(target).crSukuna === 2 && shrineActive(target, side) && target.crCleaveTurn !== turnClock(side)) {
    target.crCleaveTurn = turnClock(side)
    trap = { who: who === 'you' ? 'ai' : 'you', art: 'strike', move: 'SHRINE · CLEAVE', before: trap,
      hits: [{ t: entering, ...hit(target, entering, 410, target.pwr, true, foe, side, 'strike') }] }
    pasNote(target, 'MALEVOLENT SHRINE · CLEAVE')
  }
  if (entering.ko || !(standardTag || fairyAssist || duoAssist || wingAssist) || target.ko) return trap
  side.gauge = Math.min(GAUGE_MAX, side.gauge + 10)
  side.reworkAction = (side.reworkAction || 0) + 1
  return { who, art: 'strike', before: trap, move: wingAssist ? 'FIERCE WINGS' : duoAssist ? 'SPLIT SOUL KATANA' : fairyAssist ? 'FAIRY TAIL FOLLOW-UP' : 'TAG ASSIST',
    hits: [{ t: target, ...hit(entering, target, wingAssist ? 590 : duoAssist ? 420 : fairyAssist ? 300 : 200, Math.max(entering.pwr, entering.ki), duoAssist || wingAssist, side, foe, 'strike') }] }
}
function nextAlive(s) { if (s.turnPve && s.pvePlayer && act(s).ko && alive(s).length) s.needsReplacement = true; const i = s.team.findIndex(f => !f.ko); if (i >= 0) setActive(s, i); return i >= 0 }

// ---------------- AI ----------------
// ===== smart Auto brain (level 5): estimates damage, looks for lethal, plans energy =====
// A heavy hit gets more mitigation, with a floor so its damage still matters.
function guardedDamage(damage, maxHP, guardBonus = 50) {
  const baseReduction = Math.max(.5, Math.min(.7, guardBonus / 100))
  const heavyHitBonus = Math.min(.2, Math.max(0, damage / maxHP - .25) * .25)
  return damage * (1 - Math.min(.75, baseReduction + heavyHitBonus))
}

function estHit(att, def, base, stat, pierce) {
  const ea = PE(att)
  let d = base * (stat / 80) * (100 / (60 + def.def * .5)) * matchup(att, def) * (1 + (ea.dmg || 0) / 100 + (att.rage || 0) / 100)
  if (att.card.tag) d *= 1.18
  if (ea.exec && def.hp / def.max < .4) d *= 1 + ea.exec / 100
  if (def.guard && !pierce && !ea.pierce) d = guardedDamage(d, def.max, PE(def).guardStrong)
  return d
}
function estArt(me, foe, a, chainN) {
  const at = act(me), d = act(foe), chain = 1 + Math.min(.32, Math.max(0, chainN) * .08), pierce = /Ignores Guard/.test(kitTxt(at.card)), ch = me.chargeNext ? 1 + me.chargeNext / 100 : 1
  const imm = d.climbImm && (d.climbImm === a || (d.climbImm === 'special' && a === 'ultimate')) ? .25 : 1
  if (imm < 1) return estArt.call(null, me, { ...foe, active: foe.active, team: foe.team.map(f => f === d ? { ...f, climbImm: null } : f) }, a, chainN) * imm
  if (PE(d).absorbRanged && !PE(at).antiKit && rangedHit(at, a)) return 0
  if (a === 'strike') return estHit(at, d, 260 * chain * ch, at.pwr, false)
  if (a === 'blast') return estHit(at, d, 420 * chain * ch, at.ki, false)
  if (a === 'special') return estHit(at, d, pctOf(at.card) * 3.2 * chain * ch * (isAoe(at.card) ? .75 : 1), Math.max(at.pwr, at.ki), pierce)
  if (a === 'burst') return estHit(at, d, 210 * me.ki * ch, Math.max(at.pwr, at.ki), false)
  return 0
}
function smartTurn(B, who) {
  const me = B[who], foe = B[who === 'ai' ? 'you' : 'ai'], evs = []
  const alive = s => s.team.map((f, i) => [f, i]).filter(([f]) => !f.ko)
  // 1) switching: escape a bad matchup or save a nearly dead fighter for later
  if (!me.switched) {
    const cur = act(me), opp = act(foe), bench = alive(me).filter(([, i]) => i !== me.active)
    const score = f => (matchup(f, opp) - matchup(opp, f)) * 2 + f.hp / f.max + (f.pwr + f.ki) / 400
    const best = bench.sort((x, y) => score(y[0]) - score(x[0]))[0]
    const dying = cur.hp / cur.max < .2 && foe.gauge >= 70
    if (best && ((matchup(opp, cur) > 1 && matchup(best[0], opp) >= 1 && best[0].hp / best[0].max > .45) || (dying && best[0].hp / best[0].max > .5) || score(best[0]) - score(cur) > 1.4)) {
      const assist = switchFighter(B, who, best[1]); me.switched = true; evs.push({ who, swap: true }); if (assist) evs.push(assist)
    }
  }
  let guarded = false
  for (let n = 0; n < 10; n++) {
    const mine = act(me), opp = act(foe); if (!mine || !opp || mine.ko || opp.ko) break
    // 2) ultimate: fire it when it can kill, the foe isn't guarding, or the foe's ult is about to land
    if (me.gauge >= GAUGE_MAX) {
      const ultD = estHit(mine, opp, pctOf(mine.card) * 6, Math.max(mine.pwr, mine.ki), /Ignores Guard/.test(kitTxt(mine.card)))
      if (ultD >= opp.hp || !opp.guard || foe.gauge >= 85 || opp.cylinder) { const e = ultimate(B, who); if (e) { evs.push(e); continue } }
    }
    const avoidRanged = avoidAbsorbedArts(me, foe)
    const hand = me.hand.map((a, i) => [a, i]), can = a => hand.find(([x]) => x === a && artCost(mine, x, me, foe) <= me.ki && !(x === 'burst' && me.ki < 2) && !(avoidRanged && rangedHit(mine, x)))
    const chainN = me.seq.length, dmgOf = a => estArt(me, foe, a, chainN)
    // 3) pop a Magic Cylinder trap with the cheapest hit first
    if (opp.cylinder) { const p = can('strike') || can('blast'); if (p) { const e = playArt(B, who, p[1]); if (e) { evs.push(e); continue } } }
    // 4) emergency items / heals
    const hpP = mine.hp / mine.max, threat = foe.gauge >= 85 || estHit(opp, mine, pctOf(opp.card) * 3.2, Math.max(opp.pwr, opp.ki), false) > mine.hp
    let pick = null
    if (gtForm(mine) === 4 && !mine.gtRemembered && can('guard') && (hpP < .55 || mine.gtRage >= 2)) pick = can('guard')
    else if (hpP < .35 && can('senzu')) pick = can('senzu')
    else if (threat && !mine.cylinder && can('cylinder')) pick = can('cylinder')
    else if (hpP < .45 && can('heal')) pick = can('heal')
    else if (mine.burnT > 0 && hpP < .6 && can('cleanse')) pick = can('cleanse')
    else if (can('transfer') && me.ki <= KI_MAX - 2) pick = can('transfer')
    else if (can('deathnote') && !opp.doom && opp.hp / opp.max > .3) pick = can('deathnote')
    else if (can('clock') && !foe.skip) pick = can('clock')
    else if (can('scroll') && !opp.sealed && opp.pe && Object.keys(opp.pe).length) pick = can('scroll')
    else if (can('wing') && me.team.some(x => x.ko)) pick = can('wing')
    else if (can('hogyoku') && hpP < .5 && !mine.hogyokuSave) pick = can('hogyoku')
    else if (can('rumble') && hpP < .6) pick = can('rumble')
    else if (can('finger') && hpP > .4 && !me.chargeNext && (can('special') || me.ki >= 3)) pick = can('finger')
    if (pick) { const e = playArt(B, who, pick[1]); if (e) { evs.push(e); continue } }
    // 5) lethal check: best single attack that kills right now
    const atks = ['special', 'burst', 'blast', 'strike'].map(a => [a, can(a)]).filter(([, p]) => p)
    if (!atks.length) { if (!guarded && !mine.guard && can('guard')) { guarded = true; const e = playArt(B, who, can('guard')[1]); if (e) { evs.push(e); continue } } break }
    const kill = atks.filter(([a]) => dmgOf(a) >= opp.hp + (opp.shieldHp || 0)).sort((x, y) => ARTS[x[0]].cost - ARTS[y[0]].cost)[0]
    if (kill) { const e = playArt(B, who, kill[1][1]); if (e) { evs.push(e); continue } }
    // 6) charge before a big hit
    if (can('charge') && (can('special') || (can('burst') && me.ki >= 5)) && me.ki >= 1 + (can('special') ? ARTS.special.cost : 2) && !me.chargeNext) { const e = playArt(B, who, can('charge')[1]); if (e) { evs.push(e); continue } }
    // 7) guard against an incoming ultimate when hurt
    if (!guarded && !mine.guard && threat && hpP < .6 && can('guard')) { guarded = true; const e = playArt(B, who, can('guard')[1]); if (e) { evs.push(e); continue } }
    // 8) best damage per energy, but don't waste energy that would afford a special next turn
    const best = atks.filter(([a]) => a !== 'burst' || me.ki >= 5).map(([a, p]) => [a, p, dmgOf(a) + (a === 'special' ? 1e6 : 0)]).sort((x, y) => y[2] - x[2])
    if (!best.length) break
    const specialNext = me.hand.includes('special') && !can('special')
    let choice = best[0]
    const e = playArt(B, who, choice[1][1]); if (!e) break; evs.push(e)
  }
  return evs
}
function planTurn(B, level, who = 'ai') {
  if (B[who].turnPve) return planPveTurn(B, who)
  if (level >= 5) return smartTurn(B, who)
  const me = B[who], foe = B[who === 'ai' ? 'you' : 'ai'], evs = []
  const smart = level >= 3, clever = level >= 2
  // counter-switch: bring in someone with type advantage, or rescue a dying fighter
  if (smart && !me.switched) {
    const cur = act(me), opp = act(foe), bench = me.team.map((f, i) => [f, i]).filter(([f, i]) => !f.ko && i !== me.active)
    const adv = bench.filter(([f]) => matchup(f, opp) > 1 && f.hp / f.max > .4).sort((x, y) => y[0].hp - x[0].hp)[0]
    const hurt = cur.hp / cur.max < .22 ? bench.sort((x, y) => y[0].hp - x[0].hp)[0] : null
    const pick = (matchup(cur, opp) < 1 && adv) ? adv : hurt
    if (pick) { const assist = switchFighter(B, who, pick[1]); me.switched = true; evs.push({ who, swap: true }); if (assist) evs.push(assist) }
  }
  let guarded = false
  for (let n = 0; n < 8; n++) {
    if (act(foe).ko || act(me).ko) break
    if (me.gauge >= GAUGE_MAX && (clever || Math.random() < .7)) { const e = ultimate(B, who); if (e) { evs.push(e); continue } }
    const avoidRanged = avoidAbsorbedArts(me, foe)
    const playable = me.hand.map((a, i) => [a, i]).filter(([a]) => artCost(act(me), a, me, foe) <= me.ki && !(avoidRanged && rangedHit(act(me), a)))
    if (!playable.length) break
    const hasSpecial = me.hand.includes('special'), opp = act(foe), mine = act(me)
    let pick = null
    { const hi = me.hand.indexOf('heal'), ti = me.hand.indexOf('transfer'), ci = me.hand.indexOf('charge'), bi = me.hand.indexOf('burst'), cl = me.hand.indexOf('cleanse')
      const si = me.hand.indexOf('senzu'), yi = me.hand.indexOf('cylinder')
      if (si >= 0 && me.ki >= 2 && mine.hp / mine.max < .35) pick = ['senzu', si]
      else if (yi >= 0 && me.ki >= 2 && !mine.cylinder && mine.hp / mine.max < .7) pick = ['cylinder', yi]
      else if ((pick = (() => { const IU = { rumble: mine.hp / mine.max < .6, finger: mine.hp / mine.max > .4, deathnote: 1, hogyoku: mine.hp / mine.max < .5 && !mine.hogyokuSave, wing: me.team.some(x => x.ko), scroll: 1, clock: 1 }; for (const k in IU) { const ii = me.hand.indexOf(k); if (ii >= 0 && IU[k] && me.ki >= ARTS[k].cost) return [k, ii] } return null })())) { }
      else if (hi >= 0 && me.ki >= 2 && mine.hp / mine.max < .5) pick = ['heal', hi]
      else if (ti >= 0 && me.ki <= KI_MAX - 2) pick = ['transfer', ti]
      else if (cl >= 0 && me.ki >= 1 && (mine.burnT > 0)) pick = ['cleanse', cl]
      else if (ci >= 0 && me.ki >= 3 && (hasSpecial || bi >= 0)) pick = ['charge', ci]
      else if (bi >= 0 && me.ki >= 5 && !hasSpecial) pick = ['burst', bi] }
    // 1) finish a low target with the cheapest attack
    if (clever && opp.hp / opp.max < .12) pick = playable.find(([a]) => a === 'strike') || playable.find(([a]) => a !== 'guard')
    // 2) special if affordable
    if (!pick) pick = playable.find(([a]) => a === 'special')
    // 3) guard when an enemy ultimate is coming or when low
    if (!pick && clever && !guarded && (foe.gauge >= 85 || mine.hp / mine.max < .45)) { pick = playable.find(([a]) => a === 'guard'); if (pick) guarded = true }
    // 4) go for a named combo
    if (!pick && level >= 4) { const want = me.seq.length && me.seq[me.seq.length - 1] === 'strike' ? (me.seq.length > 1 && me.seq[me.seq.length - 2] === 'strike' ? 'blast' : 'strike') : 'strike'; pick = playable.find(([a]) => a === want) }
    // 5) save energy for a special next turn
    if (!pick && clever && hasSpecial && me.ki - 1 < 4 - KI_PER_TURN + 1) break
    if (!pick) pick = playable.filter(([a]) => a !== 'guard').sort((x, y) => ARTS[y[0]].cost - ARTS[x[0]].cost)[0]
    if (!pick) break
    if (!smart && Math.random() < .2 && playable.length > 1) pick = playable[playable.length - 1]
    const e = playArt(B, who, pick[1]); if (!e) break; evs.push(e)
  }
  return evs
}
// ---- Seven Stars battle brain (enemy AI + Auto battle) ----
// Reads every fighter's kit: who to tag in (supports, entry bursts, type edge, rescue), when to hold Ki
// for an Ultimate, Special vs basic hits per Ki, lethal checks, and the target's resistances and dodge.
const s7Old = who => typeof window !== 'undefined' && (window.__s7oldBrain === who || window.__s7oldBrain === 'both') // sim A/B testing only
function s7KitOf(f) { return PE(f).s7k || {} }
// Part 2 MAIN ABILITY: a timed button (from turn 5, then on a cooldown). Buff + a full Ultimate gauge ("draw an Ultimate").
function s7MainFx(mb) { const c = mb.querySelector('canvas'), g = c && c.getContext('2d'); if (!g) return; const P = []
  const loop = () => { if (!mb.isConnected) return; requestAnimationFrame(loop); if (document.hidden || mb.hidden) return
    g.clearRect(0, 0, 150, 150); const on = mb.classList.contains('ready')
    if (on && P.length < 18 && Math.random() < .35) { const an = Math.random() * 6.283; P.push({ x: 75 + Math.cos(an) * 30, y: 75 + Math.sin(an) * 30, vx: Math.cos(an) * .5, vy: -.6 - Math.random() * .8, l: 1 }) }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.x += p.vx; p.y += p.vy; p.l -= .018; if (p.l <= 0) { P.splice(i, 1); continue }
      g.fillStyle = `rgba(255,${235 + Math.round(20 * p.l)},${190 + Math.round(60 * p.l)},${p.l * .9})`; g.beginPath(); g.arc(p.x, p.y, 1.2 + p.l * 1.6, 0, 6.283); g.fill() } }
  requestAnimationFrame(loop) }
function s7MainState(side) { const f = act(side), k = f && !f.ko && PE(f).s7k?.main; if (!k) return null
  const t = side.pveTurns || 0, left = Math.max((k.from || 5) - t, f.s7mainT != null ? f.s7mainT + (k.cd || 6) - t : 0); return { f, k, ready: left <= 0, left } }
function s7Main(side) { const m = s7MainState(side); if (!m || !m.ready) return false; const { f, k } = m
  f.s7mainT = side.pveTurns || 0; if (k.dmg || k.taken) s7addBuff(f, { dmg: k.dmg || 0, taken: k.taken || 0, t: k.t || 2 })
  if (k.heal) f.hp = Math.min(f.max, f.hp + Math.round(f.max * k.heal / 100)); if (k.ki) side.ki = Math.min(10, side.ki + k.ki)
  side.gauge = GAUGE_MAX; side.ki = Math.max(side.ki, typeof ULT_KI === "number" ? ULT_KI : 5); pasNote(f, "MAIN ABILITY · " + k.name); return true }
function s7Tags(f) { return f.card.cat || [] }
function s7Lethal(me, foe) { // can the fighter on the field finish the opponent with the Ki on hand?
  const opp = act(foe), at = act(me); let ki = me.ki, dmg = 0, n = 0
  if (me.gauge >= GAUGE_MAX && ki >= 5 && at.card.r !== 'R' && !at.card.noUlt && !me.pveUlt) { dmg += estHit(at, opp, pctOf(at.card) * 6, Math.max(at.pwr, at.ki), true); ki -= 5 }
  const sp = estArt(me, foe, 'special', 0) * s7Edge(at, opp, 'special'), st = Math.max(estArt(me, foe, 'strike', 0) * s7Edge(at, opp, 'strike'), estArt(me, foe, 'blast', 0) * s7Edge(at, opp, 'blast'))
  while (ki >= 3 && sp > st * 3) { dmg += sp; ki -= 3; n++ } while (ki >= 1) { dmg += st * (1 + Math.min(.32, n * .08)); ki--; n++ }
  return dmg >= opp.hp + (opp.shieldHp || 0)
}
function s7Edge(at, def, art) { // expected-value multiplier from the target's kit: resistances and dodge
  const kd = s7KitOf(def), ka = s7KitOf(at), ed = PE(def); let m = 1
  if (art === 'strike' && kd.strikeDR) m *= 1 - kd.strikeDR / 100
  if (art !== 'strike' && kd.blastDR) m *= 1 - kd.blastDR / 100
  const dodge = ((ed.dodge || 0) + s7dg(def, null)) / 100, noDodge = art === 'special' && ka.spNoDodge
  if (!noDodge) m *= 1 - Math.min(.6, dodge) - (def.s7dodgeNext > 0 ? .5 : 0)
  if (art === 'special') { m *= 1 + (ka.spKi || 0) * .12; if (ka.onSpecial) m *= 1.1; if (ka.followUp && ka.followUp.kind === 'special') m *= 1 + ka.followUp.pct / 100 }
  if (ka.vs && s7Tags(def).some(c => ka.vs.cats.includes(c))) m *= 1 + ka.vs.dmg / 100
  if (kd.counter && art === 'strike') m *= 1 - (kd.counter.pct || 30) / 200
  return Math.max(.05, m)
}
function s7FieldValue(me, foe, f, i, entering) {
  const opp = act(foe), k = s7KitOf(f), e = PE(f), team = me.team.filter(g => !g.ko)
  let v = (matchup(f, opp) - matchup(opp, f)) * 45 + (f.hp / f.max) * 35
  if (f.hp / f.max < .25) v -= 40
  if (k.vs && s7Tags(opp).some(c => k.vs.cats.includes(c))) v += k.vs.dmg * .7
  if (k.vsPO && s7Tags(opp).includes('Powerful Opponent')) v += k.vsPO * .5
  v += ((e.dmg || 0) + (e.dr || 0)) * .25
  if (entering) { // the burst he brings in on his first turn
    const en = k.entry || {}
    v += (en.ki || 0) * 6 + (en.dmg || 0) * .4 + (en.dr || 0) * .3 + (en.dodgeNext ? 8 : 0)
    if (en.teamTags) { const n = team.filter(g => s7Tags(g).some(c => en.teamTags.includes(c))).length; v += n * ((en.teamDmg || 0) * .5 + (en.teamDr || 0) * .4) }
    if (e.s7heal && (f.s7heals || 0) < 3) { const miss = team.reduce((s, g) => s + (1 - g.hp / g.max), 0); v += e.s7heal * miss * 2.2 }
    if (k.support) v -= 6 // supports already work from the bench
  } else { // what he loses by leaving: stacks, ramps and timed buffs on him
    v += Math.min(30, (f.s7hits || 0) * 3) + (f.s7ramp || 0) * .6 + (f.s7dgStack || 0) * .6 + (f.s7b || []).reduce((s, x) => s + (x.dmg || 0) * .4 + (x.dr || 0) * .3, 0)
    if (k.support && !k.entry) v -= 10
    if (e.s7ramp) v += Math.min(e.s7rampMax || 30, e.s7ramp * (f.s7on || 0)) * .7 // turns-on-field build-up is lost on tag-out
  }
  // the enemy Ultimate is loaded: a low fighter shouldn't be the one eating it, unless he still has his survive
  const threat = foe.gauge >= GAUGE_MAX && foe.ki + 3 >= 5
  if (threat && f.hp / f.max < .4 && !(k.survive && !f.s7survUsed)) v -= 25
  if (threat && entering && f.hp / f.max > .8) v += 8
  return v
}
function s7Switch(B, who) {
  const me = B[who], foe = B[who === 'you' ? 'ai' : 'you']
  if (me.switched || act(me).ko || act(foe).ko || s7Lethal(me, foe)) return null
  const cur = act(me), stay = s7FieldValue(me, foe, cur, me.active, false)
  let best = null
  me.team.forEach((f, i) => { if (!canTurnSwitch(me, i)) return; const v = s7FieldValue(me, foe, f, i, true); if (!best || v > best.v) best = { i, v } })
  if (!best || best.v < stay + 18) return null
  const assist = switchFighter(B, who, best.i); me.switched = true
  return [{ who, swap: true }, ...(assist ? [assist] : [])]
}
function s7Pick(B, who) {
  const me = B[who], foe = B[who === 'you' ? 'ai' : 'you'], at = act(me), opp = act(foe)
  const ok = art => me.hand.includes(art) && artCost(at, art, me, foe) <= me.ki && !(art === 'special' && me.confiscated && !unwritten(at)) && !(PE(opp).absorbRanged && rangedHit(at, art) && !PE(at).antiKit)
  const val = art => estArt(me, foe, art, me.seq.length) * s7Edge(at, opp, art)
  const left = opp.hp + (opp.shieldHp || 0)
  // finish him with the cheapest hit that kills
  const kill = ['strike', 'blast', 'special'].filter(ok).filter(a => val(a) >= left).sort((x, y) => artCost(at, x, me, foe) - artCost(at, y, me, foe))[0]
  if (kill) return kill
  // Ultimate when it is ready and it isn't overkill on a nearly dead target
  const ultReady = me.gauge >= GAUGE_MAX && !me.pveUlt && at.card.r !== 'R' && !at.card.noUlt
  if (ultReady && me.ki >= 5) { const u = estHit(at, opp, pctOf(at.card) * 6, Math.max(at.pwr, at.ki), true); if (u < left * 2.5 || left > opp.max * .3) return 'ultimate' }
  // guard an incoming Ultimate when hurt
  if (ok('guard') && !at.guard && foe.gauge >= GAUGE_MAX && foe.ki + 3 >= 5 && at.hp / at.max < .55) return 'guard'
  // hold Ki for the Ultimate if the gauge is full but Ki is short
  const floor = ultReady && me.ki < 5 ? 2 : 0
  const opts = ['special', 'strike', 'blast'].filter(ok).filter(a => me.ki - artCost(at, a, me, foe) >= floor)
  if (!opts.length) return null
  // value per Ki: a Special is worth it only if it beats the basics it replaces
  const per = a => val(a) / Math.max(1, artCost(at, a, me, foe) - (a === 'special' ? (s7KitOf(at).spKi || 0) : 0))
  return opts.sort((x, y) => per(y) - per(x))[0]
}
// SEVEN STARS turn planner: tries every order of the cards in hand (plus the Ultimate) and plays the first card of the best line.
// Values chain bonus, named combos, per-hit caps, kit edges, kills, and Ki carried into next turn. Re-plans after every redraw.
function s7Best(B, who) {
  const me = B[who], foe = B[who === 'you' ? 'ai' : 'you'], at = act(me), opp = act(foe)
  const kd = s7KitOf(at), left = opp.hp + (opp.shieldHp || 0)
  const ok = art => artCost(at, art, me, foe) <= 10 && !(art === 'special' && me.confiscated && !unwritten(at)) && !(PE(opp).absorbRanged && rangedHit(at, art) && !PE(at).antiKit)
  const v2 = (typeof window === 'undefined' || window.__s7v1 !== who)
  const cards = me.hand.filter(a => ['strike', 'blast', 'special'].includes(a) && ok(a))
  // v2: Guard is part of the plan (Guard -> Special = COUNTER ART, and it blocks the next big hit)
  if (v2 && me.hand.includes('guard') && !at.guard && artCost(at, 'guard', me, foe) <= 10) cards.push('guard')
  const ultReady = me.gauge >= GAUGE_MAX && !me.pveUlt && at.card.r !== 'R' && !at.card.noUlt
  const pool = ultReady ? [...cards, 'ultimate'] : cards
  const cap = a => opp.max * (a === 'ultimate' ? .6 : a === 'special' ? .38 : .2)
  const base = { strike: estArt(me, foe, 'strike', 0) * s7Edge(at, opp, 'strike'), blast: estArt(me, foe, 'blast', 0) * s7Edge(at, opp, 'blast'), special: estArt(me, foe, 'special', 0) * s7Edge(at, opp, 'special') }
  const ultD = ultReady ? (opp.climbImm === 'special' ? .25 : 1) * estHit(at, opp, pctOf(at.card) * 6, Math.max(at.pwr, at.ki), true) : 0
  const kiVal = Math.max(Math.min(base.strike, cap('strike')), Math.min(base.blast, cap('blast')) / 2) * (typeof window !== 'undefined' && window.__kiv != null && (!window.__kivWho || window.__kivWho === who) ? window.__kiv : .6) // a Ki kept is roughly half a Strike next turn
  // v2: how hard the enemy hits back next turn (Ultimate if their gauge is close)
  const threat = v2 ? (foe.gauge >= GAUGE_MAX * .8 && foe.ki + 3 >= 5 ? estHit(opp, at, pctOf(opp.card) * 6, Math.max(opp.pwr, opp.ki), true) : Math.max(estArt(foe, me, 'strike', 0), estArt(foe, me, 'blast', 0)) * 2.2) : 0
  const guardV = Math.min(threat, at.hp) * (typeof window !== 'undefined' && window.__gv != null ? window.__gv : .55) * (at.hp / at.max < .5 ? 1.4 : 1)
  let best = null
  const walk = (seq, used, ki, dmg, n, hist) => {
    // score this line as it stands
    const killed = dmg >= left
    let v = Math.min(dmg, left) + (killed ? opp.max * .5 + ki * kiVal * 1.5 : ki * kiVal)
    if (!killed && ultReady && !seq.includes('ultimate') && ki >= 5) v += ultD * .15 // holding a ready Ultimate with the Ki for it is worth a little
    if (seq.length && (!best || v > best.v)) best = { v, first: seq[0] }
    if (killed || seq.length >= 6) return
    pool.forEach((a, i) => {
      if (used & (1 << i)) return
      const cost = a === 'ultimate' ? 5 : artCost(at, a, me, foe); if (cost > ki) return
      if (a === 'guard') { walk([...seq, a], used | (1 << i), ki - cost, dmg + guardV, n, [...hist, a]); return }
      const h2 = [...hist, a], combo = a !== 'ultimate' ? comboFor(h2) : null
      const chain = 1 + Math.min(.35, .07 * n) + (combo ? combo.bonus * .5 : 0)
      let d = a === 'ultimate' ? ultD : base[a] * chain
      if (!seq.length && kd.firstDouble && !at.s7dhDone && a !== 'ultimate') d *= 1 + (kd.firstDouble.pct || 100) / 100
      d = Math.min(d, cap(a))
      if (combo && v2) d += base.strike * (typeof window !== 'undefined' && window.__cb != null && (!window.__cbWho || window.__cbWho === who) ? window.__cb : 1) // v2: combos also build momentum (gauge, pressure): favour lines that land them
      walk([...seq, a], used | (1 << i), ki - cost, dmg + d, n + 1, combo ? [] : h2)
    })
  }
  walk([], 0, me.ki, 0, me.pveCount || 0, [...(me.seq || [])])
  if (!best) return null
  // a line whose first card is worth less than the Ki it burns is no line: end the turn
  if (best.v <= me.ki * kiVal + 1) return null
  return best.first
}
function planPveTurn(B, who) {
  const me = B[who], foe = B[who === 'you' ? 'ai' : 'you'], events = []
  if (S7 && !me.pveChain) { me.pveChain = true; s7Main(me); { const tf = act(me); if (tf.pe.partner && PE(tf).s7k?.tagIn && canTagPartner(tf, B.turn)) tagPartner(tf, B.turn, me) } const all = []; try { const sw = s7Old(who) ? null : s7Switch(B, who); if (sw) all.push(...sw); for (let i = 0; i < 6; i++) { const ev = planPveTurn(B, who); if (!ev.length) break; all.push(...ev); if (act(foe).ko || act(me).ko || me.ki < 1) break } } finally { me.pveChain = false } return all }
  if (me.pveActed || act(me).ko || act(foe).ko) return events
  if ((!S7 || s7Old(who)) && act(me).hp / act(me).max < .25) {
    const index = me.team.findIndex((f, i) => canTurnSwitch(me, i) && f.hp / f.max > .6)
    if (index >= 0) { const assist = switchFighter(B, who, index); me.switched = true; events.push({ who, swap: true }); if (assist) events.push(assist) }
  }
  if (S7 && me.pveChain && !s7Old(who)) {
    const cur = act(me)
    if (cur.hp < cur.max * .35 && me.hand.includes('senzu') && artCost(cur, 'senzu', me, foe) <= me.ki) { const ev = playArt(B, who, me.hand.indexOf('senzu')); if (ev) return [ev] }
    let art = s7Pick(B, who); if (art !== 'guard' && !s7Old(who)) { const b = s7Best(B, who); if (b || art !== 'ultimate') art = b }
    if (!art) return events
    if (art === 'ultimate') { const ev = ultimate(B, who); return ev ? [ev] : events }
    const ev = playArt(B, who, me.hand.indexOf(art)); if (ev) events.push(ev); return events
  }
  const current = act(me)
  const emergency = gtForm(current) === 4 && !current.gtRemembered ? 'guard' : current.hp < current.max * .35 ? 'senzu' : null
  if (emergency && me.hand.includes(emergency) && artCost(current, emergency, me, foe) <= me.ki) {
    const event = playArt(B, who, me.hand.indexOf(emergency)); if (event) return [...events, event]
  }
  if (me.gauge >= GAUGE_MAX && me.ki >= 4) { const event = ultimate(B, who); if (event) return [...events, event] }
  const attacks = me.hand.map((art, index) => ({ art, index }))
    .filter(({ art }) => ['strike', 'blast', 'special'].includes(art) && artCost(act(me), art, me, foe) <= me.ki && !(art === 'special' && me.confiscated && !unwritten(act(me))) && !(PE(act(foe)).absorbRanged && rangedHit(act(me), art) && !PE(act(me)).antiKit))
  const choice = attacks.find(x => x.art === 'special') || attacks.sort((a, b) => estArt(me, foe, b.art, 0) - estArt(me, foe, a.art, 0))[0]
  if (choice) { const event = playArt(B, who, choice.index); if (event) events.push(event) }
  return events
}
const aiTurn = (B, level) => planTurn(B, level, 'ai')

// ---------------- arenas ----------------
export const ARENAS = {
  dojo: { name: 'SUNSET DOJO', sub: 'Training Grounds' },
  city: { name: 'NEON DISTRICT', sub: 'Street Arena' },
  forest: { name: 'HIDDEN LEAF SHRINE', sub: 'Forest Arena' },
  domain: { name: 'CURSED DOMAIN', sub: 'Shibuya Underground' },
  deck: { name: 'GRAND LINE DECK', sub: 'Open Sea' },
  cosmos: { name: 'NULL VOID COLOSSEUM', sub: 'Tournament of Power' },
}
const ARENA_KEYS = Object.keys(ARENAS)
// background art arenas: each one powers up a group (+5% HP and stats, both sides)
const ARENA_BONUS = { 'grand-line': 'S:OP', 'blade-graveyard': 'Swordsmen', 'sky-kingdom': 'Gods & Kings', 'cbeccd318d5abbd98cde3d9b024f21bc': 'S:JJK', 'images': 'Pirates', 'images2': 'S:DS', 'images3': 'S:NAR', 'images4': 'Villains' }
let ARENA_IMGS = null
const arenaImgs = () => ARENA_IMGS || (ARENA_IMGS = fetch('arenas-list.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []).catch(() => []))

// ---------------- story ----------------
const STAGES = [
  { n: 1, enemy: ['goku_base'], name: 'Training Grounds', rating: 70, level: 1, coins: 1500, arena: 'dojo' },
  { n: 2, enemy: ['DENJI','POWER','AKI'], name: 'Street Brawl', rating: 74, level: 1, coins: 2000, arena: 'city' },
  { n: 3, enemy: ['DEKU','BAKUGO','TODOROKI'], encounter: 'spar', name: 'Rival Academy', rating: 78, level: 2, coins: 2500, arena: 'forest' },
  { n: 4, enemy: ['YUSUKE','HIEI','KURAMA','KUWABARA'], name: 'Tournament Prelims', rating: 81, level: 2, coins: 3000, arena: 'city' },
  { n: 5, enemy: ['shigaraki_decay','dabi_blueflame'], name: 'Villain Hideout', rating: 84, level: 3, coins: 4000, arena: 'domain', pack: 'standard' },
  { n: 6, enemy: ['MADARA','OBITO'], encounter: 'pressure', name: 'Shinobi War', rating: 86, level: 3, coins: 5000, arena: 'forest' },
  { n: 7, enemy: ['uraume_frost','sukuna_vessel'], name: 'Cursed Domain', rating: 88, level: 3, coins: 6000, arena: 'domain' },
  { n: 8, enemy: ['doflamingo_wave','katakuri_sweet_commander'], name: 'Grand Line Showdown', rating: 90, level: 4, coins: 7500, arena: 'deck', pack: 'premium' },
  { n: 9, enemy: ['toppo_god_of_destruction','jiren_full_power'], name: 'Tournament of Power', rating: 93, level: 4, coins: 10000, arena: 'cosmos' },
  { n: 10, enemy: ['BEERUS'], encounter: 'second-phase', name: 'Gods of Destruction', rating: 96, level: 5, coins: 15000, arena: 'cosmos', pack: 'premium' },
]
// Seven Stars story difficulty. baselineTurnEnemies tops out around x1.47 HP, which is nowhere near
// enough of a curve across four sagas, so a stage carries its own multipliers on top.
// Seven Stars shows the full TCG card in battle, with the same face tweaks as the menus (type on the role line, kit in the text box, no grade letter)
function s7Face(c) { const [kn, ...kd] = (c.kit || '').split(' · '); return { ...c, noGrade: true, role: c.cls || c.role, pas: c.kit ? { ...(c.pas || {}), n: kn, d: kd.join(' · ') } : c.pas } }
export function s7StageScale(side, stage) {
  if (!S7 || (!stage.hp && !stage.atk)) return
  const hp = stage.hp || 1, atk = stage.atk || 1
  for (const f of side.team) {
    f.max = f.hp = Math.round(f.max * hp)
    f.pwr = Math.round(f.pwr * atk); f.ki = Math.round(f.ki * atk)
    f.def = Math.round(f.def * (1 + (atk - 1) * .6))
  }
}
function enemyTeam(stage) {
  if (stage.live) return stage.live.oppTeam
  if (stage.enemy?.length) return campTeam([stage.enemy].flat()).map(key => X.BYKEY[key]).filter(Boolean)
  if (stage.team && stage.team.length) { const t = stage.team.map(k => X.BYKEY[k]).filter(Boolean); if (t.length) return t.slice(0, 6) }
  const pool = X.POOL.slice().sort((a, b) => Math.abs(a.ovr - stage.rating) - Math.abs(b.ovr - stage.rating))
  const near = pool.slice(0, Math.max(14, Math.round(pool.length * .25)))
  const out = []; while (out.length < 6 && near.length) out.push(near.splice(Math.floor(Math.random() * near.length), 1)[0])
  return out.sort((a, b) => b.ovr - a.ovr)
}

let MODE = S7 ? 'transfer-campaign' : 'hub'
const mastL = k => { const x = (X.P.mast || {})[k] || 0, T = X.ST().mastT || [0, 60, 180, 400, 750]; return T.filter(t => x >= t).length - 1 }
function eventTeam(pool, difficulty) {
  const distinct = [...new Map(pool.slice().reverse().map(card => [card.name, card])).values()].reverse()
  const sizes = [3, 4, 6]
  const start = Math.min(Math.max(0, distinct.length - sizes[difficulty]), [4, 2, 0][difficulty])
  return distinct.slice(start, start + sizes[difficulty]).map(card => card.key)
}
const MODES_ON = new Set(['chronicle', 'transfer-campaign', 'crucible', 'live', 'redzone', 'arcs', 'boss', 'pass', 'story'])
const HUB_TILES = [ // old game: Seven Stars-style mode tiles
  ['transfer-campaign', 'CAMPAIGN', 'THE STORY', 'Crossover chapters across every series', 'camp', /^NARUTO$/],
  ['arcs', 'STORY ARCS', 'SHORT STORIES', 'Fight as the characters, earn their cards', 'arcs', /^BYAKUYA$/],
  ['redzone', 'DEAD ZONE', 'THE HARDEST FIGHTS', 'Boss gauntlets · enemies never heal', 'dz', /^SUKUNA$/],
  ['boss', 'DAILY BOSS', 'NEW EVERY DAY', 'Deal damage, climb the reward tiers', 'boss', /^FRIEZA$/],
  ['chronicle', 'CHRONICLE BREAK', 'REWRITE HISTORY', 'Your own team against history', 'chron', /^YORUICHI$/],
  ['crucible', 'THE CRUCIBLE', 'ONE LONG RUN', 'HP and KOs carry from stage to stage', 'cruc', /^ICHIGO$/],
  ['live', 'LIVE PVP', 'BATTLE A MATE', 'Real-time fights against friends', 'live', /^GOKU$/],
  ['pass', 'SEASON PASS', 'REWARD TRACK', 'Earn pass XP from every fight', 'pass', /^LUFFY$/],
]
function hubArt(re) { const L = X.POOL.filter(c => re.test(c.name) && c.url); return L.sort((a, b) => b.ovr - a.ovr)[0] }
function battleHub(el) {
  const { h } = X, g = h('div', 'aut-hub')
  for (const [k, title, sub, info, cls, re] of HUB_TILES) {
    const c = hubArt(re), b = h('button', 'aut-ht ' + cls, (c ? `<i class="aut-ha" style="background-image:url('${c.url}')"></i>` : '') + `<div class="aut-hx"><small>${sub}</small><b>${title}</b><span>${info}</span></div>`)
    b.onclick = () => { if (k === 'pass') return X.go('pass'); MODE = k; X.go('battle') }
    g.append(b)
  }
  el.append(h('h2', 'aut-hub-h', 'BATTLE'), g)
}
function modeTabs(el) {
  const { h } = X
  if (!S7) {
    if (MODE === 'hub') { battleHub(el); return true }
    const tile = HUB_TILES.find(x => x[0] === MODE), bar = h('div', 'aut-modebar'), back = h('button', 'aut-back', '‹ ALL MODES')
    back.onclick = () => { MODE = 'hub'; X.go('battle') }
    bar.append(back, h('b', '', tile ? tile[1] : 'BATTLE')); el.append(bar); return false
  }
  const t = h('div', 'mtabs')
  // Temporarily limited while core modes are being balanced. Re-add ids here to bring modes back.
  if (!MODES_ON.has(MODE)) MODE = 'transfer-campaign'
  for (const [k, n] of [['chronicle', '⏳ CHRONICLE BREAK'], ['transfer-campaign', 'CAMPAIGN'], ['war', 'MULTI-TEAM WAR'], ['draft', 'DRAFT GAUNTLET'], ['live', '⚔️ LIVE PVP'], ['crucible', '🔥 THE CRUCIBLE'], ['redzone', '💀 DEAD ZONE'], ['rift', '🌀 RIFT'], ['raid', 'RAID'], ['ranked', 'RANKED'], ['boss', 'DAILY BOSS'], ['tower', 'TOWER'], ['arcs', 'STORY ARCS'], ['event', 'EVENT'], ['pass', 'SEASON PASS'], ['story', '📖 HOW TO PLAY']].filter(([k]) => MODES_ON.has(k))) {
    const b = h('button', 'mtab' + (MODE === k ? ' on' : ''), n); b.onclick = () => { if (k === 'pass') return X.go('pass'); MODE = k; X.go('battle') }; t.append(b)
  }
  el.append(t)
}
function go2(stage) { seenTutorial() ? startBattle(stage) : tutorial(() => startBattle(stage)) }
const RK_COL = ['#d0884a', '#c8d4e8', '#ffcc33', '#5fe0d0', '#7fc8ff', '#c38cff', '#ff5fa2']
const RIVALS = ['Kenji', 'Aiko', 'Ren', 'Yuki', 'Haru', 'Sora', 'Mika', 'Daichi', 'Rin', 'Kaito', 'Nao', 'Hikari', 'Takeshi', 'Emi', 'Riku', 'Akira']
function bossPage(el, ok) {
  const { h } = X, BD = X.ST().boss; if (!BD) return
  const c = X.BYKEY[BD.key], me = BD.me, left = BD.tries - me.tries
  const hero = h('section', 'bosshero')
  hero.style.setProperty('--art', `url("${c.url}")`); hero.style.setProperty('--fx', Math.round((c.fx ?? .5) * 100) + '%'); hero.style.setProperty('--fy', Math.round((c.fy ?? .22) * 100) + '%')
  hero.innerHTML = `<i class="bh-art"></i><div class="bh-info"><small>デイリーボス · NEW BOSS IN <b class="timer" data-until="${BD.ends}"></b></small><h2>DAILY BOSS</h2>
    <div class="bh-name"><b>${c.name}</b><span>${c.ver} · THREE-FIGHTER PVE</span></div>
    <div class="bh-ab"><b>SIGNATURE · ${c.mv}</b><span>${c.pas?.d || 'The boss uses its current character kit.'}</span></div>
    <p>Choose three fighters and defeat the boss with alternating turns. Its stats use a fixed baseline. Your best damage attempt counts towards daily rewards.</p>
    <div class="cx-slot"></div><div class="rk-stats"><span><b>${me.best.toLocaleString()}</b>BEST DAMAGE</span><span><b>${left}/${BD.tries}</b>ATTEMPTS LEFT</span><span><b>${me.total.toLocaleString()}</b>TOTAL TODAY</span></div></div>`
  const go = h('button', 'btn gold big rk-go', left > 0 ? 'FIGHT THE BOSS' : 'COME BACK TOMORROW'); go.disabled = !ok || left < 1
  go.onclick = () => go2({ mode: 'boss', id: 0, boss: BD.hpMult, bossAb: BD.ab, label: 'Daily Boss · ' + c.name, name: c.name, level: 5, team: [BD.key], arena: ARENA_KEYS[BD.day % ARENA_KEYS.length] })
  hero.querySelector('.bh-info').append(go); hero.querySelector('.cx-slot').append(cxBtn(() => [c], 'Daily Boss · ' + c.name)); el.append(hero)
  el.append(h('div', 'sec', '<h3>DAMAGE REWARDS</h3><span class="muted" style="font-weight:700;font-size:12px">unlocked once a day by your best attempt</span>'))
  const g = h('div', 'rk-tiers')
  BD.rw.forEach((r, i) => { const done = me.got.includes(i); g.append(h('div', 'rk-t' + (done ? ' got on' : ''), `<b>${r.at.toLocaleString()}</b><small>DAMAGE</small><span>${done ? '✓ ' : ''}${r.label}</span>`)) })
  el.append(g)
  el.append(h('div', 'sec', '<h3>TODAY\'S TOP DAMAGE</h3>'))
  const lb = h('div', 'boss-lb', '<p class="muted">Loading…</p>'); el.append(lb)
  ;(async () => {
    try {
      const rows = (await X.lb('bossScore')).filter(p => Math.floor((p.bossScore || 0) / 1e9) === BD.day).slice(0, 20)
      lb.innerHTML = rows.length ? rows.map((p, i) => `<div class="bl-row${i < 3 ? ' top' : ''}"><b>${i + 1}</b><span>${p.name || 'Player'}</span><em>${((p.bossScore || 0) % 1e9).toLocaleString()}</em></div>`).join('') : '<p class="muted">No one has fought today\'s boss yet. Be first!</p>'
    } catch { lb.innerHTML = '<p class="muted">Sign in to see the leaderboard.</p>' }
  })()
}
function rankedPage(el, ok) {
  const { h } = X, R = X.ST().ranked, i = R.tier, cur = R.ranks[i], nxt = R.ranks[i + 1], col = RK_COL[i]
  const pct = nxt ? Math.round((R.pts - cur.at) / (nxt.at - cur.at) * 100) : 100
  const hero = h('section', 'rkhero')
  hero.style.setProperty('--rk', col)
  hero.innerHTML = `<div class="rk-badge"><i></i><b>${cur.name.toUpperCase()}</b><small>${R.pts.toLocaleString()} PTS</small></div>
    <div class="rk-info"><small>ランクマッチ · SEASON ENDS IN <b class="timer" data-until="${R.ends}"></b></small><h2>RANKED</h2>
      <div class="rk-bar"><i style="width:${pct}%"></i></div><p>${nxt ? `${(nxt.at - R.pts).toLocaleString()} points to <b>${nxt.name}</b>` : 'Top rank reached. Hold it until the season ends.'}</p>
      <div class="rk-stats"><span><b>${R.w}</b>WINS</span><span><b>${R.l}</b>LOSSES</span><span><b>${R.streak}</b>STREAK</span><span><b>${R.ranks[R.best].name}</b>BEST</span></div></div>`
  const go = h('button', 'btn gold big rk-go', 'FIND MATCH'); go.disabled = !ok
  go.onclick = () => {
    const rating = Math.min(95, Math.round(74 + i * 3.5) + Math.min(2, Math.floor(R.streak / 3))), level = Math.min(5, 1 + Math.ceil(i * .7)), name = RIVALS[Math.floor(Math.random() * RIVALS.length)]
    go2({ mode: 'ranked', pveProgress: i / Math.max(1, R.ranks.length - 1), id: 0, label: 'Ranked · ' + cur.name + ' · vs ' + name, name, rating, level, boost: i >= 6 ? 1.05 : 1, arena: ARENA_KEYS[Math.floor(Math.random() * ARENA_KEYS.length)] })
  }
  hero.querySelector('.rk-info').append(go)
  el.append(hero)
  el.append(h('p', 'muted', '<small style="font-weight:700">Win: +30 points, plus up to +20 for a win streak, and 400 coins. Loss: −20 points, but you never drop out of a tier once you reach it. Opponents get tougher the higher you climb.</small>'))
  el.append(h('div', 'sec', '<h3>SEASON REWARDS</h3><span class="muted" style="font-weight:700;font-size:12px">based on the best rank you reach</span>'))
  const g = h('div', 'rk-tiers')
  R.ranks.forEach((r, j) => {
    const w = r.rw, ps = X.ST().packs
    const t = h('div', 'rk-t' + (j === i ? ' on' : '') + (j <= R.best ? ' got' : ''), `<i style="--rk:${RK_COL[j]}"></i><b>${r.name}</b><small>${r.at.toLocaleString()}+ pts</small><span>${w.coins.toLocaleString()} coins${w.pack ? '<br>' + ps[w.pack].name : ''}${w.shards ? '<br>◆' + w.shards.toLocaleString() : ''}</span>`)
    g.append(t)
  })
  el.append(g)
}
function towerPage(el, ok) {
  const { h, P } = X, best = (P.tower && P.tower.best) || 0, T = X.ST().tower
  el.append(h('section', 'bhero', `<div><span class="sh-tag">TOWER</span><h2>THE TOWER</h2><p>50 floors. Every floor is harder than the last, and past floor 25 enemies get stronger stats. Your progress is saved, so climb at your own pace. Big rewards every 10 floors.</p></div><div class="bstat"><b>${best}</b><span>/ 50 FLOORS</span></div>`))
  const list = h('div', 'stages tower')
  for (let n = Math.min(50, best + 1); n >= 1; n--) {
    const f = T[n - 1], done = n <= best, r = h('button', 'stage' + (done ? ' done' : '') + (f.pack ? ' milestone' : ''))
    r.innerHTML = `<span class="sn">${String(n).padStart(2, '0')}</span><div class="si"><b>Floor ${n}</b><small>Enemy rating ~${f.rating} · AI level ${f.level}${f.boost > 1 ? ' · +' + Math.round((f.boost - 1) * 100) + '% enemy HP' : ''}</small></div><div class="sr">${done ? '<em>CLEARED</em>' : ''}<span><i class="coin-i"></i>${(done ? 200 : f.coins).toLocaleString()}</span>${f.pack && !done ? `<span class="pk">+ ${X.ST().packs[f.pack].name.toUpperCase()}</span>` : ''}</div>`
    r.disabled = !ok; r.onclick = () => go2({ mode: 'tower', pveProgress: (n - 1) / 49, id: n, label: 'Tower · Floor ' + n, name: 'Floor ' + n, rating: f.rating, level: f.level, boost: f.boost, arena: ARENA_KEYS[n % ARENA_KEYS.length] })
    list.append(r)
  }
  { const nx = [10, 20, 30, 40, 50].find(m => m > best); if (nx) el.append(h('p', 'muted', `<b>Next milestone: Floor ${nx}</b> · ${X.ST().packs[T[nx - 1].pack].name}`)) }
  el.append(list)
}
// ================= COUNTER TIPS =================
const kitT = c => (c.tx || []).join(' ')
export function counterPicks(enemy, n = 6) {
  const E = enemy.filter(Boolean), EA = {}, own = X.P.club.cards
  for (const e of E) EA[e.anime] = (EA[e.anime] || 0) + 1
  const pe = c => (c.pas && c.pas.e) || {}
  const surv = E.filter(e => pe(e).endure || pe(e).revive || pe(e).ablaze).map(e => e.name), big = E.filter(e => Object.keys(pe(e)).length >= 2 && e.ovr >= 88).map(e => e.name)
  const walls = E.filter(e => pe(e).dr || pe(e).guardStrong || pe(e).shield || e.role === 'TANK').map(e => e.name), healers = E.filter(e => pe(e).teamHeal || pe(e).regen).map(e => e.name)
  const tops = E.slice().sort((x, y) => y.ovr - x.ovr).slice(0, 3)
  const out = []
  for (const c of X.POOL) {
    const e = pe(c), why = []; let s = c.ovr * .4
    const adv = E.filter(x => beats(tOf(c), tOf(x))).length, dis = E.filter(x => beats(tOf(x), tOf(c))).length
    if (adv) { s += adv * 7; why.push('Type beats ' + adv + ' of them') } if (dis) s -= dis * 6
    if (e.vsAnime && EA[e.vsAnime]) { s += 6 * EA[e.vsAnime] + (e.vsAnimeB || 0) / 2; why.push('+' + e.vsAnimeB + '% vs ' + X.ANAME(e.vsAnime)) }
    if (e.noSurvive && surv.length) { s += 18; why.push('Cancels ' + surv.slice(0, 2).join(' & ') + ' surviving KOs') }
    if (e.nullPassive && big.length) { s += 12; why.push('Shuts off ' + big[0] + '\'s passive') }
    if ((/Ignores Guard/.test(kitT(c)) || e.pierce || e.pierceStrike) && walls.length) { s += 6; why.push('Hits through ' + walls[0] + '\'s defence') }
    if (e.firstNull && tops.length) { s += 6; why.push('Blocks the first ' + e.firstNull + ' hits') }
    if (e.wheel) { s += 8; why.push('Adapts and gets tankier every hit') }
    if ((e.exec || e.burst) && healers.length) { s += 5; why.push('Finishes healers like ' + healers[0]) }
    if (e.teamHeal) { s += 4; why.push('Heals your team every turn') }
    if (e.slow && E.length) { s += 3; why.push('Drains their Energy') }
    if (!why.length) continue
    out.push({ c, s, why: why.sort((a, b) => /^(Type|\+)/.test(a) - /^(Type|\+)/.test(b)).slice(0, 2), own: !!own[c.key] })
  }
  const seen = new Set(); return out.sort((x, y) => y.s - x.s).filter(o => !seen.has(o.c.name) && seen.add(o.c.name)).slice(0, n)
}
export function counterSheet(enemy, title) {
  const { h } = X, picks = counterPicks(enemy), E = enemy.filter(Boolean)
  const o = h('div', 'cx-ov'); o.onclick = ev => { if (ev.target === o || ev.target.closest('.cx-x')) o.remove() }
  const box = h('div', 'cx-box', `<button class="cx-x">✕</button><small>WHO WORKS WELL · 攻略</small><h3>${title}</h3><p class="cx-foe">vs ${[...new Set(E.map(e => e.name))].join(', ')}</p>`)
  if (!picks.length) box.append(h('p', 'cx-foe', 'No standout counters. Bring your strongest team.'))
  for (const p of picks) { const row = h('div', 'cx-row' + (p.own ? ' own' : '')); const im = X.cardImg(p.c, 200); row.append(im, h('div', 'cx-tx', `<b>${p.c.name}</b><em>${p.c.ver} · Grade ${p.c.ovr >= 98 ? 'Ω' : p.c.ovr >= 94 ? 'Z' : p.c.ovr >= 88 ? 'S' : p.c.ovr >= 81 ? 'A' : p.c.ovr >= 72 ? 'B' : 'C'}</em>${p.why.map(w => '<span>✓ ' + w + '</span>').join('')}<i>${p.own ? 'IN YOUR CLUB' : 'NOT OWNED'}</i>`)); box.append(row) }
  o.append(box); document.body.append(o)
}
const cxBtn = (enemyFn, title) => { const b = X.h('button', 'cx-btn', '🎯 COUNTERS'); b.onclick = ev => { ev.stopPropagation(); counterSheet(enemyFn(), title) }; return b }
// ================= STORY CAMPAIGN =================
const byName = n => X.POOL.filter(c => c.name === n).sort((a, b) => b.ovr - a.ovr)[0]
function scene(lines, title, bg, done, cast, narratorArt) {
  const { h } = X, o = h('div', 'scn'); let i = 0
  o.innerHTML = `<div class="scn-bg" style="background-image:url('${bg || ''}')"></div><div class="scn-top"><b>${title}</b><button class="btn dark sm scn-skip">SKIP ›</button></div><div class="scn-who"></div><div class="scn-box"><small></small><p></p><em>TAP TO CONTINUE</em></div>`
  const portrait = o.querySelector('.scn-who')
  const show = () => {
    const [who, line, speaker] = lines[i]
    const character = cast ? cast.get(who) : byName(who)
    const art = character || (who === 'Narrator' ? narratorArt : null)
    portrait.style.visibility = art ? '' : 'hidden'
    portrait.style.backgroundImage = art ? `url("${art.url}")` : 'none'
    portrait.style.setProperty('--fy', Math.round((art?.fy ?? .22) * 100) + '%')
    o.querySelector('.scn-box small').textContent = speaker || (character && cast ? character.name : who)
    o.querySelector('.scn-box p').textContent = line
    portrait.classList.remove('in')
    void o.offsetWidth
    portrait.classList.add('in')
  }
  const end = () => { o.remove(); done() }
  o.onclick = e => { if (e.target.closest('.scn-skip')) return end(); i++; i >= lines.length ? end() : show() }
  document.body.append(o); show()
}
// ================= RAID WEEKENDS =================
let RAIDCACHE = { id: null, at: 0, data: null }
function raidPage(el, ok) {
  const { h } = X, R = X.ST().raid; if (!R) return
  const c = X.BYKEY[R.key], me = R.me, left = R.tries - me.tries
  const hero = h('section', 'bosshero raidhero'); if (c) { hero.style.setProperty('--art', `url("${c.url}")`); hero.style.setProperty('--fx', '50%'); hero.style.setProperty('--fy', Math.round((c.fy ?? .25) * 100) + '%') }
  hero.innerHTML = `<i class="bh-art"></i><div class="bh-info"><small>レイド · ${R.active ? 'ENDS IN <b class="timer" data-until="' + R.ends + '"></b>' : 'NEXT RAID IN <b class="timer" data-until="' + R.next + '"></b>'}</small><h2>RAID WEEKEND</h2>
    <div class="bh-name"><b>${c ? c.name : 'RAID BOSS'}</b><span>${c ? c.ver : ''} · SHARED BY EVERY PLAYER</span></div>
    <div class="rd-hp"><i><s style="width:100%"></s></i><span>Loading boss HP…</span></div>
    <div class="bh-ab"><b>SIGNATURE · ${c?.mv || 'RAID ATTACK'}</b><span>The boss uses its current character kit.</span></div>
    <p>Every player fights the same boss from Friday to Sunday. All damage is added together. Choose three fighters for each attempt. Bring the shared boss HP to 0 before Monday and everyone who hit it shares the victory reward: 2 Premium Drops, 20,000 coins and 5 Training Tickets.</p>
    <div class="rk-stats"><span><b>${me.total.toLocaleString()}</b>YOUR DAMAGE</span><span><b>${me.best.toLocaleString()}</b>BEST HIT</span><span><b>${R.active ? left + '/' + R.tries : '—'}</b>ATTEMPTS TODAY</span></div></div>`
  const go = h('button', 'btn gold big rk-go', !R.active ? 'RAID OPENS FRIDAY' : left > 0 ? 'ATTACK THE RAID BOSS' : 'COME BACK TOMORROW'); go.disabled = !ok || !R.active || left < 1
  go.onclick = () => go2({ mode: 'raid', id: 0, boss: R.hpMult, bossAb: R.ab, label: 'Raid · ' + (c ? c.name : 'Boss'), name: c ? c.name : 'Raid Boss', level: 5, team: [R.key], raidId: R.id })
  hero.querySelector('.bh-info').append(go)
  const win = h('button', 'btn green big', 'CLAIM RAID VICTORY'); win.style.display = 'none'; hero.querySelector('.bh-info').append(win)
  el.append(hero)
  el.append(h('div', 'sec', '<h3>YOUR DAMAGE REWARDS</h3><span class="muted" style="font-weight:700;font-size:12px">your total over the whole weekend</span>'))
  const g = h('div', 'rk-tiers'); R.rw.forEach((r, i) => { const done = me.got.includes(i); g.append(h('div', 'rk-t' + (done ? ' got on' : ''), `<b>${r.at.toLocaleString()}</b><small>DAMAGE</small><span>${done ? '✓ ' : ''}${r.label}</span>`)) }); el.append(g)
  el.append(h('div', 'sec', '<h3>TOP RAIDERS</h3>'))
  const lb = h('div', 'rd-lb', '<p class="muted">Loading…</p>'); el.append(lb)
  const paint = d => {
    const hp = Math.max(0, R.hp - d.sum), pct = hp / R.hp * 100, bar = hero.querySelector('.rd-hp')
    if (bar) bar.innerHTML = `<i><s style="width:${pct.toFixed(1)}%"></s></i><span>${hp <= 0 ? 'DEFEATED!' : hp.toLocaleString() + ' / ' + R.hp.toLocaleString() + ' HP'}</span>`
    lb.innerHTML = d.top.length ? d.top.map((p, i) => `<div class="rd-row"><b>${i + 1}</b><span>${String(p.name || 'Player').replace(/[<>&]/g, '')}</span><em>${(p.dmg || 0).toLocaleString()}</em></div>`).join('') : '<p class="muted">No hits yet. Be the first!</p>'
    if (hp <= 0 && me.total > 0 && !me.win) { win.style.display = ''; win.onclick = async () => { const r = await X.act('raidWin', { globalDown: 1 }); if (!r.error) X.go('battle') } }
  }
  if (RAIDCACHE.id === R.id && Date.now() - RAIDCACHE.at < 20000 && RAIDCACHE.data) paint(RAIDCACHE.data)
  X.raidStatus(R.id).then(d => { RAIDCACHE = { id: R.id, at: Date.now(), data: d }; if (lb.isConnected) paint(d) }).catch(() => { lb.innerHTML = '<p class="muted">Could not reach the raid server.</p>'; const bar = hero.querySelector('.rd-hp span'); if (bar) bar.textContent = 'Boss HP unavailable right now' })
}
const cardById = id => X.POOL.find(c => c.id === id)
const rescueCards = () => ['netero_vs_meruem', 'jinbe_knight', 'kawaki'].map(cardById).filter(Boolean)
function campaignLineup(stage) {
  const ids = stage.rule === 'rescue' ? rescueCards().map(c => c.id) :
    stage.rule === 'crew' ? ['luffy_bounceman', 'jinbe_knight', 'sanji_oeuf_burst', 'zoro_asura'] :
    ['returning', 'reversal'].includes(stage.rule) ? rescueCards().filter((_, i) => X.ST().campP?.rescued?.includes(RESCUE_NAMES[i])).map(c => c.id) :
    stage.guest ? [stage.guest] : []
  return [...new Set([...ids.map(id => cardById(id)?.key).filter(Boolean), ...X.P.team.filter(Boolean)])].slice(0, 6)
}
function campTeam(specs) {
  const used = new Set(), out = []
  for (const sp of specs) { const [n, o] = sp.split('#'), list = X.POOL.filter(c => (c.name === n || c.id === n) && !used.has(c.key)).sort((a, b) => b.ovr - a.ovr), c = (o && list.find(x => x.ovr === +o)) || list[0]; if (c) { used.add(c.key); out.push(c.key) } }
  return out
}
const ENCOUNTER_HINTS = {
  spar: 'Lower the opponent to 50% HP to win the spar.',
  'ring-out': 'Lower the opponent to 25% HP to force a ring-out.',
  'hold-out': 'Survive three enemy turns or win by KO.',
  'second-phase': 'The lead returns at 35% HP with a full Ultimate gauge.',
  absorb: 'On turn 3 the enemy absorbs one of your benched fighters. Knock it out to free them.',
  'break-guard': 'The enemy renews Guard each turn.',
  'guard-school': 'Open with Guard to weather the first exchange.',
  pressure: 'The enemy gains 40% Ultimate gauge on even rounds.',
  relay: 'Switching gives the incoming fighter a 20% HP shield.',
  duet: 'The enemy lead gets a shield while its partner stands.',
  ifrit: 'Sanji gains 35% damage after surviving below half HP.',
}
const CHARD = {}
let DZSEL = null
// ================= LIVE PVP LOBBY =================
const LIVEST = { code: null, unsub: null, err: '' }
function myLiveData() { const ST = X.ST(), D = (ST.decks || [])[ST.deckOn || 0]; return { team: X.P.team.filter(Boolean).map(k => X.eff(X.BYKEY[k])).filter(Boolean), deck: (D && D.c) || null } }
function startLive(m, role) {
  const me = X.ACC.me().uid, my = role === 'h' ? { team: m.hostTeam, deck: m.hostDeck } : { team: m.guestTeam, deck: m.guestDeck }
  const op = role === 'h' ? { team: m.guestTeam, deck: m.guestDeck, name: m.guestName, uid: m.guest } : { team: m.hostTeam, deck: m.hostDeck, name: m.hostName, uid: m.host }
  startBattle({ n: 0, pvp: true, uid: op.uid, name: op.name, level: 0, label: 'Live PvP · vs ' + op.name, live: { code: m.code, role, seed: m.seed, me, myTeam: my.team, myDeck: my.deck, oppTeam: op.team, oppDeck: op.deck, oppName: op.name, oppUid: op.uid } })
}
function livePage(el, ok) {
  const { h } = X, link = c => location.origin + location.pathname + '?pvp=' + c
  el.append(h('section', 'bhero live-hero', `<div><span class="sh-tag">⚔️ LIVE PVP</span><h2>BATTLE A MATE LIVE</h2><p>Real-time battle against a friend. You both play your own turns with a <b>45-second timer</b>. Your current team and Arts deck are used. Clashes are off in PvP, everything else (auras, links, transformations, items) works.</p></div>`))
  if (!ok) return
  if (LIVEST.code) {
    const c = LIVEST.code, box = h('div', 'panel pad live-wait', `<small>MATCH CODE</small><b class="live-code">${c}</b><p>Send this code or link to your mate. The battle starts as soon as they join.</p><div class="live-row"></div><p class="muted live-dots">Waiting for opponent…</p>`)
    const cp = h('button', 'btn gold', '📋 COPY INVITE LINK'); cp.onclick = async () => { try { await navigator.clipboard.writeText(link(c)); cp.textContent = '✓ COPIED' } catch { prompt('Copy this link:', link(c)) } }
    const sh = h('button', 'btn violet', '📤 SHARE'); sh.onclick = () => { if (navigator.share) navigator.share({ title: 'Anime Ultimate Team', text: 'Fight me live! Code ' + c, url: link(c) }).catch(() => {}); else cp.onclick() }
    const cx = h('button', 'btn dark', 'CANCEL'); cx.onclick = () => { try { LIVEST.unsub && LIVEST.unsub() } catch { } X.ACC.pvpCancel(c); LIVEST.code = null; X.go('battle') }
    box.querySelector('.live-row').append(cp, sh, cx); el.append(box); return
  }
  const row = h('div', 'live-opts')
  const mk = h('div', 'panel pad live-card', '<b>CREATE A MATCH</b><p class="muted">Get a code to send to your mate.</p>'), mb = h('button', 'btn gold big', '⚔️ CREATE MATCH')
  mb.onclick = async () => { mb.disabled = true; try { const d = myLiveData(); const code = await X.ACC.pvpCreate({ hostTeam: d.team, hostDeck: d.deck }); LIVEST.code = code
      LIVEST.unsub = X.ACC.pvpWatch(code, m => { if (m && m.status === 'live' && m.guest && LIVEST.code === code) { try { LIVEST.unsub() } catch { } LIVEST.code = null; startLive({ ...m, code }, 'h') } }); X.go('battle') } catch (e) { LIVEST.err = e.message || String(e); mb.disabled = false; X.go('battle') } }
  mk.append(mb)
  const jn = h('div', 'panel pad live-card', '<b>JOIN A MATCH</b><p class="muted">Type the code your mate sent you.</p>'), inp = h('input', 'live-in'); inp.placeholder = 'CODE'; inp.maxLength = 6; inp.value = new URLSearchParams(location.search).get('pvp') || ''
  const jb = h('button', 'btn violet big', 'JOIN'); jb.onclick = async () => { jb.disabled = true; LIVEST.err = ''; try { const d = myLiveData(); const m = await X.ACC.pvpJoin(inp.value, { guestTeam: d.team, guestDeck: d.deck }); startLive(m, 'g') } catch (e) { LIVEST.err = e.message || String(e); jb.disabled = false; X.go('battle') } }
  jn.append(inp, jb); row.append(mk, jn); el.append(row)
  if (LIVEST.err) el.append(h('p', 'live-err', '⚠ ' + LIVEST.err))
}
const rzTag = t => t.startsWith('S:') ? X.ANAME(t.slice(2)) : t
const DZ_BRIEFINGS = {
  read: ['Enemy Read', 'The warning names an Art. Leave that Art unused for the entire turn.', 'An Arts deck with both Strike and Blast, plus a Guard or support option for turns when your best attack is called.'],
  rush: ['Heavy Rush', 'Have Guard or a shield on your marked fighter at the end of your turn, or swap to a different fighter.', 'Guard Arts, a team shielder, and a healthy backup who can take the lead.'],
  stay: ['Switch Trap', 'Keep your current fighter in for the entire turn. Switching out and back still triggers the trap.', 'A durable lead with shields, damage reduction, or a KO save. Set your lead before the round begins.'],
  rotate: ['Decay Mark', 'End the turn with a different fighter active. Returning to the marked fighter triggers the punishment.', 'At least two fighters who can take a hit. A tag-in shield makes the rotation safer.'],
  break: ['Charging', 'Land an attack into the boss’s Guard to remove it before ending your turn. A cheap hit can do it. Guard-piercing attacks are also useful.', 'Low-cost attacks so you can respond every round, plus a hard hitter for the opening after Guard drops.'],
  mix: ['Counter Ready', 'Alternate attacking Arts during the turn. Strike → Blast → Strike works. Strike → Strike triggers punishment.', 'A mixed Arts deck. Keep a backup attack in hand when your main damage comes from Strikes or Blasts.'],
  illusion: ['Enemy Read or Switch Trap', 'Check the actual warning each turn. Avoid the called Art on Enemy Read rounds and keep your lead in on Switch Trap rounds.', 'A durable lead and a mixed Arts deck so you can respond to either warning.'],
}

function deadZoneBriefing({ zone, stage, boss, enemies, reward, locked, teamReady, cleared, fight }) {
  const { h } = X
  const text = (tag, cls, value) => Object.assign(h(tag, cls), { textContent: value })
  const dialog = h('dialog', 'dz-brief')
  const head = h('header', 'dz-brief-head')
  const back = h('button', 'btn dark sm', '← BACK TO DEAD ZONES')
  back.type = 'button'; back.onclick = () => dialog.close()
  head.append(back)
  const main = h('div', 'dz-brief-main')
  const hero = h('div', 'dz-brief-hero')
  const title = h('div', 'dz-brief-title')
  const heading = text('h2', '', stage.name)
  heading.id = 'dz-brief-title'
  dialog.setAttribute('aria-labelledby', heading.id)
  const opponentNames = enemies.map(card => card.name).join(' · ')
  title.append(text('p', 'dz-brief-kicker', zone.name + ' / DZ-' + stage.n), heading, text('p', '', opponentNames))
  hero.append(title)
  if (boss) {
    const image = h('img', 'dz-brief-art')
    image.src = boss.url
    image.alt = boss.name + ' · ' + boss.ver
    hero.append(image)
  }
  const blocks = h('div', 'dz-brief-grid')
  const section = name => {
    const block = h('section', 'dz-brief-panel')
    block.append(h('h3', '', name))
    blocks.append(block)
    return block
  }
  const add = (element, name, value) => {
    const row = h('div', 'dz-brief-row')
    row.append(text('strong', '', name), text('p', '', value))
    element.append(row)
  }
  const incoming = section('What the boss does')
  if (boss?.pas?.d) add(incoming, boss.pas.n, boss.pas.d)
  if (boss?.tx?.length) add(incoming, boss.mv, boss.tx.join(' '))
  if (boss?.pas?.e?.worldCut) add(incoming, 'World Cut', 'Specials and Ultimates that reach HP cut starting max HP by 10 percentage points, down to a 70% floor. Shields help keep the hit off your HP.')
  if (stage.newGen == null) for (const [name, description] of stage.rules) add(incoming, name, description)
  if (stage.final) add(incoming, 'Final Stand', 'The opening boss returns once at 35% HP with Guard and a full Ultimate gauge. Keep enough Energy to respond.')

  const warning = section('How to read the warning')
  const [name, response, tools] = DZ_BRIEFINGS[stage.mechanic] || [
    'Enemy Read and Heavy Rush',
    'Avoid the called Art on Enemy Read rounds. On Heavy Rush rounds, Guard, gain a shield, or switch away from the marked fighter.',
    'A mixed Arts deck, at least one defensive option, and a second fighter you can safely switch in.',
  ]
  add(warning, name, response)
  if (stage.newGen != null) add(warning, 'What’s at stake', 'Answer correctly to drain 25% of the boss’s Ultimate gauge and reduce its damage that round. A miss gives it 35% gauge, 2 Energy, and extra damage.')
  else add(warning, 'When to expect it', 'Warnings start on round one and recur every ' + (stage.n >= 4 ? 'two' : 'three') + ' rounds.')

  const prep = section('What to bring')
  add(prep, 'Recommended tools', tools)
  if (stage.weak.length) add(prep, 'Bonus damage tags', stage.weak.map(tag => rzTag(tag) + ' +' + stage.weakB + '%').join(' · ') + '. Others deal ' + Math.min(30, stage.resist) + '% less damage.')
  if (stage.newGen == null) {
    const tip = { CELL: 'Bring Saiyans and Mentors to punch through his damage reduction. Save Energy to finish him after his first KO save.',
      'MAJIN BUU': 'Tag Teams and Transformations hit harder here. Keep a shield or KO save ready for his boosted Special.' }[stage.boss] || stage.tip
    if (tip) add(prep, 'Stage plan', tip)
  } else if (stage.newGen === 4) add(prep, 'Hand Jack', 'Missing the read also costs you 2 Energy.')
  add(prep, 'Long fights', 'Bosses cannot recover lost HP through healing. Their damage ramps up from round five, so keep pressure on between warnings.')

  main.append(hero, blocks)
  const foot = h('footer', 'dz-brief-foot')
  const status = locked ? 'Clear DZ-' + (stage.n - 1) + ' to unlock.' : !teamReady ? 'Your team needs six fighters.' : cleared ? 'Stage cleared' : 'First clear · ' + reward
  foot.append(text('p', '', status))
  if (!locked && !teamReady) {
    const teamButton = h('button', 'btn dark', 'EDIT MY TEAM')
    teamButton.onclick = () => { dialog.close(); X.go('team') }
    foot.append(teamButton)
  }
  const start = h('button', 'btn gold big', cleared ? 'REPLAY FIGHT' : 'START FIGHT')
  start.disabled = locked || !teamReady || !enemies.length
  start.onclick = () => { dialog.close(); fight() }
  foot.append(start)
  dialog.append(head, main, foot)
  dialog.addEventListener('close', () => dialog.remove(), { once: true })
  document.body.append(dialog)
  dialog.showModal()
  back.focus()
}

// ---------------- THE CRUCIBLE ----------------
const CRU_RULE = { dmg: v => '+' + v + '% damage', dr: v => v + '% less damage taken', dodge: v => v + '% dodge', reflect: v => 'reflect ' + v + '%', endure: () => 'survive 1 KO', firstNull: v => 'ignore your first ' + v + ' hits', doubleStrike: () => 'Strikes hit twice', pierceSpec: () => 'Specials ignore Guard', pierceStrike: () => 'Strikes ignore Guard', pierce: () => 'every attack ignores Guard', spec: v => 'Specials +' + v + '%', burn: v => 'burn ' + v + '%', ramp: (v, r) => '+' + v + '% damage per turn (max ' + r.rampMax + ')', adapt: (v, r) => '-' + v + '% damage per hit taken (max ' + r.adaptMax + ')', regen: v => 'regen ' + v + '%', first: () => 'always move first', nullPassive: () => 'seal your passive', drain: v => 'heal ' + v + '% of damage dealt' }
const cruRules = st => Object.entries(st.rules).map(([k, v]) => CRU_RULE[k] && CRU_RULE[k](v, st.rules)).filter(Boolean).join(' · ') || 'No special rules'
function crucibleStageObj(run) {
  const st = CRUCIBLE_STAGES[run.stage - 1]
  return { mode: 'crucible', id: 'crucible:' + st.n, label: 'Crucible · Stage ' + st.n, name: st.name, n: st.n, level: 5, boost: st.boost, team: campTeam(st.enemy), playerTeam: run.team, pveFloor: st.n, pveFinal: st.boss,
    crucible: { n: st.n, hp: run.hp, gauge: run.gauge }, rules: Object.assign({ weakTo: st.weak, weakB: 50, resist: 35 }, st.rules) }
}
function cruciblePage(el) {
  const { h } = X, C = X.ST().crucible || { best: 0, first: {} }, run = C.run, total = CRUCIBLE_STAGES.length
  el.append(h('section', 'bhero cru-hero', '<div><span class="sh-tag">🔥 THE CRUCIBLE · ' + total + ' STAGES · ONE RUN</span><h2>THE CRUCIBLE</h2><p>One continuous run. HP, knockouts and Ultimate gauge carry from stage to stage. Items only work between stages, and healing in fights is halved. Standing fighters recover 12% after each stage. Boss stages fully heal your team and revive knocked-out fighters at 30%. From stage 4, enemies enrage when low: +30% damage under half HP, +60% under a quarter. Save after a stage to keep your progress; if your team falls, you go back to your last save.</p><small>Best: stage ' + (C.best || 0) + ' / ' + total + '</small></div>'))
  const after = () => X.go('battle')
  if (!run) {
    const team = (X.P.team || []).filter(Boolean)
    const box = h('section', 'panel pad cru-start')
    box.append(h('b', '', 'Your run team (from My Team)'))
    const row = h('div', 'cru-team'); team.forEach(k => { const c = X.BYKEY[k]; if (c) row.append(X.cardImg(X.eff(c), 120)) }); box.append(row)
    const go = h('button', 'btn gold', team.length === 6 ? 'START RUN' : 'SET 6 FIGHTERS IN MY TEAM FIRST')
    go.disabled = team.length !== 6
    go.onclick = async () => { const r = await X.act('crucibleStart', { team }); if (!r.error) after() }
    box.append(go)
    const rw = h('p', 'muted'); rw.textContent = 'Rewards: every stage pays coins and shards on first clear. Every 5th stage adds Premium Drops. Every 10th stage is a boss with a big bundle and +1 item. Clearing all ' + total + ' pays 100,000 coins, ◆10,000 and 3 extra Premium Drops.'
    box.append(rw); el.append(box); return
  }
  const st = CRUCIBLE_STAGES[run.stage - 1]
  const top = h('section', 'panel pad cru-run')
  top.append(h('b', '', 'STAGE ' + run.stage + ' / ' + total + (run.saved ? ' · saved at stage ' + run.saved.stage : '')))
  const team = h('div', 'cru-hp')
  run.team.forEach((k, i) => {
    const c = X.BYKEY[k], x = run.hp[i], r = h('div', 'cru-hpr' + (x === 0 ? ' ko' : ''))
    r.innerHTML = '<b></b><i><u style="width:' + Math.round(x * 100) + '%"></u></i><small>' + (x === 0 ? 'KO' : Math.round(x * 100) + '%') + '</small>'
    r.querySelector('b').textContent = c ? c.name : k
    const use = (item, label) => { const b = h('button', 'btn dark sm', label); b.onclick = async () => { const res = await X.act('crucibleItem', { item, idx: i }); if (!res.error) after() }; r.append(b) }
    if (x > 0 && x < 1 && run.items.senzu > 0) use('senzu', CRUCIBLE_ITEMS.senzu.icon)
    if (x === 0 && run.items.revive > 0) use('revive', CRUCIBLE_ITEMS.revive.icon)
    team.append(r)
  })
  top.append(team)
  const items = h('div', 'cru-items')
  for (const [k, it] of Object.entries(CRUCIBLE_ITEMS)) { const s2 = h('span', 'cru-item'); s2.textContent = it.icon + ' ' + it.name + ' ×' + run.items[k]; s2.title = it.d; items.append(s2) }
  if (run.items.heal > 0) { const b = h('button', 'btn dark sm', '💚 USE TEAM HEAL'); b.onclick = async () => { const res = await X.act('crucibleItem', { item: 'heal' }); if (!res.error) after() }; items.append(b) }
  top.append(items)
  const acts = h('div', 'cru-acts')
  const fight = h('button', 'btn gold', 'FIGHT STAGE ' + run.stage)
  fight.onclick = async () => { const e = await X.act('crucibleEnter', { stage: run.stage }); if (e.error) return after(); go2(crucibleStageObj(X.ST().crucible.run)) }
  const save = h('button', 'btn dark sm', 'SAVE'); save.onclick = async () => { await X.act('crucibleSave'); after() }
  const quit = h('button', 'btn dark sm', 'ABANDON RUN'); quit.onclick = async () => { if (!confirm('Abandon this run? Your stage progress resets (first-clear rewards stay claimed).')) return; await X.act('crucibleAbandon'); after() }
  acts.append(fight, save, quit); top.append(acts); el.append(top)
  const list = h('div', 'camp-list')
  for (const s2 of CRUCIBLE_STAGES.slice(run.stage - 1, run.stage + 2)) {
    const row = h('div', 'camp-st cru-st' + (s2.boss ? ' boss' : ''))
    const boss = X.BYKEY[campTeam([s2.enemy[0]])[0]]
    row.innerHTML = '<span class="cs-art" style="background-image:url(\'' + (boss ? boss.url : '') + '\')"></span><span class="cs-tx"><small></small><b></b><small class="r"></small><small class="t"></small></span>'
    row.querySelector('small').textContent = 'Stage ' + s2.n + (s2.boss ? ' · BOSS' : '') + ' · ' + s2.name + ' · ' + crucibleRewardText(C.first[s2.n] ? { coins: Math.round(crucibleReward(s2.n).coins * .2) } : crucibleReward(s2.n))
    row.querySelector('b').textContent = s2.enemy.map(e => cardById(e)?.name || e).join(', ')
    row.querySelector('.r').textContent = 'Rules: ' + cruRules(s2) + ' · Weak to: ' + s2.weak.join(', ')
    row.querySelector('.t').textContent = s2.tip
    list.append(row)
  }
  el.append(list)
}
function redzonePage(el, ok) {
  const { h } = X, ST = X.ST(), ZS = ST.deadzones || []; if (!ZS.length) return
  const Z = ZS.find(z => z.id === DZSEL) || ZS[ZS.length - 1], done = (ST.rzAll || {})[Z.id] || []
  { const t = h('div', 'mtabs dz-tabs'); for (const z of ZS) { const n = ((ST.rzAll || {})[z.id] || []).length, b = h('button', 'mtab' + (z === Z ? ' on' : ''), z.name.toUpperCase() + ' · ' + n + '/' + z.stages.length); b.onclick = () => { DZSEL = z.id; X.go('battle') }; t.append(b) } el.append(t) }
  el.append(h('section', 'bhero rz-hero', `<div><span class="sh-tag">💀 DEAD ZONE · ${Z.sub.toUpperCase()}</span><h2>${Z.name.toUpperCase()}</h2><p>Open a stage briefing to see the boss’s abilities, how to answer its warnings, and what to bring.</p></div><div class="bstat"><b>${done.length}</b><span>/ ${Z.stages.length} CLEARED</span></div>`))
  const clearReward = X.BYKEY[Z.rewardKey]
  if (clearReward) {
    const name = clearReward.name + ' · ' + clearReward.ver
    const prize = h('button', 'btn gold sm', 'FULL CLEAR REWARD · ' + name)
    prize.onclick = () => X.cardDetail(clearReward.key, { kitOnly: true })
    el.querySelector('.rz-hero > div').append(prize)
  }
  for (const st of Z.stages) {
    const open = st.n === 1 || done.includes(st.n - 1), clr = done.includes(st.n), team = campTeam(st.enemy)
    const boss = X.BYKEY[campTeam([st.boss])[0]]
    const w = st.reward, rw = [w.coins.toLocaleString() + ' coins', w.premium && w.premium + '× Premium', w.shards && '◆' + w.shards.toLocaleString(), w.tickets && w.tickets + ' Tickets'].filter(Boolean).join(' · ')
    const box = h('section', 'rz-st' + (open ? '' : ' locked') + (clr ? ' done' : '') + (st.final ? ' final' : ''), `<div class="rz-art" style="background-image:url('${boss ? boss.url : ''}')"><span>DZ-${st.n}${st.final ? ' · FINAL' : ''}</span></div>
      <div class="rz-body"><h3>${st.name.toUpperCase()} ${clr ? '<em>✓ CLEARED</em>' : ''}</h3><p class="rz-vs">vs ${st.enemy.map(name => cardById(name)?.name || name).join(', ')}</p><p class="rz-rw">${open ? (clr ? 'Ready to replay' : 'First clear · ' + rw) : 'Clear DZ-' + (st.n - 1) + ' to unlock'}</p></div>`)
    const acts = h('div', 'rz-acts'), brief = h('button', 'btn gold', 'VIEW BRIEFING')
    brief.onclick = () => deadZoneBriefing({
      zone: Z, stage: st, boss, enemies: team.map(key => X.BYKEY[key]).filter(Boolean),
      reward: rw, locked: !open, teamReady: ok, cleared: clr,
      fight: () => go2({ mode: 'redzone', id: Z.id + ':' + st.n, label: 'Dead Zone · ' + st.name, name: st.name, level: 5, boost: st.boost, team, pveFloor: st.n, pveFinal: st.final, newGen: st.newGen, ngAdj: st.ngAdj, mechanic: st.mechanic, encounter: st.encounter, chapterRule: st.rule, rules: Object.assign({ weakTo: st.weak, weakB: st.weakB, resist: st.resist }, ...st.rules.map(r => r[2])) }),
    })
    acts.append(brief, cxBtn(() => team.map(k => X.BYKEY[k]), 'DZ-' + st.n + ' · ' + st.name)); box.querySelector('.rz-body').append(acts); el.append(box)
  }
}
function villainPage(el, ok) {
  { let pend = null; try { pend = JSON.parse(sessionStorage.getItem('vOutro') || 'null') } catch { }
    if (pend) { sessionStorage.removeItem('vOutro'); const C0 = X.ST().vcampP || { stars: {} }, st0 = X.ST().vcamp.stages.find(s => s.n === pend.s); if (st0 && st0.outro && (C0.stars[pend.s] || 0) > 0 && !pend.had) setTimeout(() => scene(st0.outro, 'AFTER · ' + st0.name, null, () => X.go('battle')), 300) } }
  const { h } = X, ST = X.ST(), V = ST.vcamp, C = ST.vcampP || { stars: {} }, boss = X.POOL.filter(c => c.name === V.boss).sort((a, b) => b.ovr - a.ovr)[0]
  el.append(h('section', 'bhero camp-hero villain-hero', `<div><span class="sh-tag">${V.sub.toUpperCase()}</span><h2>😈 ${V.name.toUpperCase()}</h2><p>Play the story from the villains' side. <b>Villain cards on your team get +15% stats</b> in this campaign. Beat the final stage for 2 Premium Drops, ◆3,000 shards and 5 Training Tickets.</p></div><div class="bstat"><b>${Object.values(C.stars).reduce((n, v) => n + v, 0)}</b><span>/ 18 STARS</span></div>`))
  const list = h('div', 'camp-list')
  for (const st of V.stages) {
    const s = C.stars[st.n] || 0, open = st.n === 1 || (C.stars[st.n - 1] || 0) > 0, foe = X.POOL.find(c => c.key === campTeam([st.enemy[0]])[0])
    const row = h('button', 'camp-st' + (s ? ' done' : '') + (open ? '' : ' locked') + (st.boss ? ' boss' : ''), `<span class="cs-art" style="background-image:url('${foe ? foe.url : ''}')"></span><span class="cs-tx"><small>V-${st.n}${st.boss ? ' · BOSS' : ''}</small><b>${st.name}</b><em>vs ${st.enemy.map(name => cardById(name)?.name || name).join(', ')}</em>${(st.hint || ENCOUNTER_HINTS[st.encounter]) ? '<small>' + (st.hint || ENCOUNTER_HINTS[st.encounter]) + '</small>' : ''}</span><span class="cs-stars">${open ? '★'.repeat(s) + '<i>' + '★'.repeat(3 - s) + '</i>' : '🔒'}</span>`)
    row.disabled = !ok || !open
    row.onclick = () => scene(st.scene, 'V-' + st.n + ' · ' + st.name, foe && foe.url, () => {
      try { sessionStorage.setItem('vOutro', JSON.stringify({ s: st.n, had: s > 0 })) } catch { }
      go2({ mode: 'villain', pveProgress: (st.n - 1) / 8, id: st.n, label: 'Villains · ' + st.name, name: st.name, level: st.boss ? 5 : Math.min(5, 2 + Math.floor(st.n / 2)), boost: (st.boss ? 1.45 : 1.15 + st.n * .05), youCat: 'Villains', team: campTeam(st.enemy) })
    })
    list.append(row)
  }
  el.append(list)
}
const fmtT = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + 'h ' + m + 'm' : m + 'm ' + (s % 60) + 's' }
function riftTeam(R) {
  const inv = campTeam([R.invader]), used = new Set(inv)
  const locals = X.POOL.filter(c => c.anime === R.world && c.cat?.includes('Villains') && !used.has(c.key)).sort((a, b) => ((b.cat || []).includes('Villains') - (a.cat || []).includes('Villains')) || b.ovr - a.ovr)
  const out = inv.slice(); for (const c of locals) { if (out.length >= 6) break; if (!out.some(k => X.BYKEY[k].name === c.name)) out.push(c.key) }
  return out
}
function riftPage(el, ok) {
  const { h } = X, R = X.ST().rift; if (!R) return
  const inv = X.POOL.filter(c => c.name === R.invader).sort((a, b) => b.ovr - a.ovr)[0], now = Date.now()
  const box = h('section', 'bhero rift-hero' + (R.open ? ' open' : ''), `<div><span class="sh-tag">🌀 DIMENSIONAL RIFT</span><h2>${R.open ? R.title.toUpperCase() : 'NO RIFT OPEN'}</h2><p>${R.open ? `A villain has broken through into ${R.place}. Seal the rift before it closes: <b>8,000 coins, ◆1,500 shards and a Premium Drop</b> (25% chance of a second one). One clear per rift.` : 'Rifts tear open every 3 hours and stay open for 90 minutes. Check back soon.'}</p><p class="rift-t">${R.open ? (R.done ? '✓ SEALED · closes in ' : '⏳ CLOSES IN ') + '<b>' + fmtT(R.closes - now) + '</b>' : 'NEXT RIFT IN <b>' + fmtT(R.next - now) + '</b>'}</p></div><div class="rift-ic" style="background-image:url('${inv ? inv.url : ''}')"></div>`)
  el.append(box)
  if (R.open && !R.done) {
    const team = riftTeam(R), b = h('button', 'btn gold big', '⚔️ SEAL THE RIFT'); b.disabled = !ok
    b.onclick = () => go2({ mode: 'rift', id: R.id, label: 'Rift · ' + R.place, name: R.title, level: 5, boost: 1.4, team })
    el.append(b)
    { const cb = cxBtn(() => team.map(k => X.BYKEY[k]), 'Rift · ' + R.title); el.append(cb) }
  }
}
function campPage(el, ok) {
  { let pend = null; try { pend = JSON.parse(sessionStorage.getItem('campOutro') || 'null') } catch { }
    if (pend) { sessionStorage.removeItem('campOutro'); const C0 = X.ST().campP || { stars: {} }; const ch0 = X.ST().camp.find(c => c.id === pend.c), st0 = ch0 && ch0.stages.find(s => s.n === pend.s)
      if (st0 && st0.outro && (C0.stars[pend.c + ':' + pend.s] || 0) > 0 && !pend.had) setTimeout(() => scene(st0.outro, 'AFTER · ' + st0.name, null, () => X.go('battle')), 300) } }
  const { h } = X, ST = X.ST(), C = ST.campP || { stars: {}, chests: [] }
  for (const ch of ST.camp) {
    const tot = Object.entries(C.stars).filter(([k]) => k.startsWith(ch.id + ':')).reduce((n, [, v]) => n + v, 0), prevCh = ST.camp[ST.camp.indexOf(ch) - 1], unlocked = !prevCh || (C.stars[prevCh.id + ':' + (prevCh.stages.at(-1)?.n || 6)] || 0) > 0 || (C.stars[prevCh.id + ':6'] || 0) > 0
    if (!unlocked) { el.append(h('section', 'bhero camp-hero camp-locked', `<div><span class="sh-tag">${ch.sub.toUpperCase()}</span><h2>🔒 ${ch.name.toUpperCase()}</h2><p>Beat the ${prevCh ? prevCh.name : 'previous chapter'} boss to unlock.</p></div>`)); continue }
    const boss = X.POOL.find(c => c.key === ch.boss)
    el.append(h('section', 'bhero camp-hero', `<div><span class="sh-tag">${ch.sub.toUpperCase()}</span><h2>${ch.name.toUpperCase()}</h2><p>Clear each stage to unlock the next. Win with at most 1 fighter KO'd and within 12 turns for 3 stars. The boss drops <b>${boss ? boss.name + ' · ' + boss.ver : 'a Mythic'}</b>.</p></div><div class="bstat"><b>${tot}</b><span>/ ${ch.stages.length * 3} STARS</span></div>`))
    const bossDone = (C.stars[ch.id + ':6'] || 0) > 0, hard = bossDone && CHARD[ch.id]
    { const tg = h('div', 'camp-diff'); for (const [v, l] of [[0, 'NORMAL'], [1, bossDone ? 'HARD' : '🔒 HARD']]) { const b = h('button', 'mtab' + ((!!hard) === !!v ? ' on' : '') + (v ? ' hard' : ''), l); b.disabled = v && !bossDone; b.onclick = () => { CHARD[ch.id] = v; X.go('battle') }; tg.append(b) } if (!bossDone) tg.append(h('small', '', 'Beat the boss to unlock Hard mode')); else if (hard) tg.append(h('small', '', 'Enemies much stronger · double coins · boss gives 2 Premium Drops')); el.append(tg) }
    const chests = h('div', 'camp-chests')
    ST.campChest.forEach((R, i) => { const cid = ch.id === 1 ? i : ch.id * 10 + i, open = C.chests.includes(cid), b = h('button', 'btn ' + (open ? 'dark' : tot >= R.at ? 'gold' : 'dark') + ' sm', open ? '✓ CHEST ' + R.at + '★' : '🎁 ' + R.at + '★ CHEST' + (ch.id === 3 && i === 1 ? ' + WHIS' : '')); b.disabled = open || tot < R.at; b.onclick = async () => { const r = await X.act('campChest', { c: ch.id, i }); if (!r.error) X.go('battle') }; chests.append(b) })
    el.append(chests)
    const list = h('div', 'camp-list')
    ch.stages.forEach(st => {
      const key = (hard ? 'H' : '') + ch.id + ':' + st.n, s = C.stars[key] || 0, open = hard ? (st.n === 1 || (C.stars['H' + ch.id + ':' + (st.n - 1)] || 0) > 0) : st.n === 1 ? unlocked : (C.stars[ch.id + ':' + (st.n - 1)] || 0) > 0, foe = X.POOL.find(c => c.key === campTeam([st.enemy[0]])[0])
      const row = h('button', 'camp-st' + (s ? ' done' : '') + (open ? '' : ' locked') + (st.boss ? ' boss' : ''), `<span class="cs-art" style="background-image:url('${foe ? foe.url : ''}')"></span><span class="cs-tx"><small>${ch.id}-${st.n}${st.boss ? ' · BOSS' : ''}</small><b>${st.name}</b><em>vs ${[...new Set(st.enemy.map(x => cardById(x)?.name || x.split('#')[0]))].join(', ')}</em>${(st.hint || ENCOUNTER_HINTS[st.encounter]) ? '<small>' + (st.hint || ENCOUNTER_HINTS[st.encounter]) + '</small>' : ''}</span><span class="cs-stars">${open ? '★'.repeat(s) + '<i>' + '★'.repeat(3 - s) + '</i>' : '🔒'}</span>`)
      row.disabled = !ok || !open
      row.dataset.campStage = key
      { const cb = cxBtn(() => campTeam(st.enemy).map(k => X.BYKEY[k]), ch.id + '-' + st.n + ' · ' + st.name); cb.classList.add('cx-on-row'); const wrap = h('div', 'cx-wrap'); wrap.append(row, cb); list.append(wrap) }
      const following = ch.stages[ch.stages.indexOf(st) + 1]
      const nextKey = following ? (hard ? 'H' : '') + ch.id + ':' + following.n :
        !hard && ST.camp.some(c => c.id === ch.id + 1) ? (ch.id + 1) + ':1' : null
      const nextFight = nextKey && (() => {
        const advance = () => {
          const next = document.querySelector('.page:last-child [data-camp-stage="' + nextKey + '"]')
          if (next && !next.disabled) next.click()
        }
        if (!s && st.outro?.length) scene(st.outro, 'AFTER · ' + st.name, foe?.url, advance)
        else advance()
      })
      row.onclick = () => scene(st.scene, ch.id + '-' + st.n + ' · ' + st.name, foe && foe.url, () => {
        try { sessionStorage.setItem('campOutro', JSON.stringify({ c: ch.id, s: st.n, had: s > 0 })) } catch { }
        go2({ mode: 'camp', pveProgress: (st.n - 1) / Math.max(1, ch.stages.length - 1), id: key, label: 'Chapter ' + ch.id + ' · ' + st.name, name: st.name, level: hard || st.boss ? 5 : Math.min(4, 1 + Math.floor(st.n / 2)), boost: (st.boss ? 1.25 : 1 + st.n * .03) + (ch.id - 1) * .06 + (hard ? .35 : 0), team: campTeam(st.enemy), encounter: st.encounter, chapterRule: st.rule, playerTeam: (st.rule || st.guest) ? campaignLineup(st) : undefined, nextFight })
      })
    })
    el.append(list)
  }
}
let selectedStoryArc = null
function storyArcCast(arc) {
  const cast = new Map()
  for (const chapter of arc.chapters) {
    for (const id of [...[chapter.player].flat(), chapter.enemy, ...chapter.scene.map(([id]) => id), ...chapter.outro.map(([id]) => id)]) {
      if (id === 'Narrator' || cast.has(id)) continue
      const card = X.POOL.find(c => c.id === id && c.anime === arc.anime)
      if (!card) return null
      cast.set(id, card)
    }
  }
  return cast
}
function storyArcPage(el, arc, cast, done) {
  const { h } = X
  const back = h('button', 'btn dark sm', '‹ ALL STORY ARCS')
  back.onclick = () => { selectedStoryArc = null; X.go('battle') }
  el.append(back, h('section', 'bhero camp-hero', `<div><span class="sh-tag">${X.ANAME(arc.anime)}</span><h2>${arc.name.toUpperCase()}</h2><p>${arc.synopsis}</p></div><div class="bstat"><b>${done}/${arc.chapters.length}</b><span>CHAPTERS CLEARED</span></div>`))
  const reward = X.POOL.find(c => c.id === arc.rewardCard && (arc.existingReward || c.arcReward === arc.id))
  if (reward) {
    const panel = h('div', 'panel pad')
    const unlocked = X.P.arcRewards?.[arc.id]
    panel.append(h('b', '', (unlocked ? '✓ ARC REWARD EARNED · ' : 'CLEAR EVERY CHAPTER · ') + reward.name + ' · ' + reward.ver))
    panel.append(h('p', 'muted', unlocked ? 'Extra copies are available in the Pack Point Exchange.' : 'Clearing this arc also unlocks extra copies in the Pack Point Exchange.'))
    el.append(panel)
  }
  const list = h('div', 'camp-list')
  arc.chapters.forEach((chapter, i) => {
    const players = [chapter.player].flat().map(id => cast.get(id)), enemy = cast.get(chapter.enemy)
    if (chapter.lockedKit) players[0] = rivalryLead(players[0], { kit: chapter.lockedKit, form: chapter.lockedForm }, X.POOL)
    const label = `Chapter ${i + 1} · ${chapter.name}`
    const start = withStory => {
      const nextChapter = () => {
        const next = document.querySelector('.page:last-child [data-arc-chapter="' + (i + 1) + '"]')
        if (next && !next.disabled) next.click()
      }
      const outro = done => scene(chapter.outro, chapter.name, enemy.url, done, cast, players[0])
      const fight = () => go2({ ...chapter, mode: 'arc', id: arc.id + ':' + i, label, pveFloor: i + 1, pveEpisodes: arc.chapters.length, team: [enemy.key], storyTeam: players.map(c => c.key),
        afterWin: withStory ? () => outro(() => {}) : null,
        nextFight: i + 1 < arc.chapters.length ? () => withStory ? outro(nextChapter) : nextChapter() : null })
      if (withStory) scene(chapter.scene, label, enemy.url, fight, cast, players[0])
      else fight()
    }
    const row = h('div', 'camp-st' + (i < done ? ' done' : '') + (i > done ? ' locked' : ''),
      `<span class="cs-art" style="background-image:url('${enemy.url}')"></span><span class="cs-tx"><small>${label}</small><b>${players.map(c => c.name).join(' & ')} vs. ${enemy.name}</b><small>${chapter.matchup} ${ENCOUNTER_HINTS[chapter.encounter] || ''}</small></span>`)
    const play = h('button', 'btn gold sm', i < done ? 'REPLAY STORY' : i === done ? 'CONTINUE STORY' : 'LOCKED')
    play.disabled = i > done
    play.dataset.arcChapter = i
    play.onclick = () => start(true)
    row.append(play)
    if (i < done) {
      const rematch = h('button', 'btn dark sm', 'REMATCH')
      rematch.onclick = () => start(false)
      row.append(rematch)
    }
    const wrap = h('div', 'cx-wrap')
    const counters = cxBtn(() => [enemy], chapter.name)
    wrap.append(row, counters)
    list.append(wrap)
  })
  el.append(list)
}
function arcsPage(el) {
  const { h, P } = X, ST = X.ST(), A = P.arcs || {}
  const available = ST.arcs.map(arc => ({ arc, cast: storyArcCast(arc) })).filter(entry => entry.cast)
  const selected = available.find(({ arc }) => arc.id === selectedStoryArc)
  if (selected) return storyArcPage(el, selected.arc, selected.cast, A[selected.arc.id] || 0)
  const total = available.length, cleared = available.filter(({ arc }) => (A[arc.id] || 0) >= arc.chapters.length).length
  el.append(h('section', 'bhero', `<div><h2>STORY ARCS</h2><p>Fight as the characters from each scene. Clear an arc to earn its card, a Premium Drop and ◆1,000 shards.</p></div><div class="bstat"><b>${cleared}</b><span>/ ${total} ARCS</span></div>`))
  const grid = h('div', 'arcs')
  for (const { arc, cast } of available) {
    const count = arc.chapters.length
    if (!count) { const c0 = h('div', 'arc'); c0.innerHTML = `<div class="arc-art"></div><div class="arc-info"><small>${X.ANAME(arc.anime)}</small><b>${arc.name}</b><span>NEW CHAPTERS COMING</span></div>`; grid.append(c0); continue }
    const done = A[arc.id] || 0, boss = cast.get(arc.chapters[count - 1].enemy) || {}
    const card = h('div', 'arc' + (done >= count ? ' done' : ''))
    card.style.setProperty('--art', `url("${boss.url || ''}")`)
    card.innerHTML = `<div class="arc-art"></div><div class="arc-info"><small>${X.ANAME(arc.anime)}</small><b>${arc.name}</b><span>${done >= count ? 'ARC COMPLETE' : done + ' / ' + count + ' chapters'}</span><div class="arc-ch"></div></div>`
    const open = h('button', 'btn gold sm', 'OPEN STORY')
    open.onclick = () => { selectedStoryArc = arc.id; X.go('battle') }
    card.querySelector('.arc-ch').append(open)
    grid.append(card)
  }
  el.append(grid)
}
function eventPage(el, ok) {
  const { h } = X, E = X.ST().event, pool = X.POOL.filter(c => c.anime === E.anime).sort((a, b) => b.ovr - a.ovr)
  const hero = h('section', 'bhero evhero', `<div><span class="sh-tag">LIMITED EVENT · ENDS IN <b class="timer" data-until="${E.ends}"></b></span><h2>${X.ANAME(E.anime).toUpperCase()} WEEK</h2><p>This week's fights are all ${X.ANAME(E.anime)}. Clear each difficulty once a day for coins; Nightmare also gives a ${X.ST().packs[E.pack].name}. A new anime takes over every Monday.</p></div>`)
  if (pool[0]) hero.style.setProperty('--art', `url("${pool[0].url}")`)
  hero.querySelector('div').append(cxBtn(() => pool.slice(0, 6), X.ANAME(E.anime) + ' Week'))
  el.append(hero)
  const list = h('div', 'stages')
  E.tiers.forEach((T, i) => {
    const done = E.done[i], r = h('button', 'stage' + (done ? ' done' : ''))
    r.innerHTML = `<span class="sn">${['I', 'II', 'III'][i]}</span><div class="si"><b>${T.name}</b><small>${[3, 4, 6][i]}-fighter format · AI level ${T.level}${T.boost > 1 ? ' · +' + Math.round((T.boost - 1) * 100) + '% enemy HP' : ''}</small></div><div class="sr">${done ? '<em>DONE TODAY</em>' : ''}<span><i class="coin-i"></i>${(done ? 200 : T.coins).toLocaleString()}</span>${T.pack && !done ? `<span class="pk">+ ${X.ST().packs[E.pack].name.toUpperCase()}</span>` : ''}</div>`
    r.disabled = !ok; r.onclick = () => go2({ mode: 'event', pveProgress: i / Math.max(1, E.tiers.length - 1), id: i, label: X.ANAME(E.anime) + ' Week · ' + T.name, name: T.name, level: T.level, boost: T.boost, team: eventTeam(pool, i) })
    list.append(r)
  })
  el.append(list)
}
let warDraft = null
function warStage(run, lanes) {
  const round = run.results.length, lane = lanes[round]
  if (!lane || warScore(run.results).done) return null
  const playerTeam = run.squads[round]
  if (playerTeam.some(key => !X.BYKEY[key] || !(X.P.club.cards[key]?.n > 0))) return null
  return { n: round + 1, name: lane.name, label: 'WAR · ' + lane.name, level: lane.level, team: lane.team, playerTeam, war: { id: run.id, round } }
}

function warPage(el) {
  const { h, P, BYKEY, POOL } = X
  const war = P.war, lanes = X.ST().warLanes
  const label = (tag, cls, text) => { const item = h(tag, cls); item.textContent = text; return item }
  const run = war.run, score = warScore(run?.results || [])
  const laneMvps = run ? warRecap(run.id) : []
  const locked = !!run && !score.done
  const applyPreset = () => {
    warDraft = { week: war.week, ...fitWarPreset(P.warPreset || [], lanes, key => BYKEY[key], key => P.club.cards[key]?.n > 0) }
  }
  if (!warDraft || warDraft.week !== war.week) applyPreset()
  const squads = locked ? run.squads : warDraft.squads
  const owned = POOL.filter(c => P.club.cards[c.key]?.n > 0).sort((a, b) => b.ovr - a.ovr)
  const hero = h('section', 'bhero war-hero')
  hero.append(h('h2', '', 'MULTI-TEAM WAR'), h('p', '', 'Build three squads of three. Each card can fight in one lane. Win two lanes to take the war.'))
  const reward = WAR_REWARD.coins.toLocaleString() + ' coins · ' + WAR_REWARD.shards.toLocaleString() + ' shards'
  hero.append(h('p', '', war.paid ? 'Weekly win reward collected' : 'First win this week · ' + reward))
  hero.append(h('p', '', (P.cos || []).includes(WAR_TITLE) ? 'War Sweeper title unlocked' : 'Win 2–0 to unlock the War Sweeper title'))
  if (run) hero.append(h('strong', 'war-score', score.wins + '–' + score.losses + (score.done ? score.wins === 2 ? ' · WAR WON' : ' · WAR LOST' : ' · IN PROGRESS')))
  el.append(hero)

  const grid = h('div', 'war-lanes')
  const footer = h('div', 'war-actions')
  const message = h('p', 'muted')
  const primary = h('button', 'btn gold', locked ? 'FIGHT ' + lanes[run.results.length].name.toUpperCase() : 'LOCK SQUADS')
  const draw = () => {
    grid.replaceChildren()
    const used = new Set(squads.flat().filter(Boolean))
    lanes.forEach((lane, i) => {
      const panel = h('section', 'panel war-lane')
      const outcome = run?.results[i]
      panel.append(h('h3', '', lane.name + (locked && i === run.results.length ? ' · NEXT' : '')), h('p', 'muted', lane.rule))
      const mvp = laneMvps[i]
      if (typeof outcome === 'boolean' && mvp) panel.append(label('p', 'muted', 'MVP · ' + mvp.name + ' · ' + Math.round(mvp.damage).toLocaleString() + ' DMG'))
      if (typeof outcome === 'boolean') panel.append(h('strong', 'war-result', outcome ? 'LANE WON' : 'LANE LOST'))
      const opponents = h('div', 'war-opponents')
      for (const key of lane.team) {
        const c = BYKEY[key]
        if (!c) continue
        const entry = h('button', 'war-enemy war-card-button')
        entry.type = 'button'
        entry.setAttribute('aria-label', 'View kit for ' + c.name + ' · ' + c.ver)
        entry.onclick = () => X.cardDetail(c.key, { kitOnly: true, auraDiamonds: lane.level >= 5 ? 5 : 4 })
        entry.append(X.cardImg(c, 160), label('small', '', c.name))
        opponents.append(entry)
      }
      panel.append(h('small', 'war-label', 'OPPONENTS'), opponents, h('small', 'war-label', 'YOUR SQUAD · FIRST SLOT LEADS'))
      const ownCards = h('div', 'war-squad-cards')
      squads[i].forEach((key, j) => {
        const selected = BYKEY[key]
        const invalid = !locked && warDraft.invalid.some(x => x.lane === i && x.slot === j)
        const slot = h('button', 'war-card-button war-squad-slot' + (invalid ? ' war-invalid' : ''))
        slot.type = 'button'
        slot.dataset.warSlot = i + '-' + j
        const slotName = j === 0 ? 'Leader' : 'Fighter ' + (j + 1)
        slot.setAttribute('aria-label', lane.name + ' ' + slotName + (selected ? ' · ' + selected.name : ''))
        if (selected) slot.append(X.cardImg(X.eff(selected), 200), label('small', '', selected.name))
        else slot.append(label('span', '', locked ? 'Unavailable card' : invalid ? 'Replace' : '+'), label('small', '', slotName))
        if (invalid) slot.setAttribute('aria-invalid', 'true')
        if (locked) {
          slot.disabled = !selected
          slot.onclick = () => X.cardDetail(key)
        } else slot.onclick = () => {
          const teammates = squads[i].filter((_, index) => index !== j).map(k => BYKEY[k]).filter(Boolean)
          const eligible = owned.filter(c => c.key === key || (!used.has(c.key) && warCardAllowed(c, teammates, lane.kind)))
          const choose = cardKey => {
            squads[i][j] = cardKey
            warDraft.invalid = warDraft.invalid.filter(x => x.lane !== i || x.slot !== j)
            X.closeModal()
            draw()
            grid.querySelector('[data-war-slot="' + i + '-' + j + '"]')?.focus({ preventScroll: true })
          }
          X.openModal(sheet => {
            const close = h('button', 'btn dark sm', 'CLOSE PICKER')
            close.onclick = () => { X.closeModal(); slot.focus({ preventScroll: true }) }
            sheet.append(close, label('h2', '', lane.name + ' · ' + slotName), label('p', 'muted', lane.rule))
            const filter = h('input', 'field')
            filter.type = 'search'; filter.placeholder = 'Search eligible cards'; filter.setAttribute('aria-label', 'Search eligible cards')
            const choices = h('div', 'cardgrid war-picker-grid')
            const renderChoices = () => {
              choices.replaceChildren()
              for (const card of eligible.filter(c => X.matchesCard(c, filter.value))) {
                const pick = h('button', 'cg' + (card.key === key ? ' sel' : ''))
                pick.type = 'button'
                pick.setAttribute('aria-label', 'Select ' + card.name + ' · ' + card.ver)
                pick.append(X.cardImg(X.eff(card), 240), label('small', 'war-picker-name', card.name + ' · ' + card.ver))
                pick.onclick = () => choose(card.key)
                choices.append(pick)
              }
              if (!choices.children.length) choices.append(label('p', 'muted', 'No eligible cards match.'))
            }
            filter.oninput = renderChoices
            sheet.append(filter)
            if (selected) { const remove = h('button', 'btn dark sm', 'CLEAR SLOT'); remove.onclick = () => choose(null); sheet.append(remove) }
            sheet.append(choices)
            renderChoices()
          }, true)
        }
        ownCards.append(slot)
      })
      panel.append(ownCards)
      grid.append(panel)
    })
    const missing = locked && squads[run.results.length].some(key => !BYKEY[key] || !(P.club.cards[key]?.n > 0))
    const draftError = !locked && used.size === 9 && warLineupError(squads, lanes, key => BYKEY[key], key => P.club.cards[key]?.n > 0)
    if (savePreset) savePreset.disabled = used.size !== 9 || !!draftError
    primary.disabled = missing || !!draftError || (!locked && (used.size !== 9 || lanes.some(lane => lane.team.length !== 3)))
    message.textContent = missing ? 'A locked fighter is no longer in your club. Abandon this war to choose new squads.' :
      locked ? 'Squads are locked. Each round starts with fresh HP, Energy and Ultimate gauge.' :
      owned.length < 9 ? 'You need at least nine owned cards to enter.' : draftError || used.size + '/9 fighters selected'
  }
  primary.onclick = async () => {
    primary.disabled = true
    if (locked) {
      const next = warStage(run, lanes)
      if (next) startBattle(next)
      else draw()
      return
    }
    const r = await X.act('warStart', { week: war.week, squads })
    if (!r.error || r.state) X.go('battle')
    else draw()
  }
  footer.append(message, primary)
  const savePreset = locked ? null : h('button', 'btn dark', 'SAVE WAR PRESET')
  if (savePreset) {
    savePreset.onclick = async () => {
      savePreset.disabled = true
      const result = await X.act('warPreset', { squads })
      if (!result.error) X.go('battle')
      else draw()
    }
    footer.append(savePreset)
    if (P.warPreset) {
      const load = h('button', 'btn dark', 'LOAD WAR PRESET')
      load.onclick = () => { applyPreset(); X.go('battle') }
      footer.append(load)
    }
  }
  if (locked) {
    const abandon = h('button', 'btn dark', 'ABANDON WAR')
    abandon.onclick = async () => {
      if (!confirm('Abandon this war and discard its results?')) return
      abandon.disabled = primary.disabled = true
      const r = await X.act('warAbandon', { id: run.id })
      if (!r.error || r.state) X.go('battle')
      else { abandon.disabled = false; draw() }
    }
    footer.append(abandon)
  }
  el.append(grid, footer)
  draw()
}

function transferCampaignPage(el) {
  const { h, P } = X
  const progress = P.transferCampaign || {}
  const cast = new Map(Object.values(X.BYKEY).map(card => [card.id, card]))
  const squad = P.team.filter(key => key && P.club.cards?.[key]?.n > 0 && X.BYKEY[key])
  const hero = h('section', 'bhero camp-hero', '<div><span class="sh-tag">CAMPAIGN</span><h2>THE TRANSFER SEAL</h2><p>Bring your squad or borrow the story cast. The opposition scales to your lineup.</p></div>')
  const team = h('button', 'btn dark sm', squad.length ? 'EDIT MY SQUAD' : 'BUILD MY SQUAD')
  team.onclick = () => X.go('team')
  hero.firstElementChild.append(team)
  el.append(hero)

  const launch = (chapter, index, loaners = false) => {
    const id = missionId(chapter, index)
    const entry = campaignMission(id, X.P.transferCampaign)
    if (!entry?.open) return
    const { data } = entry
    const lending = [...new Set([...data.cast, ...(data.secondFront?.cast || [])])]
    const fighters = lending.map(key => cast.get(key)?.key).filter(Boolean)
    const required = data.carrier ? [cast.get(data.carrier)?.key].filter(Boolean) : []
    const buildLineup = lineup => chapter >= 3
      ? [...new Set([...(loaners || !lineup.length ? fighters : required), ...lineup])].slice(0, 6)
      : loaners || !lineup.length ? fighters : lineup
    const playerTeam = buildLineup(squad)
    const enemy = data.enemies.map(id => cast.get(id)?.key).filter(Boolean)
    if (!playerTeam.length || enemy.length !== data.enemies.length) {
      X.toast('A campaign fighter is unavailable.', 'red')
      return
    }
    const title = id + ' · ' + data.name
    const outro = (done = () => {}) => {
      scene(data.outro, title, CAMPAIGN_ART[data.place], () => {
        if (data.reveal) scene([['Narrator', data.revealText]], title, CAMPAIGN_ART[data.reveal], done, cast)
        else done()
      }, cast)
    }
    const stage = { mode: 'transfer-campaign', id, name: data.name, label: title, playerTeam, team: enemy,
      retryLineup: loaners ? null : () => buildLineup(X.P.team.filter(key => key && X.BYKEY[key] && X.P.club.cards[key])),
      transfer: entry, arena: data.place === 'deck' ? 'deck' : data.place === 'city' || data.place === 'corridor' ? 'city' : 'forest',
      afterWin: outro, nextFight: entry.next ? () => outro(() => {
        const next = campaignMission(entry.next, X.P.transferCampaign)
        if (next?.open) launch(next.chapter - 1, next.mission - 1, loaners)
      }) : null }
    scene(data.intro, title, CAMPAIGN_ART[data.place], () => startBattle(stage), cast)
  }
  TRANSFER_CAMPAIGN.forEach((chapter, ci) => {
    const cleared = chapter.missions.filter((_, mi) => progress[missionId(ci, mi)]).length
    const chapterHero = h('section', 'bhero camp-hero')
    const text = h('div')
    text.append(h('span', 'sh-tag', 'CHAPTER ' + (ci + 1) + ' · ' + chapter.sub), h('h2', '', chapter.name), h('p', '', cleared + ' / ' + chapter.missions.length + ' cleared'))
    chapterHero.append(text)
    el.append(chapterHero)
    const list = h('div', 'camp-list')
    chapter.missions.forEach((mission, mi) => {
      const id = missionId(ci, mi), entry = campaignMission(id, progress)
      const done = !!progress[id], reward = cast.get(mission.reward)
      const row = h('div', 'camp-st' + (done ? ' done' : '') + (entry.open ? '' : ' locked'))
      const picture = h('span', 'cs-art')
      picture.style.backgroundImage = 'url("' + CAMPAIGN_ART[mission.place] + '")'
      const detail = h('span', 'cs-tx')
      detail.append(h('small', '', id + (done ? ' · CLEARED' : '')), h('b', '', mission.name),
        h('em', '', (mission.finishAfterWork ? 'Evacuate the last group, then defeat All For One' : mission.goal?.action) || 'Defeat ' + mission.enemies.map(id => cast.get(id)?.name || id).join(', ')))
      if (reward) detail.append(h('small', '', 'FIRST CLEAR · ' + reward.name + ' · ' + reward.ver))
      const buttons = h('div', 'battle-result-actions')
      const play = h('button', 'btn gold sm', !entry.open ? 'LOCKED' : done ? 'REPLAY' : 'PLAY')
      play.disabled = !entry.open
      play.onclick = () => launch(ci, mi)
      buttons.append(play)
      if (entry.open && squad.length) {
        const borrow = h('button', 'btn dark sm', 'BORROW CAST')
        borrow.onclick = () => launch(ci, mi, true)
        buttons.append(borrow)
      }
      row.append(picture, detail, buttons)
      list.append(row)
    })
    el.append(list)
  })
}

function draftStage(run) {
  const team = X.ST().draft.enemies
  if (run?.status !== 'ready' || !team.length || !run.picks.every(key => X.BYKEY[key])) return null
  return { mode: 'draft', id: run.round, name: 'Draft Fight ' + (run.round + 1), level: [3, 4, 5][run.round],
    boost: [1, 1.12, 1.25][run.round], team, draft: run }
}

export function battlePage(el) {
  const { h, P } = X
  try { const m = sessionStorage.getItem('bmode'); if (m) { sessionStorage.removeItem('bmode'); MODE = m === 'rivalry' ? 'draft' : ['camp', 'villain'].includes(m) ? 'redzone' : m } } catch { }
  const prog = (P.battle && P.battle.cleared) || 0
  const team = P.team.filter(Boolean)
  if (modeTabs(el)) return
  // Old-game rework (Mickel): every event stays, but all battles inside them are removed until new ones are made.
  const EV_SHELL = { chronicle: ['⏳ CHRONICLE BREAK', 'Change how history ends.'], 'transfer-campaign': ['CAMPAIGN', 'The story campaign.'], crucible: ['🔥 THE CRUCIBLE', 'One long run where HP carries over.'], redzone: ['💀 DEAD ZONE', 'Brutal boss gauntlets.'], arcs: ['STORY ARCS', 'Fight through iconic arcs as the characters.'], boss: ['DAILY BOSS', 'A new boss every day.'] }
  if (false && !S7 && EV_SHELL[MODE]) { /* event shells off: roster cut reverted */ const [t, d] = EV_SHELL[MODE]; el.append(h('section', 'panel pad ev-shell', `<span class="sh-tag">EVENT</span><h2>${t}</h2><p>${d}</p><p><b>NEW BATTLES COMING SOON</b></p><p class="muted">The cards are being reworked. New battles for this event are on the way.</p>`)); return }
  if (MODE === 'chronicle') return chroniclePage(el, { X, startBattle, campTeam, scene })
  if (MODE === 'transfer-campaign') return transferCampaignPage(el)
  if (MODE === 'war') return warPage(el)
  if (MODE === 'draft') return draftPage(el, X, run => {
    const stage = draftStage(run)
    if (stage) go2(stage)
    else X.toast('This draft fight is unavailable.', 'red')
  })
  if (MODE !== 'story') {
    if (team.length < 6 && MODE !== 'arcs') { const w = h('div', 'panel pad', `<b>Your team needs 6 fighters.</b>`); const b = h('button', 'btn gold', 'GO TO MY TEAM'); b.onclick = () => X.go('team'); w.append(b); el.append(w) }
    return (MODE === 'live' ? livePage : MODE === 'crucible' ? cruciblePage : MODE === 'redzone' ? redzonePage : MODE === 'rift' ? riftPage : MODE === 'raid' ? raidPage : MODE === 'boss' ? bossPage : MODE === 'ranked' ? rankedPage : MODE === 'tower' ? towerPage : MODE === 'arcs' ? arcsPage : eventPage)(el, team.length >= 6)
  }
  const hero = h('section', 'bhero', `<div><span class="sh-tag">STORY MODE</span><h2>BATTLE</h2><p>Choose three fighters from your squad. Take one action each turn, build personal Ultimate gauges and switch for free with a two-turn return cooldown. Gear and current character kits apply.</p></div><div class="bstat"><b>${prog}</b><span>/ ${STAGES.length} CLEARED</span></div>`)
  el.append(hero)
  { const t = h('button', 'btn dark', '📖 HOW TO PLAY'); t.style.marginTop = '12px'; t.onclick = () => tutorial(); el.append(t) }
  if (team.length < 6) {
    const w = h('div', 'panel pad', `<b>Your team needs 6 fighters.</b><p class="muted" style="margin:6px 0 12px">You have ${team.length}/6. Set your team first; Auto Build picks the best cards you own.</p>`)
    const b = h('button', 'btn gold', 'GO TO MY TEAM'); b.onclick = () => X.go('team'); w.append(b); el.append(w)
  }
  el.append(h('div', 'sec', '<h3>STAGES</h3><span class="muted" style="font-weight:800;font-size:12px">first clear gives bonus rewards</span>'))
  const list = h('div', 'stages')
  for (const s of STAGES) {
    const locked = s.n > prog + 1, done = s.n <= prog
    const r = h('button', 'stage' + (locked ? ' locked' : '') + (done ? ' done' : ''))
    r.innerHTML = `<span class="sn">${String(s.n).padStart(2, '0')}</span><div class="si"><b>${s.name}</b><small>${ARENAS[s.arena] ? ARENAS[s.arena].name + ' · ' : ''}Enemy rating ~${s.rating} · AI level ${s.level}</small></div><div class="sr">${done ? '<em>CLEARED</em>' : ''}<span><i class="coin-i"></i>${(done ? Math.round(s.coins / 3) : s.coins).toLocaleString()}</span>${s.pack && !done ? `<span class="pk">+ ${s.pack === 'premium' ? 'PREMIUM' : ''} PACK</span>` : ''}</div>`
    r.disabled = locked || team.length < 6
    r.onclick = () => seenTutorial() ? startBattle(s) : tutorial(() => startBattle(s))
    list.append(r)
  }
  el.append(list)
}

// ---------------- arena UI ----------------
const blocksDeathNote = stage => !stage.live && !stage.pvp && stage.mode !== 'ranked'

function battleDeck(deck, stage, random = Math.random) {
  if (!deck?.deathnote || !blocksDeathNote(stage)) return { deck, replacements: [] }
  const { deathnote, ...copy } = deck
  const items = Object.keys(ARTS).filter(key => ARTS[key].item && key !== 'deathnote')
  const replacements = []
  for (let i = 0; i < deathnote; i++) {
    const unused = items.filter(key => !copy[key])
    const pool = unused.length ? unused : items
    const item = pool[Math.floor(random() * pool.length)]
    copy[item] = (copy[item] || 0) + 1
    replacements.push(item)
  }
  return { deck: copy, replacements }
}

export function startBattle(stage) {
  const backTo = S7 && typeof location !== 'undefined' ? (location.hash || '').replace('#', '').split('?')[0] : '' // Seven Stars: return to the screen the fight was launched from
  const { h, cardImg, eff, BYKEY, P } = X
  const LV = stage.live || null
  let yours = LV ? LV.myTeam : stage.draft ? stage.draft.picks.map(key => BYKEY[key]) : stage.storyTeam ? stage.storyTeam.map(k => BYKEY[k]) : (stage.playerTeam || P.team).filter(Boolean).map((k, i) => (((stage.rivalry || stage.rival) && i === 0) || ((stage.transfer || i === 0) && !P.club.cards[k])) ? BYKEY[k] : eff(BYKEY[k])).filter(Boolean)
  const turnPve = isTurnPve(stage)
  if (turnPve && !stage.pveLineup) {
    if (!yours.length) { X.toast('Choose a team before entering battle.'); return }
    if (yours.length > 3) return choosePveLineup(yours, stage, X, indices => startBattle({ ...stage, pveLineup: indices }))
    stage = { ...stage, pveLineup: yours.map((_, i) => i) }
  }
  if (turnPve) yours = stage.pveLineup.map(i => yours[i]).filter(Boolean)
  const lockedKit = stage.rivalrySetup || (stage.lockedKit && { kit: stage.lockedKit, form: stage.lockedForm })
  if (lockedKit?.kit && yours[0]) yours[0] = rivalryLead(yours[0], lockedKit, X.POOL)
  const B = { you: newSide(yours), ai: newSide(turnPve ? enemyTeam(stage).slice(0, 3) : enemyTeam(stage)), turn: 1, over: false, busy: false, noDeathNote: blocksDeathNote(stage), pvp: !!(stage.live || stage.pvp), deadZone: stage.mode === 'redzone' }
  if (turnPve) { installTurnSide(B.you, true); installTurnSide(B.ai, false, B.pvp ? 1.6 : 0); B.you.team.forEach((f, i) => { f.pveSourceIndex = stage.pveLineup[i] }); B.you.pveTurns = 1 }
  PASLOG = []
  if (S7 && turnPve) { s7entryFoe(B.you, B.ai); s7entryFoe(B.ai, B.you) }
  if (stage.draft) {
    B.you.team.forEach((f, i) => { f.ko = stage.draft.hp[f.pveSourceIndex ?? i] === 0 })
    B.you.active = B.you.team.findIndex(f => !f.ko)
  }
  const mission = stage.transfer
  const operation = mission?.data.goal
  let crossingOpen = false
  const finishAfterWork = mission?.data.finishAfterWork
  const carrierReady = () => !mission?.data.carrier || B.you.team.some(f => BYKEY[f.key]?.id === mission.data.carrier && !f.ko)
  const canWork = () => carrierReady() && (!finishAfterWork || (crossingOpen && steps < operation.count))
  let steps = 0, workedAt = 0, enemyRounds = 0, secondFront = false, objectiveHitAt = 0
  const currentWork = () => secondFront ? mission.data.secondFront.goal : operation
  const workCost = () => currentWork()?.approach === 'break' && objectiveHitAt !== B.turn ? 2 : 1
  const turningPoints = createTurningPoints()
  const highlight = (side, text, priority) => turningPoints.add(B.turn, side, text, priority)
  const selectedDeck = (X.ST().decks || [])[X.ST().deckOn || 0]
  const { deck, replacements } = battleDeck(!stage.storyTeam && !stage.draft ? selectedDeck?.c : null, stage)
  if (deck) { B.you.deck = deck; B.you.hand = []; B.you.pile = null }
  if (LV) { B.you.deck = LV.myDeck || null; B.ai.deck = LV.oppDeck || null; B.you.hand = []; B.ai.hand = []; B.you.pile = B.ai.pile = null; B.you.rngS = (LV.seed + (LV.role === 'h' ? 1 : 2)) | 0; B.ai.rngS = (LV.seed + (LV.role === 'h' ? 2 : 1)) | 0 }
  if (stage.boss) for (const f of B.ai.team) { f.hp = f.max = Math.round(f.max * stage.boss); f.pwr = Math.round(f.pwr * .88); f.ki = Math.round(f.ki * .88); f.def = Math.round(f.def * 1.15) }
  if (stage.youCat) for (const f of B.you.team) if ((f.card.cat || []).includes(stage.youCat)) for (const k of ['pwr', 'ki', 'def']) f[k] = Math.round(f[k] * 1.15)
  const deadZone = stage.mode === 'redzone'
  const arcBalance = stage.mode === 'arc' ? pveBalance('arc', B.you.team, {
    floor: stage.pveFloor, episodes: stage.pveEpisodes, baseBoost: stage.boost,
  }) : null
  const castBoost = arcBalance ? (stage.playerBoost || 1) * arcBalance.storyBoost : stage.playerBoost
  for (const [side, boost] of [[B.ai, arcBalance ? 1 : stage.boost], [B.you, castBoost]]) {
    if (!boost || boost === 1) continue
    for (const f of side.team) {
      f.hp = f.max = Math.round(f.max * boost)
      for (const k of ['pwr', 'ki', 'def']) f[k] = Math.round(f[k] * (1 + (boost - 1) * .6))
    }
  }
  for (const [me, foe] of [[B.you, B.ai], [B.ai, B.you]]) {
    for (const f of me.team) {
      if (f.ko) continue
      const e = PE(f)
      if (e.energy) me.ki = Math.min(KI_MAX, me.ki + e.energy)
      if (e.ultStart) { if (me.turnPve) f.pveGauge = Math.max(f.pveGauge, e.ultStart); else me.gauge = Math.max(me.gauge, e.ultStart) }
      if (e.teamDmg) me.teamDmg = Math.max(me.teamDmg || 0, e.teamDmg)
      if (e.guardianAngel) me.angel = f
      if (e.slow) foe.ki = Math.max(0, foe.ki - e.slow)
      if (e.slowSpd) for (const g of foe.team) g.spd -= e.slowSpd
      if (e.confiscate) foe.confiscated = 1
      if (e.copyStat) { const best = Math.max(...foe.team.map(g => Math.max(g.pwr, g.ki, g.def))); f.pwr = Math.max(f.pwr, best) }
    }
  }
  if (stage.rules) for (const f of B.ai.team) { const r = { ...stage.rules }; f.pe = { ...(f.pe || {}), ...r, dmg: ((f.pe || {}).dmg || 0) + (r.dmg || 0), dodge: Math.min(60, ((f.pe || {}).dodge || 0) + (r.dodge || 0)), regen: ((f.pe || {}).regen || 0) + (r.regen || 0) }; if (r.endure) f.endure = (f.endure || 0) + r.endure }
  if (stage.mode === 'redzone') for (const f of B.ai.team) { f.pe = { ...(f.pe || {}) }; for (const k of ['regen', 'teamHeal', 's7heal', 'koHeal', 'drain', 'bigHitHeal', 'ultHeal']) delete f.pe[k] } // Dead Zones: enemies never heal
  if (stage.hitCap) for (const f of B.ai.team) if (!stage.bossId || f.card.id === stage.bossId) f.s7hitCap = stage.hitCap // Dead Zone bosses: one hit can only take this share of their HP
  if (stage.rules?.ultStart) B.ai.gauge = Math.max(B.ai.gauge, stage.rules.ultStart)
  if (stage.youRules) { const yr = stage.youRules; for (const f of B.you.team) { f.pe = { ...(f.pe || {}) }; for (const [k, v] of Object.entries(yr)) if (k !== 'ultStart' && k !== 'teamDmg') f.pe[k] = typeof v === 'number' && typeof f.pe[k] === 'number' ? f.pe[k] + v : v } if (yr.ultStart) B.you.gauge = Math.max(B.you.gauge, yr.ultStart); if (yr.teamDmg) B.you.teamDmg = (B.you.teamDmg || 0) + yr.teamDmg }
  applyLeader(B.you); applyLeader(B.ai); applyAuras(B.you, 3); applyAuras(B.ai, (stage.level || 1) >= 5 ? 5 : 4); applyLinks(B.you); applyLinks(B.ai)
  // Seven Stars: Leader Skills grant no Energy at all - Energy is too swingy a currency to put
  // on one, and the sim had a +1 leader beating the same three cards 100-0. They give % instead.
  // The side moving second gets +1 Energy to pay for the initiative (mirrors ran 63-70% to the
  // first mover before this).
  if (S7) { B.you.kiBonus = B.ai.kiBonus = 0; B.ai.ki = B.ai.ki + 1 }
  // sandbox: startTurn tops these up from turn 2, but turn 1 opens on 4 Energy and an Ultimate costs 5
  if (stage.sandbox) { B.you.ki = KI_MAX; B.you.gauge = GAUGE_MAX }
  for (const side of [B.you, B.ai]) {
    const add = (f, dmg, dr) => { f.pe = { ...(f.pe || {}), dmg: ((f.pe || {}).dmg || 0) + dmg, dr: Math.min(70, ((f.pe || {}).dr || 0) + dr) } }
    for (const src of side.team) {
      const e = src.pe || {}
      if (e.allyAnime) for (const f of side.team) if (f !== src && f.card.anime === e.allyAnime.anime) add(f, e.allyAnime.dmg || 0, e.allyAnime.dr || 0)
      for (const p of [e.pair].flat().filter(Boolean)) { const has = id => side.team.some(f => f !== src && f.card.id === id); if (p.all ? p.ids.every(has) : p.ids.some(has)) add(src, p.dmg || 0, p.dr || 0) }
    }
  }
  applySquadBond(B.you); if (LV) applySquadBond(B.ai)
  applyMultiverse(B.you); if (LV) applyMultiverse(B.ai)
  if (stage.crucible) {
    B.you.team.forEach((f, i) => { const p = stage.crucible.hp[f.pveSourceIndex ?? i]; f.crucibleHalf = 1; if (p === 0) { f.ko = true; f.hp = 0 } else if (p != null) f.hp = Math.max(1, Math.round(f.max * p)) })
    B.you.active = Math.max(0, B.you.team.findIndex(f => !f.ko)); B.you.gauge = stage.crucible.gauge || 0
    for (const e of B.ai.team) { e.max = e.hp = Math.max(1, Math.round(e.max * .62)); e.pwr = Math.round(e.pwr * 1.08); e.ki = Math.round(e.ki * 1.08) } // Crucible: shorter fights, same threat
    if (stage.crucible.n >= 4) for (const e of B.ai.team) e.ngEnrage = true // past the tutorial stages, enemies enrage when low
  }
  if (mission) {
    const scaling = campaignScale(B.you.team, mission.chapter, mission.mission, B.ai.team.length)
    stage = { ...stage, level: scaling.level }
    B.ai.campaignDamage = scaling.damage
    for (const enemy of B.ai.team) {
      const ratio = scaling.hp
      enemy.max = enemy.hp = Math.max(1, Math.round(enemy.max * ratio))
    }
    if (mission.data.finale) {
      act(B.ai).campaignTell = true
      act(B.ai).encounterPhase = true
    }
  }
  const balanceMode = stage.mode ?? (stage.war ? 'war' : stage.enemy && !stage.pvp && !LV ? 'story' : null)
  const newGen = stage.newGen != null
  const balance = arcBalance || pveBalance(balanceMode, B.you.team, {
    floor: stage.pveFloor, enemies: B.ai.team.length, finale: stage.pveFinal,
    progression: stage.pveProgress ?? (stage.mode === 'rivalry' ? Number(stage.id === 'mastery') : stage.war ? (stage.level - 1) / 4 : ((stage.n || 1) - 1) / 9),
  })
  if (newGen && !turnPve) Object.assign(balance, newGenBalance(stage.newGen, pveSquadPower(B.you.team), stage.ngAdj))
  if (balance) {
    if (deadZone) for (const enemy of B.ai.team) {
      enemy.deadZoneEnemy = true
      enemy.newGenBoss = newGen
      if (newGen && stage.newGen >= 9) enemy.ngEnrage = stage.newGen >= 12 ? 2 : true
      if (newGen) enemy.newGenIncomingHitCap = balance.incomingHitCap
    }
    B.ai.campaignDamage = balance.damage
    for (const enemy of B.ai.team) {
      if (deadZone) enemy.deadZoneRegenBase = enemy.max
      const hp = Math.round(enemy.max * balance.hp)
      enemy.max = enemy.hp = hp
      if (balance.scoreBoss) enemy.scoreBoss = true
    }
    if (balance.phase) act(B.ai).encounterPhase = true
  }
  if (stage.rivalry) {
    const boss = act(B.ai), mastery = stage.id === 'mastery'
    boss.rivalBarrier = 3
    boss.max = boss.hp = Math.round(boss.max * (mastery ? 6.2 : 4.8))
    boss.pwr = Math.round(boss.pwr * (mastery ? 2.15 : 1.8))
    boss.ki = Math.round(boss.ki * (mastery ? 2.15 : 1.8))
    boss.spd = 0
    B.hakaiSurvived = false
    B.finalExplosionKO = false
  }
  if (stage.chapterRule === 'mirror' && !unwritten(act(B.you))) {
    const copy = fighter(act(B.you).card)
    if (turnPve) { const temp = { team: [copy], active: 0 }; installTurnSide(temp); if (B.ai.team.length >= 3) B.ai.team[2] = copy; else B.ai.team.push(copy) }
    else B.ai.team.push(copy)
  }
  if (['returning', 'reversal'].includes(stage.chapterRule)) {
    const saved = X.ST().campP?.rescued || []
    if (saved.includes('Kawaki')) B.you.ki = Math.min(KI_MAX, B.you.ki + 2)
    if (saved.includes('Netero')) B.you.gauge = Math.min(GAUGE_MAX, B.you.gauge + 20)
    if (saved.includes('Jinbe')) {
      const lead = act(B.you)
      lead.shieldHp = Math.max(lead.shieldHp, Math.round(lead.max * .2))
    }
  }
  if (stage.chapterRule === 'restore') {
    const fallen = B.you.team.at(-1)
    if (fallen !== act(B.you)) { fallen.hp = 0; fallen.ko = true; B.you.gauge = GAUGE_MAX }
  }
  if (stage.rival === 'baryon') B.you.gauge = GAUGE_MAX
  if (stage.rival === 'flame') act(B.ai).rivalFlame = true
  if (stage.chapterRule === 'open-guard' || stage.encounter === 'break-guard') act(B.ai).guard = 1
  if (stage.chapterRule === 'king-flame') act(B.ai).rivalFlame = true
  if (stage.encounter === 'second-phase') act(B.ai).encounterPhase = true
  if (stage.encounter === 'guard-school') {
    B.ai.gauge = 35
    B.you.hand = ['guard', 'strike', 'blast', 'special']
  }
  if (stage.chapterRule === 'open-survive') B.ai.gauge = GAUGE_MAX
  if (stage.rival === 'overload') B.you.gauge = 70
  for (const side of [B.you, B.ai]) for (const f of side.team) f.startingMax = f.max
  if (stage.draft) B.you.team.forEach((f, i) => {
    f.hp = f.ko ? 0 : Math.max(1, Math.round(f.max * stage.draft.hp[f.pveSourceIndex ?? i]))
  })
  if (turnPve) { Object.assign(balance || {}, baselineTurnEnemies(B.ai, stage)); s7StageScale(B.ai, stage); if (stage.foeBoost) for (const f of B.ai.team) { const b = stage.foeBoost; f.max = f.hp = Math.round(f.max * b); f.pwr = Math.round(f.pwr * (1 + (b - 1) * .6)); f.ki = Math.round(f.ki * (1 + (b - 1) * .6)); f.def = Math.round(f.def * (1 + (b - 1) * .3)) } for (const side of [B.you, B.ai]) for (const f of side.team) f.startingMax = f.max }
  if (stage.climb) climbApply(B, stage.climb)
  const sealNow = () => { for (const [me, foe] of [[B.you, B.ai], [B.ai, B.you]]) { const a = act(me), o = act(foe); if (a && o && PE(a).nullPassive && !a.ko) o.sealed = 1 } }
  for (const side of [B.you, B.ai]) {
    const active = act(side)
    if (side.team.some(f => !f.ko && PE(f).beastDuo)) {
      active.shieldHp = Math.max(active.shieldHp || 0, Math.round(active.max * .2))
    }
  }
  sealNow()
  syncReworkMatchup(B.you, B.ai)
  refill(B.you); refill(B.ai)
  const fA = PE(act(B.you)).first, fB = PE(act(B.ai)).first
  let youFirst = fA && !fB ? true : fB && !fA ? false : act(B.you).spd >= act(B.ai).spd
  if (LV) { const H = LV.role === 'h' ? B.you : B.ai, G = H === B.you ? B.ai : B.you, fH = PE(act(H)).first, fG = PE(act(G)).first, hostFirst = fH && !fG ? true : fG && !fH ? false : act(H).spd >= act(G).spd; youFirst = LV.role === 'h' ? hostFirst : !hostFirst }
  if (newGen || turnPve) youFirst = true
  if (youFirst && PE(act(B.you)).stopFirst) B.ai.skip = 1
  if (!youFirst && PE(act(B.ai)).stopFirst) B.you.skip = 1

  const AR = stage.arena && ARENAS[stage.arena] ? stage.arena : ARENA_KEYS[stage.live ? stage.live.seed % ARENA_KEYS.length : Math.floor(Math.random() * ARENA_KEYS.length)]
  const ov = h('div', 'bc battle-redesign v3 th-' + AR + (S7 ? ' s7-ar s7-' + (stage.s7arena || 'saiyan') : '')); ov.id = 'arena'
  if (turnPve) ov.classList.add('turn-pve')
  if (S7) ov.classList.add('bx2')
  if (S7) setTimeout(() => { const t = ov.querySelector('.bct-t'); if (!t) return; let last = ''; new MutationObserver(() => { const v = (t.textContent || '').trim().toUpperCase(); if (!/TURN/.test(v)) { last = ''; return } if (v === last) return; last = v; const foe = /ENEMY|FOE|THEIR/.test(v); ov.classList.toggle('foe-turn', foe); const turnN = (ov.querySelector('.bct-vs b')?.textContent || '').trim(); const bn = document.createElement('div'); bn.className = 'bx-ban'; bn.style.setProperty('--k', foe ? '#ff3a4a' : '#3fd7ff'); bn.innerHTML = '<b>' + v + '</b><small>' + (turnN ? 'ROUND ' + turnN.replace(/[^0-9]/g, '') : '') + '</small>'; ov.appendChild(bn); setTimeout(() => bn.remove(), 1700) }).observe(t, { childList: true, characterData: true, subtree: true }) }, 0)
  ov.innerHTML = `${S7 ? `<div class="s7x"><i class="sky"></i><i class="sun"></i><div class="mtn"><svg viewBox="0 0 1000 300" preserveAspectRatio="none"><path d="M0 300 L0 170 L90 120 L170 160 L260 70 L340 140 L430 95 L520 150 L610 60 L700 130 L790 90 L880 150 L1000 110 L1000 300Z" fill="#2a1a2a" opacity=".75"/><path d="M0 300 L0 220 L120 180 L220 230 L330 170 L450 220 L560 185 L680 235 L800 190 L900 225 L1000 200 L1000 300Z" fill="#160d12"/></svg></div><i class="gr"></i><div class="du">${Array.from({length:18},(_,i)=>`<i style="left:${(i*37)%100}%;top:${55+(i*13)%40}%;animation-delay:-${(i*0.53).toFixed(2)}s"></i>`).join("")}</div><i class="hz"></i></div>` : ""}<div class="bcs"><div class="bcs-wall"></div><div class="bcs-rig r1">${'<i></i>'.repeat(14)}</div><div class="bcs-rig r2">${'<i></i>'.repeat(10)}</div><i class="bcs-spot s1"></i><i class="bcs-spot s2"></i><i class="bcs-spot s3"></i><div class="bcs-crowd"></div><div class="bcs-board"><span>ANIME ULTIMATE TEAM · LIVE · ANIME ULTIMATE TEAM · LIVE · ANIME ULTIMATE TEAM · LIVE · ANIME ULTIMATE TEAM · LIVE · </span></div><div class="bcs-floor"><i class="ln"></i><i class="cc"></i><i class="ccd"></i></div><div class="bcs-haze"></div></div><div class="env"><i class="e-sky"></i><i class="e-far"></i><i class="e-near"></i><i class="e-amb"></i><i class="e-vig"></i></div><div class="stage3"><div class="st-sky"></div><div class="st-pillars"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="st-floor"><div class="st-plat"><i class="r1"></i><i class="r2"></i><i class="mid"></i><i class="pad ai"></i><i class="pad you"></i></div></div></div>
    <header class="ar-top"><button class="ar-quit">✕ QUIT</button><button class="ar-mute"></button><button class="ar-speed"></button><button class="ar-auto"${stage.live ? " hidden" : ""}>AUTO</button>${stage.live ? "<span class=\"pvp-clock\">⏳</span>" : ""}<span class="ar-stage">${stage.label ? stage.label.toUpperCase() : stage.pvp ? 'VS ' + stage.name.toUpperCase() : 'STAGE ' + stage.n + ' · ' + stage.name.toUpperCase()}</span><span class="ar-form-timer" hidden></span><span class="ar-turn"></span></header>
    <div class="bct"><div class="bct-s you"></div><div class="bct-vs"><b>VS</b><small class="bct-t" role="status"></small></div><div class="bct-s ai"></div></div><div class="battle-objectives"></div><div class="ar-plate ai"><span class="pe"></span><span class="pp"></span><span class="pn">${stage.pvp ? stage.name.toUpperCase() : 'ENEMY · ' + stage.name.toUpperCase()}</span><span class="pk"></span></div><div class="mat"><div class="mat-in"><i class="mat-surf"></i><i class="mat-emb"></i><div class="mat-line"></div><span class="mat-tag t-ai">ENEMY ACTIVE</span><span class="mat-tag t-you">YOUR ACTIVE</span><div class="ar-side ai"><div class="ar-bench"></div><button type="button" class="ar-active"></button><div class="ar-hud"></div></div>
    
    <div class="ar-side you"><div class="ar-hud"></div><button type="button" class="ar-active"></button><div class="ar-bench"></div></div></div></div><div class="ar-plate you"><span class="pe"></span><span class="pp"></span><span class="pn">YOU</span><span class="pk"></span></div>
    <div class="ar-mid"><div class="ar-log" role="status"></div><div class="battle-info-tools"><button type="button" class="battle-art-preview" aria-pressed="false">ART PREVIEW</button><button type="button" class="battle-history">BATTLE LOG</button></div></div>
    <footer class="ar-ctrl" aria-label="Battle commands"><div class="ar-ki"></div><div class="ar-hand"></div><div class="ar-btns"><button class="ar-trans" hidden><b>TRANSFORM</b><small></small></button><button class="ar-trans ar-fusion-tag" hidden><b>TAG</b><small></small></button><button class="ar-ult"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44"/></svg><b>ULT</b><small></small></button><button class="ar-end"><b>END</b><small>TURN</small></button></div></footer><div class="fxl"></div>`
  if (stage.bg) { ov.classList.add('chr-arena'); ov.style.setProperty('--chr-bg', `url('${stage.bg}')`) }
  { // v3 interactivity: 3D tilt on fighters, ult gauge gradient, hit flash
    if (S7) { const bn = ov.querySelector('.ar-side.you .ar-bench'), ctl = ov.querySelector('.ar-ctrl'); if (bn && ctl) { const w = document.createElement('div'); w.className = 'ar-side you s7tag'; w.append(bn); ctl.append(w) } } // tag stack lives in the command deck; first .ar-side.you is still the field side
    const svgNS = 'http://www.w3.org/2000/svg', s = ov.querySelector('.ar-ult svg'); if (s) { const d = document.createElementNS(svgNS, 'defs'); d.innerHTML = '<linearGradient id="v3ug" x1="0" x2="1"><stop offset="0" stop-color="#b98cff"/><stop offset="1" stop-color="#ffd27a"/></linearGradient>'; s.prepend(d) }
    ov.addEventListener('pointermove', e => { const c = e.target.closest && e.target.closest('.ar-active'); if (!c) return; const r = c.getBoundingClientRect(); c.style.transform = 'perspective(900px) rotateX(' + ((e.clientY - r.top) / r.height - .5) * -10 + 'deg) rotateY(' + ((e.clientX - r.left) / r.width - .5) * 12 + 'deg) scale(1.03)' })
    setTimeout(() => { try { teamBtn() } catch { } }, 400)
    ov.addEventListener('pointerdown', e => { if (!e.target.closest('button')) return; const r = document.createElement('i'); r.className = 'v3-rip'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; ov.append(r); setTimeout(() => r.remove(), 520) })
    ov.addEventListener('pointerout', e => { const c = e.target.closest && e.target.closest('.ar-active'); if (c && !c.contains(e.relatedTarget)) c.style.transform = '' })
  }
  document.body.append(ov); document.body.classList.add('in-battle'); music(['redzone', 'crucible', 'boss', 'raid'].includes(MODE) ? 'boss' : 'battle')
  for (const side of [B.you, B.ai]) for (const f of side.team) for (const form of f.card.transformations || []) {
    const image = new Image()
    image.src = form.url
    image.decode?.().catch(() => {})
  }
  let advanceObjective
  const dzWarning = deadZone ? h('div', 'transfer-ribbon') : null
  if (dzWarning) {
    dzWarning.hidden = true
    dzWarning.setAttribute('role', 'status')
    ov.querySelector('.battle-objectives').append(dzWarning)
  }
  if (mission) {
    const ribbon = h('div', 'transfer-ribbon')
    const counter = h('span', 'transfer-status')
    counter.setAttribute('aria-live', 'polite')
    const route = h('select', 'transfer-route')
    route.setAttribute('aria-label', 'Choose the genuine signal')
    route.hidden = operation?.approach !== 'signal'
    for (const [value, name] of [[0, 'Choose a mark'], [1, 'Steady mark'], [2, 'Flickering mark']]) {
      const option = h('option', '', name)
      option.value = value
      route.append(option)
    }
    const action = h('button', 'btn gold sm transfer-action')
    action.hidden = operation?.kind !== 'work'
    advanceObjective = async (automatic = false) => {
      if (operation?.kind !== 'work' || !canWork() || (B.busy && !automatic) || B.over || workedAt === B.turn || B.you.ki < workCost() || act(B.you).ko) return
      if (currentWork()?.approach === 'signal') {
        if (automatic) route.value = '1'
        if (!Number(route.value)) { log('Choose the mark with a steady signal.'); return }
        if (route.value !== '1') {
          B.you.ki = Math.max(0, B.you.ki - 1)
          workedAt = B.turn
          log('False signal. Try the steady mark next round.')
          draw()
          return
        }
        route.value = '0'
      }
      B.you.ki -= workCost()
      if (currentWork()?.approach === 'cover') {
        const ally = act(B.you)
        ally.shieldHp = Math.max(ally.shieldHp, Math.round(ally.max * .12))
      }
      workedAt = B.turn
      steps++
      if (mission.data.secondFront && !secondFront && steps === operation.count - mission.data.secondFront.goal.count) {
        secondFront = true
        ov.style.setProperty('--bgimg', 'url("' + CAMPAIGN_ART[mission.data.secondFront.place] + '")')
        log('First front secure. Clear the other end of the crossing.')
        turnBanner('SECOND FRONT', true)
      }
      log((secondFront ? mission.data.secondFront.goal.action : operation.action) + ' · ' + steps + '/' + operation.count)
      if (mission.data.midpoint && steps === 1) {
        B.busy = true
        draw()
        await new Promise(resolve => scene(mission.data.midpoint, 'BANKAI', CAMPAIGN_ART[mission.data.place], resolve,
          new Map(Object.values(BYKEY).map(card => [card.id, card]))))
        B.busy = automatic
        if (!B.closed) draw()
        return
      }
      draw()
      if (steps >= operation.count) {
        if (!finishAfterWork) await end(true)
        else {
          const boss = act(B.ai)
          boss.campaignTell = false
          boss.guard = 1
          B.ai.gauge = GAUGE_MAX
          log('EVACUATION COMPLETE · Defeat All For One to seal the crossing.')
          draw()
        }
      }
    }
    action.onclick = () => advanceObjective()
    ribbon.append(counter, route, action)
    ov.querySelector('.battle-objectives').append(ribbon)
  }
  const $a = s => ov.querySelector(s)
  let ST3 = null
  const FXC = createFX(ov)
  // 3D engine removed for performance; the stage is a static CSS scene
  const history = []
  let previewMode = false
  const previewToggle = $a('.battle-art-preview')
  previewToggle.onclick = () => {
    previewMode = !previewMode
    previewToggle.setAttribute('aria-pressed', String(previewMode))
    previewToggle.textContent = previewMode ? 'PICK AN ART' : 'ART PREVIEW'
    controls()
  }
  $a('.battle-history').onclick = () => battleInfo(ov, 'Battle log', history.length ? history.map(event => 'Turn ' + event.turn + ' · ' + event.text) : ['No events yet.'])
  const remember = t => {
    if (history.at(-1)?.text !== t || history.at(-1)?.turn !== B.turn) {
      history.push({ turn: B.turn, text: t })
      if (history.length > 48) history.shift()
    }
  }
  const log = (t, record = true) => {
    if (record) remember(t)
    const l = $a('.ar-log'); l.textContent = t; l.classList.remove('pop'); void l.offsetWidth; l.classList.add('pop') }
  if (replacements.length) log('Death Note replaced for this battle by ' + replacements.map(item => ARTS[item].name).join(', ') + '.')
  let SPEED = 1; try { SPEED = +localStorage.getItem('aut-bspeed') || 1 } catch { }
  let AUTO = false
  const PACE = S7 ? 1.3 : 1 // Seven Stars breathes: every beat a bit longer so steps read one at a time
  const wait = ms => new Promise(r => setTimeout(r, ms * PACE / SPEED))
  const IMG = new Map()
  const img = (f, w) => { const im = new Image(); im.alt = f.card.name; im.draggable = false; const k = f.card.id + ':' + f.key + ':' + w; if (!IMG.has(k)) IMG.set(k, thumbURL(window.AUT_NEXT ? { ...f.card, noGrade: true } : f.card, w, w === 360)); IMG.get(k).then(u => im.src = u, () => {}); return im }

  const markupCache = new WeakMap()
  function updateMarkup(element, markup) {
    if (markupCache.get(element) === markup) return
    element.innerHTML = markup
    markupCache.set(element, markup)
  }

  const battleName = f => stage.chapterRule === 'unrecorded' && unwritten(f) ? 'UNRECORDED' : f.card.name
  function bcHud(side, s) {
    const f = act(s), el = $a('.bct-s.' + side), pct = f.hp / f.max * 100
    const tg = S7 && f.pe.tagFx, tgi = Number(!!f.partnerSide), hk = f.card.id + (tg ? ':' + tgi : '')
    if (el.dataset.k !== hk) {
      el.dataset.k = hk
      el.classList.toggle('tagged', !!tg); el.style.setProperty('--tagc', tg ? (tgi ? '#3a8cff' : '#ffb21a') : '')
      el.innerHTML = `<div class="bp" style="background-image:url('${f.card.url}');background-position:${Math.round((tg ? f.pe.tagFx[tgi] : f.card.fx ?? .5) * 100)}% ${Math.round((f.card.fy ?? .22) * 100)}%${tg ? ';background-size:260%' : ''}"></div><div class="bi"><div class="bn"><b>${tg ? partnerNames(f)[tgi] : battleName(f)}</b>${side === 'you' && mastL(f.key) > 0 ? `<em class="ml">M${mastL(f.key)}</em>` : ''}<small>${tg ? f.card.ver + ' · ' + partnerNames(f)[1 - tgi] + ' ON STANDBY' : f.card.ver}</small></div><div class="bh"><i class="gh"></i><i class="fg"></i><span class="bnum"></span><span class="bpct"></span></div><div class="bm"><span class="be"></span><span class="battle-ult-readout"></span><span class="bk"></span></div></div>`
      if (tg) { const bp = el.querySelector('.bp'); bp.style.setProperty('background-size', '260% auto', 'important'); bp.style.setProperty('background-position', Math.round(f.pe.tagFx[tgi] * 100) + '% 22%', 'important') }
      el.classList.remove('in'); void el.offsetWidth; el.classList.add('in')
      el.querySelector('.gh').style.width = el.querySelector('.fg').style.width = pct + '%'
    }
    { const g = PE(f).s7k?.gauge; let ug = el.querySelector('.ugauge')
      if (g && !ug) { ug = h('div', 'ugauge'); ug.innerHTML = `<i class="ug-aura"></i><i class="ug-sp"></i><i class="ug-track"></i><i class="ug-ring"></i><i class="ug-core"></i><svg class="ug-ic" viewBox="0 0 24 24"><path d="M12 1.5l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7L12 15.8l-5.9 3.7 1.7-6.7-5.3-4.4 6.9-.5z"/></svg><span class="ug-plate"><small>${g.name || 'GAUGE'}</small><em>0</em></span>`; ug.title = (g.name || 'GAUGE') + ': fills when he uses a card, +' + Math.round(100 * (g.per || .5)) + '% damage at max'; el.append(ug) }
      if (!g && ug) ug.remove()
      if (g && ug) { const v = Math.min(100, Math.round(f.s7g ?? g.start ?? 0)); ug.style.setProperty('--v', v); ug.classList.toggle('full', v >= 100); ug.classList.toggle('hi', v >= 60 && v < 100); ug.querySelector('em').textContent = v } }
    let status = el.querySelector('.battle-status')
    if (!status) { status = h('div', 'battle-status'); el.querySelector('.bi').append(status) }
    const statuses = fighterStatuses(f, PE(f), !stage.storyTeam && nextTransformation(f, s, B.turn), s, B.turn, (side === "you" ? B.ai : B.you).waveBasic)
    const statusKey = JSON.stringify(statuses)
    if (status.dataset.key !== statusKey) {
      status.dataset.key = statusKey
      status.replaceChildren(...statuses.map(entry => {
        const chip = h('button', 'battle-status-chip ' + (/Gear/.test(entry.label) ? 'k-gear' : /burn|poison|bleed|seal|stun|frozen|curse|mark|reversal|order|damp|hakai|weak|-\d+% dmg/i.test(entry.label + ' ' + entry.detail) && !/takes|reduc/i.test(entry.label) ? 'k-bad' : /shield|⬡|barrier|guard|resolve|regen|\+\d/i.test(entry.label) ? 'k-good' : 'k-info'))
        chip.type = 'button'; chip.textContent = entry.label; chip.title = entry.detail
        chip.onclick = () => battleInfo(ov, f.card.name, [entry.detail])
        return chip
      }))
    }
    const fg = el.querySelector('.fg'), gh = el.querySelector('.gh'), was = parseFloat(fg.style.width)
    if (S7) { el.dataset.hp = pct > 50 ? 'hi' : pct > 25 ? 'mid' : 'lo'; el.style.setProperty('--hpp', pct / 100); const bp = el.querySelector('.bpct'); if (bp) bp.textContent = (pct > 0 && pct < 1 ? '<1' : Math.round(pct)) + '%'; if (!isNaN(was) && Math.abs(pct - was) > .1) { const bh = fg.parentElement, c = pct > was ? 'healed' : 'hit'; bh.classList.remove('healed', 'hit'); void bh.offsetWidth; bh.classList.add(c) } }
    if (fg.style.width !== pct + '%') {
      // DBL-style: the bar drops instantly, a red damage chunk holds while the combo continues, then drains after a short pause
      const drop = !(pct > was)
      fg.style.width = pct + '%'; clearTimeout(gh._t)
      if (drop) gh._t = setTimeout(() => { gh.style.transition = ''; gh.style.width = pct + '%' }, 750)
      else { gh.style.transition = 'none'; gh.style.width = pct + '%' }
    }
    { const bh = fg.parentElement; bh.classList.toggle('hp-mid', pct <= 50 && pct > 20); bh.classList.toggle('hp-crit', pct <= 20) }
    if (pct < was - .1) { el.classList.remove('dmgd'); void el.offsetWidth; el.classList.add('dmgd') }
    el.classList.toggle('low', pct < 30)
    { const bn = el.querySelector('.bnum'), from = bn._hp ?? f.hp, to = f.hp; bn._hp = to; cancelAnimationFrame(bn._raf); if (from === to) bn.textContent = to.toLocaleString() + ' / ' + f.max.toLocaleString(); else { const t0 = performance.now(), D = 520; const step = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); bn.textContent = Math.round(from + (to - from) * e).toLocaleString() + ' / ' + f.max.toLocaleString(); if (k < 1) bn._raf = requestAnimationFrame(step) }; bn._raf = requestAnimationFrame(step) } }
    el.querySelector('.battle-ult-readout').textContent = 'ULT ' + Math.floor(s.gauge) + '%'; el.style.setProperty('--g', Math.floor(s.gauge) + '%'); if (S7) { el.style.setProperty('--gn', Math.min(1, s.gauge / GAUGE_MAX)); el.classList.toggle('ult', s.gauge >= GAUGE_MAX) } el.style.setProperty('--cc', tcol(f.card))
    el.querySelector('.be').innerHTML = `⚡ <b>${s.ki}</b>/${s.turnPve ? (S7 ? 10 : 6) : KI_MAX}`
    el.querySelector('.bk').innerHTML = s.team.map(g => `<i class="${g.ko ? 'ko' : ''}"></i>`).join('')
    
    $a('.bct-t').textContent = B.over ? 'FINISHED' : B.busy ? 'RESOLVING' : 'YOUR TURN'; { const vs = $a('.bct-vs b'); if (vs) vs.textContent = 'T' + B.turn }
  }
  function hud(side, s) {
    const f = act(s), el = $a(`.ar-side.${side} .ar-hud`)
    updateMarkup(el, `<div class="hn"><b>${battleName(f)}</b><small>${f.card.ver}</small></div>
      <div class="hp"><i style="width:${f.hp / f.max * 100}%"></i><span>${f.hp.toLocaleString()} / ${f.max.toLocaleString()}</span></div>
      <div class="gg ${s.gauge >= GAUGE_MAX ? 'full' : ''}"><i style="width:${s.gauge}%"></i></div>`)
  }
  function field(side, s) {
    const a = $a(`.ar-side.${side} .ar-active`), f = act(s)
    if (a.dataset.k !== f.card.id && S7) quoteBubble(a, f.card, side)
    if (a.dataset.k !== f.card.id) { a.innerHTML = ''; const im = S7 ? Object.assign(new Image(), { alt: f.card.name, draggable: false }) : img(f, 360); if (S7) { im.className = 's7-face'; thumbURL(s7Face(f.card), 420).then(u => { im.src = u }, () => { im.src = f.card.url }) } const cw = S7 ? document.createElement('div') : a; if (S7) { cw.className = 's7-cw'; a.append(cw) } cw.append(im); a.dataset.k = f.card.id; a.classList.toggle('myth', S7 && f.card.r === 'M'); if (S7 && f.card.r === 'M') cw.insertAdjacentHTML('beforeend', '<i class="myth-aura"></i>'); a.classList.remove('enter'); void a.offsetWidth; a.classList.add('enter') }
    a.style.setProperty('--rc', X.tierCol(f.card.r)); a.classList.toggle('aura', !!f.aura); a.classList.toggle('formed', !!f.transformed && !f.aura)
    let hb = a.querySelector('.hpb'); if (!hb) { hb = document.createElement('div'); hb.className = 'hpb'; a.append(hb) }
    updateMarkup(hb, `<b>${f.hp.toLocaleString()}</b><i><s style="width:${f.hp / f.max * 100}%"></s></i>`)
    if (S7) { // Part 2 tags: who is fighting right now
      const tg = f.pe.tagFx, tgi = Number(!!f.partnerSide); let tc = a.querySelector('.tagwho')
      if (tg && !tc) { tc = document.createElement('div'); tc.className = 'tagwho'; a.append(tc) }
      if (tc) { tc.hidden = !tg; if (tg) { tc.style.setProperty('--tagc', tgi ? '#3a8cff' : '#ffb21a'); tc.innerHTML = `<i style="background-image:url('${f.card.url}');background-position:${tg[tgi] * 100}% 18%"></i><b>${partnerNames(f)[tgi]}</b><small>⇄ ${partnerNames(f)[1 - tgi]}</small>` } }
      a.classList.toggle('tag-on', !!tg); if (tg) a.style.setProperty('--tagc', tgi ? '#3a8cff' : '#ffb21a')
      const sd = a.parentElement, ms = s7MainState(s); let mb = sd.querySelector(':scope > .s7main')
      if (ms && !mb) { mb = document.createElement('button'); mb.type = 'button'; mb.className = 's7main ' + side; mb.innerHTML = '<canvas width="150" height="150"></canvas><svg viewBox="0 0 100 100" aria-hidden="true"><path class="m1" d="M50 3 L60 36 L97 50 L60 64 L50 97 L40 64 L3 50 L40 36Z"/><path class="m2" d="M50 22 L55 45 L78 50 L55 55 L50 78 L45 55 L22 50 L45 45Z"/></svg><span><b></b><small></small></span>'; sd.append(mb); if (side === 'you') mb.onclick = () => playerMain(); s7MainFx(mb) }
      if (mb) { mb.hidden = !ms; if (ms) { mb.classList.toggle('ready', ms.ready); mb.querySelector('b').textContent = ms.k.name; mb.querySelector('small').textContent = ms.ready ? (side === 'you' ? 'MAIN ABILITY · TAP' : 'MAIN ABILITY · READY') : 'MAIN ABILITY · ' + ms.left + (ms.left > 1 ? ' TURNS' : ' TURN'); mb.setAttribute('aria-label', 'Main ability ' + ms.k.name + (ms.ready ? ', ready' : ', ready in ' + ms.left + ' turns')) } }
    }
    const foeF = act(side === 'you' ? B.ai : B.you), mu = foeF ? matchup(f, foeF) : 1
    let tg = a.querySelector('.mtag'); if (!tg) { tg = document.createElement('div'); a.append(tg) } tg.className = 'mtag ' + (mu > 1 ? 'adv' : mu < 1 ? 'weak' : 'none'); tg.textContent = mu > 1 ? 'ADVANTAGE' : mu < 1 ? 'WEAKNESS' : ''
    a.setAttribute('aria-label', (side === 'you' ? 'Your fighter: ' : 'Enemy fighter: ') + battleName(f))
    a.onclick = () => inspect(f, side)
    ov.querySelector('.ar-plate.' + side + ' .pe').innerHTML = `⚡<b>${s.ki}</b><small>/${s.turnPve ? (S7 ? 10 : 6) : KI_MAX}</small>`
    { const bn0 = $a(`.ar-side.${side} .ar-bench`); bn0.classList.toggle('can-swap', side === 'you' && (!B.you.switched || B.you.conjunction) && !B.busy && !B.over); bn0.classList.toggle('tag-ready', side === 'you' && !B.you.switched && !B.over && (B.you.seq.includes('special') || B.you.ultTurn === B.turn)) }
    ov.querySelector('.ar-plate.' + side + ' .pk').innerHTML = s.team.map(g => `<i class="${g.ko ? 'ko' : ''}"></i>`).join('')
    { const p = passives(s), chips = []; if (p.heal) chips.push(`<b class="pc heal">+${p.heal}% HEAL</b>`); if (p.dr) chips.push(`<b class="pc dr">-${p.dr}% DMG TAKEN</b>`); if (p.dmg) chips.push(`<b class="pc dmg">+${p.dmg}% DMG</b>`); if (p.crit) chips.push(`<b class="pc crit">+${p.crit}% CRIT</b>`); if (p.gauge) chips.push(`<b class="pc gg">+${p.gauge}% ULT/TURN</b>`); ov.querySelector('.ar-plate.' + side + ' .pp').innerHTML = chips.join('') }
    const bn = $a(`.ar-side.${side} .ar-bench`), bkey = (s.turnPve ? s.pveTurns + ':' + s.switched + ':' + B.busy + ':' + s.team.map(f => f.pveGauge + '/' + f.pveReturnAt).join(',') : '') + s.active + '|' + s.team.map(g => g.card.id + (g.ko ? 'x' : '')).join(',')
    if (bn.dataset.k === bkey) { let j = 0; s.team.forEach((g, i) => { if (i === s.active) return; const el = bn.children[j++], bar = el && el.querySelector('i'); if (bar) bar.style.width = (g.hp / g.max * 100) + '%' }); return }
    bn.dataset.k = bkey; bn.innerHTML = ''
    s.team.forEach((g, i) => {
      if (i === s.active) return
      const b = document.createElement('button'); b.className = 'bslot' + (g.ko ? ' ko' : ''); b.dataset.hold = side + ':' + i; b.title = battleName(g); b.append(S7 ? Object.assign(new Image(), { src: g.card.url, alt: g.card.name, draggable: false }) : img(g, 160)); if (S7) b.style.setProperty('--cc', tcol(g.card))
      b.append(Object.assign(document.createElement('i'), { style: `width:${g.hp / g.max * 100}%` }))
      if (side === 'you' && g.ko && s.team.some(z => !z.ko && PE(z).zerefRevive && (z.zerefUsed || 0) < 2)) { b.classList.toggle('revive-mark', s.reviveMark === i); b.onclick = () => { s.reviveMark = i; log('Zeref will revive ' + g.card.name + ' with his next Special.'); bn.dataset.k = ''; draw() }; bn.append(b); return }
      if (s.turnPve) {
        const gauge = h('small', 'pve-ult', Math.floor(g.pveGauge || 0) + '% ULT'); b.append(gauge)
        if (g.pveReturnAt > s.pveTurns) { b.append(h('small', 'pve-cooldown', 'READY T' + g.pveReturnAt)); b.classList.add('cool'); b.dataset.wait = g.pveReturnAt - s.pveTurns }
      }
      b.onclick = () => inspect(g, side, side === 'you' && !g.ko && (s.turnPve ? canTurnSwitch(s, i) : (!B.you.switched || B.you.conjunction)) && !B.busy && !B.over ? () => doSwitch(i) : null)
      bn.append(b)
    })
  }
  function previewArt(kind, unavailable) {
    const me = B.you, foe = B.ai, f = act(me), target = act(foe), kit = PE(f)
    const attack = ATTACK_ARTS.includes(kind), special = kind === 'special'
    const flames = special && ((kit.igneelFlame && f.flame === 3) || (kit.spendFlame && f.flame > 0))
    const all = special && (isAoe(f.card) || flames || kit.splash)
    const enemy = attack || ['deathnote', 'scroll', 'clock'].includes(kind)
    const targets = kind === 'wing' ? me.team.filter(c => c.ko).slice(0, 1) : all ? alive(foe) : [enemy ? target : f]
    if (kind === 'strike' && gtForm(f) === 4) targets.push(...alive(foe).filter(c => c !== target))
    else if (kind === 'strike' && kit.benchChip) targets.push(...alive(foe).filter(c => c !== target).slice(0, 1))
    const pierce = (kind !== 'burst' && /Ignores Guard/.test(kitTxt(f.card)) && special) || kit.pierce || (kit.wheel && f.hitsTaken >= 4) ||
      (kind === 'strike' && (kit.pierceStrike || (kit.ironShadow && f.iron > 0) || (kit.shadowDrive && f.shadowStrike))) ||
      (special && (kit.pierceSpec || (kit.igneelFlame && f.flame === 3) || (kit.sunCycle && f.sunArts === 7) || (kit.sunCounter && f.sunCounter)))
    return artPreview({ kind, name: special ? f.card.mv : gtArt(f, kind)?.name || ARTS[kind].name,
      desc: special ? (f.card.tx || []).join(' ') : gtArt(f, kind)?.desc || ARTS[kind].desc, active: f.card.name,
      targets: targets.map(t => t.card.name + (t === target ? ' (enemy active)' : t === f ? ' (your active)' : enemy ? ' (enemy bench)' : ' (your bench)')),
      ranged: rangedHit(f, kind), pierce, guard: attack && target.guard, sealed: special && me.confiscated && !unwritten(f),
      absorb: !kit.antiKit && PE(target).absorbRanged, unavailable })
  }

  const unavailableArt = kind => {
    if (B.busy || B.over) return 'Wait for your turn.'
    const s = B.you, f = act(s)
    if (s.turnPve && s.pveActed) return 'Your action has been used this turn.'
    if (kind === 'special' && s.confiscated && !unwritten(f)) return 'Your Special is sealed.'
    if (kind === 'deathnote' && B.noDeathNote) return 'Death Note is unavailable in this mode.'
    if (kind === 'wing' && !s.team.some(fighter => fighter.ko)) return 'No knocked-out teammate to revive.'
    const missing = Math.max(kind === 'burst' ? 2 : 0, artCost(f, kind, s, B.ai)) - s.ki
    return missing > 0 ? 'Need ' + missing + ' more ' + EN() + '.' : ''
  }
  function explainUnavailable(title, reason) {
    battleInfo(ov, title, [reason])
  }
  function controls() {
    const s = B.you, my = !B.busy && !B.over && !s.needsReplacement && (!s.turnPve || !s.pveActed)
    if (s.turnPve) refill(s)
    // sandbox: keep ULT lit the whole time, so a signature can be replayed back to back without
    // ending the turn. Topping up here rather than only on the turn roll is the whole point.
    if (stage.sandbox && !B.over) { s.gauge = GAUGE_MAX; s.ki = KI_MAX; s.pveUlt = false; for (const f of s.team) f.pveGauge = GAUGE_MAX }
    updateMarkup($a('.ar-ki'), `<div class="kring" style="--k:${s.ki / (s.turnPve ? (S7 ? 10 : 6) : KI_MAX)}"><b>${s.ki}</b><small>${S7 ? 'KI' : 'ENERGY'}</small></div><div class="kpips">${Array.from({ length: s.turnPve ? (S7 ? 10 : 6) : KI_MAX }, (_, i) => `<i class="${i < s.ki ? 'on' : ''}"></i>`).join('')}</div>`)
    const hand = $a('.ar-hand'), f = act(s), hkey = f.card.id + '|' + s.hand.join(',')
    if (hand.dataset.k === hkey && hand.children.length === s.hand.length) { s.hand.forEach((a, i) => { const el = hand.children[i]; el.querySelector('.gem b').textContent = a === 'burst' ? 'ALL' : artCost(f, a, s, B.ai); el.disabled = !my || s.ki < artCost(f, a, s, B.ai) || (a === 'burst' && s.ki < 2) }) }
    else { hand.dataset.k = hkey
    const prevArts = (hand._arts || []).slice(), fresh = new Set()
    if (S7) { const pool = prevArts.slice(); s.hand.forEach((a, i) => { const j = pool.indexOf(a); if (j >= 0) pool.splice(j, 1); else fresh.add(i) })
      // cards that left the hand without being played slide down and out
      const left = prevArts.slice(); s.hand.forEach(a => { const j = left.indexOf(a); if (j >= 0) left.splice(j, 1) })
      for (const old of [...hand.children]) { if (old._played) continue; const k = left.indexOf(old._art); if (k < 0) continue; left.splice(k, 1); const r = old.getBoundingClientRect(), g = old.cloneNode(true); g.className += ' art2-ghost'; Object.assign(g.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 60, pointerEvents: 'none' }); document.body.append(g); g.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(70%) rotate(-8deg) scale(.8)', opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.5,0,.8,.4)' }).onfinish = () => g.remove() } }
    hand._arts = s.hand.slice(); hand.innerHTML = ''
    const rc = X.tierCol(f.card.r), fx = Math.round((f.card.fx ?? .5) * 100), fy = Math.round((f.card.fy ?? .22) * 100)
    const KIND = { strike: ['PHYSICAL', '#ff3d4a', '#ff9a3a'], blast: ['ENERGY', '#ffb020', '#fff04a'], guard: ['DEFENSE', '#20e0a0', '#a8ffda'], special: ['SIGNATURE', tcol(f.card), '#ffffff'], burst: ['TACTIC', '#ff3b6b', '#ffd0dc'], senzu: ['ITEM', '#3aa83a', '#d8ffb0'], cylinder: ['ITEM', '#c8102e', '#ffd23a'], rumble: ['ITEM', '#ff7ab0', '#ffe0ee'], finger: ['ITEM', '#8a0a2a', '#ffb0c0'], deathnote: ['ITEM', '#111', '#e0e0e0'], hogyoku: ['ITEM', '#7a3aff', '#e0d0ff'], wing: ['ITEM', '#ff9a1a', '#fff0a0'], scroll: ['ITEM', '#c8a050', '#fff3d0'], clock: ['ITEM', '#3a8aff', '#d0e8ff'], charge: ['TACTIC', '#ff9a00', '#ffe2a8'], transfer: ['TACTIC', '#3ab8ff', '#c8ecff'], heal: ['TACTIC', '#2fe0b0', '#c8fff0'], cleanse: ['TACTIC', '#a46bff', '#e8d8ff'] }
    s.hand.forEach((a, i) => {
      const d = gtArt(f, a) || (s.turnPve && (a === 'strike' || a === 'blast') ? { ...ARTS[a], cost: 0, desc: S7 ? (a === 'strike' ? 'Chain it · +7% per card this turn' : 'Ranged · chain it for +7% per card') : '+1 Energy · +20% personal gauge' } : s.turnPve && a === 'special' ? { ...ARTS[a], cost: 2, desc: S7 ? 'Signature · 2-turn cooldown after use' : 'Signature · +30% personal gauge' } : ARTS[a]), sp = a === 'special', [kind, c1, c2] = KIND[a], b = document.createElement('button')
      b.className = 'art2 ' + a + (d.item ? ' item' : ''); b.addEventListener('pointerdown', () => { if (b.disabled) return; b.classList.remove('fire'); void b.offsetWidth; b.classList.add('fire') })
      b.style.cssText = `--uc:${tcol(f.card)};--c1:${c1};--c2:${c2};--rc:${rc};--i:${i - (s.hand.length - 1) / 2};--art:url("${d.item || f.card.url}");--fx:${d.item ? 50 : fx}%;--fy:${d.item ? 50 : fy}%`
      b.innerHTML = `<span class="fr"></span><span class="pic"></span>${S7 ? `<span class="s7-hcol">${String(tname(f.card) || "").toUpperCase()}</span>` : ""}<span class="holo"></span><span class="glints"><i></i><i></i><i></i><i></i></span>
        <span class="gem"><b>${a === 'burst' ? 'ALL' : artCost(f, a, s, B.ai)}</b></span><span class="kind">${kind}</span>
        <span class="sym">${ICON[a] || `<b class="tac-ic">${TAC_ICON[a]}</b>`}</span>
        <span class="plate"><b>${sp ? f.card.mv : d.name}</b><small>${sp ? (isAoe(f.card) ? 'HITS ALL ENEMIES' : 'MASSIVE SINGLE HIT') : d.desc.toUpperCase()}</small></span>`
      b.disabled = !my || s.ki < artCost(f, a, s, B.ai) || (a === 'burst' && s.ki < 2)
      { let lp; b.addEventListener('pointerdown', () => { clearTimeout(lp); lp = setTimeout(() => { b.__lp = 1; battleInfo(ov, sp ? f.card.mv : d.name, [sp ? (f.card.tx || []).join(' ') || d.desc : d.desc, 'Cost: ' + (a === 'burst' ? 'all' : artCost(f, a, s, B.ai)) + ' ' + EN()]) }, 450) }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => clearTimeout(lp))); b.addEventListener('contextmenu', e => e.preventDefault()) }
      b._art = a; if (S7 && (fresh.has(i) || !prevArts.length)) { b.classList.add('deal'); b.style.setProperty('--dd', (fresh.size ? [...fresh].indexOf(i) : i) * 90 + 'ms') }
      b.onclick = () => { if (b.__lp) { b.__lp = 0; return }
        if (S7 && !b.disabled) { // the played card launches up into your fighter
          const r = b.getBoundingClientRect(), tgt = ov.querySelector('.ar-side.you .ar-active')?.getBoundingClientRect()
          if (tgt) { b._played = 1; const g = b.cloneNode(true); g.className += ' art2-ghost played'; Object.assign(g.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 60, pointerEvents: 'none' }); document.body.append(g)
            const dx = tgt.left + tgt.width / 2 - (r.left + r.width / 2), dy = tgt.top + tgt.height / 2 - (r.top + r.height / 2)
            g.animate([{ transform: 'none', opacity: 1, filter: 'brightness(1)' }, { transform: `translate(${dx * .35}px, ${dy * .35 - 30}px) scale(1.15) rotate(-3deg)`, opacity: 1, filter: 'brightness(1.6)', offset: .35 }, { transform: `translate(${dx}px, ${dy}px) scale(.35) rotate(6deg)`, opacity: 0, filter: 'brightness(3)' }], { duration: 520, easing: 'cubic-bezier(.3,.7,.4,1)' }).onfinish = () => g.remove()
            b.style.visibility = 'hidden' } }
        doArt(i) }
      if (S7) { // command deck: cards tilt to the pointer, the Ki tube previews the spend
        const kiPrev = on => { const c = a === 'burst' ? s.ki : artCost(f, a, s, B.ai), pips = [...ov.querySelectorAll('.ar-ki .kpips i')]; pips.forEach(p => p.classList.remove('spend', 'short')); if (!on) return; if (c > s.ki) pips.slice(s.ki, c).forEach(p => p.classList.add('short')); else pips.slice(Math.max(0, s.ki - c), s.ki).forEach(p => p.classList.add('spend')) }
        b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; b.style.setProperty('--ry', (x * 22).toFixed(1) + 'deg'); b.style.setProperty('--rx', (-y * 18).toFixed(1) + 'deg'); b.style.setProperty('--hx', Math.round((x + .5) * 100) + '%') })
        b.addEventListener('pointerenter', () => kiPrev(true)); b.addEventListener('focus', () => kiPrev(true))
        b.addEventListener('pointerleave', () => { b.style.removeProperty('--rx'); b.style.removeProperty('--ry'); kiPrev(false) }); b.addEventListener('blur', () => kiPrev(false))
        b.addEventListener('pointerdown', () => { if (!b.disabled) return; b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope') })
      }
      hand.append(b)
    }) }
    for (const [i, button] of [...hand.children].entries()) {
      const kind = s.hand[i]
      const reason = unavailableArt(kind)
      const unavailable = !!reason
      button.disabled = false
      button.setAttribute('aria-disabled', String(unavailable && !previewMode))
      button.classList.toggle('art-unavailable', unavailable && !previewMode)
      button.onpointerenter = () => {
        const info = previewArt(kind, unavailable)
        button.title = [...info.lines, reason].filter(Boolean).join(' · ')
      }
      button.onclick = () => {
        if (!previewMode) return reason ? explainUnavailable(ARTS[kind].name, reason) : doArt(i)
        const info = previewArt(kind, unavailable)
        battleInfo(ov, info.title, info.lines)
      }
    }
    {
      const tb = $a('.ar-trans'), partner = !!f.pe.partner, next = !stage.storyTeam && nextTransformation(f, s, B.turn)
      const swapKid = $a('.ar-fusion-tag')
      swapKid.hidden = f.pe.fusionStage !== 1
      swapKid.disabled = !my || f.fcTagTurn === B.turn
      swapKid.querySelector('small').textContent = f.fcTrunks ? '→ GOTEN' : '→ TRUNKS'
      const ok = partner ? canTagPartner(f, B.turn) : canTransform(f, s)
      const timer = $a('.ar-form-timer')
      timer.hidden = f.formExpires == null && gtForm(f) !== 4
      if (gtForm(f) === 4) timer.textContent = 'RAGE ' + f.gtRage + '/3' + (f.gtRemembered ? ' · SSJ4 READY' : '')
      else if (!timer.hidden) timer.textContent = (f.pe.fusionStage === 2 ? 'FUSION · ' : 'BARYON · ') + (f.formExpires - (s.formTurn || 0)) + ' TURNS LEFT'
      const standardForm = !stage.storyTeam && !f.card.transformations && !f.transformed && f.card.ovr >= 88
      tb.hidden = !partner && !next && !standardForm
      tb.disabled = false
      tb.setAttribute('aria-disabled', String(!my || !ok))
      tb.classList.toggle('form-step', !!next)
      tb.classList.toggle('form-ready', !!next && ok && my)
      tb.title = next?.requirement || ''
      const label = next?.buttonLabel || (next?.ver?.startsWith('BARYON') ? 'BARYON' : next?.ver ? 'KURAMA' : 'FORM')
      const status = !next ? '' : next.buttonLabel ? (ok ? 'READY' : next.shortRequirement) : ok ? next.gaugeCost + '% ULT' :
        B.turn < (next.minTurn || 1) ? 'TURN ' + next.minTurn :
          next.fullTurns && (s.formTurn || 0) - f.formEntered <= next.fullTurns ? 'WAIT 1 TURN' :
            next.maxHpPercent && f.hp * 100 > f.max * next.maxHpPercent ? '≤' + next.maxHpPercent + '% HP' :
              'NEED ' + next.gaugeCost + '% ULT'
      tb.querySelector('b').textContent = partner ? 'TAG' : next ? label : 'TRANSFORM'
      tb.querySelector('small').textContent = partner ? '→ ' + partnerNames(f)[Number(!f.partnerSide)] : next ? status : f.card.form?.name || 'POWER UP'
      if (next) tb.setAttribute('aria-label', 'Transform to ' + next.ver + '. ' + status + '. ' + next.requirement)
      else tb.removeAttribute('aria-label')
    }
    const u = $a('.ar-ult'); u.disabled = false
    // Seven Stars: Extremes have no Ultimate, so hide the control rather than leave it dead
    const exNoUlt = S7 && act(s) && act(s).card && (act(s).card.r === 'R' || act(s).card.noUlt)
    u.hidden = !!exNoUlt
    // a stylesheet rule loses the cascade here, so take the control out of the layout inline
    if (exNoUlt) u.style.setProperty('display', 'none', 'important'); else u.style.removeProperty('display')
    u.setAttribute('aria-disabled', String(!my || exNoUlt || s.gauge < GAUGE_MAX || (s.turnPve && s.ki < 4))); u.classList.toggle('ready', !exNoUlt && s.gauge >= GAUGE_MAX)
    const ult = signatureUltimate(f, act(B.ai)) || ultOf(f.card)
    if (S7) { u.style.setProperty('--uart', `url("${new URL(f.card.url, document.baseURI).href}")`); const e2 = $a('.ar-end'); e2.classList.toggle('urge', !!my && !s.hand.some(x => ['strike','blast','special'].includes(x) && artCost(f, x, s, B.ai) <= s.ki) && !(s.gauge >= GAUGE_MAX && s.ki >= 5)) }
    u.style.setProperty('--g', s.gauge / GAUGE_MAX); u.querySelector('small').textContent = s.gauge >= GAUGE_MAX ? (s.turnPve ? ULT_KI + (S7 ? ' KI · ' : ' ENERGY · ') : '') + ult[0] : Math.floor(s.gauge) + '%'; u.title = ult.join(': ')
    if (mission) {
      const counter = $a('.transfer-status'), action = $a('.transfer-action')
      if (operation?.kind === 'work') {
        const label = secondFront ? mission.data.secondFront.goal.action : operation.action
        counter.textContent = steps + ' / ' + operation.count + ' · ' + label
        const approach = currentWork().approach
        const cue = approach === 'break' && objectiveHitAt !== B.turn ? ' · Land a hit to reduce the cost' :
          approach === 'cover' ? ' · Shields your lead' : approach === 'signal' ? ' · Follow the steady mark' : ''
        counter.textContent += cue
        if (finishAfterWork && !crossingOpen) counter.textContent = 'Drive All For One down to 35% HP'
        if (finishAfterWork && steps >= operation.count) counter.textContent = 'Defeat All For One'
        if (!carrierReady()) counter.textContent = 'The marker carrier has fallen'
        action.hidden = !!(finishAfterWork && steps >= operation.count)
        action.textContent = label + ' · ' + workCost() + ' ' + EN()
        action.disabled = !canWork() || !my || workedAt === B.turn || s.ki < workCost() || act(s).ko
      } else if (operation?.kind === 'hold') counter.textContent = enemyRounds + ' / ' + operation.count + ' enemy rounds survived'
      else if (operation?.kind === 'threshold') counter.textContent = 'Objective · ' + operation.action
      else if (mission.data.finale) counter.textContent = act(B.ai).campaignTell ? 'The Hollow is watching for an opening' : 'Defeat the Echo Hollow'
      else counter.textContent = 'Objective · Defeat the enemy'
    }
    if (dzWarning) {
      const intent = B.dzIntent
      const warning = intent && intent.enemy === act(B.ai) && !intent.enemy.ko
        ? newGen ? newGenWarning(intent, ARTS[intent.art]?.name) : intent.art ? (intent.triggered ? 'READ LANDED · Boss retaliation incoming' : 'ENEMY READ · Avoid ' + ARTS[intent.art].name)
          : 'HEAVY RUSH · Switch, shield or use kit-based Guard'
        : ''
      dzWarning.hidden = !warning
      if (dzWarning.textContent !== warning) dzWarning.textContent = warning
    }
    if (turnPve) { $a('.ar-end b').textContent = S7 ? 'END' : 'PASS'; $a('.ar-end small').textContent = S7 ? 'TURN · ' + (B.you.pveCount ? 'CHAIN ×' + B.you.pveCount : B.you.ki + ' CARRY') + ((B.you.s7cd || []).length ? ' · SPECIAL IN ' + Math.min(...B.you.s7cd) : '') : 'TURN'; $a('.ar-end').title = 'Pass your attack and let the enemy act.' }
    $a('.ar-end').disabled = !my
    $a('.ar-turn').textContent = 'TURN ' + B.turn
  }
  function s7Colours() { // colour identity: frame, badge, HP edge + live matchup arrow
    for (const side of ['you', 'ai']) { const f = act(B[side]); if (!f) continue; const col = tcol(f.card), nm = String(tname(f.card) || '').toUpperCase()
      for (const el of [ov.querySelector(`.mat .ar-side.${side}`), $a('.bct-s.' + side)]) if (el) { el.style.setProperty('--uc', col); el.dataset.col = nm }
      const a = ov.querySelector(`.mat .ar-side.${side} .ar-active`); if (a) { let bd = a.querySelector('.s7-colbadge'); if (!bd) { bd = document.createElement('i'); bd.className = 's7-colbadge'; a.append(bd) } bd.textContent = nm } }
    const vs = ov.querySelector('.bct-vs'); if (!vs || !act(B.you) || !act(B.ai)) return
    let m = vs.querySelector('.s7-mu'); if (!m) { m = document.createElement('div'); m.className = 's7-mu'; vs.append(m) }
    const mu = matchup(act(B.you), act(B.ai)), them = matchup(act(B.ai), act(B.you)), k = mu > 1 ? 'adv' : them > 1 ? 'dis' : 'even'
    m.className = 's7-mu ' + k; m.innerHTML = k === 'adv' ? '<b>▶</b><small>ADVANTAGE</small>' : k === 'dis' ? '<b>◀</b><small>DISADVANTAGE</small>' : '<b>=</b><small>NEUTRAL</small>' }
  function draw() { if (S7) s7Colours(); syncReworkMatchup(B.you, B.ai); hud('ai', B.ai); hud('you', B.you); field('ai', B.ai); field('you', B.you); controls(); bcHud('ai', B.ai); bcHud('you', B.you) }

  function s7KitHtml(f) {
    const c = f.card, [kn, ...kd] = (c.kit || '').split(' · '), esc = t => String(t).replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[m])
    const k = PE(f).s7k || {}, live = []
    if (k.gauge) live.push((k.gauge.name || 'GAUGE') + ' ' + Math.round(f.s7g ?? k.gauge.start ?? 0) + '/100')
    if (f.pe.partners) live.push('ACTIVE: ' + f.pe.partners[Number(!!f.partnerSide)])
    const side = B.you.team.includes(f) ? B.you : B.ai, ms = k.main && act(side) === f ? s7MainState(side) : null
    if (k.main) live.push('MAIN: ' + k.main.name + (ms ? (ms.ready ? ' · READY' : ' · ' + ms.left + 'T') : ''))
    const bf = (f.s7b || []).filter(b => b.t > 0); if (bf.length) live.push('BUFFS: ' + bf.map(b => [b.dmg ? (b.dmg > 0 ? '+' : '') + b.dmg + '% DMG' : '', b.taken ? (b.taken < 0 ? '-' + -b.taken : '+' + b.taken) + '% TAKEN' : '', b.dodge ? '+' + b.dodge + '% DODGE' : ''].filter(Boolean).join(' ') + ' (' + b.t + 'T)').join(' · '))
    return `<div class="ikit">${live.length ? `<div class="ik-live">${live.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}<b class="ik-n">${esc(kn || c.mv || '')}</b><ul>${kd.map(t => { const m = t.match(/^([A-Z0-9 ()/,'-]+?):\s*(.*)$/); return `<li>${m ? `<em>${esc(m[1])}</em>${esc(m[2])}` : esc(t)}</li>` }).join('')}</ul>${c.ultD ? `<div class="ik-ult"><em>ULTIMATE · ${esc(c.mv || '')}</em>${esc(c.ultD)}</div>` : ''}${c.pas ? `<div class="ik-lead"><em>LEADER</em>${esc(c.pas.d)}</div>` : ''}</div>`
  }
  // hold any fighter (field card, bench, HUD box) for its profile
  { let ht = 0, held = false
    const who = el => { const hb = el.closest('[data-hold]'); if (hb) { const [sd, i] = hb.dataset.hold.split(':'); return [B[sd].team[+i], sd] }
      const a = el.closest('.ar-side'), bx = el.closest('.bct-s'); const sd = (a || bx) && ((a || bx).classList.contains('ai') ? 'ai' : 'you'); return sd && (a?.querySelector('.ar-active')?.contains(el) || bx) ? [act(B[sd]), sd] : null }
    ov.addEventListener('pointerdown', e => { const w = who(e.target); if (!w) return; held = false; clearTimeout(ht); ht = setTimeout(() => { held = true; if (!ov.querySelector('.insp')) inspect(w[0], w[1] === 'you' ? 'you' : 'ai') }, 420) })
    for (const t of ['pointerup', 'pointerleave', 'pointercancel']) ov.addEventListener(t, () => clearTimeout(ht))
    ov.addEventListener('click', e => { if (held) { held = false; e.stopPropagation(); e.preventDefault() } }, true)
    ov.addEventListener('contextmenu', e => { if (who(e.target)) e.preventDefault() }) }
  function inspect(f, side, onSwitch) {
    if (B.busy && !onSwitch) { }
    const o = document.createElement('div'); o.className = 'insp'
    const foe = act(side === 'you' ? B.ai : B.you), mu = matchup(f, foe), t = tOf(f.card)
    o.innerHTML = `<div class="insp-card"></div><div class="insp-info"><span class="tp" style="--tc:${tcol(f.card)}">${tname(f.card)}</span><h3>${f.card.name}</h3><small>${f.card.ver}</small>
      <div class="ihp"><i style="width:${f.hp / f.max * 100}%"></i><span>${f.hp.toLocaleString()} / ${f.max.toLocaleString()} HP</span></div>
      <div class="ist">${(S7 ? ['PWR', 'SPD', 'ENG', 'TEC', 'DEF', 'IQ'] : ['POWER', 'SPEED', 'ENERGY', 'DEFENCE']).map((k, i) => `<div><span>${k}</span><b>${(S7 ? [f.pwr, f.spd, f.ki, f.tec, f.def, f.iq] : [f.pwr, f.spd, f.en, f.def])[i]}</b></div>`).join('')}</div>
      ${S7 ? s7KitHtml(f) : `<div class="imv"><b>${f.card.mv}</b><p>${(f.card.tx || []).join(' ')}</p></div>${f.card.pas ? `<div class="imp"><b>⚡ ${f.card.pas.n}</b><p>${f.card.pas.d}</p></div>` : ''}`}
      <div class="imu"><span>STRONG VS <b>${(TYPE[RING[(RING.indexOf(t) + 1) % RING.length]] || {}).en || ''}</b></span><span>WEAK TO <b>${(TYPE[weakTo(t)] || {}).en || ''}</b></span>${foe && f !== foe ? `<em class="${mu > 1 ? 'adv' : mu < 1 ? 'weak' : ''}">${mu > 1 ? 'Advantage vs ' + foe.card.name : mu < 1 ? 'Weak vs ' + foe.card.name : 'Neutral vs ' + foe.card.name}</em>` : ''}</div>
      <div class="ibtn"></div></div>`
    o.querySelector('.insp-card').append(img(f, 520))
    const bb = o.querySelector('.ibtn')
    if (onSwitch) { const s2 = document.createElement('button'); s2.className = 'btn gold'; s2.textContent = 'SWITCH IN'; s2.onclick = () => { o.remove(); onSwitch() }; bb.append(s2) }
    const c = document.createElement('button'); c.className = 'btn dark'; c.textContent = 'CLOSE'; c.onclick = () => o.remove(); bb.append(c)
    o.onclick = e => { if (e.target === o) o.remove() }
    ov.append(o)
  }
  const FX = () => ov.querySelector('.fxl')
  const ctr = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }
  function shake(level) { if (document.documentElement.classList.contains('s7-noshake')) return; ov.classList.remove('shk1', 'shk2', 'shk3'); void ov.offsetWidth; ov.classList.add('shk' + level); setTimeout(() => ov.classList.remove('shk' + level), 600) }
  function wash(col, strong) { const w = document.createElement('div'); w.className = 'wash' + (strong ? ' strong' : ''); w.style.setProperty('--wc', col); FX().append(w); setTimeout(() => w.remove(), 900) }
  function sparks(el, col, n = 16) {
    const [x, y] = ctr(el)
    for (let i = 0; i < n; i++) { const p = document.createElement('i'); p.className = 'spk'; const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 120; p.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--sc:${col};animation-delay:${Math.random() * .06}s`; FX().append(p); setTimeout(() => p.remove(), 800) }
    const ring = document.createElement('i'); ring.className = 'impact'; ring.style.cssText = `left:${x}px;top:${y}px;--sc:${col}`; FX().append(ring); setTimeout(() => ring.remove(), 600)
  }
  function slashes(el, col) {
    const [x, y] = ctr(el)
    for (let i = 0; i < 3; i++) { const sl = document.createElement('i'); sl.className = 'slash'; sl.style.cssText = `left:${x}px;top:${y + (i - 1) * 26}px;--sc:${col};--rot:${-28 + i * 14}deg;animation-delay:${i * .06}s`; FX().append(sl); setTimeout(() => sl.remove(), 700) }
  }
  function beam(from, to, col, wide) {
    const [x1, y1] = ctr(from), [x2, y2] = ctr(to), len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1)
    const b = document.createElement('i'); b.className = 'beam' + (wide ? ' wide' : ''); b.style.cssText = `left:${x1}px;top:${y1}px;width:${len}px;transform:rotate(${ang}rad);--sc:${col}`; FX().append(b); setTimeout(() => b.remove(), 650)
  }
  // awakenCut lives inside startBattle, so the Ultimate-animations toggle wrapper has to live here too (the module-level one could not see it and froze 7-diamond Ultimates)
  const NU_awakenCut = (...a) => S7NOULT() ? Promise.resolve() : awakenCut(...a)
  async function awakenCut(card, ev, col) {
    sfx('bcharge'); const c = document.createElement('div'); c.className = 'awk-cut'; c.style.setProperty('--cc', col)
    c.innerHTML = `<div class="ak-bg"></div><div class="ak-streaks"></div><div class="ak-art"><img alt=""></div><div class="ak-flash"></div>
      <div class="ak-txt"><small>✦ AWAKENED ULTIMATE ✦</small><b>${ev.move}</b><span>${card.name} · ${card.ver}</span></div><div class="ak-bars"><i></i><i></i></div>`
    thumbURL(card, 560).then(u => c.querySelector('img').src = u)
    FX().append(c); await wait(350); sfx('crit'); c.classList.add('hit'); await wait(1900); c.classList.add('out'); await wait(350); c.remove()
  }
  function cutin(card, move, sub, col, ult, uname) {
    sfx('whoosh')
    const foe = sub === 'ENEMY', c = document.createElement('div'); c.className = 'cut2' + (ult ? ' ult' : '') + (foe ? ' foe' : '')
    c.style.setProperty('--cc', col)
    c.innerHTML = `<div class="c2-dim"></div><div class="c2-light"></div><div class="c2-line l1"></div><div class="c2-line l2"></div>
      <div class="c2-card"><img alt=""></div>
      <div class="c2-txt"><small>${foe ? 'ENEMY · ' : ''}${ult ? (uname || 'ULTIMATE') + ' · ULTIMATE' : 'SPECIAL ART'}</small><b>${move}</b><span>${card.name}<em>${card.ver}</em></span></div>`
    thumbURL(card, 560).then(u => c.querySelector('img').src = u)
    FX().append(c)
    setTimeout(() => c.classList.add('out'), ult ? 1150 : 850); setTimeout(() => c.remove(), ult ? 1500 : 1200)
  }
  function banner(text, sub, col) { const b = document.createElement('div'); b.className = 'mvban'; b.style.setProperty('--bc', col); b.innerHTML = `<small>${sub}</small><b>${text}</b>`; FX().append(b); setTimeout(() => b.remove(), 1300) }
  function chainPop(side, n, combo) {
    const c = document.createElement('div'); c.className = 'chainpop ' + side + (combo ? ' combo' : '')
    c.innerHTML = combo ? `<small>COMBO</small><b>${combo}</b>` : `<b>${n}</b><small>CHAIN · +${S7 ? Math.min(35, (n - 1) * 7) : Math.min(32, (n - 1) * 8)}%</small>`
    FX().append(c); setTimeout(() => c.remove(), 1200); if (combo) sfx('bcharge')
  }
  function turnBanner(text, mine) { const t = document.createElement('div'); t.className = 'tban ' + (mine ? 'you' : 'ai'); t.innerHTML = `<b>${text}</b>`; FX().append(t); setTimeout(() => t.remove(), 1100) }
  const TAGN = new Map()
  function floatTag(el, text, cls) { if (S7) { const q = (TAGQ.get(el) || Promise.resolve()).then(() => { spawnTag(el, text, cls); return new Promise(r => setTimeout(r, 340 / SPEED)) }); TAGQ.set(el, q); return } spawnTag(el, text, cls) }
  const TAGQ = new WeakMap()
  function spawnTag(el, text, cls) { if (!el.isConnected) return; const [x, y] = ctr(el); const n = TAGN.get(el) || 0; TAGN.set(el, n + 1); const t = document.createElement('div'); t.className = 'ftag ' + cls; t.textContent = text; t.style.left = (x + el.getBoundingClientRect().width * .62) + 'px'; t.style.top = (y - 60 + (S7 ? n % 3 : n) * 34) + 'px'; FX().append(t); setTimeout(() => { t.remove(); TAGN.set(el, Math.max(0, (TAGN.get(el) || 1) - 1)) }, 2400) }

  function flushPas() {
    if (!PASLOG?.length) return
    const seen = new Set()
    let delay = 0
    for (const note of PASLOG.splice(0)) {
      const side = B.you.team.includes(note.f) ? 'you' : 'ai'
      if (note.highlight) {
        highlight(side, note.f.card.name + ' ' + note.highlight, 95)
        continue
      }
      const extra = note.extra || ''
      remember('✦ ' + note.f.card.name + ': ' + note.name + (extra ? ' · ' + extra : ''))
      if (extra === 'DESTRUCTION BARRIER BROKEN') highlight(side, 'Toppo’s Destruction Barrier broke.', 94)
      if (extra.startsWith('LIFE FORCE EROSION') || /^(REVIVED|JACKPOT! FULLY HEALED|LAST EMBERS)/.test(extra)) {
        highlight(side, note.f.card.name + ' · ' + extra, extra.startsWith('LIFE FORCE') ? 70 : 88)
      }
      const key = note.f.card.name + note.name
      if (seen.has(key)) continue
      seen.add(key)
      setTimeout(() => pasPop(note), delay)
      delay += 450
    }
  }
  function pasPop(n) { const el = $a(`.ar-side.${n.f === act(B.you) || B.you.team.includes(n.f) ? 'you' : 'ai'} .ar-active`); if (!el) return; const [x, y] = ctr(el); const t = document.createElement('div'); t.className = 'pas-pop'; t.innerHTML = `<small>✦ ${n.f.card.name} · PASSIVE</small><b>${n.name}</b><em>${n.extra || 'ACTIVATED'}</em>`; try { log('✦ ' + n.f.card.name + ': ' + n.name + (n.extra ? ' · ' + n.extra : ''), false) } catch { } t.style.left = x + 'px'; t.style.top = (y - 120) + 'px'; FX().append(t); setTimeout(() => t.remove(), 2600) }
  // ================= CLASH REACTIONS =================
  const CLASH = {
    JJK: ['DOMAIN CLASH', 'Domain Expansion vs Domain Expansion', 'Enemy passive sealed'],
    DBZ: ['BEAM STRUGGLE', 'Push the beam back!', '+2 Energy'],
    BOR: ['KARMA CLASH', 'Rasengan vs Karma', 'Counter-hit'],
    NAR: ['JUTSU CLASH', 'Rasengan vs Chidori', 'Enemy loses their next turn'],
    OP: ["CONQUEROR'S CLASH", 'Haki vs Haki', 'Enemy loses 3 Energy'],
    BLE: ['BANKAI CLASH', 'Reiatsu collision', '+20% damage'],
    DS: ['BREATHING COUNTER', 'Read the form and strike', 'Heal 15%'],
    AOT: ['TITAN GRAPPLE', 'Titan vs Titan', 'Enemy stunned'],
    MHA: ['PLUS ULTRA CLASH', 'Go beyond!', 'Ultimate gauge +50%'],
    PKM: ['TYPE MATCHUP', 'Command your partner!', 'Next attack +30%'],
    YYH: ['SPIRIT CLASH', 'Spirit Gun vs everything!', '+2 Energy'],
  }
  const clashOf = (attCard, team) => { const a = attCard.anime; if (CLASH[a] && team.some(f => !f.ko && f.card.anime === a)) return { key: a, ...cl(CLASH[a]) }; return { key: null, ...cl(['POWER CLASH', 'Raw power vs raw power', 'Counter-hit']) } }
  const cl = ([name, sub, bonus]) => ({ name, sub, bonus })
  function undoHits(ev) { for (const x of ev.hits || []) { if (!x.t || !x.dmg) continue; x.t.hp = Math.min(x.t.max, x.t.hp + x.dmg); if (x.t.hp > 0) x.t.ko = false; x.dmg = 0; x.miss = 'CLASHED' } }
  function clashBonus(key, me, foe) { const a = act(me), d = act(foe)
    if (key === 'JJK') d.sealed = 1; else if (key === 'DBZ' || key === 'YYH') me.ki = Math.min(KI_MAX, me.ki + 2); else if (key === 'NAR' || key === 'AOT') foe.skip = 1
    else if (key === 'OP') foe.ki = Math.max(0, foe.ki - 3); else if (key === 'BLE') a.rage = (a.rage || 0) + 20; else if (key === 'DS') healHP(a, Math.round(a.max * .15))
    else if (key === 'MHA') me.gauge = Math.min(GAUGE_MAX, me.gauge + 50); else if (key === 'PKM') me.chargeNext = (me.chargeNext || 0) + 30 }
  function tapBattle(C, mine, theirs, auto) { return new Promise(res => {
    const edge = (1 + ((mine.card.ovr || 80) - (theirs.card.ovr || 80)) / 60) * (mine.transformed ? 1.2 : 1)
    if (auto) return res(Math.random() < Math.min(.8, Math.max(.2, .5 * edge)))
    const o = document.createElement('div'); o.className = 'clash'
    o.innerHTML = `<div class="cl-box"><small>⚔️ CLASH!</small><h3>${C.name}</h3><p>${C.sub}</p><div class="cl-bar"><i></i></div><div class="cl-vs"><span>${mine.card.name}</span><b>VS</b><span>${theirs.card.name}</span></div><button class="btn gold big cl-tap">TAP! TAP! TAP!</button><em>3</em></div>`
    ov.append(o); sfx('crack')
    let me = 0, them = 0, t0 = performance.now(); const rate = 6.5 + ((theirs.card.ovr || 80) - 80) * .18
    const bar = o.querySelector('.cl-bar i'), clock = o.querySelector('em')
    o.querySelector('.cl-tap').onpointerdown = e => { e.preventDefault(); me += edge; sfx('nav') }
    const tick = setInterval(() => { const el = (performance.now() - t0) / 1000; them = rate * el; const p = Math.max(5, Math.min(95, 50 + (me - them) * 4)); bar.style.width = p + '%'; clock.textContent = Math.max(0, Math.ceil(3 - el))
      if (el >= 3) { clearInterval(tick); const win = me > them; o.classList.add(win ? 'won' : 'lost'); o.querySelector('h3').textContent = win ? 'CLASH WON!' : 'OVERPOWERED!'; setTimeout(() => { o.remove(); res(win) }, 900) } }, 60)
  }) }
  // the enemy fires a big move: offer the player a clash
  async function maybeClash(ev) {
    if (turnPve) return
    const me = B.you, foe = B.ai, mine = act(me), theirs = act(foe); if (!mine || !theirs || B.over || stage.live) return
    if (me.ki < 3 || !(ev.hits || []).some(x => x.dmg > 0)) return
    const C = clashOf(theirs.card, me.team)
    let go = AUTO
    if (!AUTO) go = await new Promise(res => { const o = document.createElement('div'); o.className = 'clash ask'
      o.innerHTML = `<div class="cl-box"><small>⚔️ ${theirs.card.name} uses ${ev.move || 'a big move'}!</small><h3>${C.name}</h3><p>React for 3 Energy? Win: cancel it and counter. ${C.key ? 'Bonus: ' + C.bonus + '.' : ''} Lose: it hits 25% harder.</p><div class="cl-row"><button class="btn gold">REACT</button><button class="btn dark">IGNORE</button></div><em class="cl-t"><s></s></em></div>`
      ov.append(o); const [y, n] = o.querySelectorAll('button'), t = setTimeout(() => { o.remove(); res(false) }, 4000); y.onclick = () => { clearTimeout(t); o.remove(); res(true) }; n.onclick = () => { clearTimeout(t); o.remove(); res(false) } })
    if (!go) return
    me.ki -= 3
    const win = await tapBattle(C, mine, theirs, AUTO)
    if (win) { undoHits(ev); const c = hit(mine, theirs, 330, Math.max(mine.pwr, mine.ki), true, me, foe, 'special'); log(`${C.name} won! ${mine.card.name} counters for ${c.dmg.toLocaleString()}`); banner(C.name + ' WON', C.key ? C.bonus : 'Counter-hit!', '#ffcc00'); if (C.key) clashBonus(C.key, me, foe); sfx('crit'); ev.clashWon = 1 }
    else { for (const x of ev.hits || []) if (x.t && x.dmg) { const extra = Math.round(x.dmg * .25); x.t.hp = Math.max(0, x.t.hp - extra); x.dmg += extra } log(`${theirs.card.name} overpowered the clash!`); banner('OVERPOWERED', '+25% damage', '#ff3d6a') }
    draw()
  }
  // the player fires their Ultimate: strong AI enemies may clash back (resolved automatically)
  async function aiClash(ev) {
    if (turnPve) return
    const me = B.ai, foe = B.you, mine = act(me), theirs = act(foe); if (!mine || !theirs || B.over || stage.live || (stage.level || 1) < 5 || me.ki < 3 || Math.random() > .35) return
    const C = clashOf(theirs.card, me.team); me.ki -= 3; banner(C.name, act(B.ai).card.name + ' clashes back!', '#ff3d6a'); await wait(700)
    const win = await tapBattle(C, mine, theirs, true)
    if (win) { undoHits(ev); hit(mine, theirs, 250, Math.max(mine.pwr, mine.ki), true, me, foe, 'special'); log(`Enemy won the clash and countered!`); banner('CLASH LOST', 'Your Ultimate was cancelled', '#ff3d6a') }
    else { log('You won the clash! Your Ultimate goes through.'); banner('CLASH WON', 'Your Ultimate goes through', '#ffcc00') }
    draw()
  }
  // ================= TRANSFORMATIONS (S / Z / Ω, once per fighter, under 50% HP) =================
  function canTransform(f, side) {
    if (stage.storyTeam || !f || f.ko || f.pe.partner) return false
    if (f.card.transformations) return !!nextTransformation(f, side, B.turn)?.ready
    // only cards that really have a transformed form can transform (no generic power-up animation on normal cards)
    return !f.transformed && !!f.card.form && !f.card.formRevive && ((f.card.formGauge && (f.s7g || 0) >= 100) || (!f.card.formGauge && f.hp * 2 <= f.max + 0.001) || (f.card.formTurn && (side?.pveTurns || 0) >= f.card.formTurn))
  }
  // In-place transformation: the fighter's own card charges, flips into the new form and bursts. The arena stays visible.
  async function transformFX(who, color, title, sub, kicker) {
    const el = $a(`.ar-side.${who} .ar-active`)
    if (!el) { draw(); return }
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2
    const layer = h('div', 'tfx'); layer.style.setProperty('--tc', color)
    layer.style.cssText += `;--x:${cx}px;--y:${cy}px;--w:${r.width}px;--h:${r.height}px;--t:${r.top}px;--l:${r.left}px`
    layer.innerHTML = '<i class="tfx-pillar"></i><i class="tfx-ring"></i><i class="tfx-ring r2"></i><i class="tfx-flash"></i>'
    ov.append(layer)
    el.classList.add('tfx-charge'); el.style.setProperty('--tc', color)
    sfx('bcharge'); try { FXC.gather(cx, cy, color, .9, 46) } catch { }
    try {
      await wait(900); if (B.closed) return
      layer.classList.add('flash'); el.classList.add('tfx-flip')
      await wait(220); if (B.closed) return
      el.dataset.k = ''; draw()
      const el2 = $a(`.ar-side.${who} .ar-active`) || el; el2.classList.add('tfx-flip', 'tfx-glow'); el2.style.setProperty('--tc', color)
      sfx('reveal', 5); shake(3)
      try { FXC.hit(cx, cy, color, 2.2); FXC.rays(cx, cy, color, 22, 1000, 1.6) } catch { }
      layer.classList.add('burst')
      const plate = h('div', 'tfx-plate', `<small>${kicker}</small><b>${title}</b><span>${sub}</span>`)
      plate.style.cssText = `--tc:${color};left:${cx}px;top:${r.bottom + 6}px`; ov.append(plate)
      await wait(1250)
      plate.classList.add('out'); setTimeout(() => plate.remove(), 400)
      el2.classList.remove('tfx-flip', 'tfx-charge'); setTimeout(() => el2.classList.remove('tfx-glow'), 1600)
    } finally { el.classList.remove('tfx-charge', 'tfx-flip'); layer.remove() }
  }
  async function transformationScene(form, card, side) {
    highlight(side, card.name + ' transformed into ' + card.ver.split(' · ')[0] + '.', form.cinematicStyle === 'baryon' ? 100 : 85)
    await transformFX(side, form.color || '#ffcc00', card.ver.split(' · ')[0], card.name, form.cinematic || 'TRANSFORMATION')
  }
  async function transform(side, who) {
    const f = act(side); if (!canTransform(f, side)) return
    if (f.card.transformations) {
      const next = enterTransformation(f, side, B.turn)
      if (!next) return
      const foe = who === 'you' ? B.ai : B.you
      if (f.pe.crSukuna === 2) {
        f.crShrineUntil = turnClock(foe) + 2
        f.crShrineSwitch = foe.switchSerial || 0
        log('MALEVOLENT SHRINE · ACTIVE FOR TWO ENEMY TURNS')
      }
      side.ki = Math.min(KI_MAX, side.ki + 2)
      if (f.card.faction === 'Espada') { f.hp = Math.min(f.max, f.hp + Math.round(f.max * .15)); log('RESURRECCIÓN · ' + f.card.name + ' recovers 15% HP.') }
      log(`${f.card.name} transforms: ${f.card.ver}`)
      await transformationScene(next, f.card, who)
      if (B.closed) return
      const vegeta = gtForm(f) === 5 && side.team.find(ally => !ally.ko && PE(ally).crVegeta && !ally.crGokuAssist)
      const target = act(foe)
      if (vegeta && !target.ko) {
        vegeta.crGokuAssist = true
        const strike = hit(vegeta, target, 480, Math.max(vegeta.pwr, vegeta.ki), true, side, foe, 'strike')
        log('PRIMAL PRIDE · Vegeta assists GT Goku.')
        await show({ who, art: 'strike', move: 'FINAL SHINE ASSIST', hits: [{ t: target, ...strike }] })
      }
      if (!B.closed) draw()
      return
    }
    const full = !!f.card.form, k = full ? 1.25 : 1.15
    f.transformed = 1; healHP(f, Math.round(f.max * (full ? .3 : .15)))
    f.pwr = Math.round(f.pwr * k); f.ki = Math.round(f.ki * k); f.def = Math.round(f.def * k); f.burnT = 0; f.frozen = 0
    side.gauge = Math.min(GAUGE_MAX, side.gauge + (full ? 30 : 15)); if (who === 'you') side.skip = 0; side.ki = Math.min(KI_MAX, side.ki + 2)
    if (full && f.card.form.turns) { f.s7pre = { card: f.card, pe: f.pe, key: f.key }; f.s7formEnd = (side.pveTurns || 0) + f.card.form.turns }
    if (full && f.card.form.pas) { f.pe = { ...f.card.form.pas.e }; f.s7teamOk = undefined
      f.card = { ...f.card, url: f.card.form.url, ver: f.card.form.name, mv: f.card.form.mv, fy: f.card.form.fy ?? f.card.fy, kit: f.card.form.kit || f.card.kit, id: f.card.id + '_form', key: f.card.key + '#form', pas: f.card.form.pas }; f.key = f.card.key }
    else if (full) { const e = { ...(f.pe || {}) }; for (const x of ['dmg', 'dodge', 'dr', 'regen', 'teamHeal', 'spec', 'strikeBoost', 'exec', 'aoeBoost', 'crit', 'ultBoost']) if (typeof e[x] === 'number') e[x] = Math.round(e[x] * 1.5); f.pe = e
      f.card = { ...f.card, url: f.card.form.url, ver: f.card.form.name, mv: f.card.form.mv, fy: f.card.form.fy ?? f.card.fy, id: f.card.id + '_form', key: f.card.key + '#form', pas: f.card.pas ? { ...f.card.pas, e } : f.card.pas }; f.key = f.card.key }
    else f.aura = 1
    if (full) s7onForm(f, side)
    const name = full ? f.card.form.name : 'POWER UP'
    highlight(who, f.card.name + (full ? ' transformed into ' + name : ' powered up') + '.', 80)
    log(`${f.card.name} ${full ? 'transforms: ' + name : 'powers up'}!`)
    await transformFX(who, full ? '#ffcc00' : '#ffd96a', name, f.card.name, (who === 'you' ? '' : 'ENEMY · ') + (full ? 'TRANSFORMATION' : 'POWER UP'))
    if (!B.closed) draw()
  }
  // REVIVAL cut-in: the old form cracks and goes dark, a pillar of light, the new form bursts out
  async function revivalCheck() { for (const sd of [B.you, B.ai]) for (const f of sd.team) if (f.s7revPending) { f.s7revPending = 0; if (!S7NOULT()) await s7RevivalFX(f) } }
  async function show(ev) {
    await revivalCheck(); if (B.over || B.closed) return
    lockDzHp()
    if (ev.before) { await show(ev.before); if (B.over || B.closed) return }
    if (ev.swap) { log('Enemy switched fighters'); sfx('bswitch'); draw(); await wait(500); return }
    const side = ev.who, other = side === 'you' ? 'ai' : 'you'
    const atk = $a(`.ar-side.${side} .ar-active`)
    if (mission && side === 'you' && ev.hits.some(hit => hit.hpDamage > 0)) objectiveHitAt = B.turn
    if (stage.encounter === 'ifrit' && side === 'ai') {
      const sanji = act(B.you)
      if (!sanji.ko && !sanji.ifritIgnited && sanji.hp <= sanji.max / 2) {
        sanji.ifritIgnited = true
        log('IFRIT JAMBE · Sanji now deals 35% more damage.')
        turnBanner('IFRIT IGNITES', true)
      }
    }
    if (stage.chapterRule === 'crew' && side === 'you' && ev.hits.some(hit => hit.usedOpening)) {
      const active = act(B.you)
      active.shieldHp = Math.max(active.shieldHp, Math.round(active.max * .15))
      log('STRAW HAT FOLLOW-UP · Another boat crosses.')
    }
    if (stage.chapterRule === 'open-guard' && side === 'you' && ev.hits.some(hit => hit.piercedGuard && hit.dmg > 0)) {
      B.you.raidOpening = true
      log('RAID OPENING · Guard broken.')
    }
    if (stage.chapterRule === 'open-survive' && side === 'ai' && ev.art === 'ultimate' &&
        ev.hits.some(hit => hit.hpDamage > 0 && !hit.t.ko)) {
      B.you.raidOpening = true
      log('RAID OPENING · You survived the Ultimate.')
    }
    if (stage.rival === 'overload' && side === 'ai' && ev.overloadSpent &&
        ev.hits.some(hit => hit.hpDamage > 0 && !hit.t.ko)) B.overloadSurvived = true
    if (stage.rival && side === 'you' && act(B.ai).ko) {
      const lead = act(B.you)
      B.rivalMastered = {
        prayer: lead.card.id === stage.rivalrySetup?.lead && ev.prayerSpent === 3,
        flame: lead.card.id === 'zoro_asura' && ev.art === 'ultimate' && !act(B.ai).rivalFlame,
        overload: lead.card.id === 'all_might_united_states_smash' && ev.art === 'ultimate' && B.overloadSurvived,
        baryon: (lead.card.baseId || lead.card.id) === stage.rivalrySetup?.lead && B.turn <= 2,
      }[stage.rival]
    }
    if (ev.tactic) { log(`${act(B[side]).card.name} · ${ARTS[ev.art].name}`); floatTag(atk, ev.tactic, 'adv'); sfx(ev.art === 'heal' ? 'heal' : 'bguard'); await wait(450); draw(); return }
    const target = act(B.ai)
    if (finishAfterWork && !crossingOpen && target.hp <= Math.ceil(target.max * .35)) {
      crossingOpen = true
      log('CROSSING OPEN · Send the last two groups through.')
    }
    const objectiveHP = operation?.kind === 'threshold' ? operation.count : stage.encounter === 'spar' ? .5 : stage.encounter === 'ring-out' ? .25 : 0
    if (side === 'you' && objectiveHP && target === B.ai.team[0] &&
        target.hp <= target.max * objectiveHP && !act(B.you).ko) {
      log(operation?.kind === 'threshold' ? 'OBJECTIVE COMPLETE · The opponent backs off.' : stage.encounter === 'ring-out' ? 'RING OUT · The passage is clear.' : 'SPAR WON · The opponent stands down.')
      await wait(450)
      return end(true)
    }
    if (!mission && !stage.rival && ev.hits.length && !ev.rivalHakai && !unwritten(act(B.ai)) && side === 'ai' && (ev.art === 'special' || ev.art === 'ultimate')) await maybeClash(ev)
    else if (!mission && !stage.rival && !unwritten(act(B.you)) && ev.hits.length && side === 'you' && ev.art === 'ultimate') await aiClash(ev)
    if (ev.guard) { log(`${act(B[side]).card.name} braces · ${ev.move || 'GUARD'}`); sfx('bguard'); atk.classList.add('guarding'); await wait(450); atk.classList.remove('guarding'); draw(); return }
    const big = ev.art === 'special' || ev.art === 'ultimate' || ev.art === 'burst', A = act(B[side]), col = tcol(A.card)
    if (ev.shieldsBroken) highlight(side, A.card.name + ' used Galaxy Impact and broke ' + ev.shieldsBroken + (ev.shieldsBroken === 1 ? ' enemy shield.' : ' enemy shields.'), 95)
    else {
      const damage = ev.hits.reduce((sum, hit) => sum + (hit.dmg || 0), 0)
      if (damage > 0 && (big || ev.hits.some(hit => hit.crit))) {
        const move = ev.art === 'ultimate' ? ev.ult : ev.move || ARTS[ev.art].name
        highlight(side, A.card.name + ' dealt ' + Math.round(damage).toLocaleString() + ' damage with ' + move + '.', 35 + Math.min(38, damage / 100))
      }
    }
    const tgtEl = $a(`.ar-side.${other} .ar-active`)
    log(big ? `${ev.art === 'ultimate' ? ev.ult + ' · ' : ''}${ev.move}` : `${A.card.name} · ${ev.move || ARTS[ev.art].name}`)
    if (ev.chain > 1 || ev.combo) chainPop(side, ev.chain, ev.combo)
    // 1) the attacker card pops up and spins
    atk.style.setProperty('--ac', col)
    const [tx, ty] = ctr(tgtEl), [ax, ay] = ctr(atk)
    // 1) wind-up: specials/ultimates gather energy into the card first
    if (ev.art === 'ultimate') { ov.classList.add('ult'); sfx('bcharge'); atk.classList.add('charging'); FXC.gather(ax, ay, col, .7, 34); FXC.screen(col, .22, .6); if (ev.awakened && !(S7 && hasSuper(A.card))) { await NU_awakenCut(A.card, ev, col); FXC.rays(ax, ay, col, 24, 1100, 1.8); FXC.screen('#ffffff', .6, .4) } else if (!window.__SIM && ('MX'.includes(A.card.r) || (S7 && hasSuper(A.card)))) { if (hasSuper(A.card)) await NU_superCut(A.card, ev.move, col, side === 'ai', ((ev.hits && ev.hits[0] && ev.hits[0].t) || act(side === 'ai' ? B.you : B.ai)).card, (ev.hits || []).reduce((n, x) => n + (x.hpDamage ?? x.dmg ?? 0), 0), sfx, !!(ev.hits && ev.hits[0] && ev.hits[0].t && ev.hits[0].t.hp <= 0)); else await NU_ultraCut(A.card, ev.move, col, side === 'ai') } else { cutin(A.card, ev.move, side === 'ai' ? 'ENEMY' : 'ULTIMATE', col, true, ev.ult); await wait(1350) } }
    else if (big) { sfx('bcharge'); atk.classList.add('charging'); FXC.gather(ax, ay, col, .55, 24); cutin(A.card, ev.move, side === 'ai' ? 'ENEMY' : 'SPECIAL', col); await wait(1000) }
    // 2) the card itself dashes into the target and slams it
    const reach = ev.art === 'blast' ? .42 : .82
    atk.style.setProperty('--dx', ((tx - ax) * reach) + 'px'); atk.style.setProperty('--dy', ((ty - ay) * reach) + 'px')
    atk.classList.remove('dash', 'dashbig', 'charging'); void atk.offsetWidth; atk.classList.add(big ? 'dashbig' : 'dash')
    await wait(big ? 260 : 200)
    sfx(ev.art === 'strike' ? 'bhit' : ev.art === 'blast' ? 'bblast' : 'bimpact', ev.art === 'ultimate')
    if (ev.art === 'ultimate') { ov.classList.remove('iframe'); void ov.offsetWidth; ov.classList.add('iframe'); setTimeout(() => ov.classList.remove('iframe'), 90) }
    if (big) { ov.classList.remove('punch'); void ov.offsetWidth; ov.classList.add('punch'); setTimeout(() => ov.classList.remove('punch'), 420); FXC.screen('#ffffff', ev.art === 'ultimate' ? .35 : .18, .25) }
    setTimeout(() => atk.classList.remove('dash', 'dashbig'), 700)
    ST3 && ST3.hit(other, big)
    const impacted = ev.hits.some(hit => hit.dmg > 0)
    if (impacted) shake(ev.art === 'ultimate' ? 3 : big ? 2 : 1); if (big && impacted) { ov.classList.remove('hitstop'); void ov.offsetWidth; ov.classList.add('hitstop'); setTimeout(() => ov.classList.remove('hitstop'), 160) }
    for (const x of ev.hits) {
      const isActive = x.t === act(B[other])
      const tgt = isActive ? tgtEl : $a(`.ar-side.${other} .ar-bench`)
      if (!(x.dmg > 0)) {
        if (x.miss || x.hpDamage === 0) floatTag(tgt, x.miss || 'NO HP DAMAGE', 'weak')
        continue
      }
      tgt.classList.remove('hurt'); void tgt.offsetWidth; tgt.classList.add('hurt')
      const impact = h('i', 'battle-impact ' + (big ? 'signature' : ev.art === 'blast' ? 'energy' : 'strike'))
      impact.setAttribute('aria-hidden', 'true')
      const targetBounds = tgt.getBoundingClientRect()
      impact.style.left = (targetBounds.left + targetBounds.width / 2) + 'px'
      impact.style.top = (targetBounds.top + targetBounds.height / 2) + 'px'
      impact.style.setProperty('--impact-color', x.crit ? '#ffbd6a' : col)
      FX().append(impact)
      setTimeout(() => impact.remove(), 520)
      { const [hx, hy] = ctr(tgt); FXC.hit(hx, hy, x.crit ? '#ff5a6a' : big ? '#ffc840' : col, !isActive ? .7 : ev.art === 'ultimate' ? 2.3 : big ? 1.6 : ev.art === 'blast' ? 1.15 : .9) }
      const n = document.createElement('div'); n.className = 'dmg' + (x.crit ? ' crit' : '') + (big ? ' big' : '') + (x.mu > 1 ? ' adv' : ''); n.innerHTML = (x.crit ? '<small>CRITICAL!</small>' : '') + `<b>${(x.hpDamage ?? x.dmg).toLocaleString()}</b>` + (() => { const why = []; if (x.mu > 1) why.push('ADVANTAGE'); else if (x.mu < 1) why.push('RESISTED'); const tdr = (PE(x.t || {card:{}}) || {}).dr; if (isActive && tdr >= 10) why.push('-' + Math.round(tdr) + '% DR'); return why.length ? '<em>' + why.join(' · ') + '</em>' : '' })(); if (x.crit || big) { const st = ov.querySelector('.ar-stage') || ov; st.classList.remove('shake', 'shake2'); void st.offsetWidth; st.classList.add(ev.art === 'ultimate' || (x.crit && big) ? 'shake2' : 'shake') }; if (x.crit) { const fl = document.createElement('div'); fl.className = 'critflash'; ov.append(fl); setTimeout(() => fl.remove(), 260) } n.style.animationDelay = (ev.hits.indexOf(x) * .09) + 's'
      const r = tgt.getBoundingClientRect(); n.style.left = (r.left + r.width / 2) + 'px'; n.style.top = (r.top + r.height * .35) + 'px'
      ov.append(n); setTimeout(() => n.remove(), 1100)
      if (isActive && x.crit) { floatTag(tgt, 'CRITICAL!', 'crit'); sfx('crit') }
      else if (isActive && x.blocked) floatTag(tgt, 'GUARDED', 'weak')
      else if (isActive && x.piercedGuard) floatTag(tgt, 'GUARD PIERCED', 'adv')
      else if (isActive && x.mu > 1) floatTag(tgt, 'SUPER EFFECTIVE', 'adv')
      else if (isActive && x.mu < 1) floatTag(tgt, 'RESISTED', 'weak')
    }
    if (ev.rally) floatTag(atk, 'TEAM HEALED 20%', 'adv')
    if (ev.fort) floatTag(atk, 'FORTRESS · -30% DMG', 'adv')
    if (ev.kit && ev.kit.length) if (S7) ev.kit.forEach(k => floatTag(atk, k, 'kit')); else { const [kx, ky] = ctr(atk); const t = document.createElement('div'); t.className = 'ftag kit'; t.textContent = ev.kit.join('  ·  '); t.style.left = kx + 'px'; t.style.top = (ky - 90) + 'px'; FX().append(t); setTimeout(() => t.remove(), 1500) }
    flushPas()
    ov.classList.remove('ult')
    draw(); await wait(big ? 650 : 420)
    if (S7 && ev.hits.some(x => x.dmg > 0)) await wait(380) // let the HP bar finish draining before anything else happens
    // knockouts
    const foe = B[other]
    if (stage.rivalry && ev.ult === 'FINAL EXPLOSION' && side === 'you' && act(foe).ko) B.finalExplosionKO = true
    if (act(foe).ko) {
      highlight(side, act(foe).card.name + ' was knocked out.', alive(foe).length ? 76 : 92)
      sfx('bko'); shake(3); { const [kx, ky] = ctr(tgtEl); FXC.ko(kx, ky) } ST3 && ST3.ko(other); log(`${act(foe).card.name} is knocked out!`)
      $a(`.ar-side.${other} .ar-active`).classList.add('kod'); { const k = document.createElement('div'); k.className = 'bc-ko ' + other; const left = alive(foe).length; k.innerHTML = S7 ? `<i class="ko-por" style="background-image:url('${act(foe).card.url}')"></i><em>${other === 'you' ? 'YOUR FIGHTER IS DOWN' : 'ENEMY DEFEATED'}</em><b>K.O.</b><small>${act(foe).card.name}</small><span class="ko-left">${left ? left + ' ' + (other === 'you' ? (left > 1 ? 'FIGHTERS' : 'FIGHTER') : (left > 1 ? 'ENEMIES' : 'ENEMY')) + ' LEFT' : 'NONE LEFT'}</span>` : `<b>K.O.</b><small>${act(foe).card.name}</small>`; ov.append(k); ov.classList.add('slowmo', 'ko-' + other); setTimeout(() => { k.remove(); ov.classList.remove('slowmo', 'ko-' + other) }, S7 ? 2300 : 1500) } await wait(S7 ? 2000 : 1200); $a(`.ar-side.${other} .ar-active`).classList.remove('kod')
      if (!nextAlive(foe)) {
        if (other !== 'ai' || (finishAfterWork && steps >= operation.count) || !['hold', 'work'].includes(operation?.kind)) return end(other === 'ai')
        const threat = act(foe)
        threat.ko = false
        threat.hp = Math.max(1, Math.round(threat.max * .5))
        foe.skip = 1
        log('Threat suppressed · one round to make progress.')
        draw()
        return
      }
      if (other === 'you') { await pickReplacement() } else { log(`Enemy sends out ${act(foe).card.name}`); sfx('nav') }
      draw(); await wait(400)
    }
    if (ev.waveCounter && act(B[side]).ko) {
      log(act(B[side]).card.name + ' was knocked out by a counter!')
      if (!nextAlive(B[side])) return end(side === 'ai')
      draw()
    }
  }
  function pickReplacement() {
    B.you.needsReplacement = false
    const choices = B.you.team.map((f, i) => ({ f, i })).filter(({ f }) => !f.ko)
    if (!turnPve || AUTO || choices.length <= 1) { if (choices.length) setActive(B.you, choices[0].i, true); draw(); return Promise.resolve() }
    return new Promise(resolve => {
      log('Choose your replacement. Switch cooldowns are bypassed.')
      const overlay = h('div', 'pve-replacement'), box = h('section'), buttons = h('div', 'choices')
      box.append(h('h3', '', 'CHOOSE YOUR NEXT FIGHTER'))
      for (const { f, i } of choices) {
        const button = h('button', '', f.card.name + ' · ' + Math.round(f.hp / f.max * 100) + '% HP · ' + Math.round(f.pveGauge || 0) + '% ULT')
        button.onclick = () => { setActive(B.you, i, true); B.you.needsReplacement = false; overlay.remove(); draw(); resolve() }
        buttons.append(button)
      }
      box.append(buttons); overlay.append(box); ov.append(overlay)
    })
  }
  async function doArt(i) {
    if (B.busy || B.over) return
    B.busy = true; controls()
    const art = B.you.hand[i]
    const predicted = stage.chapterRule === 'forecast' && B.calledArt === art && !unwritten(act(B.you))
    B.you.courtRepeat = stage.chapterRule === 'repeat' && B.previousArt === art && !unwritten(act(B.you))
    const ev = playArt(B, 'you', i)
    B.you.courtRepeat = false
    if (ev && ATTACK_ARTS.includes(art)) B.previousArt = art
    if (ev && predicted) {
      B.calledArt = null
      B.ai.ki = Math.min(KI_MAX, B.ai.ki + 2)
      B.ai.gauge = Math.min(GAUGE_MAX, B.ai.gauge + 20)
      log('FORECAST FULFILLED · Enemy gains 2 Energy and 20% gauge.')
    }
    if (ev) { lvSend({ t: 'art', i }); await show(ev) }
    B.busy = false; if (turnPve && ev && !B.over && !B.closed && (!S7 || B.you.ki < 1)) return aiPhase(); if (!B.over) controls()
  }
  async function doSwitch(i) {
    if (turnPve && !canTurnSwitch(B.you, i)) return explainUnavailable('Switch', 'That fighter is on cooldown, or you already switched/attacked this turn.')
    if (B.busy || B.over || (B.you.switched && !B.you.conjunction) || B.you.team[i].ko) return
    const free = !turnPve && B.you.conjunction && PE(act(B.you)).conjunction
    B.you.conjunction = false
    const assist = switchFighter(B, 'you', i)
    if (stage.chapterRule === 'forecast') B.calledArt = null
    if (stage.chapterRule === 'open-switch') {
      B.you.raidOpening = true
      log('RAID OPENING · The new fighter has a clear shot.')
    }
    if (stage.chapterRule === 'relay' || stage.encounter === 'relay') {
      const ally = act(B.you)
      ally.shieldHp = Math.max(ally.shieldHp, Math.round(ally.max * .2))
      log('CROSSING REINFORCED · Incoming ally shielded.')
    }
    if (free) { act(B.you).guard = 1; B.you.gauge = Math.min(GAUGE_MAX, B.you.gauge + 15) }
    else B.you.switched = true
    lvSend({ t: 'sw', i })
    sfx('bswitch'); log(`Go, ${act(B.you).card.name}!`); draw()
    if (assist) {
      B.busy = true; controls()
      banner(assist.move, act(B[assist.who]).card.name, assist.who === 'you' ? '#22d8ff' : '#ff5335')
      await show(assist); B.busy = false; if (!B.over) controls()
    } else flushPas()
  }
  $a('.ar-fusion-tag').onclick = () => {
    if (!B.over && !B.busy && tagFusionKid(act(B.you), B.turn)) { lvSend({ t: 'fusion-tag' }); draw(); flushPas() }
  }
  $a('.ar-trans').onclick = async () => {
    const f = act(B.you)
    const next = nextTransformation(f, B.you, B.turn)
    if (B.busy || B.over) return explainUnavailable('Transform', 'Wait for your turn.')
    const ready = f.pe.partner ? canTagPartner(f, B.turn) : canTransform(f, B.you)
    if (!ready) {
      const status = $a('.ar-trans small').textContent
      return explainUnavailable(f.pe.partner ? 'Tag' : 'Transform',
        f.pe.partner ? 'This fighter has already tagged this turn.' :
        next ? [next.requirement, status].filter(Boolean).join(' · ') : 'Drop below 50% HP to transform.')
    }
    B.busy = true; controls()
    if (f.pe.partner) {
      if (tagPartner(f, B.turn, B.you)) { lvSend({ t: 'partner' }); draw(); flushPas() }
    } else { await transform(B.you, 'you'); lvSend({ t: 'tr' }) }
     B.busy = false; if (!B.over) controls() }
  async function playerMain() {
    if (B.busy || B.over) return explainUnavailable('Main Ability', 'Wait for your turn.')
    const m = s7MainState(B.you); if (!m) return
    if (!m.ready) return explainUnavailable('Main Ability', 'Ready in ' + m.left + (m.left > 1 ? ' turns.' : ' turn.'))
    s7Main(B.you); lvSend({ t: 'main' })
    const mb = ov.querySelector('.ar-side.you > .s7main'); if (mb) { mb.classList.remove('fire'); void mb.offsetWidth; mb.classList.add('fire') }
    draw(); flushPas(); controls()
  }
  async function playerUltimate(choice) {
    if (B.busy || B.over) return
    B.busy = true; controls()
    const e = ultimate(B, 'you', choice)
    if (e) { lvSend({ t: 'ult', choice }); await show(e) }
    B.busy = false
    if (turnPve && e && !B.over && !B.closed && (!S7 || B.you.ki < 1)) return aiPhase()
    if (!B.over) controls()
  }
  $a('.ar-ult').onclick = () => {
    if (ov.querySelector('.omnipotence-picker')) return
    if (B.busy || B.over) return explainUnavailable('Ultimate', 'Wait for your turn.')
    if (B.you.gauge < GAUGE_MAX) return explainUnavailable('Ultimate', 'Need ' + Math.ceil(GAUGE_MAX - B.you.gauge) + '% more Ultimate gauge.')
    if (turnPve && B.you.ki < ULT_KI) return explainUnavailable('Ultimate', 'Need ' + ULT_KI + ' ' + EN() + ' and a full personal gauge.')
    const kit = PE(act(B.you))
    if (kit.shinobi !== 14 && kit.batch !== 'star') return playerUltimate()
    const picker = document.createElement('div')
    picker.className = 'qconf omnipotence-picker'
    const box = document.createElement('div')
    box.className = 'qc-box'
    const title = document.createElement('b')
    title.textContent = kit.batch === 'star' ? 'NEW ORDER' : 'OMNIPOTENCE'
    box.append(title)
    const options = document.createElement('div')
    options.className = 'qc-b'
    options.style.flexWrap = 'wrap'
    const option = (label, run, primary) => {
      const button = document.createElement('button')
      button.className = 'btn ' + (primary ? 'gold' : 'dark')
      button.textContent = label
      button.onclick = () => { picker.remove(); run?.() }
      options.append(button)
    }
    if (kit.batch === 'star') {
      option('PROTECT · TEAM SHIELD AND GUARD', () => playerUltimate('protect'), true)
      option('SUPPRESS · SEAL AND RAISE ART COSTS', () => playerUltimate('suppress'), true)
    } else {
      option('SHINJUTSU REVERSAL', () => playerUltimate(null), true)
      if (!B.you.shinobiRestored) B.you.team.forEach((ally, i) => {
        if (ally.ko) option('RESTORE ' + ally.card.name + ' · ' + ally.card.ver, () => playerUltimate(i), true)
      })
    }
    option('CANCEL')
    box.append(options)
    picker.append(box)
    ov.append(picker)
    options.firstElementChild.focus()
  }
  const mb = $a('.ar-mute'), mdraw = () => { mb.textContent = sfxOn() ? '🔊 SOUND' : '🔇 MUTED'; mb.classList.toggle('off', !sfxOn()) }
  mb.onclick = () => { sfxOn(!sfxOn()); mdraw() }; mdraw()
  $a('.ar-end').onclick = () => endTurn()
  $a('.ar-quit').onclick = () => { if (B.over) { if (!stage.war && !stage.draft) close(); return } if (ov.querySelector('.qconf')) return; const q = document.createElement('div'); q.className = 'qconf'; q.innerHTML = '<div class="qc-box"><b>QUIT BATTLE?</b><p>You will leave this fight with no rewards.' + (stage.draft ? ' This will end your draft run.' : stage.war ? ' This lane will count as a loss.' : stage.boss ? ' Your boss attempt is not used.' : '') + '</p><div class="qc-b"><button class="btn dark">KEEP FIGHTING</button><button class="btn red">QUIT</button></div></div>'; const [k, x] = q.querySelectorAll('button'); k.onclick = () => q.remove(); x.onclick = async () => { q.remove(); if (stage.war || stage.draft) { if (!B.over) await end(false) } else close() }; ov.append(q) }
  function close({ immediate = false, route = true } = {}) {
    if (B.closed) return
    if (LV && !B.over) { lvSend({ t: "quit" }); B.over = true; try { lvUnsub && lvUnsub(); clearInterval(lvTimer) } catch { } X.ACC.pvpFinish(LV.code, LV.oppUid) }
    FXC.dispose()
    document.body.classList.remove('in-battle')
    music('menu')
    B.closed = true
    ST3?.dispose()
    if (immediate) ov.remove()
    else { ov.classList.add('out'); setTimeout(() => ov.remove(), 300) }
    // Seven Stars story stages came from the Story screen, so that is where CONTINUE belongs
    if (route) X.go(stage.s7 && /^s7-/.test(stage.id || '') ? 'story' : S7 && stage.chronicle ? 'chronicle' : S7 ? (backTo ? backTo.split('-')[0] : 'home') : stage.pvp ? 'players' : 'battle')
  }

  // safety net: nobody can sit on 0 HP without being knocked out, and a KO'd active fighter is always replaced
  function lockDzHp() { for (const f of B.ai.team) { if (!f.deadZoneEnemy || f.ko) continue; if (f.dzLow == null || f.hp < f.dzLow) f.dzLow = f.hp; if (f.hp > f.dzLow) f.hp = f.dzLow } }
  function sweepKO() { lockDzHp(); for (const [side, sd] of [['you', B.you], ['ai', B.ai]]) { for (const f of sd.team) if (!f.ko && f.hp <= 0.5) { f.hp = 0; f.ko = true } if (act(sd).ko && !nextAlive(sd)) { end(side === 'ai'); return true } }
    draw(); return false
  }
  async function aiPhase() {
    if (B.over || sweepKO()) return
    B.busy = true; controls()
    if (turnPve && B.you.needsReplacement) await pickReplacement()
    if (!carrierReady()) { log('MISSION FAILED · The marker carrier fell.'); return end(false) }
    if (deadZone && B.dzIntentTurn !== B.turn) B.dzIntent = null
    if (operation?.kind === 'hold') {
      enemyRounds++
      if (enemyRounds > operation.count) return end(true)
    }
    if (mission?.data.finale && !finishAfterWork && act(B.ai).campaignTell) {
      act(B.ai).campaignTell = false
      act(B.ai).guard = 1
      log('ECHO HOLLOW · It comes out of cover. Break its Guard.')
    }
    if ((stage.level || 1) >= 5 && canTransform(act(B.ai), B.ai)) await transform(B.ai, 'ai')
    if (!turnPve && stage.boss && B.turn >= 12 && !B.over) { log('Time up! The boss retreats.'); return end(false) }
    if (!turnPve && stage.bossAb && balance?.scoreBoss && B.turn === 6) {
      B.ai.campaignDamage *= 1.2
      B.ai.gauge = Math.min(GAUGE_MAX, B.ai.gauge + 30)
      log('BOSS ENRAGED · +20% damage and +30% Ultimate gauge.')
      turnBanner('BOSS ENRAGED', false)
    }
    if (!turnPve && stage.bossAb && B.turn % 3 === 0 && !B.over) {
      const ab = stage.bossAb, you = B.you, boss = act(B.ai)
      B.busy = true; controls(); sfx('charge', 6); shake(3); wash('#ff3b6b', true)
      cutin(boss.card, ab.name, 'BOSS SKILL', '#ff3b6b', true, ab.name); await wait(1300)
      if (ab.id === 'aoe') { for (const f of you.team) if (!f.ko) f.hp = Math.max(1, f.hp - Math.round(f.max * .12)); log(`${ab.name}! Your whole team takes 12% damage.`) }
      else if (ab.id === 'stun') { you.skip = 1; log(`${ab.name}! ${act(you).card.name} is stunned and loses the next turn.`) }
      else if (ab.id === 'burn') { for (const f of you.team) if (!f.ko) { f.burn = 5; f.burnT = 3 } log(`${ab.name}! Your team is burning.`) }
      else if (ab.id === 'drain') { you.ki = Math.max(0, you.ki - 3); you.gauge = Math.max(0, you.gauge - 30); log(`${ab.name}! You lose 3 Energy and Ultimate charge.`) }
      else if (ab.id === 'solarkame') { const g = !!act(you).guard; for (const f of you.team) if (!f.ko) f.hp = Math.max(1, f.hp - Math.round(f.max * (g ? .12 : .28))); log(g ? `${ab.name}! Guarded: your team takes 12%.` : `${ab.name}! Your whole team takes 28%!`); FXC.screen('#ffd23a', .5, .6) }
      else if (ab.id === 'possess') { if (act(you).guard) log(`${ab.name}! You Guarded and resisted.`); else { you.ki = Math.max(0, you.ki - 3); log(`${ab.name}! Baby drains 3 Energy.`) } }
      else if (ab.id === 'adolla') { if (act(you).guard) log(`${ab.name}! You Guarded and broke the link.`); else { you.ki = Math.max(0, you.ki - 3); log(`${ab.name}! You lose 3 Energy.`) } }
      else if (ab.id === 'shrine') { const g = !!act(you).guard; for (const f of you.team) if (!f.ko) f.hp = Math.max(1, f.hp - Math.round(f.max * (g ? .12 : .3))); log(g ? `${ab.name}! Guarded: your team takes 12%.` : `${ab.name}! Your whole team is cut for 30%!`); FXC.screen('#ff2a5a', .5, .6) }
      else if (ab.id === 'deathnote') { if (act(you).guard) log(`${ab.name}! You Guarded and the name was never finished.`); else { const t = you.team.filter(f => !f.ko).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (t && you.team.filter(f => !f.ko).length > 1) { t.hp = 0; t.ko = true; log(`${ab.name}! ${t.card.name}’s name was written.`) } else if (t) { t.hp = Math.max(1, Math.round(t.hp * .5)); log(`${ab.name}! The pen slips.`) } } FXC.screen('#ff2a2a', .5, .6) }
      else if (ab.id === 'futuresight') { if (act(you).guard) log(`${ab.name}! You Guarded and broke his prediction.`); else { you.skip = 1; boss.pe = { ...(boss.pe || {}), dmg: ((boss.pe || {}).dmg || 0) + 8 }; log(`${ab.name}! He saw it coming. You lose the next turn.`) } }
      else if (ab.id === 'enchant') { if (act(you).guard) log(`${ab.name}! You Guarded the enchantment.`); else { you.ki = Math.max(0, you.ki - 2); for (const f of you.team) if (!f.ko) f.hp = Math.max(1, f.hp - Math.round(f.max * .15)); log(`${ab.name}! Your team loses 15% HP and 2 Energy.`) } }
      else if (ab.id === 'dragonroar') { const g = !!act(you).guard; for (const f of you.team) if (!f.ko) f.hp = Math.max(1, f.hp - Math.round(f.max * (g ? .14 : .32))); log(g ? `${ab.name}! Guarded: your team takes 14%.` : `${ab.name}! Your whole team takes 32%.`) }
      else if (ab.id === 'gmax') { const g = !!act(you).guard; for (const f of you.team) if (!f.ko) { f.hp = Math.max(1, f.hp - Math.round(f.max * (g ? .1 : .2))); if (!g) { f.burn = 6; f.burnT = 3 } } log(g ? `${ab.name}! Guarded: your team takes 10%.` : `${ab.name}! Your team takes 20% and burns.`) }
      else if (ab.id === 'powerimpact') { const g = !!act(you).guard, t = act(you); if (t && !t.ko) t.hp = Math.max(1, t.hp - Math.round(t.max * (g ? .1 : .35))); log(g ? `${ab.name}! Guarded: ${t.card.name} takes 10%.` : `${ab.name}! ${t.card.name} takes 35%.`) }
      else if (ab.id === 'magma') { if (act(you).guard) log(`${ab.name}! You Guarded the magma.`); else { for (const f of you.team) if (!f.ko) { f.burn = 6; f.burnT = 3 } log(`${ab.name}! Your whole team is burning.`) } }
      else if (ab.id === 'illusion') { if (act(you).guard) log(`${ab.name}! You Guarded and saw through the illusion.`); else { you.ki = Math.max(0, you.ki - 3); log(`${ab.name}! The illusion drains 3 Energy.`) } }
      else if (ab.id === 'beastrage') { boss.pe = { ...(boss.pe || {}), dmg: ((boss.pe || {}).dmg || 0) + 15 }; log(`${ab.name}! ${boss.card.name} gains +15% damage.`) }
      else if (ab.id === 'quirksteal') { if (act(you).guard) log(`${ab.name}! You Guarded and kept your Ultimate.`); else { const t = Math.min(40, you.gauge); you.gauge -= t; B.ai.gauge = Math.min(GAUGE_MAX, B.ai.gauge + t); log(`${ab.name}! ${boss.card.name} steals ${t}% of your Ultimate.`) } }
      else if (ab.id === 'demonback') { boss.pe = { ...(boss.pe || {}), dmg: ((boss.pe || {}).dmg || 0) + 20, pierce: 1 }; log(`${ab.name}! ${boss.card.name} gains +20% damage and ignores Guard.`) }
      else if (ab.id === 'tbb') { const g = !!act(you).guard, a0 = act(you); for (const f of you.team) if (!f.ko && f !== a0) f.hp = Math.max(1, f.hp - Math.round(f.max * (g ? .18 : .35))); log(g ? `${ab.name}! Guarded: your bench takes 18%.` : `${ab.name}! Your bench takes 35% damage!`); FXC.screen('#ff7a1a', .5, .6) }
      else if (ab.id === 'kamui') { if (act(you).guard) log(`${ab.name}! You Guarded and stayed in the fight.`); else { you.skip = 1; log(`${ab.name}! ${act(you).card.name} is pulled into another dimension and loses the next turn.`) } }
      else if (ab.id === 'deathball') { const g = !!act(you).guard; for (const f of you.team) if (!f.ko) f.hp = Math.max(1, f.hp - Math.round(f.max * (g ? .12 : .3))); log(g ? `${ab.name}! You Guarded: your team takes 12% damage.` : `${ab.name}! No Guard: your whole team takes 30% damage!`); FXC.screen('#ff4fd8', .5, .6) }
      else if (ab.id === 'rage') { boss.pwr = Math.round(boss.pwr * 1.15); boss.ki = Math.round(boss.ki * 1.15); log(`${ab.name}! The boss powers up: +15% damage.`) }
      { const [x, y] = ctr($a('.ar-side.you .ar-active')); FXC.hit(x, y, '#ff3b6b', 2) }
      draw(); await wait(1100)
    }
    B.busy = true; controls()
    B.you.izaSnap = B.you.team.map(f => [f.hp, f.ko]); B.ai.izaSnap = B.ai.team.map(f => [f.hp, f.ko])
    const s = B.ai; s.ki = Math.min(KI_MAX, s.ki + (turnPve && !s.pveTurns ? 0 : turnPve ? (S7 ? 3 : 1) : KI_PER_TURN) + (S7 ? 0 : s.kiBonus || 0)); refill(s); s.switched = false; if (!turnPve) s.seq = []; startTurn(s); if (B.over) return; act(B.you).fort = 0
    if (deadZone && s.dzSkippedTurn === B.turn - 1 && (s.skip || act(s).frozen)) {
      s.skip = 0
      act(s).frozen = 0
      log('ENEMY RECOVERS · Cannot be stopped two rounds in a row.')
    }
    if (!unwritten(act(s)) && (s.skip || act(s).frozen)) { if (deadZone) s.dzSkippedTurn = B.turn; s.skip = 0; act(s).frozen = 0; log('Enemy loses its turn!'); turnBanner('TIME STOPPED', false); await wait(900); B.turn++; const y = B.you; y.ki = Math.min(KI_MAX, y.ki + (turnPve ? 1 : KI_PER_TURN)); refill(y); y.switched = false; if (!turnPve) y.seq = []; startTurn(y); if (B.over) return; if (turnPve && B.you.needsReplacement) await pickReplacement(); if (operation?.kind === 'hold' && enemyRounds >= operation.count) return end(true); B.busy = false; log('Your turn'); turnBanner('YOUR TURN', true); draw(); if (AUTO) autoTurn(); return }
    if (stage.chapterRule === 'open-guard' || stage.encounter === 'break-guard') act(s).guard = 1
    if (stage.encounter === 'pressure' && B.turn % 2 === 0) {
      s.gauge = Math.min(GAUGE_MAX, s.gauge + 40)
      log('PRESSURE · The enemy gains 40% Ultimate gauge.')
    }
    if (stage.encounter === 'hold-out' && B.turn % 2 === 0) s.gauge = Math.min(GAUGE_MAX, s.gauge + 30)
    if (stage.encounter === 'absorb' && S7 && B.turn >= 3 && !B.absorbDone && !act(s).ko) { // Majin Buu absorbs a benched fighter; beating the absorber frees them
      const vic = B.you.team.find((f, i) => i !== B.you.active && !f.ko)
      if (vic) { B.absorbDone = 1; vic.absorbHp = vic.hp; vic.ko = true; vic.absorbed = true; const host = act(s); host.absorbHost = vic; s7addBuff(host, { dmg: 25, dr: 15, t: 99 }); pasNote(host, 'ABSORBED ' + vic.card.name.toUpperCase() + ' · +25% DMG'); log(host.card.name + ' absorbs ' + vic.card.name + '! Beat him to break them free.'); turnBanner('ABSORPTION', false); await wait(900) }
    }
    if ((stage.chapterRule === 'emperor-cover' || stage.encounter === 'duet') && alive(s).length > 1) {
      const active = act(s)
      active.shieldHp = Math.max(active.shieldHp, Math.round(active.max * .12))
      log('PARTNER COVER · The enemy lead is shielded.')
    }
    if (stage.chapterRule === 'open-survive' && !B.you.raidOpening && B.turn % 3 === 0) s.gauge = GAUGE_MAX
    if (stage.chapterRule === 'transfer' && act(s).card.id === 'all_for_one_quirk_overload') {
      if (!act(s).frozen) { act(s).rage = Math.min(45, (act(s).rage || 0) + 15); log('QUIRK TRANSFER · All For One gains damage.') }
    }
    if (stage.chapterRule === 'reversal' && act(s).card.id === 'shibai') {
      const restore = !s.shinobiRestored && s.team.some(f => f.ko)
      if (restore || B.turn % 3 === 0) {
        s.gauge = GAUGE_MAX
        const ev = ultimate(B, 'ai', restore ? undefined : null)
        if (ev) await show(ev)
        if (B.over) return
      }
    }
    if (stage.rival === 'overload' && act(s).quirkCharged) s.gauge = GAUGE_MAX
    log('Enemy turn'); turnBanner('ENEMY TURN', false); draw(); await wait(800)
    if (stage.rivalry) {
      const boss = act(B.ai), phase = hakaiStep(boss, B.turn)
      if (phase === 'warn') {
        log('Toppo is charging Hakai. It lands on enemy turn ' + boss.hakaiAt + '.')
        highlight('ai', 'Toppo began charging Hakai.', 85)
      }
      if (phase === 'fire') {
        const target = act(B.you)
        if (turnPve) s.pveActed = true
        const strike = hit(boss, target, stage.id === 'mastery' ? 1050 : 850, boss.ki, false, B.ai, B.you, 'special', false)
        if (!target.ko) B.hakaiSurvived = true
        highlight('ai', 'Toppo fired Hakai. ' + target.card.name + (target.ko ? ' was knocked out.' : ' survived.'), 96)
        await show({ who: 'ai', art: 'special', move: 'HAKAI', rivalHakai: true, hits: [{ t: target, ...strike }] })
        if (B.over) return
      }
      draw()
    }
    autoTagPartner(act(B.ai), B.turn)
    flushPas()
    if (deadZone) {
      const lateTurns = Math.max(0, B.turn - 4)
      const escalating = newGen ? Math.min(.25, lateTurns * .05) : Math.min(.48, lateTurns * .08)
      const intent = B.dzIntent
      const punished = newGen && intent
        ? newGenFailed(intent, act(B.you), (B.you.switchSerial || 0) !== intent.switchSerial)
        : deadZonePunishment(intent, act(B.you), act(B.ai))
      if (newGen && intent && !punished) {
        s.gauge = Math.max(0, s.gauge - 25)
        log('OPENING · Enemy loses 25% Ultimate gauge and hits softer this round.')
      }
      B.dzIntent = null
      if (newGen) s.newGenPunished = !!punished
      s.campaignDamage = balance.damage * (1 + escalating + (punished ? (newGen ? .28 : .5) : newGen && intent ? -.22 : 0))
      if (punished) {
        if (newGen && stage.newGen === 4) B.you.ki = Math.max(0, B.you.ki - 2)
        s.gauge = Math.min(GAUGE_MAX, s.gauge + 35)
        s.ki = Math.min(KI_MAX, s.ki + 2)
        log('PUNISHED · Enemy gains 35% Ultimate gauge, 2 Energy and extra damage this turn.')
        highlight('ai', 'The boss punished a missed warning.', 75)
      }
      if (B.turn === 5) log('ENRAGED · Enemy damage climbs each round.')
    }
    for (const ev of aiTurn(B, stage.mode === 'ranked' && (stage.rating || 0) >= 80 ? 5 : stage.level)) { if (B.over) return; await show(ev); if (B.over) return }
    const stomp = !turnPve && apeStomp('ai')
    if (stomp) { await show(stomp); if (B.over || B.closed) return }
    if (operation?.kind === 'hold' && enemyRounds >= operation.count) {
      if (!sweepKO()) return end(true)
      return
    }
    if (stage.encounter === 'hold-out' && B.turn >= 3 && !sweepKO()) {
      log('HOLDOUT COMPLETE · You bought enough time.')
      return end(true)
    }
    if (!unwritten(act(B.you)) && (B.you.skip || act(B.you).frozen)) { B.you.skip = 0; act(B.you).frozen = 0; log('You lose your turn!'); turnBanner('TIME STOPPED', true); await wait(900); B.turn++; if (turnPve) beginTurnSide(B.you); return aiPhase() }
    B.turn++
    if (B.over || sweepKO()) return
    const y = B.you; y.ki = Math.min(KI_MAX, y.ki + (turnPve ? (S7 ? 3 : 1) : KI_PER_TURN) + (S7 ? 0 : y.kiBonus || 0)); refill(y); y.switched = false; if (!turnPve) y.seq = []; startTurn(y); if (B.over) return; act(B.ai).fort = 0
    if (await chronTurn()) return
    if (turnPve && B.you.needsReplacement) await pickReplacement()
    B.busy = false; log('Your turn'); turnBanner('YOUR TURN', true); sfx('bturn'); draw(); flushPas(); if (AUTO) autoTurn()
  }
  function apeStomp(who) {
    const me = B[who], foe = B[who === 'you' ? 'ai' : 'you'], goku = act(me)
    if (gtForm(goku) !== 4 || goku.gtRage < 3 || goku.gtRemembered || goku.ko || act(foe).ko || (me.turnPve && me.pveActed)) return null
    if (me.turnPve) me.pveActed = true
    goku.gtRage = 0
    goku.hp = Math.max(1, goku.hp - Math.round(goku.max * .1))
    me.reworkAction = (me.reworkAction || 0) + 1
    const hits = alive(foe).map(target => ({
      t: target, ...hit(goku, target, target === act(foe) ? 520 : 160, goku.pwr, false, me, foe, 'strike', false, { area: true }),
    }))
    return { who, art: 'strike', move: 'RAMPAGING STOMP', hits }
  }
  async function endTurn() {
    if (B.busy || B.over) return
    ov.querySelector('.omnipotence-picker')?.remove()
    const stomp = (!turnPve || !B.you.pveActed) && apeStomp('you')
    if (stomp) {
      B.busy = true
      controls()
      lvSend({ t: 'ape-stomp' })
      await show(stomp)
      if (B.over || B.closed) return
      B.busy = false
    }
    if (LV) { lvSend({ t: 'end' }); return remotePhase() }
    await aiPhase()
  }
  // ================= LIVE PVP =================
  const LQ = []; let lvWake = null, lvN = 0, lvLast = Date.now(), lvFirstRemote = !!LV && !youFirst, lvMyTurnAt = 0, lvUnsub = null, lvTimer = null
  const SIDE_KEYS = ['batchRewrites', 'batchResolveUntil', 'batchOrder', 'batchMemory', 'fcCaptainCombo', 'ftWendySaved', 'ftTwinTurn', 'antithesisUsed', 'switchSerial', 'teamDmg', 'shinobiRestored', 'kuramaTarget', 'chosoSaved', 'chainReward', 'conjunction', 'reworkAction', 'hypnosisTurn', 'hypnosisAction', 'waveAttacked', 'waveBasic', 'wavePrevious', 'waveRead', 'waveBrief', 'waveParasite', 'formTurn', 'lastActive', 'flameTarget', 'active', 'ki', 'gauge', 'hand', 'pile', 'seq', 'switched', 'skip', 'chargeNext', 'ultTurn', 'rngS', 'kiBonus', 'confiscated']
  const serF = f => { const o = {}; for (const k in f) { if (k === 'card' && !f.transformed && !f.baseForm) continue; const v = f[k]; if (typeof v !== 'function') o[k] = v } return o }
  const serS = sd => { const o = { team: sd.team.map(serF) }; for (const k of SIDE_KEYS) o[k] = sd[k]; return o }
  const lvSnap = () => { const H = LV.role === 'h' ? B.you : B.ai, G = H === B.you ? B.ai : B.you; return JSON.parse(JSON.stringify({ h: serS(H), g: serS(G), turn: B.turn })) }
  function lvApply(sn) { if (!sn) return; const H = LV.role === 'h' ? B.you : B.ai, G = H === B.you ? B.ai : B.you
    for (const [sd, o] of [[H, sn.h], [G, sn.g]]) { if (!o) continue; for (const k of SIDE_KEYS) sd[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; o.team.forEach((st, i) => { const f = sd.team[i]; if (!f) return; for (const k in st) f[k] = st[k] }) }
    if (sn.turn != null) B.turn = sn.turn }
  function lvSend(a) { if (!LV) return; lvN++; let sn = null; try { sn = lvSnap() } catch (e) { console.warn('snap', e) } X.ACC.pvpSend(LV.code, LV.role, lvN, { ...a, sn }).catch(e => console.warn('pvp send', e)) }
  if (LV) window.__LVB = B
  try { if (S7 && localStorage.getItem('s7-dev') === 'on') window.__s7dev = { B, fighter, draw: () => draw() } } catch {}
  if (LV) { lvUnsub = X.ACC.pvpMoves(LV.code, m => { if (m.by === LV.me) return; LQ.push(m.a); lvLast = Date.now(); if (lvWake) lvWake() })
    lvTimer = setInterval(() => { if (B.over) return clearInterval(lvTimer); const el = ov.querySelector('.pvp-clock'); if (!el) return
      if (!B.busy && lvMyTurnAt) { const left = Math.max(0, 45 - Math.floor((Date.now() - lvMyTurnAt) / 1000)); el.textContent = '⏱ ' + left + 's'; el.classList.toggle('low', left <= 10); if (left === 0) { lvMyTurnAt = 0; endTurn() } }
      else { const idle = Math.floor((Date.now() - lvLast) / 1000); el.textContent = idle > 50 ? '⏳ ' + (90 - idle) + 's' : '⏳ ' + LV.oppName; el.classList.toggle('low', idle > 50); if (idle >= 90 && !lvMyTurnAt) { log(LV.oppName + ' disconnected. You win!'); end(true) } } }, 500) }
  const myTurnStart = () => { if (LV) { lvMyTurnAt = Date.now(); lvLast = Date.now() } }
  async function lvNext() { for (;;) { if (B.over) return null; if (LQ.length) return LQ.shift(); await new Promise(res => { lvWake = res; setTimeout(res, 1000) }); lvWake = null } }
  async function remoteSwitch(i, sn) {
    const s = B.ai; if (s.switched || !s.team[i] || s.team[i].ko) return
    const assist = switchFighter(B, 'ai', i)
    s.switched = true; sfx('bswitch'); log(`${LV.oppName} sends in ${act(s).card.name}!`)
    lvApply(sn); draw()
    if (assist) await show(assist)
    else flushPas()
  }
  async function remotePhase() {
    if (B.over || sweepKO()) return
    B.busy = true; lvMyTurnAt = 0; controls()
    const s = B.ai
    if (lvFirstRemote) lvFirstRemote = false
    else { s.ki = Math.min(KI_MAX, s.ki + (turnPve && !s.pveTurns ? 0 : turnPve ? (S7 ? 3 : 1) : KI_PER_TURN) + (S7 ? 0 : s.kiBonus || 0)); refill(s); s.switched = false; if (!turnPve) s.seq = []; startTurn(s); if (B.over) return; act(B.you).fort = 0
      if (deadZone && s.dzSkippedTurn === B.turn - 1 && (s.skip || act(s).frozen)) {
      s.skip = 0
      act(s).frozen = 0
      log('ENEMY RECOVERS · Cannot be stopped two rounds in a row.')
    }
    if (!unwritten(act(s)) && (s.skip || act(s).frozen)) { if (deadZone) s.dzSkippedTurn = B.turn; s.skip = 0; act(s).frozen = 0; log(LV.oppName + ' loses their turn!'); turnBanner('TIME STOPPED', false); await wait(900); B.turn++; const y = B.you; y.ki = Math.min(KI_MAX, y.ki + (turnPve ? (S7 ? 3 : 1) : KI_PER_TURN) + (S7 ? 0 : y.kiBonus || 0)); refill(y); y.switched = false; if (!turnPve) y.seq = []; startTurn(y); if (B.over) return; act(B.ai).fort = 0; B.busy = false; turnBanner('YOUR TURN', true); draw(); myTurnStart(); return } }
    lvLast = Date.now(); log(LV.oppName + "'s turn"); turnBanner(LV.oppName.toUpperCase() + "'S TURN", false); draw()
    for (;;) { const a = await lvNext(); if (!a || B.over) return
      if (a.t === 'end') { lvApply(a.sn); break }
      if (a.t === 'quit') { log(LV.oppName + ' left the match. You win!'); return end(true) }
      if (a.t === 'art') { const ev = playArt(B, 'ai', a.i); lvApply(a.sn); if (ev) await show(ev) }
      else if (a.t === 'ult') { const ev = ultimate(B, 'ai', a.choice); lvApply(a.sn); if (ev) await show(ev) }
      else if (a.t === 'ape-stomp') { const ev = apeStomp('ai'); lvApply(a.sn); if (ev) await show(ev) }
      else if (a.t === 'sw') await remoteSwitch(a.i, a.sn)
      else if (a.t === 'fusion-tag') { tagFusionKid(act(B.ai), B.turn); lvApply(a.sn); draw(); flushPas() }
      else if (a.t === 'main') { s7Main(B.ai); lvApply(a.sn); draw(); flushPas() }
      else if (a.t === 'partner') { tagPartner(act(B.ai), B.turn, B.ai); lvApply(a.sn); draw(); flushPas() }
      else if (a.t === 'tr') {
        const fighter = act(B.ai)
        if (fighter.card.transformations && a.sn) {
          lvApply(a.sn)
          const form = fighter.card.transformations[fighter.formIndex - 1]
          if (form) await transformationScene(form, fighter.card, 'ai')
          if (!B.closed) draw()
        } else { await transform(B.ai, 'ai'); lvApply(a.sn) }
      }
      if (B.over) return }
    B.turn++
    if (B.over || sweepKO()) return
    const y = B.you; y.ki = Math.min(KI_MAX, y.ki + (turnPve ? (S7 ? 3 : 1) : KI_PER_TURN) + (S7 ? 0 : y.kiBonus || 0)); refill(y); y.switched = false; if (!turnPve) y.seq = []; startTurn(y); if (B.over) return; act(B.ai).fort = 0
    if (!unwritten(act(y)) && (y.skip || act(y).frozen)) { y.skip = 0; act(y).frozen = 0; log('You lose your turn!'); turnBanner('TIME STOPPED', true); draw(); await wait(900); lvSend({ t: 'end' }); return remotePhase() }
    if (await chronTurn()) return
    B.busy = false; log('Your turn'); turnBanner('YOUR TURN', true); sfx('bturn'); draw(); myTurnStart()
  }
  function announceChapterRule() {
    if (deadZone && B.dzIntentTurn !== B.turn) {
      B.dzIntentTurn = B.turn
      if (newGen) {
        const intent = newGenIntent(stage.mechanic, act(B.you), act(B.ai), rnd(B.ai))
        intent.switchSerial = B.you.switchSerial || 0
        B.dzIntent = intent
        if (intent.kind === 'break') intent.enemy.guard = 1
        log(newGenWarning(intent, ARTS[intent.art]?.name))
        return
      }
      B.dzIntent = deadZoneIntent(stage.pveFloor, B.turn, act(B.you), act(B.ai), rnd(B.ai))
      if (B.dzIntent) {
        log(B.dzIntent.art ? 'ENEMY READ · Avoid ' + ARTS[B.dzIntent.art].name + ' this turn.'
          : 'HEAVY RUSH · Switch, shield or use kit-based Guard before the enemy attacks.')
      }
    }
    if (!turnPve && stage.bossAb && balance?.scoreBoss && B.turn < 12 && B.turn % 3 === 0) {
      log('BOSS SKILL INCOMING · ' + stage.bossAb.name)
      turnBanner('BOSS SKILL INCOMING', false)
    }
    if (stage.chapterRule === 'forecast') {
      B.calledArt = ['strike', 'blast', 'special'][(B.turn - 1) % 3]
      log('FORECAST · ' + B.calledArt.toUpperCase() + '. Play another Art or switch.')
      turnBanner('FORECAST · ' + B.calledArt.toUpperCase(), false)
    }
    if (stage.chapterRule === 'relay-pressure') {
      if (B.courtLead === act(B.you).key && !unwritten(act(B.you))) {
        B.ai.gauge = Math.min(GAUGE_MAX, B.ai.gauge + 20)
        log('FALSE CAPTAIN · The same lead gave the enemy 20% gauge.')
      }
      B.courtLead = act(B.you).key
    }
    if (stage.chapterRule === 'reversal' && act(B.ai).card.id === 'shibai' && B.turn % 3 === 0)
      turnBanner('SHINJUTSU REVERSAL INCOMING', false)
    if (stage.rival === 'flame' || stage.chapterRule === 'king-flame') {
      const king = act(B.ai)
      king.rivalFlame = B.turn % 2 === 1
      log(king.rivalFlame ? 'KING · FLAME ON · Reduced damage taken.' : 'KING · FLAME OFF · Dead Man’s Game can finish Mastery.')
      turnBanner(king.rivalFlame ? 'KING · FLAME ON' : 'KING · FLAME OFF', false)
    }
  }
  function startTurn(s) {
    beginTurnSide(s)
    if (S7) s7entryFoe(s, s === B.you ? B.ai : B.you)
    if (!S7) { const a0 = act(s), k0 = RWK(a0)
      if (s.rwTeamDrT > 0) s.rwTeamDrT--; if (s.rwNoSwitch > 0) s.rwNoSwitch--
      for (const f of s.team) if (f.rwHollowT > 0) f.rwHollowT--
      const by = s.team.find(f => !f.ko && RWK(f).teamRamp); if (by) s.rwTeamDmg = Math.min(RWK(by).rampMax, (s.rwTeamDmg || 0) + RWK(by).teamRamp)
      if (a0 && !a0.ko && k0.entryTeamShield && !a0.rwEntered) { a0.rwEntered = 1; for (const f of s.team) if (!f.ko) f.shieldHp = (f.shieldHp || 0) + Math.round(f.max * k0.entryTeamShield / 100); log(a0.card.name + ' · PETAL SHIELD') } }
    if (!S7 && s.turnPve) { const a0 = act(s); if (a0 && !a0.ko && a0.en) { a0.enBank = (a0.enBank || 0) + a0.en / 250; if (a0.enBank >= 1) { a0.enBank--; s.ki = Math.min(KI_MAX, s.ki + 1); log(a0.card.name + ' · ENERGY +1') } } }
    // Sandbox (the signature-move test page): your side starts every turn with a full gauge and
    // full Energy, so an Ultimate can be fired on demand and as often as you like. Enemies are
    // left alone - they are punching bags, not opponents.
    if (stage.sandbox && s === B.you) { s.gauge = GAUGE_MAX; s.ki = KI_MAX; s.pveUlt = false; for (const f of s.team) f.pveGauge = GAUGE_MAX }
    if (s.turnPve) { const foe = s === B.you ? B.ai : B.you; for (const f of foe.team) { f.pveIncomingGauge = 0; f.pveDodgeGauge = false } }
    for (const f of s.team) if (f.toonT > 0 && --f.toonT === 0) { f.pe = { ...(f.pe || {}), dodge: f.toonBase.dodge, reflect: f.toonBase.reflect }; s.skip = 1; log(f.card.name + ' is exhausted after Toon Force and loses a turn.') }
    for (const f of s.team) if (f.koFuryT > 0 && --f.koFuryT === 0) { f.rage -= f.koFuryAmt || 0; f.koFuryAmt = 0 }
    s.chainReward = false
    s.conjunction = false
    s.waveAttacked = false
    s.waveRead = false
    advanceFormTurn(s)
    for (const fighter of s.team) if (fighter.crSealUntil && turnClock(s) > fighter.crSealUntil) fighter.crSealUntil = 0
    if (gtForm(act(s)) === 3) s.ki = Math.max(0, s.ki - 1)
    for (const fighter of s.team) if (fighter.silverSealed && fighter.silverSealed <= s.formTurn) fighter.silverSealed = 0
    if (unwritten(act(s))) { s.skip = 0; act(s).frozen = 0 }
    if (s === B.you) announceChapterRule()
    for (const fighter of alive(s)) {
      if (fighter.uzuhikoTurns > 0) {
        fighter.uzuhikoTurns--
        fighter.hp = Math.max(0, fighter.hp - Math.round(fighter.max * .08))
        if (!fighter.hp && !surviveHogyoku(fighter)) fighter.ko = true
        log(fighter.card.name + ' takes 8% max HP from Uzuhiko.')
      }
      if (fighter.sageTax && fighter.sageTax <= s.formTurn) fighter.sageTax = 0
      if (sealActive(fighter, s)) clearShinobiBuffs(fighter)
    }
    if (act(s).ko && !nextAlive(s)) { end(s === B.ai); return }
    const a0 = act(s), foe = s === B.you ? B.ai : B.you
    const previous = foe.team.find(f => f.key === foe.lastActive)
    if (previous?.erasedUntil && previous.turns >= previous.erasedUntil) previous.erasedUntil = 0
    s.lastActive = a0.key
    s.flameTarget = act(foe).key
    syncReworkMatchup(s, foe)
    const e = PE(a0)
    if (PE(act(foe)).shanks) s.ki = Math.max(0, s.ki - 1)
    for (const ally of s.team) if (!ally.ko && PE(ally).choso) healHP(a0, a0.max * .08)
    for (const ally of s.team) if (ally !== a0 && !ally.ko && PE(ally).team7) healHP(a0, a0.max * .08)
    a0.turns++
    for (const ally of s.team) if (ally !== a0 && !ally.ko && PE(ally).hundredHeal) healHP(a0, a0.max * .10)
    if (e.hellfire) a0.heat = Math.min(4, (a0.heat || 0) + 1)
    if (e.igneelFlame && !a0.ko && foe.flameTarget === a0.key) addFlame(a0)
    { const tags = []; if (e.regen && !e.noHeal) tags.push('REGEN +' + e.regen + '%'); if (e.teamHeal) tags.push('TEAM HEAL +' + e.teamHeal + '%'); if (e.ramp) tags.push('POWER +' + Math.min(e.rampMax || 99, e.ramp * a0.turns) + '%'); if (e.energyTurn) tags.push('+' + e.energyTurn + ' ENERGY'); if (tags.length) pasNote(a0, tags.join(' · ')) }
    if (e.senzuGear && !a0.senzuUsed && !a0.ko && a0.hp < a0.max * .3) { a0.senzuUsed = 1; healHP(a0, a0.max * .25); pasNote(a0, 'SENZU POUCH · +25% HP') }
    if (e.regen && !e.noHeal) healHP(a0, Math.round(Math.min(a0.max, a0.deadZoneRegenBase ?? a0.max) * e.regen / 100))
    if (e.bleed) a0.hp = Math.max(1, a0.hp - Math.round(a0.max * e.bleed / 100))
    if (e.emperor) a0.hp = Math.max(1, a0.hp - Math.round(a0.max * .03))
    if (a0.burnT > 0) {
      const burn = Math.round(a0.max * a0.burn / 100)
      if (e.igneelFlame) { healHP(a0, burn); addFlame(a0); pasNote(a0, 'BURN ABSORBED') }
      else if (!e.natsuRework) a0.hp = Math.max(1, a0.hp - burn)
      a0.burnT--
    }
    if (a0.doom > 0 && --a0.doom === 0) { a0.hp = 0; if (!surviveHogyoku(a0)) { a0.ko = true; log(a0.card.name + ' — the Death Note takes effect.') } }
    if (e.guardAuto) a0.guard = 1
    if (e.energyTurn) s.ki = Math.min(KI_MAX, s.ki + e.energyTurn)
    if (e.haki) { const o = act(foe); if (o && o.card.ovr < a0.card.ovr) foe.ki = Math.max(0, foe.ki - e.haki) }
    for (const f of s.team) { const fe = PE(f); if (fe.teamHeal && !f.ko) for (const g of s.team) if (!g.ko) healHP(g, Math.round(g.max * fe.teamHeal / 100)) }
    if (e.specDraw && rnd(s) * 100 < e.specDraw) { if (s.turnPve) { a0.pveFreeSpecial = true; pasNote(a0, 'SPECIAL DRAW · NEXT SPECIAL COSTS 0') } else s.hand[0] = 'special' }
    if (e.timeStop && rnd(s) * 100 < e.timeStop) { foe.skip = 1; pasNote(a0, 'TIME STOP') }
    if (e.charge && s.lastSkipped) a0.rage = Math.max(a0.rage || 0, e.charge)
    s.confiscated = 0; sealNow()
    const p = passives(s), a = act(s); if (p.heal && !a.ko) healHP(a, Math.round(a.max * p.heal / 100)); if (p.gauge) s.gauge = Math.min(GAUGE_MAX, s.gauge + p.gauge) }
  function chronHud(left) { let el = $a('.chr-hud'); if (!el) { el = document.createElement('div'); el.className = 'chr-hud'; ($a('.ar-top') || ov).append(el) } el.innerHTML = '<small>' + (stage.limitText || 'TIME UP') + ' IN</small><b>' + Math.max(0, left) + '</b><small>TURNS</small>'; el.classList.toggle('crit', left <= 3) }
  // ---- TEAM ATTACKS: partner pairs on your team charge a one-time combo strike ----
  function teamPairs() { const T = B.you.team, out = []; for (const x of TEAM_COMBOS) { if (B.you.taUsed && B.you.taUsed.includes(x.n)) continue; const has = n => T.find(f => !f.ko && f.card.name.split(' & ').map(s => s.trim()).includes(n)); const fa = has(x.a), fb = has(x.b); if (fa && fb && fa !== fb && (act(B.you) === fa || act(B.you) === fb)) out.push({ x, fa, fb }) } return out }
  function teamBtn() { let btn = $a('.ar-team'); const ok = !B.over && !turnPve && !stage.live && !stage.pvp; if (!ok) return; const pr = teamPairs()[0], ch = Math.min(100, B.you.taCharge || 0)
    if (!btn) { btn = document.createElement('button'); btn.className = 'ar-team'; btn.onclick = teamAttack; ($a('.ar-btns') || ov).prepend(btn) }
    btn.hidden = !pr; if (!pr) return; const ready = ch >= 100 && !B.busy
    btn.classList.toggle('ready', ready); btn.style.setProperty('--tc', ch + '%'); btn.innerHTML = '<small>TEAM ATTACK</small><b>' + pr.x.n + '</b><em>' + (ch >= 100 ? 'READY' : ch + '%') + '</em>' }
  async function teamAttack() {
    const pr = teamPairs()[0]; if (!pr || B.busy || B.over || (turnPve && B.you.pveActed) || (B.you.taCharge || 0) < 100) return
    if (turnPve) B.you.pveActed = true
    B.busy = true; controls(); B.you.taUsed = [...(B.you.taUsed || []), pr.x.n]; B.you.taCharge = 0
    const M = TEAM_MOMENTS[pr.x.a + '|' + pr.x.b] || { m: '', dmg: 32, splash: 12 }
    sfx('bcharge'); await teamCut(pr.fa.card, pr.fb.card, pr.x.n, M.m); sfx('bimpact', true); shake(3)
    const foe = act(B.ai), main = Math.round(foe.max * (M.dmg || 0) / 100), notes = []; foe.hp = Math.max(0, foe.hp - main); foe.guard = 0
    let splash = 0; if (M.splash) for (const f of B.ai.team) if (!f.ko && f !== foe) { const d = Math.round(f.max * M.splash / 100); f.hp = Math.max(1, f.hp - d); splash += d }
    if (M.exec && foe.hp > 0 && foe.hp / foe.max < M.exec / 100) { foe.hp = 0; notes.push('FINISHED OFF') }
    if (M.stun) { B.ai.skip = 1; notes.push('enemy loses its next turn') }
    if (M.shred) { foe.def = Math.round(foe.def * .75); notes.push('enemy -25% DEF') }
    if (M.heal) { for (const f of B.you.team) if (!f.ko) f.hp = Math.min(f.max, f.hp + Math.round(f.max * M.heal / 100)); notes.push('team healed ' + M.heal + '%') }
    if (M.buff) { for (const f of B.you.team) f.pe = { ...(f.pe || {}), dmg: ((f.pe || {}).dmg || 0) + M.buff }; notes.push('team +' + M.buff + '% damage') }
    if (M.gauge) { B.you.gauge = Math.min(GAUGE_MAX, B.you.gauge + M.gauge); notes.push('+' + M.gauge + '% Ultimate') }
    if (M.ki) { B.you.ki = Math.min(KI_MAX, B.you.ki + M.ki); notes.push('+' + M.ki + ' Energy') }
    log('TEAM ATTACK · ' + pr.x.n + '! ' + main.toLocaleString() + ' damage' + (splash ? ' + ' + splash.toLocaleString() + ' to the bench' : '') + (notes.length ? ' · ' + notes.join(', ') : '') + '.')
    try { const el = $a('.ar-side.ai .ar-active'); floatTag(el, 'TEAM ATTACK', 'crit'); const [x, y] = ctr(el); FXC.hit(x, y, '#ffd27a', 3) } catch { }
    B.busy = false; if (sweepKO()) return; draw(); teamBtn(); if (turnPve) await aiPhase()
  }
  async function chronTurn() {
    if (!B.over) { B.you.taCharge = Math.min(100, (B.you.taCharge || 0) + 25); teamBtn() }
    if (!stage.chronicle && !stage.climb) return false
    if (stage.fury && !B.chFury && B.you.team.some(f => f.ko)) { B.chFury = 1; for (const f of B.you.team) if (!f.ko) f.pe = { ...(f.pe || {}), dmg: ((f.pe || {}).dmg || 0) + 25, typeNeutral: 1 }; ov.classList.add('chr-fury'); turnBanner('SUPER SAIYAN FURY', true); log('SUPER SAIYAN FURY · +25% damage and no type disadvantage.'); sfx('bcharge'); await wait(1000) }
    if (stage.turnLimit) { const left = stage.turnLimit - B.turn + 1; chronHud(left); if (left <= 0) { B.timeUp = 1; if (stage.climb) { const f = act(B.you); if (f && !f.ko) { f.ko = true; f.hp = 0 } } turnBanner(stage.limitText || 'TIME UP', false); log((stage.limitText || 'TIME UP') + '!'); shake(3); await wait(1200); end(false); return true } if (left <= 3) log('⏳ ' + left + ' turn' + (left > 1 ? 's' : '') + ' left!') }
    if (!turnPve && stage.bossAb && stage.bossAb.warn && B.turn % 3 === 0) { turnBanner(stage.bossAb.warn, false); log(stage.bossAb.warn + ' (' + act(B.ai).card.name + ')'); await wait(900) }
    return false
  }
  async function autoTurn() {
    if (!AUTO || B.busy || B.over) return
    B.busy = true; controls(); await wait(350)
    if (B.closed || B.over) return
    await advanceObjective?.(true)
    if (B.closed || B.over) return
    if (!AUTO) { B.busy = false; controls(); return }
    if (canTransform(act(B.you), B.you)) await transform(B.you, 'you')
    const f = act(B.you)
    const side = f.partnerSide
    autoTagPartner(f, B.turn)
    if (side !== f.partnerSide) { lvSend({ t: 'partner' }); draw(); flushPas() }
    for (const ev of planTurn(B, 5, 'you')) { if (B.over) return; await show(ev); if (B.over) return }
    // auto Tag Assist: after a Special/Ultimate, tag in the best bench fighter for a free hit
    if (!turnPve && !B.over && !B.you.switched && (B.you.seq.includes('special') || B.you.ultTurn === B.turn)) { const foe = act(B.ai), cur = act(B.you), sc = f => (matchup(f, foe) - matchup(foe, f)) * 2 + f.hp / f.max, best = B.you.team.map((f, i) => [f, i]).filter(([f, i]) => !f.ko && i !== B.you.active && f.hp / f.max > .35).sort((x, y) => sc(y[0]) - sc(x[0]))[0]; if (best && sc(best[0]) >= sc(cur) - .3) { B.busy = false; await doSwitch(best[1]); B.busy = true } }
    B.busy = false; if (!B.over && AUTO) await endTurn()
  }
  { const sb = $a('.ar-speed'), sd = () => { sb.textContent = SPEED + '×'; sb.classList.toggle('on', SPEED > 1) }; sb.onclick = () => { SPEED = SPEED === 1 ? 2 : SPEED === 2 ? 3 : SPEED === 3 ? 4 : 1; try { localStorage.setItem('aut-bspeed', SPEED) } catch { } ov.style.setProperty('--spd', SPEED); sd() }; ov.style.setProperty('--spd', SPEED); sd()
    const ab = $a('.ar-auto'), showA = () => { ab.classList.toggle('on', AUTO); ab.textContent = AUTO ? 'AUTO ON' : 'AUTO' }; ab.onclick = () => { AUTO = !AUTO; try { localStorage.setItem('aut-bauto', AUTO ? '1' : '0') } catch { } showA(); if (AUTO && !B.busy && !B.over) autoTurn() }
    // QoL: Auto stays on between fights (never in PvP)
    try { if (!B.pvp && localStorage.getItem('aut-bauto') === '1') { AUTO = true; showA(); setTimeout(() => { if (AUTO && !B.busy && !B.over) autoTurn() }, 1500) } } catch { } }

  async function climbEnd(won) {
    await wait(500); sfx(won ? 'win' : 'lose')
    const C = stage.climb, st = climbSnap(B, C.st || {}), r = await X.act('climbResult', { won, timeUp: B.timeUp ? 1 : 0, phase: C.phase, st, ki: B.you.ki, gauge: B.you.gauge })
    const box = h('div', 'ar-result ' + (won ? 'win' : 'lose'))
    const title = r.cleared ? 'ENDLESS CLIMB CONQUERED' : won ? 'PHASE ' + C.phase + ' CLEARED' : r.over ? 'THE CLIMB ENDS' : B.timeUp ? 'TIME UP · FIGHTER LOST' : 'SQUAD DOWN'
    box.innerHTML = '<div class="rs-burst"></div><h2>' + title + '</h2>'
    const p = h('p'); p.textContent = r.error || r.msg || ''; box.append(p)
    const team = h('div', 'cru-hp'); for (const [k, v] of Object.entries(r.st || st)) { const c = BYKEY[k]; if (!c) continue; const row = h('div', 'cru-hpr' + (v.ko ? ' ko' : '')); row.innerHTML = '<b></b><i><u style="width:' + Math.round((v.ko ? 0 : v.hp) * 100) + '%"></u></i><small>' + (v.ko ? 'KO' : Math.round(v.hp * 100) + '% · STACKS ×' + (v.climbS || 0)) + '</small>'; row.querySelector('b').textContent = c.name; team.append(row) } box.append(team)
    const actions = h('div', 'battle-result-actions'), btn = (label, cls, fn) => { const b = h('button', 'btn ' + cls, label); b.onclick = fn; actions.append(b) }
    if (!r.cleared && !r.over && !r.error && C.next) { btn(won ? 'NEXT PHASE' : 'RETRY PHASE', 'gold', () => { close({ immediate: true, route: false }); const nx = C.next(); if (nx) startBattle(nx) }); btn('SAVE & QUIT', 'dark', () => close()) }
    else btn('BACK', 'gold', () => close())
    box.append(actions); ov.append(box)
  }
  async function crucibleEnd(won) {
    await wait(600)
    const n = stage.crucible.n, hp = preserveRunHp(B.you, stage.crucible.hp)
    const r = await X.act('crucibleResult', { stage: n, won, hp, gauge: B.you.gauge })
    sfx(won ? 'win' : 'lose')
    const box = h('div', 'ar-result cru-result ' + (won ? 'win' : 'lose'))
    const run = X.ST().crucible?.run
    box.innerHTML = '<div class="rs-burst"></div><h2>' + (r.done ? 'CRUCIBLE CLEARED' : won ? 'STAGE ' + n + ' CLEARED' : 'DEFEATED') + '</h2>'
    const p = h('p'); p.textContent = (r.msg || r.error || '') + (r.got ? ' ' + (r.first ? 'First clear: ' : 'Replay: ') + crucibleRewardText(r.got) : ''); box.append(p)
    if (won && run && !r.done) {
      const team = h('div', 'cru-hp'); B.you.team.forEach((f, i) => { const x = run.hp[f.pveSourceIndex ?? i], row = h('div', 'cru-hpr' + (x === 0 ? ' ko' : '')); row.innerHTML = '<b></b><i><u style="width:' + Math.round(x * 100) + '%"></u></i><small>' + (x === 0 ? 'KO' : Math.round(x * 100) + '%') + '</small>'; row.querySelector('b').textContent = f.card.name; team.append(row) }); box.append(team)
      const nx = CRUCIBLE_STAGES[run.stage - 1]; if (nx) { const pv = h('div', 'cru-next'); pv.textContent = 'NEXT · Stage ' + nx.n + ' · ' + nx.name + ' · ' + nx.enemy.map(e => cardById(e)?.name || e).join(', '); box.append(pv) }
    }
    const actions = h('div', 'battle-result-actions')
    const btn = (label, cls, fn) => { const b = h('button', 'btn ' + cls, label); b.onclick = fn; actions.append(b) }
    if (won && run && !r.done) {
      btn('CONTINUE', 'gold', async () => { const e = await X.act('crucibleEnter', { stage: run.stage }); if (e.error) return; close({ immediate: true, route: false }); startBattle(crucibleStageObj(X.ST().crucible.run)) })
      btn('SAVE & QUIT', 'dark', async () => { await X.act('crucibleSave'); close() })
      btn('ITEMS & PREVIEW', 'dark', () => close())
    } else btn('BACK', 'gold', () => close())
    box.append(actions); ov.append(box)
  }
  async function end(won) {
    if (B.over) return
    B.over = true; controls()
    if (stage.crucible) return crucibleEnd(won)
    if (stage.climb) return climbEnd(won)
    await wait(500)
    if (LV) { try { lvUnsub && lvUnsub(); clearInterval(lvTimer) } catch { } X.ACC.pvpFinish(LV.code, won ? LV.me : LV.oppUid) }
    const mvp = B.you.team.slice().sort((a, b) => b.dealt - a.dealt)[0]
    const supW = S7 && won && !window.__SIM && B.you.team.map(f => f.card).find(c => c && (c.r === 'X' || c.myth))
    if (supW) { await new Promise(r => supPre(supW, 'win', () => supremeCine(ov, supW, 'win', r))) }
    else if (won && mvp && !window.__SIM && !stage.war) { try { await victoryPose(mvp) } catch { } }
    const recordWar = async () => {
      const result = await X.act('warResult', { ...stage.war, won })
      if (!result.error) recordWarMvp(stage.war, mvp)
      return result
    }
    const recordDraft = () => X.act('draftResult', { id: stage.draft.id, round: stage.draft.round, won,
      hp: preserveRunHp(B.you, stage.draft.hp) })
    const r = stage.s7 ? await X.act('s7result', { won, first: !!stage.s7first, boss: !!stage.s7boss, reward: stage.s7reward || undefined, gear: stage.s7gear || undefined, team: B.you.team.map(f => f.card && f.card.key).filter(Boolean) }) : stage.chronicle ? await X.act('chronResult', { ...stage.chronicle, won, lost: B.you.team.filter(f => f.ko).length }) : stage.draft ? await recordDraft() : (stage.rivalry || stage.rival) ? await X.act('rivalryResult', { mode: stage.id, rival: stage.rival, won, mastered: B.rivalMastered, survived: B.hakaiSurvived, explosion: B.finalExplosionKO }) : stage.war ? await recordWar() : stage.pvp ? await X.act('pvp', { won, name: stage.name, uid: stage.uid }) : await X.act('battle', stage.mode ? { mode: stage.mode, id: stage.id, won, team: B.you.team.map(f => f.card && f.card.key).filter(Boolean), dmg: B.you.team.reduce((n, f) => n + f.dealt, 0), ko: B.you.team.filter(f => f.ko).length, turns: B.turn, rescued: stage.chapterRule === 'rescue' ? rescueCards().map((card, i) => B.you.team.some(f => f.key === card.key && !f.ko) ? RESCUE_NAMES[i] : null).filter(Boolean) : undefined } : { stage: stage.n, won })
    if (stage.mode === 'raid' && r && r.raidTotal != null && X.raidPost) { try { await X.raidPost(stage.raidId, r.raidTotal); RAIDCACHE.at = 0 } catch (e) { console.warn('raid post failed', e) } }
    sfx(stage.boss ? 'claim' : won ? 'win' : 'lose')
    const dealt = B.you.team.reduce((n, f) => n + f.dealt, 0), kos = B.you.team.reduce((n, f) => n + f.kos, 0)
    const box = document.createElement('div'); box.className = 'ar-result ' + (won ? 'win' : 'lose')
    if (won) { const cf = document.createElement('div'); cf.className = 'confetti'; cf.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="--x:${Math.random() * 100}%;--d:${(Math.random() * .8).toFixed(2)}s;--h:${Math.round(Math.random() * 360)};--r:${Math.round(Math.random() * 720 - 360)}deg"></i>`).join(''); ov.append(cf); setTimeout(() => cf.remove(), 4000) }
    box.innerHTML = `<div class="rs-burst"></div><h2>${stage.boss ? 'BOSS FIGHT' : won ? 'VICTORY' : 'DEFEAT'}</h2><p>${stage.boss ? (r.msg || '') : (stage.rivalry || stage.rival) ? (r.msg || r.error || 'Toppo defeated your squad.') : stage.draft ? (r.msg || r.error || 'Draft fight recorded.') : stage.war ? (r.msg || (won ? 'Your squad won this lane.' : 'Your squad lost this lane.')) : won ? (r.msg || r.error || 'Stage cleared.') : (stage.storyTeam ? 'Your story lineup was knocked out. Try again.' : 'Your team was knocked out. Tweak your lineup and try again.')}</p>
      <div class="rs-body"><div class="rs-mvp"><span>MVP</span><div class="rs-card"></div><b>${mvp.card.name}</b><small>${mvp.dealt.toLocaleString()} DMG · ${mvp.kos} KO</small></div>
      <div class="rs-stats"><div><b>${B.turn}</b><span>TURNS</span></div><div><b>${dealt.toLocaleString()}</b><span>TOTAL DAMAGE</span></div><div><b>${kos}</b><span>KNOCKOUTS</span></div><div><b>${B.you.team.filter(f => !f.ko).length}/${B.you.team.length}</b><span>SURVIVED</span></div></div></div>`
    box.querySelector('.rs-card').append(img(mvp, 360))
    if (r.reward && BYKEY[r.reward]) {
      const reward = h('div', 'transfer-reward')
      const rim = cardImg(window.AUT_NEXT ? { ...BYKEY[r.reward], noGrade: true } : BYKEY[r.reward], 240); if (rim._draw) rim._draw(); reward.append(h('b', '', deadZone ? 'DEAD ZONE CARD UNLOCKED' : 'STORY CARD UNLOCKED'), rim)
      box.querySelector('.rs-body').after(reward)
    }
    addBattleRecap(box, B.you.team)
    addTurningPoints(box, turningPoints.list())
    const b = document.createElement('button'); b.className = 'btn gold'; b.textContent = 'CONTINUE'; b.onclick = async () => {
      if ((stage.war || stage.draft) && r.error && !r.state) {
        b.disabled = true
        const result = await (stage.draft ? recordDraft() : recordWar())
        if (result.error && !result.state) { b.disabled = false; return }
      }
      close()
      if (won && !r.error && stage.afterWin) stage.afterWin()
    }
    const actions = h('div', 'battle-result-actions')
    actions.append(b)
    // Seven Stars: a direct way back to the main menu from any finished fight
    if (S7) { const m = h('button', 'btn dark', 'MAIN MENU'); m.onclick = () => { if (B.closed) return; close({ route: false }); X.go('home') }; actions.append(m) }
    const shortcut = (label, run) => {
      const button = h('button', 'btn dark', label)
      button.onclick = () => { if (!B.closed) run() }
      actions.append(button)
    }
    const run = X.P.war?.run
    const nextWar = stage.war && !r.error && run?.id === stage.war.id && warStage(run, X.ST().warLanes)
    const nextDraft = stage.draft && won && !r.error && draftStage(X.ST().draft.run)
    if (nextDraft) shortcut('NEXT DRAFT FIGHT', () => { close({ immediate: true, route: false }); startBattle(nextDraft) })
    if (nextWar) shortcut('NEXT WAR LANE', () => { close({ immediate: true, route: false }); startBattle(nextWar) })
    if (won && !r.error && stage.nextFight) shortcut('NEXT FIGHT', () => {
      if (stage.mode === 'camp') { try { sessionStorage.removeItem('campOutro') } catch { } }
      close({ immediate: true })
      stage.nextFight()
    })
    // Seven Stars: every non-sandbox fight gets RETRY (with whatever squad you have now) and a way to change it
    if (S7 && !stage.sandbox && !stage.pvp && !stage.live && !r.error && stage.mode !== 'boss') {
      shortcut('RETRY', () => { close({ immediate: true, route: false }); const t = (X.P.team || []).filter(Boolean); startBattle(t.length >= 3 ? { ...stage, playerTeam: t } : stage) })
      if (!won) shortcut('CHANGE SQUAD', () => { close({ route: false }); X.go('team') })
    } else if (!stage.war && !stage.pvp && !stage.live && !r.error && ['transfer-campaign', 'camp', 'arc', 'tower', 'redzone', 'villain', 'rivalry', undefined].includes(stage.mode)) {
      shortcut('RETRY', () => { close({ immediate: true, route: false }); startBattle(stage) })
      if (!won && !stage.storyTeam && !stage.draft) {
        const canEditTeam = !!stage.retryLineup || (!stage.playerTeam && !stage.rivalry && !stage.rival)
        shortcut(canEditTeam ? 'EDIT TEAM & RETRY' : 'EDIT DECK & RETRY', () => {
          close({ immediate: true, route: false })
          X.prepareRetry(stage.label || stage.name, () => {
            if (canEditTeam && !stage.retryLineup && !X.P.team.some(Boolean)) {
              X.toast('Add a fighter before starting the rematch.', 'err')
              return false
            }
            startBattle(stage.retryLineup ? { ...stage, playerTeam: stage.retryLineup() } : stage)
          }, canEditTeam)
        })
      }
    }
    box.append(actions)
    ov.append(box)
  }

  arenaImgs().then(list => {
    let name = ARENAS[AR].name, sub = ARENAS[AR].sub
    if (mission) {
      ov.classList.add('has-img')
      ov.style.setProperty('--bgimg', 'url("' + CAMPAIGN_ART[mission.data.place] + '")')
      name = mission.data.name
      sub = 'CHAPTER ' + mission.chapter + ' · MISSION ' + mission.mission
    } else if (list.length) {
      const pick = stage.live ? list[stage.live.seed % list.length] : stage.pvp || !stage.n ? list[Math.floor(Math.random() * list.length)] : list[(stage.n - 1) % list.length]
      ov.classList.add('has-img'); ov.style.setProperty('--bgimg', `url("${pick.url}")`); name = pick.name; sub = stage.pvp ? 'Ranked Arena' : 'Stage ' + stage.n
      { const tag = !stage.live && ARENA_BONUS[pick.id]; if (tag && !B.arenaB) { B.arenaB = tag; for (const sd of [B.you, B.ai]) for (const f of sd.team) if (tagsOf(f.card).includes(tag)) { f.max = Math.round(f.max * 1.05); f.startingMax = Math.round(f.startingMax * 1.05); f.hp = Math.round(f.hp * 1.05); for (const k of ['pwr', 'ki', 'def']) f[k] = Math.round(f[k] * 1.05) } sub = '+5% to ' + (tag.startsWith('S:') ? X.ANAME(tag.slice(2)) : tag) + ' fighters'; try { draw() } catch { } } }
      // measure how bright the art is and pick a light or dark UI theme to match
      const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = 32; c.height = 18; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 32, 18); const d = x.getImageData(0, 0, 32, 18).data; let L = 0; for (let i = 0; i < d.length; i += 4) L += (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255; L /= d.length / 4; ov.classList.toggle('lite', L > .42); ov.style.setProperty('--lum', L.toFixed(2)) } catch { } }; im.src = pick.url
    }
    const t = document.createElement('div'); t.className = 'arena-title'; t.innerHTML = `<small>ARENA</small><b>${name}</b><span>${sub}</span>`; ov.append(t); setTimeout(() => t.remove(), 2300)
  })
  draw()
  const kick = () => {
    if (B.closed || B.over) return
    const first = youFirst ? B.you : B.ai, second = youFirst ? B.ai : B.you
    first.flameTarget = act(second).key
    first.lastActive = act(first).key
    if (youFirst) { announceChapterRule(); log(`You move first${turnPve ? ' · opening PvE turn' : ' (' + act(B.you).card.name + ' is faster)'}`); myTurnStart() } else { log(`${act(B.ai).card.name} is faster · ${LV ? LV.oppName : 'enemy'} moves first`); if (LV) { B.busy = true; controls() } setTimeout(LV ? remotePhase : aiPhase, 600) } }
  const vsIntro = () => { // VS intro: both leaders slam in with their leader skills (tap to skip)
    const L = s => { const f = s.team[0], ld = f.card.lead; return `<div class="vsi-card"><div class="vsi-img"></div><b>${f.card.name}</b><small>${ld ? 'LEADER · ' + ld.cats.map(k => X.ANAME(k) || k).join(' / ') + ' +' + ld.pct + '%' : 'NO LEADER SKILL'}</small><em>${s.leadN || 0}/${s.team.length} BOOSTED</em></div>` }
    const o = document.createElement('div'); o.className = 'vsi'; o.innerHTML = `<div class="vsi-l you">${L(B.you)}</div><div class="vsi-vs">VS</div><div class="vsi-l ai">${L(B.ai)}</div><div class="vsi-tap">${stage.label || ''}</div>`
    o.querySelector('.you .vsi-img').append(img(B.you.team[0], 300)); o.querySelector('.ai .vsi-img').append(img(B.ai.team[0], 300))
    ov.append(o); sfx('whoosh'); setTimeout(() => sfx('crack'), 520)
    let gone = false; const done = () => { if (gone) return; gone = true; o.classList.add('out'); setTimeout(() => { o.remove(); kick() }, 320) }
    o.onclick = done; setTimeout(done, 2100)
  }
  // a SUPREME leader gets its own entrance before the VS screen
  const lead0 = B.you.team[0] && B.you.team[0].card
  if (S7 && lead0 && (lead0.r === 'X' || lead0.myth)) supremeIntro(ov, lead0, vsIntro); else vsIntro()
}
// SUPREME cinematics: one layout for the leader entrance and the victory outro.
// Letterbox, a slanted art panel that slowly pans, huge outlined type behind, clean wipe-in titles, a light sweep, a slash out.
// card.intro = { line, win, col, col2 }
// SUPREME cinematic (leader intro + victory outro), Dragon Ball Legends "Ultra" style:
// light gathers into an orb -> the orb bursts into spinning sigil rings and light beams -> the art rises
// on a parallax stage with a slow camera sway -> the chrome SUPREME stamp slams in -> name plate + line -> white burst out.
// ENTRY QUOTES: when a fighter steps in, a short speech bubble with one of their lines (Seven Stars).
// Only real dialogue - move descriptions ("Deal 300% PWR...") are skipped. Setting: s7-quotes.
const QUOTE_SKIP = /%|\bPWR\b|^Deal |^Gain |^Heal|damage|\bKi\b|Ultimate|Special|Strike|Blast|Guard|\b(His|Her|Their|enemy|enemies|ally|allies|turn|turns)\b|Latches|detonat/i
function quoteOf(c) { if (c.quote) return c.quote; const L = [c.intro && c.intro.line, ...(c.tx || [])].filter(t => t && t.length < 90 && !QUOTE_SKIP.test(t)); return L.length ? L[Math.floor(Math.random() * L.length)] : '' }
function quoteBubble(slot, c, side, tries = 0) {
  if (document.querySelector('.sc4, .vsi, .sx') && tries < 30) return setTimeout(() => quoteBubble(slot, c, side, tries + 1), 300) // wait out full-screen intros
  try { if ((localStorage.getItem('s7-quotes') || 'on') === 'off') return } catch { }
  const t = quoteOf(c); if (!t) return
  const host = slot.closest('.ar-side'); if (!host) return
  host.querySelector('.s7-quote')?.remove()
  const b = document.createElement('div'); b.className = 's7-quote ' + side; b.innerHTML = `<b></b><span></span>`
  b.querySelector('b').textContent = c.name; b.querySelector('span').textContent = '“' + t.replace(/^["“]|["”]$/g, '') + '”'
  host.append(b); setTimeout(() => b.classList.add('out'), 2600); setTimeout(() => b.remove(), 3000)
}
function supremeCine(ov, c, mode, next) {
  const I = c.intro || {}, col = I.col || '#ff2a4a', col2 = I.col2 || '#ffffff', win = mode === 'win'
  const fy = Math.round((c.fy ?? .3) * 100), nm = String(c.name || '').toUpperCase()
  const RK = c.myth ? 'MYTHIC' : 'SUPREME'
  const o = document.createElement('div'); o.className = 'sc4 ' + (win ? 'win' : 'intro') + (c.myth ? ' myth' : '')
  o.style.cssText = `--c1:${col};--c2:${col2};--fy:${fy}%;--art:url('${c.url}')`
  const line = (win ? I.win : I.line) || (c.tx && c.tx[0]) || ''
  const ticks = n => Array.from({ length: n }, (_, i) => `<b style="--a:${i * 360 / n}deg"></b>`).join('')
  o.innerHTML = `<div class="sc4-cam">
      <i class="sc4-bg"></i><i class="sc4-beams"></i>
      <div class="sc4-sig s1">${ticks(48)}</div><div class="sc4-sig s2">${ticks(24)}</div><div class="sc4-sig s3"></div>
      <div class="sc4-hero"><i class="sc4-art"></i><i class="sc4-rim"></i></div>
      <i class="sc4-orb"></i><i class="sc4-burst"></i>
      <canvas class="sc4-fx"></canvas>
      <div class="sc4-stamp"><b data-t="${win ? 'VICTORY' : RK}">${win ? 'VICTORY' : RK}</b><i></i></div>${c.myth ? '<i class="sc4-myhalo"></i><i class="sc4-myhalo b"></i><i class="sc4-mystars"></i>' : ''}
      <div class="sc4-plate"><small>${win ? RK + ' VICTORY' : RK + ' LEADER'}</small><b>${nm}</b><span>${c.ver || ''}</span></div>
      <div class="sc4-line">${line}</div>
    </div><i class="sc4-flash"></i>`
  ov.append(o)
  // light motes: drawn into the orb first, then flung outward and drifting up
  const cv = o.querySelector('.sc4-fx'), g = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight, cx = W / 2, cy = H * .46
  const hex = h => { const n = parseInt(h.replace('#', ''), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255] }, CS = [hex(col), hex(col2), [255, 255, 255]]
  const P = Array.from({ length: 140 }, () => { const an = Math.random() * 6.283, d = Math.max(W, H) * (.4 + Math.random() * .5); return { an, d, sp: 2 + Math.random() * 6, r: .6 + Math.random() * 2.2, k: CS[(Math.random() * 3) | 0], w: Math.random() * 6.28 } })
  const t0 = performance.now(); let raf = 0
  const tick = now => { const t = now - t0; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'
    for (const q of P) { let x, y, a
      if (t < 900) { const k = Math.min(1, t / 900), d = q.d * (1 - k * k); x = cx + Math.cos(q.an + k * 1.5) * d; y = cy + Math.sin(q.an + k * 1.5) * d; a = .3 + .7 * k }
      else { const k = (t - 900) / 1000, d = Math.min(1, k) * q.d * .9 * q.sp / 5; x = cx + Math.cos(q.an) * d + Math.sin(t * .001 + q.w) * 10; y = cy + Math.sin(q.an) * d - (t - 900) * .03 * q.sp / 4; a = Math.max(.15, 1 - k * .5) * (.5 + .5 * Math.sin(t * .004 + q.w)) }
      g.fillStyle = `rgba(${q.k[0]},${q.k[1]},${q.k[2]},${a * .22})`; g.beginPath(); g.arc(x, y, q.r * 4, 0, 7); g.fill()
      g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(x, y, q.r * .8, 0, 7); g.fill() }
    raf = requestAnimationFrame(tick) }
  raf = requestAnimationFrame(tick)
  try { sfx('bcharge'); setTimeout(() => sfx('crack'), 900); setTimeout(() => { try { sfx('reveal', 5) } catch { } }, 2050) } catch { }
  const LEN = window.__supHold || (win ? 5600 : 6400)
  let gone = false; const done = () => { if (gone) return; gone = true; o.classList.add('out'); setTimeout(() => { cancelAnimationFrame(raf); o.remove(); next() }, 600) }
  setTimeout(() => o.onclick = done, 900); setTimeout(done, LEN)
}
// Per-Supreme pre-scenes. Super Vegito: Goku and Vegeta charge in from both sides, the Potara flash, then the reveal.
// On victory: one Spirit Sword slash wipes the screen before the outro.
const SUP_PRE = { nx_goku_ssj_namek_my: { a: 'atg/R_nx_krillin.webp', b: 'atg/L_nx_frieza_final.webp', l1: 'KRILLIN...', l2: 'FRIEZAAA!!!', col: '#ffd23a', col2: '#3ff0e0' }, nx_vegito_super: { a: 'atg/L_nx_goku_ssj.webp', b: 'atg/L_nx_vegeta_ssj.webp', l1: 'TWO RIVALS', l2: 'ONE WARRIOR', col: '#ffd23f', col2: '#4fb8ff' } }
// Story intros drawn by summon-fx.js: they play before the leader reveal. Tap to skip; if the graphics can't start, straight to the reveal.
const UNIT_SCENE = { nx_vegeta_ssbe_my: 'promise' }
function unitScene(name, next) {
  const G = (k, d) => { try { return localStorage.getItem(k) ?? d } catch { return d } }
  if (G('s7-motion', 'full') === 'reduced') return next()
  const o = document.createElement('div'); o.className = 'sc-unit'; o.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000;cursor:pointer;transition:opacity .35s'
  o.innerHTML = '<style>.sc-unit canvas{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:0}</style>'; document.body.append(o)
  const p = playScene(o, name, { vol: G('aut-sfx', '') === 'off' ? 0 : +G('s7-vol', 100) / 100, weak: document.documentElement.classList.contains('perf-lite'), still: G('s7-shake', 'on') === 'off', onScene: () => H.add('s7-film') }), H = document.documentElement.classList
  setTimeout(() => { o.onclick = () => p.skip() }, 500); p.done.then(() => { H.remove('s7-film'); next(); o.style.opacity = 0; o.style.pointerEvents = 'none'; setTimeout(() => o.remove(), 400) })
}
function supPre(c, mode, next) {
  if (mode === 'intro' && UNIT_SCENE[c.id]) return unitScene(UNIT_SCENE[c.id], next)
  const P = SUP_PRE[c.id]; if (!P) return next()
  const o = document.createElement('div'); o.className = 'sp-pre ' + mode; o.style.cssText = `--c1:${P.col};--c2:${P.col2}`
  o.innerHTML = mode === 'win'
    ? `<i class="sp-dim"></i><i class="sp-slash"></i><i class="sp-slash s2"></i><i class="sp-white"></i>`
    : `<i class="sp-dim"></i><i class="sp-a" style="background-image:url('${P.a}')"></i><i class="sp-b" style="background-image:url('${P.b}')"></i>
       <b class="sp-l1">${P.l1}</b><b class="sp-l2">${P.l2}</b><i class="sp-ear l"></i><i class="sp-ear r"></i><i class="sp-bolt"></i><i class="sp-white"></i>`
  document.body.append(o)
  try { sfx(mode === 'win' ? 'bblast' : 'bcharge'); if (mode !== 'win') { setTimeout(() => sfx('bimpact'), 1750); setTimeout(() => sfx('crack'), 1900) } } catch { }
  let gone = false; const end = () => { if (gone) return; gone = true; next(); setTimeout(() => o.remove(), 450) }
  o.onclick = end; setTimeout(end, mode === 'win' ? 1100 : 2600)
}
function supremeIntro(ov, c, next) {
  // QUICK INTROS setting: a Supreme intro you've already watched is skipped
  try { const k = 's7-introseen', seen = JSON.parse(localStorage.getItem(k) || '[]'); if (localStorage.getItem('s7-quickintro') === 'on' && seen.includes(c.id)) return next(); if (!seen.includes(c.id)) { seen.push(c.id); localStorage.setItem(k, JSON.stringify(seen)) } } catch { }
  supPre(c, 'intro', () => supremeCine(ov, c, 'intro', next))
}
window.__s7supOutro = (c) => { const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:9998'; document.body.append(ov); supPre(c, 'win', () => supremeCine(ov, c, 'win', () => ov.remove())) }
window.__s7supIntro = (c) => { const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:9998'; document.body.append(ov); supremeIntro(ov, c, () => ov.remove()) }

// ---------------- tutorial ----------------
const STEPS = [
  { t: 'THE GOAL', d: 'Choose <b>three fighters</b> from your six-card squad for PvE. Fight with <b>one active fighter</b> and two on the bench. Knock out every enemy to win.', ic: '🏆' },
  { t: 'TURNS & ENERGY', d: 'PvE teams take one action per turn. Start with <b>3 Energy</b>, hold up to <b>6</b> and gain <b>1 per turn</b>. Strike and Blast generate 1 Energy. Special costs 2. Ultimate costs 4 and a full personal gauge. Kit and gear effects can modify these costs and gains.', ic: '⚡' },
  { t: 'ARTS CARDS', d: 'Your attack commands are always available. <b>Strike</b> uses PWR, <b>Blast</b> uses ENG, and <b>Special</b> uses your existing signature kit. One action ends your turn automatically. Universal Guard is replaced by character-specific defensive mechanics.', ic: '🃏' },
  { t: 'YOUR ARTS DECK', d: 'Choose <b>three fighters</b> from your six-card squad before entering PvE. Only the selected three contribute leader skills, auras and support. Equipped battle items from your loadout become fixed commands, use your action and have limited uses per battle.', ic: '🃏' },
  { t: 'SPECIALS', d: 'Each fighter\'s Special uses their real card move. Moves that say <b>"all enemies"</b> hit the active fighter <b>and</b> splash the whole enemy bench.', ic: '💥' },
  { t: 'ULTIMATE', d: 'Every fighter keeps their own Ultimate gauge when switching. Basic attacks build <b>20%</b>, Specials <b>30%</b>. Taking a damaging hit gives <b>10%</b>, up to 20% per enemy turn. Existing kit effects can add more. Ultimates require full gauge and 4 Energy.', ic: '🌟' },
  { t: 'SWITCHING', d: 'Switch before attacking, once per turn, for free. The outgoing fighter waits the next <b>two full turns</b> before returning. The bench displays their ready turn and personal gauge. Forced entry after a KO bypasses cooldowns.', ic: '🔄' },
  { t: 'BONUSES', d: '<b>Type advantage</b>: some types beat others (look for the green ADVANTAGE tag) for +30% damage.<br><b>Synergy</b>: your selected three determine leader, aura and link bonuses.<br><b>Passives</b>: every card has a unique ⚡ Moment ability.', ic: '✨' },
  { t: 'WHO GOES FIRST', d: 'You take the opening PvE turn. Your selected leader provides their leader skill. Gear, levels, diamonds and Limit Breaks feed into your existing card stats and kit.', ic: '🏃' },
  { t: 'TIPS', d: 'Build Energy with basic attacks. Switch before a dangerous enemy turn. Dodge rolls automatically from character kits. Transform when its kit conditions are met and keep your action. You can pass your action to end the turn. Live PvP uses its synchronized battle rules.', ic: '💡' },
]
// Seven Stars plays by different rules (Energy, costs, chaining, colours, no Ultimate on Rares),
// so it gets its own walkthrough. Keep these numbers in step with S7 in pve-turns.js and ULT_KI.
const S7_STEPS = [
  { t: 'THE GOAL', d: 'Bring <b>three fighters</b>: one fights, two wait on the bench. Knock out all three enemies to win. Your first fighter is your <b>leader</b> and gives the team its Leader Skill.', ic: '🏆' },
  { t: 'KI', d: 'You start with <b>4 Ki</b>, hold up to <b>10</b>, and gain <b>3</b> at the start of every turn. Ki you don\'t spend carries over.', ic: '⚡' },
  { t: 'ACTIONS', d: '<b>Strike</b> and <b>Blast</b> cost 1. <b>Special</b> costs 3 and is the fighter\'s own move. Keep acting until you run out or press <b>END TURN</b>. Every extra action in the same turn adds <b>+5% combo</b> damage.', ic: '🃏' },
  { t: 'ULTIMATE', d: 'Each fighter has an Ultimate gauge. Strikes and Blasts fill <b>20%</b>, Specials <b>30%</b>, getting hit <b>10%</b>. A full gauge plus <b>5 Ki</b> fires it, once per turn. Legendaries have their own signature Ultimates. <b>Warriors have no Ultimate.</b>', ic: '🌟' },
  { t: 'COLOURS', d: 'Every fighter has a colour. <b style="color:#ff5a5a">Red</b> beats <b style="color:#25d366">Green</b> beats <b style="color:#2d9cff">Blue</b> beats <b style="color:#ffcc1f">Yellow</b> beats <b style="color:#b05cff">Purple</b> beats <b style="color:#ff5a5a">Red</b>. Hitting the colour you beat does <b>30% more</b>; hitting the one that beats you does <b>20% less</b>. Watch the <b>ADVANTAGE</b> / <b>WEAKNESS</b> tag over your fighter.', ic: '🎨' },
  { t: 'TAGGING', d: 'Tap a bench fighter to tag them in, <b>once per turn</b>, even after attacking. The fighter who leaves sits out your next <b>two turns</b>. Tagging in the right colour is the main way to turn a fight around.', ic: '🔄' },
  { t: 'TIPS', d: 'Save Ki for your Ultimate when the gauge is nearly full. Tag a fighter out before they get knocked out. The last fight of each saga is much harder than the stages before it.', ic: '💡' },
]
const tutKey = () => S7 ? 's7-tut' : 'aut-tut'

export function tutorial(onDone) {
  const ov = document.createElement('div'); ov.className = 'tut' + (S7 ? ' s7-tut' : ''); let i = 0
  const STEPS_ = S7 ? S7_STEPS : STEPS
  const draw = () => {
    const s = STEPS_[i]
    ov.innerHTML = `<div class="tut-card"><div class="tut-ic">${s.ic}</div><span class="tut-n">HOW TO PLAY · ${i + 1} / ${STEPS_.length}</span><h3>${s.t}</h3><p>${s.d}</p>
      <div class="tut-dots">${STEPS_.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="tut-btns"><button class="tut-skip">${i ? 'BACK' : 'SKIP'}</button><button class="tut-next">${i === STEPS_.length - 1 ? "LET'S FIGHT" : 'NEXT'}</button></div></div>`
    ov.querySelector('.tut-next').onclick = () => { sfx('click'); if (i < STEPS_.length - 1) { i++; draw() } else close() }
    ov.querySelector('.tut-skip').onclick = () => { sfx('soft'); if (i) { i--; draw() } else close() }
  }
  const close = () => { try { localStorage.setItem(tutKey(), '1') } catch { } ov.remove(); onDone && onDone() }
  draw(); document.body.append(ov)
}
export const seenTutorial = () => { try { return localStorage.getItem(tutKey()) === '1' } catch { return false } }


// Settings: ULTIMATE ANIMATIONS off = skip every Ultimate cutscene
// REVIVAL cut-in (Revival units). Letterbox, the old form shakes and shatters into shards, darkness,
// a rotating halo of divine glyphs, a pillar of light with rising sparks, then the new form slams in.
export function s7RevivalFX(f) { return new Promise(res => {
  if (!document.getElementById('s7rv-css')) { const st = document.createElement('style'); st.id = 's7rv-css'; st.textContent = `
.s7rv{position:fixed;inset:0;z-index:9999;background:radial-gradient(circle at 50% 50%,#1a0a24,#030106 70%);overflow:hidden;cursor:pointer;--c:#c77dff;--c2:#ff4ad8;--W:min(44vh,66vw);animation:rvIn .3s ease-out}
.s7rv.out{animation:rvOut .4s ease-in forwards}.s7rv.shk{animation:rvShk .5s 2.05s}
.s7rv i{position:absolute;display:block;pointer-events:none}
.s7rv .bar{left:0;right:0;height:11vh;background:#000;z-index:20;animation:rvBar .5s cubic-bezier(.2,.8,.2,1) both}.s7rv .bar.t{top:0;transform-origin:top}.s7rv .bar.b{bottom:0;transform-origin:bottom}
.s7rv .card{left:50%;top:50%;width:var(--W);aspect-ratio:736/1040;transform:translate(-50%,-50%)}
.s7rv .sh{inset:0;background:center/cover;border-radius:1.2vh;animation:rvSh 1.5s ease-in both}
.s7rv .sh.p{animation:rvFly 1s 1.15s cubic-bezier(.3,.1,.6,1) forwards,rvDark 1.15s ease-in both}
.s7rv .crk{inset:0;background:linear-gradient(115deg,transparent 47%,#fff 49%,transparent 51%),linear-gradient(30deg,transparent 31%,#fff 32%,transparent 33%),linear-gradient(160deg,transparent 62%,#fff 63%,transparent 64%),linear-gradient(75deg,transparent 70%,#fff 71%,transparent 72%);filter:drop-shadow(0 0 1vh var(--c2));opacity:0;animation:rvCrk 1.2s ease-in forwards}
.s7rv .halo{left:50%;top:46%;width:80vh;height:80vh;transform:translate(-50%,-50%) scale(0);border-radius:50%;opacity:0;
  background:repeating-conic-gradient(from 0deg,transparent 0 6deg,color-mix(in srgb,var(--c) 70%,transparent) 6deg 7deg),radial-gradient(circle,transparent 54%,var(--c2) 55%,transparent 57%,transparent 64%,var(--c) 65%,transparent 66%);
  -webkit-mask:radial-gradient(circle,transparent 40%,#000 52%,#000 70%,transparent 72%);mask:radial-gradient(circle,transparent 40%,#000 52%,#000 70%,transparent 72%);filter:drop-shadow(0 0 2vh var(--c));animation:rvHalo 3.4s 1.3s ease-out forwards}
.s7rv .halo.b{width:56vh;height:56vh;animation:rvHalo2 3.4s 1.45s ease-out forwards}
.s7rv .pil{left:50%;top:-10%;width:34vw;height:120%;transform:translateX(-50%) scaleX(0);background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--c) 70%,transparent),#fff,color-mix(in srgb,var(--c) 70%,transparent),transparent);filter:blur(8px);mix-blend-mode:screen;animation:rvPil 1.3s 1.55s ease-out forwards}
.s7rv .sp{bottom:-2vh;width:.5vh;height:3vh;border-radius:1vh;background:linear-gradient(#fff,var(--c2));box-shadow:0 0 1.4vh var(--c2);opacity:0;animation:rvSp 1.8s ease-out infinite}
.s7rv .rg{left:50%;top:50%;width:10vh;height:10vh;border-radius:50%;border:.7vh solid #fff;box-shadow:0 0 3vh var(--c2),inset 0 0 3vh var(--c);transform:translate(-50%,-50%) scale(0);opacity:0;animation:rvRing 1s 2.05s ease-out forwards}
.s7rv .rg.b{border-color:var(--c2);animation-delay:2.2s}
.s7rv .new{left:50%;top:50%;width:var(--W);aspect-ratio:736/1040;transform:translate(-50%,-50%);background:center/cover;border-radius:1.2vh;opacity:0;box-shadow:0 0 0 .3vh #fff,0 0 7vh var(--c),0 0 18vh var(--c2);animation:rvNew 2.2s 2s cubic-bezier(.2,1.5,.4,1) forwards}
.s7rv .new::after{content:'';position:absolute;inset:0;border-radius:1.2vh;background:linear-gradient(100deg,transparent 35%,rgba(255,255,255,.85) 50%,transparent 65%);background-size:250% 100%;animation:rvSweep 1s 2.6s ease-in-out both}
.s7rv .fl{inset:0;background:radial-gradient(circle,#fff,var(--c2) 60%,transparent);opacity:0;z-index:15;animation:rvFl .7s 2s ease-out}
.s7rv .tx{left:0;right:0;bottom:15vh;text-align:center;z-index:21;font:900 clamp(46px,11vh,140px) 'Barlow Condensed',Impact,sans-serif;letter-spacing:.3em;color:#fff;text-shadow:0 0 2vh var(--c),0 0 5vh var(--c2),0 0 10vh var(--c2);opacity:0;animation:rvTx .7s 2.35s cubic-bezier(.2,1.3,.4,1) forwards}
.s7rv .sub{left:0;right:0;bottom:11.5vh;text-align:center;z-index:21;font:700 clamp(13px,2.3vh,26px) 'Barlow Condensed',sans-serif;letter-spacing:.45em;color:var(--c2);opacity:0;animation:rvSub .6s 2.75s ease-out forwards}
.s7rv .ln{left:50%;top:7vh;z-index:21;transform:translateX(-50%);font:italic 700 clamp(14px,2.6vh,30px) 'Barlow Condensed',sans-serif;letter-spacing:.12em;color:#fff;opacity:0;white-space:nowrap;animation:rvSub .6s 3s ease-out forwards}
@keyframes rvIn{from{opacity:0}}@keyframes rvOut{to{opacity:0;transform:scale(1.04)}}
@keyframes rvBar{from{transform:scaleY(0)}}
@keyframes rvShk{0%,100%{transform:none}20%{transform:translate(1.2vh,-.8vh)}40%{transform:translate(-1.2vh,.8vh)}60%{transform:translate(.8vh,.6vh)}80%{transform:translate(-.6vh,-.4vh)}}
@keyframes rvSh{0%{filter:none;transform:none}30%{filter:brightness(1.2) saturate(1.3)}45%,55%,65%{transform:translateX(-.5vh)}50%,60%,70%{transform:translateX(.5vh)}100%{filter:brightness(.6) saturate(.5)}}
@keyframes rvDark{0%{filter:none}100%{filter:brightness(.35) saturate(.3) hue-rotate(-20deg)}}
@keyframes rvFly{0%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(.6);filter:brightness(0)}}
@keyframes rvCrk{0%,35%{opacity:0}75%{opacity:1}100%{opacity:0}}
@keyframes rvHalo{0%{opacity:0;transform:translate(-50%,-50%) scale(.2) rotate(0)}25%{opacity:1}100%{opacity:.85;transform:translate(-50%,-50%) scale(1) rotate(120deg)}}
@keyframes rvHalo2{0%{opacity:0;transform:translate(-50%,-50%) scale(.2) rotate(0)}25%{opacity:1}100%{opacity:.7;transform:translate(-50%,-50%) scale(1) rotate(-160deg)}}
@keyframes rvPil{0%{transform:translateX(-50%) scaleX(0);opacity:1}35%{transform:translateX(-50%) scaleX(1)}100%{transform:translateX(-50%) scaleX(.15);opacity:0}}
@keyframes rvSp{0%{opacity:0;transform:translateY(0)}20%{opacity:1}100%{opacity:0;transform:translateY(-95vh)}}
@keyframes rvRing{0%{opacity:1;transform:translate(-50%,-50%) scale(0)}100%{opacity:0;transform:translate(-50%,-50%) scale(16)}}
@keyframes rvNew{0%{opacity:0;transform:translate(-50%,-50%) scale(1.8);filter:brightness(4)}30%{opacity:1;transform:translate(-50%,-50%) scale(.95);filter:brightness(1.6)}55%{transform:translate(-50%,-50%) scale(1.02);filter:none}100%{opacity:1;transform:translate(-50%,-50%) scale(1.06)}}
@keyframes rvSweep{from{background-position:150% 0}to{background-position:-50% 0}}
@keyframes rvFl{0%{opacity:1}100%{opacity:0}}
@keyframes rvTx{0%{opacity:0;letter-spacing:1em;transform:scale(1.3)}100%{opacity:1;letter-spacing:.3em;transform:none}}
@keyframes rvSub{from{opacity:0;transform:translate(var(--x,0),1.5vh)}to{opacity:1;transform:translate(var(--x,0),0)}}`; document.head.append(st) }
  const I = f.card.intro || {}, w = document.createElement('div'); w.className = 's7rv shk'
  if (I.col) w.style.setProperty('--c', I.col); if (I.col2) w.style.setProperty('--c2', I.col2)
  const old = f.s7oldUrl || f.card.url, esc = x => String(x || '').replace(/[<>&"']/g, '')
  // the old card split into 9 jagged shards that fly apart
  const P = [[0,0,40,0,35,38,0,30],[40,0,100,0,100,25,60,35,35,38],[0,30,35,38,30,65,0,70],[35,38,60,35,65,62,30,65],[60,35,100,25,100,60,65,62],[0,70,30,65,40,100,0,100],[30,65,65,62,70,100,40,100],[65,62,100,60,100,100,70,100]]
  const shards = P.map((q, i) => { const pts = []; for (let k = 0; k < q.length; k += 2) pts.push(q[k] + '% ' + q[k + 1] + '%')
    const cx = q.filter((_, k) => k % 2 === 0).reduce((a, b) => a + b) / (q.length / 2) - 50, cy = q.filter((_, k) => k % 2).reduce((a, b) => a + b) / (q.length / 2) - 50
    return `<i class="sh p" style="background-image:url('${old}');clip-path:polygon(${pts.join(',')});--dx:${cx * 1.6}vh;--dy:${cy * 1.6 + 6}vh;--r:${(i % 2 ? 1 : -1) * (20 + i * 9)}deg"></i>` }).join('')
  const sparks = Array.from({ length: 34 }, (_, i) => `<i class="sp" style="left:${(i * 29) % 100}%;animation-delay:${1.6 + (i % 9) * .17}s;animation-duration:${1.4 + (i % 5) * .3}s"></i>`).join('')
  w.innerHTML = `<i class="bar t"></i><i class="bar b"></i><i class="halo"></i><i class="halo b"></i><i class="pil"></i>${sparks}
    <i class="card">${shards}<i class="crk"></i></i><i class="rg"></i><i class="rg b"></i><i class="new" style="background-image:url('${f.card.url}')"></i><i class="fl"></i>
    <i class="ln" style="--x:-50%">"${esc(I.revive || 'You cannot kill a god.')}"</i><i class="tx">REVIVAL</i><i class="sub">${esc(f.card.name).toUpperCase()} · ${esc(f.card.ver).toUpperCase()}</i>`
  document.body.append(w)
  let gone = false; const done = () => { if (gone) return; gone = true; w.classList.add('out'); setTimeout(() => { w.remove(); res() }, 400) }
  setTimeout(() => w.onclick = done, 900); setTimeout(done, 5200) }) }
function S7NOULT() { try { return localStorage.getItem('s7-ultanim') === 'off' } catch { return false } }
function NU_superCut(...a) { return S7NOULT() ? Promise.resolve() : superCut(...a) }
function NU_ultraCut(...a) { return S7NOULT() ? Promise.resolve() : ultraCut(...a) }

// ================= ENDLESS CLIMB =================
// Run state is saved per fighter (by card key): HP share, KO, buffs, unique gauges, once-per-fight flags and Climb Stacks.
export const CLIMB_DMG = 5, CLIMB_DR = 2, CLIMB_DR_CAP = 30, CLIMB_MAX = 200
const CLIMB_KEEP = ['s7rage', 's7rOv', 's7tsk', 's7pride', 's7pOv', 's7lgDone', 's7g', 's7survUsed', 's7rescued', 's7akUsed', 's7guardUsed', 's7ramp', 's7taken', 's7hits', 's7dgStack', 's7lowDone', 's7x10Done', 's7heals', 'climbS', 'shieldHp', 'pveGauge']
export function climbApply(B, C) {
  const st = C.st || {}
  for (const f of B.you.team) {
    f.climbOn = 1; const v = st[f.key]; if (!v) continue
    if (v.ko) { f.ko = true; f.hp = 0 } else f.hp = Math.max(1, Math.round(f.max * v.hp))
    if (v.b) f.s7b = v.b.map(x => ({ ...x }))
    for (const k of CLIMB_KEEP) if (v[k] != null) f[k] = k === 'shieldHp' ? Math.round(f.max * v[k]) : v[k]
  }
  if (C.ki != null) B.you.ki = Math.min(10, C.ki)
  if (C.gauge != null) B.you.gauge = C.gauge
  if (B.you.team[B.you.active]?.ko) B.you.active = Math.max(0, B.you.team.findIndex(f => !f.ko))
  if (C.immune) for (const f of B.ai.team) f.climbImm = C.immune
}
export function climbSnap(B, prev) {
  const st = JSON.parse(JSON.stringify(prev || {}))
  for (const f of B.you.team) {
    const v = { hp: f.ko ? 0 : +(f.hp / f.max).toFixed(4), ko: f.ko ? 1 : 0 }
    if (f.s7b && f.s7b.length) v.b = f.s7b.filter(x => x.t > 0).map(x => ({ ...x }))
    for (const k of CLIMB_KEEP) if (f[k] != null && f[k] !== 0) v[k] = k === 'shieldHp' ? +(f.shieldHp / f.max).toFixed(4) : f[k]
    st[f.key] = v
  }
  return st
}
