// What the world remembers about you: the choices you made on your voyage, who likes you, and the islands that fly your flag. Saved as id_world. No drawing in here: dweller.js shows it.
import { ISLANDS, cleared } from './story.js?v=6b1eb1a4'
import { day } from './fame.js?v=6b1eb1a4'
const raw = () => { try { const s = JSON.parse(localStorage.getItem('id_world')); return s && typeof s === 'object' ? s : {} } catch { return {} } }
const write = s => { try { localStorage.setItem('id_world', JSON.stringify(s)) } catch { } }
export const did = flag => !!raw().f?.[flag]
const any = i => [0, 1, 2].some(l => cleared(i, l))
// the story fight as it happens for you: alt = { flag: { pre, post, boost } } replaces parts of it when you made that choice
export function live(x) { if (!x?.alt) return x; let o = x; for (const [k, a] of Object.entries(x.alt)) if (did(k)) { const { boost = 1, ...r } = a; o = { ...o, ...r, s: o.s.map(v => Math.round(v * boost * 100) / 100) } } return o }
// call after winning an island's last fight. Choosing one side of a fork forgets the other. Returns true when the story changed
export function remember(i) { const I = ISLANDS[i]; if (!I.flag || did(I.flag)) return false; const s = raw(), f = { ...s.f }; if (I.fork != null) delete f[ISLANDS[I.fork].flag]; f[I.flag] = day(); write({ ...s, f }); return true }
// at = the island that has to be cleared, flag = the choice that has to be yours. st = how each side feels about it
export const SIDES = { people: 'The people', marines: 'Marines', rev: 'Revolutionaries', warlords: 'Warlords', emperors: 'Emperors' }
export const MOMENTS = [
  { c: 'Alabasta', at: 15, n: 'Rain over Alabasta', t: 'You stood between Crocodile and a country. It rained that night. They still keep a seat for you at the palace.', st: { people: 2, warlords: -1, marines: 1 } },
  { c: 'Skypiea', at: 18, n: 'The bell in the sky', t: 'You beat a man who thought he was a god. On a clear day you can hear the bell from the Blue Sea.', st: { people: 1 } },
  { c: 'Enies Lobby', at: 23, n: 'The burning flag', t: 'You declared war on the World Government to bring one friend home. They have not forgiven it. She has not forgotten it.', st: { marines: -3, rev: 2, people: 1 } },
  { c: 'Thriller Bark', flag: 'crowd', or: 'brook', n: 'The cages came first', t: 'You opened the cages before sunrise. A fleet of pirates owes you their lives, and they say they will come when you call.', st: { people: 3 } },
  { c: 'Thriller Bark', flag: 'brook', or: 'crowd', n: 'One more song', t: 'You went back for Brook\'s shadow. He plays for you now: from here on, his song heals your fighter every 3 turns in story fights.', st: { people: 1 } },
  { c: 'Thriller Bark', at: 28, n: 'Nothing happened', t: 'Kuma came for one head and left without it. Nobody on the ship will say why. Zoro says nothing happened.', st: { warlords: -2, rev: 1 } },
  { c: 'Sabaody', flag: 'punch', or: 'quiet', n: 'The punch', t: 'You hit a Celestial Dragon in front of everyone. The whole Navy is looking for you. Camie is free, and so is everyone else they were selling.', st: { marines: -3, people: 3, rev: 2 } },
  { c: 'Sabaody', flag: 'quiet', or: 'punch', n: 'The quiet way out', t: 'You slipped away from the auction. The Navy stayed half asleep. Camie was sold that night, and somebody will remember that you were there.', st: { marines: 1, people: -2 } },
  { c: 'Sabaody', at: 33, n: 'The day they disappeared', t: 'A whole crew, gone one by one, in the time it takes to say their names. The paper gave it four lines.', st: { emperors: 1, rev: 1 } }]
const known = m => m.flag ? did(m.flag) : any(m.at)
// a choice you have not reached is one hidden entry. Once you have chosen, only your side shows
export const moments = () => MOMENTS.filter((m, i) => !m.flag || known(m) || !did(m.or) && MOMENTS.findIndex(q => q.flag === m.or) > i).map(m => ({ ...m, on: known(m), pick: !!m.flag }))
export const standing = () => Object.keys(SIDES).map(k => [SIDES[k], Math.max(-5, Math.min(5, MOMENTS.filter(known).reduce((a, m) => a + (m.st[k] || 0), 0)))])
// every island you have cleared flies your flag and pays a little once a day
export const FLAG = 250
export const flags = () => ISLANDS.filter((_, i) => any(i)).length
export function tribute() { const s = raw(), n = flags(); if (!n || s.d === day()) return null; write({ ...s, d: day() }); return { n, coins: n * FLAG } }
