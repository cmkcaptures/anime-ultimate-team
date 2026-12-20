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
  const f = now => { const d = now - last; last = now; if (document.hidden) return requestAnimationFrame(f); if (d > 400) return requestAnimationFrame(f); n++; if (d > 34) slow++
    if (now - t0 < 3000) return requestAnimationFrame(f)
    if (n > 20 && slow / n > .5) { L.pu_gfx_auto = 'low'; apply(true) } }
  requestAnimationFrame(f) }
// no real GPU (hardware acceleration off / basic driver) -> everything is drawn by the CPU, so start in Low
export function gpuInfo() { try { const c = document.createElement('canvas'), gl = c.getContext('webgl') || c.getContext('experimental-webgl'); if (!gl) return 'none'
  const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) } catch { return 'none' } }
export const softGpu = () => /swiftshader|llvmpipe|software|basic render|microsoft basic|^none$/i.test(gpuInfo())
// F toggles a small FPS meter (frame rate, slowest frame, graphics mode, GPU) so slow machines can be diagnosed
function meter() { let el = document.getElementById('fpsm'); if (el) { el.remove(); return } el = document.createElement('div'); el.id = 'fpsm'
  el.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;padding:6px 10px;font:700 12px monospace;color:#0f0;background:rgba(0,0,0,.8);pointer-events:none;white-space:pre'
  document.body.append(el); let n = 0, worst = 0, last = performance.now(), t0 = last
  const f = now => { if (!el.isConnected) return; const d = now - last; last = now; n++; worst = Math.max(worst, d)
    if (now - t0 > 1000) { el.textContent = `FPS ${Math.round(n * 1000 / (now - t0))}  worst ${Math.round(worst)}ms\nGFX ${lite() ? 'LOW' : 'HIGH'} (${gfxMode()})  ${innerWidth}x${innerHeight} @${devicePixelRatio}x\nGPU ${gpuInfo().slice(0, 60)}`; n = 0; worst = 0; t0 = now }
    requestAnimationFrame(f) }; requestAnimationFrame(f) }
addEventListener('keydown', e => { if ((e.key === 'f' || e.key === 'F') && !e.target.closest?.('input,textarea')) meter() })
export function initGfx() { const m = gfxMode()
  // auto re-checks every visit: a slow session (e.g. browser on software drawing) must not stick forever
  if (m === 'auto') { if (softGpu()) L.pu_gfx_auto = 'low'; else L.removeItem('pu_gfx_auto') }
  if (m === 'low' || (m === 'auto' && (L.pu_gfx_auto === 'low' || (navigator.hardwareConcurrency || 8) <= 2))) apply(true)
}
