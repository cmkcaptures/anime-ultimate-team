// Small pieces every menu shares: tab icons, character faces and rarity colours.
import { POSE } from './poses.js?v=6b248126'
const svg = p => `<svg class="ic" viewBox="0 0 32 32" aria-hidden="true">${p}</svg>`
export const ICON = {
  voyage: svg('<g fill="none" stroke="currentColor" stroke-width="3"><circle cx="16" cy="16" r="8.5"/><path stroke-linecap="round" d="M16 2v28M2 16h28M6 6l20 20M26 6L6 26"/></g><circle cx="16" cy="16" r="4" fill="currentColor"/>'),
  crew: svg('<path fill="currentColor" d="M8 17C8 9 11 5 16 5s8 4 8 12c4 .6 7 2 7 4 0 3-7 5-15 5S1 24 1 21c0-2 3-3.400 7-4z"/><path fill="none" stroke="var(--cut,#0a2136)" stroke-width="3" d="M8 16.500c4 2.200 12 2.200 16 0"/>'),
  cards: svg('<path fill="currentColor" opacity=".55" d="M4 8l12-4 2 5-5 18-4 1z"/><path fill="currentColor" d="M13 6l15 3-4 20-15-3z"/><path fill="none" stroke="var(--cut,#0a2136)" stroke-width="2" d="M15.500 11l9 1.800M13.500 21l9 1.800"/>'),
  battle: svg('<path fill="currentColor" d="M3 2l5 1 17 18-3 3L4 7zM29 2l-5 1L7 21l3 3L28 7z"/><path stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M19 27l8-8M13 27l-8-8M25 25l4 4M7 25l-4 4"/>'),
  shop: svg('<path fill="currentColor" d="M11 3h10l-2 6c6 3 9 8 9 13 0 5-4 7-12 7S4 27 4 22C4 17 7 12 13 9z"/><path fill="none" stroke="var(--cut,#0a2136)" stroke-width="2.400" d="M13 14v11M11 14h6c4 0 4 5 0 5h-4 5c4 0 4 6 0 6h-7"/>'),
  armoury: svg('<path fill="currentColor" d="M16 2l12 4v9c0 8-5 12-12 15C9 27 4 23 4 15V6z"/><path fill="none" stroke="var(--cut,#0a2136)" stroke-width="2.600" stroke-linecap="round" d="M11 9l10 13M21 9L11 22M9 19l4 4M23 19l-4 4"/>'),
  lock: svg('<path fill="currentColor" d="M6 14h20v15H6z"/><path fill="none" stroke="currentColor" stroke-width="4" d="M10 15V10a6 6 0 0 1 12 0v5"/>')
}
export const face = k => { const [x, y, w, tall = 4 / 3] = POSE[k].face, z = w * 1.35, q = 100 / z; return `<i class="face"><img src="cards/c_${k}.webp?v=6b248126" alt="" style="width:${q}%;left:${-(x - z / 2) * q}%;top:${50 - y * q * tall}%"></i>` }
export const RC = { Supreme: '#ff5a3c', Legendary: '#ffc21c', Epic: '#b46cff', Rare: '#39a7ff', Common: '#c98d52' }
export const HUE = { red: '#ff3b30', yellow: '#ffc21c', green: '#22c55e', blue: '#2a9dff', purple: '#a24bff' }

// Settings on this device: which big scenes play by themselves. Picking one yourself in the Theatre or on a profile always plays it
export const scenes = () => { try { return { intro: 1, ult: 1, music: 1, sfx: 1, ...JSON.parse(localStorage.getItem('id_scenes')) } } catch { return { intro: 1, ult: 1, music: 1, sfx: 1 } } }
export const setScenes = o => { try { localStorage.setItem('id_scenes', JSON.stringify({ ...scenes(), ...o })) } catch { } }
