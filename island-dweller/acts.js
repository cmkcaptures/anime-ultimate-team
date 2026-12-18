// Act banners for the shop. Each act is themed on a part of the story, opens when your voyage gets there,
// and features that act's cards: they take most of their rarity's share, with a per-banner pity.
import { cleared } from './story.js?v=6b248126'
import { card } from './roster.js?v=6b248126'
export const ACTS = [
  { id: 'std', act: 'Always open', n: 'Grand Line Recruit', sub: 'Every card in the game', art: 'luffy1', pos: '50% 26%', col: '#f0b95a', feat: [], at: 0, say: 'The classic. Everyone in one barrel.' },
  { id: 'a1', act: 'Act I', n: 'Romance Dawn', sub: 'East Blue · Where every legend starts', art: 'luffy2', pos: '50% 24%', col: '#ff6a3a', feat: ['luffy2', 'mihawk1', 'arlong1', 'garp1', 'luffy1', 'kuro1', 'krieg1', 'buggy1'], at: 0, say: 'Fresh from the East Blue. Smells like the sea and bad decisions.' },
  { id: 'a2', act: 'Act II', n: 'Desert & Sky', sub: 'Alabasta · Skypiea', art: 'enel1', pos: '50% 22%', col: '#ffd34a', feat: ['enel1', 'crocodile1', 'robin1', 'chopper1'], at: 11, say: 'Sand in my till and a god on my roof.' },
  { id: 'a3', act: 'Act III', n: 'Justice & Shadows', sub: 'Enies Lobby · Thriller Bark', art: 'lucci1', pos: '50% 20%', col: '#c04dff', feat: ['lucci1', 'moria1', 'zoro2', 'aokiji1', 'kuma1', 'brook1', 'robin2', 'franky1', 'kaku1'], at: 19, say: 'One of them burned a flag. One of them stole shadows. Both paid cash.' },
  { id: 'a4', act: 'Act IV', n: 'The Worst Generation', sub: 'Sabaody Archipelago', art: 'kid1', pos: '50% 24%', col: '#ff5ae0', feat: ['kid1', 'law1', 'kizaru1', 'rayleigh1', 'bonney1', 'drake1', 'apoo1', 'urouge1', 'killer1', 'bege1'], at: 29, say: 'Eleven Supernovas in one week. My nerves are shot.' },
  { id: 'a5', act: 'Act V', n: 'Fire & Darkness', sub: 'Banaro · Impel Down', art: 'ace1', pos: '50% 26%', col: '#ff8a1c', feat: ['ace1', 'blackbeard1', 'magellan1', 'hancock1', 'bonclay1', 'buggy2', 'ivankov1'], at: 34, say: 'Mind the poison. Mind the fire. Mind your wallet.' },
  { id: 'a6', act: 'Act VI', n: 'Summit War', sub: 'Marineford · The end of an era', art: 'whitebeard1', pos: '50% 30%', col: '#a76bff', feat: ['whitebeard1', 'ace2', 'akainu1', 'brothers1', 'luffy3', 'shanks1', 'blackbeard2', 'marco1', 'jinbe1', 'sengoku1', 'garp2', 'shiryu1'], at: 44, say: 'The whole war, in one banner. Two Supremes in here.' },
  { id: 'a7', act: 'Act VII', n: 'Two Years Later', sub: 'The Straw Hats return', art: 'luffy4', pos: '50% 22%', col: '#ffcf3a', feat: ['luffy4', 'zoro3', 'sanji2', 'robin3', 'nami2', 'usopp2', 'caribou1'], at: 67, say: 'Two years. He came back with three Hakis and the same appetite.' },
  { id: 'a8', act: 'Act VIII', n: 'Ten Thousand Metres', sub: 'Fish-Man Island', art: 'jinbe2', pos: '50% 20%', col: '#3ad8e0', feat: ['jinbe2', 'hody1', 'shirahoshi1', 'chopper2'], at: 71, say: 'Wet money. I take it anyway.' },
  { id: 'a9', act: 'Act IX', n: 'Fire & Ice', sub: 'Punk Hazard', art: 'law2', pos: '50% 22%', col: '#5affa0', feat: ['law2', 'caesar1', 'vergo1', 'monet1', 'smoker2', 'tashigi1'], at: 76, say: 'Half of it is on fire and the other half bit me.' },
  { id: 'a10', act: 'Act X', n: 'Birdcage', sub: 'Dressrosa', art: 'luffy5', pos: '50% 20%', col: '#ff5aa8', feat: ['luffy5', 'doflamingo1', 'sabo1', 'fujitora1', 'trebol1', 'rebecca1', 'sugar1'], at: 83, say: 'The whole island is a toy box, and somebody is holding the lid.' }]
// rates on an act banner; the standard banner keeps the old ones
export const RATE = [['Supreme', 3], ['Legendary', 10], ['Epic', 19], ['Rare', 32], ['Common', 36]], FEAT = .6, PITY = 80
export const open = () => true // every banner is open from the start; story only decides the order
export const top = a => ['Supreme', 'Legendary', 'Epic'].find(q => a.feat.some(k => card(k)?.rarity === q))
const read = () => { try { return JSON.parse(localStorage.getItem('id_apity')) || {} } catch { return {} } }
export const pityLeft = a => PITY - (read()[a.id] | 0)
export const bump = (a, got) => { const s = read(), t = top(a); s[a.id] = got.some(r => r.q === t && a.feat.includes(r.k)) ? 0 : (s[a.id] | 0) + got.length; try { localStorage.setItem('id_apity', JSON.stringify(s)) } catch { } }
