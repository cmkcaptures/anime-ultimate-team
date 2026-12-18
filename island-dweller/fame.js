// Your own bounty, your rank, and the treasure map pieces you have picked up. Saved as id_fame. No drawing in here: dweller.js shows it.
import { ISLANDS, won } from './story.js?v=6b247ac5'
const M = 1e6, B = 1e9
// name, bounty needed, gems the first time you reach it
export const RANKS = [['Nobody', 0, 0], ['Rookie', 5 * M, 25], ['Pirate', 30 * M, 50], ['Supernova', 100 * M, 100], ['Warlord', 400 * M, 200], ['Right hand of an Emperor', 1 * B, 300], ['Emperor of the Sea', 3 * B, 500], ['King of the Pirates', 5.5648 * B, 1000]]
const raw = () => { try { const s = JSON.parse(localStorage.getItem('id_fame')); if (s && Number.isFinite(s.b)) return s } catch { } return null }
const write = s => { try { localStorage.setItem('id_fame', JSON.stringify(s)) } catch { } }
export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
// what a first win is worth: further islands and harder fights are bigger news
export const worth = (i, l) => Math.round(.5 * (i + 1) ** 1.25 * [1, 1.5, 2.5][l] * 10) / 10 * M
// nobody starts from zero: the story you already finished counts
const base = () => { let b = 0; ISLANDS.forEach((_, i) => { for (const l of [0, 1, 2]) b += won(i, l) * worth(i, l) }); return Math.round(b) }
// the world only hears so much: your bounty can't run ahead of the story (about 10M per island reached, ~680M by Marineford)
export const cap = () => { let top = 0; ISLANDS.forEach((_, i) => { if ([0, 1, 2].some(l => won(i, l))) top = i + 1 }); return (10 + 10 * top) * M }
export const fame = () => { const s = { b: 0, r: 0, m: 0, log: [], made: 0, ...(raw() || { b: base() }) }, c = cap(); if (s.b > c) s.b = c; s.paid = Math.max(s.paid | 0, s.r); s.r = Math.min(s.r, rankOf(s.b)); return s }
export const open = () => { if (!raw()) write(fame()) } // call before a fight is marked as won, so it is not counted twice
export const rankOf = b => RANKS.reduce((n, r, i) => b >= r[1] ? i : n, 0)
export const beli = v => '฿\u00a0' + Math.round(v).toLocaleString('en-GB')
export function earn(text, amt) { const s = fame(); s.b += amt; if (text) s.log = [...s.log, { d: day(), t: text, b: amt }].slice(-14); write(s); return amt }
export const set = o => write({ ...fame(), ...o })
// ranks reached but not paid yet. Returns them and the gems they are worth
export function promote() { const s = fame(), to = rankOf(s.b), from = s.r; if (to <= from) return null; const pay = RANKS.slice(Math.max(from, s.paid) + 1, to + 1).reduce((a, r) => a + r[2], 0); s.r = to; s.paid = Math.max(s.paid, to); write(s); return { from, to, gems: pay } }
export const PIECES = 4
// up to one whole map a day. Returns how many pieces you hold now, or 0 when none dropped
export function piece(chance, rng = Math.random) { const s = fame(); if (s.md !== day()) { s.md = day(); s.mn = 0 } if (s.m >= PIECES || s.mn >= PIECES || rng() > chance) return 0; s.m++; s.mn++; write(s); return s.m }
export const solved = () => { const s = fame(); s.m = 0; s.made = (s.made | 0) + 1; write(s) }
