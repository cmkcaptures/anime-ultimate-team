// Dead Zone and Endless Grand Line. Both read your story: who you saved, who you met, what you did.
import { did } from './world.js?v=6b248126'
import { sideOpen } from './side.js?v=6b248126'
import { ISLANDS, won as wonAt } from './story.js?v=6b248126'
const read = (k, d) => { try { return JSON.parse(localStorage.getItem('id_' + k)) ?? d } catch { return d } }, write = (k, v) => { try { localStorage.setItem('id_' + k, JSON.stringify(v)) } catch { } }

// ---- Dead Zone: one boss at full strength. Every one has a rule that hurts and one thing that hurts them
// weak: c = a colour, h = a Haki. s = boss strength. story(): how your own story changes the fight
export const DZ = [
  { k: 'akainu1', n: 'Absolute Justice', bg: 'molten', r: 'akainu1', s: 1.39, open: () => sideOpen(), lock: 'Finish A Straw Hat Falls at Marineford',
    rule: 'Every four turns his magma eats into your fighter, and it never cools.', weak: { c: 'blue', v: .3, t: 'Blue fighters do 30% more. Water hardens magma.' },
    story: () => did('saved') ? { boost: 1.06, t: 'You took Ace off that scaffold. He has not forgotten, and he hits 6% harder.' } : { perk: { dmg: .1 }, t: 'He killed Ace in front of you. Your crew hits 10% harder.' },
    pre: [['akainu1', 'You again. Pirates never learn. They only burn.'], ['akainu1', 'There is one justice in this world, and it is standing in front of you.']], post: [['akainu1', '...Hmph. Next time I will not hold back.'], ['', 'The ground stays hot for three days.']] },
  { k: 'whitebeard1', n: "The world's strongest", bg: 'bay', r: 'whitebeard1', s: 1.17, open: () => sideOpen(), lock: 'Finish A Straw Hat Falls at Marineford',
    rule: 'Every four turns the air cracks and his blow lands 30% harder.', weak: { h: 'conq', v: .25, t: "Fighters with Conqueror's Haki do 25% more. Kings do not flinch." },
    story: () => did('oars') ? { gauge: 50, t: 'You stood in front of him once. He remembers: your captain starts with half an Ultimate.' } : { t: 'He has never seen you before. He will learn your name.' },
    pre: [['whitebeard1', 'Gurarara! In my prime, brat. No illness, no sake. Just this.'], ['whitebeard1', 'Show me the sea is in good hands.']], post: [['whitebeard1', 'Gurarara! The sea is in good hands after all.']] },
  { k: 'magellan1', n: 'The gates of hell', bg: 'jail', s: .92, open: () => sideOpen(), lock: 'Finish A Straw Hat Falls at Marineford',
    rule: 'His poison builds every hit and jumps to whoever you bring in.', weak: { c: 'red', v: .25, t: 'Red fighters do 25% more. Fire burns the poison off.' },
    story: () => did('clown') ? { hp: .85, t: 'You broke a clown out of his prison. He has not slept since, and starts at 85% health.' } : { t: 'Nobody has ever left his prison. He means to keep it that way.' },
    pre: [['magellan1', 'Impel Down has one rule. Nobody leaves.'], ['magellan1', '...Excuse me. My stomach. Then we begin.']], post: [['magellan1', 'Ugh. Go. Go before I change my mind.']] },
  { k: 'blackbeard2', n: 'Two powers', bg: 'ruin', r: 'blackbeard2', s: 1.15, open: () => did('survivor'), lock: 'Finish the Marineford story as the one who survived',
    rule: 'Every three turns he shuts off a Devil Fruit, and the darkness hurts your whole crew.', weak: { h: 'arm', v: .25, t: 'Fighters with Armament Haki do 25% more. Haki hits the man, not the dark.' },
    story: () => did('saved') ? { perk: { dmg: .1 }, t: 'He wanted Ace dead. You stopped it. Your crew hits 10% harder.' } : { boost: 1.05, t: 'He thinks the world is his now, and hits 5% harder.' },
    pre: [['blackbeard2', 'Zehahaha! Dark AND quakes! Bring your best, I have room for all of it!']], post: [['blackbeard2', 'Ow! OW! Fine! Dreams never end, but this one is on pause!']] },
  { k: 'doflamingo1', n: 'The Heavenly Demon', bg: 'high', r: 'doflamingo1', s: 1.2, open: () => sideOpen(), lock: 'Finish A Straw Hat Falls at Marineford',
    rule: 'Every three turns the Birdcage cuts your whole crew, and every four his strings take over your fighter for a turn.', weak: { c: 'red', v: .25, t: 'Red fighters do 25% more. Fire burns through string.' },
    story: () => did('kaido') ? { boost: 1.05, t: 'You sold Caesar to Kaido. Doflamingo got paid twice for that, and hits 5% harder.' } : did('mom') ? { perk: { dmg: .08 }, t: 'You gave his scientist to Big Mom. He lost his best customer. Your crew hits 8% harder.' } : { gauge: 30, t: 'You told two Emperors no. Saying no to a king is easy now: your captain starts with some of an Ultimate.' },
    pre: [['doflamingo1', 'Fufufu! Justice? Piracy? Whoever wins decides. So let us decide.']], post: [['doflamingo1', 'Fufu... fufufu. Enjoy it. The world is about to get much worse.']] }]
// Dead Zone roles: a boss hits 35% harder and takes 20% less for every role your six are missing
export const ROLES = { heal: { n: 'Healer', k: ['chopper2', 'chopper1', 'marco1', 'ivankov1', 'brook1', 'bonney1', 'jinbe1'] }, dis: { n: 'Disrupter', k: ['sugar1', 'trebol1', 'doflamingo1', 'monet1', 'robin3', 'usopp2', 'jinbe2', 'law2', 'smoker1', 'sengoku1', 'hawkins1', 'bonclay1', 'usopp1', 'sogeking1', 'apoo1', 'robin1', 'buggy1', 'garp2', 'kuma1'] }, sup: { n: 'Support', k: ['fujitora1', 'caesar1', 'shirahoshi1', 'law2', 'nami2', 'nami1', 'vivi1', 'law1', 'dragon1', 'rayleigh1', 'shanks1', 'buggy2', 'bege1', 'robin2'] } }
export const NEED = { doflamingo1: ['heal', 'sup'], hody1: ['heal', 'dis', 'sup'], caesar1: ['heal', 'dis', 'sup'], akainu1: ['heal', 'sup'], whitebeard1: ['dis', 'sup'], magellan1: ['heal', 'sup'], blackbeard2: ['heal', 'dis', 'sup'] }
export const missing = (k, crew) => (NEED[k] || []).filter(r => !crew.some(c => ROLES[r].k.includes(c)))
DZ.push(
  { k: 'hody1', n: 'Every pill in the bottle', bg: 'deep', r: 'hody1', s: 2.13, pen: .5, open: () => [0, 1, 2].some(l => wonAt(75, l)), lock: 'Finish The Ark Noah on Fish-Man Island',
    rule: 'Every 3 turns he swallows another steroid: 15% more damage each, up to 4.', weak: { c: 'yellow', v: .3, t: 'Yellow fighters do 30% more. Kill him before the pills do.' },
    story: () => did('mentor_r') ? { gauge: 50, t: 'Rayleigh taught you to see it coming. Your captain starts with half an Ultimate.' } : did('mentor_m') ? { perk: { dmg: .1 }, t: 'Two years with Mihawk. Your crew hits 10% harder.' } : { boost: 1.05, t: 'The Navy followed you down here because of Dragon. Hody heard. He hits 5% harder.' },
    pre: [['hody1', 'Every pill. EVERY pill. I do not care what is left of me after.']], post: [['', 'He goes down for the last time, and the sea goes quiet.']] },
  { k: 'caesar1', n: 'The air itself', bg: 'dark', r: 'caesar1', s: 2.68, pen: .5, open: () => [0, 1, 2].some(l => wonAt(79, l)), lock: 'Finish Shinokuni on Punk Hazard',
    rule: 'Every 3 turns his gas hits your whole crew for 7%.', weak: { h: 'arm', v: .3, t: 'Fighters with Armament Haki do 30% more. You cannot punch gas without it.' },
    story: () => did('defy') ? { boost: 1.08, t: 'You kept him in a sack. He has not forgiven you. He hits 8% harder.' } : did('mom') || did('kaido') ? { perk: { dmg: .1 }, t: 'You sold him once already. Your crew knows how this ends: 10% more damage.' } : { t: 'He has never been beaten in his own lab. Yet.' },
    pre: [['caesar1', 'Shurororo! You came back! Into MY gas! Again!']], post: [['caesar1', 'Shuro... ro... not... again...']] })
export const DZPAY = { coins: 100000, gems: 1500, clean: 300, again: 15000 }
export const dz = () => read('dz', {}) // { akainu1: 1 beaten, akainu1c: 1 beaten with nobody down }
export const dzMark = (k, clean) => { const s = dz(), first = !s[k], tidy = clean && !s[k + 'c']; s[k] = 1; if (clean) s[k + 'c'] = 1; write('dz', s); return { first, tidy } }

// ---- Endless Grand Line: a new run every time. Pick a route, win, pick a power, go further. Lose and the run is over
const POOL = ISLANDS.flatMap((I, i) => I.fights.filter(x => !x.r && x.f.length).map(x => ({ i, x })))
export const POWERS = [
  { id: 'fists', n: 'Hardened fists', d: 'Your crew does 12% more damage.', p: { dmg: .12 } },
  { id: 'iron', n: 'Iron body', d: 'Your crew takes 12% less damage.', p: { def: .12 } },
  { id: 'meat', n: 'A proper meal', d: 'Start every fight with 2 more Stamina.', p: { st: 2 } },
  { id: 'doc', n: 'Doctor on board', d: 'After every win, your crew heals 25%.', p: { mend: .25 } },
  { id: 'tough', n: 'Tough as nails', d: 'Your crew has 15% more health.', p: { hp: .15 } },
  { id: 'fire', n: 'Fired up', d: 'Your fighters start with a third of their Ultimate.', p: { gauge: 33 } },
  { id: 'brook', n: "Brook's song", d: 'Your fighters heal a little every turn.', p: { pal: "Brook's song" }, need: 'brook', why: 'You went back for his shadow' },
  { id: 'ace', n: 'Fire Fist', d: 'Your crew does 18% more damage.', p: { dmg: .18 }, need: 'saved', why: 'Ace is alive because of you' },
  { id: 'clown', n: "Buggy's spare crew", d: 'Start every fight with 3 more Stamina.', p: { st: 3 }, need: 'clown', why: 'You broke a clown out of prison' },
  { id: 'oars', n: "Whitebeard's word", d: 'Your crew takes 18% less damage.', p: { def: .18 }, need: 'oars', why: 'You stood in front of Whitebeard' },
  { id: 'punch', n: 'Wanted by the Dragons', d: 'Your crew does 10% more and takes 8% less.', p: { dmg: .1, def: .08 }, need: 'punch', why: 'You hit a Celestial Dragon' }]
const roll = n => Math.random() * n | 0
export const run = () => read('run', null), saveRun = r => write('run', r), endRun = () => { localStorage.removeItem('id_run') }
export const best = () => read('runbest', 0)
export const newRun = () => { const r = { f: 1, hp: {}, p: [], routes: null, wait: 'route' }; r.routes = routes(r); saveRun(r); return r }
const reach = () => Math.max(6, ...ISLANDS.map((_, i) => [0, 1, 2].some(l => wonAt(i, l)) ? i + 1 : 0)) // only islands you have reached
export function routes(r) { const pool = POOL.filter(p => p.i < reach()), pickF = () => pool[roll(pool.length)], out = [], f = r.f
  out.push({ t: 'fight', ...pickF() }); out.push(f % 3 === 0 ? { t: 'elite', ...pickF() } : { t: 'fight', ...pickF() }); out.push(f % 4 === 0 ? { t: 'treasure' } : f % 5 === 2 ? { t: 'rest' } : { t: 'elite', ...pickF() })
  return out.map(o => o.x ? { t: o.t, i: o.i, k: ISLANDS[o.i].fights.indexOf(o.x) } : o) }
export const fightOf = o => ISLANDS[o.i].fights[o.k]
export const strength = (f, elite) => (.62 + .055 * Math.min(f, 30) + .02 * Math.max(0, f - 30)) * (elite ? 1.18 : 1)
export const offer = r => { const have = new Set(r.p), ok = POWERS.filter(p => (!p.need || did(p.need)) && (p.id !== 'brook' || !have.has('brook'))), story = ok.filter(p => p.need && !have.has(p.id)), rest = ok.filter(p => !p.need); const out = []; if (story.length && Math.random() < .5) out.push(story[roll(story.length)]); while (out.length < 3) { const p = rest[roll(rest.length)]; if (!out.includes(p)) out.push(p) } return out.map(p => p.id) }
export const perks = r => r.p.map(id => POWERS.find(p => p.id === id).p).reduce((a, p) => { for (const k in p) a[k] = typeof p[k] === 'number' ? (a[k] || 0) + p[k] : p[k]; return a }, {})
export const RUNPAY = f => ({ coins: 2500 * f, gems: 12 * f }), MILES = { 5: 150, 10: 400, 15: 700, 20: 1200 }
export const finish = f => { const b = best(), out = { coins: RUNPAY(f - 1).coins, gems: RUNPAY(f - 1).gems, miles: 0 }; for (const m in MILES) if (f - 1 >= +m && b < +m) out.miles += MILES[m]; if (f - 1 > b) write('runbest', f - 1); endRun(); return out }
