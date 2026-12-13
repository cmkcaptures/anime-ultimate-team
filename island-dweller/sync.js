// Decides which save wins when this device and the account differ. No Firebase in here: cloud.js passes in `be` { uid, read(), write(save, at, base) }.
import { load } from './purse.js?v=6b1ef766'
import { START } from './owned.js?v=6b1ef766'
const OLD = ['bag', 'boss', 'crew', 'crewn', 'crews', 'gear', 'haggle', 'hidden', 'owned', 'pity', 'purse', 'voyage', 'wins'], ADDED = ['lvls', 'fame', 'world', 'duel', 'armoury'] // a key added later only counts once it is used, so older saves still match
export const KEYS = [...OLD, ...ADDED]
const ls = localStorage, js = s => { try { return JSON.parse(s) } catch { return null } }
export const snap = () => Object.fromEntries(KEYS.map(k => [k, ls.getItem('id_' + k)]).filter(([, v]) => v !== null))
export const hash = s => { let h = 5381; for (const c of JSON.stringify([...OLD.map(k => s[k] ?? null), ...ADDED.flatMap(k => s[k] == null ? [] : [k, s[k]])])) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h }
export const meta = () => js(ls.getItem('id_sync')) || {}
const note = (uid, at, h) => ls.setItem('id_sync', JSON.stringify({ uid, at, h }))
export const dirty = () => meta().h !== hash(snap())
const put = s => { for (const k of KEYS) typeof s[k] === 'string' ? ls.setItem('id_' + k, s[k]) : ls.removeItem('id_' + k); load() }
// the save that loses is kept on this device, just in case
const stash = (name, s) => { try { ls.setItem('idbak_' + name, JSON.stringify({ at: Date.now(), save: s })) } catch { } }
// a gift was added to the account save. Give it to this device too, on top of anything played in the last second
export const gifted = (uid, at, cloudSave, add) => { put(add(snap())); note(uid, at, hash(cloudSave)) }
export const wipe = () => { put({}); ls.removeItem('id_sync') }
export const sum = s => { const o = js(s.owned) || Object.fromEntries(START.map(k => [k, 1])), p = js(s.purse) || {}, v = js(s.voyage) || {}; return { cards: Object.keys(o).length, gems: p.gems ?? 2500, coins: p.coins ?? 840000, fights: Object.entries(v).reduce((a, [k, n]) => a + (/^\d+-\d$/.test(k) ? n | 0 : 0), 0) } }
// a device nobody has really played on yet
export const fresh = s => { const t = sum(s); return !s.owned && !s.wins && !s.boss && !s.bag && !s.gear && !s.lvls && !s.hidden && !t.fights && t.gems === 2500 && t.coins >= 840000 && t.coins < 900000 }
async function push(be, base) { const s = snap(), at = Math.max(Date.now(), base + 1); await be.write(s, at, base); note(be.uid, at, hash(s)) }
// returns 'saved', 'loaded' (this device was replaced, so reload the page) or 'later' (both changed and we may not ask right now)
export async function sync(be, { ask, busy = false }) { const cloud = await be.read(); let m = meta(), here = snap()
  if (m.uid && m.uid !== be.uid) { if (busy) return 'later'; stash(m.uid, here); wipe(); if (cloud) { put(cloud.save); note(be.uid, cloud.at, hash(cloud.save)) } else await push(be, 0); return 'loaded' }
  if (!cloud) { await push(be, 0); return 'saved' }
  if (hash(here) === hash(cloud.save)) { note(be.uid, cloud.at, hash(here)); return 'saved' }
  if (m.uid && m.at === cloud.at) { await push(be, cloud.at); return 'saved' }
  if (busy) return 'later'
  if (!(m.uid ? m.h === hash(here) : fresh(here))) { if (await ask(sum(here), sum(cloud.save)) === 'here') { stash('account', cloud.save); await push(be, cloud.at); return 'saved' } stash('device', snap()) }
  put(cloud.save); note(be.uid, cloud.at, hash(cloud.save)); return 'loaded' }
