// Graphics quality. 'auto' watches the frame rate for a few seconds and drops to Low on slow machines.
// Low turns off the costly stuff: blend modes, blurs, embers, light beams, card shine loops, 3D tilt.
const L = localStorage
export const gfxMode = () => L.pu_gfx || 'auto'
export const lite = () => document.body.classList.contains('lite')
const apply = on => document.body.classList.toggle('lite', on)
export function setGfx(m) { L.pu_gfx = m; if (m === 'auto') { L.removeItem('pu_gfx_auto'); apply(false); watch() } else apply(m === 'low') }
export function cycleGfx() { const o = ['auto', 'high', 'low'], m = o[(o.indexOf(gfxMode()) + 1) % 3]; setGfx(m); return m }
// sample 3 seconds of frames; if most are slow, remember Low for this device
export function watch() { if (gfxMode() !== 'auto' || lite()) return; let n = 0, slow = 0, last = performance.now(); const t0 = last
  const f = now => { const d = now - last; last = now; if (document.hidden) return requestAnimationFrame(f); if (d > 400) return requestAnimationFrame(f); n++; if (d > 24) slow++
    if (now - t0 < 3000) return requestAnimationFrame(f)
    if (n > 20 && slow / n > .35) { L.pu_gfx_auto = 'low'; apply(true) } }
  requestAnimationFrame(f) }
export function initGfx() { const m = gfxMode()
  if (m === 'low' || (m === 'auto' && (L.pu_gfx_auto === 'low' || (navigator.hardwareConcurrency || 8) <= 2))) apply(true)
  if (m === 'auto' && !L.pu_gfx_auto) setTimeout(watch, 1500) }
