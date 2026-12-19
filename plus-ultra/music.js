// Background music: local files in music/ (not shipped to the live site). Crossfades between tracks; waits for the first click/key if autoplay is blocked.
const TR = { menu: 'music/might.mp3', fight: 'music/run.mp3', epic: 'music/plus.mp3' }
const els = {}; let cur = null, want = null, unlocked = false
export const mvol = () => (+(localStorage.pu_mvol ?? 45)) / 100
const el = k => els[k] ||= Object.assign(new Audio(TR[k]), { loop: true, volume: 0, preload: 'auto' })
const fade = (a, to, ms = 900) => { const from = a.volume, t0 = performance.now(); clearInterval(a._f)
  a._f = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k >= 1) { clearInterval(a._f); if (to === 0) a.pause() } }, 30) }
export function music(k) { want = k; if (!TR[k] || localStorage.pu_music === '0') { if (cur) fade(els[cur], 0); cur = null; return }
  if (cur === k) return; if (cur) fade(els[cur], 0); cur = k; const a = el(k); a.play().then(() => fade(a, mvol())).catch(() => { cur = null }) }
export function setMusicVol(v) { localStorage.pu_mvol = v; if (cur) { clearInterval(els[cur]._f); els[cur].volume = v / 100 } }
export function musicOn(on) { localStorage.pu_music = on ? '1' : '0'; const k = want; cur && fade(els[cur], 0); cur = null; if (on) music(k) }
const unlock = () => { if (unlocked) return; unlocked = true; if (want && !cur) music(want) }
addEventListener('pointerdown', unlock); addEventListener('keydown', unlock)
export const _dbg = () => Object.entries(els).map(([k, a]) => [k, !a.paused, +a.volume.toFixed(2), a.error?.code || 0])
