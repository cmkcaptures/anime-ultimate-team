// Gear: what every piece is, what it does, and who wears it. Pictures are cards/gear/<id>.webp?v=6b247ac5, the Armoury page is armoury.js.
// Up to three pieces a card, any piece in any slot. Saved as id_armoury { items: { id: { b, l, s } }, eq: { card: [id, id, id] }, scrap, n }
import { card, people, person } from './roster.js?v=6b247ac5'
import { KITS } from './kits.js?v=6b247ac5'
import { has } from './owned.js?v=6b247ac5'
const read = (k, d) => { try { return JSON.parse(localStorage.getItem('id_' + k)) ?? d } catch { return d } }
export const STATS = { pow: 'Power', hp: 'Health', def: 'Defence', spd: 'Speed', tec: 'Technique' }
// t: how many extra lines, the main stat, the price of one level, rerolling, and the Scrap you get back
export const TIER = { B: { n: 'Bronze', lines: 1, main: .025, up: 900, roll: 10, back: 5, c: '#d08a4e', roll0: .7 }, S: { n: 'Silver', lines: 2, main: .04, up: 1800, roll: 25, back: 15, c: '#c3d3e6', roll0: .85, need: 'Epic' }, G: { n: 'Gold', lines: 3, main: .055, up: 3200, roll: 50, back: 45, c: '#ffc93c', roll0: 1, need: 'Legendary' } }
const FX = { dmg: 'more damage', cut: 'less damage taken', crit: 'critical chance', strike: 'more Strike damage', special: 'more Special damage', ult: 'more Ultimate damage', first: 'more damage to healthy enemies', low: 'more damage below half health', vsM: 'more damage to Marines', vsP: 'more damage to Pirates', regen: 'health back every turn', drain: 'of damage dealt comes back as health', shield: 'shield at the start', gauge: 'Ultimate bar at the start', st: 'Stamina at the start' }
export const fxText = (k, v) => STATS[k] ? `${v < 0 ? '' : '+'}${pc(v)} ${STATS[k]}` : k === 'st' ? `+${v} ${FX.st}` : k === 'cut' && v < 0 ? `Takes ${pc(-v)} more damage` : k === 'dmg' && v < 0 ? `Deals ${pc(-v)} less damage` : k === 'drain' ? `${pc(v)} ${FX.drain}` : `+${pc(v)} ${FX[k]}`
const pc = v => Math.round(v * 1000) / 10 + '%'
const HATS = { tag: 'Straw Hats', n: 'Straw Hats' }, MAR = { side: 'Marines', n: 'Marines' }, PIR = { side: 'Pirates', n: 'Pirates' }, CP = { tag: 'CP9', n: 'CP9' }, LORD = { who: ['moria1', 'hancock1', 'kuma1', 'mihawk1', 'crocodile1', 'blackbeard1'], n: 'Warlords' }, WORST = { who: ['law1', 'hawkins1', 'killer1', 'luffy1', 'zoro1'], n: 'the Worst Generation' }, BLADE = { who: ['zoro1', 'mihawk1', 'law1', 'shiryu1', 'brook1', 'killer1', 'hawkins1', 'kaku1', 'ace1'], n: 'sword users' }, EAST = { who: ['buggy1', 'kuro1', 'krieg1', 'arlong1'], n: 'the villains of East Blue' }, FRUIT = { fruit: 1, n: 'Devil Fruit users' }, only = (k, n) => ({ who: [k], n, sig: 1 })
// [name, tier, main stat, effects, who can wear it, a line about it]
const D = {
  // ---- Bronze
  cutlass: ['Cutlass', 'B', 'pow', {}, 0, 'Every pirate starts with one. Most stop there.'],
  coat: ["Captain's coat", 'B', 'def', {}, 0, 'It looks better on whoever is holding the rum.'],
  boots: ['Sea boots', 'B', 'spd', {}, 0, 'They squeak on a wet deck.'],
  bandit: ["Bandit's katana", 'B', 'pow', { strike: .02 }, 0, 'Found on a bandit. He was not using it well.'],
  flintlock: ['Rusty flintlock', 'B', 'pow', { crit: .02, spd: -.01 }, 0, 'Works two times out of three.'],
  trident: ['Fish-Man trident', 'B', 'tec', { strike: .02 }, 0, 'From the arms room at Arlong Park.'],
  barrelgun: ['Barrel gun', 'B', 'pow', { ult: .04, spd: -.02 }, 0, 'Someone looked at a barrel and had an idea.'],
  cannon: ['Old ship cannon', 'B', 'pow', { ult: .05, spd: -.04 }, 0, 'Not meant to be carried. Try telling them that.'],
  cannonball: ['Cannonball', 'B', 'pow', { spd: -.03, special: .03 }, MAR, 'Garp throws them by hand. You may use the cannon.'],
  bucket: ["Chore boy's bucket", 'B', 'def', { cut: .02 }, MAR, 'Every great Marine has scrubbed a deck.'],
  cap: ['Marine cap', 'B', 'def', { vsP: .03 }, MAR, 'One size. It fits nobody.'],
  pan: ['Frying pan', 'B', 'def', { cut: .01 }, 0, 'The Usopp Pirates went to war with this.'],
  hammer: ['Five-ton hammer', 'B', 'pow', { dmg: -.02, first: .06 }, HATS, 'It is two frying pans and a lot of confidence.'],
  meat: ['Plate of meat', 'B', 'hp', { regen: .005 }, 0, 'Do not put it down near Luffy. Or Ace.'],
  pie: ['Cherry pie', 'B', 'hp', { cut: .01 }, 0, 'The best pie in Mock Town. Or the worst. Opinions differ.'],
  rum: ['Mug of beer', 'B', 'pow', { def: -.03, dmg: .03 }, 0, 'Braver. Not better.'],
  gourd: ['Sake gourd', 'B', 'hp', {}, 0, 'Empty by noon.'],
  umbrella: ['Paper umbrella', 'B', 'def', {}, 0, 'Stops rain. Does not stop swords.'],
  leaf: ['Giant leaf', 'B', 'def', { regen: .003 }, 0, 'The second best umbrella there is.'],
  textbook: ['Katana textbook', 'B', 'tec', { crit: .01 }, 0, 'Tashigi has read it eleven times.'],
  globe: ['Painted globe', 'B', 'spd', {}, 0, 'Most of it is sea. Zoro still got lost on it.'],
  flag: ["Quack doctor's flag", 'B', 'pow', { vsM: .03 }, PIR, 'A skull with cherry blossoms. It cannot be broken.'],
  // ---- Silver
  navybaz: ['Marine bazooka', 'S', 'pow', { ult: .08, spd: -.02 }, MAR, 'For when the cannon is too far away.'],
  jitte: ["Smoker's jitte", 'S', 'pow', { vsP: .08 }, MAR, 'The tip is Sea Stone. He makes sure you find out.'],
  justice: ['Coat of Justice', 'S', 'def', { cut: .04 }, MAR, 'Never put your arms in the sleeves.'],
  claws: ['Cat Claws', 'S', 'spd', { crit: .05 }, PIR, 'He pushes his glasses up with his palm for a reason.'],
  saw: ['Kiribachi', 'S', 'pow', { strike: .07, spd: -.02 }, PIR, "Arlong's saw sword. It does not leave clean cuts."],
  armour: ["Krieg's golden armour", 'S', 'def', { cut: .06, spd: -.05 }, EAST, 'Steel on the outside, spite on the inside.'],
  muggy: ['Muggy Ball', 'S', 'pow', { ult: .07, crit: .02 }, EAST, 'One of these flattened half a town.'],
  bigtop: ['The Big Top', 'S', 'hp', { gauge: .1 }, EAST, 'A ship, a circus, and no refunds.'],
  mace: ["Alvida's iron mace", 'S', 'pow', { first: .07 }, 0, 'Who is the most beautiful on all the seas? Think carefully.'],
  impact: ['Impact Dial', 'S', 'def', { shield: .07 }, 0, 'Takes a punch and keeps it for later.'],
  chain: ['Anchor chain', 'S', 'hp', { cut: .03 }, 0, 'The other end is still attached to something big.'],
  chest: ['Treasure chest', 'S', 'hp', { shield: .05 }, 0, 'Everyone asks what is inside. Nobody asks how heavy it is.'],
  crown: ['Jewelled crown', 'S', 'tec', { gauge: .12 }, 0, 'Being king is easier if you already have the hat.'],
  ohara: ['Book from Ohara', 'S', 'tec', { special: .06 }, 0, 'They threw the books in the lake so somebody could read them.'],
  doll: ['Straw doll', 'S', 'def', { cut: .05, pow: -.02 }, WORST, 'Whatever happens to you happens to him instead.'],
  tophat: ["Lucci's top hat", 'S', 'spd', { strike: .07, cut: .02 }, CP, 'The pigeon comes with it. The pigeon does the talking.'],
  jailtrident: ["Jailer's trident", 'S', 'hp', { strike: .06 }, { who: ['magellan1', 'shiryu1', 'buggy1', 'bonclay1', 'crocodile1'], n: 'Impel Down' }, 'Hannyabal wants it back. He also wants the top job.'],
  climatact: ['Clima-Tact', 'S', 'tec', { special: .08 }, HATS, 'Cool ball, heat ball, thunder ball. Stand back.'],
  kabuto: ['Kabuto', 'S', 'tec', { first: .08 }, HATS, 'It hits things you cannot even see.'],
  dochat: ["The doctor's hat", 'S', 'hp', { regen: .01 }, HATS, 'A gift from the worst doctor and best father on Drum.'],
  violin: ["Brook's violin", 'S', 'tec', { gauge: .08, regen: .005 }, HATS, 'He knows one song that makes everybody cry.'],
  bike: ["Aokiji's bicycle", 'S', 'spd', { special: .05 }, 0, 'He freezes the sea and rides across it. It squeaks.'],
  striker: ['Striker', 'S', 'spd', { first: .07 }, FRUIT, 'It only moves if you are on fire.'],
  seatrain: ['Rocketman', 'S', 'spd', { dmg: .05, cut: -.03 }, 0, 'A sea train with no brakes. That was a design choice.'],
  // ---- Gold
  merry: ['Going Merry', 'G', 'hp', { regen: .015, cut: .05 }, HATS, 'She wanted to carry you all a little further.'],
  sunny: ['Thousand Sunny', 'G', 'spd', { dmg: .08, st: 1 }, HATS, 'Three barrels of cola for one kilometre of sky.'],
  holysword: ['Cursed holy sword', 'G', 'pow', { dmg: .14, cut: -.05 }, BLADE, 'It likes you. That is not good news.'],
  shusui: ['Shusui', 'G', 'pow', { strike: .12, crit: .04 }, BLADE, 'The black blade of the samurai who cut down a dragon.'],
  maxim: ['Ark Maxim', 'G', 'tec', { special: .12, ult: .08 }, FRUIT, 'A golden ship that runs on thunder.'],
  drums: ['Thunder drums', 'G', 'tec', { special: .1, crit: .05 }, FRUIT, 'One tap, one lightning bolt. Please do not practise indoors.'],
  goldstaff: ['Golden staff', 'G', 'pow', { dmg: .08, drain: .04 }, 0, 'Solid gold, until it is hot enough to be something else.'],
  dogship: ["Garp's warship", 'G', 'hp', { cut: .08, vsP: .06 }, MAR, 'Yes, that is a dog. Yes, he is very proud of it.'],
  ursus: ['Ursus Shock', 'G', 'pow', { ult: .16, shield: .05 }, LORD, 'All the air in the room, squeezed into one paw.'],
  scissors: ['Shadow scissors', 'G', 'tec', { drain: .05, dmg: .06 }, LORD, 'One snip and your shadow works for somebody else.'],
  punishers: ['The Punishers', 'G', 'spd', { strike: .1, crit: .06 }, WORST, 'Two spinning blades and a very quiet man behind them.'],
  raft: ["Blackbeard's raft", 'G', 'hp', { dmg: .07, low: .08 }, PIR, 'Five logs, one flag and no plan to turn back.'],
  moby: ['Moby Dick', 'G', 'hp', { cut: .09, regen: .01 }, PIR, 'Sixteen divisions call it home.'],
  redforce: ['Red Force', 'G', 'spd', { dmg: .09, crit: .04 }, PIR, 'When this ship shows up, everybody stops fighting.'],
  // ---- Elite Gold
  gryphon: ['Gryphon', 'G', 'pow', { dmg: .14, crit: .07 }, 0, 'It belongs to the man who bet an arm on the new era.', 1],
  bisento: ['Murakumogiri', 'G', 'pow', { ult: .22, dmg: .08 }, PIR, "Whitebeard's blade. The sea tilts when he swings it.", 1],
  royalcoat: ['Coat of the Pirate King', 'G', 'hp', { cut: .12, regen: .015 }, 0, 'He laughed on the last island. Nobody knows why.', 1],
  sakecup: ["Father's sake cup", 'G', 'hp', { dmg: .1, low: .1 }, PIR, 'Drink from it and you are family.', 1],
  buddha: ["Buddha's palm", 'G', 'def', { dmg: .12, cut: .1 }, MAR, 'A shockwave in the shape of a very large hand.', 1],
  // ---- made for one person
  strawhat: ['The Straw Hat', 'G', 'pow', { dmg: .14, low: .14, cut: .05 }, only('luffy1', 'Luffy'), 'Give it back when you are a great pirate.'],
  wado: ['Wado Ichimonji', 'G', 'pow', { strike: .18, crit: .08, cut: .04 }, only('zoro1', 'Zoro'), 'A promise to somebody who cannot hear it any more.'],
  acehat: ["Ace's hat", 'G', 'pow', { dmg: .12, special: .12, regen: .015 }, only('ace1', 'Ace'), 'One face is smiling and one is sad.'],
  yoru: ['Yoru', 'G', 'pow', { first: .2, strike: .12 }, only('mihawk1', 'Mihawk'), 'The strongest black blade in the world.'],
  kikoku: ['Kikoku', 'G', 'tec', { special: .2, crit: .06 }, only('law1', 'Law'), 'It wails when it is drawn. He does not.'],
  darkness: ['The Darkness', 'G', 'hp', { dmg: .12, cut: .1, spd: -.04 }, only('blackbeard1', 'Blackbeard'), 'He waited twenty years for this, and it tasted awful.'],
  hook: ["Crocodile's hook", 'G', 'pow', { special: .14, drain: .06 }, only('crocodile1', 'Crocodile'), 'There is another hook under the hook.'],
  salome: ['Salome', 'G', 'tec', { dmg: .12, cut: .08 }, only('hancock1', 'Hancock'), 'A snake, a chair and a very loyal friend.'],
  raiu: ['Raiu', 'G', 'pow', { dmg: .12, drain: .06 }, only('shiryu1', 'Shiryu'), 'It has been locked up as often as he has.'] }
export const GEAR = Object.fromEntries(Object.entries(D).map(([b, [n, t, m, fx, on, tx, elite]]) => [b, { b, n, t, m, fx, on: on || null, tx, elite: !!elite, sig: !!on?.sig }]))
export const TOP = 10
const LINE = { pow: .02, hp: .022, def: .025, spd: .02, tec: .025, dmg: .02, cut: .015, crit: .015, strike: .03, special: .03, ult: .035 }
const roll = (t, rng) => { const ks = Object.keys(LINE), k = ks[rng() * ks.length | 0]; return [k, Math.round(LINE[k] * TIER[t].roll0 * (.6 + rng() * .8) * 1000) / 1000] }
const roll3 = (t, rng) => Array.from({ length: TIER[t].lines }, () => roll(t, rng))
export const mainOf = it => { const g = GEAR[it.b]; return TIER[g.t].main * (g.elite || g.sig ? 1.2 : 1) * (1 + .08 * it.l) }
export const lineOf = (it, [k, v]) => [k, v * (1 + .04 * it.l)]
// ---- the save
const OLD = ['cutlass', 'coat', 'boots'], KEY = ['pow', 'def', 'spd']
export function store() { const s = read('armoury', null), o = { items: {}, eq: {}, scrap: 0, n: 0 }
  if (s && typeof s === 'object') { for (const [u, it] of Object.entries(s.items || {})) if (GEAR[it?.b]) o.items[u] = { b: it.b, l: Math.min(TOP, Math.max(0, it.l | 0)), s: (it.s || []).filter(x => LINE[x?.[0]] && x[1] > 0 && x[1] < .1), ...(it.f ? { f: 1 } : {}) }; for (const k in s.eq || {}) o.eq[k] = [0, 1, 2].map(i => o.items[s.eq[k]?.[i]] ? s.eq[k][i] : null); o.scrap = Math.max(0, s.scrap | 0); o.n = s.n | 0; if (Array.isArray(s.all)) o.all = s.all; return o }
  // the first time: the old crew-wide cutlass, coat and boots turn into real pieces, three of each, already levelled
  const g = read('gear', {}); let any = 0; KEY.forEach((q, i) => { if (Number.isInteger(g[q]) && g[q] >= 0) for (let c = 0; c < 3; c++) { any = 1; o.items['g' + ++o.n] = { b: OLD[i], l: [1, 4, 7, 10][g[q]] ?? 1, s: roll3('B', Math.random) } } })
  if (!any) for (const b of OLD) o.items['g' + ++o.n] = { b, l: 0, s: roll3('B', Math.random) }
  write(o); return o }
const write = s => localStorage.setItem('id_armoury', JSON.stringify(s))
export const save = write
// the Aspext account owns one of every piece, and gets new pieces as they are added. all = pieces already handed out, so scrapping one is final
export function fullSet() { const s = store(), had = new Set([...(s.all || []), ...Object.values(s.items).map(i => i.b)]), n = Object.keys(GEAR).filter(b => !had.has(b)); if (!n.length) return 0; for (const b of n) s.items['g' + ++s.n] = { b, l: 0, s: roll3(GEAR[b].t, Math.random), new: 1 }; s.all = Object.keys(GEAR); write(s); return n.length }
const ORDER = ['Common', 'Rare', 'Epic', 'Legendary', 'Supreme']
// why this card cannot wear it, or ''
export function refuse(k, b) { const g = GEAR[b], c = card(k), o = g.on; if (o && !((o.side && c.side === o.side) || (o.tag && (KITS[k].tags || []).includes(o.tag)) || (o.who && o.who.some(q => people(k).includes(q))) || (o.fruit && KITS[k].fruit))) return `Only for ${o.n}`; const need = TIER[g.t].need; return need && !g.sig && ORDER.indexOf(c.rarity) < ORDER.indexOf(need) ? `${TIER[g.t].n} needs ${need === 'Epic' ? 'an Epic' : 'a Legendary'} card or better` : '' }
// everything one card gets from its pieces, added up: { pow, hp, dmg, cut ... }
export function worn(k, s = store()) { const o = {}; for (const u of s.eq[k] || []) { const it = s.items[u]; if (!it || refuse(k, it.b)) continue; const g = GEAR[it.b], put = (q, v) => { o[q] = (o[q] || 0) + v }; put(g.m, mainOf(it)); for (const q in g.fx) put(q, g.fx[q]); for (const x of it.s) put(...lineOf(it, x)) } return o }
export const wornBy = ks => { const s = store(); return Object.fromEntries(ks.filter(Boolean).map(k => [k, worn(k, s)]).filter(([, o]) => Object.keys(o).length)) }
export const holder = (s, u) => Object.keys(s.eq).find(k => s.eq[k].includes(u)) || null
export function equip(s, k, slot, u) { const was = u && holder(s, u); if (was) s.eq[was] = s.eq[was].map(x => x === u ? null : x); s.eq[k] = [0, 1, 2].map(i => i === slot ? u : s.eq[k]?.[i] || null); write(s) }
// roughly how much a piece is worth to a fighter, used by the Best gear button
const WORTH = { pow: 1, hp: .9, def: .45, spd: .35, tec: .4, dmg: 1, cut: 1.1, crit: .5, strike: .5, special: .4, ult: .3, first: .35, low: .4, vsM: .35, vsP: .4, regen: 4, drain: .9, shield: .45, gauge: .12, st: .04 }
export const worth = it => { const g = GEAR[it.b]; let n = mainOf(it) * WORTH[g.m]; for (const q in g.fx) n += g.fx[q] * WORTH[q]; for (const x of it.s) { const [q, v] = lineOf(it, x); n += v * WORTH[q] } return n }
// fills every slot of these cards with the best pieces nobody outside the crew is wearing. Front row first
export function best(s, ks) { const mine = ks.filter(Boolean), busy = new Set(Object.entries(s.eq).filter(([k]) => !mine.includes(k)).flatMap(([, e]) => e)), pool = Object.entries(s.items).filter(([u]) => !busy.has(u)).sort((a, b) => worth(b[1]) - worth(a[1])); for (const k of mine) s.eq[k] = [null, null, null]
  const give = (k, i, f) => { const j = pool.findIndex(([, it]) => !refuse(k, it.b) && f(GEAR[it.b]) && !s.eq[k].some(u => u && s.items[u].b === it.b)); if (j >= 0) s.eq[k][i] = pool.splice(j, 1)[0][0] }
  for (const k of mine) if (pool.some(([, it]) => GEAR[it.b].sig && !refuse(k, it.b))) give(k, 0, g => g.sig); for (const part of [mine.slice(0, 3), mine.slice(3)]) for (let i = 0; i < 3; i++) for (const k of part) if (!s.eq[k][i]) give(k, i, () => true); write(s) }
export const upCost = it => Math.round(TIER[GEAR[it.b].t].up * (1 + it.l * .6) / 100) * 100
export const scrapOf = it => TIER[GEAR[it.b].t].back * (GEAR[it.b].elite || GEAR[it.b].sig ? 3 : 1) + it.l * 3
export function scrap(s, us) { let n = 0; for (const u of us) { const it = s.items[u]; if (!it || it.f) continue; const h = holder(s, u); if (h) s.eq[h] = s.eq[h].map(x => x === u ? null : x); n += scrapOf(it); delete s.items[u] } s.scrap += n; write(s); return n }
export function reroll(s, u) { const it = s.items[u], c = TIER[GEAR[it.b].t].roll; if (s.scrap < c) return false; s.scrap -= c; it.s = roll3(GEAR[it.b].t, Math.random); write(s); return true }
// ---- finding it. want = { B, S, G, E (elite), U (made for one person) } chances out of 100; anything left over is nothing
const pool = w => Object.values(GEAR).filter(g => w === 'U' ? g.sig : w === 'E' ? g.elite : g.t === w && !g.sig && !g.elite)
export function find(want, rng = Math.random) { let r = rng() * 100; const w = Object.keys(want).find(q => (r -= want[q]) < 0); if (!w) return null; const s = store(), own = new Set(Object.values(s.items).map(i => i.b)); let p = pool(w); if (w === 'U') { const fit = p.filter(g => !own.has(g.b) && g.on.who.some(q => Object.keys(KITS).some(k => card(k) && person(k) === q && has(k)))), fresh = p.filter(g => !own.has(g.b)); p = fit.length ? fit : fresh.length ? fresh : pool('E') }
  // two looks, so a piece you do not have yet turns up more often
  let g = p[rng() * p.length | 0]; if (own.has(g.b)) g = p[rng() * p.length | 0]; const it = { b: g.b, l: 0, s: roll3(g.t, rng), new: 1 }, u = 'g' + ++s.n; s.items[u] = it; write(s); return { u, ...it, fresh: !own.has(g.b) } }
export const CRATE = { B: 60, S: 31, G: 7.5, E: 1, U: .5 }
export const crate = (rng = Math.random) => [0, 1, 2].map(() => find(CRATE, rng))
const kindOf = b => { const g = GEAR[b]; return g.sig ? `Made for ${g.on.n}` : g.elite ? 'Elite Gold' : TIER[g.t].n }
export const kind = kindOf
// a line for the result screen, or nothing
export const drop = want => { const g = find(want); return g ? [['Gear: ' + GEAR[g.b].n, 0, 0, kindOf(g.b)]] : [] }
export const gearPic = b => `<img class="gp" src="cards/gear/${b}.webp?v=6b247ac5" width="240" height="240" alt="" draggable="false" loading="lazy" decoding="async">`
