// What Nami's shelf sells: meat, Rumble Balls, the Log Pose and gear crates, plus the hidden islands the Log Pose leads to.
import { today } from './boss.js?v=6b1c9d12'
const read = (k, d) => { try { return JSON.parse(localStorage.getItem('id_' + k)) ?? d } catch { return d } }, write = (k, v) => localStorage.setItem('id_' + k, JSON.stringify(v))
export const count = k => Math.max(0, read('bag', {})[k] | 0)
export const add = (k, n) => { const b = read('bag', {}); b[k] = Math.max(0, (b[k] | 0) + n); write('bag', b) }
export const MAX = 9 // most of one item you can carry
// ---- gear: the best piece of each kind is worn by the whole crew
export const GEAR = { pow: ['Cutlass', 'Power'], def: ["Captain's coat", 'Defence'], spd: ['Sea boots', 'Speed'] }
export const GRADE = [['Common', .01, 60, 300], ['Rare', .02, 28, 700], ['Epic', .04, 10, 2000], ['Legendary', .06, 2, 6000]] // name, bonus, chance, coins for a spare
export const gear = () => { const g = read('gear', {}); return Object.fromEntries(Object.keys(GEAR).map(s => [s, Number.isInteger(g[s]) && GRADE[g[s]] ? g[s] : -1])) }
export const gearM = () => Object.fromEntries(Object.entries(gear()).filter(([, i]) => i >= 0).map(([s, i]) => [s, GRADE[i][1]]))
export function crate(rng = Math.random) { const g = gear(), out = [0, 1, 2].map(() => { const s = Object.keys(GEAR)[rng() * 3 | 0]; let r = rng() * 100, i = GRADE.findIndex(x => (r -= x[2]) < 0); if (i < 0) i = 0; const fresh = i > g[s]; let coins = GRADE[i][3]; if (fresh) { coins = g[s] >= 0 ? GRADE[g[s]][3] : 0; g[s] = i } return { s, i, fresh, coins } }); write('gear', g); return out }
export const GICON = { pow: '<path d="M44 8L52 12L26 44L19 38Z" fill="#dfe9f2" stroke="#120c1c" stroke-width="3" stroke-linejoin="round"/><path d="M12 35Q24 36 30 50" fill="none" stroke="#120c1c" stroke-width="9" stroke-linecap="round"/><path d="M12 35Q24 36 30 50" fill="none" stroke="#ffc21c" stroke-width="4" stroke-linecap="round"/><path d="M19 43L10 53" stroke="#120c1c" stroke-width="10" stroke-linecap="round"/><path d="M19 43L10 53" stroke="#a65324" stroke-width="5" stroke-linecap="round"/>',
  def: '<path d="M20 8L30 14L40 8L54 18L50 34L45 32L47 54H13L15 32L10 34L6 18Z" fill="#c9182c" stroke="#120c1c" stroke-width="3" stroke-linejoin="round"/><path d="M30 14V54M20 8L30 30L40 8" fill="none" stroke="#ffc21c" stroke-width="3.500"/><path d="M23 38h.1M23 46h.1M37 38h.1M37 46h.1" stroke="#ffe9a8" stroke-width="5" stroke-linecap="round"/>',
  spd: '<path d="M20 8H38V32L52 40Q56 44 54 51H14V38Q21 30 20 8Z" fill="#8a4a20" stroke="#120c1c" stroke-width="3" stroke-linejoin="round"/><path d="M18 8H40V18H19Z" fill="#c98244" stroke="#120c1c" stroke-width="3"/><path d="M12 48H55V55H12Z" fill="#3b1d0a" stroke="#120c1c" stroke-width="3"/><path d="M27 34L38 30" stroke="#ffc21c" stroke-width="4"/>' }
// ---- hidden islands. s = strength, set by old/sim/boss.mjs. One Log Pose a day; an island stays open until you win there.
export const HIDDEN = [
  { n: 'Island of Rare Animals', isle: 'Island of Rare Animals', f: ['luffy1', 'usopp1'], s: 1.3, pre: [['', 'The needle pulls you to an island that is on no chart. Something in the trees has the body of a pig and the mane of a lion.'], ['usopp1', 'Luffy, the treasure is on top of that cliff! I will guard the bottom. From inside this bush.'], ['luffy1', 'Hey, it\'s you! We were here first!'], ['you', 'The Log Pose says it is mine.'], ['luffy1', 'Shishishi! Then whoever wins carries it down!']], post: [['luffy1', 'Aah, I lost! What\'s in it? Is it meat?'], ['you', 'It\'s coins.'], ['luffy1', 'Boring! You can have it!']] },
  { n: 'The sandbank', isle: 'The sandbank', f: ['nami1', 'zoro1'], s: 1.22, pre: [['', 'At low tide a sandbank rises out of the sea. Somebody has already dug forty holes in it.'], ['nami1', 'Deeper, Zoro. Your debt goes down one berry a hole.'], ['zoro1', 'This is a swindle.'], ['nami1', 'Oh, hello! You have not seen any of this. There is no treasure here.'], ['you', 'You are standing on the lid.']], post: [['nami1', 'Half? A third? I did find it first.'], ['zoro1', 'They won. Let it go, witch.'], ['nami1', 'Two more berries on your debt.']] },
  { n: 'The wrecked warship', isle: 'The wrecked warship', f: ['smoker1', 'koby1'], s: 1.06, pre: [['', 'A Marine warship lies broken on the rocks. Two Marines are guarding what is left of it.'], ['koby1', 'Captain, a ship! I think it\'s... oh. Hello again!'], ['smoker1', 'That chest is evidence. Turn your boat around.'], ['you', 'There\'s a pirate flag painted on it.'], ['smoker1', 'Like I said. Evidence.']], post: [['koby1', 'Should I write down that we lost it, sir?'], ['smoker1', 'Write down that the sea took it.']] }]
export const PRIZE = { coins: 12000, gems: 25 }
const hid = () => read('hidden', {})
export const boughtPose = () => hid().day === today()
export const openIsle = () => { const h = hid(); return h.open && HIDDEN[h.n] ? h.n : -1 }
export const usePose = () => { const h = hid(); write('hidden', { day: today(), n: Number.isInteger(h.n) ? (h.n + 1) % HIDDEN.length : 0, open: true }) }
export const closeIsle = () => write('hidden', { ...hid(), open: false })
