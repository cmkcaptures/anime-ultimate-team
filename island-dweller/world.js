// What the world remembers about you: the choices you made on your voyage, who likes you, and the islands that fly your flag. Saved as id_world. No drawing in here: dweller.js shows it.
import { ISLANDS, cleared } from './story.js?v=6b247ac5'
import { day } from './fame.js?v=6b247ac5'
const raw = () => { try { const s = JSON.parse(localStorage.getItem('id_world')); return s && typeof s === 'object' ? s : {} } catch { return {} } }
const write = s => { try { localStorage.setItem('id_world', JSON.stringify(s)) } catch { } }
export const did = flag => !!raw().f?.[flag]
const any = i => [0, 1, 2].some(l => cleared(i, l))
// the story fight as it happens for you: alt = { flag: { pre, post, boost } } replaces parts of it when you made that choice
export function live(x) { if (!x?.alt) return x; let o = x; for (const [k, a] of Object.entries(x.alt)) if (did(k)) { const { boost = 1, ...r } = a; o = { ...o, ...r, s: o.s.map(v => Math.round(v * boost * 100) / 100) } } return o }
// call after winning an island's last fight. Choosing one side of a fork forgets the other. Returns true when the story changed
// lost = the ending you get by losing, on the islands that have one
export function remember(i, lost) { const I = ISLANDS[i], now = lost ? I.lost : I.flag; if (!now || did(now)) return false; const s = raw(), f = { ...s.f }; for (const o of [].concat(I.fork ?? [])) delete f[ISLANDS[o].flag]; if (I.lost) delete f[lost ? I.flag : I.lost]; f[now] = day(); write({ ...s, f }); return true }
// everyone you helped on the way to Marineford who turns up for you. Each one is a turn more when Ace needs it
// who runs in during the finale: everyone your choices kept on your side
export const helpers = () => [did('saved') ? 'ace' : 'marco', ...['crowd', 'oars', 'croc', 'clown', 'brook'].filter(did), 'law']
export const ALLIES = [['crowd', 'the people from the cages'], ['brook', "Brook's song"], ['sunrise', 'Ace at full strength'], ['clown', 'Captain Buggy and his fans'], ['croc', 'Crocodile'], ['oars', 'Little Oars Jr.']]
export const allies = () => ALLIES.filter(a => did(a[0]))
export const note = flag => { if (did(flag)) return false; const s = raw(); write({ ...s, f: { ...s.f, [flag]: day() } }); return true }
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
  { c: 'Sabaody', at: 33, n: 'The day they disappeared', t: 'A whole crew, gone one by one, in the time it takes to say their names. The paper gave it four lines.', st: { emperors: 1, rev: 1 } },
  { c: 'Fire and Darkness', flag: 'sunrise', or: 'nightfall', n: 'The fire won', t: 'Ace burned the darkness off Banaro Island, then held off six ships so you could get away. Blackbeard is out there with one good arm, and he remembers.', st: { emperors: 3, marines: -1 } },
  { c: 'Fire and Darkness', flag: 'nightfall', or: 'sunrise', n: 'The dark won', t: 'You saw the fire go out. Blackbeard bought a seat with the Seven Warlords, and paid for it with Ace.', st: { emperors: -1, warlords: 1 } },
  { c: 'Impel Down', flag: 'clown', n: 'Captain Buggy\'s great escape', t: 'The clown is on your side. Nobody is sure if that is good news. Two hundred prisoners think he is a genius.', st: { emperors: 1 } },
  { c: 'Impel Down', flag: 'croc', n: 'Your only door', t: 'Crocodile walked out of hell at your side. He did not do it for you, and he said so twice.', st: { warlords: 1, people: -1 } },
  { c: 'Impel Down', at: 43, n: 'A swan leaves the stage', t: 'The gates only open for the Warden. So somebody stayed behind and wore his face. You could hear him on the speaker all the way out to sea.', st: { marines: -3, people: 2, rev: 1 } },
  { c: 'Marineford', at: 45, n: 'A cup of sake', t: 'You swam to the bottom of the sea to bring Whitebeard a message. He poured you a drink. Very few people alive can say that.', st: { emperors: 2 } },
  { c: 'Marineford', flag: 'oars', n: 'The hat on the ice', t: 'You stood in front of a giant until somebody could carry him home. He is breathing. He keeps asking for his hat.', st: { emperors: 1, people: 1, warlords: -1 } },
  { c: 'Marineford', at: 48, n: 'The day the war began', t: 'The whole world saw you on the ice at Marineford, next to Whitebeard. There is no quiet way back from that.', st: { marines: -2, emperors: 2 } },
  { c: 'Run to the Scaffold', at: 50, n: 'A father and a knife', t: 'You saw Whitebeard put his arm round the man who had just stabbed him. You know who told the lie.', st: { emperors: 1, marines: -1 } },
  { c: 'Run to the Scaffold', at: 54, n: 'The whole square heard it', t: 'You stood between three Admirals and a boy, and you were still standing when they had finished.', st: { marines: -1, rev: 1, emperors: 1 } },
  { c: 'Fire Fist', at: 56, n: 'The key made of wax', t: 'The scaffold fell. Three people walked out of the fire. One of them had been dead since breakfast, as far as the Navy was concerned.', st: { marines: -2, people: 1 } },
  { c: 'Fire Fist', flag: 'saved', or: 'ash', n: 'Ace lives', t: 'You were one second early. Portgas D. Ace went home on a ship full of people who love him, with three broken ribs. The ribs were you.', st: { emperors: 3, people: 2, marines: -3 } },
  { c: 'Fire Fist', flag: 'ash', or: 'saved', n: 'Ace is gone', t: 'You were one second late. He died smiling, with his brother holding him. His hat is still on your ship. Nobody has moved it.', st: { emperors: 2, people: 1, marines: 1 } },
  { c: 'Fire Fist', at: 60, n: 'The island that broke', t: 'Whitebeard cut Marineford in half, and stayed on the far side so that everybody else could leave.', st: { emperors: 2, marines: -1 } },
  { c: 'The End of an Era', at: 63, n: 'The doctor on the submarine', t: 'You handed Luffy to a man with a sword and a yellow submarine, because he said he was a doctor. Then you turned round and went back.', st: { people: 1, marines: -1 } },
  { c: 'The End of an Era', at: 64, n: 'Survivor of Marineford', t: 'Whitebeard died on his feet. You stood in front of him until he did, and after that you stood in front of everybody else.', st: { emperors: 3, people: 2 } },
  { c: 'The End of an Era', at: 65, n: 'A slice of pizza', t: 'Eleven captains left Sabaody on the same tide. One of them gave you a slice of pizza first. Nobody who saw it can explain it.', st: { people: 1 } },
  { c: 'The End of an Era', at: 66, n: '3D, 2Y', t: 'A message for one crew, in front of the whole world. You have two years. There is an old man, an island, and a very good tree.', st: { rev: 1, emperors: 1 } }]
const known = m => m.flag ? did(m.flag) : any(m.at)
// a choice you have not reached is one hidden entry. Once you have chosen, only your side shows
export const moments = () => MOMENTS.filter((m, i) => !m.flag || known(m) || m.or && !did(m.or) && MOMENTS.findIndex(q => q.flag === m.or) > i).map(m => ({ ...m, on: known(m), pick: !!m.flag }))
export const standing = () => Object.keys(SIDES).map(k => [SIDES[k], Math.max(-5, Math.min(5, MOMENTS.filter(known).reduce((a, m) => a + (m.st[k] || 0), 0)))])
// every island you have cleared flies your flag and pays a little once a day
export const FLAG = 250
export const flags = () => ISLANDS.filter((_, i) => any(i)).length
export function tribute() { const s = raw(), n = flags(); if (!n || s.d === day()) return null; write({ ...s, d: day() }); return { n, coins: n * FLAG } }
