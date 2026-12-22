import { PATCH_VERSION, S7_PATCH_VERSION } from './patch-notes.js?v=s7pn7'
import { LV_MAX, lvNeed, trainingQuote } from './training.js?v=1'
import { CRUCIBLE_STAGES, CRUCIBLE_ITEM_CAP, crucibleReward } from './crucible.js?v=claude-gshard'
import { chronById, CHRONICLES } from './chronicle.js?v=s7ch5'
import { CLIMB_N, CLIMB_REST, CLIMB_MILE } from './climb.js?v=c1'
import { GEAR_BASES, TIERS as GEAR_TIERS, SLOT_TIER, rollGear, rollSub, gearReqOk, GEAR_REQ, S7_GEAR } from './gear.js?v=s7g7'
import { NEW_GEN_ZONES } from './new-gen-zones.js?v=top1'
import { draftWeek, draftOffers, createDraft, pickDraftCard, draftEnemyTeam, finishDraftRound, DRAFT_REWARDS } from './draft-gauntlet.js?v=1'
import { deadZoneReward, deadZoneCleared } from './deadzone-rewards.js?v=u6dz1'
import { campaignMission, campaignRewardUnlocks } from './transfer-campaign.js?v=claude-1'
import { LAST_DOOR_CHAPTERS, LAST_DOOR_ZONES, LAST_DOOR_ARCS, LAST_DOOR_RIVALS, RESCUE_NAMES } from './last-door.js?v=claude-dzbal-1'
import { RIVALRY_TITLE } from './rivalry.js?v=claude-dzbal-1'
import { spendableCopies } from './qol.js?v=qol-1'
import { WAR_REWARD, WAR_TITLE, warLanes, warLineupError, warScore } from './war.js?v=qol-1'
// Anime Ultimate Team — in-browser game engine.
// Replaces serve.js: same rules, same actions. The save lives in Supabase (one row), with a localStorage copy.
// It answers the app's existing fetch('/api/...') calls, so app.js did not need rewriting.
const CFG = window.AUT_CONFIG || {}
import { useSevenStars, loadOldSave, initAccount, loadSave, storeSave, claimCoinGrant, claimPlayerGrants, publish, me, backupSave, listBackups, loadBackup, deleteBackup, reportError } from './account.js?v=s7acc2bbb'
let LS_SAVE = 'aut-save-v3'
// the old single-player key (from the ?key= link era), used once to move that save onto your account
let OLDKEY = null; try { OLDKEY = localStorage.getItem('aut-key') } catch { }
async function legacySave() {
  if (!OLDKEY || !CFG.apiKey) return null
  try { const r = await fetch('https://firestore.googleapis.com/v1/projects/' + CFG.projectId + '/databases/(default)/documents/aut_saves/' + encodeURIComponent(OLDKEY) + '?key=' + CFG.apiKey); if (!r.ok) return null; const d = await r.json(); return JSON.parse(d.fields.data.stringValue) } catch { return null }
}
const SB = true
// never yank the page mid-fight: background reloads wait until the battle screen is closed
function safeReload() { const go = () => document.body.classList.contains('in-battle') ? setTimeout(go, 2000) : location.reload(); go() }
async function cloudLoad() { const d = await loadSave(); return d ? { data: d } : null }
let cloudBusy = false, cloudAgain = false
async function cloudSave() {
  if (cloudBusy) { cloudAgain = true; return }
  cloudBusy = true
  try { await storeSave(S); setSync('ok'); publish(summary()) } catch (error) {
    setSync('err')
    if (error.code === 'stale-player-grant') safeReload()
    // background tab lost the race: un-stamp so it reloads the newer cloud save when shown again
    if (error.code === 'stale-background') { S.savedAt = S.prevSavedAt; try { localStorage.removeItem(LS_SAVE) } catch { } } // its stale copy also just hit the shared local save - drop it so the cloud (newer) wins on load
  }
  cloudBusy = false
  if (cloudAgain) { cloudAgain = false; cloudSave() }
}
function summary() {
  const P = S.profile, own = Object.keys(P.club.cards).filter(k => byKey(k)), team = P.team.filter(k => k && byKey(k))
  return { level: levelOf(P.xp || 0).lv, cards: own.length, packs: P.club.packs || 0, cleared: (P.battle && P.battle.cleared) || 0, wins: (P.battle && P.battle.wins) || 0, losses: (P.battle && P.battle.losses) || 0,
    pvpWins: (P.battle && P.battle.pvpW) || 0, title: P.eq && P.eq.title ? (COSMETICS[P.eq.title]?.name || (achList().find(x => 'title_ach_' + x.id === P.eq.title) || {}).rw?.title || '') : '', avatar: P.avatar || '', achN: Object.keys(P.ach || {}).length, border: (P.eq && P.eq.border) || '', rivals: Object.fromEntries(Object.entries(P.rivals || {}).map(([k, v]) => [k, [v.w, v.l]])), bossScore: P.boss && P.boss.day === Math.floor(Date.now() / 864e5) ? P.boss.day * 1e9 + P.boss.best : 0, rating: team.length ? Math.round(team.reduce((n, k) => n + byKey(k).ovr, 0) / team.length) : 0, team, showcase: (P.showcase || []).filter(k => byKey(k)) }
}
function setSync(s) { document.documentElement.dataset.sync = s }

// ---------------- cards ----------------
let CARDS = []
const cards = () => CARDS
const byKey = k => CARDS.find(c => c.key === k)

// ---------------- economy ----------------
const BASE = { C: 200, U: 500, R: 1400, E: 4500, L: 16000, M: 60000, X: 220000 }
const MID = { C: 68, U: 76, R: 82, E: 87, L: 92, M: 96, X: 98.5 }
const PACKS = {
  bronze: { name: 'Bronze Pack', cost: 500 },
  silver: { name: 'Silver Pack', cost: 1200 },
  standard: { name: 'Gold Pack', cost: 1500 },
  jumbo: { name: 'Jumbo Gold', cost: 3600, size: 12 },
  lightning: { name: 'Lightning Pack', cost: 6000, stock: 3 },
  premium: { name: 'Premium Drop', cost: 7500 },
  DBZ: { name: 'Dragon Ball Pack', cost: 2500, anime: 'DBZ' },
  BOR: { name: 'Boruto Pack', cost: 2500, anime: 'BOR' },
  NAR: { name: 'Naruto Pack', cost: 2500, anime: 'NAR' },
  JJK: { name: 'Jujutsu Kaisen Pack', cost: 2500, anime: 'JJK' },
  OP: { name: 'One Piece Pack', cost: 2500, anime: 'OP' },
  MHA: { name: 'Hero Academia Pack', cost: 2500, anime: 'MHA' },
  BC: { name: 'Black Clover Pack', cost: 2500, anime: 'BC' },
  DS: { name: 'Demon Slayer Pack', cost: 2500, anime: 'DS' },
  BLE: { name: 'Bleach Pack', cost: 2500, anime: 'BLE' },
  PKM: { name: 'Pokémon Pack', cost: 2500, anime: 'PKM' },
  OPM: { name: 'One Punch Man Pack', cost: 2500, anime: 'OPM' },
  AOT: { name: 'Attack on Titan Pack', cost: 2500, anime: 'AOT' },
  SL: { name: 'Solo Leveling Pack', cost: 2500, anime: 'SL' },
  DAN: { name: 'Dandadan Pack', cost: 2500, anime: 'DAN' },
  SDS: { name: 'Seven Deadly Sins Pack', cost: 2500, anime: 'SDS' },
  YYH: { name: 'Yu Yu Hakusho Pack', cost: 2500, anime: 'YYH' },
  FF: { name: 'Fire Force Pack', cost: 2500, anime: 'FF' },
  HXH: { name: 'Hunter x Hunter Pack', cost: 2500, anime: 'HXH' },
  FT: { name: 'Fairy Tail Pack', cost: 2500, anime: 'FT' },
  JJBA: { name: 'JoJo Pack', cost: 2500, anime: 'JJBA' },
  BAKI: { name: 'Baki Pack', cost: 2500, anime: 'BAKI' },
  CSM: { name: 'Chainsaw Man Pack', cost: 2500, anime: 'CSM' },
}
// weekly banner: 2 featured Legendary+ cards, rotates every Monday, same for everyone
const BANNER_COST = 3000, PITY_MYTHIC = 80, PITY_FEATURED = 160
const ESPADA_START = Date.UTC(2026, 10, 26), ESPADA_END = Date.UTC(2026, 10, 28) // ends at midnight UK time, end of 27 Nov
const RESURRECCION_FEATURED = ['nel_gamuza', 'ichigo_release_drop', ...[
  'grimmjow', 'ulquiorra', 'starrk', 'barragan', 'harribel',
  'yammy', 'nnoitra', 'zommari', 'szayelaporro', 'aaroniero'
].map(id => id + '_release_drop')]
const SAIYAN_START = Date.UTC(2026, 10, 27), SAIYAN_END = Date.UTC(2026, 11, 5) // Fusion Reborn: 28 Nov to end of 4 Dec
const SAIYAN_FEATURED = ['vegito_potara', 'gogeta_blue_soul_punisher', 'vegeta_majin_pride', 'gohan_ultimate_awakened', 'gohan_future_final_stand']
const PIRATE_FEATURED = ['shanks_divine_departure', 'mihawk_crocodile_cross_guild', 'lucci_cp0_leopard', 'crocodile_sand_king']
// two limited banners at once: the player picks one (P.bannerSel); pending packs stay tied to the one they bought from
const HXTG_START = Date.UTC(2026, 10, 29), HXTG_END = Date.UTC(2026, 11, 6) // Hunters & Ghouls: 00:00 UK 29 Nov to end of 5 Dec
const HXH_FEATURED = ['gon_jajanken', 'zoldyck_family', 'phantom_troupe', 'kurapika_emperor_time', 'silva_zoldyck', 'zeno_zoldyck']
const TG_FEATURED = ['kaneki_white_reaper', 'arima_reaper', 'eto_owl', 'touka_rabbit', 'juuzou_suzuya', 'amon_doujima']
function bannerList(at = Date.now()) {
  if (at >= HXTG_START && at < HXTG_END) { const mk = (id, name, ids) => { const featured = ids.map(i => CARDS.find(c => c.id === i)?.key).filter(Boolean); return featured.length === ids.length ? { id, name, cost: BANNER_COST, featured, ends: HXTG_END, pityMythic: PITY_MYTHIC, pityFeatured: PITY_FEATURED } : null }
    return [mk('hxh-2026-11', 'HUNTERS · THE HOUSE OF ZOLDYCK', HXH_FEATURED), mk('tg-2026-11', 'GHOULS · THE REAPER’S HUNT', TG_FEATURED)].filter(Boolean) }
  if (at < SAIYAN_START || at >= SAIYAN_END) return []
  const mk = (id, name, ids) => { const featured = ids.map(i => CARDS.find(c => c.id === i)?.key).filter(Boolean); return featured.length === ids.length ? { id, name, cost: BANNER_COST, featured, ends: SAIYAN_END, pityMythic: PITY_MYTHIC, pityFeatured: PITY_FEATURED } : null }
  return [mk('saiyan-2026-11', 'FUSION REBORN', SAIYAN_FEATURED), mk('pirate-2026-11', 'EMPERORS & WARLORDS', PIRATE_FEATURED)].filter(Boolean)
}
function banner(at = Date.now(), sel = S && S.profile && S.profile.bannerSel) {
  { const list = bannerList(at); if (list.length) return list.find(b => b.id === sel) || list[0] }
  if (false) {
    const featured = SAIYAN_FEATURED.map(id => CARDS.find(c => c.id === id)?.key).filter(Boolean)
    if (featured.length === SAIYAN_FEATURED.length) return { id: 'saiyan-2026-11', name: 'FUSION REBORN', cost: BANNER_COST, featured, ends: SAIYAN_END, pityMythic: PITY_MYTHIC, pityFeatured: PITY_FEATURED }
  }
  if (at >= ESPADA_START && at < ESPADA_END) {
    const featured = RESURRECCION_FEATURED.map(id => CARDS.find(c => c.id === id)?.key).filter(Boolean)
    if (featured.length === RESURRECCION_FEATURED.length) return {
      id: 'espada-2026-11', name: 'RESURRECCIÓN', cost: BANNER_COST,
      featured, ends: ESPADA_END, pityMythic: PITY_MYTHIC, pityFeatured: PITY_FEATURED
    }
  }
  const wk = Math.floor((at / 864e5 + 3) / 7), top = CARDS.filter(c => !c.season && !c.campaignUnlock && !deadZoneReward(c) && 'LMX'.includes(c.r)).sort((a, b) => a.key < b.key ? -1 : 1)
  if (!top.length) return null
  const rnd = n => { let x = Math.sin(wk * 9301 + n * 49297) * 233280; return x - Math.floor(x) }
  const f1 = top[Math.floor(rnd(1) * top.length)], rest = top.filter(c => c.anime !== f1.anime), f2 = (rest.length ? rest : top)[Math.floor(rnd(2) * (rest.length || top.length))]
  const ends = (wk + 1) * 7 * 864e5 - 3 * 864e5
  return { id: 'b' + wk, name: 'FEATURED BANNER', cost: BANNER_COST, featured: [f1.key, f2.key], ends, pityMythic: PITY_MYTHIC, pityFeatured: PITY_FEATURED }
}
const SHARD_GET = { C: 5, U: 10, R: 25, E: 60, L: 150, M: 300, X: 600 }, SHARD_COST = { C: 40, U: 80, R: 200, E: 500, L: 1500, M: 3000, X: 6000 }
const RK = r => 'CURELMX'.indexOf(r)
// challenges: trade cards in for rewards. per = times per day
const SBCS = [
  { id: 'starter', name: 'Starter Squad', d: 'Any 5 cards.', n: 5, per: 3, rw: { pack: 'silver' } },
  { id: 'story', name: 'Same Story', d: '3 cards from the same anime.', n: 3, same: 1, per: 1, rw: { pack: 'standard' } },
  { id: 'rising', name: 'Rising Stars', d: '4 cards, Rare or better.', n: 4, minR: 'R', per: 1, rw: { pack: 'jumbo' } },
  { id: 'cross', name: 'Crossover', d: '5 cards from 5 different anime, Rare or better.', n: 5, minR: 'R', distinct: 1, per: 1, rw: { coins: 4000, shards: 150 } },
  { id: 'elite', name: 'Elite Trade', d: '3 cards, Epic or better.', n: 3, minR: 'E', per: 1, rw: { pack: 'premium' } },
  { id: 'legend', name: 'Legend Exchange', d: '2 cards, Legendary or better.', n: 2, minR: 'L', per: 1, rw: { pack: 'premium', shards: 600 } },
]
const FREE_EVERY = 12 * 3600e3, FREE_MAX = 2, LIGHT_EVERY = 6 * 3600e3, LIGHT_MAX = 3
const PP_PER_PACK = 5, PP_COST = { C: 35, U: 70, R: 150, E: 450, L: 1400, M: 2400, X: 4000 }
function value(c, lvl = 0) {
  if (!c) return 0
  const v = BASE[c.r] * (1 + (c.ovr - MID[c.r]) / 12) * (1 + .18 * lvl) * (S.market.demand[c.key] || 1)
  return Math.max(50, Math.round(v / 50) * 50)
}
const serMult = k => { const o = S && S.profile.club.cards[k]; return o && o.ser ? (o.ser <= 10 ? 3 : o.ser <= 100 ? 1.5 : 1) : 1 }
const quickSell = (c, lvl) => Math.max(50, Math.round(value(c, lvl) * .2 / 50) * 50)

// ---------------- save ----------------
const today = () => new Date().toISOString().slice(0, 10)
function fresh() {
  return {
    profile: { coins: 5000, xp: 0, pp: 0, club: { cards: {}, packs: 0 }, team: [null, null, null, null, null, null], last: [], pending: {}, claimed: {}, day: { date: today(), opened: 0, sold: 0, bought: 0, awakened: 0, wonder: 0 }, imported: false, free: { charges: FREE_MAX, at: Date.now() }, wonder: { charges: 1, at: Date.now() } },
    market: { listings: [], history: {}, demand: {}, seq: 1, won: [] },
    wonder: [],
    notices: []
  }
}
let S = null
let saveTimer = null
// ---- SAVE BACKUPS: a snapshot per day on this device (last 7) and in the cloud (last 14) ----
const dayId = () => new Date().toISOString().slice(0, 10)
const LS_BAK = () => LS_SAVE + '-backups'
function localBackups() { try { return JSON.parse(localStorage.getItem(LS_BAK())) || {} } catch { return {} } }
function snapshot(force = false, id = dayId()) {
  if (!S) return
  const all = localBackups()
  if (!force && all[id]) return
  all[id] = JSON.stringify(S)
  for (const k of Object.keys(all).sort().slice(0, -7)) delete all[k]
  try { localStorage.setItem(LS_BAK(), JSON.stringify(all)) } catch { try { const ks = Object.keys(all).sort(); delete all[ks[0]]; localStorage.setItem(LS_BAK(), JSON.stringify(all)) } catch { } }
  if (!S.lastCloudBak || S.lastCloudBak !== id) backupSave(S, id).then(ok => { if (ok) { S.lastCloudBak = id; listBackups().then(l => { for (const b of l.sort((a, b) => a.id < b.id ? -1 : 1).slice(0, -14)) deleteBackup(b.id) }) } })
}
window.AUT_BACKUPS = {
  async list() {
    const loc = Object.entries(localBackups()).map(([id, d]) => { let at = 0, lv = 0, cards = 0; try { const x = JSON.parse(d); at = x.savedAt; lv = levelOf(x.profile.xp || 0).lv; cards = Object.keys(x.profile.club.cards).length } catch { } return { id, savedAt: at, src: 'device', lv, cards } })
    const cl = await listBackups()
    const seen = new Set(loc.map(b => b.id))
    return [...loc, ...cl.filter(b => !seen.has(b.id))].sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))
  },
  async restore(id, src) {
    const data = src === 'cloud' ? await loadBackup(id) : (() => { try { return JSON.parse(localBackups()[id]) } catch { return null } })()
    if (!data || !data.profile) return false
    snapshot(true, 'before-restore')
    data.playerGrantRevision = Math.max(data.playerGrantRevision || 0, S.playerGrantRevision || 0)
    data.savedAt = Date.now(); data.lastCloudBak = S.lastCloudBak
    S = data
    try { localStorage.setItem(LS_SAVE, JSON.stringify(S)) } catch { }
    try { await storeSave(S) } catch { }
    location.reload(); return true
  },
}
// ---- ERROR REPORTING: uncaught errors go to Firestore 'errors' (kept on the device if that fails) ----
{
  const sent = new Set(); let count = 0
  const ver = () => (document.querySelector('script[src*="app.js"]')?.getAttribute('src') || '').split('v=')[1] || ''
  const send = (msg, stack) => {
    msg = String(msg || 'Unknown error').slice(0, 500); const sig = msg + (stack || '').slice(0, 120)
    if (sent.has(sig) || count >= 10 || /ResizeObserver|Script error\.?$|extension:\/\//.test(msg + stack)) return
    sent.add(sig); count++
    const rec = { msg, stack: String(stack || '').slice(0, 1500), ver: ver(), page: location.hash || '#home', ua: navigator.userAgent.slice(0, 200), at: Date.now() }
    const keep = () => { try { const q = JSON.parse(localStorage.getItem('aut-errors') || '[]'); q.push(rec); localStorage.setItem('aut-errors', JSON.stringify(q.slice(-20))) } catch { } }
    reportError(rec).then(ok => { if (!ok) keep() }, keep)
  }
  window.addEventListener('error', e => send(e.message, e.error && e.error.stack || (e.filename + ':' + e.lineno)))
  window.addEventListener('unhandledrejection', e => send(e.reason && e.reason.message || e.reason, e.reason && e.reason.stack))
  window.AUT_REPORT = send
}
let savePending = false
function save(immediate = false) {
  clearTimeout(saveTimer); savePending = true
  const persist = () => { savePending = false; S.prevSavedAt = S.savedAt || 0; S.savedAt = Date.now(); try { localStorage.setItem(LS_SAVE, JSON.stringify(S)) } catch { } cloudSave(); snapshot() }
  if (immediate) persist()
  else saveTimer = setTimeout(persist, 600)
}
function rollDay() { const P = S.profile; if (P.day.date !== today()) P.day = { date: today(), opened: 0, sold: 0, bought: 0, awakened: 0, wonder: 0 } }
const weekId = () => 'w' + Math.floor((Date.now() / 864e5 + 3) / 7)
let warSchedule
function currentWarLanes(week) {
  if (warSchedule?.week !== week) warSchedule = { week, lanes: warLanes(CARDS, week) }
  return warSchedule.lanes
}
function warState(P) {
  const week = weekId()
  if (P.war?.week !== week) P.war = { week, run: null, paid: false }
  return P.war
}
function rollWeek() { const P = S.profile; if (!P.week || P.week.id !== weekId()) P.week = { id: weekId(), opened: 0, sold: 0, bought: 0, awakened: 0, wonder: 0, epic: 0, legend: 0 } }
function bump(k, n = 1) { rollDay(); rollWeek(); const P = S.profile; P.day[k] = (P.day[k] || 0) + n; P.week[k] = (P.week[k] || 0) + n; const L = P.life || (P.life = {}); L[k] = (L[k] || 0) + n }
function rollCharge(F, every, max) { while (F.charges < max && Date.now() - F.at >= every) { F.charges++; F.at += every } if (F.charges >= max) F.at = Date.now() }
const WONDER_EVERY = 6 * 3600e3, WONDER_MAX = 2
function rollCharge2(F) { while (F.n < LIGHT_MAX && Date.now() - F.at >= LIGHT_EVERY) { F.n++; F.at += LIGHT_EVERY } if (F.n >= LIGHT_MAX) F.at = Date.now() }
function rollFree() { rollCharge(S.profile.free, FREE_EVERY, FREE_MAX); rollCharge(S.profile.wonder, WONDER_EVERY, WONDER_MAX) }
const notice = (text, kind = 'info') => { S.notices.push({ text, kind, t: Date.now() }); if (S.notices.length > 30) S.notices.shift() }
const cardName = k => { const c = byKey(k); return c ? `${c.name} (${c.ver})` : 'card' }
const PRINT = { C: 9999, U: 7500, R: 5000, E: 2500, L: 1000, M: 500, X: 250 }
const rollSerial = k => { const c = byKey(k), cap = PRINT[c ? c.r : 'C'] || 9999; return 1 + Math.floor(Math.pow(Math.random(), .85) * cap) }
// every new copy gets a serial; the card keeps its lowest (best) one
const giveCard = k => giveCardTo(S.profile, k)
const giveCardTo = (profile, k) => { if (!NEXT && CUT_CARDS.some(c => c.key === k)) { profile.shards = (profile.shards || 0) + 2000; return null } const sr = rollSerial(k), r = giveCard0(k, profile), o = profile.club.cards[k]; if (o) o.ser = Math.min(o.ser || 1e9, sr); return r }
const giveCard0 = (k, profile = S.profile) => { const now = Date.now(), C = profile.club.cards, had = C[k], e = had || (C[k] = { n: 1, first: now, dia: 3, lv: 1, xp: 0, asc: 0 }); if (had) { if ((e.dia || 3) < 7) e.dia = (e.dia || 3) + 1; else e.n++ } e.last = now; return e }
// ---------- LEVEL (1-100) ----------
function addCardXP(o, n) { o.lv = o.lv || 1; o.xp = (o.xp || 0) + n; let up = 0; while (o.lv < LV_MAX && o.xp >= lvNeed(o.lv)) { o.xp -= lvNeed(o.lv); o.lv++; up++ } if (o.lv >= LV_MAX) o.xp = 0; return up }
const addXP = n => { const P = S.profile; P.xp = (P.xp || 0) + n; passP().xp += n * 3 }
// ---------- SEASON PASS: 4-week seasons, 50 tiers, 300 pass XP per tier ----------
const PASS_TIER = 300, PASS_TIERS = 50, PASS_COST = 25000
// season themes, keyed by the season number players see (Season 2 = first themed season)
const SEASON_OFFSET = 740
const THEMES = {
  2: { name: 'RIVALS', jp: 'ライバル', c1: '#ff3b5c', c2: '#2a7bff', tag: 'Iconic rivals face off' },
}
const seasonShown = () => Math.max(1, seasonNo() - SEASON_OFFSET)
const theme = () => THEMES[seasonShown()] || { name: 'SEASON ' + seasonShown(), jp: 'シーズン', c1: '#ffcc00', c2: '#7b2ff2', tag: '' }
const seasonCards = () => CARDS.filter(c => c.season === seasonShown() && !c.campReward && !c.campaignUnlock && !c.campaignEnemy && !deadZoneReward(c)).sort((a, b) => 'CURELMX'.indexOf(a.r) - 'CURELMX'.indexOf(b.r) || a.ovr - b.ovr)
// cosmetics unlocked on the premium track, per theme
const COSMETICS = {
  [RIVALRY_TITLE]: { type: 'title', name: 'Beyond Destruction', d: 'Complete Vegeta vs. Toppo Mastery' },
  [WAR_TITLE]: { type: 'title', name: 'War Sweeper', d: 'Win a Multi-Team War 2–0' },
  frame_rivals: { type: 'frame', name: 'Rivals Frame', d: 'Red and blue split border on every card' },
  title_rival: { type: 'title', name: 'Rival', d: 'Profile title' },
  border_rivals: { type: 'border', name: 'Rivals Ring', d: 'Avatar border' },
  opener_rivals: { type: 'opener', name: 'Clash Opener', d: 'Red vs blue pack opening' },
  title_eternal: { type: 'title', name: 'Eternal Rival', d: 'Profile title' },
  frame_rivals_gold: { type: 'frame', name: 'Rivals Gold Frame', d: 'Animated gold rival border' },
  title_capsule: { type: 'title', name: 'Capsule Kid', d: 'Gacha machine title' },
  frame_capsule: { type: 'frame', name: 'Capsule Frame', d: 'Pastel candy border from the gacha machine' },
}
const PREM_COS = { 3: 'title_rival', 15: 'border_rivals', 20: 'frame_rivals', 30: 'opener_rivals', 45: 'title_eternal', 49: 'frame_rivals_gold' }
const seasonNo = () => Math.floor(Date.now() / 864e5 / 28)
function passP() { const P = S.profile, n = seasonNo(); if (!P.pass || P.pass.season !== n) P.pass = { season: n, xp: 0, prem: false, f: [], p: [] }; return P.pass }
function freeCardTiers() { const L = seasonCards(), n = L.length, MS = [10, 25, 40, 50]; const m = {}; L.forEach((c, i) => { let t = Math.max(2, Math.round(48 * (i + 1) / n)); while ((m[t] || MS.includes(t)) && t > 1) t--; m[t] = c.key }); return m }
function passReward(track, t) {
  // milestones: 10, 25, 40, 50 are the big moments on both tracks
  if (track === 'f') {
    const fc = freeCardTiers()[t]; if (fc) { const c = byKey(fc); return { card: fc, label: c.name + ' · ' + c.ver, season: 1 } }
    if (t === 50) return { pack: 'premium', label: 'Premium Drop', big: 1 }
    if (t === 40) return { pack: 'jumbo', label: 'Jumbo Gold', big: 1 }
    if (t === 25) return { pack: 'jumbo', label: 'Jumbo Gold', big: 1 }
    if (t === 10) return { pack: 'standard', label: 'Gold Pack', big: 1 }
    if (t % 5 === 0) return { pack: 'standard', label: 'Gold Pack' }
    if (t % 3 === 0) return { shards: 60 + t * 3, label: '◆' + (60 + t * 3) + ' shards' }
    if (t % 4 === 0) return { pack: 'silver', label: 'Silver Pack' }
    return { coins: 400 + t * 25, label: (400 + t * 25).toLocaleString() + ' coins' }
  }
  if (PREM_COS[t] && theme().name === 'RIVALS') { const id = PREM_COS[t], C = COSMETICS[id]; return { cos: id, label: C.name, d: C.d, big: t >= 20 ? 1 : 0 } }
  if (t === 50) return { pick: 'M', label: 'Pick any Mythic', big: 1 }
  if (t === 25) return { pick: 'L', label: 'Pick any Legendary', big: 1 }
  if (t === 40) return { pack: 'lightning', label: 'Lightning Pack', big: 1 }
  if (t === 10) return { pack: 'lightning', label: 'Lightning Pack', big: 1 }
  if (t % 5 === 0) return { pack: 'premium', label: 'Premium Drop' }
  if (t % 2 === 0) return { shards: 150 + t * 8, label: '◆' + (150 + t * 8) + ' shards' }
  return { coins: 1200 + t * 50, label: (1200 + t * 50).toLocaleString() + ' coins' }
}
// ---------- RANKED LADDER ----------
const RANKS = [
  { id: 'bronze', name: 'Bronze', at: 0, rw: { coins: 3000 } },
  { id: 'silver', name: 'Silver', at: 300, rw: { coins: 6000, pack: 'standard' } },
  { id: 'gold', name: 'Gold', at: 700, rw: { coins: 10000, pack: 'jumbo' } },
  { id: 'plat', name: 'Platinum', at: 1200, rw: { coins: 15000, pack: 'premium' } },
  { id: 'diamond', name: 'Diamond', at: 1800, rw: { coins: 22000, pack: 'premium', shards: 800 } },
  { id: 'master', name: 'Master', at: 2500, rw: { coins: 30000, pack: 'lightning', shards: 1500 } },
  { id: 'legend', name: 'Legend', at: 3300, rw: { coins: 50000, pack: 'lightning', shards: 3000 } },
]
const rankOf = pts => { let i = 0; RANKS.forEach((r, j) => { if (pts >= r.at) i = j }); return i }
function rankP() {
  const P = S.profile, n = seasonNo()
  if (!P.rank) P.rank = { season: n, pts: 0, best: 0, w: 0, l: 0, streak: 0 }
  if (P.rank.season !== n) {
    const R = RANKS[P.rank.best || 0], w = R.rw
    if (P.rank.w + P.rank.l > 0) { P.coins += w.coins; if (w.pack) P.pending[w.pack] = (P.pending[w.pack] || 0) + 1; if (w.shards) P.shards = (P.shards || 0) + w.shards; notice(`Ranked season over! You finished ${R.name}: +${w.coins.toLocaleString()} coins${w.pack ? ' and a ' + PACKS[w.pack].name : ''}.`, 'gold') }
    const keep = Math.max(0, RANKS[Math.max(0, rankOf(P.rank.pts) - 2)].at)
    P.rank = { season: n, pts: keep, best: rankOf(keep), w: 0, l: 0, streak: 0 }
  }
  return P.rank
}
// ---------- DAILY BOSS ----------
const BOSS_TRIES = 3, BOSS_HP = 45
// Seven Stars boss (atk x1.5, sim: starter squad ~13k dmg, meta ~28k) - coins only, no old-game packs
const S7_BOSS_RW = [{ at: 3000, label: '1,000 coins', coins: 1000 }, { at: 7000, label: '2,500 coins', coins: 2500 }, { at: 12000, label: '4,000 coins', coins: 4000 }, { at: 18000, label: '6,000 coins', coins: 6000 }, { at: 25000, label: '10,000 coins', coins: 10000 }]
const BOSS_RW = [{ at: 1000, label: '1,000 coins', coins: 1000 }, { at: 2500, label: 'Gold Pack', pack: 'standard' }, { at: 4000, label: '2,500 coins + ◆200', coins: 2500, shards: 200 }, { at: 6000, label: 'Premium Drop', pack: 'premium' }, { at: 8000, label: 'Lightning Pack', pack: 'lightning' }]
function bossToday() {
  const day = Math.floor(Date.now() / 864e5), top = CARDS.filter(c => !c.season && 'MX'.includes(c.r)).sort((a, b) => a.key < b.key ? -1 : 1)
  if (!top.length) return null
  let x = Math.sin(day * 7919) * 10000; x -= Math.floor(x)
  const c = top[Math.floor(x * top.length)]
  const AB = [
    { id: 'aoe', d: 'Every 3rd turn it unleashes a wide attack that hits your whole team for 12% of their max HP.' },
    { id: 'stun', d: 'Every 3rd turn its pressure stuns your active fighter, who loses their next turn.' },
    { id: 'burn', d: 'Every 3rd turn it sets your whole team ablaze: 5% HP burn for 3 turns.' },
    { id: 'drain', d: 'Every 3rd turn it drains 3 of your Energy and steals your Ultimate charge.' },
    { id: 'rage', d: 'Every 3rd turn it powers up: +15% damage, stacking all fight long.' },
  ]
  const ab = AB[day % AB.length]
  return { day, key: c.key, hpMult: BOSS_HP, tries: BOSS_TRIES, rw: NEXT ? S7_BOSS_RW : BOSS_RW, ends: (day + 1) * 864e5, ab: { ...ab, name: c.mv || 'BOSS ATTACK' } }
}
// ---------- RAID WEEKENDS ----------
// Fri 00:00 -> Mon 00:00 UTC. Everyone hits one shared boss; its HP lives in Firestore.
const RAID_HP = 500000, RAID_TRIES = 3, RAID_BOSSES = ['Story/2c088316237c31915117f8d596539829.jpg', 'Story/e51d1520ff0dc755ba7f4d396c1f2542.jpg', 'Story/muzan final form.jpg', 'Story/Imu.jpg']
const RAID_RW = [{ at: 25000, coins: 3000, label: '3,000 coins' }, { at: 60000, pack: 'jumbo', label: 'Jumbo Gold' }, { at: 120000, pack: 'premium', label: 'Premium Drop' }, { at: 200000, shards: 3000, tickets: 3, label: '◆3,000 + 3 Tickets' }]
function raidNow() {
  const now = Date.now(), day = Math.floor(now / 864e5), dow = (day + 4) % 7 // 0 = Sunday
  const daysSinceFri = (dow + 2) % 7, friDay = day - daysSinceFri, active = daysSinceFri <= 2
  const wk = Math.floor(friDay / 7), key = RAID_BOSSES[wk % RAID_BOSSES.length]
  const AB = [{ id: 'aoe', d: 'Every 3rd turn it hits your whole team for 12% of their max HP.' }, { id: 'drain', d: 'Every 3rd turn it drains 3 Energy and steals your Ultimate charge.' }, { id: 'rage', d: 'Every 3rd turn it powers up: +15% damage, stacking.' }, { id: 'burn', d: 'Every 3rd turn it burns your whole team for 3 turns.' }]
  const c = byKey(key)
  return { id: 'r' + wk, key, active, hp: RAID_HP, tries: RAID_TRIES, rw: RAID_RW, starts: friDay * 864e5, ends: (friDay + 3) * 864e5, next: (friDay + 7) * 864e5, hpMult: 30, ab: { ...AB[wk % AB.length], name: c ? c.mv : 'RAID ATTACK' } }
}
function raidP() { const P = S.profile, R = raidNow(), d = Math.floor(Date.now() / 864e5); if (!P.raid || P.raid.id !== R.id) P.raid = { id: R.id, day: d, tries: 0, best: 0, total: 0, got: [], win: 0 }; if (P.raid.day !== d) { P.raid.day = d; P.raid.tries = 0 } return P.raid }
function bossP() { const P = S.profile, d = Math.floor(Date.now() / 864e5); if (!P.boss || P.boss.day !== d) P.boss = { day: d, tries: 0, best: 0, total: 0, got: [] }; return P.boss }
// ---------- LOGIN STREAK ----------
const LOGIN_RW = [{ coins: 3000 }, { coins: 5000 }, { pack: 'silver' }, { shards: 800 }, { coins: 10000, tickets: 2 }, { pack: 'premium' }, { pack: 'premium', coins: 25000, shards: 2000, tickets: 5 }]
// streak milestones: a one-off bonus the day you hit them
const STREAK_MS = { 7: { coins: 20000, msg: '1-week streak' }, 14: { coins: 40000, shards: 2000, msg: '2-week streak' }, 30: { coins: 100000, shards: 5000, premium: 3, msg: '30-day streak' }, 60: { coins: 200000, shards: 10000, premium: 5, msg: '60-day streak' } }
function loginP() { const P = S.profile, d = Math.floor(Date.now() / 864e5); if (!P.login) P.login = { last: 0, streak: 0 }; const L = P.login; if (L.last && d - L.last > 1) L.streak = 0; return { L, d, can: L.last !== d, next: L.last !== d ? (L.streak % 7) : ((L.streak - 1) % 7) } }
// ---------- ACHIEVEMENTS ----------
const ANIME_NAMES = { BERSERK: 'Berserk', BAKI: 'Baki', YYH: 'Yu Yu Hakusho', SDS: 'Seven Deadly Sins', AOT: 'Attack on Titan', PKM: 'Pokémon', DBZ: 'Dragon Ball', NAR: 'Naruto', BOR: 'Boruto', JJK: 'Jujutsu Kaisen', OP: 'One Piece', MHA: 'Hero Academia', BC: 'Black Clover', DS: 'Demon Slayer', BL: 'Blue Lock', JJBA: 'JoJo', HXH: 'Hunter x Hunter', BLE: 'Bleach', CSM: 'Chainsaw Man', FT: 'Fairy Tail', FF: 'Fire Force', YGO: 'Yu-Gi-Oh!', TG: 'Tokyo Ghoul' }
function achList() {
  const P = S.profile, own = k => !!P.club.cards[k], C = CARDS.filter(c => !c.season), B = P.battle || {}, n = Object.keys(P.club.cards).filter(k => byKey(k)).length
  const has = r => C.some(c => c.r === r && own(c.key)), cnt = r => C.filter(c => c.r === r && own(c.key)).length
  const L = [
    { id: 'col25', g: 'COLLECTION', name: 'Collector', d: 'Own 25 different cards', p: n, need: 25, rw: { coins: 2000 } },
    { id: 'col100', g: 'COLLECTION', name: 'Hoarder', d: 'Own 100 different cards', p: n, need: 100, rw: { coins: 8000, shards: 300 } },
    { id: 'colall', g: 'COLLECTION', name: 'Completionist', d: 'Own every card in the game', p: C.filter(c => own(c.key)).length, need: C.length, rw: { coins: 50000, title: 'Completionist' } },
    { id: 'myth5', g: 'COLLECTION', name: 'Mythic Hunter', d: 'Own 5 Mythic cards', p: cnt('M'), need: 5, rw: { coins: 10000, title: 'Mythic Hunter' } },
    { id: 'rainbow', g: 'COLLECTION', name: 'Over the Rainbow', d: 'Pull a Rainbow Secret card', p: has('X') ? 1 : 0, need: 1, rw: { coins: 15000, title: 'Rainbow Pull' } },
    { id: 'packs100', g: 'COLLECTION', name: 'Pack Addict', d: 'Open 100 packs', p: P.club.packs || 0, need: 100, rw: { coins: 5000, pack: 'premium' } },
    { id: 'win25', g: 'BATTLE', name: 'Fighter', d: 'Win 25 battles', p: B.wins || 0, need: 25, rw: { coins: 3000 } },
    { id: 'win100', g: 'BATTLE', name: 'Warlord', d: 'Win 100 battles', p: B.wins || 0, need: 100, rw: { coins: 10000, title: 'Warlord' } },
    { id: 'story', g: 'BATTLE', name: 'Story Complete', d: 'Clear all 10 story stages', p: B.cleared || 0, need: 10, rw: { coins: 5000 } },
    { id: 'tower25', g: 'BATTLE', name: 'Halfway Up', d: 'Clear Tower floor 25', p: (P.tower && P.tower.best) || 0, need: 25, rw: { coins: 6000, shards: 300 } },
    { id: 'tower50', g: 'BATTLE', name: 'Top of the Tower', d: 'Clear Tower floor 50', p: (P.tower && P.tower.best) || 0, need: 50, rw: { coins: 25000, title: 'Tower Master' } },
    { id: 'arcs', g: 'BATTLE', name: 'Arc Hunter', d: 'Complete 3 Story Arcs', p: ARCS.filter(arc => arcCleared(P, arc)).length, need: 3, rw: { coins: 12000, title: 'Arc Hunter' } },
    { id: 'diamond', g: 'BATTLE', name: 'Diamond Hands', d: 'Reach Diamond in Ranked', p: P.rank ? P.rank.best : 0, need: 4, rw: { coins: 10000, title: 'Diamond' } },
    { id: 'legend', g: 'BATTLE', name: 'Living Legend', d: 'Reach Legend in Ranked', p: P.rank ? P.rank.best : 0, need: 6, rw: { coins: 30000, title: 'Legend' } },
    { id: 'boss100k', g: 'BATTLE', name: 'Boss Breaker', d: 'Deal 8,000 damage to a Daily Boss in one fight', p: Math.max(P.bossBestEver || 0, (P.boss && P.boss.best) || 0), need: 8000, rw: { coins: 8000, title: 'Boss Breaker' } },
    { id: 'pvp10', g: 'SOCIAL', name: 'Rival', d: 'Win 10 battles against other players', p: B.pvpW || 0, need: 10, rw: { coins: 5000, title: 'Duelist' } },
    { id: 'streak7', g: 'SOCIAL', name: 'Dedicated', d: 'Reach a 7-day login streak', p: P.login ? P.login.streak : 0, need: 7, rw: { coins: 5000, title: 'Dedicated' } },
    { id: 'rift1', g: 'MODES', name: 'Rift Sealer', d: 'Seal a Dimensional Rift', p: P.riftN || 0, need: 1, rw: { coins: 10000 } },
    { id: 'rift10', g: 'MODES', name: 'Guardian of Worlds', d: 'Seal 10 Dimensional Rifts', p: P.riftN || 0, need: 10, rw: { coins: 50000, title: 'Guardian of Worlds' } },
    { id: 'dzany', g: 'MODES', name: 'Survived the Dead Zone', d: 'Clear any Dead Zone stage', p: Object.values(P.rz || {}).reduce((n, v) => n + v.length, 0), need: 1, rw: { coins: 15000 } },
    { id: 'dzic', g: 'MODES', name: 'Infinity Castle Conquered', d: 'Clear all 5 Infinity Castle stages', p: ((P.rz || {}).rz1 || []).length, need: 5, rw: { coins: 100000, title: 'Demon Slayer' } },
    { id: 'dzdb', g: 'MODES', name: 'Universe Survivor', d: 'Clear all 5 Universe Survival stages', p: ((P.rz || {}).db1 || []).length, need: 5, rw: { coins: 100000, title: 'Universe Survivor' } },
    { id: 'dzpk', g: 'MODES', name: 'Champion of Champions', d: 'Clear all 5 League Gauntlet stages', p: ((P.rz || {}).pk1 || []).length, need: 5, rw: { coins: 100000, title: 'Pokémon Master' } },
    { id: 'dzdt', g: 'MODES', name: 'Dark Tournament Champion', d: 'Clear all 5 Dark Tournament stages', p: ((P.rz || {}).dt1 || []).length, need: 5, rw: { coins: 100000, title: 'Dark Tournament Champion' } },
    ...((((P.vcamp || {}).stars || {})[6] || 0) > 0 ? [{ id: 'vil1', g: 'MODES', name: 'Lord of Darkness', d: 'Beat the Villain Campaign', p: (((P.vcamp || {}).stars || {})[6] || 0) > 0 ? 1 : 0, need: 1, rw: { coins: 50000, title: 'Lord of Darkness' } }] : []),
    ...(Object.values(P.vcamp?.stars || {}).reduce((n, v) => n + v, 0) >= 18 ? [{ id: 'vil18', g: 'MODES', name: 'Perfect Villainy', d: 'Get all 18 stars in the Villain Campaign', p: Object.values((P.vcamp || {}).stars || {}).reduce((n, v) => n + v, 0), need: 18, rw: { coins: 75000 } }] : []),
    { id: 'awk1', g: 'COLLECTION', name: 'Awakened', d: 'Get a card to 7◆ to awaken its Ultimate', p: Object.values(P.club.cards).some(o => (o.dia || 3) >= 7) ? 1 : 0, need: 1, rw: { coins: 20000 } },
    { id: 'awk5', g: 'COLLECTION', name: 'Fully Awakened Squad', d: 'Get 5 different cards to 7◆', p: Object.values(P.club.cards).filter(o => (o.dia || 3) >= 7).length, need: 5, rw: { coins: 60000, title: 'Awakened' } },
    { id: 'streak30', g: 'SOCIAL', name: 'Devoted', d: 'Reach a 30-day login streak', p: P.login ? P.login.streak : 0, need: 30, rw: { coins: 50000, title: 'Devoted' } },
    { id: 'master', g: 'SOCIAL', name: 'Mastery', d: 'Get a card to Mastery 4', p: Math.max(0, ...Object.values(P.mast || {}).map(mastLv)) - 1, need: 4, rw: { coins: 6000, title: 'Master' } },
  ]
  for (const a of Object.keys(ANIME_NAMES)) { const s = C.filter(c => c.anime === a); if (s.length < 5) continue; L.push({ id: 'set_' + a, g: 'SERIES SETS', name: ANIME_NAMES[a] + ' Master', d: 'Own every ' + ANIME_NAMES[a] + ' card', p: s.filter(c => own(c.key)).length, need: s.length, rw: { coins: 4000 + s.length * 300, title: ANIME_NAMES[a] + ' Master' } }) }
  const got = P.ach || {}
  return L.map(x => ({ ...x, p: Math.min(x.p, x.need), done: x.p >= x.need, claimed: !!got[x.id] }))
}
// ---------- EVOLUTIONS ----------
const EVO_COPIES = { C: 3, U: 3, R: 2, E: 2, L: 1, M: 1 }
function evoNext(k) { const c = byKey(k); if (!c || c.season) return []; const rk = RK(c.r), same = CARDS.filter(x => x.name === c.name && !x.season && !x.campaignUnlock && !deadZoneReward(x) && RK(x.r) > rk); if (!same.length) return []; const nr = Math.min(...same.map(x => RK(x.r))); return same.filter(x => RK(x.r) === nr).map(x => x.key) }
const evoShards = to => Math.round(SHARD_COST[byKey(to).r] * .4)
// ---------- GACHA MACHINE ----------
const GACHA_COST = 1000
const GACHA = [
  { w: 30, coins: 500, label: '500 coins' }, { w: 18, coins: 1500, label: '1,500 coins' }, { w: 6, coins: 5000, label: '5,000 coins', rare: 1 },
  { w: 16, shards: 100, label: '◆100 shards' }, { w: 6, shards: 400, label: '◆400 shards', rare: 1 },
  { w: 10, pack: 'silver', label: 'Silver Pack' }, { w: 6, pack: 'standard', label: 'Gold Pack' }, { w: 2, pack: 'premium', label: 'Premium Drop', rare: 1 },
  { w: 3, cos: 'title_capsule', label: 'Title: Capsule Kid', rare: 1 }, { w: 2, cos: 'frame_capsule', label: 'Capsule Frame', rare: 1 },
  { w: 1, card: 'L', label: 'Random Legendary card', rare: 1 },
]
// ---------- FUSION ----------
function fusionRecipes() {
  const C = CARDS.filter(c => !c.season), byName = n => C.filter(c => c.name === n)
  const out = []
  for (const c of C) {
    if (c.campaignUnlock || deadZoneReward(c)) continue
    let parts = null
    if (c.name.includes(' & ')) parts = c.name.split(' & ').map(s => s.trim())
    else if (c.name === 'GOGETA' || c.name === 'VEGITO') parts = ['GOKU', 'VEGETA']
    if (!parts || parts.length !== 2) continue
    const [a, b] = parts.map(byName); if (!a.length || !b.length) continue
    out.push({ out: c.key, a: parts[0], b: parts[1], min: Math.max(0, RK(c.r) - 2), cost: Math.round(SHARD_COST[c.r] * .5) })
  }
  return out
}
// ---------- ARTS DECKS ----------
const ITEMS = {
  senzu: { name: 'SENZU BEAN', anime: 'DBZ', art: 'items/senzu.jpg', cost: 2, desc: 'Fully heals your active fighter and clears burn and freeze.' },
  cylinder: { name: 'MAGIC CYLINDER', anime: 'YGO', art: 'items/cylinder.jpg', cost: 2, desc: 'Trap: the next attack on your active fighter is sent straight back at the attacker.' },
  rumble: { name: "RUMBLE BALL", anime: 'OP', art: 'items/rumble.jpg', cost: 2, desc: "Chopper's Rumble Ball: heals your active fighter 35% and their next attack deals +25%." },
  finger: { name: "CURSED FINGER", anime: 'JJK', art: 'items/finger.jpg', cost: 1, desc: "Sukuna's finger: your next attack deals +60%, but your fighter loses 10% HP." },
  deathnote: { name: "DEATH NOTE", anime: 'DN', art: 'items/deathnote.jpg', cost: 3, desc: "Write their name: the enemy's active fighter is KO'd after 3 of their turns unless they Cleanse." },
  hogyoku: { name: "HOGYOKU", anime: 'BLE', art: 'items/hogyoku.jpg', cost: 2, desc: "The Hogyoku evolves its holder: survives the next lethal hit or status effect at 1 HP and gains +15% PWR, ENG and DEF." },
  wing: { name: "RAINBOW WING", anime: 'PKM', art: 'items/wing.jpg', cost: 3, desc: "Ho-Oh's Rainbow Wing: brings back your first KO'd fighter at 40% HP." },
  scroll: { name: "SEALING SCROLL", anime: 'NAR', art: 'items/scroll.jpg', cost: 2, desc: "Seals the enemy active fighter's passive ability." },
  void: { name: 'INFINITE VOID', anime: 'JJK', art: 'items/void.jpg', cost: 4, desc: 'Domain Expansion: the enemy team loses its next turn, all its Energy and half its Ultimate gauge. Not in PvP.' },
  toon: { name: 'TOON FORCE', anime: 'OP', art: 'items/toon.jpg', cost: 3, desc: 'Gear 5: your fighter dodges every attack and reflects 50% for 2 turns, then is exhausted and loses a turn.' },
  izanagi: { name: 'IZANAGI', anime: 'NAR', art: 'items/izanagi.jpg', cost: 3, desc: 'Rewrite reality: undo the last enemy turn (HP and KOs restored). The user is blinded: -30% damage for the rest of the battle. Not in PvP.' },
  clock: { name: "TIME MAGIC CLOCK", anime: 'BC', art: 'items/clock.jpg', cost: 3, desc: "Julius's Time Magic: the enemy loses their next turn." },
}
const ITEM_MAX = 2
function itemsP() { const P = S.profile; if (!P.items) P.items = { senzu: 1, cylinder: 1 }; if (!P.itemGift1) { P.itemGift1 = 1; for (const k of ['rumble', 'finger', 'deathnote', 'hogyoku', 'wing', 'scroll', 'clock']) P.items[k] = Math.max(1, P.items[k] || 0) } if (!P.itemGift2) { P.itemGift2 = 1; for (const k of ['void', 'toon', 'izanagi']) P.items[k] = Math.max(1, P.items[k] || 0) } return P.items }
const DECK_SIZE = 20, DECK_MAX = { strike: 10, blast: 10, guard: 5, special: 4, burst: 3, charge: 3, transfer: 3, heal: 3, cleanse: 3, senzu: 1, cylinder: 1, rumble: 1, finger: 1, deathnote: 1, hogyoku: 1, wing: 1, scroll: 1, clock: 1, void: 1, toon: 1, izanagi: 1 }, TACTICS = ['burst', 'charge', 'transfer', 'heal', 'cleanse']
const STARTER_DECKS = [
  { name: 'Balanced', c: { strike: 8, blast: 6, guard: 3, special: 3 } },
  { name: 'Dragon Burst', c: { strike: 6, blast: 5, guard: 2, special: 2, burst: 3, transfer: 2 } },
  { name: 'One-Card Carry', c: { strike: 6, blast: 3, guard: 2, special: 2, charge: 3, transfer: 3, heal: 1 } },
  { name: 'Heal Wall', c: { strike: 6, blast: 4, guard: 4, special: 2, heal: 3, cleanse: 1 } },
]
function deckP() { const P = S.profile; if (!P.decks) P.decks = [{ name: 'Balanced', c: { strike: 8, blast: 6, guard: 3, special: 3 } }, { name: 'Dragon Burst', c: { ...STARTER_DECKS[1].c } }, { name: 'One-Card Carry', c: { ...STARTER_DECKS[2].c } }]; if (P.deckOn == null) P.deckOn = 0; return P.decks }
function deckOk(c) { let n = 0, tac = 0; for (const [k, v] of Object.entries(c || {})) { if (!(k in DECK_MAX) || v < 0 || v > DECK_MAX[k] || v !== Math.round(v)) return 'Bad card count.'; n += v; if (TACTICS.includes(k)) tac += v } if (n !== DECK_SIZE) return 'A deck needs exactly 20 cards.'; if (tac > 8) return 'At most 8 Tactic cards.'; { const it = itemsP(); let ni = 0; for (const k in ITEMS) { if ((c[k] || 0) > (it[k] || 0)) return 'You don\'t own that item.'; ni += c[k] || 0 } if (ni > ITEM_MAX) return 'At most 2 items.' }; if (!c.strike) return 'Add at least one Strike.'; return '' }
// ---------- GETTING STARTED ----------
function onboarding() {
  const P = S.profile, B = P.battle || {}, done = P.onb || {}
  const L = [
    { id: 'guide', t: 'Read the How to Play guide', d: 'Tap HOW TO PLAY on Home.', ok: !!P.guideSeen, rw: 500, go: 'guide' },
    { id: 'pack', t: 'Open your first pack', d: 'Tap FREE PACK on Home. They refill every 12 hours.', ok: (P.club.packs || 0) >= 1, rw: 500, go: 'home' },
    { id: 'team', t: 'Build a team of 6', d: 'Team → Auto Build picks your best cards.', ok: P.team.filter(Boolean).length >= 6, rw: 500, go: 'team' },
    { id: 'story', t: 'Win your first battle', d: 'Battle → Story → Stage 1. Tap AUTO if you get stuck.', ok: (B.cleared || 0) >= 1, rw: 1500, go: 'battle' },
    { id: 'deck', t: 'Look at your Arts Deck', d: 'Team → Arts Deck. Load a starter deck and save it.', ok: !!P.deckEdited, rw: 500, go: 'deck' },
    { id: 'login', t: 'Claim a daily login reward', d: 'Pops up on Home each day.', ok: P.login && P.login.streak >= 1, rw: 500, go: 'home' },
    { id: 'pass', t: 'Claim a Season Pass reward', d: 'Battle → Season Pass. Everything you do earns pass XP.', ok: P.pass && (P.pass.f || []).length >= 1, rw: 500, go: 'pass' },
    { id: 'ranked', t: 'Play a Ranked match', d: 'Battle → Ranked → Find Match.', ok: P.rank && (P.rank.w + P.rank.l) >= 1, rw: 1500, go: 'battle' },
  ]
  return L.map(x => ({ ...x, claimed: !!done[x.id] }))
}
// ---------- MASTERY ----------
const MAST = [0, 60, 180, 400, 750], MAST_RW = [0, 500, 1000, 2500, 5000]
const mastLv = x => MAST.filter(t => x >= t).length
// ---------- AWAKENING TREE ----------
const AWK = [
  { id: 'pwr', name: '+4 POWER', d: 'PWR +4', dup: 1, sh: 1, req: null },
  { id: 'spd', name: '+4 SPEED', d: 'SPD +4', dup: 1, sh: 1, req: null },
  { id: 'def', name: '+4 DEFENSE', d: 'DEF +4', dup: 1, sh: 1, req: null },
  { id: 'dodge', name: '+5% DODGE', d: '5% chance to dodge any hit', dup: 1, sh: 2, req: 'spd' },
  { id: 'dmg', name: '+8% DAMAGE', d: 'All damage +8%', dup: 2, sh: 2, req: 'pwr' },
  { id: 'ovr', name: '+3 RATING', d: 'Overall +3 and all stats +2', dup: 2, sh: 3, req: 'def' },
  { id: 'aw', name: 'AWAKENED', d: 'Awakened foil, +10% HP and +2 rating', dup: 3, sh: 5, req: ['dodge', 'dmg', 'ovr'] },
]
const AWK_SH = { C: 60, U: 100, R: 160, E: 260, L: 420, M: 700, X: 1100 }
// ---------- STORY CAMPAIGN ----------
// each stage: intro scene lines [speaker card name, text], enemy card names, rating, reward coins
const CAMPAIGN = [
  { id: 1, name: 'The Worlds Collide', sub: 'Chapter 1 · Attack on Titan × Naruto', boss: 'Mythic/eren founding titan.jpg', stages: [
    { n: 1, name: 'The Sky Breaks', rating: 72, coins: 1000,
      enemy: ['REINER', 'BERTHOLDT', 'ANNIE', 'ZEKE#81'],
      scene: [
        ['ARMIN', 'Captain. The sky over Shiganshina... it\'s cracking. Like a pane of glass.'],
        ['LEVI', 'Glass doesn\'t bleed smoke. Something\'s coming through.'],
        ['MIKASA', 'Those shapes in the steam. That\'s the Armored Titan. And the Colossal.'],
        ['ARMIN', 'That\'s impossible. Bertholdt is dead. I... I\'m the one who ate him.'],
        ['LEVI', 'Then work out how a dead man walks later. Blades out.']],
      outro: [
        ['ARMIN', 'They didn\'t recognise us. Reiner looked at me like we\'d never met.'],
        ['MIKASA', 'Because to them, we haven\'t. They\'re from before. Before any of it.'],
        ['MIKASA', 'Eren. You haven\'t said a word.'],
        ['EREN', '...I\'ve seen this sky before. In someone else\'s memories.']] },
    { n: 2, name: 'Strangers in the Smoke', rating: 76, coins: 1500,
      enemy: ['NARUTO#83', 'SASUKE#83', 'KAKASHI', 'JIRAIYA', 'MIGHT GUY'], encounter: 'spar',
      scene: [
        ['NARUTO', 'Ugh... Kakashi-sensei? Where\'s the village? Where\'s ANYTHING?'],
        ['KAKASHI', 'Stay sharp. That rift felt like Kamui. Someone pulled us here on purpose.'],
        ['LEVI', 'More of them, falling out of the same crack. Don\'t let them shift.'],
        ['NARUTO', 'Shift?! Hey, wait, we\'re not your enemy!'],
        ['JIRAIYA', 'Save the speech, kid. Soldiers who\'ve lost this much don\'t listen first.']],
      outro: [
        ['KAKASHI', 'Your Titans. Our Tailed Beasts. One great power, split into pieces and handed down through blood.'],
        ['ARMIN', 'You\'re saying our worlds were built the same way?'],
        ['KAKASHI', 'I\'m saying whoever opened that rift knows it too.'],
        ['LEVI', 'Tch. You fight like you mean it. That\'s enough for now.'],
        ['NARUTO', 'So we\'re a team! Believe it!'],
        ['LEVI', 'Don\'t push it.']] },
    { n: 3, name: 'The Man Behind the Mask', rating: 80, coins: 2000,
      enemy: ['OBITO#77', 'REINER'],
      scene: [
        ['KAKASHI', 'There. The air\'s twisting again. I\'d know that technique anywhere.'],
        ['OBITO', 'Kakashi. You followed me across worlds. Still chasing the past.'],
        ['ARMIN', 'It\'s him. He\'s pulling the Warriors out of time, back when they still believed in Marley.'],
        ['OBITO', 'Soldiers who already know how to kill Titans. Why build an army when history already built one for me?'],
        ['KAKASHI', 'Obito. Whatever Madara promised you, it isn\'t worth this.']],
      outro: [
        ['OBITO', 'Kill me if you want. The door is already open.'],
        ['OBITO', 'Madara wanted a world without war. And this world has a god buried in its sand.'],
        ['KAKASHI', 'A god?'],
        ['EREN', '...The Founding Titan.'],
        ['MIKASA', 'Eren, how do you know that\'s what he means?']] },
    { n: 4, name: 'Red Clouds Over Paradis', rating: 84, coins: 2500,
      enemy: ['PAIN', 'itachi_mangekyo', 'OBITO#85'],
      scene: [
        ['PAIN', 'Shinobi and soldiers standing side by side. Pain has a way of uniting people.'],
        ['JIRAIYA', 'Nagato. Still hiding behind those eyes.'],
        ['ITACHI', 'Naruto. Turn back. You don\'t understand what\'s waiting at the end of this.'],
        ['NARUTO', 'Not a chance! You guys always talk like you\'ve already seen the ending!'],
        ['ITACHI', '...Someone has.']],
      outro: [
        ['ITACHI', 'You fought well. Now listen, because I\'ll only say this once.'],
        ['ITACHI', 'Madara and the Beast Titan aren\'t the ones holding the strings. The first crack was opened from your side of the sky.'],
        ['ARMIN', 'Our side? None of us can do anything like that.'],
        ['ITACHI', 'Not with their hands. With their memories. Watch the one who stays quiet.'],
        ['MIKASA', '...Eren?']] },
    { n: 5, name: 'The Beast\'s Bargain', rating: 88, coins: 3000,
      enemy: ['ZEKE#88', 'madara_ten_tails'],
      scene: [
        ['ZEKE', 'Madara and I want the same thing. No more children born just to be fed to war.'],
        ['MADARA', 'The Infinite Tsukuyomi, poured through your Paths. Every living soul dreaming in peace. Forever.'],
        ['LEVI', 'I promised Erwin I\'d cut you down, Zeke. Brought a friend this time? Good. Saves me a trip.'],
        ['ZEKE', 'Eren. You understand, don\'t you? Come and stand beside your brother.'],
        ['EREN', '...Not yet.']],
      outro: [
        ['ZEKE', 'Why... why isn\'t the Coordinate answering me?'],
        ['MADARA', 'The Paths are rejecting the Rinnegan. No... someone is already inside.'],
        ['ARMIN', 'Eren? Eren, where are you going?!'],
        ['EREN', 'I\'m sorry, Armin. I saw all of this, every path. I needed them to tear the sky open.'],
        ['EREN', 'Madara\'s eyes. Zeke\'s blood. Obito\'s door. All of it leads to me.']] },
    { n: 6, name: 'BOSS · Freedom', boss: 1, rating: 92, coins: 5000,
      enemy: ['EREN#94', 'ZEKE#88', 'madara_ten_tails'],
      scene: [
        ['EREN', 'Two worlds. Two endless wars. I can end both of them, and I\'m the only one who can.'],
        ['LEVI', 'Erwin... even you? He\'s dragging the dead along on puppet strings.'],
        ['MIKASA', 'Eren. Please. Come home.'],
        ['EREN', 'I\'m free, Mikasa. For the first time in my life, I\'m actually free.'],
        ['NARUTO', 'I know that look. Sasuke had it too. I dragged him back, and I\'ll drag you back!']],
      outro: [
        ['EREN', 'You won. It doesn\'t matter.'],
        ['EREN', 'The Rumbling is already marching. Not here. Through the rift. Into your world, Naruto.'],
        ['KAKASHI', 'Konoha...'],
        ['ARMIN', 'Then we follow it. All of us.'],
        ['NARUTO', 'Yeah. Whatever\'s waiting on the other side, we face it together.']] },
  ] },
  { id: 2, name: 'The Leaf Trembles', sub: 'Chapter 2 · Naruto × Attack on Titan', boss: 'Story/2c088316237c31915117f8d596539829.jpg', stages: [
    { n: 1, name: 'Footsteps in the Leaf', rating: 0, coins: 1500,
      enemy: ['EREN#94', 'REINER', 'BERTHOLDT'],
      scene: [
        ['MINATO', 'The ground hasn\'t stopped shaking since dawn. Something enormous is walking through the Forest of Death.'],
        ['MIGHT GUY', 'Walls. Walls with faces. And they are walking towards Konoha!'],
        ['ARMIN', 'We followed it through the rift. That\'s the Rumbling. Every one of those is a Colossal Titan.'],
        ['NARUTO', 'Eren! I can see him standing on top of the big one. EREN! TALK TO ME!'],
        ['EREN', '...']],
      outro: [
        ['MINATO', 'We slowed them. Only slowed them. They don\'t bleed, they don\'t tire, and they don\'t stop.'],
        ['MIKASA', 'He didn\'t even look at me.'],
        ['KAKASHI', 'He\'s not marching on Konoha. Look at the path. He\'s heading for the old valley. Where the God Tree once stood.']] },
    { n: 2, name: 'The Uchiha Gambit', rating: 0, coins: 1800,
      enemy: ['SASUKE', 'itachi_mangekyo', 'SHISUI'], encounter: 'spar',
      scene: [
        ['SASUKE', 'We end this quietly. Shisui\'s eye, one genjutsu, and Eren stops walking.'],
        ['ITACHI', 'Kotoamatsukami would rewrite his will. It would also take away the only thing he has left that is his own.'],
        ['SASUKE', 'Then we take it. That\'s cleaner than a war.'],
        ['NARUTO', 'You were gonna do it without telling anyone? That\'s exactly what Eren did to his friends!'],
        ['SASUKE', 'Then stop me, Naruto. Like always.']],
      outro: [
        ['SHISUI', 'He\'s right, Sasuke. A will that\'s rewritten isn\'t saved. It\'s just erased.'],
        ['ITACHI', 'Forgive me. I keep trying to protect people by deciding for them.'],
        ['SASUKE', '...Fine. We do it your way, idiot. But if it fails, I won\'t hesitate.']] },
    { n: 3, name: 'The Tree Remembers', rating: 0, coins: 2200,
      enemy: ['madara_ten_tails', 'obito_six_paths'],
      scene: [
        ['HAGOROMO', 'Children of two worlds, listen. Long ago, a single tree took root. Its seeds fell in more than one place.'],
        ['ARMIN', 'The source of all living things. Ymir touched it in the forest. That\'s where the Titans came from.'],
        ['HAGOROMO', 'And my mother ate its fruit. That is where chakra came from. Your Titans and our chakra are the same power, split apart.'],
        ['MADARA', 'Which means whoever reaches the root first gets both. Thank you, old man. You saved us the search.'],
        ['ZEKE', 'Paths and chakra together. Every living thing, at peace. Isn\'t that what we all wanted?']],
      outro: [
        ['OBITO', 'Stop... Madara, something is pulling on the root from the other side.'],
        ['MADARA', 'Impossible. Nothing should be left on the other side.'],
        ['HAGOROMO', '...Mother.']] },
    { n: 4, name: 'Mother of All Chakra', rating: 0, coins: 2600,
      enemy: ['KAGUYA#94'],
      scene: [
        ['KAGUYA', 'All this noise. Footsteps that shake the earth, a voice crying through the Paths. You woke me.'],
        ['NARUTO', 'Kaguya?! We sealed you!'],
        ['KAGUYA', 'You sealed me in one world. Someone tore open the walls between them. The Founder\'s call was simply loud enough to follow.'],
        ['KAKASHI', 'Someone tore them open? Eren did that.'],
        ['KAGUYA', 'The boy? No. He only knocked. I didn\'t open this door, little ninja. I was invited.']],
      outro: [
        ['HAGOROMO', 'She has taken Madara and Obito\'s chakra. And she is reaching for the Coordinate.'],
        ['ARMIN', 'If she gets the Founding Titan, she gets every Titan and every Eldian alive.'],
        ['MIKASA', 'Then we reach Eren first.']] },
    { n: 5, name: 'Two Founders', rating: 0, coins: 3000,
      enemy: ['YMIR', 'ZEKE#81'],
      scene: [
        ['YMIR', 'She is pulling us. I can feel her hands on the Paths.'],
        ['REINER', 'My body won\'t listen. Get away from me, all of you!'],
        ['ANNIE', 'She\'s using us like Eren did. Like Marley did. Same chains, new master.'],
        ['MIKASA', 'Then I\'ll cut the chain. Eren, if you can hear me, you\'re not alone in there.'],
        ['EREN', 'Mikasa...?']],
      outro: [
        ['EREN', 'I saw every path. In every one, she wins if I stay on this road.'],
        ['EREN', 'I wanted freedom so badly I never asked who opened the door for me.'],
        ['NARUTO', 'Then stop running and fight with us. That\'s the one path you never tried.'],
        ['EREN', '...Yeah. Let\'s end her.']] },
    { n: 6, name: 'BOSS · The Progenitor', boss: 1, rating: 0, coins: 5000,
      enemy: ['KAGUYA', 'YMIR'],
      scene: [
        ['KAGUYA', 'Two Founders. Two worlds. One root. Everything returns to me.'],
        ['EREN', 'Not this time. I stopped the Rumbling. Every step of it ends with you.'],
        ['NARUTO', 'Sasuke! Eren! Everybody! All at once!'],
        ['SASUKE', 'Try to keep up.'],
        ['MIKASA', 'Together, Eren.']],
      outro: [
        ['KAGUYA', 'Sealed again... but it doesn\'t matter. The walls are broken. They will stay broken.'],
        ['HAGOROMO', 'The rift is spreading faster than before. Something on the other side is pulling it wider.'],
        ['BEERUS', '(far away) Hmm. Someone is breaking the multiverse. How rude. Whis, find out who.']] },
  ] },
  { id: 3, name: 'Gods of Destruction', sub: 'Chapter 3 · Dragon Ball', boss: 'Story/e51d1520ff0dc755ba7f4d396c1f2542.jpg', stages: [
    { n: 1, name: 'A Bored God', rating: 0, coins: 2000,
      enemy: ['BEERUS'], encounter: 'spar',
      scene: [
        ['GOKU', 'Hey Vegeta, did you feel that? It\'s like the whole sky just hiccupped.'],
        ['VEGETA', 'Of course I felt it. That rift dumped a forest and three Titans into my wife\'s garden.'],
        ['BEERUS', 'Worlds are leaking into each other. It\'s messy. It\'s ugly. I\'m going to destroy all of them and start fresh.'],
        ['GOKU', 'Hold on, Lord Beerus! There are people in those worlds!'],
        ['BEERUS', 'Then you have until I finish my pudding to give me a better idea.']],
      outro: [
        ['BEERUS', 'Fine. You have a little time. If you can find who is cracking the walls, I won\'t erase everything.'],
        ['GOKU', 'Deal! ...Uh, how do we find them?'],
        ['VEGETA', 'Follow the biggest, angriest power level. That\'s always how it works.']] },
    { n: 2, name: 'The Legendary Rift', rating: 0, coins: 2400,
      enemy: ['BROLY', 'JIREN'],
      scene: [
        ['GOHAN', 'Dad! A rift opened right over the wasteland. Something came through screaming!'],
        ['BROLY', 'KAKAROT!'],
        ['VEGETA', 'Broly. Of course it\'s Broly. And Jiren behind him? Who keeps sending us the worst possible guests?'],
        ['JIREN', 'I was pulled here against my will. Strength is the only thing I trust. Show me yours.']],
      outro: [
        ['JIREN', 'This was not my fight. Someone sent me through deliberately. They wanted us to tear each other apart.'],
        ['GOKU', 'Someone\'s using the rifts like doors. On purpose.'],
        ['GOHAN', 'Then where does the door lead from?']] },
    { n: 3, name: 'Rose in the Ashes', rating: 0, coins: 2800,
      enemy: ['GOKU BLACK#88'],
      scene: [
        ['GOKU BLACK', 'Son Goku. We meet again, in a world even more broken than the last one.'],
        ['GOKU', 'Black?! We beat you!'],
        ['GOKU BLACK', 'In one timeline. But now there are no timelines. Only rifts. And I hold the key to every one of them.'],
        ['VEGETA', 'A key. Who would hand YOU a key?']],
      outro: [
        ['GOKU BLACK', 'A voice. A beautiful voice from a throne no one is allowed to see.'],
        ['GOKU BLACK', 'It said mortals had ruined enough worlds. I agreed.'],
        ['GOKU', 'Then we take that key off you.']] },
    { n: 4, name: 'Fusion Dance', rating: 0, coins: 3200,
      enemy: ['BEERUS'], encounter: 'spar', guest: 'gogeta_super_saiyan_blue',
      scene: [
        ['BEERUS', 'Enough. If you mortals can\'t stop him, I will erase this world with him in it.'],
        ['VEGETA', 'You\'d kill everyone just to stop one man?'],
        ['BEERUS', 'I\'m a god of destruction. It\'s literally the job description.'],
        ['GOKU', 'Vegeta. Only one thing\'s strong enough to stop both of them.'],
        ['VEGETA', 'Don\'t you dare say it... fine. FUSION!']],
      outro: [
        ['GOGETA', 'Hmph. Two minds, one body, zero patience.'],
        ['BEERUS', '...Alright. That was entertaining. I\'ll hold off. For now.']] },
    { n: 5, name: 'The Key Between Worlds', rating: 0, coins: 3600,
      enemy: ['GOKU BLACK'], encounter: 'break-guard',
      scene: [
        ['GOKU BLACK', 'Do you understand yet? Each world you save is another world for mortals to ruin.'],
        ['GOHAN', 'And who decided that? You? Or the voice?'],
        ['GOKU BLACK', 'The voice only showed me the truth. Someone has to sit on the throne above every world.'],
        ['VEGETA', 'Then that someone is about to lose their favourite puppet.']],
      outro: [
        ['GOKU BLACK', 'You can\'t stop it. The rifts are already spreading into every world.'],
        ['GOKU', 'Then why are you running?'],
        ['GOKU BLACK', 'I\'m not running. I\'m going ahead.']] },
    { n: 6, name: 'BOSS · Rift Walker', boss: 1, rating: 0, coins: 6000,
      enemy: ['GOKU BLACK#88'], encounter: 'second-phase',
      scene: [
        ['GOKU BLACK', 'Behold. The power of every world I have walked through. Rosé, sharpened by a thousand rifts.'],
        ['GOKU', 'You talk too much.'],
        ['VEGETA', 'For once, Kakarot, we agree.'],
        ['BEERUS', 'Go on, then. Impress me.']],
      outro: [
        ['GOKU BLACK', 'Laugh while you can. The next world is already bleeding. A king of curses and a king of demons... and they are about to meet.'],
        ['WHIS', '(appearing) The rift he escaped through leads to a world of cursed energy. And the trail is... sun-shaped.'],
        ['GOKU', 'Sun-shaped?'],
        ['WHIS', 'Someone is signing their work.']] },
  ] },
  { id: 4, name: 'Curse of the Crimson Moon', sub: 'Chapter 4 · Jujutsu Kaisen × Demon Slayer', boss: 'Story/muzan final form.jpg', stages: [
    { n: 1, name: 'Demons in Shibuya', rating: 0, coins: 2400,
      enemy: ['AKAZA', 'DOMA', 'GYUTARO', 'HANTENGU', 'KAIGAKU'],
      scene: [
        ['ITADORI', 'Since when do curses have pupils with kanji in them?'],
        ['TANJIRO', 'Those aren\'t curses. They\'re demons. Upper Moons. They followed the rift into your world.'],
        ['AKAZA', 'A world with no sun? A world full of strong fighters? This is paradise.'],
        ['MEGUMI', 'Great. As if we didn\'t have enough problems.']],
      outro: [
        ['TANJIRO', 'They\'re not hunting people randomly. They\'re searching for something.'],
        ['YUTA', 'Or someone. Strong cursed energy pulls them like moths.'],
        ['ITADORI', '...Sukuna.']] },
    { n: 2, name: 'Flame Hashira', rating: 0, coins: 2600,
      enemy: ['RENGOKU'], encounter: 'spar',
      scene: [
        ['RENGOKU', 'Jujutsu sorcerers! You hide a demon inside your own body?'],
        ['ITADORI', 'It\'s complicated. Sukuna\'s not a demon, he\'s a curse! There\'s a difference!'],
        ['GIYU', 'There isn\'t.'],
        ['TANJIRO', 'Wait! Everyone, please! He\'s been fighting it the whole time, just like Nezuko!']],
      outro: [
        ['RENGOKU', 'Your heart burns bright, young sorcerer. I was wrong to judge you.'],
        ['SHINOBU', 'Then we have the same enemy. Good. That makes this much simpler.'],
        ['GOJO', '(walking in) Hey, hey. Did I miss the part where everyone teams up? I love that part.']] },
    { n: 3, name: 'Two Kings', rating: 0, coins: 3000,
      enemy: ['SUKUNA', 'MUZAN'],
      scene: [
        ['SUKUNA', 'So. The coward who hides from the sun has come to my world.'],
        ['MUZAN', 'And the king of curses lives inside a child. How far you have fallen.'],
        ['GETO', 'Gentlemen. Kings shouldn\'t fight. Kings should rule. Together, nothing in either world could stop you.'],
        ['GOJO', 'Ugh. Geto\'s doing the speech again. Okay, Shibuya, round two.']],
      outro: [
        ['GETO', 'Gojo Satoru, you were always the problem. That\'s why I brought this.'],
        ['GOJO', 'Wait. The Prison Realm? Not again—'],
        ['YUTA', 'GOJO-SENSEI!'],
        ['TANJIRO', 'He\'s gone. They sealed him.']] },
    { n: 4, name: 'Without the Strongest', rating: 0, coins: 3400,
      enemy: ['KOKUSHIBO', 'AKAZA', 'DOMA'],
      scene: [
        ['YUTA', 'Gojo-sensei isn\'t coming back this time. It\'s on us now.'],
        ['RENGOKU', 'Then we set our hearts ablaze! Every one of us!'],
        ['KOKUSHIBO', 'Without your strongest... you are just children holding swords.'],
        ['TANJIRO', 'Children holding swords have beaten you before.']],
      outro: [
        ['URAUME', 'You don\'t understand. Lord Muzan doesn\'t want an alliance. He never did.'],
        ['ITADORI', 'What are you talking about?'],
        ['URAUME', 'He\'s going to eat him. He\'s going to eat Sukuna.']] },
    { n: 5, name: 'The Betrayal', rating: 0, coins: 3800,
      enemy: ['MUZAN', 'SUKUNA'],
      scene: [
        ['SUKUNA', 'Muzan. What do you think you are doing with that blood?'],
        ['MUZAN', 'The sun burns me. Curses don\'t burn. With your cursed energy, I become something the sun can\'t touch.'],
        ['SUKUNA', 'You dare?!'],
        ['MUZAN', 'I was promised this. A world without sunlight, and a king to devour. The letters said so.']],
      outro: [
        ['MUZAN', 'Ahh. Yes. This is what it feels like to be complete.'],
        ['TANJIRO', 'Letters? Who sent you letters, Muzan?!'],
        ['MUZAN', 'Every one was sealed with a sun. Ironic, don\'t you think?']] },
    { n: 6, name: 'BOSS · Demon King', boss: 1, rating: 0, coins: 6500,
      enemy: ['MUZAN', 'KOKUSHIBO'], encounter: 'second-phase',
      scene: [
        ['MUZAN', 'Behold the Demon King. Cursed energy in my blood. The night will never end again.'],
        ['YUTA', 'Rika. Full strength. No holding back.'],
        ['RENGOKU', 'Every Hashira! Every sorcerer! Now!'],
        ['TANJIRO', 'This ends with the sunrise, Muzan. In every world.']],
      outro: [
        ['MUZAN', 'You... broke the seal on the Prison Realm with my own blood...'],
        ['GOJO', '(stepping out, stretching) Sorry I\'m late. Did I miss the boss fight? Aw, I did.'],
        ['TANJIRO', 'The letters. They came from one place. A world with a red sea and a city in the sky.'],
        ['GOJO', 'Then let\'s go knock on the throne room door.']] },
  ] },
  { id: 5, name: 'The Empty Throne', sub: 'Chapter 5 · One Piece · Every World Unites', boss: 'Story/Imu.jpg', stages: [
    { n: 1, name: 'Into the New World', rating: 0, coins: 2800,
      enemy: ['AKAINU', 'KIZARU', 'GARP'],
      scene: [
        ['LUFFY', 'Woah! There\'s a guy with a chainsaw dog and a dude made of blue fire on my ship!'],
        ['GOJO', 'Hi. We\'re here to punch a god. You seem like the type who\'d want in.'],
        ['LUFFY', 'Punch a god? I already did that! ...Wait, a different one? I\'M IN!'],
        ['AKAINU', 'Pirates and outsiders. The Marines will bury you all in the sea.']],
      outro: [
        ['LAW', 'The Marines didn\'t care about us. They were stalling. Guarding the road to Mary Geoise.'],
        ['NARUTO', 'Then that\'s where we go.']] },
    { n: 2, name: 'The Emperor\'s Bargain', rating: 0, coins: 3200,
      enemy: ['BLACKBEARD'],
      scene: [
        ['BLACKBEARD', 'Zehahaha! Heroes from every world, all lined up for me! Do you know what one of your powers is worth?'],
        ['SHANKS', 'Teach. You\'re selling to both sides again.'],
        ['BLACKBEARD', 'Of course! The throne pays very, very well.'],
        ['LUFFY', 'You\'re working for them?!']],
      outro: [
        ['BLACKBEARD', 'Working for them? No. I want the throne for myself. I\'ll let you weaken them first.'],
        ['SHANKS', 'Always the opportunist. Luffy, don\'t trust a word from him.']] },
    { n: 3, name: 'The Red Line', rating: 0, coins: 3600,
      enemy: ['ROCKS D. XEBEC'], encounter: 'pressure',
      scene: [
        ['EREN', 'I can feel it through the Paths. Something above the clouds, pulling every rift towards itself.'],
        ['GOKU', 'Yeah. And its power level is... weird. It\'s like it\'s borrowing from everywhere.'],
        ['VEGETA', 'Stealing, you mean.'],
        ['ROCKS D. XEBEC', 'You children think you can climb the Red Line? I tried that once. It didn\'t end well.']],
      outro: [
        ['ROCKS D. XEBEC', 'Go on, then. Show the throne what I couldn\'t. Topple it.'],
        ['LUFFY', 'That\'s the plan!']] },
    { n: 4, name: 'Mary Geoise', rating: 0, coins: 4000,
      enemy: ['AKAINU', 'KIZARU'], encounter: 'relay',
      scene: [
        ['TANJIRO', 'This city smells... wrong. Like the sun, but cold.'],
        ['ITACHI', 'The sun seal. It\'s carved into every wall here.'],
        ['IMU', 'Welcome. You have come so far. Every world, every hero. Exactly as I planned.'],
        ['NARUTO', 'You?! You opened the doors? You called Kaguya? You sent Black and Muzan?'],
        ['IMU', 'I gave each of them what they wanted most. And in return, each of them broke a world for me.']],
      outro: [
        ['IMU', 'Did you not wonder why every villain wanted a throne? I only ever offered one.'],
        ['GOJO', 'So that\'s the trick. Everyone fights for the throne, and the one already on it wins.'],
        ['IMU', 'Now come. Kneel before the empty throne.']] },
    { n: 5, name: 'Every World Unites', rating: 0, coins: 4500,
      enemy: ['IMU', 'BLACKBEARD'], encounter: 'duet',
      scene: [
        ['IMU', 'Kaguya\'s chakra. The Founder\'s Coordinate. Black\'s divinity. Muzan\'s night. I have taken them all.'],
        ['EREN', 'Then we give you something you don\'t have.'],
        ['NARUTO', 'Friends from every world, standing together. You can\'t steal that.'],
        ['GOKU', 'Ha! That sounded cool. Let\'s go!'],
        ['LUFFY', 'EVERYBODY! FREE THE WORLDS!']],
      outro: [
        ['BLACKBEARD', 'Zehahaha... I think I\'ll be leaving now.'],
        ['IMU', 'You think this is my full strength? I haven\'t even stood up from the throne.']] },
    { n: 6, name: 'FINAL BOSS · The Empty Throne', boss: 1, rating: 0, coins: 8000,
      enemy: ['IMU'], encounter: 'second-phase',
      scene: [
        ['IMU', 'Every history erased. Every world rewritten. I will sit above all of them, alone.'],
        ['LUFFY', 'Sounds lonely. And boring. I\'d rather have friends.'],
        ['GOJO', 'Nah, I\'d win.'],
        ['EREN', 'For freedom.'],
        ['NARUTO', 'Believe it!'],
        ['LUFFY', 'GEAR... FIVE!']],
      outro: [
        ['IMU', 'Impossible... a laughing fool...'],
        ['LUFFY', 'Shishishi! The throne\'s empty again!'],
        ['HAGOROMO', 'The rifts are closing. Every world is returning to its place.'],
        ['GOJO', 'Hm. Not every rift. Look. That one\'s still open.'],
        ['ICHIGO', '(from the other side) Hey! Is anyone over there?! Something just came out of the rift into Soul Society!']] },
  ] },
]
CAMPAIGN.push(...LAST_DOOR_CHAPTERS)
// ---------- DEAD ZONE: brutal stages with rules + weaknesses; counters matter more than raw power ----------
const REDZONE = { id: 'rz1', name: 'Twelve Kizuki Gauntlet', sub: 'Dead Zone · Demon Slayer', stages: [
  { n: 1, name: 'Upper Moon Three', boss: 'AKAZA', enemy: ['AKAZA'], boost: 3.2,
    rules: [['Destructive Death', 'Every enemy reflects 30% of the damage it takes', { reflect: 30 }], ['Martial Arts', 'Enemies deal +20% damage', { dmg: 20 }]],
    weak: ['Swordsmen'], weakB: 60, resist: 50, tip: 'Akaza punishes every hit you land. Swordsmen cut through him, and high single hits beat lots of small ones.',
    reward: { coins: 15000, premium: 1 } },
  { n: 2, name: 'Upper Moon Two', boss: 'DOMA', enemy: ['DOMA'], boost: 2.0,
    rules: [['Cryo Lotus', 'Enemy attacks can freeze your fighter', { freeze: 20 }], ['Lotus Bloom', 'Enemies deal +15% damage', { dmg: 15 }]],
    weak: ['S:FF', 'Dragons'], weakB: 70, resist: 50, tip: 'Doma freezes you. Fire burns through ice: Fire Force cards and Dragons hit him hard. Bring Cleanse cards for the freezes.',
    reward: { coins: 20000, premium: 1 } },
  { n: 3, name: 'Upper Moon One', boss: 'KOKUSHIBO', enemy: ['KOKUSHIBO'], boost: 2.1,
    rules: [['Moon Breathing', 'Enemies dodge 30% of attacks', { dodge: 30 }], ['Crescent Moon Blades', 'Enemy Strikes often hit twice', { doubleStrike: 1 }]],
    weak: ['Demon Slayer Corps', 'Gods & Kings'], weakB: 60, resist: 50, tip: 'Kokushibo is hard to hit. Demon Slayers and Gods & Kings break through. Cards that ignore dodge or hit the whole team shine here.',
    reward: { coins: 25000, premium: 1, shards: 2000 } },
  { n: 4, name: 'The Demon King', boss: 'MUZAN', enemy: ['MUZAN'], boost: 2.4,
    rules: [['Endless Regeneration', 'Enemies take 10% less damage', { dr: 10 }], ['Five Brains, Seven Hearts', 'Every enemy survives its first KO', { endure: 1 }]],
    weak: ['S:DS', 'Swordsmen'], weakB: 60, resist: 50, tip: 'Muzan gets back up once. Seal his passive (Sealing Scroll, Makima, Yhwach, Gogeta) to strip his tricks.',
    reward: { coins: 30000, premium: 2, shards: 3000 } },
  { n: 5, name: 'The Remaining Moons', boss: 'GYUTARO', enemy: ['GYUTARO', 'HANTENGU', 'KAIGAKU'], boost: 2.2, final: 1,
    rules: [['The Castle Shifts', 'Enemies dodge 15%', { dodge: 15 }], ['Twelve Kizuki', 'Enemies reflect 15% damage and deal +25% damage', { reflect: 15, dmg: 25 }]],
    weak: ['S:DS', 'Swordsmen', 'Demon Slayer Corps'], weakB: 50, resist: 55, tip: 'The remaining Moons punish repeated hits with reflection. Bring Demon Slayers or Swordsmen and use your highest-impact Arts.',
    reward: { coins: 50000, premium: 3, shards: 5000, tickets: 10 } },
] }
const DARKT = { id: 'dt1', name: 'Demon World Gauntlet', sub: 'Dead Zone · Yu Yu Hakusho', stages: [
  { n: 1, name: 'Urameshi Warm-Up', boss: 'TEAM URAMESHI', enemy: ['TEAM URAMESHI'], boost: 2.6,
    rules: [['Shadow Beast', 'Every enemy swallows the first hit it takes', { firstNull: 1 }], ['Bloodthirsty Crowd', 'Enemies deal +20% damage', { dmg: 20 }]],
    weak: ['S:YYH', 'Rivals'], weakB: 60, resist: 50, tip: 'Every enemy eats your first hit, so open with cheap Strikes, not your big moves. Yu Yu Hakusho fighters and Rivals hit hardest here.',
    reward: { coins: 15000, premium: 1 } },
  { n: 2, name: 'The Black Chapter', boss: 'SENSUI', enemy: ['SENSUI', 'ITSUKI'], boost: 2.3,
    rules: [['Sacred Energy', 'Enemy Specials ignore Guard and deal +30%', { pierceSpec: 1, spec: 30 }], ['Territory', 'Enemies dodge 15%', { dodge: 15 }]],
    weak: ['Urameshi Team', 'Mentors'], weakB: 60, resist: 50, tip: 'Guarding will not save you from Sensui. Out-damage him: the Urameshi Team and Mentors like Genkai are the answer.',
    reward: { coins: 20000, premium: 1 } },
  { n: 3, name: 'Team Toguro', boss: 'toguro_younger_brother_80', enemy: ['toguro_younger_brother_80'], boost: 2.3,
    rules: [['Muscle Control', 'Enemies take 6% less damage with every hit (up to 36%)', { adapt: 6, adaptMax: 36 }], ['Regeneration', 'Enemies endure', {}]],
    weak: ['Urameshi Team', 'Swordsmen'], weakB: 60, resist: 50, tip: 'They get tougher the longer the fight goes. Burst them down fast: big Ultimates and Swordsmen like Hiei and Kuwabara.',
    reward: { coins: 25000, premium: 1, shards: 2000 } },
  { n: 4, name: "Raizen's Hunger", boss: 'RAIZEN', enemy: ['RAIZEN'], boost: 2.2,
    rules: [['Starving King', 'Enemies get +6% damage every turn (up to +48%)', { ramp: 6, rampMax: 48 }], ['Demon World', 'Enemies survive their first KO', { endure: 1 }]],
    weak: ['S:YYH', 'Transformations'], weakB: 60, resist: 50, tip: 'Every turn they get stronger. Transformations and Yu Yu Hakusho fighters end it before Raizen snowballs.',
    reward: { coins: 30000, premium: 2, shards: 3000 } },
  { n: 5, name: '100% Full Power', boss: 'toguro_100_full_power', enemy: ['toguro_100_full_power'], boost: 2.0, final: 1,
    rules: [['More Than Human', 'Enemies take 5% less damage per hit (up to 30%) and deal +25%', { adapt: 5, adaptMax: 30, dmg: 25 }], ['The Final', 'Enemies endure', {}]],
    weak: ['Urameshi Team', 'Rivals', 'S:YYH'], weakB: 55, resist: 55, tip: 'The Dark Tournament final. Full Urameshi Team, a Rival or two, and save your Awakened Ultimates for Toguro.',
    reward: { coins: 50000, premium: 3, shards: 5000, tickets: 10 } },
] }
const DBZONE = { id: 'db1', name: 'Dragon Ball Villain Gauntlet', sub: 'Dead Zone · Dragon Ball', stages: [
  { n: 1, name: 'Return of Frieza', boss: 'frieza_golden_frieza', enemy: ['frieza_golden_frieza'], boost: 2.4,
    rules: [['Death Beam', 'Enemy Strikes pierce Guard', { pierceStrike: 1 }], ['Golden Form', 'Enemies deal +20% damage', { dmg: 20 }]],
    weak: ['Saiyans', 'S:DBZ'], weakB: 60, resist: 50, tip: 'Frieza hates monkeys for a reason. Saiyans and Dragon Ball fighters hit him hardest. Guarding will not stop his Strikes, so heal instead.',
    reward: { coins: 15000, premium: 1 } },
  { n: 2, name: 'The Cell Games', boss: 'CELL', enemy: ['CELL'], boost: 2.2,
    rules: [['Perfect Form', 'Enemies take 10% less damage', { dr: 10 }], ['Self-Destruct', 'Enemies survive their first KO', { endure: 1 }]],
    weak: ['Saiyans', 'Mentors'], weakB: 60, resist: 50, tip: 'Cell out-heals slow teams and comes back once. Saiyans plus Mentors (Gohan and Piccolo) burst him down twice.',
    reward: { coins: 20000, premium: 1 } },
  { n: 3, name: "Kid Buu's Rampage", boss: 'MAJIN BUU', enemy: ['MAJIN BUU'], boost: 2.4,
    rules: [['Pure Chaos', 'Enemies deal +20% damage', { dmg: 20 }], ['Planet Burst', 'Enemy Specials deal +30%', { spec: 30 }]],
    weak: ['Tag Teams', 'Transformations'], weakB: 65, resist: 50, tip: 'Buu regenerates from anything but a huge burst. Fusions, tag units and transformations are the Spirit Bomb here.',
    reward: { coins: 25000, premium: 1, shards: 2000 } },
  { n: 4, name: 'Legendary Super Saiyan', boss: 'BROLY', enemy: ['BROLY'], boost: 2.3,
    rules: [['Endless Rage', 'Enemies get +7% damage every turn (up to +56%)', { ramp: 7, rampMax: 56 }], ['Unstoppable', 'Enemies take 8% less damage', { dr: 8 }]],
    weak: ['Transformations', 'Gods & Kings'], weakB: 60, resist: 50, tip: 'Broly gets scarier every turn. End it fast with transformations and Gods & Kings before his rage peaks.',
    reward: { coins: 30000, premium: 2, shards: 3000 } },
  { n: 5, name: 'Zero Mortal Plan', boss: 'GOKU BLACK#88', enemy: ['GOKU BLACK#88'], boost: 1.9, final: 1,
    rules: [['Rosé', 'Enemies dodge 15% and reflect 15% damage', { dodge: 15, reflect: 15 }], ['Rift Divinity', 'Goku Black deals +25%', { dmg: 25 }]],
    weak: ['Saiyans', 'Transformations', 'Tag Teams'], weakB: 55, resist: 55, tip: 'Face Goku Black in Rosé. Bring a Saiyan transformation or tag unit and plan for his reflect.',
    reward: { coins: 50000, premium: 3, shards: 5000, tickets: 10 } },
] }
const PKZONE = { id: 'pk1', name: 'League Gauntlet', sub: 'Dead Zone · Pokémon · HARDEST', stages: [
  { n: 1, name: 'Gym Challenge', boss: 'LT. SURGE & RAICHU', enemy: ['MISTY & GYARADOS', 'LT. SURGE & RAICHU', 'BEA & MACHAMP', 'KABU & CENTISKORCH', 'BLAINE & RAPIDASH', 'RAIHAN & DURALUDON'], boost: 2.48,
    rules: [['Gym Badges', 'Enemies deal +20% damage', { dmg: 20 }], ['Home Turf', 'Enemies endure', {}]],
    weak: ['S:PKM', 'Rivals'], weakB: 60, resist: 35, tip: 'Six Gym Leaders back to back. Pokémon trainers know their game: bring your own trainers and rival cards.',
    reward: { coins: 15000, premium: 1 } },
  { n: 2, name: 'Villain Teams', boss: 'GIOVANNI & MEWTWO', enemy: ['GIOVANNI & MEWTWO', 'GIOVANNI & NIDOKING', 'TEAM AQUA', 'TEAM MAGMA', 'VOLO & GIRATINA'], boost: 1.84,
    rules: [['Psychic Barrier', 'Every enemy blocks the first 2 hits it takes', { firstNull: 2 }], ['Team Rocket Tricks', 'Enemies dodge 15%', { dodge: 15 }]],
    weak: ['Tag Teams', 'Rivals'], weakB: 60, resist: 35, tip: "Mewtwo's barrier eats your first 2 hits on every enemy. Tag teams hit twice: use cheap Strikes to pop barriers, then go big.",
    reward: { coins: 20000, premium: 1 } },
  { n: 3, name: 'Legendary Dragons', boss: 'N & RESHIRAM', enemy: ['N & RESHIRAM', 'N & ZEKROM', 'WHITE & ZEKROM', 'VOLO & GIRATINA', 'CYNTHIA & GARCHOMP'], boost: 1.77,
    rules: [['Dragon Force', 'Enemies deal +25% damage and dodge 10%', { dmg: 25, dodge: 10 }], ['Blue Flare', 'Enemy Strikes burn 5%', { burn: 5 }]],
    weak: ['Dragons'], weakB: 75, resist: 35, tip: 'Dragons are weak to dragons. Charizards, Garchomp, Natsu, Shenron: anything with the Dragons tag shreds this stage.',
    reward: { coins: 25000, premium: 1, shards: 2000 } },
  { n: 4, name: 'Mega Evolution', boss: 'ALAIN & CHARIZARD X', enemy: ['ALAIN & CHARIZARD X', 'STEVEN & METAGROSS', 'ASH, MISTY & BROCK', 'LEON & CHARIZARD', 'PAUL & ELECTIVIRE'], boost: 1.71,
    rules: [['Key Stone', 'Enemies survive their first KO', { endure: 1 }], ['Mega Power', 'Enemies deal +20% damage', { dmg: 20 }]],
    weak: ['Transformations', 'Rivals'], weakB: 60, resist: 35, tip: 'Everyone Mega Evolves and gets back up once. Fight power with power: transformations and rivals.',
    reward: { coins: 30000, premium: 2, shards: 3000 } },
  { n: 5, name: 'Champion of Champions', boss: 'ASH & HIS TEAM', enemy: ['ASH & HIS TEAM', 'ASH & PIKACHU', 'RED & CHARIZARD', 'LEON & CHARIZARD', 'CYNTHIA & GARCHOMP', 'ASH & GRENINJA'], boost: 1.51, final: 1,
    rules: [['Bond Phenomenon', 'Enemies reflect 15% damage', { reflect: 15, championWeakness: 1 }], ['World Monarch', 'Enemies deal +20% damage', { dmg: 20, worldMonarch: 20 }]],
    weak: ['S:PKM', 'Rivals', 'Dragons'], weakB: 55, resist: 35, tip: 'Every champion, led by Ash at his peak. Your best trainers, rivals like Paul and Gary, and dragons. Kizaru and Aokiji hit this weakness with Specials and Ultimates. Aokiji cancels World Monarch’s bonus against himself. Save Awakened Ultimates for Ash.',
    reward: { coins: 50000, premium: 3, shards: 5000, tickets: 10 } },
] }
const DEADZONES = [REDZONE, DARKT, DBZONE, PKZONE, ...LAST_DOOR_ZONES, ...NEW_GEN_ZONES]
// Seven Stars Dead Zone: its own villains, its own zone id, never mixed with the main game's zones.
// Coins only for now (no packs/shards S7 can't use). Boosts are a first pass - tune with real runs.
export const KI_RATE = 1000, KI_PRICE = { R: 50, L: 200, M: 800, X: 2500 }
const S7_DEADZONES = [{ id: 's7dz1', name: 'Nightmare Sagas', sub: 'Dead Zone · Seven Stars', stages: [
  { n: 1, name: 'Great Ape Rampage', boss: 'nx_great_ape_vegeta', enemy: ['nx_great_ape_vegeta', 'nx_nappa', 'nx_vegeta_saiyan'], hp: 1.02, atk: 1.3,
    rules: [['Full Moon', 'Enemies deal +20% damage', { dmg: 20 }], ['Galick Pressure', 'Enemy Strikes pierce Guard', { pierceStrike: 1 }]],
    weak: ['Earthlings', 'Namekians'], weakB: 50, resist: 30, tip: 'The Great Ape hits everything at once. Earthlings and Namekians hit back hardest - cut the tail, then the prince.',
    reward: { coins: 15000 } },
  { n: 2, name: 'The Ginyu Force', boss: 'nx_ginyu_force', enemy: ['nx_ginyu_force', 'nx_frieza_1st', 'nx_zarbon'], hp: 2.33, atk: 1.4,
    rules: [['Fighting Poses', 'Enemies take 10% less damage', { dr: 10 }], ['Elite Squad', 'Enemy Specials deal +30%', { spec: 30 }]],
    weak: ['Saiyans'], weakB: 55, resist: 30, tip: 'Five elites as one card. Saiyans break their poses fastest.',
    reward: { coins: 20000 } },
  { n: 3, name: "The Emperor's Fury", boss: 'nx_frieza_final', enemy: ['nx_frieza_final', 'nx_frieza_1st', 'nx_cui'], hp: 2.98, atk: 1.5,
    rules: [['Rising Anger', 'Enemies get +7% damage every turn (up to +56%)', { ramp: 7, rampMax: 56 }], ['Death Beam', 'Enemy Strikes pierce Guard', { pierceStrike: 1 }]],
    weak: ['Saiyans', 'Son Family'], weakB: 60, resist: 30, tip: 'Frieza gets angrier every turn. End it fast - Son Family and Saiyans burst him down.',
    reward: { coins: 25000 } },
  { n: 4, name: 'The Perfect Games', boss: 'nx_android17_18', enemy: ['nx_android17_18', 'nx_cell_1st', 'nx_android16'], hp: 0.99, atk: 1.6,
    rules: [['Absorption', 'Enemies survive their first KO', { endure: 1 }], ['Infinite Energy', 'Enemies take 10% less damage', { dr: 10 }]],
    weak: ['Hybrid Saiyans', 'Future Fighters'], weakB: 60, resist: 30, tip: 'Every android comes back once. Hybrid Saiyans and Future fighters finish them twice.',
    reward: { coins: 30000 } },
  { n: 5, name: 'Pure Destruction', boss: 'nx_kid_buu', final: true, enemy: ['nx_kid_buu', 'nx_super_buu', 'nx_fat_buu'], hp: 1.07, atk: 1.75,
    rules: [['Pure Chaos', 'Enemies deal +20% damage', { dmg: 20 }], ['Regeneration', 'Enemies survive their first KO', { endure: 1 }], ['Planet Burst', 'Enemy Specials deal +30%', { spec: 30 }]],
    weak: ['Fused Fighters', 'Saiyans'], weakB: 65, resist: 30, tip: 'The hardest fight in Seven Stars. Every Buu regenerates once. Only a fused or full-Saiyan burst wins it.',
    reward: { coins: 60000 } },
] }, { id: 's7dz2', name: 'Universe 6', sub: 'Dead Zone · Seven Stars', after: 's7dz1', shop: ['nx_frost', 'nx_cabba_ssj', 'nx_hit'], stages: [
  // Universe 6 opens only once Nightmare Sagas is fully cleared, and every stage sits above DZ-5 in difficulty.
  { n: 1, name: "Frost's Trap", boss: 'nx_frost', enemy: ['nx_frost', 'nx_cabba_ssj'], hp: 3.43, atk: 1.6,
    rules: [['Poison Needle', 'Enemy Strikes pierce Guard', { pierceStrike: 1 }], ['Hidden Weapons', 'Enemies deal +20% damage', { dmg: 20 }]],
    weak: ['Saiyans'], weakB: 55, resist: 35, tip: 'Frost fights dirty: Guard will not save you from his Strikes. Hit him hard before the needle lands twice.',
    reward: { coins: 30000 } },
  { n: 2, name: 'Pride of Sadala', boss: 'nx_cabba_ssj', enemy: ['nx_cabba_ssj', 'nx_frost', 'nx_hit'], hp: 0.9, atk: 1.55,
    rules: [['Getting Angry', 'Enemies get +8% damage every turn (up to +48%)', { ramp: 8, rampMax: 48 }], ['Champion Tournament', 'Enemies take 15% less damage', { dr: 15 }]],
    weak: ['Gods'], weakB: 60, resist: 35, tip: 'Cabba learns fast and gets stronger every turn. Gods and God-Ki Saiyans end it before he catches up.',
    reward: { coins: 40000 } },
  { n: 3, name: 'The Legendary Assassin', boss: 'nx_hit', final: true, enemy: ['nx_hit', 'nx_cabba_ssj', 'nx_frost'], hp: 0.65, atk: 1.4,
    rules: [['Time Skip', 'Enemies survive their first KO', { endure: 1 }], ['Pure Progress', 'Enemies deal +20% damage', { dmg: 20 }], ['Perfect Contract', 'Enemies take 15% less damage', { dr: 15 }]],
    weak: ['Gods'], weakB: 65, resist: 35, tip: 'Harder than Pure Destruction. Hit skips time once and never misses. Only Gods break his contract.',
    reward: { coins: 80000 } },
] }, { id: 's7dz3', name: 'Movie Villains', sub: 'Dead Zone · Seven Stars', after: 's7dz2', parts: true, stages: [
  // Four movie villains in release order. Each villain is a two-stage part; beating the part unlocks that villain.
  { n: 1, part: 'TURLES', name: 'Planet Eater', boss: 'nx_turles', enemy: ['nx_turles'], hp: 3.88, atk: 1.6,
    rules: [['Crusher Corps', 'Enemies deal +20% damage', { dmg: 20 }]],
    weak: ['Son Family', 'Saiyans'], weakB: 55, resist: 35, tip: 'Turles alone, fed on the Tree of Might. Saiyans of the Son family know his face.', reward: { coins: 30000 } },
  { n: 2, part: 'TURLES', name: 'Fruit of the Tree of Might', boss: 'nx_turles', enemy: ['nx_turles'], hp: 4.67, atk: 1.7,
    rules: [['Fruit of Might', 'Enemies get +8% damage every turn (up to +48%)', { ramp: 8, rampMax: 48 }], ['Kill Driver', 'Enemy Strikes pierce Guard', { pierceStrike: 1 }]],
    weak: ['Son Family', 'Saiyans'], weakB: 60, resist: 35, tip: 'Every turn the fruit makes him stronger. End it fast.', reward: { coins: 40000, card: 'nx_turles' } },
  { n: 3, part: 'COOLER', name: "Cooler's Revenge", boss: 'nx_cooler', enemy: ['nx_cooler'], hp: 2.4, atk: 1.6,
    rules: [['Armored Squadron', 'Enemies take 15% less damage', { dr: 15 }], ['Death Beam', 'Enemies deal +20% damage', { dmg: 20 }]],
    weak: ['Saiyans', 'Super Saiyan'], weakB: 55, resist: 35, tip: 'Cooler is not Frieza. He does not play with his food.', reward: { coins: 40000 } },
  { n: 4, part: 'COOLER', name: 'The Final Form', boss: 'nx_cooler', enemy: ['nx_cooler', 'nx_turles'], hp: 1.02, atk: 1.6,
    rules: [['Supernova', 'Enemies deal +25% damage', { dmg: 25 }], ['Cold Blood', 'Enemies take 15% less damage', { dr: 15 }]],
    weak: ['Super Saiyan', 'Gods'], weakB: 60, resist: 35, tip: 'Two tyrants from two movies. Kill Cooler before the Supernova lands.', reward: { coins: 50000, card: 'nx_cooler' } },
  { n: 5, part: 'BROLY', name: 'The Legendary Super Saiyan', boss: 'nx_broly_ssj', enemy: ['nx_broly_ssj'], hp: 1.89, atk: 1.6,
    rules: [['Endless Rage', 'Enemies get +10% damage every turn (up to +50%)', { ramp: 10, rampMax: 50 }], ['Saiyan Body', 'Enemies take 15% less damage', { dr: 15 }]],
    weak: ['Vegeta Family', 'Son Family'], weakB: 60, resist: 35, tip: 'Broly only gets angrier. Burst him down early.', reward: { coins: 50000 } },
  { n: 6, part: 'BROLY', name: 'Kakarot!', boss: 'nx_broly_ssj', enemy: ['nx_broly_ssj', 'nx_cooler'], hp: 1.94, atk: 1.6,
    rules: [['Gigantic Meteor', 'Enemy Strikes pierce Guard', { pierceStrike: 1 }], ['Endless Rage', 'Enemies get +8% damage every turn (up to +48%)', { ramp: 8, rampMax: 48 }], ['Legendary Body', 'Enemies take 15% less damage', { dr: 15 }]],
    weak: ['Son Family', 'Vegeta Family'], weakB: 65, resist: 35, tip: 'Broly and Cooler together. The Son and Vegeta families are the only answer.', reward: { coins: 60000, card: 'nx_broly_ssj' } },
  { n: 7, part: 'JANEMBA', name: 'Fusion Reborn', boss: 'nx_janemba', enemy: ['nx_janemba'], hp: 1.95, atk: 1.65,
    rules: [['Hell Gate', 'Enemies survive their first KO', { endure: 1 }], ['Demon Slash', 'Enemies deal +20% damage', { dmg: 20 }]],
    weak: ['Fused Fighters', 'Otherworld Fighters'], weakB: 60, resist: 35, tip: 'Janemba gets back up once. Save something for the second life.', reward: { coins: 60000 } },
  { n: 8, part: 'JANEMBA', name: 'Hell Itself', boss: 'nx_janemba', final: true, enemy: ['nx_janemba', 'nx_broly_ssj', 'nx_cooler'], hp: 0.7, atk: 1.5,
    rules: [['Hell Gate', 'Enemies survive their first KO', { endure: 1 }], ['Dimensional Rift', 'Enemies deal +20% damage', { dmg: 20 }], ['Demon Realm', 'Enemies take 15% less damage', { dr: 15 }]],
    weak: ['Otherworld Fighters', 'Gods'], weakB: 65, resist: 35, tip: 'The hardest fight in Part 1. Every movie villain at once, in Hell.', reward: { coins: 100000, card: 'nx_janemba' } },
] }, { id: 's7dz4', name: 'Zero Mortals', sub: 'Dead Zone · Seven Stars', after: 's7dz3', stages: [
  // The Future banner's villains. Black grows every time he is hit, Zamasu will not stay down.
  { n: 1, name: 'A Familiar Face', boss: 'nx_goku_black', enemy: ['nx_goku_black'], hp: 0.68, atk: 1.65,
    rules: [['Divine Ki', 'Enemies deal +20% damage', { dmg: 20 }], ['Saiyan Body', 'Enemy Strikes pierce Guard', { pierceStrike: 1 }]],
    weak: ['Future Fighters', 'Hybrid Saiyans'], weakB: 60, resist: 35, tip: 'Black learns from every hit. Do not trade blows, burst him.', reward: { coins: 60000 } },
  { n: 2, name: 'Rosé', boss: 'nx_goku_black', enemy: ['nx_goku_black', 'nx_zamasu'], hp: 0.55, atk: 1.65,
    rules: [['Super Saiyan Rosé', 'Enemies get +8% damage every turn (up to +40%)', { ramp: 8, rampMax: 40 }], ['Godly Pride', 'Enemies take 15% less damage', { dr: 15 }]],
    weak: ['Future Fighters', 'Vegeta Family'], weakB: 60, resist: 35, tip: 'The longer it goes, the worse Rosé hits. Kill Black first.', reward: { coins: 60000 } },
  { n: 3, name: 'Immortal', boss: 'nx_zamasu', enemy: ['nx_zamasu', 'nx_goku_black'], hp: 0.29, atk: 1.65,
    rules: [['Immortal Body', 'Enemies survive their first KO', { endure: 1 }], ['Holy Wrath', 'Enemies deal +20% damage', { dmg: 20 }]],
    weak: ['Gods', 'Hybrid Saiyans'], weakB: 60, resist: 35, tip: 'Zamasu cannot die the first time. Save a big hit for his second life.', reward: { coins: 70000 } },
  { n: 4, name: 'The Zero Mortals Plan', boss: 'nx_goku_black', final: true, enemy: ['nx_goku_black', 'nx_zamasu', 'nx_android17_future'], hp: 0.2, atk: 1.6,
    rules: [['Immortal Body', 'Enemies survive their first KO', { endure: 1 }], ['Super Saiyan Rosé', 'Enemies get +8% damage every turn (up to +40%)', { ramp: 8, rampMax: 40 }], ['Divine Judgement', 'Enemies take 15% less damage', { dr: 15 }]],
    weak: ['Future Fighters', 'Gods'], weakB: 65, resist: 35, tip: 'Every timeline ends here. Future Fighters and Gods hit them hardest.', reward: { coins: 100000 } },
] }, { id: 's7dz5', name: 'Hell Fighters', sub: 'Dead Zone · Seven Stars', after: 's7dz4', stages: [
  // The Powerful Opponent banner: Red Ribbon's last androids and the Galactic Pirate, all at once in the end.
  { n: 1, name: "Red Ribbon's Last Weapon", boss: 'nx_android13', enemy: ['nx_android13'], hp: 1.05, atk: 1.65,
    rules: [['Android Body', 'Enemies take 20% less damage', { dr: 20 }], ['Deadly Bomber', 'Enemy Specials pierce Guard', { pierceSpec: 1 }]],
    weak: ['Son Family', 'Vegeta Family'], weakB: 60, resist: 35, tip: '13 is a wall, and Guard will not stop his Specials. Bring raw damage.', reward: { coins: 60000 } },
  { n: 2, name: 'The Galactic Pirate', boss: 'nx_bojack_unbound', enemy: ['nx_bojack_unbound'], hp: 0.7, atk: 1.65,
    rules: [['Unbound', 'Enemies survive their first KO', { endure: 1 }], ['Galactic Buster', 'Enemies deal +20% damage', { dmg: 20 }]],
    weak: ['Hybrid Saiyans', 'Son Family'], weakB: 65, resist: 35, tip: 'Bojack gets back up once. Gohan ended him last time.', reward: { coins: 60000 } },
  { n: 3, name: 'Absorbed Cores', boss: 'nx_android13', enemy: ['nx_android13', 'nx_bojack_unbound'], hp: 0.7, atk: 1.65,
    rules: [['Absorbed Cores', 'Enemies get +8% damage every turn (up to +40%)', { ramp: 8, rampMax: 40 }], ['Movie Monsters', 'Enemies take 15% less damage', { dr: 15 }]],
    weak: ['Saiyans', 'Hybrid Saiyans'], weakB: 60, resist: 35, tip: 'They get stronger every turn. End it fast.', reward: { coins: 70000 } },
  { n: 4, name: "Hell's Gate", boss: 'nx_super17', enemy: ['nx_super17'], hp: 0.78, atk: 1.7,
    rules: [['Energy Absorption', 'Super 17 absorbs the first 2 hits he takes', { firstNull: 2 }], ['Hell Storm', 'Enemies deal +20% damage', { dmg: 20 }]],
    weak: ['GT', 'Son Family'], weakB: 65, resist: 35, tip: 'Super 17 drinks your first two hits. Open with cheap Strikes, save the big ones.', reward: { coins: 80000 } },
  { n: 5, name: 'Hell Fighters', boss: 'nx_super17', final: true, enemy: ['nx_super17', 'nx_android13', 'nx_bojack_unbound'], hp: 0.19, atk: 1.6,
    rules: [['Hell Gate', 'Enemies survive their first KO', { endure: 1 }], ['Hell Storm', 'Enemies deal +20% damage', { dmg: 20 }], ['Android Bodies', 'Enemies take 15% less damage', { dr: 15 }]],
    weak: ['GT', 'Son Family', 'Hybrid Saiyans'], weakB: 60, resist: 35, tip: 'The three of them together. The hardest Dead Zone yet.', reward: { coins: 120000 } },
] }, { id: 's7dz6', name: 'Tournament of Power', sub: 'Dead Zone · Seven Stars', after: 's7dz5', stages: [
  // Part 1 of the Tournament of Power: Universe 11's Pride Troopers and Universe 6's best, up to Full Power Jiren.
  { n: 1, name: 'Pride Troopers', boss: 'nx_toppo', enemy: ['nx_toppo', 'nx_dyspo'], hp: 3.8, atk: 1.6,
    rules: [['Justice Pose', 'Enemies take 15% less damage', { dr: 15 }], ['Light Speed', 'Enemies dodge 20% of attacks', { dodge: 20 }]],
    weak: ['Saiyans', 'Androids'], weakB: 55, resist: 35, tip: 'Dyspo dodges, Toppo walls. Undodgeable Specials and Ki-blast teams cut through.', reward: { coins: 60000 } },
  { n: 2, name: 'Universe 6 Saiyans', boss: 'nx_kale_berserk', enemy: ['nx_kale_berserk', 'nx_caulifla', 'nx_hit_top'], hp: 2.6, atk: 1.6,
    rules: [['Berserk', 'Enemies get +8% damage every turn (up to +40%)', { ramp: 8, rampMax: 40 }], ['Sister Bond', 'Enemies survive their first KO', { endure: 1 }]],
    weak: ['Son Family', 'Frieza Force'], weakB: 60, resist: 35, tip: 'Kale gets angrier every turn and they all get back up once. End it fast.', reward: { coins: 70000 } },
  { n: 3, name: "Hit's Gambit", boss: 'nx_jiren_fp', enemy: ['nx_jiren_fp', 'nx_hit_top'], hp: 2.6, atk: 1.65,
    rules: [['Time-Skip', 'Enemies dodge 15% of attacks', { dodge: 15 }], ['Absolute Strength', 'Enemies take 20% less damage', { dr: 20 }]],
    weak: ['Universe Reps', 'Saiyans'], weakB: 60, resist: 35, tip: 'Hit sets the trap, Jiren finishes it. Take Hit down first.', reward: { coins: 80000 } },
  { n: 4, name: 'Full Power Jiren', boss: 'nx_jiren_fp', final: true, enemy: ['nx_jiren_fp'], hp: 1.9, atk: 1.7,
    rules: [['The Strongest Mortal', 'Enemies take 25% less damage', { dr: 25 }], ['Power Impact', 'Enemy Strikes pierce Guard', { pierceStrike: 1 }], ['Unbreakable', 'Enemies survive their first KO', { endure: 1 }]],
    weak: ['Saiyans', 'Frieza Force', 'Universe Reps'], weakB: 65, resist: 35, tip: 'Jiren gets stronger every hit he takes. Burst him down - Universe 7 hits hardest.', reward: { coins: 120000 } },
] }, { id: 's7fz1', name: 'Inside Buu', sub: 'Festival Dead Zone · Part 1', opens: '2026-12-11T18:00:00Z', stages: [
  // Festival Part 1. Open to everyone from launch (no previous Dead Zone needed).
  { n: 1, name: 'The Candy Beam', boss: 'nx_super_buu', enemy: ['nx_super_buu', 'nx_fat_buu'], hp: 3.4, atk: 1.5,
    rules: [['Majin Body', 'Enemies heal 4% a turn', { regen: 4 }], ['Candy Beam', 'Enemies take 15% less damage', { dr: 15 }]],
    weak: ['Fused Fighters', 'Son Family'], weakB: 60, resist: 35, tip: 'Buu keeps healing. Burst him down before the regen adds up.', reward: { coins: 80000 } },
  { n: 2, name: 'Absorbed', boss: 'nx_super_buu_gohan', enemy: ['nx_super_buu_gohan', 'nx_buuhan_absorbed'], hp: 2.5, atk: 1.6,
    rules: [['Gohan’s Power', 'Enemies get +6% damage every turn (up to +30%)', { ramp: 6, rampMax: 30 }], ['Regeneration', 'Enemies heal 5% a turn', { regen: 5 }]],
    weak: ['Fused Fighters', 'Hybrid Saiyans'], weakB: 60, resist: 35, tip: 'He grows stronger every turn. Fusions and Gohan hit him hardest.', reward: { coins: 100000 } },
  { n: 3, name: 'Inside Buu', boss: 'nx_kid_buu', enemy: ['nx_kid_buu', 'nx_super_buu_gohan'], hp: 2.3, atk: 1.65,
    rules: [['Pure Majin', 'Enemies dodge 12% of attacks', { dodge: 12 }], ['Endless Body', 'Enemies heal 5% a turn', { regen: 5 }]],
    weak: ['Fused Fighters', 'Saiyans'], weakB: 65, resist: 35, tip: 'Inside his body nothing stays down. Hit hard and fast.', reward: { coins: 120000 } },
  { n: 4, name: 'Super Vegito', boss: 'nx_super_buu_gohan', final: true, enemy: ['nx_super_buu_gohan'], hp: 1.85, atk: 1.75,
    rules: [['Absorbed Everything', 'Enemies take 25% less damage', { dr: 25 }], ['Regeneration', 'Enemies survive their first KO', { endure: 1 }]],
    weak: ['Fused Fighters', 'Son Family', 'Hybrid Saiyans'], weakB: 70, resist: 35, tip: 'One against three. Super Vegito was made for this fight.', reward: { coins: 150000 } },
] }, { id: 's7fz2', name: "The Demon King", sub: 'Festival Dead Zone · Part 2', opens: '2026-12-20T00:00:00Z', stages: [
  // Festival Part 2. Gomah every stage, stronger each time. HP carries over.
  { n: 1, name: 'Gomah', boss: 'nx_gomah', enemy: ['nx_gomah'], hp: 8, atk: 1.9,
    rules: [["Demon King's Decree", 'Enemies take 10% less damage', { dr: 10 }]],
    weak: ['Daima', 'Saiyans'], weakB: 60, resist: 35, tip: 'His first hit drains your Ki and halves your buffs. Save your burst until after.', reward: { coins: 90000 } },
  { n: 2, name: 'The Third Eye', boss: 'nx_gomah', enemy: ['nx_gomah'], hp: 5.5, atk: 2,
    rules: [['Third Eye', 'Enemies take 25% less damage', { dr: 25 }], ['All-Seeing', 'Enemies dodge 10% of attacks', { dodge: 10 }]],
    weak: ['Daima', 'Saiyans'], weakB: 60, resist: 35, tip: 'He keeps sealing your Ki. Fighters that hit hard without Specials shine here.', reward: { coins: 110000 } },
  { n: 3, name: 'Demon King Gomah', boss: 'nx_gomah', final: true, enemy: ['nx_gomah'], hp: 5.5, atk: 2.05,
    rules: [['Demon King', 'Enemies take 25% less damage', { dr: 25 }], ['Rising Fury', 'Enemies get +10% damage every turn (up to +60%)', { ramp: 10, rampMax: 60 }], ['Third Eye Awakened', 'Enemies survive their first KO', { endure: 1 }]],
    weak: ['Daima', 'Saiyans', 'Son Family'], weakB: 65, resist: 35, tip: 'He gets stronger every turn and gets back up once. SSJ4 Goku was made for this fight.', reward: { coins: 160000 } },
] }, { id: 's7fz3', name: 'Wrath of the Legendary', sub: 'Festival Dead Zone · Part 3', opens: '2026-12-20T00:00:00Z', stages: [
  // Festival Part 3. Broly every stage and he only gets angrier. Big burst feeds his rage.
  { n: 1, name: 'The Glacier', boss: 'nx_broly_fp', enemy: ['nx_broly_fp'], hp: 6.5, atk: 1.9,
    rules: [['Saiyan Instinct', 'Enemies take 15% less damage', { dr: 15 }]],
    weak: ['Movie Heroes', 'Fused Fighters'], weakB: 60, resist: 35, tip: 'He learns fast. Kill him before the rage stacks pile up.', reward: { coins: 100000 } },
  { n: 2, name: 'Wrathful', boss: 'nx_broly_fp', enemy: ['nx_broly_fp'], hp: 6, atk: 2.05,
    rules: [['Wrath', 'Enemies take 25% less damage', { dr: 25 }], ['Rage', 'Enemies get +8% damage every turn (up to +48%)', { ramp: 8, rampMax: 48 }]],
    weak: ['Movie Heroes', 'Fused Fighters'], weakB: 60, resist: 35, tip: 'Every hit you land makes him angrier. Fewer, bigger hits beat lots of small ones.', reward: { coins: 130000 } },
  { n: 3, name: 'Full Power Broly', boss: 'nx_broly_fp', final: true, enemy: ['nx_broly_fp'], hp: 6, atk: 2.1,
    rules: [['Legendary Super Saiyan', 'Enemies take 30% less damage', { dr: 30 }], ['Endless Rage', 'Enemies get +10% damage every turn (up to +60%)', { ramp: 10, rampMax: 60 }], ['Unstoppable', 'Enemies survive their first KO', { endure: 1 }]],
    weak: ['Movie Heroes', 'Fused Fighters', 'Son Family'], weakB: 65, resist: 35, tip: 'Only a fusion stopped him in the movie. Gogeta Blue was made for this.', reward: { coins: 180000 } },
] }, { id: 's7fz4', name: 'Red Ribbon Returns', sub: 'Festival Dead Zone · Part 3', opens: '2026-12-20T00:00:00Z', stages: [
  // Festival Part 3. The Gammas guard the lab, then Cell Max wakes up.
  { n: 1, name: 'Gamma Guard', boss: 'nx_gamma', enemy: ['nx_gamma'], hp: 16, atk: 3.6,
    rules: [['Red Ribbon Armour', 'Enemies take 20% less damage', { dr: 20 }], ['Superhero Reflexes', 'Enemies dodge 10% of attacks', { dodge: 10 }]],
    weak: ['Movie Heroes', 'Namekians'], weakB: 60, resist: 35, tip: 'They are hard to hit and harder to hurt. Specials ignore dodge.', reward: { coins: 90000 } },
  { n: 2, name: "Dr. Hedo's Lab", boss: 'nx_gamma', enemy: ['nx_gamma'], hp: 12, atk: 3.2,
    rules: [['Lab Defences', 'Enemies take 30% less damage', { dr: 30 }], ['Overclock', 'Enemies get +8% damage every turn (up to +40%)', { ramp: 8, rampMax: 40 }]],
    weak: ['Movie Heroes', 'Namekians'], weakB: 60, resist: 35, tip: 'The longer it goes the harder they hit. Bring damage.', reward: { coins: 120000 } },
  { n: 3, name: 'Cell Max', boss: 'nx_cell_max', final: true, enemy: ['nx_cell_max'], hp: 11, atk: 3.1,
    rules: [['Giant', 'Enemies take 25% less damage', { dr: 25 }], ['Rampage', 'Enemies get +10% damage every turn (up to +60%)', { ramp: 10, rampMax: 60 }], ['Unfinished', 'Enemies survive their first KO', { endure: 1 }]],
    weak: ['Movie Heroes', 'Namekians', 'Son Family'], weakB: 65, resist: 35, tip: 'Specials hit his weak point for extra damage. Beast Gohan and Orange Piccolo were made for this.', reward: { coins: 170000 } },
] }, { id: 's7dz7', name: 'The Final Three', sub: 'Dead Zone · Seven Stars', after: 's7dz6', stages: [
  // Part 2 of the Tournament of Power: the fused warrior, a God of Destruction and Jiren past his limit.
  { n: 1, name: 'Kefla', boss: 'nx_kefla', enemy: ['nx_kefla'], hp: 5.2, atk: 1.65,
    rules: [['Potara Speed', 'Enemies dodge 15% of attacks', { dodge: 15 }], ['Fusion Surge', 'Enemies get +8% damage every turn (up to +40%)', { ramp: 8, rampMax: 40 }]],
    weak: ['Universe Reps', 'Androids'], weakB: 60, resist: 35, tip: 'Kefla gets faster and angrier every turn. Undodgeable Specials and fast KOs win this.', reward: { coins: 90000 } },
  { n: 2, name: 'God of Destruction', boss: 'nx_toppo_god', enemy: ['nx_toppo_god', 'nx_dyspo'], hp: 2.7, atk: 1.7,
    rules: [['Hakai Aura', 'Enemies take 20% less damage', { dr: 20 }], ['Destruction', 'Enemy Specials pierce Guard', { pierceSpec: 1 }]],
    weak: ['Saiyans', 'Universe Reps'], weakB: 60, resist: 35, tip: 'Toppo walls and his Hakai cuts through Guard. Bring damage that ignores defence.', reward: { coins: 100000 } },
  { n: 3, name: 'Limit Broken', boss: 'nx_jiren_lb', enemy: ['nx_jiren_lb', 'nx_toppo_god'], hp: 2.15, atk: 1.75,
    rules: [['Beyond the Limit', 'Enemies get +10% damage every turn (up to +50%)', { ramp: 10, rampMax: 50 }], ['Pride Troopers', 'Enemies take 20% less damage', { dr: 20 }]],
    weak: ['Universe Reps'], weakB: 65, resist: 35, tip: 'Jiren only gets stronger. Take Toppo out first, then burst Jiren before the ramp gets out of hand.', reward: { coins: 120000 } },
  { n: 4, name: 'Jiren’s Last Stand', boss: 'nx_jiren_lb', final: true, enemy: ['nx_jiren_lb'], hp: 1.75, atk: 1.8,
    rules: [['Strongest Mortal', 'Enemies take 25% less damage', { dr: 25 }], ['Power Impact', 'Enemy Strikes pierce Guard', { pierceStrike: 1 }], ['I Will Not Lose', 'Enemies survive their first KO', { endure: 1 }]],
    weak: ['Saiyans', 'Frieza Force', 'Androids'], weakB: 70, resist: 35, tip: 'One against three. The Final Three hit him hardest - Goku, Frieza and 17 together.', reward: { coins: 150000 } },
] }, { id: 's7dz8', name: "Cooler's Revenge", sub: 'Dead Zone · Part 2 · Very Hard', opens: '2026-12-21T00:00:00Z', stages: [
  // Part 2. Cooler's squadron first, then the Emperor himself. Tuned very hard on purpose (he asked for it).
  { n: 1, name: 'Armored Squadron', boss: 'nx_thouser', enemy: ['nx_thouser', 'nx_frieza_final'], hp: 18, atk: 2.1,
    rules: [['Squadron Formation', 'Enemies take 20% less damage', { dr: 20 }], ['Cover Fire', 'Enemies dodge 12% of attacks', { dodge: 12 }]],
    weak: ['Movie Heroes', 'Saiyans'], weakB: 60, resist: 35, tip: 'Thouser stuns. Take him out before he locks your best fighter down.', reward: { coins: 100000 } },
  { n: 2, name: 'Brother of Frieza', boss: 'nx_cooler', enemy: ['nx_cooler', 'nx_thouser'], hp: 11, atk: 2.2,
    rules: [['Emperor Lineage', 'Enemies take 25% less damage', { dr: 25 }], ['Cold Fury', 'Enemies get +8% damage every turn (up to +48%)', { ramp: 8, rampMax: 48 }]],
    weak: ['Movie Heroes', 'Saiyans', 'Son Family'], weakB: 60, resist: 35, tip: 'He hits harder every turn. Kill Thouser fast, then burst Cooler.', reward: { coins: 130000 } },
  { n: 3, name: 'Final Form Cooler', boss: 'nx_cooler_ff', final: true, enemy: ['nx_cooler_ff'], hp: 1.4, atk: 2.25,
    rules: [["Emperor's Wall", 'Enemies take 30% less damage', { dr: 30 }], ['Supernova Rising', 'Enemies get +10% damage every turn (up to +60%)', { ramp: 10, rampMax: 60 }], ['Not My Brother', 'Enemies survive their first KO', { endure: 1 }], ['Armour Plating', 'Enemies heal 3% a turn', { regen: 3 }]],
    weak: ['Movie Heroes', 'Saiyans', 'Son Family'], weakB: 65, resist: 35, tip: 'His gauge fills every time you hit him. Fewer, bigger hits. At a full gauge he counters and strips your buffs.', reward: { coins: 200000, premium: 3 } },
] }, { id: 's7dz9', name: 'Future in Ruins', sub: 'Dead Zone · Part 2 · Very Hard', opens: '2026-12-21T00:00:00Z', stages: [
  // Part 2. Future Trunks saga: Black, Zamasu, both of them, then the fusion. Future Fighters and Hybrid Saiyans are the counter team.
  { n: 1, name: 'Black Arrives', boss: 'nx_goku_black', enemy: ['nx_goku_black'], hp: 5, atk: 2.1,
    rules: [['Saiyan Body', 'Enemies get +8% damage every turn (up to +40%)', { ramp: 8, rampMax: 40 }], ['Divine Ki', 'Enemies take 20% less damage', { dr: 20 }]],
    weak: ['Future Fighters', 'Hybrid Saiyans'], weakB: 60, resist: 35, tip: 'He gets stronger every turn. Burst him early.', reward: { coins: 100000 } },
  { n: 2, name: 'The Immortal', boss: 'nx_zamasu', enemy: ['nx_zamasu'], hp: 5.5, atk: 2.1,
    rules: [['Immortal Body', 'Enemies survive their first KO', { endure: 1 }], ['Divine Regeneration', 'Enemies heal 5% a turn', { regen: 5 }]],
    weak: ['Future Fighters', 'Hybrid Saiyans'], weakB: 60, resist: 35, tip: 'He cannot die the first time. Save a big hit for his second life.', reward: { coins: 120000 } },
  { n: 3, name: 'Zero Mortals Plan', boss: 'nx_zamasu', enemy: ['nx_goku_black', 'nx_zamasu'], hp: 3.2, atk: 2.2,
    rules: [['Two Gods', 'Enemies take 25% less damage', { dr: 25 }], ['Immortal Body', 'Enemies survive their first KO', { endure: 1 }], ['Rose Rage', 'Enemies get +8% damage every turn (up to +48%)', { ramp: 8, rampMax: 48 }]],
    weak: ['Future Fighters', 'Hybrid Saiyans'], weakB: 60, resist: 35, tip: 'Kill Black first. Zamasu keeps coming back.', reward: { coins: 150000 } },
  { n: 4, name: 'Infinite Zamasu', boss: 'nx_zamasu_merged', final: true, enemy: ['nx_zamasu_merged'], hp: 1.4, atk: 2.3,
    rules: [['Holy Light', 'Enemies take 30% less damage', { dr: 30 }], ['Infinite Zamasu', 'Enemies heal 4% a turn', { regen: 4 }], ['Wrath of the Gods', 'Enemies get +10% damage every turn (up to +60%)', { ramp: 10, rampMax: 60 }]],
    weak: ['Future Fighters', 'Hybrid Saiyans'], weakB: 65, resist: 35, tip: 'Mai cuts his damage and drains his Ki. At a full Divine Judgement he ignores your damage reduction, so finish him before it fills.', reward: { coins: 250000, premium: 3 } },
] }, { id: 's7dz10', name: 'Monsters of Legend', sub: 'Dead Zone · Part 2 · Very Hard', opens: '2026-12-21T00:00:00Z', stages: [
  // Pre-anni: Fat Buu (stage 2) and Tapion (final) unlock here. Movie Heroes and Majin are the counter teams.
  { n: 1, name: 'Malice Incarnate', boss: 'nx_super_buu', enemy: ['nx_super_buu'], hp: 16, atk: 2.4,
    rules: [['Demon Realm Hunters', 'Enemies deal +100% damage to Daima fighters and take 50% less from them', { vsCat: ['Daima'], vsCatB: 100, resistCat: ['Daima'], resistCatB: 50 }], ['Absorption', 'Enemies get +8% damage every turn (up to +48%)', { ramp: 8, rampMax: 48 }], ['Majin Body', 'Enemies heal 4% a turn', { regen: 4 }]],
    weak: ['Movie Heroes', 'Son Family'], weakB: 60, resist: 35, tip: 'He heals every turn. Hit hard and keep hitting.', reward: { coins: 120000 } },
  { n: 2, name: 'Pure Evil', boss: 'nx_kid_buu', enemy: ['nx_super_buu', 'nx_kid_buu'], hp: 9, atk: 2.5,
    rules: [['Demon Realm Hunters', 'Enemies deal +100% damage to Daima fighters and take 50% less from them', { vsCat: ['Daima'], vsCatB: 100, resistCat: ['Daima'], resistCatB: 50 }], ['Regeneration', 'Enemies survive their first KO', { endure: 1 }], ['Chaos', 'Enemies take 25% less damage', { dr: 25 }], ['Majin Body', 'Enemies heal 4% a turn', { regen: 4 }]],
    weak: ['Movie Heroes', 'Son Family'], weakB: 60, resist: 35, tip: 'Kid Buu comes back once. Save a big hit for his second life.', reward: { coins: 160000, card: 'nx_buu_fat_wall' } },
  { n: 3, name: 'The Phantom Demon', boss: 'nx_hirudegarn_super', final: true, enemy: ['nx_hirudegarn_super'], hp: 4.8, atk: 2.4,
    rules: [['Demon Realm Hunters', 'Enemies deal +100% damage to Daima fighters and take 50% less from them', { vsCat: ['Daima'], vsCatB: 100, resistCat: ['Daima'], resistCatB: 50 }], ['Phantom Body', 'Enemies take 30% less damage', { dr: 30 }], ['Awakened Demon', 'Enemies get +10% damage every turn (up to +60%)', { ramp: 10, rampMax: 60 }], ['Unsealed', 'Enemies survive their first KO', { endure: 1 }]],
    weak: ['Movie Heroes', 'Majin'], weakB: 65, resist: 35, tip: 'He only gets stronger. Bring a wall to stall and burst him before the ramp maxes.', reward: { coins: 260000, premium: 3, card: 'nx_tapion' } },
] }, { id: 's7uz1', ultra: true, name: 'The Shadow Dragons', sub: 'Ultra Zone · Harder than any Dead Zone', after: 's7dz8', cap: .2, stages: [
  // Ultra Zone 1. Every stage has a team rule. ULTRA PRESSURE: low damage reduction (under 50%) is punished, so Part 1 defences fail.
  // Tuned so a top Part 2 / ascended / Unique-gear team wins and a top Part 1 team does not (tools/s7-ultra-tune.cjs).
  { n: 1, name: 'The Freezing Dragon', boss: 'nx_eis_shenron', enemy: ['nx_eis_shenron'], hp: 5.3, atk: 2.6, only: { noR: ['X'], txt: 'No Supremes' },
    rules: [['Ultra Pressure', 'You take +2% damage for every 1% of damage reduction you are missing below 50%', { ultraPress: 2 }], ['Freeze', 'Every 3rd enemy turn your active fighter is frozen and loses a turn', { freezeEvery: 3 }], ['Dragon Scales', 'Enemies take 25% less damage', { dr: 25 }]],
    weak: ['Saiyans', 'GT'], weakB: 50, resist: 35, tip: 'Freeze costs you a turn every third round. Front-load your damage.', medals: 20 },
  { n: 2, name: 'The Honourable Dragon', boss: 'nx_nuova_shenron', enemy: ['nx_nuova_shenron'], hp: 3.8, atk: 2.7, only: { noCls: ['ATTACK', 'STRIKER', 'ASSASSIN'], txt: 'No Attack units' },
    rules: [['Ultra Pressure', 'You take +2% damage for every 1% of damage reduction you are missing below 50%', { ultraPress: 2 }], ['Solar Shield', 'Enemies start with a shield worth 25% HP; it comes back once at 50% HP', { shield: 25, shieldRegrow: 1 }], ['Dragon Scales', 'Enemies take 25% less damage', { dr: 25 }]],
    weak: ['Saiyans', 'GT'], weakB: 50, resist: 35, tip: 'No Attack units. All Around and Defense fighters have to carry the damage.', medals: 30 },
  { n: 3, name: 'Princess Oto', boss: 'nx_oceanus_shenron', enemy: ['nx_oceanus_shenron'], hp: 2, atk: 2.8, only: { cls: ['DEFENSE', 'TANK', 'SUPPORT'], txt: 'Defense and Support units only' },
    rules: [['Ultra Pressure', 'You take +2% damage for every 1% of damage reduction you are missing below 50%', { ultraPress: 2 }], ['Tide', 'Enemies heal 10% each turn unless hit by a Special or Ultimate', { tide: 10 }], ['Dragon Scales', 'Enemies take 25% less damage', { dr: 25 }]],
    weak: ['Saiyans', 'GT'], weakB: 50, resist: 35, tip: 'Hit her with a Special every turn or she heals it all back.', medals: 40 },
  { n: 4, name: 'Negative Karma', boss: 'nx_syn_shenron', enemy: ['nx_syn_shenron'], hp: 2.5, atk: 2.8, only: { tags: ['Powerful Opponent', 'GT'], txt: 'Powerful Opponents and GT only' },
    rules: [['Ultra Pressure', 'You take +2% damage for every 1% of damage reduction you are missing below 50%', { ultraPress: 2 }], ['Ultimate Seal', 'Your Ultimates are sealed for your first 4 turns', { ultSeal: 4 }], ['Negative Energy', 'Enemies get +10% damage every turn (up to +60%)', { ramp: 10, rampMax: 60 }], ['Dragon Scales', 'Enemies take 25% less damage', { dr: 25 }]],
    weak: ['GT', 'Son Family'], weakB: 50, resist: 35, tip: 'No Ultimates early and he only gets angrier. Build Ki, then unload after turn 4.', medals: 50 },
  { n: 5, name: 'Omega Shenron', boss: 'nx_omega_shenron', final: true, enemy: ['nx_omega_shenron'], hp: 2.3, atk: 3, only: { fresh: true, txt: 'No fighter you used to clear stages 1-4' },
    rules: [['Ultra Pressure', 'You take +2% damage for every 1% of damage reduction you are missing below 50%', { ultraPress: 2 }], ['All Seven Balls', 'At 50% HP: +50% damage, 20% less damage taken, heals 30% once', { enrage: { at: .5, dmg: 50, dr: 20, heal: 30 } }], ['Minus Energy', 'Enemies survive their first KO', { endure: 1 }], ['Dragon Scales', 'Enemies take 30% less damage', { dr: 30 }]],
    weak: ['GT', 'Son Family', 'Saiyans'], weakB: 60, resist: 35, tip: 'A completely fresh six. Your whole roster gets tested here.', medals: 80 },
] }, { id: 's7uz2', ultra: true, name: 'Giant of Universe 3', sub: 'Ultra Zone · Tournament of Power', after: 's7uz1', cap: .2, stages: [
  // Ultra Zone 2: Anilaza. Each stage locks out a piece of the meta (Saiyans, Gods, Supremes, Androids, Powerful Opponents, fusions).
  { n: 1, name: "Universe 3's Giant", boss: 'nx_anilaza', enemy: ['nx_anilaza'], hp: .75, atk: 2.7, only: { noTags: ['Saiyans', 'Hybrid Saiyans'], txt: 'No Saiyans (incl. Hybrid Saiyans)' },
    rules: [['Ultra Pressure', 'You take +2% damage for every 1% of damage reduction you are missing below 50%', { ultraPress: 2 }], ['Fusion Barrier', 'Enemies start with a shield worth 25% HP; it comes back once at 50% HP', { shield: 25, shieldRegrow: 1 }], ['Robot Armour', 'Enemies take 25% less damage', { dr: 25 }]],
    weak: ['Universe Reps', 'Androids'], weakB: 50, resist: 35, tip: 'No Saiyans. Frieza Force, Androids and Namekians have to carry it.', medals: 30 },
  { n: 2, name: 'Ring-Out Pressure', boss: 'nx_anilaza', enemy: ['nx_anilaza'], hp: .45, atk: 2.7, only: { noTags: ['Gods'], noR: ['X'], txt: 'No Gods, no Supremes' }, card: 'nx_frieza_golden_top2',
    rules: [['Ultra Pressure', 'You take +2% damage for every 1% of damage reduction you are missing below 50%', { ultraPress: 2 }], ['Ring-Out', 'Enemies get +10% damage every turn (up to +60%)', { ramp: 10, rampMax: 60 }], ['Robot Armour', 'Enemies take 25% less damage', { dr: 25 }]],
    weak: ['Universe Reps', 'Frieza Force'], weakB: 50, resist: 35, tip: 'He gets stronger every turn. Clear it fast. Golden Frieza joins you after this one.', medals: 40 },
  { n: 3, name: 'Robot Merge', boss: 'nx_anilaza', enemy: ['nx_anilaza'], hp: 1.1, atk: 2.8, only: { cls: ['DEFENSE', 'TANK', 'SUPPORT'], noTags: ['Androids', 'Powerful Opponent'], txt: 'Defense and Support only · no Androids or Powerful Opponents' },
    rules: [['Ultra Pressure', 'You take +2% damage for every 1% of damage reduction you are missing below 50%', { ultraPress: 2 }], ['Sound Sense', 'Every 3rd enemy turn your active fighter is frozen and loses a turn', { freezeEvery: 3 }], ['Robot Armour', 'Enemies take 25% less damage', { dr: 25 }]],
    weak: ['Universe Reps', 'Frieza Force'], weakB: 50, resist: 35, tip: 'Tanks and supports only, and not the villain or Android ones.', medals: 50 },
  { n: 4, name: 'Anilaza Breakout', boss: 'nx_anilaza', final: true, enemy: ['nx_anilaza'], hp: .18, atk: 3, only: { fresh: true, noTags: ['Saiyans', 'Hybrid Saiyans', 'Fused Fighters'], noR: ['X'], txt: 'Fresh team · no Saiyans, fusions or Supremes' }, card: 'nx_anilaza',
    rules: [['Ultra Pressure', 'You take +2% damage for every 1% of damage reduction you are missing below 50%', { ultraPress: 2 }], ['Breakout', 'At 50% HP: heals 50% once and gets +40% damage', { enrage: { at: .5, dmg: 40, dr: 0, heal: 50 } }], ['Robot Armour', 'Enemies take 30% less damage', { dr: 30 }]],
    weak: ['Universe Reps', 'Frieza Force'], weakB: 60, resist: 35, tip: 'A fresh six with no Saiyans, fusions or Supremes. Your deepest bench.', medals: 100 },
] }, { id: 's7uz3', ultra: true, name: 'Zero Mortals Plan', sub: 'Ultra Zone · Future Trunks Saga', after: 's7uz2', cap: .2, stages: [
  // Ultra Zone 3: Revival Zamasu. The boss revives into his second form, so every team has to kill a god twice.
  { n: 1, name: 'Black Arrives', boss: 'nx_goku_black', enemy: ['nx_goku_black'], hp: .8, atk: 2.7, only: { noTags: ['Gods'], txt: 'No Gods' },
    rules: [['Ultra Pressure', 'You take +2% damage for every 1% of damage reduction you are missing below 50%', { ultraPress: 2 }], ['Rosé Aura', 'Enemies take 25% less damage', { dr: 25 }], ['Divine Speed', 'Enemies dodge 20% of attacks', { dodge: 20 }]],
    weak: ['Future Fighters', 'Hybrid Saiyans'], weakB: 50, resist: 35, tip: 'No Gods. Future Trunks and the Hybrid Saiyans lead the charge.', medals: 30 },
  { n: 2, name: 'The Immortal Kai', boss: 'nx_zamasu_merged', enemy: ['nx_zamasu_merged'], hp: .6, atk: 2.7, only: { noR: ['X'], noTags: ['Powerful Opponent'], txt: 'No Supremes, no Powerful Opponents' },
    rules: [['Ultra Pressure', 'You take +2% damage for every 1% of damage reduction you are missing below 50%', { ultraPress: 2 }], ['Immortality', 'Enemies survive their first KO', { endure: 1 }], ['Divine Armour', 'Enemies take 25% less damage', { dr: 25 }]],
    weak: ['Future Fighters', 'Son Family'], weakB: 50, resist: 35, tip: 'He gets up once. Save something big for the second time.', medals: 40 },
  { n: 3, name: 'Two Gods, One Plan', boss: 'nx_goku_black', enemy: ['nx_goku_black', 'nx_zamasu'], hp: .7, atk: 2.8, only: { cls: ['ATTACK', 'ALL AROUND', 'SUPPORT'], txt: 'No Defense fighters' },
    rules: [['Ultra Pressure', 'You take +2% damage for every 1% of damage reduction you are missing below 50%', { ultraPress: 2 }], ['Potara Bond', 'Enemies deal +30% damage', { dmg: 30 }], ['Divine Armour', 'Enemies take 25% less damage', { dr: 25 }]],
    weak: ['Future Fighters', 'Vegeta Family'], weakB: 50, resist: 35, tip: 'No tanks. Kill them before they kill you.', medals: 50 },
  { n: 4, name: 'The God Who Would Not Die', boss: 'nx_zamasu_rv', final: true, enemy: ['nx_zamasu_rv'], hp: .35, atk: 3.1, only: { fresh: true, noTags: ['Gods'], noR: ['X'], txt: 'Fresh team · no Gods or Supremes' }, card: 'nx_zamasu_rv',
    rules: [['Ultra Pressure', 'You take +2% damage for every 1% of damage reduction you are missing below 50%', { ultraPress: 2 }], ['Revival', 'Zamasu comes back once in his second form', {}], ['Divine Armour', 'Enemies take 30% less damage', { dr: 30 }]],
    weak: ['Future Fighters', 'Hybrid Saiyans'], weakB: 60, resist: 35, tip: 'Kill a god twice with a fresh team. He drops after you clear it.', medals: 100 },
] }]
const ULTRA_SHOP = { copy: { cost: 120, lim: 10, name: 'Ascension Copy', sub: 'Counts as 1 spare copy for any Ascension' }, ticket: { cost: 60, lim: 20, name: 'Premium Drop', sub: 'One premium pull' },
  elite: { cost: 200, lim: 3, name: 'ELITE Gear Chest', sub: 'One random ELITE gear' }, gems: { cost: 40, lim: 30, name: '◆ 1,500 shards', sub: 'Shards bundle' }, coins: { cost: 25, lim: 50, name: '100,000 coins', sub: 'Coin bundle' },
  gogetagear: { cost: 250, lim: 1, name: 'Metamoran Waistcoat', sub: 'Unique gear · Base Gogeta only', gear: 'u_gogeta_fr' }, janembagear: { cost: 250, lim: 1, name: 'Demon Realm Blade', sub: 'Unique gear · Super Janemba only', gear: 'u_janemba_rb' },
  eis: { cost: 90, lim: 5, name: 'Eis Shenron', sub: '+1 copy', id: 'nx_eis_shenron' }, nuova: { cost: 90, lim: 5, name: 'Nuova Shenron', sub: '+1 copy', id: 'nx_nuova_shenron' },
  oceanus: { cost: 90, lim: 5, name: 'Oceanus Shenron', sub: '+1 copy', id: 'nx_oceanus_shenron' }, syn: { cost: 150, lim: 5, name: 'Syn Shenron', sub: '+1 copy', id: 'nx_syn_shenron' }, omega: { cost: 150, lim: 5, name: 'Omega Shenron', sub: '+1 copy', id: 'nx_omega_shenron' } }
// Ultra Zone team rule: does this card meet the stage's rule? used = keys that cleared earlier stages (for 'fresh')
const ultraOk = (c, only, used) => { if (!only || !c) return true; const k = (c.cls || '').toUpperCase()
  if (only.noR && only.noR.includes(c.r)) return false; if (only.noCls && only.noCls.includes(k)) return false; if (only.cls && !only.cls.includes(k)) return false
  if (only.tags && !(c.cat || []).some(t => only.tags.includes(t))) return false; if (only.noTags && (c.cat || []).some(t => only.noTags.includes(t))) return false; if (only.fresh && (used || []).includes(c.key)) return false; return true }
const ultraP = () => { const P = S.profile; return P.s7ultra || (P.s7ultra = { med: 0, b: {}, used: {} }) }
const dzOpen = z => !z.opens || Date.now() >= Date.parse(z.opens) || (typeof localStorage !== 'undefined' && (() => { try { return localStorage.getItem('s7-festpreview') === 'on' } catch { return false } })())
const dzList = () => NEXT ? S7_DEADZONES.filter(dzOpen) : DEADZONES
// ---------- VILLAIN CAMPAIGN ----------
const VCAMP = { name: 'The Dark Alliance', sub: 'Villain Campaign · Every world\'s villains unite', boss: 'AIZEN', stages: [
  { n: 1, name: 'The Covenant Moves', coins: 2500, enemy: ['KAKASHI', 'ZORO', 'BAKUGO', 'MEGUMI', 'GOHAN', 'YAMAMOTO'],
    scene: [['MADARA', 'They sealed Kisame yesterday. Orochimaru the day before. The heroes of every world have joined hands. They call it the Covenant of Light.'],
      ['FRIEZA', 'How dramatic. Heroes holding hands across universes. I may be sick.'],
      ['MADARA', 'Laugh while you can. Your name is on their list too.'],
      ['FRIEZA', '...Fine. Point me at the first monkey.']],
    outro: [['FRIEZA', 'Ohoho. They bleed just like everyone else.'], ['MADARA', 'Don\'t celebrate. Those were scouts.']] },
  { n: 2, name: 'King of Curses', coins: 3000, enemy: ['ITADORI', 'YUTA', 'DEKU', 'SASUKE', 'MINATO', 'KENPACHI'],
    scene: [['SUKUNA', 'You want my help, Uchiha? Amusing.'],
      ['MADARA', 'I want your hatred. The brat who carries you is leading their vanguard.'],
      ['SUKUNA', 'Itadori. So the vessel plays hero again. Fine. I will carve him out of my way.']],
    outro: [['SUKUNA', 'Pathetic. Even together, they hesitate before every killing blow.'], ['MADARA', 'That hesitation is the only weapon we need.']] },
  { n: 3, name: 'The Demon\'s Bargain', coins: 3500, enemy: ['TANJIRO', 'RENGOKU', 'GIYU', 'URAHARA', 'ENDEAVOR', 'SHANKS'],
    scene: [['MUZAN', 'You came for an alliance? I have no allies. Only subordinates.'],
      ['ALL FOR ONE', 'How refreshing. A man who understands what power is for.'],
      ['MUZAN', 'The Kamado boy has followed me across worlds. Kill him, and I will consider your offer.'],
      ['ALL FOR ONE', 'Consider it done. I so enjoy breaking a hopeful young face.']],
    outro: [['MUZAN', 'The boy with the earrings still breathes.'], ['ALL FOR ONE', 'Then he will live long enough to watch the rest of it fall.']] },
  { n: 4, name: 'Gods Take Sides', coins: 4000, enemy: ['BEERUS', 'WHIS', 'JIREN', 'VEGETA', 'GOHAN', 'ALL MIGHT'],
    scene: [['AIZEN', 'Madara. Your little rebellion has drawn the attention of gods.'],
      ['BEERUS', 'Someone is shaking every universe at once. It\'s ruining my nap.'],
      ['WHIS', 'Lord Beerus, these appear to be the villains of several worlds. Working together.'],
      ['BEERUS', 'Then I\'ll destroy them together. Efficient.'],
      ['FRIEZA', '...Of course it\'s him.']],
    outro: [['BEERUS', 'Hmph. You lot are more annoying than you look. Whis, we\'re leaving.'], ['WHIS', 'Leaving? My lord, you lost.'], ['BEERUS', 'I allowed it.'],
      ['AIZEN', 'Interesting. The gods withdrew. Which means someone asked them to come.']] },
  { n: 5, name: 'Where the Light Gathers', coins: 5000, enemy: ['NARUTO', 'ICHIGO', 'LUFFY', 'ALL MIGHT', 'SASUKE', 'DEKU'],
    scene: [['MADARA', 'The Covenant\'s leaders. Uzumaki. Kurosaki. Monkey D. Luffy.'],
      ['NARUTO', 'Madara! We don\'t even want this fight. Somebody told us you were going to burn every world down!'],
      ['MADARA', 'Somebody?'],
      ['ICHIGO', 'A Soul Reaper captain. Said he saw it with his own eyes.'],
      ['AIZEN', '(smiling) Ah. I did say that, didn\'t I.'],
      ['LUFFY', 'Wait. Who\'s the creepy guy with the hair?']],
    outro: [['NARUTO', 'You... you used both sides.'],
      ['AIZEN', 'I used everyone. Heroes to cull the villains. Villains to break the heroes. And now, only one remains standing.'],
      ['MADARA', 'You think you can stand above all of us?'],
      ['AIZEN', 'I have always stood above you. You simply never looked up.']] },
  { n: 6, name: 'The One Above All', coins: 8000, boss: 1, enemy: ['AIZEN', 'GOJO', 'GOKU', 'ICHIGO', 'JIREN', 'SHANKS'],
    scene: [['SUKUNA', 'The Six Eyes brat. Standing guard for a man with a sword. How far the strongest has fallen.'],
      ['AIZEN', 'Kyoka Suigetsu shows them a world where you have already won. They fight to stop a future that does not exist.'],
      ['FRIEZA', 'So we have to beat the strongest heroes of every world AND the smug one.'],
      ['MADARA', 'Yes.'],
      ['FRIEZA', '...I hate this alliance.'],
      ['SUKUNA', 'Stop whining, lizard. I have wanted to fight Gojo again since the day I woke up.']],
    outro: [['AIZEN', 'Impossible... villains... standing together?'],
      ['MADARA', 'Not together. We simply refuse to be anyone\'s pieces.'],
      ['SUKUNA', 'The heroes are waking up. Shall we kill them while they\'re dazed?'],
      ['MADARA', '...No. Let them remember who saved their worlds today. That will hurt them far more.'],
      ['FRIEZA', 'Ohoho. Now THAT is villainy.']] },
] }
function vcampP() { const P = S.profile; return P.vcamp || (P.vcamp = { stars: {} }) }
// ---------- DIMENSIONAL RIFTS ----------
// a rift opens for 90 minutes at the start of every 3-hour block; same schedule for everyone
const RIFT_BLOCK = 3 * 3600e3, RIFT_OPEN = 90 * 60e3
const RIFTS = [
  { invader: 'SUKUNA', world: 'OP', place: 'Wano', title: 'Sukuna has invaded Wano' },
  { invader: 'MADARA', world: 'BLE', place: 'Soul Society', title: 'Madara has torn into Soul Society' },
  { invader: 'FRIEZA', world: 'JJK', place: 'Shibuya', title: 'Frieza has landed in Shibuya' },
  { invader: 'MUZAN', world: 'NAR', place: 'the Hidden Leaf', title: 'Muzan stalks the Hidden Leaf' },
  { invader: 'AIZEN', world: 'DBZ', place: 'Planet Namek', title: 'Aizen has reached Namek' },
  { invader: 'ALL FOR ONE', world: 'DS', place: 'the Infinity Castle', title: 'All For One breaches the Infinity Castle' },
  { invader: 'KAIDO', world: 'MHA', place: 'U.A. High', title: 'Kaido crashes into U.A. High' },
  { invader: 'MERUEM', world: 'BC', place: 'the Clover Kingdom', title: 'Meruem marches on the Clover Kingdom' },
]
function riftNow(t = Date.now()) { const id = Math.floor(t / RIFT_BLOCK), start = id * RIFT_BLOCK, R = RIFTS[((id * 7) % RIFTS.length + RIFTS.length) % RIFTS.length]
  return { id, ...R, opens: start, closes: start + RIFT_OPEN, next: start + RIFT_BLOCK, open: t < start + RIFT_OPEN, done: !!((S.profile.rifts || {})[id]) } }
const CAMP_CHEST = [{ at: 9, coins: 5000, pack: 'jumbo' }, { at: 18, coins: 10000, pack: 'premium', shards: 2000 }]
function campP() { const P = S.profile; return P.camp || (P.camp = { stars: {}, chests: [] }) }
// ---------- TOWER / ARCS / EVENTS ----------
const towerFloor = n => ({ rating: Math.min(95, 68 + Math.round(n * .55)), level: Math.min(5, 1 + Math.floor(n / 10)), boost: 1 + Math.max(0, n - 25) * .012, coins: 300 + n * 40, pack: n % 10 === 0 ? (n === 50 ? 'lightning' : n >= 30 ? 'premium' : 'jumbo') : null })
const ARCS = [
  { id: 'ble_rescue', rw: 1, anime: 'BLE', name: 'Soul Society: The Rescue', rewardCard: 'ble_rukia',
    synopsis: 'Rukia gave her powers to a human and was sentenced to death for it. Her own brother came to take her back. Ichigo is going to Soul Society to bring her home.',
    chapters: [
      { name: 'The Arrest', player: 'ble_ichigo', enemy: 'ble_byakuya', level: 5, foeBoost: 1.3,
        matchup: 'Byakuya is faster and colder. Survive Senbonzakura and hit back.',
        scene: [
          ['ble_rukia', 'Brother… please. He has nothing to do with this.'],
          ['ble_byakuya', 'You gave a Soul Reaper’s power to a human. The law is not interested in your reasons, Rukia.'],
          ['ble_ichigo', 'Then I’ll give you mine. Let her go.'],
          ['ble_byakuya', 'You are not even worth the name of a sword I would draw.'],
        ],
        outro: [
          ['ble_byakuya', 'Remember the weight of that blade. You were never meant to lift it.'],
          ['ble_rukia', 'Don’t follow me, Ichigo. If you come after me, I will never forgive you.'],
          ['Narrator', 'Rukia is taken through the Senkaimon. Ichigo has ten days before her execution.'],
        ],
      },
      { name: 'Zabimaru', player: 'ble_ichigo', enemy: 'renji_zabimaru', level: 5, foeBoost: 2.3,
        matchup: 'Renji knows every inch of the Seireitei. Break through him.',
        scene: [
          ['renji_zabimaru', 'You actually came. Do you know what it took to get her this far?'],
          ['ble_ichigo', 'I know she is about to die and you are standing in my way.'],
          ['renji_zabimaru', 'I spent my whole life chasing her brother. I am not losing to a kid with a borrowed sword.'],
        ],
        outro: [
          ['renji_zabimaru', 'I could never reach Captain Kuchiki… Ichigo. Save her. I am asking you.'],
          ['ble_ichigo', 'You don’t have to ask.'],
        ],
      },
      { name: 'Senbonzakura Kageyoshi', player: 'ble_ichigo', enemy: 'ble_byakuya', level: 5, foeBoost: 1.35,
        matchup: 'Byakuya now fights at full strength. Bankai against Bankai on Sōkyoku Hill.',
        scene: [
          ['ble_byakuya', 'Still alive. Then I will show you the true form of my blade, so there is no confusion this time.'],
          ['ble_ichigo', 'Good. Because this time I brought mine. Bankai. Tensa Zangetsu.'],
          ['ble_byakuya', 'Speed alone will not save her. Nothing will.'],
          ['ble_ichigo', 'Then why does it look like you want someone to try?'],
        ],
        outro: [
          ['ble_byakuya', 'Why… do you fight so hard for her?'],
          ['ble_ichigo', 'Because you wouldn’t. Somebody had to.'],
          ['ble_byakuya', 'My blade has been broken. So has the law I held to. Go. She is on the hill.'],
        ],
      },
      { name: 'Betrayal on Sōkyoku Hill', player: ['ble_ichigo', 'ble_byakuya', 'ble_rukia'], enemy: 'aizen_kyoka', level: 5, foeBoost: 2.7,
        matchup: 'Aizen planned all of it. Fight together: Byakuya protects, Rukia freezes, Ichigo finishes.',
        scene: [
          ['aizen_kyoka', 'Thank you for bringing her to me. The Hōgyoku has been inside her this whole time.'],
          ['ble_rukia', 'Captain Aizen? You were… dead.'],
          ['aizen_kyoka', 'A convenient illusion. Most of what you believe about Soul Society is.'],
          ['ble_byakuya', 'You will not lay a hand on my sister.'],
          ['ble_ichigo', 'Took you long enough to say it.'],
        ],
        outro: [
          ['aizen_kyoka', 'Impressive. But I was never planning to stay. Enjoy your little victory.'],
          ['ble_byakuya', 'Rukia. I was wrong. I am sorry.'],
          ['ble_rukia', 'Brother…'],
          ['Narrator', 'Aizen escapes into Hueco Mundo with the Hōgyoku. Rukia is free, and Soul Society will never look at that human boy the same way again.'],
        ],
      },
    ],
  },
  { id: 'hxh', anime: 'HXH', name: 'Chimera Ant Arc', rewardCard: 'meruem_rose_aftermath',
    synopsis: 'A Royal Guard cuts off the Hunters’ retreat. As the King comes into his own, Kite, Netero and Gon each face the cost of standing their ground.',
    chapters: [
      { name: 'Buy Them Time', encounter: 'hold-out', player: 'kite_crazy_slots', enemy: 'neferpitou_royal_guard', level: 4, boost: 1.02, playerBoost: 1.55,
        matchup: 'Pitou strikes first. Kite has to fight from behind.',
        scene: [
          ['kite_crazy_slots', 'Keep moving, both of you. Whatever happens behind you, keep moving.'],
          ['neferpitou_royal_guard', 'They ran as soon as you told them to. They must trust you.'],
          ['kite_crazy_slots', 'I’d like them to live long enough to be angry about it.'],
          ['neferpitou_royal_guard', 'Then let’s see how much time you can buy.'],
        ],
        outro: [
          ['kite_crazy_slots', 'The footsteps are gone. Good.'],
          ['Narrator', 'Gon and Killua escape. Kite stays behind with the Royal Guard. By the time the Hunters mount their assault, Gon has only one thing on his mind.'],
        ],
      },
      { name: 'The King’s Name', encounter: 'guard-school', player: 'netero_100_type_guanyin', enemy: 'meruem_the_king', level: 5, boost: 1.85,
        matchup: 'Meruem has the edge in raw power. Netero’s Ultimate can swing the fight.',
        scene: [
          ['meruem_the_king', 'There is a name I was given. You know it, don’t you?'],
          ['netero_100_type_guanyin', 'I do. You’ll have to earn the answer.'],
          ['meruem_the_king', 'How many hands does that statue need before you’ll put them down and talk?'],
          ['netero_100_type_guanyin', 'Let’s find out how many you can count.'],
        ],
        outro: [
          ['netero_100_type_guanyin', 'Meruem. That’s your name.'],
          ['Narrator', 'Meruem withstands Netero’s final technique. With his last breath, the Chairman triggers the Poor Man’s Rose.'],
        ],
      },
      { name: 'The Price of Power', player: 'gon_adult_form', enemy: 'neferpitou_royal_guard', level: 4, boost: 2.05,
        matchup: 'Pitou can still hit hard, but Adult Gon has the edge.',
        scene: [
          ['neferpitou_royal_guard', 'I told you I would take you to Kite. There was never anything I could do to bring him back.'],
          ['Narrator', 'Gon gives up the power he might have had one day for the strength to fight now.'],
          ['gon_adult_form', 'Then I only need enough for this.'],
          ['neferpitou_royal_guard', 'If he could reach the King with that power… I have to stop him here.'],
        ],
        outro: [
          ['Narrator', 'Pitou falls. Killua reaches Gon as the strength he borrowed gives way.'],
          ['Narrator', 'Elsewhere, the poison from the Rose reaches the palace. Meruem has one last game to play.'],
          ['meruem_komugi_gungi', 'Tell me when it’s my turn, Komugi. I can’t see the board anymore.', 'MERUEM'],
          ['meruem_komugi_gungi', 'Your turn, sir. I’m right here.', 'KOMUGI'],
        ],
      },
    ],
  },
  { id: 'shiganshina', anime: 'AOT', name: 'Return to Shiganshina', rewardCard: 'levi_vs_beast_titan',
    synopsis: 'The Scouts return to seal the gates and reach Eren’s basement. The Warriors turn the district into a trap.',
    chapters: [
      { name: 'Under the Wall', player: 'eren_attack_titan', enemy: 'reiner_armored_titan', level: 4, boost: 1.02, playerBoost: 1.7,
        matchup: 'Reiner has the armour. Eren has to find a way through it.',
        scene: [
          ['armin_scout_cadet', 'Three cups. Someone was here before us, and they had time to wait.'],
          ['Narrator', 'Reiner emerges from the Wall and transforms. Eren moves away from the horses to draw him out.'],
          ['eren_attack_titan', 'Come after me, Reiner. You know what happens if I make it to that basement.'],
          ['reiner_armored_titan', 'I know. That’s why you’re staying here.'],
        ],
        outro: [
          ['Narrator', 'Eren holds Reiner in place long enough for the Scouts to break his armour with Thunder Spears.'],
          ['armin_scout_cadet', 'That bought us time inside the Wall. The horses are still trapped on the other side.'],
        ],
      },
      { name: 'The Beast Hunt', encounter: 'pressure', player: 'levi_humanity_s_strongest', enemy: 'zeke_beast_titan_epic', level: 4, boost: 1.55,
        matchup: 'Zeke hits hard. Levi has the speed to take the fight to him.',
        scene: [
          ['erwin_dedicate_your_hearts', 'If he’s looking at our charge, he won’t be looking for you.'],
          ['levi_humanity_s_strongest', 'I’ll make that count.'],
          ['zeke_beast_titan_epic', 'Still coming? What do they think they’re going to reach?'],
          ['Narrator', 'The charge draws Zeke’s attention. Levi works his way around the line of Titans and closes in.'],
        ],
        outro: [
          ['levi_humanity_s_strongest', 'I got him, Erwin. Now I need to keep hold of him.'],
          ['Narrator', 'The Cart Titan pulls Zeke out before Levi can finish him. Inside the district, the Colossal Titan is still standing.'],
        ],
      },
      { name: 'The Last Breath', encounter: 'ring-out', player: ['armin_scout_cadet', 'eren_attack_titan'], enemy: 'bertholdt_colossal_titan', level: 5, boost: 1.65, playerBoost: 1.3,
        matchup: 'Armin draws Bertholdt’s attention. Switch to Eren when you can press the attack.',
        scene: [
          ['armin_scout_cadet', 'His steam costs him muscle. As long as he’s looking at me, he won’t see you move.'],
          ['eren_attack_titan', 'You’ll have to let go before it’s too late.'],
          ['armin_scout_cadet', 'You’ll get one chance, Eren. Watch him, not me.'],
          ['bertholdt_colossal_titan', 'I wish you’d found somewhere else to stand, Armin.'],
        ],
        outro: [
          ['Narrator', 'Armin holds on as the steam burns him. Eren leaves his hardened Titan behind and strikes from outside its shell.'],
          ['eren_attack_titan', 'I got Bertholdt. Armin? Can you hear me?'],
          ['Narrator', 'The Scouts take the district. After one final decision, Armin survives and the way to the basement is open.'],
        ],
      },
    ],
  },
  { id: 'shinobi-war', anime: 'NAR', name: 'Fourth Shinobi World War', rewardCard: 'madara_ten_tails',
    synopsis: 'Madara becomes the Ten-Tails’ jinchūriki. Three battles follow the fight from Guy’s last gate to Naruto and Sasuke’s attempt to seal Kaguya.',
    chapters: [
      { name: 'The Eighth Gate', encounter: 'pressure', player: 'guy_eightgates', enemy: 'madara_ten_tails', level: 4, boost: 1, playerBoost: 2.15,
        matchup: 'Guy’s Ultimate costs him his life. Use it when it can finish Madara.',
        scene: [
          ['madara_ten_tails', 'That colour. How much of your life did you spend to reach me?'],
          ['guy_eightgates', 'Enough to make sure you remember who hit you.'],
          ['Narrator', 'Guy opens the final gate. The ground breaks under his first step.'],
          ['madara_ten_tails', 'Then show me what you bought with it.'],
        ],
        outro: [
          ['Narrator', 'Night Guy tears through Madara’s defences. Madara regenerates as Guy’s strength gives out.'],
          ['naruto_vs_madara', 'Guy-sensei, you’ve done enough. Let me take it from here.'],
        ],
      },
      { name: 'A Second Wind', encounter: 'break-guard', player: 'naruto_vs_madara', enemy: 'madara_ten_tails', level: 4, boost: 1.04, playerBoost: 2.1,
        matchup: 'Six Paths power closes the gap. Madara can land a second hit with his Strikes.',
        scene: [
          ['naruto_vs_madara', 'You were about to kill him because you thought the fight was over. I’m here now.'],
          ['madara_ten_tails', 'You came back with a different kind of chakra. Who gave it to you?'],
          ['naruto_vs_madara', 'Someone who knew what you’d do if nobody stood in your way.'],
        ],
        outro: [
          ['Narrator', 'Naruto lands a clean hit, but Madara slips away. The Infinite Tsukuyomi rises over the battlefield.'],
          ['Narrator', 'Before the fight can resume, Black Zetsu turns on Madara. Kaguya emerges from his body.'],
        ],
      },
      { name: 'Two Seals', encounter: 'relay', player: 'naruto_sasuke_team7', enemy: 'kaguya_rabbit_goddess', level: 5, boost: 1.47,
        matchup: 'Naruto and Sasuke have to land the finishing blow together against the strongest opponent in the arc.',
        scene: [
          ['kaguya_rabbit_goddess', 'That chakra was mine long before either of you had a name.'],
          ['naruto_sasuke_team7', 'She keeps moving us the moment we get close. We need to come at her from both sides.', 'NARUTO'],
          ['naruto_sasuke_team7', 'Watch my hand. If you get an opening, take it with me.', 'SASUKE'],
          ['kaguya_rabbit_goddess', 'Come closer, then. I’ll take it back myself.'],
        ],
        outro: [
          ['Narrator', 'Team 7 creates the opening. Naruto and Sasuke reach Kaguya together and seal her away.'],
          ['naruto_sasuke_team7', 'We got her. Let’s bring everyone home.', 'NARUTO'],
        ],
      },
    ],
  },
  { id: 'tournament-final-stand', anime: 'DBZ', name: 'Tournament of Power: Final Stand', rewardCard: 'jiren_full_power',
    synopsis: 'Universe 7 is running out of time. Jiren stands between its last fighters and survival.',
    chapters: [
      { name: 'Instinct Returns', encounter: 'hold-out', player: 'goku_ui', enemy: 'jiren_full_power', level: 4, boost: 1.38,
        matchup: 'Ultra Instinct lets Goku slip past attacks. Jiren grows stronger as he takes hits.',
        scene: [
          ['Narrator', 'Vegeta is out. Goku is cornered against the broken edge of the arena, and his body begins to move on its own again.'],
          ['jiren_full_power', 'You can dodge me. Can you reach me before your strength gives out?'],
          ['goku_ui', 'I don’t know how long I’ve got. I only need long enough to find an opening.'],
        ],
        outro: [
          ['Narrator', 'Goku slips through the barrage. He stops trying to think his way through each hit and lets the attack come to him.'],
          ['jiren_full_power', 'The way you’re moving has changed again.'],
        ],
      },
      { name: 'Beyond the Limit', encounter: 'pressure', player: 'goku_mui', enemy: 'jiren_full_power', level: 5, boost: 1.55,
        matchup: 'Mastered Ultra Instinct gives Goku the first move. Jiren can still outlast him.',
        scene: [
          ['goku_mui', 'I can finally see what you’re doing. Every time I step forward, you’re already there.'],
          ['jiren_full_power', 'Then you know what it takes to move me.'],
          ['Narrator', 'Jiren puts everything into his next attack. Goku steps toward it.'],
        ],
        outro: [
          ['goku_mui', 'I think that’s enough, Jiren.'],
          ['Narrator', 'Before Goku can finish the fight, Ultra Instinct gives out. He falls near the edge of the arena.'],
        ],
      },
      { name: 'The Opening', encounter: 'break-guard', player: 'frieza_golden_frieza', enemy: 'jiren_full_power', level: 4, boost: 1.05, playerBoost: 1.28,
        matchup: 'Frieza presses an exhausted Jiren while Goku recovers.',
        scene: [
          ['frieza_golden_frieza', 'I thought I’d be watching you throw him over the edge. Now I find myself standing in the way.'],
          ['jiren_full_power', 'You waited for both of us to run out of strength.'],
          ['frieza_golden_frieza', 'I waited for an opening. You’re standing in it.'],
        ],
        outro: [
          ['Narrator', 'With Android 17 covering him, Frieza forces Jiren back. Jiren rises again, and Frieza’s golden glow fades.'],
          ['Narrator', 'Goku pulls himself up. They have one last chance to take Jiren out of bounds.'],
        ],
      },
      { name: 'Over the Edge', encounter: 'ring-out', player: ['frieza_emperor_of_the_universe', 'goku_base'], enemy: 'jiren_full_power', level: 5, boost: 1.4, playerBoost: 1.7,
        matchup: 'Switch fighters to share the damage while Jiren tries to hold the centre.',
        scene: [
          ['frieza_emperor_of_the_universe', 'If I take him over, you’d better be there to make sure he stays over.'],
          ['goku_base', 'I’ll be there. We go together.'],
          ['jiren_full_power', 'Neither of you has enough left.'],
          ['goku_base', 'Then we’ll put what we have left together.'],
        ],
        outro: [
          ['Narrator', 'Goku and Frieza take Jiren over the edge together. Android 17 is the last fighter in the ring.'],
          ['Narrator', 'The winning wish brings the erased universes back.'],
        ],
      },
    ],
  },
  { id: 'dark-matter-invasion', anime: 'OPM', name: 'The Dark Matter Invasion', rewardCard: 'boros_meteoric_burst',
    synopsis: 'Saitama boards the ship above City A and finds Boros waiting for a fight.',
    chapters: [
      { name: 'Break the Armour', encounter: 'break-guard', player: 'saitama_hero', enemy: 'boros_dominator_of_the_univers', level: 3, boost: 1.25,
        matchup: 'Boros recovers HP between turns. Keep pressing after a big hit.',
        scene: [
          ['boros_dominator_of_the_univers', 'I crossed the stars to find someone who could make me fight. Are you that person?'],
          ['saitama_hero', 'You’re in charge of the ship, right? Tell it to stop shooting at the city.'],
          ['boros_dominator_of_the_univers', 'First, show me what you did to get up here.'],
        ],
        outro: [
          ['Narrator', 'Saitama’s punch shatters the armour holding Boros’s power back. Boros tests his released strength, then pushes his body into Meteoric Burst.'],
          ['saitama_hero', 'You’re a lot louder without the armour on.'],
        ],
      },
      { name: 'Meteoric Burst', encounter: 'pressure', player: 'saitama_hero', enemy: 'boros_meteoric_burst', level: 4, boost: 1, playerBoost: 1.35,
        matchup: 'Boros trades his own HP for harder hits. Make him pay for every exchange.',
        scene: [
          ['boros_meteoric_burst', 'This speeds up everything inside me. Even I can’t keep it going for long.'],
          ['saitama_hero', 'So what happens when you get tired?'],
          ['boros_meteoric_burst', 'You won’t be here to find out.'],
        ],
        outro: [
          ['Narrator', 'Boros catches Saitama with a kick that sends him out of the atmosphere. Saitama lands on the Moon, checks his footing, and jumps back.'],
          ['saitama_hero', 'Okay. Same ship. Good.'],
        ],
      },
      { name: 'Back on Deck', encounter: 'hold-out', player: 'saitama_hero', enemy: 'boros_meteoric_burst', level: 4, boost: 1.06, playerBoost: 1.37,
        matchup: 'Boros keeps attacking through the recoil. Force him to spend his remaining strength.',
        scene: [
          ['boros_meteoric_burst', 'You came back on your own. All the way from there?'],
          ['saitama_hero', 'Yeah. What were we doing?'],
          ['Narrator', 'Saitama closes the distance. Boros’s body starts coming apart under the punches and pulls itself back together.'],
        ],
        outro: [
          ['boros_meteoric_burst', 'I have enough left for one attack. There won’t be a reason to hold back after this.'],
          ['saitama_hero', 'All right. I’ll take this one seriously.'],
        ],
      },
      { name: 'Serious Punch', encounter: 'second-phase', player: 'saitama_serious', enemy: 'boros_meteoric_burst', level: 5, boost: 1.52, playerBoost: 1.16,
        rules: { ultStart: 50 },
        matchup: 'Boros starts with 50% Ultimate gauge. Close the fight before he can fire at full power.',
        scene: [
          ['boros_meteoric_burst', 'I’m putting everything I have left into this. Let’s see if you can stop it.'],
          ['saitama_serious', 'I can. I just needed to see where you were aiming.'],
        ],
        outro: [
          ['Narrator', 'Saitama’s punch splits the beam and leaves the ship falling. Boros is still alive long enough to speak.'],
          ['boros_meteoric_burst', 'You had plenty left. I was the only one who had to use everything.'],
          ['saitama_serious', 'You made it a good fight.'],
        ],
      },
    ],
  },
  { id: 'shibuya', anime: 'JJK', name: 'Shibuya Incident', rewardCard: 'gojo_is_back', existingReward: true,
    synopsis: 'Halloween night. A curtain falls over Shibuya, the strongest sorcerer walks into a trap, and the King of Curses wakes inside a boy who never asked for him.',
    chapters: [
      { name: 'The Curtain Falls', encounter: 'hold-out', player: 'gojo_red', enemy: 'geto_curse_manip', level: 4, boost: 1.05, playerBoost: 1.5,
        matchup: 'Gojo is boxed in on a crowded platform. Hold the line.',
        scene: [
          ['geto_curse_manip', 'A station full of civilians, Satoru. You can\u2019t go all out here, and you know it.'],
          ['gojo_red', 'Funny. You sound exactly like him, but he never smiled like that.'],
          ['geto_curse_manip', 'Then you won\u2019t mind spending a little time with an old friend.'],
          ['gojo_red', 'One minute. That\u2019s all you\u2019re getting.'],
        ],
        outro: [
          ['gojo_red', 'Who are you, really?'],
          ['Narrator', 'The Prison Realm opens. The strongest sorcerer is sealed away, and Shibuya is left without its guardian.'],
        ],
      },
      { name: 'Brothers in Blood', encounter: 'break-guard', player: 'yuji_soul_strike', enemy: 'choso_death_painting', level: 5, boost: 1.8,
        matchup: 'Choso keeps his blood armour up every turn. Break through it.',
        scene: [
          ['choso_death_painting', 'You killed two of my brothers. I don\u2019t need a reason beyond that.'],
          ['yuji_soul_strike', 'I didn\u2019t want to. I still don\u2019t. But I\u2019m not stopping here.'],
          ['choso_death_painting', 'Then stand up. I\u2019ll knock you down as many times as it takes.'],
        ],
        outro: [
          ['choso_death_painting', 'Why... do I see you as my little brother?'],
          ['Narrator', 'Choso walks away from the fight. Moments later, Yuji is forced to swallow the last of Sukuna\u2019s fingers.'],
        ],
      },
      { name: 'The King Wakes', encounter: 'second-phase', player: ['megumi_mahoraga_summon', 'yuta_rika'], enemy: 'sukuna_vessel_heian_shrine', level: 5, boost: 2.05,
        matchup: 'Sukuna comes back once with a full Ultimate gauge. Save something for it.',
        scene: [
          ['sukuna_vessel_heian_shrine', 'Twenty fingers. Do you understand what you\u2019re standing in front of?'],
          ['megumi_mahoraga_summon', 'If I can\u2019t win, I\u2019ll take you with me.'],
          ['yuta_rika', 'Not alone, Fushiguro. Rika, it\u2019s time.'],
          ['sukuna_vessel_heian_shrine', 'Good. At least the end of this world will be entertaining.'],
        ],
        outro: [
          ['sukuna_vessel_heian_shrine', 'The boy will wake up to what he did. I look forward to it.'],
          ['Narrator', 'Shibuya falls. When Yuji wakes, the city is in ruins, and the world blames him for it.'],
        ],
      },
    ],
  },
  { id: 'infinity-castle', anime: 'DS', name: 'Infinity Castle', rewardCard: 'ds_trio', existingReward: true,
    synopsis: 'Muzan drags the Demon Slayer Corps into his shifting fortress. The Upper Moons wait in its halls, and dawn is the only thing that can end the night.',
    chapters: [
      { name: 'Frozen Lotus', encounter: 'pressure', player: 'kanao_vermilion_eye', enemy: 'doma_frozen_lotus', level: 4, boost: 1.1, playerBoost: 1.45,
        matchup: 'Doma charges his Ultimate faster on even rounds. Strike before he blooms.',
        scene: [
          ['doma_frozen_lotus', 'Oh, the little girl Shinobu raised. She was delicious, you know.'],
          ['kanao_vermilion_eye', 'She knew you would say that. She planned for it.'],
          ['doma_frozen_lotus', 'Planned? How sweet. Come here and cry for her.'],
          ['kanao_vermilion_eye', 'I\u2019m done crying. I\u2019m here to cut off your head.'],
        ],
        outro: [
          ['doma_frozen_lotus', 'This feeling... is this what it\u2019s like to fall in love?'],
          ['Narrator', 'Shinobu\u2019s poison does its work. Upper Moon Two crumbles to dust in the halls of the castle.'],
        ],
      },
      { name: 'Moon Breathing', encounter: 'second-phase', player: ['gyomei_first_batch', 'sanemi_first_batch', 'muichiro_first_batch'], enemy: 'kokushibo_moon_eyes', level: 5, boost: 1.85,
        matchup: 'Kokushibo returns once with a full gauge. Three Hashira, one Upper Moon.',
        scene: [
          ['kokushibo_moon_eyes', 'Descendant of my own blood. You wield the mist with my clan\u2019s hands.'],
          ['muichiro_first_batch', 'Then I\u2019m the one who gets to end you.'],
          ['sanemi_first_batch', 'Stop talking to him. Just cut.'],
          ['gyomei_first_batch', 'Namu Amida Butsu. We will not leave this room until he falls.'],
        ],
        outro: [
          ['kokushibo_moon_eyes', 'All I ever wanted... was to become you, brother.'],
          ['Narrator', 'Upper Moon One dies chasing the shadow of Yoriichi. The cost is two Hashira who will never leave the castle.'],
        ],
      },
      { name: 'Until Dawn', encounter: 'hold-out', player: ['tanjiro_sun_breathing', 'zenitsu_thunder_god', 'inosuke_beast_breathing'], enemy: 'muzan_demon_king', level: 5, boost: 2.15,
        matchup: 'Survive three enemy turns until the sun rises, or kill him first.',
        scene: [
          ['muzan_demon_king', 'You people are a disease. Why won\u2019t you simply accept your deaths like the rest?'],
          ['tanjiro_sun_breathing', 'Because you took everything. My family. Nezuko. We\u2019re ending this tonight.'],
          ['zenitsu_thunder_god', 'Tanjiro, I\u2019m right behind you. Don\u2019t you dare go down first.'],
          ['inosuke_beast_breathing', 'The King of the Mountain doesn\u2019t run from anyone!'],
        ],
        outro: [
          ['muzan_demon_king', 'The sun... no. Not yet. Not like this!'],
          ['Narrator', 'Dawn breaks over the city. The Demon King burns away, and for the first time in a thousand years, the night is over.'],
        ],
      },
    ],
  },
  { id: 'blood-war', anime: 'BLE', name: 'Thousand-Year Blood War', rewardCard: 'toshiro_daiguren_frozen_field', existingReward: true,
    synopsis: 'The Quincy return after a thousand years. Their king steals Bankai, burns the Soul Society, and sees every future but one.',
    chapters: [
      { name: 'The Old Man\u2019s Flame', encounter: 'break-guard', player: 'yamamoto_zanka_no_tachi', enemy: 'yhwach', level: 4, boost: 1.15, playerBoost: 1.4,
        matchup: 'Yhwach renews his guard every turn. Burn through it.',
        scene: [
          ['yhwach', 'A thousand years ago you were a monster, Yamamoto. Now you guard your peace like a tired dog.'],
          ['yamamoto_zanka_no_tachi', 'I have carried every death of this war on my back. I will carry yours as well.'],
          ['yhwach', 'Then show me the flame that once burned my people.'],
          ['yamamoto_zanka_no_tachi', 'Zanka no Tachi. Everything ends here.'],
        ],
        outro: [
          ['yhwach', 'That was not me you burned, old man.'],
          ['Narrator', 'The Captain-Commander falls to the real Yhwach. The Gotei 13 has lost its pillar.'],
        ],
      },
      { name: 'The Chosen Successor', encounter: 'spar', player: 'ichigo_tensa_zangetsu', enemy: 'uryu_keeper_of_names', level: 5, boost: 1.8,
        matchup: 'Lower Uryu to half HP. Ichigo doesn\u2019t want to kill his friend.',
        scene: [
          ['ichigo_tensa_zangetsu', 'Uryu. Tell me you\u2019ve got a reason for standing next to him.'],
          ['uryu_keeper_of_names', 'I do. I just can\u2019t tell you what it is yet.'],
          ['ichigo_tensa_zangetsu', 'Then I\u2019ll get it out of you the hard way.'],
        ],
        outro: [
          ['uryu_keeper_of_names', 'Trust me a little longer, Kurosaki. I\u2019m still on your side.'],
          ['Narrator', 'Uryu carries a silver arrowhead meant for one moment only: the instant Yhwach\u2019s power falters.'],
        ],
      },
      { name: 'The Almighty', encounter: 'second-phase', player: ['ichigo_true_bankai_anime', 'aizen_captain'], enemy: 'yhwach_the_almighty_futur', level: 5, boost: 2.2,
        matchup: 'Yhwach returns once with a full gauge. Ichigo and Aizen, side by side.',
        scene: [
          ['yhwach_the_almighty_futur', 'I have already seen how this ends, Ichigo. Every road leads to my world.'],
          ['aizen_captain', 'Then let me show you one road you failed to see.'],
          ['ichigo_true_bankai_anime', 'I don\u2019t care what you\u2019ve seen. I\u2019m cutting you down anyway.'],
          ['yhwach_the_almighty_futur', 'Then come, my son. Let me take everything from you one last time.'],
        ],
        outro: [
          ['yhwach_the_almighty_futur', 'The arrow... so this was your future, Uryu.'],
          ['Narrator', 'The Almighty falls. Ichigo\u2019s blade ends a thousand years of war, and the three worlds remain.'],
        ],
      },
    ],
  },
]
function grantDeadZoneCard(zone) {
  const P = S.profile
  if (P.dzRewards?.[zone.id] || !deadZoneCleared(zone, P.rz?.[zone.id])) return null
  const reward = CARDS.find(card => deadZoneReward(card) === zone.id)
  if (!reward) return null
  const claimed = P.dzRewards || (P.dzRewards = {})
  claimed[zone.id] = true
  if (P.club.cards[reward.key]?.n > 0) return null
  giveCard(reward.key)
  return reward
}

function grantArcCard(arc) {
  if (!arc.rewardCard) return null
  const card = CARDS.find(c => c.id === arc.rewardCard && (arc.existingReward || c.arcReward === arc.id))
  if (!card) return null
  const P = S.profile, claimed = P.arcRewards || (P.arcRewards = {})
  if (claimed[arc.id]) return null
  giveCard(card.key)
  claimed[arc.id] = true
  P.last = [card.key]
  return card
}
ARCS.push(...LAST_DOOR_ARCS)
const arcCleared = (P, arc) => !!arc && (P.arcs?.[arc.id] || 0) >= arc.chapters.length
const EVENT_ANIME = ['JJK', 'DS', 'DBZ', 'OP', 'NAR', 'MHA', 'JJBA', 'HXH', 'BLE', 'BC', 'FT', 'FF']
function eventNow() { const EA = NEXT || !ROSTER_CUT ? EVENT_ANIME : EVENT_ANIME.filter(x => !CUT_ANIME.has(x)), wk = Math.floor((Date.now() / 864e5 + 3) / 7), a = EA[wk % EA.length]; return { id: 'e' + wk, anime: a, pack: PACKS[a] ? a : 'standard', ends: (wk + 1) * 7 * 864e5 - 3 * 864e5, tiers: [{ name: 'Normal', level: 2, boost: 1, coins: 1500 }, { name: 'Hard', level: 4, boost: 1.2, coins: 3000 }, { name: 'Nightmare', level: 5, boost: 1.45, coins: 5000, pack: true }] } }

// ---------------- rewards / missions ----------------
const NAMES = { YYH: 'Yu Yu Hakusho', SDS: 'Seven Deadly Sins', AOT: 'Attack on Titan', PKM: 'Pokémon', DBZ: 'Dragon Ball', NAR: 'Naruto', BOR: 'Boruto', JJK: 'Jujutsu Kaisen', OP: 'One Piece', MHA: 'My Hero Academia', BC: 'Black Clover', DS: 'Demon Slayer', BL: 'Blue Lock', HXH: 'Hunter x Hunter', FT: 'Fairy Tail', CSM: 'Chainsaw Man', JJBA: 'JoJo', TG: 'Tokyo Ghoul', BLE: 'Bleach', K8: 'Kaiju No. 8', MOB: 'Mob Psycho 100', FF: 'Fire Force', OPM: 'One Punch Man', KGB: 'Kagurabachi', YGO: 'Yu-Gi-Oh!', DAN: 'Dandadan', SL: 'Solo Leveling' }
// Seven Stars has its own mission board: summons, wins and training, not the main game's chores.
export const S7_SHOP_COST = { R: 3000, L: 12000, M: 30000 }
function s7Rewards() {
  rollWeek(); const P = S.profile, D = P.day, W = P.week, d = D.date, wk = W.id
  const all = cards(), own = all.filter(c => P.club.cards[c.key])
  const out = [
    { id: 's7-login-' + d, group: 'DAILY', name: 'Log in', prog: 1, need: 1, coins: 1000 },
  ]
  // QoL 2026-12-21: a big mission board. [counter, label, need, coins]
  const DLY = [['opened', 'Summon 3 times', 3, 2000], ['opened', 'Summon 10 times', 10, 5000], ['legend', 'Pull a Super or Legendary', 1, 3000],
    ['s7win', 'Win 2 battles', 2, 2500], ['s7win', 'Win 5 battles', 5, 5000], ['s7win', 'Win 10 battles', 10, 9000],
    ['s7train', 'Train a fighter', 1, 1500], ['s7train', 'Train 5 times', 5, 4000], ['s7story', 'Win 3 Story or Arc stages', 3, 3500],
    ['s7first', 'First-clear a new stage', 1, 3000], ['s7dz', 'Win a Dead Zone fight', 1, 5000], ['s7bossTry', 'Fight the Daily Boss', 1, 3000],
    ['s7boss', 'Beat the Daily Boss', 1, 6000], ['s7chron', 'Win a Chronicle Break fight', 1, 4000]]
  const WK = [['opened', 'Summon 20 times', 20, 12000], ['opened', 'Summon 50 times', 50, 25000], ['opened', 'Summon 100 times', 100, 50000],
    ['legend', 'Pull 3 Super or Legendary fighters', 3, 10000], ['legend', 'Pull 10 Super or Legendary fighters', 10, 25000],
    ['s7win', 'Win 15 battles', 15, 15000], ['s7win', 'Win 40 battles', 40, 30000], ['s7win', 'Win 100 battles', 100, 60000],
    ['s7dz', 'Win 3 Dead Zone fights', 3, 15000], ['s7dz', 'Win 10 Dead Zone fights', 10, 35000],
    ['s7chron', 'Win 2 Chronicle Break fights', 2, 10000], ['s7chron', 'Win 8 Chronicle Break fights', 8, 25000],
    ['s7train', 'Train 15 times', 15, 12000], ['s7train', 'Train 40 times', 40, 25000], ['s7story', 'Win 20 Story or Arc stages', 20, 15000],
    ['s7sboss', 'Beat 5 Story bosses', 5, 15000], ['s7first', 'First-clear 10 stages', 10, 20000], ['s7boss', 'Beat the Daily Boss 5 times', 5, 25000]]
  DLY.forEach(([k, nm, n, c], i) => out.push({ id: 's7-d' + i + '-' + d, group: 'DAILY', name: nm, prog: Math.min(n, D[k] || 0), need: n, coins: c }))
  WK.forEach(([k, nm, n, c], i) => out.push({ id: 's7-w' + i + '-' + wk, group: 'WEEKLY', name: nm, prog: Math.min(n, W[k] || 0), need: n, coins: c }))
  // LIFETIME milestones (one-off)
  const LF = P.life || {}, LIFE = [['s7win', 'Win', 'battles', [25, 50, 100, 250, 500, 1000, 2500]], ['opened', 'Summon', 'times', [50, 100, 250, 500, 1000, 2500]],
    ['legend', 'Pull', 'Super or Legendary fighters', [10, 25, 50, 100, 250]], ['s7dz', 'Win', 'Dead Zone fights', [10, 25, 50, 100, 250]],
    ['s7chron', 'Win', 'Chronicle Break fights', [10, 25, 50, 100]], ['s7boss', 'Beat the Daily Boss', 'times', [5, 15, 30, 60, 100]],
    ['s7train', 'Train', 'times', [25, 50, 100, 250, 500]], ['s7first', 'First-clear', 'stages', [10, 25, 50, 100]], ['s7sboss', 'Beat', 'Story bosses', [5, 15, 30, 50]]]
  for (const [k, v, noun, steps] of LIFE) steps.forEach((n, i) => out.push({ id: 's7-life-' + k + '-' + n, group: 'LIFETIME', name: `${v} ${n.toLocaleString()} ${noun}`, prog: Math.min(n, LF[k] || 0), need: n, coins: Math.round(3000 * Math.pow(n, .62) / 100) * 100 + 5000 * i }))
  const CC = P.club.cards, ownE = Object.values(CC)
  for (const n of [5, 10, 25, 50]) out.push({ id: 's7-lv50-' + n, group: 'LIFETIME', name: `Get ${n} fighters to Lv 50`, prog: Math.min(n, ownE.filter(o => (o.lv || 1) >= 50).length), need: n, coins: n * 1500 })
  for (const n of [1, 5, 10, 25]) out.push({ id: 's7-lv100-' + n, group: 'LIFETIME', name: `Get ${n} fighter${n > 1 ? 's' : ''} to Lv 100`, prog: Math.min(n, ownE.filter(o => (o.lv || 1) >= 100).length), need: n, coins: n * 5000 })
  for (const n of [1, 5, 10, 25, 50]) out.push({ id: 's7-st7-' + n, group: 'LIFETIME', name: `Max ${n} fighter${n > 1 ? 's' : ''} to 7 stars`, prog: Math.min(n, ownE.filter(o => (o.dia || 3) >= 7).length), need: n, coins: n * 3000 })
  { const GI = Object.keys((P.gear && P.gear.items) || {}).length; for (const n of [5, 10, 25, 50, 100]) out.push({ id: 's7-gear-' + n, group: 'LIFETIME', name: `Own ${n} pieces of gear`, prog: Math.min(n, GI), need: n, coins: n * 600 }) }
  for (const n of [10, 20, 30, 50, 75, 100, 125, 150]) if (n <= all.length) out.push({ id: 's7-col-' + n, group: 'COLLECTION', name: `Own ${n} different fighters`, prog: Math.min(n, own.length), need: n, coins: n * 500 })
  // one-off milestones for the hard modes
  const rz = P.rz || {}, ch = P.chron || {}
  for (const z of S7_DEADZONES.filter(z => dzOpen(z) && !z.ultra)) out.push({ id: 's7-dzc-' + z.id, group: 'COLLECTION', name: 'Clear the ' + z.name + ' Dead Zone', prog: (rz[z.id] || []).length, need: z.stages.length, coins: 40000 })
  for (const c of CHRONICLES.filter(c => c.s7)) { const n = Object.values(c.nodes || {}).filter(x => x.type === 'ending').length + (c.trueEnding ? 1 : 0)
    out.push({ id: 's7-chr-' + c.id, group: 'COLLECTION', name: 'Find every ' + c.name + ' ending', prog: ((ch[c.id] || {}).endings || []).length, need: n || 1, coins: 30000 }) }
  out.push({ id: 's7-colall-' + all.length, group: 'COLLECTION', name: `Own every fighter (${all.length})`, prog: own.length, need: all.length, coins: 50000 })
  return out.map(r => ({ ...r, done: r.prog >= r.need, claimed: !!P.claimed[r.id] }))
}
function rewards() {
  rollDay()
  if (NEXT) return s7Rewards()
  const P = S.profile, all = cards().filter(c => !c.campaignEnemy), own = all.filter(c => P.club.cards[c.key]), d = P.day.date
  const out = [
    { id: 'daily-login-' + d, group: 'DAILY', name: 'Daily login bonus', prog: 1, need: 1, coins: 1000 },
    { id: 'daily-open-' + d, group: 'DAILY', name: 'Open 3 packs', prog: Math.min(3, P.day.opened), need: 3, coins: 2000 },
    { id: 'daily-wonder-' + d, group: 'DAILY', name: 'Do a Wonder Pick', prog: Math.min(1, P.day.wonder || 0), need: 1, coins: 1000 },
    { id: 'daily-awaken-' + d, group: 'DAILY', name: 'Awaken a card', prog: Math.min(1, P.day.awakened), need: 1, coins: 1500 },
  ]
  rollWeek(); const W = P.week, wk = W.id
  out.push(
    { id: 'wk-open-' + wk, group: 'WEEKLY', name: 'Open 20 packs', prog: Math.min(20, W.opened), need: 20, coins: 12000 },
    { id: 'wk-epic-' + wk, group: 'WEEKLY', name: 'Pull 5 Epic or better cards', prog: Math.min(5, W.epic), need: 5, coins: 8000 },
    { id: 'wk-legend-' + wk, group: 'WEEKLY', name: 'Pull a Legendary or better', prog: Math.min(1, W.legend), need: 1, coins: 10000 },
    { id: 'wk-wonder-' + wk, group: 'WEEKLY', name: 'Do 5 Wonder Picks', prog: Math.min(5, W.wonder), need: 5, coins: 6000 },
    { id: 'wk-awaken-' + wk, group: 'WEEKLY', name: 'Awaken 3 cards', prog: Math.min(3, W.awakened), need: 3, coins: 6000 })
  for (const n of [10, 20, 30, 50, 75, 100]) if (n <= all.length || n === 10) out.push({ id: 'collect-' + n, group: 'COLLECTION', name: `Collect ${n} different cards`, prog: Math.min(n, own.length), need: n, coins: n * 500 })
  out.push({ id: 'collect-all-' + all.length, group: 'COLLECTION', name: `Complete the whole set (${all.length})`, prog: own.length, need: all.length, coins: 100000 })
  for (const a of [...new Set(all.map(c => c.anime))]) {
    const set = all.filter(c => c.anime === a), got = set.filter(c => P.club.cards[c.key]).length
    out.push({ id: `anime-${a}-${set.length}`, group: 'COLLECTION', name: `Complete ${NAMES[a] || a} (${set.length} cards)`, prog: got, need: set.length, coins: 4000 * set.length })
  }
  return out.map(r => ({ ...r, done: r.prog >= r.need, claimed: !!P.claimed[r.id] }))
}

// ---------------- AI traders ----------------
const TRADERS = ['SaiyanSam', 'KonohaKid', 'CursedCarl', 'StrawHatSue', 'NimbusNate', 'SharinganSi', 'DomainDan', 'GomuGomuGabe', 'KameKev', 'RasenRhea', 'SixEyesSol', 'ZoroLost', 'BulmaB', 'TojiFan99', 'ItachiStan', 'GearFiveGio']
const WEIGHT = { C: 30, U: 25, R: 18, E: 12, L: 8, M: 4, X: 1.5 }
const PACK_ODDS = { C: 48, U: 30, R: 14, E: 5.6, L: 1.9, M: .42, X: .08 }
const pick = a => a[Math.floor(Math.random() * a.length)]
function weightedCard(w = WEIGHT) {
  const all = cards().filter(c => !c.season && !c.campaignUnlock && !deadZoneReward(c)); if (!all.length) return null
  let r = Math.random() * all.reduce((a, c) => a + w[c.r], 0)
  for (const c of all) if ((r -= w[c.r]) < 0) return c
  return all[0]
}
function aiPack() {
  const all = cards().filter(c => !c.season && !c.campaignUnlock && !deadZoneReward(c)), out = []
  for (let i = 0; i < 5; i++) { let r = Math.random() * 100, t = 'C'; for (const k of ['X', 'M', 'L', 'E', 'R', 'U']) if ((r -= PACK_ODDS[k]) < 0) { t = k; break } const l = all.filter(c => c.r === t); out.push((l.length ? pick(l) : weightedCard()).key) }
  if (Math.random() < .2) out[Math.floor(Math.random() * 5)] = (weightedCard({ C: 0, U: 0, R: 10, E: 5, L: 1.2, M: .25, X: .05 }) || {}).key
  return out.filter(Boolean)
}
const campaignLocked = card => !!(card?.campaignUnlock || card?.campaignEnemy || deadZoneReward(card))
function retireMarket() {
  let cardsReturned = 0, coinsRefunded = 0
  for (const listing of S.market.listings) {
    if (listing.bidder === 'YOU') coinsRefunded += listing.bid || 0
    if (!listing.you || !byKey(listing.key)) continue
    const current = S.profile.club.cards[listing.key]
    if (current) current.n++
    else giveCard(listing.key)
    const returned = S.profile.club.cards[listing.key]
    if (listing.lvl) returned.lvl = Math.max(returned.lvl || 0, listing.lvl)
    cardsReturned++
  }
  S.market.listings = []
  S.profile.coins += coinsRefunded
  if (cardsReturned || coinsRefunded) notice('Market closed. Returned cards: ' + cardsReturned + ' · Refunded coins: ' + coinsRefunded.toLocaleString() + '.', 'ok')
}

function refreshWonder(noSave) {
  const now = Date.now()
  const n0 = S.wonder.length
  S.wonder = S.wonder.filter(w => w.exp > now && !w.keys.some(k => byKey(k)?.arcReward || campaignLocked(byKey(k))))
  let changed = S.wonder.length !== n0
  while (S.wonder.length < 6) { changed = true; S.wonder.push({ id: S.market.seq++, who: pick(TRADERS), keys: aiPack(), exp: now + (60 + Math.random() * 240) * 60000 }) }
  // only save when the market actually rolled - a blind save every 10s let an old tab/device overwrite newer progress
  if (!noSave && changed) save()
}

// ---------------- actions ----------------
function gearP() {
  const P = S.profile, G = P.gear || (P.gear = { items: {}, eq: {}, shards: 0 })
  if (!G.starter) { G.starter = 1; for (const b of ['turtle_shell', 'dragon_radar', 'power_pole', 'scouter']) giveGear(null, b) }
  return G
}
function giveGear(tier, base) {
  const G = S.profile.gear || (S.profile.gear = { items: {}, eq: {}, shards: 0 })
  const pool = Object.keys(GEAR_BASES).filter(b => GEAR_BASES[b].t !== 'U' && (!NEXT || S7_GEAR.has(b)) && (!tier || GEAR_BASES[b].t === tier)), pk = () => pool[Math.floor(Math.random() * pool.length)]; let b = base || pk(); if (!base && GEAR_BASES[b].elite && Math.random() < .75) b = pk() /* ELITE gear is rare */
  const uid = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), it = rollGear(b); G.items[uid] = it; it.uid = uid; return it
}
// SEVEN STARS FESTIVAL: tokens carry across all 3 parts; spent in the Festival Shop
const FEST_SHOP = { vegito: { cost: 1500, id: 'nx_vegito_super', lim: 1 }, gohan: { cost: 600, id: 'nx_gohan_ultimate', lim: 3 }, buu: { cost: 600, id: 'nx_super_buu_gohan', lim: 3 }, goku4: { cost: 1500, id: 'nx_goku_ssj4_daima', lim: 1 }, gomah: { cost: 600, id: 'nx_gomah', lim: 3 }, vegeta3: { cost: 600, id: 'nx_vegeta_ssj3_daima', lim: 3 }, gogetab: { cost: 2000, id: 'nx_gogeta_blue', lim: 1 }, beast: { cost: 2000, id: 'nx_gohan_beast', lim: 1 }, broly: { cost: 700, id: 'nx_broly_fp', lim: 3 }, piccolo: { cost: 700, id: 'nx_piccolo_orange', lim: 3 }, elite: { cost: 250, elite: 1, lim: 10 }, gold: { cost: 80, tier: 'G', lim: 20 }, coins: { cost: 100, coins: 100000, lim: 10 } }
// Finale: one Festival Supreme from each part (Part 3 has two, either counts)
const FEST_SUPREMES = [['nx_vegito_super'], ['nx_goku_ssj4_daima'], ['nx_gogeta_blue', 'nx_gohan_beast']]
const festP = () => { const P = S.profile; return P.s7fest || (P.s7fest = { tok: 0, b: {}, fin: 0 }) }
function act(a) {
  rollDay(); rollFree()
  const P = S.profile, now = Date.now()
  const own = k => P.club.cards[k]
  const inTeam = k => P.team.includes(k)
  const spare = k => spendableCopies(own(k), inTeam(k))
  const protectedCard = { error: 'Unlock this card before spending its copies.' }
  if (['quickSell', 'shred', 'awaken', 'list', 'tradeGive', 'evolve'].includes(a.type) && !(a.type === 'shred' && a.all) && own(a.key)?.locked) return protectedCard
  if (a.type === 'fuse' && (own(a.ka)?.locked || own(a.kb)?.locked)) return protectedCard
  if (a.type === 'awk' && own(a.key)?.locked && AWK.find(n => n.id === a.node)?.dup > 0) return protectedCard
  if ((a.type === 'sbc' || a.type === 'tradeEscrow' || a.type === 'tradeEscrow_') && ((a.type === 'sbc' ? a.keys : a.offer) || []).some(k => own(k)?.locked)) return protectedCard
  switch (a.type) {
    case 'bannerSelect': {
      if (!bannerList().some(b => b.id === a.id)) return { error: 'That banner is not live.' }
      if (P.pending.banner > 0) return { error: 'Open your remaining banner packs first.' }
      P.bannerSel = a.id; return {}
    }
    // ---- THE CRUCIBLE ----
    case 'crucibleStart': {
      const C = P.crucible || (P.crucible = { best: 0, first: {} })
      if (C.run) return { error: 'You already have a run. Continue it or abandon it first.' }
      const team = (a.team || []).filter((k, i, arr) => k && own(k) && arr.indexOf(k) === i)
      if (team.length !== 6) return { error: 'Pick 6 different fighters you own.' }
      const run = { team, stage: 1, hp: team.map(() => 1), gauge: 0, items: { senzu: 1, revive: 1, heal: 1 }, startedAt: now }
      run.saved = JSON.parse(JSON.stringify({ stage: 1, hp: run.hp, gauge: 0, items: run.items }))
      C.run = run; return { msg: 'The Crucible begins.' }
    }
    case 'chronChoose': case 'chronResult': case 'chronReset': {
      const C = chronById(a.id); if (!C) return { error: 'Unknown moment.' }
      const all = P.chron || (P.chron = {}), R = all[a.id] || (all[a.id] = { node: 'start', rules: null, endings: [], runs: 0 })
      if (a.type === 'chronReset') { R.node = 'start'; R.rules = null; return { msg: 'The timeline resets.' } }
      const N = C.nodes[R.node]
      if (a.type === 'chronChoose') {
        if (!N || N.type !== 'choice') return { error: 'No choice to make here.' }
        const ch = N.choices.find(x => x.id === a.choice); if (!ch) return { error: 'Bad choice.' }
        if (R.node === 'start') { R.rules = null; R.runs++ }
        if (ch.youRules) R.rules = { ...(R.rules || {}), ...ch.youRules }
        R.node = ch.next; return { node: R.node }
      }
      if (!N || N.type !== 'fight' || a.node !== R.node) return { error: 'That fight is not the current one.' }
      if (!a.won) { addXP(20); return { msg: 'History holds. ' + C.canon + ' Try again, or choose a different path.', lost: true } }
      addXP(150); P.coins += 3000
      const got = ['3,000 coins'], grant = (rw, label) => {
        if (rw.coins) { P.coins += rw.coins; got.push(rw.coins.toLocaleString() + ' coins') }
        if (rw.gearShards) { const G = gearP(); G.shards = (G.shards || 0) + rw.gearShards; got.push('◈' + rw.gearShards.toLocaleString() + ' gear shards') }
        if (rw.premium) { P.pending.premium = (P.pending.premium || 0) + rw.premium; got.push(rw.premium + ' Premium Drop' + (rw.premium > 1 ? 's' : '')) }
        let last = null
        for (const id of [...(rw.cards || []), ...(rw.card ? [rw.card] : [])]) { const c = CARDS.find(x => x.id === id); if (c) { giveCard(c.key); got.push(c.name + ' · ' + c.ver); last = c.key } }
        return last
      }
      let reward = null, endName = null
      if (N.final && !(a.lost > 0) && C.trueEnding && !R.endings.includes(C.trueEnding.id)) { R.endings.push(C.trueEnding.id); reward = grant(C.trueEnding.reward) || reward; endName = C.trueEnding.name }
      R.node = N.next; const E = C.nodes[R.node]
      if (E && E.type === 'ending') { const first = !R.endings.includes(E.id); if (first) { R.endings.push(E.id); reward = grant(E.reward) || reward } else got.push('(ending already collected)'); endName = endName ? E.name + ' + ' + endName : E.name }
      return { msg: (endName ? '⏳ TIMELINE REWRITTEN: ' + endName + '! ' : 'History bends. ') + '+' + got.join(', ') + '.', reward, ending: endName }
    }
    case 'crucibleResult': {
      const C = P.crucible, run = C?.run
      if (!run || a.stage !== run.stage) return { error: 'That stage is not the one you are on.' }
      run.inFight = 0
      const n = run.stage
      if (!a.won) {
        const sv = run.saved; Object.assign(run, JSON.parse(JSON.stringify(sv)))
        return { msg: 'Your team fell on stage ' + n + '. Back to your save at stage ' + sv.stage + '.', lost: true, back: sv.stage }
      }
      run.hp = (a.hp || []).slice(0, 6).map(x => Math.max(0, Math.min(1, +x || 0))).map(x => run.stage % 10 === 0 ? (x > 0 ? 1 : .3) : x > 0 ? Math.min(1, x + .12) : 0); run.gauge = Math.max(0, Math.min(100, +a.gauge || 0))
      const first = !C.first[n], R = crucibleReward(n), got = first ? R : { coins: Math.round(R.coins * .2) }
      if (first) C.first[n] = now
      if (R.gearShards) { const gs = first ? R.gearShards : Math.round(R.gearShards * .3), GG = gearP(); GG.shards = (GG.shards || 0) + gs; got.gearShards = gs }
      if (first || Math.random() < .2) { const g = giveGear(n % 10 === 0 || n >= 35 ? 'G' : n >= 15 ? 'S' : 'B'); got.gear = GEAR_BASES[g.b].name }
      P.coins += got.coins || 0; if (got.shards) P.shards = (P.shards || 0) + got.shards
      if (got.premium) P.pending.premium = (P.pending.premium || 0) + got.premium
      if (got.tickets) P.tickets = (P.tickets || 0) + got.tickets
      if (R.item) { const it = run.items, total = it.senzu + it.revive + it.heal; if (total < CRUCIBLE_ITEM_CAP) { const k = ['senzu', 'revive', 'heal'][n / 10 % 3]; it[k]++ } }
      C.best = Math.max(C.best || 0, n)
      if (n >= CRUCIBLE_STAGES.length && first) { const ex = CARDS.find(c => c.crucibleReward === n); if (ex) { giveCard(ex.key); got.card = ex.name } }
      if (n >= CRUCIBLE_STAGES.length) { C.run = null; C.cleared = (C.cleared || 0) + 1; return { msg: 'THE CRUCIBLE CLEARED!', done: true, got, first } }
      run.stage = n + 1
      return { msg: 'Stage ' + n + ' cleared.', got, first }
    }
    case 'crucibleEnter': {
      const run = P.crucible?.run; if (!run) return { error: 'No run.' }
      if (run.inFight) { const st = run.inFight; Object.assign(run, JSON.parse(JSON.stringify(run.saved))); run.inFight = 0; return { error: 'You left stage ' + st + ' mid-fight, so it counts as a loss. Back to your save at stage ' + run.stage + '.', reverted: true } }
      if (a.stage !== run.stage) return { error: 'Wrong stage.' }
      run.inFight = run.stage; return {}
    }
    case 'crucibleSave': {
      const run = P.crucible?.run; if (!run) return { error: 'No run.' }
      if (run.inFight) return { error: 'Finish the fight first.' }
      run.saved = JSON.parse(JSON.stringify({ stage: run.stage, hp: run.hp, gauge: run.gauge, items: run.items }))
      return { msg: 'Progress saved at stage ' + run.stage + '.' }
    }
    case 'crucibleItem': {
      const run = P.crucible?.run; if (!run) return { error: 'No run.' }
      const it = run.items, k = a.item, i = +a.idx
      if (!(it[k] > 0)) return { error: 'You have none of that item.' }
      if (k === 'senzu') { if (!(run.hp[i] > 0) || run.hp[i] >= 1) return { error: 'Pick a hurt fighter who is still standing.' }; run.hp[i] = 1 }
      else if (k === 'revive') { if (run.hp[i] !== 0) return { error: 'Pick a knocked-out fighter.' }; run.hp[i] = .4 }
      else if (k === 'heal') { if (!run.hp.some(x => x > 0 && x < 1)) return { error: 'Nobody needs healing.' }; run.hp = run.hp.map(x => x > 0 ? Math.min(1, x + .25) : 0) }
      else return { error: 'Unknown item.' }
      it[k]--; return { msg: 'Item used.' }
    }
    case 'crucibleAbandon': {
      if (P.crucible) P.crucible.run = null; return { msg: 'Run abandoned.' }
    }
    case 'ackPatchNotes': {
      // Seven Stars and the main game ship their own notes, so they mark their own as read.
      const s7 = a.version === S7_PATCH_VERSION
      if (!s7 && a.version !== PATCH_VERSION) return { error: 'The patch version changed. Reload to see the latest notes.' }
      const k = s7 ? 'seenS7PatchVersion' : 'seenPatchVersion'
      P[k] = Math.max(P[k] || 0, a.version)
      return {}
    }
    case 'draftStart': {
      const info = draftWeek(CARDS, now)
      if (P.draftRun?.week === info.week && ['drafting', 'ready'].includes(P.draftRun.status)) return { error: 'Finish or abandon your current run.' }
      if (info.pool.length < 8) return { error: 'The draft pool is unavailable.' }
      P.draftRun = createDraft(info, String(now) + '-' + Math.random().toString(36).slice(2, 8))
      return {}
    }
    case 'draftAbandon':
    case 'draftPick':
    case 'draftResult': {
      const info = draftWeek(CARDS, now), run = P.draftRun
      if (!run || run.id !== a.id || run.week !== info.week) return { error: 'This draft run has expired.' }
      if (a.type === 'draftAbandon') { delete P.draftRun; return {} }
      if (a.type === 'draftPick') return pickDraftCard(run, info, a.key) ? {} : { error: 'That pick is no longer available.' }
      if (!finishDraftRound(run, a.round, a.won, a.hp)) return { error: 'This result could not be recorded.' }
      if (run.status === 'lost') return { msg: 'Draft run ended. You can draft again.' }
      if (run.status !== 'won') return { msg: 'Fight cleared. Your remaining HP carries into the next fight.' }
      if (P.draftRewardWeek === info.week) return { msg: 'Gauntlet cleared. Weekly reward already earned.' }
      P.draftRewardWeek = info.week
      P.coins += DRAFT_REWARDS.coins
      P.shards = (P.shards || 0) + DRAFT_REWARDS.shards
      P.pending[DRAFT_REWARDS.pack] = (P.pending[DRAFT_REWARDS.pack] || 0) + 1
      addXP(150)
      return { msg: 'Gauntlet cleared! +12,000 coins, 500 shards and a Premium Drop.' }
    }

    case 'import': return { error: 'Not available online.' }
    case 's7result': {
      // Story pays out: a first clear is the big one, bosses most of all; replays still pay a little.
      if (!NEXT) return { error: 'Unknown action.' }
      const coins = a.won ? (a.first ? (a.boss ? 15000 : 4000) : 1200) : 300, xp = a.won ? (a.first ? 120 : 60) : 20
      if (a.won) { bump('s7win'); bump('s7story'); if (a.first) bump('s7first'); if (a.boss) bump('s7sboss') }
      // story drops: shards every win, a piece of gear on first clears (bosses can drop Gold) and sometimes on replays
      let gearMsg = ''
      if (a.won) { const G = gearP(), gs = a.first ? (a.boss ? 120 : 40) : 15; G.shards = (G.shards || 0) + gs; gearMsg = ' · ◈' + gs + ' gear shards'
        if (a.first || Math.random() < .15) { const g = giveGear(a.boss && a.first ? (Math.random() < .5 ? 'G' : 'S') : Math.random() < .3 ? 'S' : 'B'); gearMsg += ' · ' + GEAR_BASES[g.b].name + ' (gear)' } }
      P.coins += coins; addXP(a.won ? 20 : 5)
      for (const k of (a.team || []).slice(0, 6)) { const o = P.club.cards[k]; if (o) addCardXP(o, xp) }
      // story-only fighters join you on the first clear of their stage
      let got = ''
      if (a.won && a.first && a.reward) { const rc = CARDS.find(c => c.id === a.reward && c.next && c.src === 'story'); if (rc) { giveCard(rc.key); got = ' · ' + rc.name + ' (' + rc.ver + ') joins you!' } }
      if (a.won && a.first && a.gear && GEAR_BASES[a.gear]?.t === 'U' && !(P.s7uGear || (P.s7uGear = {}))[a.gear]) { P.s7uGear[a.gear] = Date.now(); giveGear('U', a.gear); gearMsg += ' · UNIQUE GEAR: ' + GEAR_BASES[a.gear].name }
      return { msg: (a.won ? (a.first ? 'First clear! ' : 'Cleared. ') : 'Defeated. ') + '+' + coins.toLocaleString() + ' coins · +' + xp + ' fighter XP' + got + gearMsg, coins, reward: got ? a.reward : null }
    }
    case 's7buy': {
      // Seven Stars shop: buy a fighter outright for coins (a copy you own raises its stars, like a pull)
      if (!NEXT) return { error: 'Unknown action.' }
      const c = byKey(a.key), dzZ = c && c.src === 'deadzone' && dzList().find(z => (z.shop || []).includes(c.id)), dzOk = dzZ && deadZoneCleared(dzZ, (P.rz || {})[dzZ.id])
      const cost = c && (!c.src || dzOk) && S7_SHOP_COST[c.r]; if (!cost) return { error: dzZ && !dzOk ? 'Clear the ' + dzZ.name + ' Dead Zone to unlock this fighter in the shop.' : 'That fighter is not for sale.' }
      if (P.coins < cost) return { error: `You need ${cost.toLocaleString()} coins.` }
      P.coins -= cost; giveCard(a.key); P.last = [a.key]; return { msg: c.name + ' joined your roster.' }
    }
    case 'freePack': {
      if (P.free.charges < 1) return { error: 'No free pack ready yet.' }
      if (P.free.charges >= FREE_MAX) P.free.at = now
      P.free.charges--; P.pending.standard = (P.pending.standard || 0) + 1; return {}
    }
    case 'buyPack': {
      const B = a.pack === 'banner' ? banner(now) : null
      if (B && ((a.bannerId && a.bannerId !== B.id) || (P.pending.banner > 0 && banner(P.bannerBoughtAt, P.bannerBoughtSel)?.id !== B.id))) return { error: 'The banner has changed. Open any remaining packs before pulling again.' }
      const pk = B ? { cost: B.cost } : PACKS[a.pack]; if (!pk) return { error: 'Unknown pack.' }
      const n = a.count === 10 ? 10 : 1, pc = NEXT && !B ? Math.min(pk.cost, 5000) : pk.cost, cost = n === 10 ? Math.round(pc * 10 * .9) : pc
      if (P.coins < cost) return { error: `You need ${cost.toLocaleString()} coins.` }
      if (a.pack === 'lightning') { P.light = P.light || { n: LIGHT_MAX, at: now }; rollCharge2(P.light); if (P.light.n < n) return { error: 'Lightning Packs are sold out. More arrive soon.' }; if (P.light.n >= LIGHT_MAX) P.light.at = now; P.light.n -= n }
      if (B) { P.bannerBoughtAt = now; P.bannerBoughtSel = B.id }
      P.coins -= cost; P.pending[a.pack] = (P.pending[a.pack] || 0) + n; return {}
    }
    case 'openPack': {
      if ((a.keys || []).some(k => deadZoneReward(byKey(k)))) return { error: 'Earn this card by clearing its Dead Zone.' }
      if ((a.keys || []).some(k => byKey(k)?.arcReward || byKey(k)?.src || campaignLocked(byKey(k)))) return { error: 'Story rewards are earned by clearing the story.' }
      if (!(P.pending[a.pack] > 0)) return { error: 'No unopened pack of that type.' }
      P.pending[a.pack]--; P.club.packs++; bump('opened'); P.last = []; let itemMsg = ''
      if (Math.random() < (a.pack === 'bronze' || a.pack === 'silver' ? .04 : .08)) { const ks = Object.keys(ITEMS), ik = ks[Math.floor(Math.random() * ks.length)], it = itemsP(); it[ik] = (it[ik] || 0) + 1; itemMsg = 'Bonus item: ' + ITEMS[ik].name + '!' }
      if (a.pack === 'banner') { const B = banner(P.bannerBoughtAt, P.bannerBoughtSel), pt = P.pity || (P.pity = {}), pr = pt[B.id] || (pt[B.id] = { n: 0, m: 0, f: 0 }); pr.n++; pr.m++; pr.f++; for (const k of a.keys || []) { const c = byKey(k); if (c && 'MX'.includes(c.r)) pr.m = 0; if (B.featured.includes(k)) pr.f = 0 } } P.pp = Math.min(2500, (P.pp || 0) + PP_PER_PACK); addXP(40)
      if (PACKS[a.pack] && PACKS[a.pack].anime) { const sp = P.spity || (P.spity = {}); sp[a.pack] = (a.keys || []).some(k => { const c = byKey(k); return c && 'LMX'.includes(c.r) }) ? 0 : (sp[a.pack] || 0) + 1 }
      const SIG = new Set(a.sig || [])
      for (const k of a.keys || []) { const c = byKey(k); if (!c) continue; giveCard(k); if (SIG.has(k)) { const o = P.club.cards[k]; o.sig = (o.sig || 0) + 1; bump('sig') } P.last.push(k); const rk = 'CURELMX'.indexOf(c.r); if (rk >= 3) bump('epic'); if (rk >= 4) bump('legend') }
      return itemMsg ? { msg: itemMsg } : {}
    }
    case 'ppBuy': {
      const c = byKey(a.key); if (!c) return { error: 'Unknown card.' }
      if (deadZoneReward(c)) return { error: 'Earn this card by clearing its Dead Zone.' }
      if (c.campReward || campaignLocked(c)) return { error: 'Earn this card by clearing its campaign mission.' }
      if (c.arcReward && !arcCleared(P, ARCS.find(arc => arc.id === c.arcReward))) return { error: 'Clear its Story Arc to unlock this card.' }
      const cost = PP_COST[c.r]; if ((P.pp || 0) < cost) return { error: `You need ${cost} pack points.` }
      P.pp -= cost; giveCard(a.key); P.last = [a.key]; addXP(10)
      return { msg: `Got ${cardName(a.key)} for ${cost} pack points.` }
    }
    case 'wonder': {
      const w = S.wonder.find(w => w.id === a.id); if (!w || w.keys.some(k => campaignLocked(byKey(k)))) return { error: 'That Wonder Pick has gone.' }
      if (P.wonder.charges < 1) return { error: 'No Wonder Pick energy left. It refills every 6 hours.' }
      if (P.wonder.charges >= WONDER_MAX) P.wonder.at = now
      P.wonder.charges--; S.wonder.splice(S.wonder.indexOf(w), 1)
      const keys = w.keys.slice().sort(() => Math.random() - .5), got = keys[0]
      giveCard(got); P.last = [got]; bump('wonder'); addXP(15)
      return { picked: got, keys, msg: `Wonder Pick: ${cardName(got)}!` }
    }
    case 'showcase': { P.showcase = (a.keys || []).filter(k => own(k)).slice(0, 5); return {} }
    case 'team': { if (Array.isArray(a.team) && a.team.length === 6) { P.team = a.team.map(k => (k && own(k) ? k : null)); const G = gearP(), seen = new Set(); for (const k of P.team) { const arr = k && G.eq[k]; if (!arr) continue; arr.forEach((u, i) => { if (!u) return; if (seen.has(u)) arr[i] = null; else seen.add(u) }) } } return {} }
    case 'watchCard': {
      if (!byKey(a.key) || typeof a.value !== 'boolean') return { error: 'Unknown card.' }
      const watched = new Set(P.watchlist || [])
      if (a.value) watched.add(a.key)
      else watched.delete(a.key)
      P.watchlist = [...watched]
      return {}
    }
    case 'cardFlag': {
      const entry = own(a.key)
      if (!entry || !['favorite', 'locked'].includes(a.flag) || typeof a.value !== 'boolean') return { error: 'Invalid card setting.' }
      entry[a.flag] = a.value
      return {}
    }
    case 'warPreset': {
      const lanes = currentWarLanes(weekId())
      const error = warLineupError(a.squads, lanes, byKey, key => own(key)?.n > 0)
      if (error) return { error }
      P.warPreset = a.squads.map(team => team.slice())
      return { msg: 'War lineup saved.' }
    }
    case 'quickSell': {
      if ((byKey(a.key)?.arcReward || byKey(a.key)?.campReward || campaignLocked(byKey(a.key))) && (own(a.key)?.n || 0) <= 1) return { error: 'Your last Story Arc reward copy cannot be sold.' }
      const e = own(a.key), c = byKey(a.key); if (!e || !c) return { error: 'You do not own that card.' }
      if (spare(a.key) < 1) return { error: 'That card is in your team. Remove it first.' }
      const got = quickSell(c, e.lvl || 0); P.coins += got; e.n--; if (e.n <= 0) delete P.club.cards[a.key]
      return { msg: `Quick sold for ${got.toLocaleString()} coins.` }
    }
    case 'shred': {
      const list = a.all ? Object.keys(P.club.cards) : [a.key]; let got = 0, cnt = 0
      for (const k of list) { const e = own(k), c = byKey(k); if (!e || !c || (a.all && e.locked)) continue; const x = Math.min(e.n - 1, spare(k)); if (x < 1) continue; e.n -= x; got += x * SHARD_GET[c.r]; cnt += x }
      if (!cnt) return { error: 'No spare duplicates to shred.' }
      P.shards = (P.shards || 0) + got; return { msg: `Shredded ${cnt} duplicate${cnt > 1 ? 's' : ''} for ${got.toLocaleString()} shards.` }
    }
    case 'bulkSell': {
      let got = 0, cnt = 0
      for (const k of [].concat(a.keys || []).slice(0, 500)) { const e = own(k), c = byKey(k); if (!e || !c || e.locked || e.favorite) continue; if ((c.arcReward || c.campReward || campaignLocked(c)) && e.n <= 1) continue; if (spare(k) < 1) continue; got += quickSell(c, e.lvl || 0); cnt++; e.n--; if (e.n <= 0) delete P.club.cards[k] }
      if (!cnt) return { error: 'Nothing selected could be sold.' }
      P.coins += got; return { msg: 'Sold ' + cnt + ' card' + (cnt > 1 ? 's' : '') + ' for ' + got.toLocaleString() + ' coins.' }
    }
    case 'gearSalvageMany': {
      const G = gearP(), used = new Set(Object.values(G.eq).flat()); let got = 0, cnt = 0
      for (const uid of [].concat(a.uids || []).slice(0, 500)) { const it = G.items[uid]; if (!it || used.has(uid) || it.locked) continue; got += GEAR_TIERS[GEAR_BASES[it.b].t].salv + (it.lvl || 0) * 5; delete G.items[uid]; cnt++ }
      if (!cnt) return { error: 'Nothing selected could be salvaged.' }
      G.shards = (G.shards || 0) + got; return { msg: 'Salvaged ' + cnt + ' gear for ' + got.toLocaleString() + ' gear shards.' }
    }
    case 'sellDupes': {
      let got = 0, cnt = 0
      for (const k of Object.keys(P.club.cards)) { const e = own(k), c = byKey(k); if (!e || !c || e.locked || e.favorite) continue; const x = Math.min(e.n - 1, spare(k)); if (x < 1) continue; e.n -= x; got += x * quickSell(c, 0); cnt += x }
      if (!cnt) return { error: 'No spare duplicates to sell.' }
      P.coins += got; return { msg: `Sold ${cnt} duplicate${cnt > 1 ? 's' : ''} for ${got.toLocaleString()} coins. One copy of each card was kept.` }
    }
    case 'claimAll': {
      let n = 0; const run = x => { const r = act(x); if (r && !r.error) n++ }
      for (let pass = 0; pass < 3; pass++) { const before = n
      if (!NEXT && loginP().can) run({ type: 'loginClaim' })
      for (const r of rewards()) if (r.done && !r.claimed) run({ type: 'claim', id: r.id })
      // Seven Stars has no login streak, achievements or pass yet - only its own missions
      if (!NEXT) for (const x of achList()) if (x.done && !x.claimed) run({ type: 'achClaim', id: x.id })
      const S2 = passP(), tier = NEXT ? 0 : Math.min(PASS_TIERS, Math.floor(S2.xp / PASS_TIER))
      for (let t = 1; t <= tier; t++) for (const tr of S2.prem ? ['f', 'p'] : ['f']) if (!S2[tr].includes(t) && !passReward(tr, t).pick) run({ type: 'passClaim', tier: t, track: tr })
      if (n === before) break }
      if (!n) return { error: 'Nothing to claim right now.' }
      return { msg: `Claimed ${n} reward${n > 1 ? 's' : ''}.` }
    }
    case 'craft': {
      const c = byKey(a.key); if (!c) return { error: 'Unknown card.' }
      if (deadZoneReward(c)) return { error: 'Earn this card by clearing its Dead Zone.' }
      if (c.campReward || campaignLocked(c)) return { error: 'Earn this card by clearing its campaign mission.' }
      if (c.arcReward) return { error: 'Clear its Story Arc, then visit the Pack Point Exchange.' }
      const cost = SHARD_COST[c.r]; if ((P.shards || 0) < cost) return { error: `You need ${cost.toLocaleString()} shards.` }
      P.shards -= cost; giveCard(a.key); P.last = [a.key]; addXP(10); return { msg: `Crafted ${cardName(a.key)}.` }
    }
    case 'sbc': {
      const q = SBCS.find(x => x.id === a.id); if (!q) return { error: 'Unknown challenge.' }
      const day = Math.floor(Date.now() / 864e5), D = P.sbc && P.sbc.day === day ? P.sbc : (P.sbc = { day, done: {} })
      if ((D.done[q.id] || 0) >= q.per) return { error: 'Done for today. It resets at midnight UTC.' }
      const keys = a.keys || []; if (keys.length !== q.n) return { error: `Needs exactly ${q.n} cards.` }
      const use = {}; for (const k of keys) use[k] = (use[k] || 0) + 1
      for (const k in use) { const c = byKey(k); if (!c || ((c.campReward || campaignLocked(c)) && (own(k)?.n || 0) <= use[k]) || spare(k) < use[k]) return { error: 'You can only use cards you own that are not in your team.' } }
      const cs = keys.map(byKey)
      if (q.minR && cs.some(c => RK(c.r) < RK(q.minR))) return { error: 'Some cards are below the required rarity.' }
      if (q.same && new Set(cs.map(c => c.anime)).size !== 1) return { error: 'All cards must be from the same anime.' }
      if (q.distinct && new Set(cs.map(c => c.anime)).size !== q.n) return { error: 'Every card must be from a different anime.' }
      for (const k in use) { const e = own(k); e.n -= use[k]; if (e.n <= 0) delete P.club.cards[k] }
      D.done[q.id] = (D.done[q.id] || 0) + 1; addXP(25)
      if (q.rw.pack) P.pending[q.rw.pack] = (P.pending[q.rw.pack] || 0) + 1
      if (q.rw.coins) P.coins += q.rw.coins
      if (q.rw.shards) P.shards = (P.shards || 0) + q.rw.shards
      return { msg: `${q.name} complete!`, rw: q.rw }
    }
    // ---- GEAR ----
    case 'gearEquip': {
      const G = gearP(), e = own(a.key); if (!e) return { error: 'You do not own that card.' }
      const slot = +a.slot; if (!(slot >= 0 && slot < 3)) return { error: 'Bad slot.' }
      const eq = G.eq[a.key] || (G.eq[a.key] = [null, null, null])
      if (a.uid == null) { eq[slot] = null; return {} }
      const it = G.items[a.uid]; if (!it) return { error: 'Gear not found.' }
      if (!gearReqOk(byKey(a.key), it)) return { error: GEAR_BASES[it.b].tag && !GEAR_BASES[it.b].only ? GEAR_BASES[it.b].name + ' is ' + (GEAR_BASES[it.b].tagName || GEAR_BASES[it.b].tag) + ' only.' : GEAR_BASES[it.b].only ? GEAR_BASES[it.b].name + ' only fits ' + GEAR_BASES[it.b].onlyName + '.' : GEAR_BASES[it.b].name + ' needs a ' + GEAR_REQ[GEAR_BASES[it.b].t].text + ' fighter.' }
      // the same gear can sit on cards in DIFFERENT teams; only pull it off cards that share a team with this one
      const teams = [P.team, ...(P.presets || []).map(p => Array.isArray(p) ? p : p && p.team)].filter(Array.isArray), mate = (x, y) => x === y || teams.some(t => t.includes(x) && t.includes(y))
      for (const [k, arr] of Object.entries(G.eq)) if (mate(k, a.key)) arr.forEach((u, i) => { if (u === a.uid && !(k === a.key && i === slot)) arr[i] = null })
      eq[slot] = a.uid; return {}
    }
    case 'gearUpgrade': {
      const G = gearP(), it = G.items[a.uid]; if (!it) return { error: 'Gear not found.' }
      if ((it.lvl || 0) >= 10) return { error: 'Already +10.' }
      const cost = ((it.lvl || 0) + 1) * GEAR_TIERS[GEAR_BASES[it.b].t].up; if (P.coins < cost) return { error: 'You need ' + cost.toLocaleString() + ' coins.' }
      P.coins -= cost; it.lvl = (it.lvl || 0) + 1; return { msg: GEAR_BASES[it.b].name + ' is now +' + it.lvl + '.' }
    }
    case 'gearReforge': {
      const G = gearP(), it = G.items[a.uid]; if (!it) return { error: 'Gear not found.' }
      const cost = GEAR_TIERS[GEAR_BASES[it.b].t].ref; if ((G.shards || 0) < cost) return { error: 'You need ' + cost + ' gear shards.' }
      G.shards -= cost; it.subs = it.subs.map(() => rollSub()); return { msg: 'Substats reforged.' }
    }
    case 'gearSalvage': {
      const G = gearP(), it = G.items[a.uid]; if (!it) return { error: 'Gear not found.' }
      for (const arr of Object.values(G.eq)) if (arr.includes(a.uid)) return { error: 'Unequip it first.' }
      const got = GEAR_TIERS[GEAR_BASES[it.b].t].salv + (it.lvl || 0) * 5; G.shards = (G.shards || 0) + got; delete G.items[a.uid]
      return { msg: 'Salvaged for ' + got + ' gear shards.' }
    }
    case 'gearShardBuy': {
      const OFFERS = [[100, 1000], [500, 4500], [2000, 16000]], O = OFFERS[a.i]; if (!O) return { error: 'Bad offer.' }
      if (P.coins < O[1]) return { error: 'You need ' + O[1].toLocaleString() + ' coins.' }
      const G = gearP(); P.coins -= O[1]; G.shards = (G.shards || 0) + O[0]; return { msg: '+' + O[0] + ' gear shards!' }
    }
    case 'gearBuy': {
      if (a.base) { const G = gearP(), B = GEAR_BASES[a.base]; if (!B || (NEXT && !S7_GEAR.has(a.base))) return { error: 'Unknown gear.' }; if (B.t === 'U' && Object.values(G.items || {}).some(it => it.b === a.base)) return { error: 'You already own ' + B.name + '. Uniques are one per player.' }; const cost = GEAR_TIERS[B.t].box * (B.t === 'U' ? 4 : 4); if ((G.shards || 0) < cost) return { error: 'You need ' + cost + ' gear shards.' }; G.shards -= cost; const it = giveGear(B.t, a.base); return { msg: 'Got ' + B.name + '!', gear: it.uid } }
      const G = gearP(), t = a.tier; if (!GEAR_TIERS[t]) return { error: 'Bad box.' }
      const cost = GEAR_TIERS[t].box; if ((G.shards || 0) < cost) return { error: 'You need ' + cost + ' gear shards.' }
      G.shards -= cost; const it = giveGear(t); return { msg: 'Got ' + GEAR_BASES[it.b].name + '!', gear: it.uid }
    }
    case 'topResult': { // Tournament of Power festival event
      if (!NEXT) return { error: 'Unknown action.' }
      const T = P.s7top = P.s7top || { runs: 0, wins: 0, best: 4, fw: '' }, place = Math.max(1, Math.min(4, +a.place || 4))
      let coins = [0, 120000, 45000, 20000, 8000][place] + (a.bounty ? 30000 : 0) + Math.min(3, +a.erased || 0) * 10000, first = false
      if (place === 1 && T.fw !== 'top1') { T.fw = 'top1'; coins += 200000; first = true }
      T.runs++; if (place === 1) T.wins++; T.best = Math.min(T.best || 4, place)
      P.coins += coins; addXP(place === 1 ? 60 : 20)
      return { coins, first }
    }
    case 's7festEarn': { const F = festP(), n = Math.max(0, Math.min(12, +a.n || 0)); F.tok += n; return { tok: F.tok } }
    case 's7kiTrade': { // KI EXCHANGE: game coins -> Ki Coins (1,000 coins each)
      const n = Math.floor(+a.n || 0); if (![1, 10, 100, 1000].includes(n)) return { error: 'Bad amount.' }
      const cost = n * KI_RATE; if ((P.coins || 0) < cost) return { error: 'You need ' + cost.toLocaleString() + ' coins.' }
      P.coins -= cost; P.kiCoins = (P.kiCoins || 0) + n; return { msg: '+' + n.toLocaleString() + ' Ki Coins' }
    }
    case 's7kiBuy': { // KI EXCHANGE: Ki Coins -> any released banner fighter (dupes add stars)
      const c = CARDS.find(x => x.id === a.id && x.next && !x.src); const price = c && KI_PRICE[c.r]
      if (!price) return { error: 'Not in the exchange.' }
      if ((P.kiCoins || 0) < price) return { error: 'You need ' + price.toLocaleString() + ' Ki Coins.' }
      P.kiCoins -= price; giveCard(c.key); return { msg: c.name + ' · ' + c.ver + ' joins you!' }
    }
    case 's7ultraBuy': {
      const U = ultraP(), it = ULTRA_SHOP[a.item]; if (!it) return { error: 'Unknown item.' }
      const got = U.b[a.item] || 0; if (got >= it.lim) return { error: 'Sold out.' }
      if (U.med < it.cost) return { error: 'Not enough Ultra Medals.' }
      let msg
      if (it.id) { const c = CARDS.find(x => x.id === it.id); if (!c) return { error: 'Not available.' }; giveCard(c.key); msg = c.name + ' · ' + c.ver + '!' }
      else if (a.item === 'copy') { U.copy = (U.copy || 0) + 1; msg = 'Ascension Copy (' + U.copy + ' held)' }
      else if (a.item === 'ticket') { P.pending.premium = (P.pending.premium || 0) + 1; msg = '1 Premium Drop' }
      else if (it.gear) { const g = giveGear(null, it.gear); msg = GEAR_BASES[g.b].name + ' (Unique gear)' }
      else if (a.item === 'elite') { const el = [...S7_GEAR].filter(b => GEAR_BASES[b]?.elite), g = giveGear(null, el[Math.floor(Math.random() * el.length)]); msg = GEAR_BASES[g.b].name + ' (ELITE gear)' }
      else if (a.item === 'gems') { P.shards = (P.shards || 0) + 1500; msg = '◆1,500 shards' }
      else { P.coins += 100000; msg = '+100,000 coins' }
      U.med -= it.cost; U.b[a.item] = got + 1
      return { msg }
    }
    case 's7festBuy': {
      const F = festP(), it = FEST_SHOP[a.item]; if (!it) return { error: 'Unknown item.' }
      const got = F.b[a.item] || 0; if (got >= it.lim) return { error: 'Sold out.' }
      if (F.tok < it.cost) return { error: 'Not enough Festival Tokens.' }
      let msg
      if (it.id) { const c = CARDS.find(x => x.id === it.id); if (!c) return { error: 'Not available yet.' }; giveCard(c.key); msg = c.name + ' · ' + c.ver + '!' }
      else if (it.elite) { const el = [...S7_GEAR].filter(b => GEAR_BASES[b]?.elite), g = giveGear(null, el[Math.floor(Math.random() * el.length)]); msg = GEAR_BASES[g.b].name + ' (ELITE gear)' }
      else if (it.tier) { const g = giveGear(it.tier); msg = GEAR_BASES[g.b].name + ' (gear)' }
      else { P.coins += it.coins; msg = '+' + it.coins.toLocaleString() + ' coins' }
      F.tok -= it.cost; F.b[a.item] = got + 1
      return { msg }
    }
    case 's7festFinale': {
      const F = festP(); if (F.fin) return { error: 'Already claimed.' }
      const own = FEST_SUPREMES.filter(g => g.some(id => { const c = CARDS.find(x => x.id === id); return c && P.club.cards[c.key] }))
      if (own.length < FEST_SUPREMES.length) return { error: 'Own a Festival Supreme from every part first.' }
      F.fin = Date.now(); P.coins += 1000000; const el = [...S7_GEAR].filter(b => GEAR_BASES[b]?.elite); for (let i = 0; i < 3; i++) giveGear(null, el[Math.floor(Math.random() * el.length)])
      return { msg: 'FESTIVAL FINALE! +1,000,000 coins and 3 ELITE gear' }
    }
    case 's7arcCard': { // Story Arc chapter rewards (What If · Super Saiyan Party), each card once
      const ARC_CARDS = { 'wi_earthstand:0': 'nx_yamcha_es', 'wi_earthstand:1': 'nx_krillin_es', 'wi_earthstand:2': 'nx_yajirobe_es', 'wi_earthstand:3': 'nx_tien_es', 'wi_ssjparty:1': 'nx_trunks_ssj13', 'wi_ssjparty:3': 'nx_goten_gohan_ssj', 'wi_ssjparty:4': 'nx_bardock_wi_ssj' }
      const id = ARC_CARDS[a.arc + ':' + a.i], got = P.s7arcCards || (P.s7arcCards = {}); if (!id) return { error: 'No reward.' }
      if (got[id]) return { msg: '' }; const c = CARDS.find(x => x.id === id); if (!c) return { error: 'Card missing.' }
      got[id] = Date.now(); giveCard(c.key); return { msg: c.name + ' · ' + c.ver + ' UNLOCKED!', key: c.key }
    }
    case 's7event': { // Story Event full clear: coins + a copy of one of the event banner's featured cards (once per event)
      const done = P.s7events || (P.s7events = {})
      if (!a.id || done[a.id]) return { error: 'Already claimed.' }
      const keys = (a.keys || []).filter(k => byKey(k)?.next), k = keys[Math.floor(Math.random() * keys.length)]
      const coins = Math.min(200000, +a.coins || 0); done[a.id] = Date.now(); P.coins += coins; if (k) giveCard(k)
      const tk = String(a.id).startsWith('ev_') ? 400 : 0; if (tk) festP().tok += tk
      return { msg: 'Event cleared! +' + coins.toLocaleString() + ' coins' + (k ? ' and ' + byKey(k).name : '') + (tk ? ' · ✦' + tk + ' Festival Tokens' : ''), key: k }
    }
    case 's7login': { // 28-day login calendar: one claim per day; day 7/14/21 = random Super, day 28 = random Legendary
      const L = P.s7login || (P.s7login = { n: 0, last: '' })
      if (L.last === today()) return { error: 'Come back tomorrow!' }
      const d = (L.n % 28) + 1, pick = r => { const pool = CARDS.filter(c => c.next && c.r === r && !c.src && !c.enemyOnly); return pool[Math.floor(Math.random() * pool.length)] }
      let msg
      if (d === 28 || d % 7 === 0) { const c = pick(d === 28 ? 'M' : 'L'); if (c) { giveCard(c.key); msg = 'Day ' + d + ': ' + c.name + ' (' + c.ver + ')!' } }
      if (!msg) { const coins = 10000 + d * 2500; P.coins += coins; msg = 'Day ' + d + ': +' + coins.toLocaleString() + ' coins' }
      L.n = d % 28 === 0 ? 0 : d; L.last = today(); L.got = d
      return { msg, day: d }
    }
    case 'climbStart': { // ENDLESS CLIMB: new run with a 6-fighter squad
      const sq = [...new Set(a.squad || [])].filter(k => own(k) && byKey(k)?.next).slice(0, 6)
      if (sq.length < 3) return { error: 'Pick at least 3 fighters.' }
      const C = P.s7climb || (P.s7climb = { best: 0, mile: {} }); C.run = { phase: 1, squad: sq, st: {}, ki: null, gauge: null, at: Date.now() }; return { msg: 'The climb begins.' }
    }
    case 'climbAbandon': { const C = P.s7climb; if (C) { C.best = Math.max(C.best || 0, (C.run?.phase || 1) - 1); C.run = null } return { msg: 'Run abandoned.' } }
    case 'climbRest': { // rest stop after phases 10/20/30/40: heal everyone 30% or revive one at 30%
      const R = P.s7climb?.run; if (!R || !R.rest) return { error: 'No rest stop now.' }
      if (a.pick === 'revive') { const v = R.st[a.key]; if (!v || !v.ko) return { error: 'Pick a KO\'d fighter.' }; v.ko = 0; v.hp = .5 }
      else for (const v of Object.values(R.st)) if (!v.ko) v.hp = Math.min(1, v.hp + .5)
      R.rest = 0; return { msg: a.pick === 'revive' ? 'Fighter revived at 50% HP.' : 'Squad healed 50%.' }
    }
    case 'climbResult': {
      const C = P.s7climb, R = C?.run; if (!R || +a.phase !== R.phase) return { error: 'This phase is not the current one.' }
      for (const [k, v] of Object.entries(a.st || {})) if (R.squad.includes(k)) R.st[k] = v
      if (!a.won) { if (R.squad.every(k => R.st[k]?.ko)) { C.best = Math.max(C.best || 0, R.phase - 1); C.run = null; return { msg: 'Every fighter is down. Your climb ends at phase ' + R.phase + '. Best: ' + C.best + '.', st: R.st, over: 1 } }
        R.ki = null; R.gauge = null; const left = R.squad.filter(k => !R.st[k]?.ko).length
        return { msg: (a.timeUp ? 'Out of turns: your lead fighter falls. ' : 'Your fighters fall. ') + left + ' left. Retry phase ' + R.phase + '.', st: R.st } }
      R.ki = a.ki; R.gauge = a.gauge; const n = R.phase; R.phase++; C.best = Math.max(C.best || 0, n)
      if (CLIMB_REST.includes(n)) R.rest = 1
      if (R.squad.every(k => R.st[k]?.ko)) { C.run = null; return { msg: 'No fighters left.', st: R.st, over: 1 } }
      let msg = 'Phase ' + n + ' cleared.'; const M = CLIMB_MILE[n]
      if (M && !C.mile[n]) { C.mile[n] = Date.now(); const got = []
        if (M.coins) P.coins += M.coins
        if (M.gearShards) { const G = gearP(); G.shards = (G.shards || 0) + M.gearShards }
        if (M.premium) P.pending.premium = (P.pending.premium || 0) + M.premium
        if (M.gear) giveGear(M.gear)
        for (let i = 0; i < (M.lgear || 0); i++) { const L = [...S7_GEAR].filter(b => b.startsWith('l_') && GEAR_BASES[b]); const b = L[Math.floor(Math.random() * L.length)]; if (b) { giveGear(null, b); got.push(GEAR_BASES[b].name) } }
        if (M.title) { P.titles = P.titles || {}; P.titles[M.title] = Date.now() }
        msg += ' MILESTONE: ' + M.label + (got.length ? ' (' + got.join(', ') + ')' : '') }
      if (n >= CLIMB_N) { C.run = null; C.cleared = (C.cleared || 0) + 1; return { msg, st: R.st, cleared: 1 } }
      return { msg, st: R.st, rest: R.rest }
    }
    case 's7art': { // VARIATION ART: swap an owned card between its two pictures (saved on the account)
      const c = byKey(a.key); if (!c?.alt) return { error: 'This card has no variation art.' }
      if (!own(a.key)) return { error: 'You need to own this card first.' }
      const V = P.s7art || (P.s7art = {}); if (a.on) V[c.id] = 1; else delete V[c.id]
      return {}
    }
    case 's7set': { // Collection Book: complete a set once for coins (20k per card, max 300k)
      const keys = [...new Set(a.keys || [])].filter(k => byKey(k)?.next), done = P.s7sets || (P.s7sets = {})
      if (!a.id || keys.length < 2) return { error: 'Unknown set.' }
      if (done[a.id]) return { error: 'Already claimed.' }
      if (!keys.every(k => own(k))) return { error: 'Collect every card in this set first.' }
      const coins = Math.min(300000, keys.length * 20000); done[a.id] = Date.now(); P.coins += coins
      return { msg: 'Set complete! +' + coins.toLocaleString() + ' coins' }
    }
    case 'seenCards': { P.seenCardsAt = P.arrivalsV === 1 ? Math.max(P.seenCardsAt || 0, +a.at || 0) : +a.at || 0; P.arrivalsV = 1; return {} }
    case 'ascend': {
      const e = own(a.key), c = byKey(a.key)
      if (!e || !c) return { error: 'You do not own that card.' }
      if (!c.ascension && !c.zenkai) return { error: 'This card has no Ascension yet.' }
      if (e.asc) return { error: 'Already ascended.' }
      if ((e.dia || 3) < 7) return { error: 'Limit Break this card (7◆) first.' }
      if (!c.zenkai && (e.n || 1) < 3) return { error: 'You need 2 extra copies of this card.' }
      if (c.zenkai) { // Seven Stars Zenkai: paid in coins
        const zc = { X: 400000, M: 300000, L: 150000, R: 75000 }[c.r] || 75000
        if ((P.coins || 0) < zc) return { error: 'You need ' + zc.toLocaleString() + ' coins.' }
        const U = P.s7ultra || {}, sp = spare(a.key), need = Math.max(0, 2 - sp)
        if (need > (U.copy || 0)) return { error: 'You need 2 spare copies of this card (Ascension Copies from the Ultra Shop count too).' }
        P.coins -= zc; e.n -= 2 - need; if (need) U.copy -= need; e.asc = 1
        return { msg: c.name + ' has ASCENDED!' }
      }
      const cost = c.r === 'M' || c.r === 'X' ? 15000 : 8000
      if ((P.shards || 0) < cost) return { error: 'You need ◆' + cost.toLocaleString() + ' shards.' }
      if (spare(a.key) < 2) return { error: 'Take this card out of your team first, or get more copies.' }
      P.shards -= cost; e.n -= 2; e.asc = 1
      return { msg: c.name + ' has ASCENDED!' }
    }
    case 'awaken': {
      const e = own(a.key); if (!e) return { error: 'You do not own that card.' }
      if ((e.lvl || 0) >= 5) return { error: 'Already fully awakened.' }
      if (e.n < 2) return { error: 'You need a duplicate to awaken this card.' }
      e.n--; e.lvl = (e.lvl || 0) + 1; bump('awakened'); addXP(15); return { msg: `Awakened to ★${e.lvl}. Rating and stats stay the same.` }
    }
    case 'warStart': {
      const war = warState(P)
      if (war.run && !warScore(war.run.results).done) return { error: 'Finish or abandon your current war first.' }
      if (a.week !== war.week) return { error: 'The lanes have rotated. Review the new rules.' }
      const lanes = currentWarLanes(war.week)
      if (lanes.some(lane => lane.team.length !== 3)) return { error: 'An enemy squad is unavailable.' }
      const error = warLineupError(a.squads, lanes, byKey, key => own(key)?.n > 0)
      if (error) return { error }
      war.run = { id: crypto.randomUUID(), squads: a.squads, results: [] }
      return {}
    }
    case 'warAbandon': {
      const war = warState(P)
      if (war.run?.id === a.id) war.run = null
      return {}
    }
    case 'rivalryResult': {
      const rival = LAST_DOOR_RIVALS.find(r => r.id === a.rival)
      if (rival) {
        if (!['story', 'mastery'].includes(a.mode)) return { error: 'Unknown difficulty.' }
        const progress = ((P.rivalry ||= {})[rival.id] ||= {})
        if (a.mode === 'mastery' && !progress.story) return { error: 'Clear Story first.' }
        if (!a.won) return { msg: 'Your squad was defeated.' }
        if (a.mode === 'mastery' && a.mastered !== true) return { msg: rival.goal }
        if (progress[a.mode]) return { msg: 'Rivalry cleared again.' }
        progress[a.mode] = true
        const mastery = a.mode === 'mastery'
        P.coins += mastery ? 10000 : 5000
        P.shards = (P.shards || 0) + (mastery ? 750 : 300)
        if (mastery) P.pending.premium = (P.pending.premium || 0) + 1
        return { msg: mastery ? 'Mastery cleared · 10,000 coins, 750 shards and a Premium Drop.' : 'Story cleared · 5,000 coins and 300 shards.' }
      }
      if (!['story', 'mastery'].includes(a.mode)) return { error: 'Unknown rivalry.' }
      const progress = P.rivalry || (P.rivalry = {})
      if (a.mode === 'mastery' && !progress.story) return { error: 'Clear Story first.' }
      if (a.won !== true) return { msg: 'Toppo defeated your squad.' }
      if (a.mode === 'story') {
        if (progress.story) return { msg: 'Story cleared again.' }
        progress.story = true
        P.coins += 5000
        P.shards = (P.shards || 0) + 300
        return { msg: 'Story cleared · 5,000 coins and 300 shards.' }
      }
      const missing = []
      if (a.survived !== true) missing.push('survive Hakai')
      if (a.explosion !== true) missing.push('finish Toppo with Final Explosion')
      if (missing.length) return { msg: 'Toppo defeated. Mastery still needs you to ' + missing.join(' and ') + '.' }
      if (progress.mastery) return { msg: 'Mastery cleared again.' }
      progress.mastery = true
      ;(P.cos ||= []).push(RIVALRY_TITLE)
      return { msg: 'Mastery cleared · Beyond Destruction title unlocked.' }
    }
    case 'warResult': {
      const war = warState(P), run = war.run
      if (!run || run.id !== a.id || a.round !== run.results.length || warScore(run.results).done || typeof a.won !== 'boolean') {
        return { error: 'This war round is no longer active.' }
      }
      run.results.push(a.won)
      const score = warScore(run.results)
      if (!score.done || score.wins !== 2) return {}
      const prizes = []
      if (!war.paid) {
        war.paid = true
        P.coins += WAR_REWARD.coins
        P.shards = (P.shards || 0) + WAR_REWARD.shards
        prizes.push(WAR_REWARD.coins.toLocaleString() + ' coins', WAR_REWARD.shards.toLocaleString() + ' shards')
      }
      if (!score.losses && !(P.cos || []).includes(WAR_TITLE)) {
        ;(P.cos ||= []).push(WAR_TITLE)
        prizes.push('War Sweeper title')
      }
      return { msg: prizes.length ? 'War won! ' + prizes.join(' · ') : 'War won!' }
    }
    case 'pvp': {
      P.battle = P.battle || { cleared: 0, wins: 0, losses: 0 }
      if (a.uid) { const R = (P.rivals = P.rivals || {}), r = R[a.uid] || (R[a.uid] = { name: a.name, w: 0, l: 0 }); r.name = a.name || r.name; a.won ? r.w++ : r.l++ }
      if (!a.won) { P.battle.pvpL = (P.battle.pvpL || 0) + 1; addXP(10); return {} }
      const day = Math.floor(Date.now() / 864e5); if (!P.pvpDay || P.pvpDay.d !== day) P.pvpDay = { d: day, n: 0 }; P.pvpDay.n++
      const pay = P.pvpDay.n <= 3 ? 2500 : 300
      P.battle.pvpW = (P.battle.pvpW || 0) + 1; P.coins += pay; addXP(50)
      return { msg: `You beat ${a.name || 'that player'}'s team! +${pay.toLocaleString()} coins${pay < 2500 ? ' (full rewards for your first 3 PvP wins each day)' : ''}.` }
    }
    case 'battle': {
      if (NEXT && a.won === true) { bump('s7win'); if (a.mode === 'redzone') bump('s7dz'); if (a.mode === 'chronicle') bump('s7chron'); if (a.mode === 'boss') bump('s7boss') }
      if (NEXT && a.mode === 'boss') bump('s7bossTry')
      if (a.mode === 'transfer-campaign') {
        const progress = P.transferCampaign || (P.transferCampaign = {})
        const mission = campaignMission(a.id, progress)
        if (!mission?.open) return { error: 'Clear the preceding chapter mission first.' }
        if (a.won !== true) return {}
        if (progress[a.id]) return { msg: 'Mission replay complete.' }
        const reward = mission.data.reward && CARDS.find(c => c.id === mission.data.reward && c.campaignUnlock === a.id)
        if (mission.data.reward && !reward) return { error: 'The campaign reward is unavailable.' }
        progress[a.id] = true
        const coins = 600 + mission.chapter * 400 + mission.mission * 100
        P.coins += coins
        addXP(40 + mission.chapter * 15)
        if (reward && !(P.club.cards[reward.key]?.n > 0)) {
          giveCard(reward.key)
          P.last = [reward.key]
          return { msg: reward.name + ' · ' + reward.ver + ' unlocked · +' + coins.toLocaleString() + ' coins.', reward: reward.key }
        }
        return { msg: 'First clear · +' + coins.toLocaleString() + ' coins.' }
      }
      // mastery for every fighter in your team
      { const ups = []; for (const k of P.team.filter(Boolean)) { const o = P.club.cards[k]; if (!o) continue; const u = addCardXP(o, a.won ? 60 : 20); if (u) ups.push(cardName(k) + ' Lv ' + o.lv) } if (ups.length) notice('Level up: ' + ups.join(', '), 'ok') }
      if (a.mode === 'raid') {
        const R = raidNow(), Rp = raidP(); if (!R.active) return { error: 'No raid right now.' }; if (Rp.tries >= RAID_TRIES) return { error: 'No raid attempts left today.' }
        Rp.tries++; const dmg = Math.max(0, Math.min(1500000, Math.round(+a.dmg || 0))); Rp.total += dmg; Rp.best = Math.max(Rp.best, dmg); addXP(30)
        const got = []; for (let i = 0; i < RAID_RW.length; i++) { const r = RAID_RW[i]; if (Rp.total >= r.at && !Rp.got.includes(i)) { Rp.got.push(i); if (r.coins) P.coins += r.coins; if (r.pack) P.pending[r.pack] = (P.pending[r.pack] || 0) + 1; if (r.shards) P.shards = (P.shards || 0) + r.shards; if (r.tickets) P.tickets = (P.tickets || 0) + r.tickets; got.push(r.label) } }
        return { msg: 'Raid hit for ' + dmg.toLocaleString() + ' damage!' + (got.length ? ' Unlocked: ' + got.join(', ') + '.' : ''), raidTotal: Rp.total }
      }
      if (a.mode === 'boss') {
        const Bo = bossP(), BD = bossToday(); if (Bo.tries >= BOSS_TRIES) return { error: 'No boss attempts left today.' }
        Bo.tries++; const dmg = Math.max(0, Math.min(2e6, Math.round(+a.dmg || 0))); Bo.total += dmg; const prev = Bo.best; Bo.best = Math.max(Bo.best, dmg); P.bossBestEver = Math.max(P.bossBestEver || 0, dmg); addXP(30)
        const got = []; const RW = NEXT ? S7_BOSS_RW : BOSS_RW; for (let i = 0; i < RW.length; i++) { const r = RW[i]; if (Bo.best >= r.at && !Bo.got.includes(i)) { Bo.got.push(i); if (r.coins) P.coins += r.coins; if (r.shards) P.shards = (P.shards || 0) + r.shards; if (r.pack) P.pending[r.pack] = (P.pending[r.pack] || 0) + 1; got.push(r.label) } }
        if (Math.random() < .5) { const g = giveGear(Math.random() < .25 ? 'S' : 'B'); got.push(GEAR_BASES[g.b].name + ' (gear)') }
        { const gs = 60 + Math.min(240, Math.round(dmg / 40)), G = gearP(); G.shards = (G.shards || 0) + gs; got.push('◈' + gs + ' gear shards') }
        return { msg: `${dmg.toLocaleString()} damage to the boss${dmg > prev ? ' · NEW BEST' : ''}${got.length ? ' · Unlocked: ' + got.join(', ') : ''}` }
      }
      if (a.mode === 'ranked') {
        const R = rankP(), before = rankOf(R.pts)
        if (a.won) { R.w++; R.streak = Math.max(1, R.streak + 1); const gain = 30 + Math.min(20, (R.streak - 1) * 5); R.pts += gain; P.coins += 400; addXP(35); const now = rankOf(R.pts); R.best = Math.max(R.best, now)
          return { msg: `Ranked win! +${gain} points${R.streak > 1 ? ' (' + R.streak + ' win streak)' : ''}${now > before ? ' · PROMOTED TO ' + RANKS[now].name.toUpperCase() : ''} · +400 coins`, rank: { gain, promo: now > before } } }
        R.l++; R.streak = 0; const floor = RANKS[before].at, loss = 20; R.pts = Math.max(floor, R.pts - loss); addXP(10)
        return { msg: `Ranked loss. -${loss} points (you can't drop below ${RANKS[before].name}).`, rank: { gain: -loss } }
      }
      if (a.mode === 'tower') {
        P.tower = P.tower || { best: 0 }; const n = +a.id; if (n !== P.tower.best + 1 && !(n <= P.tower.best)) return { error: 'Floor locked.' }
        if (!a.won) { addXP(10); return {} }
        const T = towerFloor(n), first = n > P.tower.best; addXP(first ? 50 : 15)
        if (!first) { P.coins += 200; return { msg: 'Floor ' + n + ' replayed. +200 coins.' } }
        P.tower.best = n; P.coins += T.coins; if (T.pack) P.pending[T.pack] = (P.pending[T.pack] || 0) + 1
        return { msg: `Floor ${n} cleared! +${T.coins.toLocaleString()} coins${T.pack ? ' and a ' + PACKS[T.pack].name : ''}.` }
      }
      if (a.mode === 'redzone') {
        const [zid, ns] = String(a.id).includes(':') ? String(a.id).split(':') : ['rz1', a.id], Z = dzList().find(z => z.id === zid), n = +ns, st = Z && Z.stages.find(s => s.n === n); if (!st) return { error: 'Unknown stage.' }
        const R = (P.rz = P.rz || {}), done = R[Z.id] || (R[Z.id] = [])
        if (n > 1 && !done.includes(n - 1)) return { error: 'Clear the previous stage first.' }
        if (Z.ultra) { const U = ultraP(), used = Object.values(U.used[Z.id] || {}).flat(), bad = (a.team || []).map(byKey).filter(c => c && !ultraOk(c, st.only, st.only && st.only.fresh ? used : [])); if (bad.length) return { error: 'Team rule: ' + st.only.txt + '. Not allowed: ' + bad.map(c => c.name).join(', ') + '.' }
          if (!a.won) { addXP(20); return {} }
          const first = !done.includes(n), m = first ? st.medals : Math.round(st.medals / 3); U.med += m; addXP(first ? 300 : 40)
          let uc = ''; if (first) { done.push(n); (U.used[Z.id] = U.used[Z.id] || {})[n] = (a.team || []).slice(0, 6); P.coins += 100000 * n; const rc = st.card && CARDS.find(c => c.id === st.card); if (rc) { giveCard(rc.key); uc = ' + ' + rc.name + ' · ' + rc.ver + ' UNLOCKED' } }
          return { msg: `⚡ ULTRA ZONE ${first ? (st.final ? 'CONQUERED' : 'CLEARED') : 'REPLAYED'}: ${st.name}! +${m} Ultra Medals${first ? ' + ' + (100000 * n).toLocaleString() + ' coins' : ''}${uc}.` } }
        if (!a.won) { addXP(20); return {} }
        if (done.includes(n)) { P.coins += 1500; addXP(30); let extra = ' + ◈60 gear shards'; { const G = gearP(); G.shards = (G.shards || 0) + 60 } if (!NEXT && Math.random() < .25) { const g = giveGear(Math.random() < .3 ? 'S' : 'B'); extra = ' + ' + GEAR_BASES[g.b].name + ' (gear)' } return { msg: 'Dead Zone stage replayed. +1,500 coins' + extra + '.' } }
        done.push(n); addXP(250); const w = st.reward, got = []
        if (Z.id.startsWith('s7fz')) { const tk = 100 * n + (st.final ? 200 : 0); festP().tok += tk; got.push('✦' + tk + ' Festival Tokens') }
        P.coins += w.coins; got.push(w.coins.toLocaleString() + ' coins')
        if (w.premium) { P.pending.premium = (P.pending.premium || 0) + w.premium; got.push(w.premium + ' Premium Drop' + (w.premium > 1 ? 's' : '')) }
        if (w.shards) { P.shards = (P.shards || 0) + w.shards; got.push('◆' + w.shards.toLocaleString() + ' shards') }
        if (w.tickets) { P.tickets = (P.tickets || 0) + w.tickets; got.push(w.tickets + ' Training Tickets') }
        // multi-part zones unlock a fighter at the end of each part
        let partCard = null
        if (w.card) { const pc = CARDS.find(c => c.id === w.card); if (pc) { giveCard(pc.key); partCard = pc; got.push(pc.name + ' · ' + pc.ver + ' UNLOCKED') } }
        const clearReward = grantDeadZoneCard(Z) || partCard
        if (clearReward && clearReward !== partCard) got.push(clearReward.name + ' · ' + clearReward.ver)
        if (!NEXT) { const gs = 200 + n * 25 + (st.final ? 300 : 0), G = gearP(); G.shards = (G.shards || 0) + gs; got.push('◈' + gs + ' gear shards') }
        { const g = giveGear(st.final && Math.random() < .5 ? 'G' : Math.random() < .55 ? 'S' : 'B'); got.push(GEAR_BASES[g.b].name + ' (gear)') }
        return { reward: clearReward?.key, msg: `💀 DEAD ZONE ${st.final ? 'CONQUERED' : 'CLEARED'}: ${st.name}! +${got.join(', ')}.` }
      }
      if (a.mode === 'villain') return { error: 'The previous Campaign has retired.' }
      if (a.mode === 'rift') {
        const R = riftNow(); if (+a.id !== R.id || !R.open) return { error: 'This rift has closed.' }
        if (R.done) return { error: 'You already sealed this rift.' }
        if (!a.won) { addXP(10); return {} }
        ;(P.rifts = P.rifts || {})[R.id] = 1; for (const k of Object.keys(P.rifts)) if (+k < R.id - 20) delete P.rifts[k]
        P.riftN = (P.riftN || 0) + 1; P.coins += 8000; P.shards = (P.shards || 0) + 1500; P.pending.premium = (P.pending.premium || 0) + 1; addXP(100)
        const bonus = Math.random() < .25; if (bonus) P.pending.premium++
        return { msg: `Rift sealed! +8,000 coins, ◆1,500 shards and ${bonus ? '2 Premium Drops (lucky!)' : 'a Premium Drop'}.` }
      }
      if (a.mode === 'camp') return { error: 'The previous Campaign has retired.' }
      if (a.mode === 'arc') {
        const [id, ch] = String(a.id).split(':'), arc = ARCS.find(x => x.id === id), c = Number(ch), chapter = arc?.chapters[c]; if (!ch || !Number.isInteger(c) || !chapter) return { error: 'Unknown chapter.' }
        const A = (P.arcs = P.arcs || {}), done = A[id] || 0; if (c > done) return { error: 'Chapter locked.' }
        if (!a.won) { addXP(10); return {} }
        addXP(40); if (c < done) { P.coins += 300; return { msg: 'Chapter replayed. +300 coins.' } }
        const final = c === arc.chapters.length - 1, coins = final ? 5000 : 2000 + c * 1000
        A[id] = c + 1; P.coins += coins; let extra = ''
        if (final) { P.pending.premium = (P.pending.premium || 0) + 1; P.shards = (P.shards || 0) + 1000; extra = ', a Premium Drop and ◆1,000 shards'
          const reward = grantArcCard(arc)
          if (reward) extra += ' and ' + reward.name + ' · ' + reward.ver
        }
        return { msg: `${arc.name}: ${chapter.name} cleared! +${coins.toLocaleString()} coins${extra}.` }
      }
      if (a.mode === 'event') {
        const E = eventNow(), t = +a.id, T = E.tiers[t]; if (!T) return { error: 'Unknown event fight.' }
        const day = Math.floor(Date.now() / 864e5), D = P.ev && P.ev.day === day ? P.ev : (P.ev = { day, done: {} })
        if (!a.won) { addXP(10); return {} }
        addXP(40); if (D.done[t]) { P.coins += 200; return { msg: 'Already claimed today. +200 coins.' } }
        D.done[t] = 1; P.coins += T.coins; if (T.pack) P.pending[E.pack] = (P.pending[E.pack] || 0) + 1
        return { msg: `${T.name} cleared! +${T.coins.toLocaleString()} coins${T.pack ? ' and a ' + PACKS[E.pack].name : ''}.` }
      }
      const STG = [0, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 7500, 10000, 15000], PK = { 5: 'standard', 8: 'premium', 10: 'premium' }
      const n = +a.stage; if (!(n >= 1 && n <= 10)) return { error: 'Unknown stage.' }
      P.battle = P.battle || { cleared: 0, wins: 0, losses: 0 }
      if (!a.won) { P.battle.losses++; addXP(10); return {} }
      if (n > P.battle.cleared + 1) return { error: 'Stage is locked.' }
      P.battle.wins++
      const first = n > P.battle.cleared, coins = first ? STG[n] : Math.round(STG[n] / 3 / 50) * 50
      P.coins += coins; addXP(first ? 60 : 30)
      let extra = ''
      if (first) { P.battle.cleared = n; if (PK[n]) { P.pending[PK[n]] = (P.pending[PK[n]] || 0) + 1; extra = ` and a ${PK[n] === 'premium' ? 'Premium' : 'Legends'} pack` } }
      return { msg: `Stage ${n} ${first ? 'cleared' : 'won'}! +${coins.toLocaleString()} coins${extra}.` }
    }
    case 'trainTo': {
      const card = P.club.cards[a.key]
      if (!card) return { error: 'You do not own that card.' }
      const quote = trainingQuote(card, a.target, a.payment, P.tickets || 0)
      if (!quote) return { error: 'Choose a higher level up to Lv ' + LV_MAX + '.' }
      if (quote.coins !== a.coins || quote.tickets !== a.tickets || quote.xp !== a.xp) {
        return { error: 'Training cost changed. Review the new price before confirming.' }
      }
      if (P.coins < quote.coins || (P.tickets || 0) < quote.tickets) return { error: 'You need more resources for that level.' }
      P.coins -= quote.coins
      P.tickets = (P.tickets || 0) - quote.tickets
      addCardXP(card, quote.xp); if (NEXT) bump('s7train')
      return { msg: cardName(a.key) + ' trained to Lv ' + card.lv + '.' }
    }
    case 'trainBulk': { // QoL: train many times at once (n times, or to Lv 100 with n = 0). 2,000 coins per +250 XP.
      const o = P.club.cards[a.key]; if (!o) return { error: 'You do not own that card.' }; if ((o.lv || 1) >= LV_MAX) return { error: 'Already Lv 100.' }
      const cap = +a.n > 0 ? Math.min(500, +a.n) : 500; let k = 0, lv0 = o.lv || 1
      while (k < cap && (o.lv || 1) < LV_MAX && P.coins >= 2000) { P.coins -= 2000; addCardXP(o, 250); k++ }
      if (!k) return { error: 'You need 2,000 coins.' }; if (NEXT) bump('s7train')
      return { msg: 'Trained ×' + k + ' (' + (k * 2000).toLocaleString() + ' coins) · Lv ' + lv0 + ' → ' + o.lv }
    }
    case 'train': { const o = P.club.cards[a.key]; if (!o) return { error: 'You do not own that card.' }; if ((o.lv || 1) >= LV_MAX) return { error: 'Already Lv 100.' }
      if (a.with === 'ticket') { if ((P.tickets || 0) < 1) return { error: 'No Training Tickets.' }; P.tickets--; const u = addCardXP(o, 400); return { msg: '+400 XP' + (u ? ' · Lv ' + o.lv : '') } }
      if (P.coins < 2000) return { error: 'You need 2,000 coins.' }; P.coins -= 2000; const u = addCardXP(o, 250); if (NEXT) bump('s7train'); return { msg: '+250 XP' + (u ? ' · Lv ' + o.lv : '') } }
    case 'loginClaim': {
      const { L, d, can, next } = loginP(); if (!can) return { error: 'Already claimed today. Come back tomorrow!' }
      const R = LOGIN_RW[next]; L.last = d; L.streak++
      if (R.coins) P.coins += R.coins; if (R.shards) P.shards = (P.shards || 0) + R.shards; if (R.pack) P.pending[R.pack] = (P.pending[R.pack] || 0) + 1; if (R.tickets) P.tickets = (P.tickets || 0) + R.tickets
      P.tickets = (P.tickets || 0) + 1; addXP(20)
      let bonus = ''; const M = STREAK_MS[L.streak]; if (M) { if (M.coins) P.coins += M.coins; if (M.shards) P.shards = (P.shards || 0) + M.shards; if (M.premium) P.pending.premium = (P.pending.premium || 0) + M.premium; bonus = ` 🔥 ${M.msg} bonus: +${M.coins.toLocaleString()} coins${M.shards ? ', ◆' + M.shards.toLocaleString() : ''}${M.premium ? ', ' + M.premium + ' Premium Drops' : ''}!` }
      return { msg: `Day ${next + 1} claimed! 🔥 ${L.streak}-day streak · +1 Training Ticket.${bonus}`, rw: R }
    }
    case 'tradeEscrow': { if (P.allBak) return { error: 'Trading is off while the temporary all-cards unlock is on.' } }
    // falls through
    case 'tradeEscrow_': {
      if (byKey(a.want)?.arcReward || campaignLocked(byKey(a.want)) || (a.offer || []).some(k => byKey(k)?.arcReward || campaignLocked(byKey(k)))) return { error: 'Story Arc rewards cannot be traded.' }
      const offer = a.offer || [], coins = Math.max(0, Math.round(+a.coins || 0)); if (P.coins < coins) return { error: 'Not enough coins.' }
      const use = {}; for (const k of offer) use[k] = (use[k] || 0) + 1
      for (const k in use) if (spare(k) < use[k]) return { error: 'You can only offer cards you own that are not in your team.' }
      for (const k in use) { const o = own(k); o.n -= use[k]; if (o.n <= 0) delete P.club.cards[k] } P.coins -= coins; return {}
    }
    case 'tradeRefund': { for (const k of a.offer || []) if (byKey(k)) giveCard(k); P.coins += Math.max(0, Math.round(+a.coins || 0)); return { msg: 'A trade request was declined. Your offer was returned.' } }
    case 'tradeGive': {
      if (spare(a.key) < 1) return { error: "You don't have a spare copy of that card (it may be your last or in your team)." }
      const o = own(a.key); o.n--; if (o.n <= 0) delete P.club.cards[a.key]
      for (const k of a.offer || []) if (byKey(k)) giveCard(k); P.coins += Math.max(0, Math.round(+a.coins || 0)); addXP(20)
      return { msg: 'Trade complete!' }
    }
    case 'tradeReceive': { if (campaignLocked(byKey(a.key))) return { error: 'Campaign cards cannot be traded.' }; if (byKey(a.key)) giveCard(a.key); P.last = [a.key]; addXP(20); return { msg: `Trade complete! You got ${cardName(a.key)}.` } }
    case 'passBuy': { const S2 = passP(); if (S2.prem) return { error: 'Already unlocked.' }; if (P.coins < PASS_COST) return { error: `You need ${PASS_COST.toLocaleString()} coins.` }; P.coins -= PASS_COST; S2.prem = true; return { msg: 'Premium Pass unlocked!' } }
    case 'passClaim': {
      const S2 = passP(), t = +a.tier, tr = a.track === 'p' ? 'p' : 'f'; if (!(t >= 1 && t <= PASS_TIERS)) return { error: 'Unknown tier.' }
      if (Math.floor(S2.xp / PASS_TIER) < t) return { error: 'Tier not reached yet.' }; if (tr === 'p' && !S2.prem) return { error: 'Unlock the Premium Pass first.' }
      if (S2[tr].includes(t)) return { error: 'Already claimed.' }
      const R = passReward(tr, t)
      if (R.card) { giveCard(R.card); P.last = [R.card] }
      if (R.cos) { const cs = P.cos || (P.cos = []); if (!cs.includes(R.cos)) cs.push(R.cos); const ty = COSMETICS[R.cos].type, eq = P.eq || (P.eq = {}); if (!eq[ty]) eq[ty] = R.cos }
      if (R.pick) { const c = byKey(a.key); if (!c || c.r !== R.pick || campaignLocked(c)) return { error: 'Pick a ' + (R.pick === 'M' ? 'Mythic' : 'Legendary') + ' card.' }; giveCard(a.key); P.last = [a.key] }
      S2[tr].push(t); if (R.coins) P.coins += R.coins; if (R.shards) P.shards = (P.shards || 0) + R.shards; if (R.pack) P.pending[R.pack] = (P.pending[R.pack] || 0) + 1
      return { msg: 'Claimed: ' + (R.pick ? cardName(a.key) : R.label), rw: R }
    }
    case 'achClaim': {
      const x = achList().find(z => z.id === a.id)
      if (!x) return { error: 'Unknown achievement.' }; if (!x.done) return { error: 'Not done yet.' }; if (x.claimed) return { error: 'Already claimed.' }
      ;(P.ach = P.ach || {})[x.id] = Date.now(); const R = x.rw
      if (R.coins) P.coins += R.coins; if (R.shards) P.shards = (P.shards || 0) + R.shards; if (R.pack) P.pending[R.pack] = (P.pending[R.pack] || 0) + 1
      if (R.title) { const id = 'title_ach_' + x.id; (P.cos = P.cos || []).includes(id) || P.cos.push(id) }
      addXP(30); return { msg: `Achievement: ${x.name}!${R.title ? ' New title: ' + R.title : ''}`, rw: R }
    }
    case 'evolve': {
      const c = byKey(a.key), t = byKey(a.to); if (!c || !t) return { error: 'Unknown card.' }
      if (!evoNext(a.key).includes(a.to)) return { error: 'That is not the next form.' }
      const need = EVO_COPIES[c.r] || 1, cost = evoShards(a.to), m = mastLv((P.mast || {})[a.key] || 0) - 1
      if (spare(a.key) < need) return { error: `You need ${need} spare cop${need > 1 ? 'ies' : 'y'} of ${c.name} (not in your team).` }
      if ((P.shards || 0) < cost) return { error: `You need ◆${cost.toLocaleString()} shards.` }
      if (m < 1) return { error: 'Reach Mastery 1 with this card first (win battles with it in your team).' }
      const o = own(a.key); o.n -= need; if (o.n <= 0) delete P.club.cards[a.key]
      P.shards -= cost; giveCard(a.to); P.last = [a.to]; bump('evolve'); addXP(40)
      return { msg: `${c.name} evolved into ${t.ver}!`, to: a.to }
    }
    case 'gacha': {
      if (P.coins < GACHA_COST) return { error: 'You need 1,000 coins.' }
      P.coins -= GACHA_COST; let t = Math.random() * GACHA.reduce((n, g) => n + g.w, 0), g = GACHA[0]; for (const x of GACHA) if ((t -= x.w) < 0) { g = x; break }
      const R = { ...g }
      if (g.coins) P.coins += g.coins; if (g.shards) P.shards = (P.shards || 0) + g.shards; if (g.pack) P.pending[g.pack] = (P.pending[g.pack] || 0) + 1
      if (g.cos) { const cs = P.cos || (P.cos = []); if (cs.includes(g.cos)) { P.coins += 2000; R.label += ' (duplicate → 2,000 coins)' } else cs.push(g.cos) }
      if (g.card) { const L = CARDS.filter(c => !c.season && !c.campaignUnlock && !deadZoneReward(c) && c.r === g.card), c = L[Math.floor(Math.random() * L.length)]; giveCard(c.key); P.last = [c.key]; R.key = c.key; R.label = c.name + ' · ' + c.ver }
      bump('gacha'); addXP(5); return { prize: R }
    }
    case 'fuse': {
      const r = fusionRecipes().find(x => x.out === a.out); if (!r) return { error: 'Unknown fusion.' }
      const ca = byKey(a.ka), cb = byKey(a.kb); if (!ca || !cb || ca.name !== r.a || cb.name !== r.b) return { error: 'Wrong cards for this fusion.' }
      if (RK(ca.r) < r.min || RK(cb.r) < r.min) return { error: 'Those cards are too low a rarity for this fusion.' }
      if (spare(a.ka) < 1 || spare(a.kb) < 1) return { error: 'Both cards need a spare copy (not in your team).' }
      if ((P.shards || 0) < r.cost) return { error: `You need ◆${r.cost.toLocaleString()} shards.` }
      for (const k of [a.ka, a.kb]) { const o = own(k); o.n--; if (o.n <= 0) delete P.club.cards[k] }
      P.shards -= r.cost; giveCard(r.out); P.last = [r.out]; bump('fuse'); addXP(40)
      return { msg: `Fusion complete: ${cardName(r.out)}!` }
    }
    case 'deckSave': {
      const decks = deckP(), i = Number(a.i)
      if (!Number.isInteger(i) || i < 0 || i >= decks.length) return { error: 'Bad slot.' }
      const error = deckOk(a.c)
      if (error) return { error }
      decks[i] = { name: String(a.name || 'Deck ' + (i + 1)).slice(0, 20), c: { ...a.c } }
      P.deckEdited = 1
      if (a.use) {
        P.deckOn = i
        if (Number.isInteger(a.preset) && a.preset >= 0 && a.preset < 3) {
          const list = P.presets || (P.presets = [])
          list[a.preset] = { name: list[a.preset]?.name || 'Team ' + (a.preset + 1),
            team: P.team.slice(), deck: i }
        }
      }
      return { msg: 'Deck saved' + (a.use ? ' and equipped.' : '.') }
    }
    case 'deckUse': { deckP(); const i = +a.i; if (!(i >= 0 && i < 3)) return { error: 'Bad slot.' }; P.deckOn = i; return {} }
    case 'guideSeen': { P.guideSeen = 1; return {} }
    case 'onbClaim': {
      const L = onboarding(), x = L.find(o => o.id === a.id); if (!x || !x.ok || x.claimed) return { error: 'Not ready yet.' }
      ;(P.onb = P.onb || {})[x.id] = 1; P.coins += x.rw; addXP(20)
      if (L.every(o => o.claimed || o.id === x.id)) { P.pending.premium = (P.pending.premium || 0) + 1; return { msg: 'All done! +' + x.rw.toLocaleString() + ' coins and a Premium Drop for finishing Getting Started.' } }
      return { msg: '+' + x.rw.toLocaleString() + ' coins' }
    }
    case 'campChest': return { error: 'The previous Campaign has retired.' }
    case 'awk': {
      const c = byKey(a.key), o = c && P.club.cards[a.key], N = AWK.find(n => n.id === a.node); if (!o || !N) return { error: 'Unknown card or node.' }
      const have = o.awk || (o.awk = []); if (have.includes(N.id)) return { error: 'Already unlocked.' }
      const req = N.req ? [].concat(N.req) : []; if (req.some(r => !have.includes(r))) return { error: 'Unlock the nodes below it first.' }
      const sh = N.sh * AWK_SH[c.r], inTeam = P.team.includes(a.key) ? 1 : 0
      if (o.n - 1 < N.dup) return { error: 'Needs ' + N.dup + ' duplicate' + (N.dup > 1 ? 's' : '') + ' (you have ' + (o.n - 1) + ').' }
      if ((P.shards || 0) < sh) return { error: 'Needs ◆' + sh.toLocaleString() + ' shards.' }
      o.n -= N.dup; P.shards -= sh; have.push(N.id); addXP(15)
      return { msg: N.id === 'aw' ? c.name + ' is fully AWAKENED!' : N.name + ' unlocked for ' + c.name + '.' }
    }
    case 'teamPreset': { const i = +a.i; if (!(i >= 0 && i < 6) || !Array.isArray(a.team)) return { error: 'Bad preset.' }; const L = P.presets || (P.presets = []); L[i] = { name: String(a.name || 'Team').slice(0, 18), team: a.team.slice(0, 6).map(k => (k && P.club.cards[k] ? k : null)), deck: P.deckOn || 0 }; return { msg: 'Saved ' + L[i].name + '.' } }
    case 'teamPresetLoad': {
      const i = Number(a.i)
      if (!Number.isInteger(i) || i < 0 || i >= 6) return { error: 'Bad preset.' }
      const preset = P.presets?.[i], saved = Array.isArray(preset) ? preset : preset?.team
      P.team = Array.from({ length: 6 }, (_, j) => saved?.[j] && own(saved[j]) ? saved[j] : null)
      if (Number.isInteger(preset?.deck) && deckP()[preset.deck]) P.deckOn = preset.deck
      return preset ? { msg: 'Loaded ' + (preset.name || 'Team ' + (i + 1)) + '.' } : {}
    }
    case 'raidWin': { const Rp = raidP(); if (!Rp.total) return { error: 'Hit the raid boss at least once to share the victory.' }; if (Rp.win) return { error: 'Already claimed.' }; if (!(a.globalDown)) return { error: 'The boss is still standing!' }
      Rp.win = 1; P.pending.premium = (P.pending.premium || 0) + 2; P.coins += 20000; P.tickets = (P.tickets || 0) + 5; return { msg: 'RAID VICTORY! +2 Premium Drops, 20,000 coins and 5 Training Tickets.' } }
    case 'avatar': { if (a.key && !own(a.key)) return { error: 'You need to own that card.' }; P.avatar = a.key || null; return {} }
    case 'equip': {
      const ty = a.slot; if (!['frame', 'title', 'border', 'opener'].includes(ty)) return { error: 'Unknown slot.' }
      if (a.id && !(P.cos || []).includes(a.id)) return { error: 'You have not unlocked that yet.' }
      ;(P.eq = P.eq || {})[ty] = a.id || null; return {}
    }
    case 'claim': {
      const r = rewards().find(r => r.id === a.id); if (!r) return { error: 'Reward not found.' }
      if (!r.done) return { error: 'Not finished yet.' }; if (r.claimed) return { error: 'Already claimed.' }
      P.claimed[r.id] = now; P.coins += r.coins; addXP(25); return { msg: `+${r.coins.toLocaleString()} coins.` }
    }
  }
  return { error: 'Unknown action.' }
}
const levelOf = xp => { let lv = 1, need = 100, x = xp; while (x >= need) { x -= need; lv++; need = Math.round(need * 1.15) } return { lv, cur: x, need } }
function state() {
  rollFree()
  const P = S.profile
  const draft = draftWeek(CARDS)
  const run = P.draftRun?.week === draft.week ? P.draftRun : null
  const out = {
    draft: { theme: draft.theme, ends: draft.ends, run,
      offers: run?.status === 'drafting' ? draftOffers(draft, run.picks) : [],
      enemies: run?.status === 'ready' ? draftEnemyTeam(draft, CARDS, run.round) : [],
      rewarded: P.draftRewardWeek === draft.week },
    warLanes: currentWarLanes(warState(P).week),
    crucible: P.crucible || { best: 0, first: {} }, gear: gearP(), profile: P, notices: S.notices, packs: PACKS, banner: P.pending.banner > 0 ? banner(P.bannerBoughtAt, P.bannerBoughtSel) : banner(), banners: bannerList().map(b => ({ id: b.id, name: b.name, featured: b.featured })), light: (() => { P.light = P.light || { n: LIGHT_MAX, at: Date.now() }; rollCharge2(P.light); return { n: P.light.n, max: LIGHT_MAX, next: P.light.n >= LIGHT_MAX ? 0 : P.light.at + LIGHT_EVERY } })(), rewards: rewards(), quick: {}, values: {}, level: levelOf(P.xp || 0), ppCost: PP_COST, shardGet: SHARD_GET, shardCost: SHARD_COST, sbcs: SBCS.map(q => ({ ...q, left: q.per - (P.sbc && P.sbc.day === Math.floor(Date.now() / 864e5) ? P.sbc.done[q.id] || 0 : 0) })),
    free: { charges: P.free.charges, max: FREE_MAX, next: P.free.charges >= FREE_MAX ? 0 : P.free.at + FREE_EVERY, every: FREE_EVERY },
    wonderE: { charges: P.wonder.charges, max: WONDER_MAX, next: P.wonder.charges >= WONDER_MAX ? 0 : P.wonder.at + WONDER_EVERY },
    wonder: S.wonder, now: Date.now(),
    cos: { ...COSMETICS, ...Object.fromEntries(achList().filter(x => x.rw.title).map(x => ['title_ach_' + x.id, { type: 'title', name: x.rw.title, d: 'Achievement: ' + x.name }])) }, ach: achList(), pass: (() => { const S2 = passP(); return { ...S2, theme: theme(), shown: seasonShown(), seasonCards: seasonCards().map(c => c.key), tier: Math.min(PASS_TIERS, Math.floor(S2.xp / PASS_TIER)), into: S2.xp % PASS_TIER, per: PASS_TIER, max: PASS_TIERS, cost: PASS_COST, ends: (seasonNo() + 1) * 28 * 864e5, rw: Array.from({ length: PASS_TIERS }, (_, i) => [passReward('f', i + 1), passReward('p', i + 1)]) } })(),
    ranked: (() => { const R = rankP(), i = rankOf(R.pts); return { ...R, tier: i, ranks: RANKS, ends: (seasonNo() + 1) * 28 * 864e5 } })(),
    boss: (() => { const BD = bossToday(); return BD ? { ...BD, me: bossP() } : null })(),
    login: (() => { const { L, can, next } = loginP(); const nextM = Object.keys(STREAK_MS).map(Number).find(n => n > L.streak); return { streak: L.streak, can, next, rw: LOGIN_RW, nextM, nextMrw: nextM && STREAK_MS[nextM] } })(),
    evo: Object.fromEntries(cards().map(c => [c.key, evoNext(c.key)]).filter(x => x[1].length)), evoCopies: EVO_COPIES, evoCost: Object.fromEntries(cards().map(c => [c.key, Math.round(SHARD_COST[c.r] * .4)])),
    fusion: fusionRecipes(), gachaCost: GACHA_COST, gachaPool: GACHA.map(g => ({ label: g.label, rare: !!g.rare, w: g.w })),
    items: itemsP(), itemDefs: ITEMS, itemMax: ITEM_MAX, spity: S.profile.spity || {}, PITY_N: 10,
    decks: deckP(), deckOn: S.profile.deckOn || 0, deckMax: DECK_MAX, deckSize: DECK_SIZE, starterDecks: STARTER_DECKS,
    onb: onboarding(),
    raid: { ...raidNow(), me: raidP() },
    presets: S.profile.presets || [],
    awkT: AWK, awkSh: AWK_SH, tickets: S.profile.tickets || 0, lvNeed: Array.from({ length: 101 }, (_, l) => lvNeed(l)),
    chron: S.profile.chron || {}, rift: riftNow(), ultraShop: ULTRA_SHOP, deadzones: dzList().map(zone => ({ ...zone, rewardKey: CARDS.find(card => deadZoneReward(card) === zone.id)?.key })), rzAll: S.profile.rz || {},
    mastT: MAST, tower: Array.from({ length: 50 }, (_, i) => towerFloor(i + 1)), arcs: ARCS, event: (() => { const E = eventNow(), day = Math.floor(Date.now() / 864e5); return { ...E, done: P.ev && P.ev.day === day ? P.ev.done : {} } })()
  }
  for (const c of cards()) { const e = P.club.cards[c.key]; out.values[c.key] = Math.round(value(c, e ? e.lvl || 0 : 0) * (e ? serMult(c.key) : 1)); if (e) out.quick[c.key] = quickSell(c, e.lvl || 0) }
  return JSON.parse(JSON.stringify(out))
}
// ---------------- boot ----------------
function bootError(e) {
  const o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:300;display:grid;place-items:center;padding:20px;background:#0b0a12;color:#fff;font:700 15px Nunito,sans-serif;text-align:center'
  o.innerHTML = '<div style="max-width:460px"><div style="font:italic 900 34px Sofia Sans Extra Condensed,sans-serif;color:#ff7a85">COULD NOT LOAD YOUR CLUB</div><p style="opacity:.75">Screenshot this and send it to Claude.</p><pre style="white-space:pre-wrap;text-align:left;background:#1a1726;padding:12px;border-radius:10px;font-size:12px"></pre><button style="margin-top:10px;padding:12px 22px;border:0;border-radius:10px;font:900 16px Nunito;cursor:pointer">RETRY</button></div>'
  o.querySelector('pre').textContent = (e && (e.code ? e.code + ': ' : '') + (e.message || e)) + ''
  o.querySelector('button').onclick = () => location.reload()
  document.body.append(o)
}
// Boot watchdog: a stalled Firebase/network call used to leave the loading screen up forever (only a hard refresh fixed it).
// If boot hasn't finished in 15s, reload once automatically; if it stalls again, show the error screen with a Reload button.
let BOOTED = false
const BOOT_WD = setTimeout(() => { if (BOOTED || window.__AUT_WAITUSER) return; let last = 0; try { last = +sessionStorage.getItem('aut-boot-retry') || 0 } catch { }
  if (Date.now() - last > 60000) { try { sessionStorage.setItem('aut-boot-retry', Date.now()) } catch { } location.reload() }
  else bootError(new Error('Loading took too long. Check your connection and tap Reload.')) }, 15000)
const ready = (async () => { try { await boot(); BOOTED = true; window.__AUT_BOOTED = 1; try { sessionStorage.removeItem('aut-pg-retry') } catch { } clearTimeout(BOOT_WD) } catch (e) { BOOTED = true; window.__AUT_BOOTED = 1; clearTimeout(BOOT_WD); console.error(e); bootError(e); throw e } })()
function retireKuramaLink(save) {
  const key = 'Epic/a0f8820420f4d8becca1fcb65ab6e7b0.jpg'
  const P = save.profile, M = save.market
  const owned = P.club.cards[key]
  let copies = owned ? (owned.n || 1) + Math.max(0, (owned.dia || 3) - 3) : 0
  delete P.club.cards[key]
  const clearSlot = k => k === key ? null : k
  P.team = P.team.map(clearSlot)
  for (const preset of P.presets || []) {
    if (Array.isArray(preset)) preset.forEach((k, i) => { preset[i] = clearSlot(k) })
    else if (Array.isArray(preset?.team)) preset.team = preset.team.map(clearSlot)
  }
  if (P.avatar === key) P.avatar = null
  P.showcase = (P.showcase || []).filter(k => k !== key)
  P.last = (P.last || []).filter(k => k !== key)
  M.listings = M.listings.filter(listing => {
    if (listing.key !== key) return true
    if (listing.bidder === 'YOU') P.coins += listing.bid || 0
    if (listing.you) copies++
    return false
  })
  M.won = (M.won || []).filter(listing => listing.key !== key)
  save.wonder = save.wonder.filter(pick => !pick.keys.includes(key))
  const shards = copies * SHARD_GET.E
  if (shards) P.shards = (P.shards || 0) + shards
  return shards
}
const RETIRED_CAMPAIGN_CARDS = new Set(['kaguya_progenitor', 'whis_angel_attendant', 'goku_black_rift_walker', 'imu_true_form', 'muzan_demon_king', 'ichigo_last_door', 'uryu_keeper_of_names'])
function unlockRetiredCampaign() {
  const profile = S.profile
  if (profile.retiredCampaignUnlocked) return []
  const granted = []
  for (const card of CARDS) {
    if (!card.key.startsWith('Story/') || deadZoneReward(card) || !RETIRED_CAMPAIGN_CARDS.has(card.id) || profile.club.cards[card.key]?.n > 0) continue
    giveCard(card.key)
    granted.push(card.name)
  }
  profile.retiredCampaignUnlocked = true
  return granted
}
function applyPlayerGrant(save, grant) {
  const profile = save.profile
  let name = grant.type
  if (grant.type === 'item') {
    if (!Object.hasOwn(ITEMS, grant.key)) return false
    name = ITEMS[grant.key].name
    profile.items ||= { senzu: 1, cylinder: 1 }
    profile.items[grant.key] = (profile.items[grant.key] || 0) + grant.amount
  } else if (grant.type === 'card') {
    if (!byKey(grant.key)) return false
    name = cardName(grant.key)
    for (let i = 0; i < grant.amount; i++) giveCardTo(profile, grant.key)
  } else {
    profile[grant.type] = (profile[grant.type] || 0) + grant.amount
  }
  save.notices ||= []
  save.notices.push({ text: 'Aspext sent you ' + grant.amount.toLocaleString() + ' × ' + name + '.', kind: 'ok', t: Date.now() })
  if (save.notices.length > 30) save.notices.shift()
  return true
}

const NEXT = typeof window !== 'undefined' && !!window.AUT_NEXT
// 2026-12-11 ROSTER CUT (Mickel): the old game drops these 17 anime. Their cards leave the pool, every event chapter /
// stage that uses one of them is removed (the event itself stays), and owned copies are refunded as shards on load.
const ROSTER_CUT = false // 2026-12-11: Mickel reverted the old-game roster cut. Code kept so it can be switched back on.
const CUT_ANIME = new Set(['YGO', 'PKM', 'K8', 'DN', 'YYH', 'SL', 'OPM', 'JJBA', 'BERSERK', 'BAKI', 'BL', 'DAN', 'TG', 'BOR', 'CSM', 'FF', 'FT', 'AOT', 'SDS'])
let CUT_CARDS = []
const CUT_ITEMS = []
const CUT_FORMS = new Set(['gohan_ultimate_potential_unleashed', 'kefla_super_saiyan_2', 'tanjiro_spirit_of_yoriichi', 'doma_frozen_lotus', 'gogeta_vs_broly', 'julius_wizard_king', 'magna_soul_chain_deathma', 'vanica_megicula_power', 'bakugo_finalwar', 'yoriichi_sun', 'beerus_hakai', 'netero_100_type_guanyin', 'dabi_final', 'shanks_red_haired_emperor', 'luffy_emperors', 'yoriichi_flame_origin', 'hakari_idle_death_gamble', 'kashimo_c', 'rocks_xebec', 'roger_king', 'deku_vigilante', 'geto_curse_manip', 'maki_zenin_heavenly_restricti', 'broly_lssj', 'zoro_onigiri', 'kokushibo_upper_moon_one', 'unohana_bankai_minazuki', 'naruto_vs_sasuke_valley_of_the_en', 'android_17_golden_frieza_universe_7', 'frieza_golden_frieza', 'goku_ui', 'goku_kaioken', 'goku_ssj3_dragon_fist', 'goku_ssg_god_bind', 'goku_ssb', 'goku_ssj3_mini', 'goku_ssg', 'goku_vegeta_god', 'goku_black_rose', 'great_ape_baby', 'jiren_full_power', 'majin_duu_super_saiyan_mimic', 'vegeta_ssb_evolved', 'vegeta_ssj4_final_shine', 'vegeta_ssj3_daima', 'vegito_blue', 'hagoromo_sage_of_six_paths', 'madara_susanoo', 'naruto_vs_madara', 'obito_ten_tails', 'sasuke_indra', 'luffy_g5_vs_lucci', 'luffy_gear5', 'ichigo_vastolorde', 'ulquiorra_segunda', 'hakari_vs_kashimo', 'kashimo_mythical', 'zenitsu_godspeed', 'asta_devil_union', 'toppo_god_of_destruction'])
const CUT_GEAR = new Set(["u_tbv_boruto", "u_shibai", "u_yusuke", "bz_gmax", "bz_monarch", "bz_dragonforce", "t_ft1", "t_ft2", "t_pk1", "t_pk2", "t_jo1", "t_jo2", "stand_arrow", "poke_ball", "rare_candy", "ultra_ball", "master_ball", "great_ball", "premier_ball", "luxury_ball", "dusk_ball", "quick_ball", "choice_band", "focus_sash", "celestial_keys", "key_stone", "z_ring", "titan_serum", "ito_fruit", "stone_mask", "red_stone_aja", "saints_corpse", "moon_ball", "nest_ball", "net_ball", "heal_ball", "timer_ball", "safari_ball", "dive_ball", "poke_flute", "silph_scope", "steel_ball", "lacrima", "dream_ball", "beast_ball", "goro_fruit", "mochi_fruit", "suna_fruit", "nikyu_fruit", "hobi_fruit", "rokakaka", "oran_berry", "lum_berry", "razz_berry", "leaf_stone", "water_stone", "dusk_stone", "everstone", "metal_coat", "quick_claw", "kings_rock", "pokedex", "ryuk_apple", "spirit_sword", "dragon_slayer_sword", "berserker_armor", "dynamax_band", "mega_stone", "system_window", "dragon_slayer_magic", "chainsaw_heart", "behelit", "demon_king_daggers", "demon_king_longsword", "kamish_wrath", "orb_of_avarice", "black_heart", "death_note", "soul_dew", "rainbow_wing", "etherion", "fairy_sphere", "lacrima2", "ghoul_mask", "contract", "devil_union", "berserk_brand", "monarch", "star_platinum", "igris", "beru", "stand", "adolla", "za_warudo"])
function cutAnime() {
  // Rework (Mickel): no Mythics/URs and no top-end forms (Gear 5, UI, SSJ Blue/God/3/4, Six Paths, Rinnegan...) in the old game.
  const out = c => !c.rw && (CUT_ANIME.has(c.anime) || !'CUR'.includes(c.r) || CUT_FORMS.has(c.id)) // rw:1 = new rework card (Epic/Legendary allowed)
  CUT_CARDS = CARDS.filter(out); CARDS = CARDS.filter(c => !out(c))
  const keep = new Set(CARDS.flatMap(c => [c.id, c.key, (c.name || '').toUpperCase()]))
  const bad = new Set(CUT_CARDS.flatMap(c => [c.id, c.key, (c.name || '').toUpperCase()]).filter(x => x && !keep.has(x)))
  const hit = v => { if (typeof v === 'string') { const u = v.split('#')[0]; return bad.has(v) || bad.has(u) || bad.has(u.toUpperCase()) } if (Array.isArray(v)) return v.some(hit); if (v && typeof v === 'object') return Object.values(v).some(hit); return false }
  const prune = (arr, keepFn) => { for (let i = arr.length - 1; i >= 0; i--) if (!keepFn(arr[i])) arr.splice(i, 1) }
  prune(CAMPAIGN, ch => !CUT_ANIME.has(ch.anime) && !hit(ch.boss) && !ch.stages.some(hit))
  for (const A of ARCS) prune(A.chapters || [], c => !hit(c))
  prune(ARCS, A => A.rw) // rework: only new arcs
  // a zone built entirely around a cut anime goes; zones from kept anime stay (empty ones wait for new stages)
  const CUT_NAMES = [...[...CUT_ANIME].map(a => (ANIME_NAMES[a] || NAMES[a] || a).toLowerCase()), 'solo leveling', 'pokémon', 'yu yu hakusho', 'jojo', 'fairy tail', 'chainsaw man', 'tokyo ghoul', 'boruto', 'one punch man', 'death note', 'attack on titan', 'seven deadly sins', 'baki', 'berserk', 'blue lock', 'dandadan', 'fire force', 'kaiju', 'yu-gi-oh']
  prune(DEADZONES, Z => !CUT_ANIME.has(Z.anime) && !CUT_NAMES.some(n => ((Z.sub || '') + ' ' + (Z.tag || '') + ' ' + (Z.series || '')).toLowerCase().includes(n)))
  for (const Z of DEADZONES) { prune(Z.stages, st => !hit(st)); Z.stages.forEach((st, i) => { if ('n' in st) st.n = i + 1 }) }
  if (VCAMP && VCAMP.stages) { prune(VCAMP.stages, st => !hit(st)); VCAMP.stages.forEach((st, i) => { if ('n' in st) st.n = i + 1 }) }
  prune(CRUCIBLE_STAGES, st => !hit(st))
  prune(CHRONICLES, c => !CUT_ANIME.has(c.anime))
  for (const b of CUT_GEAR) delete GEAR_BASES[b]
  for (const k of Object.keys(PACKS)) if (CUT_ANIME.has(PACKS[k].anime)) delete PACKS[k]
  for (const k of Object.keys(ITEMS)) if (CUT_ANIME.has(ITEMS[k].anime)) { delete ITEMS[k]; delete DECK_MAX[k]; CUT_ITEMS.push(k) }
}
function refundCut() {
  { const P = S.profile; for (const k of CUT_ITEMS) if (P.items) delete P.items[k]
    for (const d of P.decks || []) for (const k of CUT_ITEMS) if (d.c && k in d.c) { let n = d.c[k] || 0; delete d.c[k]; for (const f of ['strike', 'blast', 'guard', 'special', 'charge', 'heal']) while (n > 0 && (d.c[f] || 0) < (DECK_MAX[f] || 0)) { d.c[f] = (d.c[f] || 0) + 1; n-- } } }
  const P = S.profile, gone = new Map(CUT_CARDS.map(c => [c.key, c])); let sh = 0, n = 0
  for (const [k, o] of Object.entries(P.club.cards)) { const c = gone.get(k); if (!c) continue
    sh += (SHARD_COST[c.r] || 100) * ((o.n || 1) + Math.max(0, (o.dia || 3) - 3)); n++; delete P.club.cards[k] }
  let gn = 0; { const G = gearP(); for (const [u, it] of Object.entries(G.items || {})) if (CUT_GEAR.has(it.b)) { delete G.items[u]; gn++ }
    if (gn) { for (const arr of Object.values(G.eq || {})) arr.forEach((u, i) => { if (u && !G.items[u]) arr[i] = null }); G.shards = (G.shards || 0) + gn * 150 } }
  if (gn) { notice(`ROSTER UPDATE: ${gn} gear piece${gn > 1 ? 's' : ''} from retired anime were removed. You got ◈${(gn * 150).toLocaleString()} gear shards back.`, 'ok'); S.savedAt = Date.now(); setTimeout(() => save(true), 1500) }
  if (!n) return
  P.team = (P.team || []).map(k => gone.has(k) ? null : k); P.shards = (P.shards || 0) + sh
  notice(`ROSTER UPDATE: ${n} card${n > 1 ? 's' : ''} from retired anime left the game. You got ◆${sh.toLocaleString()} shards back.`, 'ok')
  S.savedAt = Date.now(); setTimeout(() => save(true), 1500)
}
async function boot() {
  CARDS = await (await fetch('cards-list.json', { cache: 'no-cache' })).json()
  CARDS = NEXT ? CARDS.filter(c => c.next) : CARDS.filter(c => !c.next)
  if (!NEXT && ROSTER_CUT) cutAnime()
  for (const card of CARDS) {
    const unlock = campaignRewardUnlocks.get(card.id)
    if (unlock) card.campaignUnlock = unlock
  }
  if (NEXT) useSevenStars()
  const who = await initAccount(CFG); LS_SAVE = NEXT ? 'aut-s7-save-' + who.uid : 'aut-save-v3-' + who.uid
  const TESTER = NEXT && who.profile.nameLower === 'aspext'
  let local = null; try { local = JSON.parse(localStorage.getItem(LS_SAVE)) } catch { }
  // Aspext keeps the old local test save the first time
  if (TESTER && !local) try { local = JSON.parse(localStorage.getItem('aut-next-save-v1')) } catch { }
  let cloud = null
  try { const row = await cloudLoad(); cloud = row && row.data; setSync('ok') } catch { setSync('err') }
  // first login: bring over the old save from before accounts existed (only if this account has nothing yet)
  if (!NEXT && !cloud && !local) { const old = await legacySave(); if (old) { cloud = old; try { localStorage.removeItem('aut-key') } catch { } } }
  // newest save wins (cloud vs this device)
  const cloudGrantRevision = cloud?.playerGrantRevision || 0
  const localGrantRevision = local?.playerGrantRevision || 0
  S = cloud && (!local || cloudGrantRevision > localGrantRevision ||
    (cloudGrantRevision === localGrantRevision && (cloud.savedAt || 0) >= (local.savedAt || 0))) ? cloud : (local || fresh())
  // Seven Stars first login: a brand-new save, with the old game's coins carried over (capped at 500k)
  let s7new = false
  if (NEXT && !cloud && !local) { s7new = true; local = fresh(); const old = await loadOldSave(); const carry = Math.min(500000, Math.max(0, Math.floor(old?.profile?.coins || 0))); local.profile.coins = Math.max(25000, carry); local.profile.carried = carry; local.notices.push({ text: carry ? 'Welcome to Seven Stars! ' + carry.toLocaleString() + ' coins came over from your old club.' : 'Welcome to Seven Stars! Here are 25,000 coins to start.', kind: 'ok', t: Date.now() }); S = local }
  if (!NEXT && ['soapy', 'antiminx'].includes(who.profile.nameLower)) {
    try {
      const granted = await claimCoinGrant(S)
      if (granted) {
        S = granted
        try { localStorage.setItem(LS_SAVE, JSON.stringify(S)) } catch { }
      }
    } catch (error) { console.warn('Coin grant will retry on reload', error) }
  }
  if (CFG.playerGrantsEnabled) {
    try {
      S = await claimPlayerGrants(S, applyPlayerGrant)
      try { localStorage.setItem(LS_SAVE, JSON.stringify(S)) } catch { }
    } catch (error) { console.warn('Player grants will retry on reload', error) }
  }
  const f = fresh(); S.profile = { ...f.profile, ...S.profile };
  // LEGACY REWARD (2026-12-11): one-time thank-you for players who built up the original multi-anime game.
  // Scaled by how many cards they collected there. The old save is untouched and still playable via CLASSIC.
  if (NEXT && !S.profile.legacyRw) { try { const old = await Promise.race([loadOldSave(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 5000))]), n = Object.keys(old?.profile?.club?.cards || {}).length
    if (n >= 5) { const T = n >= 150 ? { tier: 3, name: 'LEGEND', coins: 300000, prem: 10 } : n >= 50 ? { tier: 2, name: 'VETERAN', coins: 150000, prem: 6 } : { tier: 1, name: 'OG', coins: 50000, prem: 3 }, P = S.profile
      P.coins += T.coins; P.pending = P.pending || {}; P.pending.premium = (P.pending.premium || 0) + T.prem; P.legacy = T.tier
      S.notices = S.notices || []; S.notices.push({ text: `LEGACY REWARD · ${T.name}: thanks for playing the original game (${n} cards collected). +${T.coins.toLocaleString()} coins and ${T.prem} Premium Drops. Your old club is safe: tap CLASSIC on the home screen to play it any time.`, kind: 'ok', t: Date.now() }) }
    if (old) { S.profile.legacyRw = 1; S.savedAt = Date.now(); setTimeout(() => save(true), 1500) } } catch (x) { console.warn('legacy reward will retry', x) } }
  // 2026-12-21: Aspext asked for a full fresh start. Backs the old save up first (cloud backup 'prereset-20261221'
  // + this device), then starts a brand-new save. Kept: player grant revision + claimed gift/grant markers, so grants keep working.
  if (TESTER && !S.profile.s7Fresh) { const old = S
    try { localStorage.setItem('aut-s7-prereset-20261221', JSON.stringify(old)) } catch { }
    try { backupSave(old, 'prereset-20261221') } catch { }
    const f = fresh(); f.playerGrantRevision = old.playerGrantRevision || 0
    f.profile.gifts = { ...(old.profile.gifts || {}) }; f.profile.s7Fresh = 1; f.profile.s7CardReset = 1; f.profile.legacyRw = 1; f.profile.coins = 25000
    for (const k of ['aut-next-story-v1', 'aut-next-arcs-v1', 'aut-next-save-v1']) try { localStorage.removeItem(k) } catch { }
    S = f; S.savedAt = Date.now(); setTimeout(() => save(true), 1500) }
  if (NEXT && S.profile.s7Fresh && !S.profile.econ1221) { S.profile.econ1221 = 1; S.profile.coins = (S.profile.coins || 0) + 50000 }
  // 2026-12-05: Aspext asked for a one-time card reset (back to the starter team; coins and progress kept). No more free cards.
  if (TESTER && !S.profile.s7CardReset) { const P = S.profile; P.club.cards = {}; delete P.allBak; P.team = [null, null, null, null, null, null]; P.s7CardReset = 1; S.savedAt = Date.now(); setTimeout(() => save(true), 1500) }
  if (NEXT && !Object.keys(S.profile.club.cards).length) { const P = S.profile, ids = ['nx_krillin', 'nx_gohan_wild', 'nx_goten_trunks', 'nx_yamcha', 'nx_cabba', 'nx_pan_gt'], keys = ids.map(id => CARDS.find(c => c.id === id)?.key).filter(Boolean); for (const k of keys) giveCard(k); P.team = [...keys, null, null, null, null, null, null].slice(0, 6) }
  { const P = S.profile, MV = { 'Mythic/6a3757dfa1ec3cc09a1a5a0285629427.jpg': 'Epic/ymir fritz.jpg', "Mythic/gon adult fomr.jpg": "Rainbow Secret/gon adult form.jpg", "Mythic/bakugo final fight.jpg": "Legendary/bakugo final war.jpg", "Mythic/877e64711800d36475ab18d47cb52ff0.jpg": "Legendary/mahito and nanami overtime.jpg", "Rainbow Secret/cd2b91a9d5b3c5eda9fc036f9b0a9f7e.jpg": "Mythic/kaneki centipede kakuja.jpg", "Rainbow Secret/ssj4 gogeta.jpg": "Mythic/ssj4 gogeta.jpg", "Rainbow Secret/a61ea8da5cd57be12cee748daf693e12.jpg": "Mythic/bakugo and deku shared ofa.jpg", "Mythic/9d78a90d873ce4e02dd42183df76693b.jpg": "Legendary/vegito super saiyan blue.jpg" }; for (const [o, n] of Object.entries(MV)) { const c = P.club.cards; if (c[o]) { if (c[n]) c[n].n = (c[n].n || 1) + (c[o].n || 1); else c[n] = c[o]; delete c[o] } for (const L of [P.team, ...((P.presets || []).map(p => p && p.team || p))]) if (Array.isArray(L)) L.forEach((k, i) => { if (k === o) L[i] = n }); if (P.avatar === o) P.avatar = n } }
  { const P = S.profile; if (P.allBak) { P.club.cards = P.allBak; delete P.allBak } }
  { const g = new URLSearchParams(location.search).get('gift'), P = S.profile; if (g === 'c7cf6964acf8' && Date.now() < 1795543065026 && !(P.gifts || {})[g]) { (P.gifts = P.gifts || {})[g] = 1; P.coins += 10000000; P.shards = (P.shards || 0) + 30000; S.savedAt = Date.now() } }
  { const g = new URLSearchParams(location.search).get('gift'), P = S.profile; if (g === 'e705e4bd7329' && Date.now() < 1795496511384 && !(P.gifts || {})[g]) { (P.gifts = P.gifts || {})[g] = 1; giveCard('Story/ab4c25df0a27d36e85485d0a795650ad.jpg'); P.last = ['Story/ab4c25df0a27d36e85485d0a795650ad.jpg']; S.savedAt = Date.now() } }
  { const g = new URLSearchParams(location.search).get('gift'), P = S.profile; if (g === '7325c9533d65' && Date.now() < 1795368062184 && !(P.gifts || {})[g]) { (P.gifts = P.gifts || {})[g] = 1; P.coins += 10000000; S.savedAt = Date.now(); setTimeout(save, 500) } if (g) history.replaceState(null, '', location.pathname) }
  try { const S2 = passP(), m = freeCardTiers(), reached = Math.floor(S2.xp / PASS_TIER); for (const [t, k] of Object.entries(m)) if ((S2.f.includes(+t) || reached >= +t && S2.f.length) && !S.profile.club.cards[k] && S2.f.includes(+t)) giveCard(k) } catch (x) { console.warn(x) }
  S.market = { ...f.market, ...S.market }; S.notices = S.notices || []; S.wonder = S.wonder || []
  if (!NEXT && ROSTER_CUT) refundCut()
  for (const [k, o] of Object.entries(S.profile.club.cards)) if (!o.ser && byKey(k)) o.ser = rollSerial(k)
  { const P = S.profile, o = P.club.cards['Mythic/imu.jpg']; if (o) { const n = (o.n || 1) + Math.max(0, (o.dia || 3) - 3), sh = 4000 * n; P.shards = (P.shards || 0) + sh; delete P.club.cards['Mythic/imu.jpg']; P.team = P.team.map(k => k === 'Mythic/imu.jpg' ? null : k); notice('Mythic Imu was retired. You got ◆' + sh.toLocaleString() + ' shards.', 'ok') } }
  if (!S.profile.prog2) { const P = S.profile; let refund = 0
    for (const [k, o] of Object.entries(P.club.cards)) { const c = byKey(k), awk = o.awk || []
      if (c) for (const id of awk) { const N = AWK.find(x => x.id === id); if (N) refund += N.sh * (AWK_SH[c.r] || 0) }
      const total = 3 + Math.max(0, (o.n || 1) - 1) + (o.lvl || 0) + awk.length
      o.dia = Math.min(7, total); o.n = 1 + Math.max(0, total - 7); o.lvl = 0; delete o.awk; o.asc = 0
      o.lv = 1; o.xp = 0; addCardXP(o, Math.round(((P.mast || {})[k] || 0) * 2.4)) }
    P.shards = (P.shards || 0) + refund; P.tickets = (P.tickets || 0) + 5; P.prog2 = 1; S.savedAt = Date.now()
    notice('Cards upgraded to the new Diamond system!' + (refund ? ' Refunded ◆' + refund.toLocaleString() + ' shards from Awakening.' : '') + ' +5 Training Tickets.', 'ok') }
  // cards moved between rarity folders get a new key (folder/file); re-link everything by file name
  { const byFile = {}, dup = new Set(); for (const c of CARDS) { const f = c.key.split('/').pop(); if (byFile[f]) dup.add(f); byFile[f] = c.key } for (const f of dup) delete byFile[f]
    const ALIAS = { 'Common/jolyne.jpg': 'Epic/jolyne 5.jpg', 'Epic/jolyne.jpg': 'Uncommon/jolyne.jpg', 'Legendary/dabi.jpg': 'Legendary/dabi 5.jpg', 'Uncommon/dabi.jpg': 'Rare/dabi.jpg' }
    const fix = k => (k && !byKey(k) && (ALIAS[k] || byFile[k.split('/').pop()])) || k, P = S.profile, cc = {}
    for (const [k, e] of Object.entries(P.club.cards)) { const nk = fix(k); if (cc[nk]) { cc[nk].n += e.n; cc[nk].lvl = Math.max(cc[nk].lvl || 0, e.lvl || 0) } else cc[nk] = e }
    P.club.cards = cc; P.team = P.team.map(fix); P.showcase = (P.showcase || []).map(fix); P.last = (P.last || []).map(fix)
    for (const l of S.market.listings) l.key = fix(l.key)
    for (const w of S.wonder) w.keys = w.keys.map(fix)
    S.market.won = (S.market.won || []).map(w => ({ ...w, key: fix(w.key) })) }
  const retiredShards = retireKuramaLink(S)
  retireMarket()
  if (retiredShards) notice('Kurama Link Mode Naruto was retired. You received ◆' + retiredShards.toLocaleString() + ' shards.', 'ok')
  for (const arc of ARCS) {
    if (!arcCleared(S.profile, arc)) continue
    const reward = grantArcCard(arc)
    if (reward) notice(arc.name + ' clear reward: ' + reward.name + ' · ' + reward.ver, 'ok')
  }
  for (const zone of DEADZONES) {
    const reward = grantDeadZoneCard(zone)
    if (reward) notice(zone.name + ' clear reward: ' + reward.name + ' · ' + reward.ver, 'ok')
  }
  const campaignCards = unlockRetiredCampaign()
  if (campaignCards.length) notice('Former Campaign rewards added to your club: ' + campaignCards.join(', ') + '.', 'ok')
  refreshWonder(true)
  const seenPatchVersion = Math.max(S.profile.seenPatchVersion || 0, local?.profile?.seenPatchVersion || 0, cloud?.profile?.seenPatchVersion || 0)
  if (seenPatchVersion) S.profile.seenPatchVersion = seenPatchVersion
  save(); if (!NEXT) publish(summary(), true)
  setInterval(() => refreshWonder(), 10000)
  // closing / backgrounding the app (phones kill hidden tabs): flush any debounced save right now
  const flush = () => { if (savePending) save(true) }
  addEventListener('pagehide', flush)
  // pull fresh cloud data when coming back to the tab (e.g. played on the other device)
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'hidden') return flush()
    if (document.visibilityState !== 'visible' || !SB) return
    try { const row = await cloudLoad(); if (row && row.data && (row.data.savedAt || 0) > (S.savedAt || 0) + 5000 && !document.body.classList.contains('in-battle')) { S = row.data; location.reload() } } catch { }
  })
}

// ---------------- answer the app's /api calls ----------------
const realFetch = window.fetch.bind(window)
const reply = o => new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json' } })
window.fetch = async (input, init = {}) => {
  const u = typeof input === 'string' ? input : input.url
  const p = new URL(u, location.href).pathname
  const m = p.match(/\/api\/(cards|state|act)$/)
  if (!m) return realFetch(input, init)
  await ready
  if (m[1] === 'cards') return reply(CARDS)
  if (m[1] === 'state') { const s = state(); S.notices = []; save(); return reply(s) }
  let a = {}; try { a = JSON.parse(init.body || '{}') } catch { }
  const r = act(a); save(a.type === 'ackPatchNotes' && !r.error); return reply({ ...r, state: state() })
}
window.AUT_ENGINE = { ready, get save() { return S }, cloud: !!SB, persist: i => save(i) }
