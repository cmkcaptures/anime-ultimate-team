// ART FOCUS: keeps every character's face in frame, on every page, without touching each screen.
// Any element showing card art with background-size/object-fit "cover" gets its crop moved so the
// face (from face-map.js) sits ~40% down the box instead of the art being centred and the head cut off.
// Elements can opt out with data-nofocus. Cheap: one MutationObserver, work batched per frame.
import { FACES } from './face-map.js?v=f12'
const keyOf = u => { const m = /([^/\\'"()]+?)\.(webp|png|jpe?g)/i.exec(u || ''); return m ? m[1] : null }
const pending = new Set(); let raf = 0
function fit(el) {
  if (!el.isConnected || el.dataset.nofocus != null) return
  const img = el.tagName === 'IMG', src = img ? el.getAttribute('src') : el.style.backgroundImage
  const f = FACES[keyOf(src)]; if (!f) return
  const cs = getComputedStyle(el); if ((img ? cs.objectFit : cs.backgroundSize) !== 'cover') return
  const bw = el.clientWidth, bh = el.clientHeight
  if (!bw || !bh) { const n = +(el.dataset.fr || 0); if (n < 4) { el.dataset.fr = n + 1; setTimeout(() => queue(el), 350) } return }
  const [fx, fy, iw, ih] = f, s = Math.max(bw / iw, bh / ih), ox = iw * s - bw, oy = ih * s - bh
  // place the face centre at 50% across / 40% down where the box allows it
  const px = ox > 1 ? Math.min(1, Math.max(0, (fx * iw * s - bw * .5) / ox)) : .5
  const py = oy > 1 ? Math.min(1, Math.max(0, (fy * ih * s - bh * .4) / oy)) : .5
  const v = (px * 100).toFixed(1) + '% ' + (py * 100).toFixed(1) + '%'
  if (img) el.style.objectPosition = v; else el.style.backgroundPosition = v
  el.dataset.focused = ''
}
const flush = () => { raf = 0; for (const el of pending) fit(el); pending.clear() }
const queue = el => { pending.add(el); if (!raf) raf = requestAnimationFrame(flush) }
const scan = root => {
  if (root.nodeType !== 1) return
  if (root.matches('img,[style*="background-image"]')) queue(root)
  root.querySelectorAll('img,[style*="background-image"]').forEach(queue)
}
new MutationObserver(ms => { for (const m of ms) { if (m.type === 'attributes') queue(m.target); else m.addedNodes.forEach(scan) } })
  .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] })
// images settle size after load, and boxes change on resize
document.addEventListener('load', e => { if (e.target.tagName === 'IMG') queue(e.target) }, true)
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => document.querySelectorAll('[data-focused]').forEach(queue), 150) })
scan(document.documentElement)
