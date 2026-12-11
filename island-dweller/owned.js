// Which cards you have, saved on this device. Extra copies are counted and pay coins.
import { CARDS, card } from './roster.js?v=6b1c8cbd'
export const START = ['luffy1', 'sanji1', 'smoker1', 'koby1', 'nami1', 'usopp1']
export const SPARE = { Common: 500, Rare: 1500, Epic: 5000, Legendary: 15000, Supreme: 50000 }
const read = () => { try { const s = JSON.parse(localStorage.getItem('id_owned')); if (s && typeof s === 'object') return s } catch { } return Object.fromEntries(START.map(k => [k, 1])) }
export const copies = k => read()[k] || 0
export const has = k => copies(k) > 0
export const total = () => CARDS.filter(c => has(c.k)).length
// adds each recruit; returns [{ k, fresh, coins }] in the same order
export function gain(ks) { const s = read(), out = ks.map(k => { const fresh = !s[k]; s[k] = (s[k] || 0) + 1; return { k, fresh, coins: fresh ? 0 : SPARE[card(k).rarity] } }); localStorage.setItem('id_owned', JSON.stringify(s)); return out }
