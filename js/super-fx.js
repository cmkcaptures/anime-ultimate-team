// SUPER ATTACK CUTSCENES — Dokkan-style signature animations for Ultimates.
// Every Rainbow has a hand-scripted signature (SIG). Canvas FX engine + DOM layers, ~4-6s, tap to skip.
// Classes are all prefixed `sx-` so nothing collides with the rest of the game's CSS.
const hex = h => { const n = parseInt((h || '#ffd23a').replace('#', '').slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255] }
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`
const ease = { out: t => 1 - Math.pow(1 - t, 3), inout: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2) }
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), seg = (t, a, b) => cl((t - a) / (b - a)), R = Math.random
const WHITE = [255, 255, 255], GOLD = [255, 200, 60], FIRE = [[255, 90, 30], [255, 150, 40], [255, 220, 90], [255, 60, 20]]

// ---------- engine (per play) ----------
function makeEngine(cv, modern = false) {
  const g = cv.getContext('2d'); let W = innerWidth, H = innerHeight; const DPR = Math.min(1, devicePixelRatio || 1)
  cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0)
  let P = [], rings = []; const MAX_PARTICLES = 240
  const E = { g, get W() { return W }, get H() { return H } }
  E.add = o => P.length < MAX_PARTICLES && P.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, l: 1, d: .02, s: 3, k: 'spark', g: 0, f: .96, r: 0, vr: 0 }, o))
  E.clear = () => { g.setTransform(DPR, 0, 0, DPR, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H) }
  E.orb = (x, y, r, C, a = 1) => { g.globalCompositeOperation = 'lighter'; for (const [k, al] of [[3.2, .18], [1.8, .4], [1, .9]]) { const rg = g.createRadialGradient(x, y, 0, x, y, r * k); rg.addColorStop(0, `rgba(255,255,255,${al * a})`); rg.addColorStop(.35, rgba(C, al * a)); rg.addColorStop(1, rgba(C, 0)); g.fillStyle = rg; g.beginPath(); g.arc(x, y, r * k, 0, 7); g.fill() } }
  E.ring = (x, y, r, v, C, lw = 8, a = 1) => rings.push({ x, y, r, v, C, lw, a })
  E.bolt = (x1, y1, x2, y2, C, a, segs = 10, j = 26) => { g.globalCompositeOperation = 'lighter'; const pts = [[x1, y1]]; for (let i = 1; i < segs; i++) { const u = i / segs; pts.push([x1 + (x2 - x1) * u + (R() - .5) * j, y1 + (y2 - y1) * u + (R() - .5) * j]) } pts.push([x2, y2]); for (const [lw, al, col] of [[10, .25, C], [4, .9, C], [1.6, 1, WHITE]]) { g.strokeStyle = rgba(col, a * al); g.lineWidth = lw; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke() } }
  E.burst = (x, y, C, n, sp = 22, s = 3) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, v = sp * (.25 + R()); E.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: s * (.5 + R()), d: .012 + R() * .02, f: .93, c: R() < .35 ? WHITE : C }) } }
  E.rays = (cx, cy, C, a, t, n = 90) => { g.globalCompositeOperation = 'lighter'; const RR = Math.hypot(W, H); for (let i = 0; i < n; i++) { const ang = i / n * 6.283 + t * .0006 + Math.sin(i * 12.9) * .05, w = .006 + (Math.sin(i * 78.2) * .5 + .5) * .012, r0 = RR * (.12 + (Math.sin(i * 3.1 + t * .004) * .5 + .5) * .08); g.fillStyle = rgba(C, a * (.15 + (Math.sin(i * 43.3) * .5 + .5) * .35)); g.beginPath(); g.moveTo(cx + Math.cos(ang - w) * r0, cy + Math.sin(ang - w) * r0); g.lineTo(cx + Math.cos(ang) * RR, cy + Math.sin(ang) * RR); g.lineTo(cx + Math.cos(ang + w) * r0, cy + Math.sin(ang + w) * r0); g.fill() } }
  E.aura = (x, y, w, h, C, t, a) => { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const u = i / 15, px = x - w / 2 + u * w + Math.sin(t * .01 + i) * 10, hh = h * (.55 + .45 * Math.abs(Math.sin(t * .006 + i * 1.7))), py = y + h * .45; const rg = g.createLinearGradient(px, py, px, py - hh); rg.addColorStop(0, rgba(C, 0)); rg.addColorStop(.2, rgba(C, .35 * a)); rg.addColorStop(1, rgba(C, 0)); g.fillStyle = rg; g.beginPath(); g.moveTo(px - 26, py); g.quadraticCurveTo(px - 8 + Math.sin(t * .02 + i) * 14, py - hh * .6, px + Math.sin(t * .015 + i * 2) * 18, py - hh); g.quadraticCurveTo(px + 8, py - hh * .5, px + 26, py); g.fill() } }
  // tapered turbulent beam from (sx,sy) of length len; layers = [[widthMul, color, alpha], ...]
  E.beam = (sx, sy, len, base, t, alpha, layers, dir = 1) => {
    if (len <= 0 || alpha <= 0) return;
    const color = layers[0][1];
    g.save(); g.translate(sx, sy); g.scale(dir, 1);
    g.globalCompositeOperation = 'lighter';
    // A broad transparent halo surrounds a narrow, continuous energy core.
    const halo = g.createLinearGradient(0, -base, 0, base);
    halo.addColorStop(0, rgba(color, 0));
    halo.addColorStop(.34, rgba(color, alpha * .06));
    halo.addColorStop(.48, rgba(color, alpha * .35));
    halo.addColorStop(.5, rgba(WHITE, alpha * .72));
    halo.addColorStop(.52, rgba(color, alpha * .35));
    halo.addColorStop(.66, rgba(color, alpha * .06));
    halo.addColorStop(1, rgba(color, 0));
    g.fillStyle = halo;
    g.beginPath(); g.moveTo(0, -base * .14);
    g.bezierCurveTo(len * .3, -base * .36, len * .7, -base * .6, len, -base * .12);
    g.quadraticCurveTo(len + base * .06, 0, len, base * .12);
    g.bezierCurveTo(len * .7, base * .6, len * .3, base * .36, 0, base * .14);
    g.closePath(); g.fill();
    for (let strand = 0; strand < 7; strand++) {
      const offset = (strand - 3) / 3;
      g.strokeStyle = rgba(strand === 3 ? WHITE : color, alpha * (strand === 3 ? .8 : .18));
      g.lineWidth = strand === 3 ? Math.max(1.5, base * .018) : 1;
      g.beginPath();
      for (let step = 0; step <= 36; step++) {
        const u = step / 36;
        const envelope = Math.sin(Math.PI * u);
        const y = offset * base * .24 * envelope +
          Math.sin(u * 19 - t * .024 + strand * 1.8) * base * .022 * envelope;
        step ? g.lineTo(len * u, y) : g.moveTo(0, y)
      }
      g.stroke()
    }
    g.restore()
  }
  const classicBeam = (sx, sy, len, base, t, a, layers, dir = 1) => { g.globalCompositeOperation = 'lighter'; for (const [mul, col, al] of layers) { g.fillStyle = rgba(col, al * a); g.beginPath(); const up = [], dn = []; for (let x = 0; x <= len; x += 10) { const u = x / Math.max(1, len), taper = Math.min(1, u * 9 + .25), n = Math.sin(x * .045 - t * .05) * .08 + Math.sin(x * .13 + t * .09) * .05 + (R() - .5) * .04, hw = base * mul * taper * (1 + n) / 2; up.push([sx + x * dir, sy - hw]); dn.push([sx + x * dir, sy + hw]) } up.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let i = dn.length - 1; i >= 0; i--) g.lineTo(dn[i][0], dn[i][1]); g.closePath(); g.fill() } }
  if (!modern) E.beam = classicBeam
  E.crescent = (cx, cy, Rr, a0, a1, prog, C, a, thick) => { const end = a0 + (a1 - a0) * ease.out(cl(prog)), steps = 40; g.globalCompositeOperation = 'lighter'; for (const [mul, col, al] of [[2.4, C, .25], [1.4, C, .6], [.6, WHITE, 1]]) { g.fillStyle = rgba(col, al * a); g.beginPath(); for (let i = 0; i <= steps; i++) { const u = i / steps, ang = a0 + (end - a0) * u, w = thick * mul * Math.sin(Math.PI * u) ** .7; const x = cx + Math.cos(ang) * (Rr + w), y = cy + Math.sin(ang) * (Rr + w); i ? g.lineTo(x, y) : g.moveTo(x, y) } for (let i = steps; i >= 0; i--) { const u = i / steps, ang = a0 + (end - a0) * u, w = thick * mul * Math.sin(Math.PI * u) ** .7 * .2; g.lineTo(cx + Math.cos(ang) * (Rr - w), cy + Math.sin(ang) * (Rr - w)) } g.closePath(); g.fill() } }
  E.dragon = (path, head, C, a, t, Hs) => { g.globalCompositeOperation = 'lighter'; const N = 32; for (let i = N; i >= 0; i--) { const u = head * (i / N); if (u <= 0) continue; const [x, y] = path(u); E.orb(x, y, Hs * (.018 + .05 * (i / N)), i % 7 === 0 ? WHITE : C, a * (.5 + .5 * i / N)) } const [hx, hy] = path(head), [px, py] = path(Math.max(0, head - .02)), ang = Math.atan2(hy - py, hx - px); E.orb(hx, hy, Hs * .09, C, a); g.save(); g.translate(hx, hy); g.rotate(ang); g.strokeStyle = `rgba(255,250,220,${a})`; g.lineWidth = 5; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-10, s * 20); g.quadraticCurveTo(-50, s * 60, -90, s * 50); g.stroke(); g.beginPath(); g.moveTo(30, s * 12); g.quadraticCurveTo(70, s * 40, 120, s * 30 + Math.sin(t * .02) * 10); g.stroke() } g.fillStyle = `rgba(255,60,30,${a})`; g.beginPath(); g.arc(26, -10, 6, 0, 7); g.fill(); g.restore() }
  E.text = (txt, x, y, size, C, a, rot = 0) => { g.save(); g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(rot); g.font = `700 ${size}px Teko, Inter, sans-serif`; { const mw = g.measureText(txt).width; if (mw > W * .92) { size *= W * .92 / mw; g.font = `700 ${size}px Teko, Inter, sans-serif` } } g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = size * .08; g.strokeStyle = `rgba(0,0,0,${a})`; g.strokeText(txt, 0, 0); g.fillStyle = rgba(C, a); g.fillText(txt, 0, 0); g.restore() }
  E.step = C => { for (const r of rings) { r.r += r.v; r.v *= .985; r.a -= .02; r.lw *= .97; if (r.a > 0) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(r.C || C, r.a); g.lineWidth = r.lw; g.beginPath(); g.arc(r.x, r.y, r.r, 0, 7); g.stroke(); g.strokeStyle = `rgba(255,255,255,${r.a * .8})`; g.lineWidth = r.lw * .35; g.stroke() } } rings = rings.filter(r => r.a > 0)
    for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= p.f; p.vy *= p.f; p.l -= p.d; p.r += p.vr; if (p.l <= 0) continue
      if (p.k === 'spark') { g.globalCompositeOperation = 'lighter'; const len = Math.hypot(p.vx, p.vy) * 2.2 + 2, a = Math.atan2(p.vy, p.vx); g.strokeStyle = rgba(p.c || C, p.l); g.lineWidth = p.s; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - Math.cos(a) * len, p.y - Math.sin(a) * len); g.stroke(); g.strokeStyle = `rgba(255,255,255,${p.l * .9})`; g.lineWidth = p.s * .4; g.stroke() }
      else if (p.k === 'glow') { g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s); rg.addColorStop(0, rgba(p.c || C, .5 * p.l)); rg.addColorStop(1, rgba(p.c || C, 0)); g.fillStyle = rg; g.fillRect(p.x - p.s, p.y - p.s, p.s * 2, p.s * 2) }
      else if (p.k === 'smoke') { g.globalCompositeOperation = 'source-over'; const rg = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s); rg.addColorStop(0, `rgba(20,14,30,${.55 * p.l})`); rg.addColorStop(1, 'rgba(20,14,30,0)'); g.fillStyle = rg; g.fillRect(p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); p.s *= 1.015 }
      else if (p.k === 'rock') { g.globalCompositeOperation = 'source-over'; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = `rgba(40,32,50,${p.l})`; g.strokeStyle = rgba(p.c || C, p.l * .8); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-p.s, -p.s * .6); g.lineTo(p.s * .8, -p.s); g.lineTo(p.s, p.s * .5); g.lineTo(-p.s * .4, p.s); g.closePath(); g.fill(); g.stroke(); g.restore() }
      else if (p.k === 'petal') { g.globalCompositeOperation = 'lighter'; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = rgba(p.c || C, .8 * p.l); g.beginPath(); g.ellipse(0, 0, p.s, p.s * .4, 0, 0, 7); g.fill(); g.restore() } }
    P = P.filter(p => p.l > 0) }
  E.count = () => P.length
  return E
}

// ---------- SIGNATURES (one per Rainbow) ----------
// draw(E, t, p, a, C, ctx) during the attack phase; ctx = { cx, cy, tx, ty, W, H }
function stamp(E, x, y, width, height, alpha) {
  if (!E.avatar?.naturalWidth || width <= 0 || height <= 0) return;
  const g = E.g;
  g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = alpha;
  g.drawImage(E.avatar, x, y, width, height); g.restore()
}
// Anniversary beam: soft-edged light with a hot core, energy filaments racing along it and a rounded bow shock at the head
function glowBeam(E, ox, oy, len, h, t, a, edge, mid, core) {
  if (len <= 0 || a <= 0) return; const g = E.g, k = h * (1 + .05 * Math.sin(t * .05)), x1 = ox + len
  g.save(); g.globalCompositeOperation = 'lighter'
  const shape = (m, x0) => { const w = k * m / 2; g.beginPath(); g.moveTo(x0, oy); g.bezierCurveTo(x0 + w * .25, oy - w * .75, x0 + w * .9, oy - w, x0 + w * 1.7, oy - w); g.lineTo(x1 - w * .5, oy - w); g.bezierCurveTo(x1 + w * .5, oy - w, x1 + w * .5, oy + w, x1 - w * .5, oy + w); g.lineTo(x0 + w * 1.7, oy + w); g.bezierCurveTo(x0 + w * .9, oy + w, x0 + w * .25, oy + w * .75, x0, oy); g.closePath() }
  for (const [m, c, al, pw] of [[1.7, edge, .34, 0], [1.15, mid, .6, .2], [.62, core, .85, .34]]) { const w = k * m / 2, L = g.createLinearGradient(0, oy - w, 0, oy + w); L.addColorStop(0, rgba(c, 0)); L.addColorStop(.28 - pw * .3, rgba(c, al * .35 * a)); L.addColorStop(.5, rgba(c, al * a)); L.addColorStop(.72 + pw * .3, rgba(c, al * .35 * a)); L.addColorStop(1, rgba(c, 0)); g.fillStyle = L; shape(m, ox - k * .04); g.fill() }
  { const w = k * .15, L = g.createLinearGradient(0, oy - w, 0, oy + w); L.addColorStop(0, 'rgba(255,255,255,0)'); L.addColorStop(.5, `rgba(255,255,255,${a})`); L.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = L; shape(.3, ox); g.fill() }
  g.lineCap = 'round'
  for (let i = 0; i < 16; i++) { const v = (i * .618) % 1, y = oy + (v - .5) * k * .95, l = k * (.35 + (i % 5) * .16), x = ox + k * .5 + ((t * (1.6 + (i % 4) * .5) + i * 211) % Math.max(1, len + l)) - l; if (x > x1) continue; const xa = Math.max(ox + k * .35, x), xb = Math.min(x1, x + l); if (xb <= xa) continue; const L = g.createLinearGradient(xa, 0, xb, 0); L.addColorStop(0, rgba(core, 0)); L.addColorStop(1, rgba(i % 3 ? core : WHITE, a * .75)); g.strokeStyle = L; g.lineWidth = Math.max(1, k * (.006 + (i % 3) * .006)); g.beginPath(); g.moveTo(xa, y); g.lineTo(xb, y); g.stroke() }
  g.restore(); E.orb(ox, oy, k * .13, mid, a)
}
export const SIG = {
  gohan_beast: { col: '#b46bff', long: 1, quote: '"Special Beam Cannon!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // two fingers to the brow: violet charge crackles with gold, then a drilling helix beam pierces clean through
      const g = E.g, VIO = [190, 110, 255], sx = cx + H * .12, sy = cy - H * .16, charge = ease.out(seg(p, 0, .55)), fire = ease.out(seg(p, .55, .8))
      E.orb(sx, sy, H * (.02 + .05 * charge), VIO, a); E.orb(sx, sy, H * .02 * charge, WHITE, a)
      if (p < .6) for (let q = 0; q < 4; q++) { const ang = R() * 6.283, d = H * (.12 + R() * .1); E.bolt(sx + Math.cos(ang) * d, sy + Math.sin(ang) * d, sx, sy, R() < .5 ? GOLD : VIO, a * charge, 6, 16) }
      if (p < .55) for (let i = 0; i < 4; i++) { const ang = R() * 6.283, d = H * .25; E.add({ x: sx + Math.cos(ang) * d, y: sy + Math.sin(ang) * d, vx: -Math.cos(ang) * 8, vy: -Math.sin(ang) * 8, s: 2, d: .05, f: 1, c: VIO }) }
      if (fire > 0) { const ex = W + 60, ey = ty + (ty - sy) * ((ex - tx) / (tx - sx)), len = Math.hypot(ex - sx, ey - sy) * fire, ang = Math.atan2(ey - sy, ex - sx)
        g.save(); g.translate(sx, sy); g.rotate(ang); g.globalCompositeOperation = 'lighter'
        for (const [w, col, al] of [[H * .05, VIO, .25], [H * .022, VIO, .7], [H * .008, WHITE, 1]]) { g.fillStyle = rgba(col, al * a); g.beginPath(); g.moveTo(0, -w / 2); g.lineTo(len, -w * .3); g.lineTo(len + w, 0); g.lineTo(len, w * .3); g.lineTo(0, w / 2); g.closePath(); g.fill() }
        for (const [lw, col] of [[7, [255, 160, 40]], [3, [255, 245, 180]]]) { g.strokeStyle = rgba(col, a); g.lineWidth = lw; g.beginPath(); for (let x = 0; x <= len; x += 6) { const y = Math.sin(x * .045 - t * .04) * H * .035; x ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() }
        for (let k = 0; k < 7; k++) { const x = ((t * .9 + k * 140) % Math.max(1, len)); g.strokeStyle = rgba(GOLD, .7 * a); g.lineWidth = 2; g.beginPath(); g.ellipse(x, 0, H * .012, H * .05, 0, 0, 7); g.stroke() }
        g.restore(); E.orb(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len, H * .03, GOLD, a)
        if (fire > .6) { E.orb(tx, ty, H * .05, VIO, a); for (let i = 0; i < 5; i++) E.add({ x: tx, y: ty, vx: Math.cos(ang) * 22 + (R() - .5) * 12, vy: Math.sin(ang) * 22 + (R() - .5) * 12, s: 2.4, d: .04, c: R() < .5 ? GOLD : VIO }) } } } },
  gogeta_ssj4: { col: '#5fc8ff', long: 1, quote: '"Big Bang… KAMEHAMEHA ×100!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // palms together, a planet-sized blue sphere wreathed in crimson SSJ4 sparks, then a screen-filling beam
      const g = E.g, RED = [255, 60, 70], BLUE = [95, 200, 255], sx = cx + H * .12, sy = cy, charge = ease.out(seg(p, 0, .5)), fire = ease.out(seg(p, .5, .75))
      const R0 = H * (.04 + .16 * charge) * (fire > 0 ? 1 - .4 * fire : 1)
      if (p < .55) { for (let i = 0; i < 8; i++) { const ang = R() * 6.283, d = R0 * 4; E.add({ x: sx + Math.cos(ang) * d, y: sy + Math.sin(ang) * d, vx: -Math.cos(ang) * 12, vy: -Math.sin(ang) * 12, s: 2.4, d: .05, f: 1, c: R() < .3 ? RED : BLUE }) } for (let q = 0; q < 3; q++) E.bolt(sx + (R() - .5) * R0 * 2.4, sy + (R() - .5) * R0 * 2.4, sx + (R() - .5) * R0 * 3, sy + (R() - .5) * R0 * 3, RED, a, 6, 20); if (R() < .12) E.ring(sx, sy, R0, 9, BLUE, 6, .7) }
      E.orb(sx, sy, R0, BLUE, a)
      if (p > .3 && p < .62) E.text('×100', sx, sy - H * .32, 120 * ease.back(seg(p, .3, .42)), [255, 230, 120], a, -.08)
      if (fire > 0) { const len = (W + 60 - sx) * fire, base = H * .34
        E.beam(sx, sy, len, base, t, a, [[1.7, BLUE, .18], [1.15, BLUE, .5], [.75, [170, 235, 255], .85], [.38, WHITE, 1]])
        for (let q = 0; q < 3; q++) { const x0 = sx + R() * len; E.bolt(x0, sy + (R() < .5 ? -1 : 1) * base * .55, x0 + 160, sy + (R() - .5) * base, RED, a * .8, 7, 34) }
        if (R() < .15) E.ring(sx + R() * len, sy, base * .5, 6, WHITE, 5, .5)
        for (let i = 0; i < 6; i++) E.add({ x: sx + R() * len, y: sy + (R() - .5) * base, vx: 22, vy: (R() - .5) * 4, s: 2, d: .05, c: WHITE })
        if (fire > .7) { g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(BLUE, .18 * a); g.fillRect(0, 0, W, H) } } } },
  ulquiorra_segunda: { col: '#5dffa0', long: 1, quote: '"Lanza del Relámpago."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // a green lightning javelin condenses in his hand, he hurls it, the impact becomes a towering green explosion
      const g = E.g, GR = [90, 255, 150], form = ease.out(seg(p, 0, .5)), throwP = ease.inout(seg(p, .5, .78)), boom = seg(p, .76, 1)
      const hx = cx + H * .05, hy = cy - H * .22, L = H * .42 * form
      const sx = hx + (tx - hx) * throwP, sy = hy + (ty - hy) * throwP, ang = throwP > 0 ? Math.atan2(ty - hy, tx - hx) : -.25
      if (boom < 1 && throwP < 1) { g.save(); g.translate(sx, sy); g.rotate(ang); g.globalCompositeOperation = 'lighter'
        for (const [w, col, al] of [[H * .05, GR, .25], [H * .022, GR, .75], [H * .008, WHITE, 1]]) { g.fillStyle = rgba(col, al * a); g.beginPath(); g.moveTo(-L * .5, 0); g.lineTo(-L * .2, -w / 2); g.lineTo(L * .42, -w / 2); g.lineTo(L * .62, 0); g.lineTo(L * .42, w / 2); g.lineTo(-L * .2, w / 2); g.closePath(); g.fill() }
        g.restore(); for (let q = 0; q < 3; q++) E.bolt(sx + (R() - .5) * L * .9, sy + (R() - .5) * H * .08, sx + (R() - .5) * L * 1.2, sy + (R() - .5) * H * .16, GR, a, 6, 20)
        if (throwP > 0) for (let i = 0; i < 6; i++) E.add({ x: sx, y: sy, vx: -Math.cos(ang) * 16 + (R() - .5) * 6, vy: -Math.sin(ang) * 16 + (R() - .5) * 6, s: 2, d: .06, c: GR }) }
      if (boom > 0) { const b = ease.out(boom), RR = H * (.08 + .45 * b)
        g.globalCompositeOperation = 'lighter'; const dome = g.createRadialGradient(tx, ty, 0, tx, ty, RR); dome.addColorStop(0, rgba(WHITE, a)); dome.addColorStop(.35, rgba(GR, .8 * a)); dome.addColorStop(1, rgba(GR, 0)); g.fillStyle = dome; g.beginPath(); g.arc(tx, ty, RR, 0, 7); g.fill()
        g.fillStyle = rgba(GR, .45 * a); g.fillRect(tx - RR * .12, 0, RR * .24, ty)
        for (let q = 0; q < 3; q++) E.bolt(tx, ty, tx + (R() - .5) * RR * 2.4, ty + (R() - .5) * RR * 2, GR, a, 8, 30)
        if (R() < .3) E.ring(tx, ty, RR * .5, 14, GR, 10, .8) } } },
  grimmjow_sexta: { col: '#4fd8ff', long: 1, quote: '"Gran Rey Cero!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // a drop of his own blood ignites the cero; a blue sphere ringed in crimson fires a spiralling, roaring blast
      const g = E.g, BL = [80, 210, 255], RED = [255, 40, 60], sx = cx + H * .14, sy = cy - H * .02, drip = seg(p, 0, .18), charge = ease.out(seg(p, .15, .55)), fire = ease.out(seg(p, .55, .8))
      if (drip < 1) { g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba(RED, a); g.beginPath(); g.ellipse(sx, sy - H * .2 + H * .2 * drip, 7, 11, 0, 0, 7); g.fill() }
      const R0 = H * (.02 + .11 * charge); E.orb(sx, sy, R0, BL, a)
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(RED, .9 * a); g.lineWidth = 5; g.beginPath(); g.ellipse(sx, sy, R0 * 1.6, R0 * .55, t * .004, 0, 7); g.stroke(); g.beginPath(); g.ellipse(sx, sy, R0 * 1.6, R0 * .55, -t * .004 + 1, 0, 7); g.stroke()
      if (p < .55) for (let i = 0; i < 6; i++) { const ang = R() * 6.283, d = R0 * 4; E.add({ x: sx + Math.cos(ang) * d, y: sy + Math.sin(ang) * d, vx: -Math.cos(ang) * 10, vy: -Math.sin(ang) * 10, s: 2, d: .05, f: 1, c: R() < .3 ? RED : BL }) }
      if (fire > 0) { const len = (W + 60 - sx) * fire, base = H * .2
        E.beam(sx, sy, len, base, t, a, [[1.8, BL, .2], [1.15, BL, .55], [.6, [200, 245, 255], .9], [.28, WHITE, 1]])
        for (const ph of [0, Math.PI]) { g.strokeStyle = rgba(RED, a); g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= len; x += 8) { const y = sy + Math.sin(x * .03 - t * .035 + ph) * base * .55; x ? g.lineTo(sx + x, y) : g.moveTo(sx, y) } g.stroke() }
        for (let i = 0; i < 5; i++) E.add({ x: sx + R() * len, y: sy + (R() - .5) * base, vx: 20, vy: (R() - .5) * 6, s: 2, d: .05, c: R() < .4 ? RED : WHITE }) } } },
  ichigo_vasto_lorde: { col: '#ff2a3a', long: 1, quote: '"……"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // the Hollow lowers its horns; a black-cored cero swells between them and erupts with black lightning
      const g = E.g, RED = [255, 30, 50], DK = [10, 0, 6], sx = cx + H * .06, sy = cy - H * .2, charge = ease.out(seg(p, 0, .55)), fire = ease.out(seg(p, .55, .78))
      g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(20,0,6,${.4 * charge * a})`; g.fillRect(0, 0, W, H)
      const R0 = H * (.02 + .1 * charge)
      E.orb(sx, sy, R0 * 1.3, RED, a); g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba(DK, a); g.beginPath(); g.arc(sx, sy, R0 * .7, 0, 7); g.fill(); g.strokeStyle = rgba(RED, a); g.lineWidth = 3; g.stroke()
      if (p < .6) { for (let i = 0; i < 6; i++) { const ang = R() * 6.283, d = R0 * 4; E.add({ x: sx + Math.cos(ang) * d, y: sy + Math.sin(ang) * d, vx: -Math.cos(ang) * 9, vy: -Math.sin(ang) * 9, s: 2, d: .05, f: 1, c: RED }) } if (R() < .4) E.bolt(sx, sy, sx + (R() - .5) * 300, sy + (R() - .5) * 260, [30, 0, 10], a, 7, 30) }
      if (fire > 0) { const ex = W + 60, ang = Math.atan2(ty - sy, tx - sx), len = (ex - sx) / Math.cos(ang) * fire, base = H * .22
        g.save(); g.translate(sx, sy); g.rotate(ang); E.beam(0, 0, len, base, t, a, [[1.8, RED, .25], [1.2, RED, .7]]); g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba(DK, .92 * a); g.beginPath(); for (let x = 0; x <= len; x += 12) g.lineTo(x, -base * .32 * Math.min(1, x / 60 + .3) * (1 + Math.sin(x * .05 - t * .05) * .1)); for (let x = len; x >= 0; x -= 12) g.lineTo(x, base * .32 * Math.min(1, x / 60 + .3)); g.closePath(); g.fill(); g.restore()
        for (let q = 0; q < 2; q++) { const u = R(); E.bolt(sx + (tx - sx) * u, sy + (ty - sy) * u, sx + (tx - sx) * u + 120, sy + (ty - sy) * u + (R() - .5) * 200, [40, 0, 10], a, 6, 24) } } } },
  sukuna_final: { clearTitle: true, col: '#ff2a40', long: 1, quote: '"Domain Expansion… Malevolent Shrine."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) {
      // 1) hand sign + 伏魔御廚子 brushed in; 2) the world floods red-black, the shrine of skulls rises with burning eyes;
      // 3) Dismantle (解) and Cleave (捌) carve hundreds of cuts that stay open and bleed light; 4) the World-Cutting Slash
      // tears the whole screen apart along a diagonal seam.
      const g = E.g, RED = [255, 30, 50], BLOOD = [120, 0, 16], open = ease.out(seg(p, 0, .22)), rise = ease.out(seg(p, .12, .45)), shred = seg(p, .4, .8), cut = ease.inout(seg(p, .8, .97))
      // domain flood: dark red sky, blood sea with ripples
      g.globalCompositeOperation = 'source-over'; const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, `rgba(10,0,4,${.9 * open * a})`); sky.addColorStop(.7, `rgba(70,0,12,${.85 * open * a})`); sky.addColorStop(1, `rgba(140,0,20,${.9 * open * a})`); g.fillStyle = sky; g.fillRect(0, 0, W, H)
      const sea = H * .78; g.fillStyle = rgba(BLOOD, .95 * open * a); g.fillRect(0, sea, W, H - sea)
      g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 6; k++) { const rr = ((t * .08 + k * 90) % 540); g.strokeStyle = rgba(RED, .25 * open * a * (1 - rr / 540)); g.lineWidth = 2; g.beginPath(); g.ellipse(W * .5, sea + 20, rr * 1.6, rr * .18, 0, 0, 7); g.stroke() }
      // brushed domain name
      if (open > 0 && cut === 0) E.text('伏魔御廚子', W * .5, H * .16, 64 * open, [255, 220, 220], open * a * (1 - shred))
      // the shrine: three curved roofs, skull ribbon, a gaping toothed mouth gate, horns, burning eyes
      const bx = W * .5, s = H * .62, by = sea + 6 + s * .6 * (1 - rise)
      g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(8,0,4,${a})`; g.strokeStyle = rgba(RED, .6 * a * rise); g.lineWidth = 2
      const roof = (y, w) => { g.beginPath(); g.moveTo(bx - w, y); g.quadraticCurveTo(bx - w * .5, y - s * .05, bx, y - s * .12); g.quadraticCurveTo(bx + w * .5, y - s * .05, bx + w, y); g.lineTo(bx + w * .78, y + s * .05); g.lineTo(bx - w * .78, y + s * .05); g.closePath(); g.fill(); g.stroke() }
      g.fillRect(bx - s * .3, by - s * .5, s * .6, s * .5); roof(by - s * .5, s * .48); g.fillRect(bx - s * .2, by - s * .78, s * .4, s * .3); roof(by - s * .78, s * .36); g.fillRect(bx - s * .12, by - s * .98, s * .24, s * .22); roof(by - s * .98, s * .24)
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(bx + sd * s * .1, by - s * 1.08); g.quadraticCurveTo(bx + sd * s * .3, by - s * 1.3, bx + sd * s * .2, by - s * 1.42); g.quadraticCurveTo(bx + sd * s * .2, by - s * 1.2, bx + sd * s * .04, by - s * 1.08); g.fill(); g.stroke() }
      // skulls row
      g.fillStyle = `rgba(230,210,200,${.85 * a * rise})`; for (let i = 0; i < 9; i++) { const x = bx - s * .28 + i * s * .07, y = by - s * .46; g.beginPath(); g.arc(x, y, s * .022, 0, 7); g.fill(); g.fillStyle = `rgba(10,0,4,${a})`; g.fillRect(x - s * .012, y, s * .008, s * .008); g.fillRect(x + s * .004, y, s * .008, s * .008); g.fillStyle = `rgba(230,210,200,${.85 * a * rise})` }
      // mouth gate with teeth
      g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.ellipse(bx, by - s * .14, s * .16, s * .12, 0, 0, 7); g.fill(); g.fillStyle = `rgba(240,230,220,${a * rise})`; for (let i = 0; i < 8; i++) { const x = bx - s * .13 + i * s * .037; g.beginPath(); g.moveTo(x, by - s * .24); g.lineTo(x + s * .018, by - s * .18); g.lineTo(x + s * .036, by - s * .24); g.fill(); g.beginPath(); g.moveTo(x, by - s * .03); g.lineTo(x + s * .018, by - s * .09); g.lineTo(x + s * .036, by - s * .03); g.fill() }
      // burning eyes
      for (const sd of [-1, 1]) E.orb(bx + sd * s * .07, by - s * .62, s * .025 * (1 + Math.sin(t * .02) * .2), RED, a * rise)
      // Dismantle / Cleave: thousands of cuts that stay open and glow
      const cuts = this._cuts || (this._cuts = []); if (p < .05) cuts.length = 0
      if (shred > 0 && shred < 1) { for (let i = 0; i < 4; i++) { const x = R() * W, y = R() * sea, L = 60 + R() * 260, ang = (R() - .5) * 2.6; cuts.push([x, y, x + Math.cos(ang) * L, y + Math.sin(ang) * L]) } if (R() < .25) E.text(R() < .5 ? '解' : '捌', tx + (R() - .5) * 220, ty + (R() - .5) * 200, 90, [255, 240, 240], a, (R() - .5) * .4) }
      g.globalCompositeOperation = 'lighter'; for (const [x1, y1, x2, y2] of cuts.slice(-160)) { g.strokeStyle = rgba(RED, .5 * a); g.lineWidth = 4; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = `rgba(255,240,240,${.9 * a})`; g.lineWidth = 1.2; g.stroke() }
      if (shred > 0 && shred < 1) for (let i = 0; i < 4; i++) E.add({ x: tx + (R() - .5) * 200, y: ty + (R() - .5) * 240, vx: (R() - .5) * 20, vy: (R() - .5) * 20, s: 2.5, d: .05, c: RED })
      // World-Cutting Slash: the screen is torn open along a seam; the void inside glows
      if (cut > 0) { const x0 = -60, y0 = H * .05, x1 = W + 60, y1 = H * .95, ex = x0 + (x1 - x0) * cut, ey = y0 + (y1 - y0) * cut, nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny), gap = H * .06 * cut
        g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.moveTo(x0 + nx / nl * gap, y0 + ny / nl * gap); g.lineTo(ex + nx / nl * gap, ey + ny / nl * gap); g.lineTo(ex - nx / nl * gap, ey - ny / nl * gap); g.lineTo(x0 - nx / nl * gap, y0 - ny / nl * gap); g.closePath(); g.fill()
        g.globalCompositeOperation = 'lighter'; for (const sd of [-1, 1]) for (const [lw, col] of [[14, RED], [3, WHITE]]) { g.strokeStyle = rgba(col, a); g.lineWidth = lw; g.beginPath(); g.moveTo(x0 + sd * nx / nl * gap, y0 + sd * ny / nl * gap); g.lineTo(ex + sd * nx / nl * gap, ey + sd * ny / nl * gap); g.stroke() }
        E.orb(ex, ey, H * .05, WHITE, a); if (cut > .5) E.text('世界を断つ斬撃', W * .5, H * .86, 58, WHITE, a, 0) } } },
  madara_susanoo: { clearTitle: true, col: '#4f9dff', long: 1, quote: '"Wake up to reality."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) {
      // blue chakra flames pour up, condense into a skeleton, then armour, the tengu mask with crescent horns and burning eyes,
      // four arms and wings; it draws twin katana, and a cross-cut splits the ground open in a glowing fissure.
      const g = E.g, BL = [80, 160, 255], PALE = [190, 225, 255], f1 = seg(p, 0, .2), f2 = ease.out(seg(p, .15, .42)), f3 = ease.out(seg(p, .35, .6)), draw2 = ease.out(seg(p, .55, .68)), swing = ease.inout(seg(p, .68, .92)), split = seg(p, .85, 1)
      const ox = W * .34, oy = H * .95, S = H * .78
      g.globalCompositeOperation = 'lighter'
      // chakra flames rising over the whole silhouette
      for (let i = 0; i < 14; i++) E.add({ k: 'glow', x: ox + (R() - .5) * S * (.3 + f3 * .9), y: oy - R() * S * .2 * (1 + f2 * 3), vx: (R() - .5) * 1.5, vy: -3 - R() * 4, s: 26 + R() * 40, d: .03, f: .99, c: R() < .7 ? BL : PALE })
      const glowFill = (al) => { const gr = g.createLinearGradient(0, oy - S, 0, oy); gr.addColorStop(0, rgba(PALE, al * a)); gr.addColorStop(.5, rgba(BL, al * .8 * a)); gr.addColorStop(1, rgba(BL, al * .15 * a)); return gr }
      // skeleton: spine + ribs + skull
      if (f1 > 0) { g.strokeStyle = rgba(PALE, .7 * a * f1); g.lineWidth = 7; g.beginPath(); g.moveTo(ox, oy - S * .2); g.lineTo(ox, oy - S * .74); g.stroke(); for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(ox, oy - S * (.34 + k * .06), S * (.2 - k * .015), S * .04, 0, Math.PI * 1.05, -Math.PI * .05); g.stroke() } }
      // armour: shoulders, chest plates, four arms, wings
      if (f2 > 0) { g.fillStyle = glowFill(.4 * f2); g.strokeStyle = rgba(PALE, .7 * a * f2); g.lineWidth = 2
        g.beginPath(); g.moveTo(ox - S * .34, oy - S * .2); g.lineTo(ox - S * .38, oy - S * .62); g.lineTo(ox - S * .16, oy - S * .7); g.lineTo(ox + S * .16, oy - S * .7); g.lineTo(ox + S * .38, oy - S * .62); g.lineTo(ox + S * .34, oy - S * .2); g.closePath(); g.fill(); g.stroke()
        for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(ox - S * .28, oy - S * (.55 - k * .1)); g.lineTo(ox + S * .28, oy - S * (.55 - k * .1)); g.stroke() }
        for (const [sd, yy, rot] of [[-1, .6, -.5], [1, .6, .5], [-1, .45, -.9], [1, .45, .9]]) { g.save(); g.translate(ox + sd * S * .36, oy - S * yy); g.rotate(rot); g.fillStyle = glowFill(.3 * f2); g.fillRect(-S * .04, 0, S * .08, S * .3); g.strokeRect(-S * .04, 0, S * .08, S * .3); g.restore() } }
      if (f3 > 0) { for (const sd of [-1, 1]) { g.fillStyle = glowFill(.25 * f3); g.beginPath(); g.moveTo(ox + sd * S * .3, oy - S * .64); for (let k = 0; k < 5; k++) { const fx = ox + sd * S * (.5 + k * .1), fy = oy - S * (.95 - k * .1); g.quadraticCurveTo(fx - sd * S * .05, fy - S * .05, fx, fy) } g.lineTo(ox + sd * S * .4, oy - S * .4); g.closePath(); g.fill() }
        // tengu head: helm, crescent horns, long nose, burning eyes
        const hy = oy - S * .84; g.fillStyle = glowFill(.55 * f3); g.beginPath(); g.ellipse(ox, hy, S * .1, S * .12, 0, 0, 7); g.fill(); g.stroke()
        g.strokeStyle = rgba(PALE, .9 * a * f3); g.lineWidth = 6; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(ox + sd * S * .06, hy - S * .08); g.quadraticCurveTo(ox + sd * S * .22, hy - S * .2, ox + sd * S * .14, hy - S * .3); g.stroke() }
        g.fillStyle = rgba(PALE, .8 * a * f3); g.beginPath(); g.moveTo(ox - S * .02, hy); g.lineTo(ox + S * .13, hy + S * .03); g.lineTo(ox - S * .01, hy + S * .05); g.closePath(); g.fill()
        for (const sd of [-1, 1]) { E.orb(ox + sd * S * .045, hy - S * .02, S * .016, [255, 255, 255], a * f3); E.orb(ox + sd * S * .045, hy - S * .02, S * .03, [255, 60, 60], .5 * a * f3) } }
      // twin katana: drawn, then a cross-cut sweeps the target
      if (draw2 > 0) { const bladeL = S * .85
        const blade = (bx, by, ang) => { g.save(); g.translate(bx, by); g.rotate(ang); g.fillStyle = rgba(BL, .6 * a); g.fillRect(0, -S * .022, bladeL, S * .044); g.fillStyle = rgba(WHITE, a); g.fillRect(bladeL * .1, -S * .007, bladeL * .9, S * .014); g.restore() }
        const A1 = -1.9 + 2.6 * swing, A2 = -1.2 + 2.6 * swing * .9
        blade(ox + S * .36, oy - S * .5, A1 * draw2); blade(ox - S * .3, oy - S * .55, (A2 - .4) * draw2)
        if (swing > 0) { E.crescent(ox + S * .36, oy - S * .5, S * .85, -1.9, .7, swing, BL, a, H * .05); E.crescent(ox - S * .3, oy - S * .55, S * .85, -1.6, 1, Math.max(0, swing - .15), PALE, a * .9, H * .04) } }
      // the ground splits in a glowing fissure under the target
      if (split > 0) { const gy = H * .76, L = W * .5 * ease.out(split); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.moveTo(tx - L, gy); for (let x = -L; x <= L; x += 20) g.lineTo(tx + x, gy - 8 - Math.abs(Math.sin(x * .05)) * 10); for (let x = L; x >= -L; x -= 20) g.lineTo(tx + x, gy + 8 + Math.abs(Math.sin(x * .07)) * 14); g.closePath(); g.fill(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(BL, a); g.lineWidth = 4; g.stroke(); for (let i = 0; i < 5; i++) E.add({ k: 'glow', x: tx + (R() - .5) * L * 2, y: gy, vx: 0, vy: -5 - R() * 5, s: 30, d: .04, c: BL }) } } },
  gojo_is_back: { clearTitle: true, col: '#a85cff', long: 1, quote: '"Imaginary Technique: Purple."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) {
      // the Six Eyes open; Lapse: Blue drags the world inward, Reversal: Red blasts it outward; he brings them together
      // and imaginary mass is born — a purple sphere that erases a clean channel through everything, leaving void behind.
      const g = E.g, RED = [255, 50, 60], BLUE = [60, 140, 255], PUR = [180, 90, 255], eye = ease.out(seg(p, 0, .14)) * (1 - seg(p, .16, .26)), blue = ease.out(seg(p, .14, .38)), red = ease.out(seg(p, .3, .52)), fuse = ease.out(seg(p, .5, .64)), fire = ease.inout(seg(p, .66, .96))
      const mx = cx + H * .22, my = cy - H * .04
      // 1) Six Eyes close-up: a glowing blue iris filling the middle of the screen
      if (eye > 0) { g.save(); g.translate(W * .5, H * .46); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(0,0,0,${.6 * eye * a})`; g.fillRect(-W, -H, W * 2, H * 2)
        const R0 = H * .2 * eye; const ir = g.createRadialGradient(0, 0, R0 * .1, 0, 0, R0); ir.addColorStop(0, `rgba(230,250,255,${a})`); ir.addColorStop(.25, `rgba(120,210,255,${a})`); ir.addColorStop(.75, `rgba(40,110,255,${a})`); ir.addColorStop(1, 'rgba(10,30,90,0)'); g.fillStyle = ir; g.beginPath(); g.arc(0, 0, R0, 0, 7); g.fill()
        g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(200,240,255,${.5 * a})`; g.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const an = i / 40 * 6.283; g.beginPath(); g.moveTo(Math.cos(an) * R0 * .2, Math.sin(an) * R0 * .2); g.lineTo(Math.cos(an) * R0 * .95, Math.sin(an) * R0 * .95); g.stroke() } g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.arc(0, 0, R0 * .18, 0, 7); g.fill(); g.restore() }
      // 2) Blue: a gravity well that drags debris and light inward
      const bxp = mx - H * .22, byp = my
      if (blue > 0 && fuse < 1) { const s = 1 - fuse; E.orb(bxp + (mx - bxp) * fuse, byp, H * .055 * blue, BLUE, a); for (let i = 0; i < 7; i++) { const an = R() * 6.283, d = H * (.2 + R() * .25); E.add({ x: bxp + Math.cos(an) * d, y: byp + Math.sin(an) * d, vx: -Math.cos(an + .6) * 12, vy: -Math.sin(an + .6) * 12, s: 2, d: .04, f: 1, c: BLUE }) } if (R() < .3) E.add({ k: 'rock', x: bxp + (R() - .5) * H * .5, y: byp + H * .25, vx: (R() - .5) * 2, vy: -6, g: 0, s: 6 + R() * 8, d: .02, vr: .2, c: BLUE })
        if (blue < 1 && p < .38) E.text('術式順転「蒼」', bxp, byp - H * .17, 40, [160, 210, 255], a * s) }
      // 3) Red: a repulsion burst that throws everything outward
      const rxp = mx + H * .22, ryp = my
      if (red > 0 && fuse < 1) { E.orb(rxp + (mx - rxp) * fuse, ryp, H * .055 * red, RED, a); for (let i = 0; i < 6; i++) { const an = R() * 6.283; E.add({ x: rxp, y: ryp, vx: Math.cos(an) * 16, vy: Math.sin(an) * 16, s: 2, d: .05, c: RED }) } if (R() < .2) E.ring(rxp, ryp, 10, 12, RED, 6, .6)
        if (red < 1 && p < .52) E.text('術式反転「赫」', rxp, ryp - H * .17, 40, [255, 170, 170], a) }
      // 4) collision + birth of imaginary mass
      if (fuse > 0) { if (fuse < 1 && R() < .5) { E.ring(mx, my, H * .05, 16, PUR, 10, .9); E.bolt(mx - H * .06, my, mx + H * .06, my, WHITE, a, 6, 30) }
        const RR = H * (.05 + .09 * fuse), px = mx + (W + 260 - mx) * fire, py = my + (ty - my) * fire * .5
        // erased channel: pure black with sharp purple edges and particles disintegrating off it
        if (fire > 0) { g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.moveTo(mx, my - RR * .9); g.lineTo(px, py - RR); g.lineTo(px, py + RR); g.lineTo(mx, my + RR * .9); g.closePath(); g.fill()
          g.globalCompositeOperation = 'lighter'; for (const sd of [-1, 1]) for (const [lw, col] of [[10, PUR], [2, WHITE]]) { g.strokeStyle = rgba(col, a); g.lineWidth = lw; g.beginPath(); g.moveTo(mx, my + sd * RR * .9); g.lineTo(px, py + sd * RR); g.stroke() }
          for (let i = 0; i < 8; i++) { const u = R(), x = mx + (px - mx) * u, y = my + (py - my) * u + (R() < .5 ? -1 : 1) * RR; E.add({ x, y, vx: (R() - .5) * 3, vy: (y < my ? -1 : 1) * (2 + R() * 4), s: 2, d: .03, c: R() < .5 ? PUR : WHITE }) } }
        E.orb(px, py, RR * 1.25, PUR, a); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(0,0,0,${.9 * a})`; g.beginPath(); g.arc(px, py, RR * .6, 0, 7); g.fill(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(PUR, a); g.lineWidth = 3; g.beginPath(); g.arc(px, py, RR * .6, 0, 7); g.stroke()
        for (let k = 0; k < 3; k++) { g.strokeStyle = rgba(k % 2 ? RED : BLUE, .6 * a); g.lineWidth = 2; g.beginPath(); g.ellipse(px, py, RR * 1.1, RR * .35, t * .006 + k * 1.05, 0, 7); g.stroke() }
        if (fuse > .3 && fire < .5) E.text('虚式「茈」', W * .5, H * .2, 96, [220, 180, 255], a, 0) } } },

  // ===== AUT Next · Saiyan Saga signatures (card-driven: the card itself performs the move) =====
  goku_ss: { col: '#58b8ff', long: 1, clearTitle: true, quote: '"Ka… me… ha… me…"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) {
      const PW = Math.min(H * .56, W * .42), hx = cx + PW * .24, hy = cy - PW * .02, BL = [90, 190, 255], charge = ease.out(seg(p, 0, .5)), fire = ease.out(seg(p, .5, .72))
      const words = ['KA…', 'ME…', 'HA…', 'ME…'], wi = Math.min(3, Math.floor(p / .125))
      if (p < .5) { E.text(words[wi], W * .5, H * .2, 90 + wi * 14, WHITE, a, -.04); for (let i = 0; i < 7; i++) { const an = R() * 6.283, d = H * (.14 + R() * .12); E.add({ x: hx + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 9, vy: -Math.sin(an) * 9, s: 2.2, d: .05, f: 1, c: BL }) } if (R() < .1) E.ring(hx, hy, H * .03, 7, BL, 5, .7) }
      else if (p < .62) E.text('HA!!!', W * .5, H * .2, 150 * ease.back(seg(p, .5, .58)), [180, 230, 255], a, -.06)
      E.orb(hx, hy, H * (.015 + .07 * charge) * (fire > 0 ? 1.4 : 1), BL, a)
      if (fire > 0) { const len = (W + 60 - hx) * fire; E.beam(hx, hy, len, H * .22, t, a, [[1.8, BL, .2], [1.2, BL, .55], [.75, [190, 235, 255], .9], [.36, WHITE, 1]]); for (let i = 0; i < 6; i++) E.add({ x: hx + R() * len, y: hy + (R() - .5) * H * .2, vx: 22, vy: (R() - .5) * 4, s: 2, d: .05, c: WHITE }); if (R() < .1) E.ring(hx + R() * len, hy, H * .1, 6, WHITE, 4, .5) } } },
  goku_ss_x4: { col: '#ff4038', long: 1, clearTitle: true, quote: '"KAIOKEN… TIMES FOUR!!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) {
      const PW = Math.min(H * .56, W * .42), hx = cx + PW * .24, hy = cy - PW * .02, RED = [255, 50, 40], BL = [90, 190, 255], charge = ease.out(seg(p, 0, .5)), fire = ease.out(seg(p, .5, .72))
      E.aura(cx, cy + PW * .05, PW * .8, PW * 1.1, RED, t, a * (.6 + .4 * charge))
      if (p < .5) { E.text(p < .25 ? 'KAIOKEN…' : 'TIMES FOUR!!', W * .5, H * .2, p < .25 ? 90 : 110, p < .25 ? WHITE : [255, 120, 110], a, -.05); for (let i = 0; i < 8; i++) { const an = R() * 6.283, d = H * (.15 + R() * .14); E.add({ x: hx + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 11, vy: -Math.sin(an) * 11, s: 2.4, d: .05, f: 1, c: R() < .5 ? RED : BL }) } for (let q = 0; q < 2; q++) E.bolt(hx + (R() - .5) * 200, hy + (R() - .5) * 200, hx, hy, RED, a * charge, 6, 18) }
      else if (p < .62) E.text('×4!!', W * .5, H * .2, 170 * ease.back(seg(p, .5, .58)), [255, 110, 100], a, -.06)
      E.orb(hx, hy, H * (.02 + .09 * charge) * (fire > 0 ? 1.45 : 1), BL, a); E.orb(hx, hy, H * .05 * charge, RED, .6 * a)
      if (fire > 0) { const len = (W + 60 - hx) * fire; E.beam(hx, hy, len, H * .3, t, a, [[1.8, RED, .3], [1.25, [255, 90, 80], .5], [.8, BL, .85], [.38, WHITE, 1]]); for (let q = 0; q < 3; q++) { const x0 = hx + R() * len; E.bolt(x0, hy + (R() < .5 ? -1 : 1) * H * .16, x0 + 150, hy + (R() - .5) * H * .3, RED, a, 7, 30) } if (fire > .7) { E.g.globalCompositeOperation = 'lighter'; E.g.fillStyle = 'rgba(255,60,40,.12)'; E.g.fillRect(0, 0, W, H) } } } },
  vegeta_ss: { col: '#a46bff', long: 1, clearTitle: true, quote: '"Galick… GUN!!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) {
      const PW = Math.min(H * .56, W * .42), hx = cx + PW * .2, hy = cy - PW * .04, VIO = [170, 100, 255], PINK = [255, 120, 230], charge = ease.out(seg(p, 0, .52)), fire = ease.out(seg(p, .52, .74))
      if (p < .52) { E.text('GALICK…', W * .5, H * .2, 100, [220, 190, 255], a, -.04); for (let q = 0; q < 3; q++) E.bolt(hx + (R() - .5) * H * .3, hy + (R() - .5) * H * .3, hx, hy, R() < .5 ? VIO : PINK, a * charge, 6, 20); for (let i = 0; i < 6; i++) { const an = R() * 6.283, d = H * .2; E.add({ x: hx + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 9, vy: -Math.sin(an) * 9, s: 2, d: .05, f: 1, c: VIO }) } }
      else if (p < .64) E.text('GUN!!!', W * .5, H * .2, 160 * ease.back(seg(p, .52, .6)), [230, 170, 255], a, -.06)
      E.orb(hx, hy, H * (.02 + .08 * charge) * (fire > 0 ? 1.3 : 1), VIO, a)
      if (fire > 0) { const len = (W + 60 - hx) * fire; E.beam(hx, hy, len, H * .24, t, a, [[1.8, VIO, .22], [1.2, VIO, .6], [.7, PINK, .8], [.32, WHITE, 1]]); for (let q = 0; q < 4; q++) { const x0 = hx + R() * len; E.bolt(x0, hy + (R() < .5 ? -1 : 1) * H * .13, x0 + 140, hy + (R() - .5) * H * .26, [235, 200, 255], a, 7, 28) } for (let i = 0; i < 5; i++) E.add({ x: hx + R() * len, y: hy + (R() - .5) * H * .2, vx: 20, vy: (R() - .5) * 6, s: 2, d: .05, c: PINK }) } } },
  piccolo_ss: { col: '#c07bff', long: 1, clearTitle: true, quote: '"Special… Beam… CANNON!"',
    draw(E, t, p, a, C, ctx) { SIG.gohan_beast.draw.call(this, E, t, p, a, C, { ...ctx, cy: ctx.cy - Math.min(ctx.H * .56, ctx.W * .42) * .12 }); if (p > .55 && p < .9) E.text('UNDODGEABLE', ctx.W * .5, ctx.H * .85, 54, [255, 220, 120], a, 0) } },
  gohan_father_son: { col: '#ffd23a', long: 1, spirit: 'atg/C_0883540cc3a0f215aacd6e59f57f9901.jpg', quote: '"Now, Gohan… let it all out!"',
    draw(E, t, p, a, C, { cx, cy, W, H }) { const sx = cx + H * .1, sy = cy - H * .02, ex = W + 40
      const push = p < .45 ? -.12 * ease.out(p / .45) : p < .72 ? -.12 + Math.sin(p * 60) * .015 : -.12 + 1.3 * ease.inout(seg(p, .72, 1)), mx = Math.min(ex, W * .62 + push * W)
      const base = H * (p > .72 ? .2 : .15)
      E.beam(sx, sy, mx - sx, base, t, a, [[1.9, GOLD, .2], [1.25, [95, 208, 255], .5], [.8, [140, 230, 255], .85], [.4, WHITE, 1]])
      if (mx < ex) E.beam(ex, sy, ex - mx, H * .14 * (p > .72 ? 1 - seg(p, .72, .95) : 1), t, a, [[1.7, [255, 80, 200], .25], [1.1, [255, 120, 220], .6], [.45, [255, 240, 250], 1]], -1)
      E.orb(mx, sy, H * (.12 + Math.sin(t * .05) * .02) * (p > .72 ? 1.4 : 1), [255, 230, 160], a)
      for (let i = 0; i < 8; i++) { const ang = R() * 6.283, v = 12 + R() * 18; E.add({ x: mx, y: sy, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, s: 2.2, d: .04, c: R() < .5 ? GOLD : [255, 120, 220] }) }
      if (R() < .4) E.bolt(mx, sy, mx + (R() - .5) * 300, sy + (R() - .5) * 300, [255, 220, 120], a, 8, 30)
      E.orb(sx, sy, base * .55, [140, 220, 255], a) } },
  goku_mui: { col: '#cfe6ff', long: 1, quote: '"…"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Silver Dragon Flash: afterimage flickers, then a silver dragon tears through
      if (p < .35) { for (let i = 0; i < 3; i++) { const x = tx + (R() - .5) * W * .35, y = ty + (R() - .5) * H * .4; E.orb(x, y, 18, C, a); E.ring(x, y, 4, 6, C, 3, .6) } E.text('SWOOSH', tx + (R() - .5) * 200, ty - H * .25, 40, WHITE, .5 * a, -.1) }
      const head = ease.inout(seg(p, .3, .95)), path = u => [cx + (tx + 80 - cx) * u, cy + Math.sin(u * 8 + t * .004) * H * .22 * Math.sin(u * Math.PI)]
      E.dragon(path, head, [210, 230, 255], a, t, H)
      for (let i = 0; i < 6; i++) { const [x, y] = path(R() * head); E.add({ x, y, vx: (R() - .5) * 8, vy: -2 - R() * 4, s: 2, d: .03, c: WHITE }) } } },
  // ---- Seven Stars Mythics ----
  nx_great_ape_vegeta: { col: '#c98bff', long: 1, clearTitle: true, quote: '"Look at the moon, Kakarot."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // the ape rears back, then a mouth cannon takes the whole screen
      const VIO = [190, 130, 255], MOON = [240, 235, 255], jaw = ease.out(seg(p, 0, .48)), fire = ease.out(seg(p, .48, .8))
      // the moon behind him, swelling as he winds up
      E.orb(W * .18, H * .2, H * (.07 + .05 * jaw), MOON, a * .8)
      if (p < .48) { E.text(p < .24 ? 'TEN TIMES…' : 'THE POWER!!', W * .5, H * .2, p < .24 ? 90 : 120, p < .24 ? WHITE : [230, 200, 255], a, -.05)
        for (let i = 0; i < 9; i++) { const an = R() * 6.283, d = H * (.16 + R() * .16); E.add({ x: cx + Math.cos(an) * d, y: cy + Math.sin(an) * d, vx: -Math.cos(an) * 10, vy: -Math.sin(an) * 10, s: 2.6, d: .045, f: 1, c: R() < .4 ? MOON : VIO }) }
        E.aura(cx, cy + H * .06, H * .5, H * .7, VIO, t, a * jaw)
        for (let q = 0; q < 2; q++) E.bolt(cx + (R() - .5) * 240, cy + (R() - .5) * 240, cx, cy, VIO, a * jaw, 6, 22) }
      else if (p < .6) E.text('BURST!!', W * .5, H * .2, 170 * ease.back(seg(p, .48, .57)), [235, 195, 255], a, -.06)
      E.orb(cx, cy, H * (.03 + .1 * jaw) * (fire > 0 ? 1.5 : 1), VIO, a)
      // no narrow core: this one is a wall, which is the point of it hitting the whole team
      if (fire > 0) { const len = (W + 80 - cx) * fire
        // wide, but the white core stays thin: a solid wall buries the card art, and the card is
        // the thing being looked at
        E.beam(cx, cy, len, H * .3, t, a, [[2.1, VIO, .18], [1.3, VIO, .42], [.7, [225, 190, 255], .6], [.2, WHITE, .85]])
        for (let i = 0; i < 9; i++) E.add({ x: cx + R() * len, y: cy + (R() - .5) * H * .34, vx: 24, vy: (R() - .5) * 7, s: 2.4, d: .045, c: R() < .4 ? WHITE : VIO })
        if (R() < .3) E.ring(cx + R() * len, cy, H * .18, 8, MOON, 5, .5) } } },

  nx_golden_frieza: { col: '#ffd23a', long: 1, clearTitle: true, quote: '"Do you like it? My golden form."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // a golden glow builds on one finger, then he becomes the comet himself
      const GLD = [255, 205, 50], HOT = [255, 250, 215], PUR = [170, 90, 255], glow = ease.out(seg(p, 0, .5)), dash = ease.inout(seg(p, .5, .82)), hit = seg(p, .82, 1)
      if (p < .5) { E.text(p < .25 ? 'GOLDEN…' : 'FRIEZA.', W * .5, H * .18, p < .25 ? 96 : 130, p < .25 ? [255, 235, 160] : GLD, a, -.04)
        E.aura(cx, cy + H * .06, H * .42, H * .66, GLD, t, a * glow)
        for (let i = 0; i < 8; i++) { const an = R() * 6.283, d = H * (.14 + R() * .14); E.add({ x: cx + Math.cos(an) * d, y: cy + Math.sin(an) * d, vx: -Math.cos(an) * 9, vy: -Math.sin(an) * 9, s: 2.4, d: .05, f: 1, c: R() < .3 ? PUR : GLD }) }
        // the fingertip spark
        E.orb(cx + H * .1, cy - H * .12, H * (.01 + .025 * glow), HOT, a)
        if (R() < .15) E.ring(cx + H * .1, cy - H * .12, H * .04, 6, GLD, 3, .6) }
      else if (p < .62) E.text('NOVA STRIKE!!', W * .5, H * .18, 150 * ease.back(seg(p, .5, .6)), GLD, a, -.06)
      if (dash > 0) { const x = cx + (tx - cx) * dash, y = cy + (ty - cy) * dash
        // a golden comet with a purple wake
        for (let i = 0; i < 10; i++) E.add({ x: x - R() * 40, y: y + (R() - .5) * H * .1, vx: -18 - R() * 10, vy: (R() - .5) * 5, s: 3, d: .035, c: R() < .3 ? PUR : R() < .5 ? HOT : GLD })
        E.orb(x, y, H * .09, GLD, a); E.orb(x, y, H * .035, HOT, a)
        if (R() < .3) E.ring(x, y, H * .08, 9, GLD, 5, .6) }
      if (hit > 0) { E.orb(tx, ty, H * (.18 + .3 * hit), HOT, a * (1 - hit)); E.ring(tx, ty, H * .6 * hit, 20, GLD, 12, (1 - hit) * a); E.rays(tx, ty, GLD, a * (1 - hit) * .6, t, 60) } } },

  nx_beerus: { col: '#b46bff', long: 1, clearTitle: true, quote: '"Hakai."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // a calm finger raised; a sphere grows overhead until there is nothing left to see
      const VIO = [180, 100, 255], ORA = [255, 140, 40], DK = [40, 10, 60], grow = ease.out(seg(p, 0, .58)), fall = ease.inout(seg(p, .58, .8)), erase = seg(p, .8, 1)
      if (p < .58) { E.text(p < .3 ? 'HOW TIRESOME.' : '破壊', W * .5, H * .17, p < .3 ? 84 : 150, p < .3 ? [230, 210, 255] : VIO, a, p < .3 ? -.03 : 0)
        // the orange/purple destruction orb swelling above his raised hand
        const sx = cx, sy = cy - H * .3
        E.orb(sx, sy, H * (.02 + .17 * grow), ORA, a * .9); E.orb(sx, sy, H * (.015 + .12 * grow), VIO, a)
        for (let i = 0; i < 10; i++) { const an = R() * 6.283, d = H * (.3 + R() * .2); E.add({ x: sx + Math.cos(an) * d, y: sy + Math.sin(an) * d, vx: -Math.cos(an) * 12, vy: -Math.sin(an) * 12, s: 2.4, d: .04, f: 1, c: R() < .4 ? ORA : VIO }) }
        if (R() < .18) E.ring(sx, sy, H * (.1 + .2 * grow), 4, VIO, 4, .5) }
      if (fall > 0) { const sx = cx + (tx - cx) * fall, sy = cy - H * .3 + (ty - cy + H * .3) * fall
        E.orb(sx, sy, H * .19, ORA, a); E.orb(sx, sy, H * .13, VIO, a)
        for (let i = 0; i < 8; i++) E.add({ x: sx, y: sy, vx: (R() - .5) * 10, vy: -6 - R() * 8, s: 3, d: .03, c: R() < .5 ? ORA : VIO }) }
      if (erase > 0) { // everything goes purple-black, then dissolves into motes
        E.g.globalCompositeOperation = 'source-over'; E.g.fillStyle = 'rgba(' + DK + ',' + (.6 * Math.sin(Math.PI * erase)) + ')'; E.g.fillRect(0, 0, W, H)
        E.ring(tx, ty, H * 1.1 * erase, 26, VIO, 14, (1 - erase) * a)
        for (let i = 0; i < 12; i++) E.add({ x: tx + (R() - .5) * W * .5, y: ty + (R() - .5) * H * .5, vx: (R() - .5) * 3, vy: -2 - R() * 4, s: 2.2, d: .02, f: 1, c: R() < .5 ? VIO : ORA })
        if (erase < .5) E.text('DESTROYED', W * .5, H * .82, 110, [235, 220, 255], a * (1 - erase * 2)) } } },

  nx_gohan_trunks_whatif: { col: '#ffd23a', long: 1, clearTitle: true, quote: '"Trunks, together! For the future!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // master and student: a Masenko from above, a Burning Attack from the side, one blast
      const GOLD = [255, 210, 60], HOT = [255, 250, 220], ORG = [255, 140, 40], charge = ease.out(seg(p, 0, .5)), fire = ease.inout(seg(p, .5, .84)), hit = seg(p, .84, 1)
      const gx = cx - H * .1, gy = cy - H * .3, bx = cx + H * .12, by = cy + H * .02
      if (p < .5) { E.text(p < .25 ? 'MASENKO…' : 'BURNING ATTACK…', W * .5, H * .17, p < .25 ? 110 : 96, p < .25 ? GOLD : ORG, a, -.05)
        E.aura(cx, cy + H * .06, H * .46, H * .72, GOLD, t, a * charge)
        for (let i = 0; i < 7; i++) { const an = R() * 6.283, d = H * (.1 + R() * .12); E.add({ x: gx + Math.cos(an) * d, y: gy + Math.sin(an) * d, vx: -Math.cos(an) * 8, vy: -Math.sin(an) * 8, s: 2.2, d: .05, f: 1, c: R() < .4 ? HOT : GOLD }) }
        for (let i = 0; i < 5; i++) { const an = R() * 6.283, d = H * (.08 + R() * .1); E.add({ x: bx + Math.cos(an) * d, y: by + Math.sin(an) * d, vx: -Math.cos(an) * 7, vy: -Math.sin(an) * 7, s: 2, d: .05, f: 1, c: R() < .4 ? HOT : ORG }) }
        if (p > .25) for (let q = 0; q < 4; q++) { const an = q * 1.5708 + t * 3; E.bolt(bx + Math.cos(an) * H * .09, by + Math.sin(an) * H * .09, bx, by, ORG, a * .6, 5, 14) } }
      else if (p < .64) E.text('TOGETHER!!', W * .5, H * .17, 140 * ease.back(seg(p, .5, .6)), HOT, a, -.05)
      E.orb(gx, gy, H * (.015 + .055 * charge) * (fire > 0 ? 1 - fire * .7 : 1), GOLD, a); E.orb(gx, gy, H * .018 * (1 + charge), HOT, a)
      if (p > .2) { E.orb(bx, by, H * (.01 + .045 * seg(p, .2, .5)) * (fire > 0 ? 1 - fire * .7 : 1), ORG, a); E.orb(bx, by, H * .015, HOT, a) }
      if (fire > 0) { const mx = (gx + bx) / 2 + (tx - (gx + bx) / 2) * fire * .25, my = (gy + by) / 2 + (ty - (gy + by) / 2) * fire * .25
        const x = fire < .3 ? mx : mx + (tx - mx) * ((fire - .3) / .7), y = fire < .3 ? my : my + (ty - my) * ((fire - .3) / .7)
        if (fire < .3) { for (let i = 0; i < 6; i++) { E.add({ x: gx + (x - gx) * R(), y: gy + (y - gy) * R(), vx: 0, vy: 0, s: 3, d: .08, c: GOLD }); E.add({ x: bx + (x - bx) * R(), y: by + (y - by) * R(), vx: 0, vy: 0, s: 3, d: .08, c: ORG }) } }
        E.orb(x, y, H * (.06 + .06 * fire), GOLD, a); E.orb(x, y, H * .05, HOT, a)
        for (let i = 0; i < 10; i++) E.add({ x: x - 20, y: y + (R() - .5) * H * .12, vx: -16 - R() * 8, vy: (R() - .5) * 5, s: 2.6, d: .035, c: R() < .3 ? HOT : R() < .5 ? ORG : GOLD })
        if (R() < .3) E.ring(x, y, H * .1, 8, GOLD, 5, .6) }
      if (hit > 0) { E.orb(tx, ty, H * (.2 + .38 * hit), HOT, a * (1 - hit)); E.ring(tx, ty, H * .75 * hit, 22, GOLD, 12, (1 - hit) * a); E.ring(tx, ty, H * .5 * hit, 18, ORG, 8, (1 - hit) * a); E.rays(tx, ty, GOLD, a * (1 - hit) * .6, t, 70) } } },
  nx_bardock_whatif: { col: '#3ab4ff', long: 1, clearTitle: true, quote: '"This is for every Saiyan he ever used!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // the father who lived: a spirit ball held high, then thrown into fate itself
      const BLU = [60, 180, 255], HOT = [215, 245, 255], RED = [255, 70, 60], charge = ease.out(seg(p, 0, .52)), fire = ease.inout(seg(p, .52, .86)), hit = seg(p, .86, 1)
      const hx = cx + H * .06, hy = cy - H * .22
      if (p < .52) { E.text(p < .26 ? 'FATE…' : 'DEFIED!!', W * .5, H * .17, p < .26 ? 100 : 140, p < .26 ? [255, 190, 180] : BLU, a, -.05)
        E.aura(cx, cy + H * .06, H * .44, H * .7, BLU, t, a * charge)
        // the red planet in the corner, the one that never fell
        E.orb(W * .84, H * .2, H * .07, RED, a * .5)
        for (let i = 0; i < 9; i++) { const an = R() * 6.283, d = H * (.14 + R() * .14); E.add({ x: hx + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 9, vy: -Math.sin(an) * 9, s: 2.4, d: .05, f: 1, c: R() < .35 ? HOT : BLU }) }
        for (let q = 0; q < 2; q++) E.bolt(hx + (R() - .5) * 200, hy + (R() - .5) * 200, hx, hy, BLU, a * charge * .8, 6, 18) }
      else if (p < .64) E.text('FINAL SPIRIT CANNON!!', W * .5, H * .17, 120 * ease.back(seg(p, .52, .62)), HOT, a, -.05)
      E.orb(hx, hy, H * (.02 + .07 * charge) * (fire > 0 ? 1 - fire * .6 : 1), BLU, a); E.orb(hx, hy, H * .02 * (1 + charge), HOT, a)
      if (fire > 0) { const x = hx + (tx - hx) * fire, y = hy + (ty - hy) * fire
        E.orb(x, y, H * .1, BLU, a); E.orb(x, y, H * .045, HOT, a)
        for (let i = 0; i < 9; i++) E.add({ x: x - 20, y: y + (R() - .5) * H * .1, vx: -16 - R() * 8, vy: (R() - .5) * 5, s: 2.6, d: .035, c: R() < .4 ? HOT : BLU })
        if (R() < .3) E.ring(x, y, H * .09, 8, BLU, 5, .6) }
      if (hit > 0) { E.orb(tx, ty, H * (.2 + .35 * hit), HOT, a * (1 - hit)); E.ring(tx, ty, H * .7 * hit, 22, BLU, 12, (1 - hit) * a); E.rays(tx, ty, BLU, a * (1 - hit) * .6, t, 70) } } },

  nx_goku_ssj3_dragon: { col: '#ffc21a', supreme: 1, long: 1, clearTitle: true, quote: '"DRAGON… FIST!!"', timeline: { cut: 420, atk: 2300, hit: 5600, out: 6900, end: 7500 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SUPREME: gold SSJ3 charge, the fist launches, a golden dragon coils out of it and bores through the target
      const g = E.g, GOLD = [255, 200, 40], HOT = [255, 245, 190], WH = [255, 255, 255], VIO = [170, 120, 255], OR = [255, 140, 30]
      const pw = ease.out(seg(p, 0, .4)), hush = seg(p, .4, .46), fly = ease.inout(seg(p, .46, .82)), imp = seg(p, .82, 1)
      // A. charge: gold aura, violet lightning, the floor of energy rising
      if (p < .5) { E.aura(cx, cy, H * (.38 + .12 * pw), H * (.85 + .2 * pw), GOLD, t, a * pw * (1 - hush))
        for (let i = 0; i < 7; i++) E.add({ x: cx + (R() - .5) * H * .6, y: cy + H * .38, vx: (R() - .5) * 3, vy: -16 - R() * 12, s: 2.4, d: .03, c: R() < .3 ? HOT : GOLD })
        for (let q = 0; q < 2; q++) E.bolt(cx + (R() - .5) * H * .7, cy - H * .5, cx + (R() - .5) * H * .3, cy + (R() - .5) * H * .3, R() < .5 ? VIO : WH, a * pw * .8, 9, 30)
        if (p > .06 && p < .42) E.text('DRAGON…', W * .5, H * .16, 120 * ease.back(seg(p, .06, .15)), GOLD, a * (1 - seg(p, .38, .42)), -.04) }
      // B. hush: darkness, a single gold point at the fist
      const fx0 = cx + H * .22, fy0 = cy + H * .04
      if (hush > 0 && fly < .15) { g.save(); g.fillStyle = rgba([0, 0, 0], .75 * a * Math.min(1, hush * 2) * (1 - fly / .15)); g.fillRect(0, 0, W, H); g.restore(); E.orb(fx0, fy0, H * .03 * (1 + hush), HOT, a) }
      // C. the dragon: a coiling golden body from the fist to the target, head leading, scales catching light
      if (fly > 0 && imp < 1) {
        const N = 90, head = fly, pts = []
        for (let i = 0; i <= N; i++) { const u = i / N * head, x = fx0 + (tx - fx0) * u, amp = H * .2 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (1 - imp), y = fy0 + (ty - fy0) * u + Math.sin(u * 7.5 - t * .006) * amp; pts.push([x, y]) }
        // body: tapered, layered glow from tail (thin) to neck (thick)
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'
        for (const [mul, col, al] of [[2.4, OR, .14], [1.5, GOLD, .5], [.9, HOT, .85], [.3, WH, 1]]) for (let i = 1; i < pts.length; i++) { const w = H * .06 * (.25 + .75 * i / pts.length) * mul; g.strokeStyle = rgba(col, al * a); g.lineWidth = w; g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke() }
        g.restore()
        // dorsal spines and belly scales
        for (let i = 6; i < pts.length - 4; i += 4) { const [x, y] = pts[i], [x2, y2] = pts[i + 1], an = Math.atan2(y2 - y, x2 - x), w = H * .06 * (.25 + .75 * i / pts.length)
          g.save(); g.translate(x, y); g.rotate(an); g.fillStyle = rgba([255, 170, 20], .9 * a); g.beginPath(); g.moveTo(-w * .4, -w * .9); g.lineTo(w * .3, -w * 2); g.lineTo(w * .6, -w * .9); g.fill()
          g.fillStyle = rgba(HOT, .6 * a); g.beginPath(); g.ellipse(0, w * .2, w * .45, w * .7, 0, 0, 7); g.fill(); g.restore() }
        const [hx, hy] = pts[pts.length - 1], [px, py] = pts[pts.length - 5], ang = Math.atan2(hy - py, hx - px)
        // head: snout, open jaw, horns, mane, whiskers, glowing eye
        g.save(); g.translate(hx, hy); g.rotate(ang); const S = H * .11
        g.shadowColor = rgba(GOLD, 1); g.shadowBlur = 50
        g.fillStyle = rgba([255, 150, 20], .9 * a); for (let k = 0; k < 7; k++) { const an2 = Math.PI * (.55 + k * .15); g.beginPath(); g.moveTo(-S * .3, 0); g.lineTo(-S * .3 + Math.cos(an2) * S * 1.6, Math.sin(an2) * S * 1.6 * 1.1); g.lineTo(-S * .1 + Math.cos(an2 + .2) * S * .7, Math.sin(an2 + .2) * S * .7); g.fill() }
        const hg = g.createLinearGradient(-S, 0, S * 1.6, 0); hg.addColorStop(0, '#ffb81a'); hg.addColorStop(.6, '#ffe27a'); hg.addColorStop(1, '#fff6c8'); g.fillStyle = hg
        g.beginPath(); g.moveTo(-S * .6, -S * .55); g.quadraticCurveTo(S * .3, -S * .75, S * 1.6, -S * .25); g.lineTo(S * 1.65, -S * .05); g.lineTo(S * .5, -S * .02); g.lineTo(-S * .6, S * .1); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(-S * .5, S * .18); g.lineTo(S * .45, S * .12); g.lineTo(S * 1.4, S * .48); g.lineTo(S * 1.3, S * .62); g.quadraticCurveTo(S * .2, S * .7, -S * .55, S * .5); g.closePath(); g.fill()
        g.shadowBlur = 0; g.fillStyle = rgba(WH, a); for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(S * (.6 + k * .25), -S * .06); g.lineTo(S * (.7 + k * .25), S * .1); g.lineTo(S * (.8 + k * .25), -S * .06); g.fill(); g.beginPath(); g.moveTo(S * (.55 + k * .22), S * .2 + k * S * .06); g.lineTo(S * (.65 + k * .22), S * .06 + k * S * .06); g.lineTo(S * (.75 + k * .22), S * .22 + k * S * .07); g.fill() }
        g.fillStyle = rgba([255, 70, 30], a); g.shadowColor = rgba([255, 60, 20], 1); g.shadowBlur = 20; g.beginPath(); g.ellipse(S * .35, -S * .4, S * .16, S * .07, -.25, 0, 7); g.fill(); g.shadowBlur = 0
        g.strokeStyle = rgba([255, 210, 80], a); g.lineWidth = S * .1; g.lineCap = 'round'; g.beginPath(); g.moveTo(-S * .2, -S * .6); g.quadraticCurveTo(-S * .6, -S * 1.5, -S * 1.5, -S * 1.6); g.moveTo(S * .05, -S * .62); g.quadraticCurveTo(-S * .2, -S * 1.3, -S * .9, -S * 1.7); g.stroke()
        g.strokeStyle = rgba(HOT, .9 * a); g.lineWidth = 3; g.beginPath(); g.moveTo(S * 1.3, -S * .2); g.bezierCurveTo(S * 1.8, -S * .9, S * 1.2, -S * 1.4, S * 2.2, -S * 1.6); g.moveTo(S * 1.2, S * .5); g.bezierCurveTo(S * 1.7, S * 1.1, S * 1.1, S * 1.5, S * 2.1, S * 1.7); g.stroke()
        g.restore()
        for (let i = 0; i < 8; i++) E.add({ x: hx, y: hy, vx: -Math.cos(ang) * 10 + (R() - .5) * 10, vy: -Math.sin(ang) * 10 + (R() - .5) * 10, s: 2.4, d: .04, c: R() < .5 ? GOLD : HOT })
        if (R() < .3) E.ring(fx0, fy0, H * .12, 12, GOLD, 5, .6 * a)
        if (fly > .55) E.text('FIST!!', W * .62, H * .2, 170 * ease.back(seg(p, .72, .78)), HOT, a * (1 - seg(p, .9, .94)), -.08) }
      // D. impact: the dragon bursts through, a golden sun, white-out
      if (imp > 0) { const ie = ease.out(imp)
        E.orb(tx, ty, H * (.12 + .9 * ie), GOLD, a * .6); E.orb(tx, ty, H * (.06 + .5 * ie), WH, a)
        E.ring(tx, ty, H * 1.3 * ie, 28, GOLD, 16, (1 - ie) * a); E.rays(tx, ty, GOLD, a * .8, t, 110)
        if (imp > .6) { g.save(); g.fillStyle = rgba(WH, (imp - .6) / .4 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_vegito_super: { col: '#ffd23f', supreme: 1, long: 1, clearTitle: true, quote: '"Spirit… SWORD!!"', timeline: { cut: 420, atk: 2100, hit: 7400, out: 8700, end: 9300 },
    // SUPREME · SPIRIT SWORD in five beats:
    // 1 POWER: SSJ aura erupts, SSJ2-style lightning crawls over him, the ground lifts.  2 IGNITE: a spiralling blade grows from his palm, humming.
    // 3 VANISH: time stops, he blinks out in speed lines.  4 THREE CUTS: three slashes cross the foe in the frozen frame, each one leaves a burning line.
    // 5 RELEASE: the lines snap, the screen splits gold, a pillar explodes upward, shockwaves and white-out.
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) {
      const g = E.g, GOLD = [255, 210, 70], WH = [255, 255, 255], BLU = [90, 200, 255], DEEP = [255, 150, 20]
      const pw = seg(p, 0, .2), ign = ease.out(seg(p, .16, .42)), van = seg(p, .42, .5), cut = seg(p, .5, .78), rel = seg(p, .78, 1)
      const hx = cx + H * .07, hy = cy - H * .03
      // 1. POWER
      if (p < .46) { const k = ease.out(pw) * (1 - van)
        E.aura(cx, cy, H * (.3 + .14 * k), H * (.8 + .16 * k), GOLD, t, a * k)
        if (R() < .55 * k) { const a0 = R() * 6.283, r0 = H * (.12 + R() * .2); E.bolt(cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0 * 1.4, cx + Math.cos(a0 + .7) * r0 * 1.3, cy + Math.sin(a0 + .7) * r0 * 1.6, BLU, a * .9, 7, 18) }
        for (let i = 0; i < 5; i++) E.add({ x: cx + (R() - .5) * H * .55, y: cy + H * .38, vx: (R() - .5) * 1.5, vy: -10 - R() * 12, s: 2 + R() * 2, d: .025, c: R() < .25 ? BLU : GOLD })
        if (R() < .25 * k) E.ring(cx, cy + H * .3, H * .1, 14, GOLD, 5, .5 * a)
        if (p < .2) E.text('SPIRIT…', W * .52, H * .26, 130 * ease.back(seg(p, .02, .1)), GOLD, a * (1 - seg(p, .16, .2)), -.05) }
      // 2. IGNITE: spiralling blade
      if (p > .16 && p < .5) { const L = H * (.12 + .82 * ign), an = -.62 + .06 * Math.sin(t * .006), ex = hx + Math.cos(an) * L, ey = hy + Math.sin(an) * L
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'
        for (const [w, col, al] of [[52, BLU, .18], [30, BLU, .45], [14, [170, 230, 255], .9], [6, WH, 1]]) { g.strokeStyle = rgba(col, al * a * (1 - van)); g.lineWidth = w * (1 + .12 * Math.sin(t * .04)); g.shadowColor = rgba(BLU, 1); g.shadowBlur = 30; g.beginPath(); g.moveTo(hx, hy); g.lineTo(ex, ey); g.stroke() }
        g.shadowBlur = 0; g.lineWidth = 3
        for (let s2 = 0; s2 < 2; s2++) { g.strokeStyle = rgba(WH, .8 * a * (1 - van)); g.beginPath(); for (let u = 0; u <= 1.0001; u += .02) { const px = hx + Math.cos(an) * L * u, py = hy + Math.sin(an) * L * u, off = Math.sin(u * 26 - t * .03 + s2 * Math.PI) * 16 * (1 - u * .5); const nx = px - Math.sin(an) * off, ny = py + Math.cos(an) * off; u ? g.lineTo(nx, ny) : g.moveTo(nx, ny) } g.stroke() }
        g.restore(); E.orb(hx, hy, H * (.05 + .02 * Math.sin(t * .02)), WH, a * (1 - van)); E.orb(ex, ey, H * .03, BLU, a * .8 * (1 - van))
        if (R() < .6) E.add({ x: ex, y: ey, vx: (R() - .5) * 6, vy: (R() - .5) * 6, s: 2.4, d: .05, c: R() < .5 ? WH : BLU }) }
      // 3. VANISH: time stops; speed lines streak from him to the target
      if (van > 0 && p < .56) { g.save(); g.fillStyle = rgba([0, 0, 10], .55 * a * Math.min(1, van * 2)); g.fillRect(0, 0, W, H)
        g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const yy = cy + (R() - .5) * H * .7, len = W * (.2 + R() * .5), x0 = cx + (tx - cx) * van * R(); g.strokeStyle = rgba(i % 3 ? GOLD : WH, (.25 + R() * .5) * a); g.lineWidth = 1 + R() * 3; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x0 + len, yy + (ty - cy) * .2); g.stroke() }
        g.restore(); if (van > .3 && van < .7) E.text('…', tx, ty - H * .32, 90, WH, a, 0) }
      // 4. THREE CUTS in frozen time, each leaves a burning line
      if (p > .5) { const cuts = [[-.75, .5, .58], [.65, .58, .66], [-.05, .66, .74]]
        g.save(); g.fillStyle = rgba([0, 0, 10], .5 * a * (1 - rel)); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'
        for (const [ang, s0, s1] of cuts) { if (p < s0) continue; const k = ease.out(seg(p, s0, s1)), Lc = Math.hypot(W, H) * .42, dx = Math.cos(ang) * Lc, dy = Math.sin(ang) * Lc
          const x0 = tx - dx, y0 = ty - dy, x1 = x0 + 2 * dx * k, y1 = y0 + 2 * dy * k, burn = rel > 0 ? 1 + 2.5 * ease.out(rel) : 1
          for (const [w, col, al] of [[40 * burn, GOLD, .25], [16 * burn, DEEP, .5], [5 * burn, WH, 1]]) { g.strokeStyle = rgba(col, al * a * (1 - seg(rel, .55, 1))); g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke() }
          if (k < 1) { E.orb(x1, y1, H * .05, WH, a); E.add({ x: x1, y: y1, vx: (R() - .5) * 10, vy: (R() - .5) * 10, s: 3, d: .04, c: GOLD }) } }
        g.restore()
        if (p > .74 && p < .82) E.text('SWORD!!', W * .58, H * .2, 190 * ease.back(seg(p, .74, .79)), GOLD, a * (1 - seg(p, .8, .82)), -.08) }
      // 5. RELEASE: lines snap, gold pillar, shockwaves, split flash, white-out
      if (rel > 0) { const ie = ease.out(rel)
        g.save(); g.globalCompositeOperation = 'lighter'; const pg = g.createLinearGradient(tx - H * .2, 0, tx + H * .2, 0); pg.addColorStop(0, rgba(GOLD, 0)); pg.addColorStop(.5, rgba(WH, .9 * a * (1 - seg(rel, .7, 1)))); pg.addColorStop(1, rgba(GOLD, 0)); g.fillStyle = pg; g.fillRect(tx - H * .2 * (.3 + ie), 0, H * .4 * (.3 + ie), ty + H * .2); g.restore()
        E.orb(tx, ty, H * (.12 + .9 * ie), GOLD, a * .55); E.orb(tx, ty, H * (.06 + .4 * ie), WH, a)
        if (rel < .1) { E.ring(tx, ty, H * .1, 30, GOLD, 16, a); E.ring(tx, ty, H * .05, 22, WH, 10, a); E.burst(tx, ty, GOLD, 60, 34, 3.4); E.burst(tx, ty, BLU, 30, 26, 2.6) }
        E.rays(tx, ty, GOLD, a * .9 * (1 - seg(rel, .6, 1)), t, 110)
        if (rel > .55) { g.save(); g.fillStyle = rgba(WH, ease.inout(seg(rel, .55, 1)) * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_gogeta_super: { col: '#4fb8ff', supreme: 1, long: 1, clearTitle: true, quote: '"Soul… PUNISHER!!"', timeline: { cut: 420, atk: 2300, hit: 5800, out: 7000, end: 7600 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SUPREME: gold aura, one hand raised, a prismatic sun of pure light, a hush, then the light rains down and purifies
      const g = E.g, GOLD = [255, 210, 70], WH = [255, 255, 255], BLU = [80, 190, 255], PRISM = [[255, 80, 120], [255, 170, 60], [255, 240, 90], [90, 255, 160], [80, 200, 255], [170, 110, 255]]
      const ox = cx - H * .02, oy = H * .16
      const pw = ease.out(seg(p, 0, .2)), ch = ease.out(seg(p, .16, .52)), hush = seg(p, .52, .6), fall = ease.inout(seg(p, .6, .8)), imp = seg(p, .8, 1)
      // A. golden aura and a halo over his head
      if (p < .62) { E.aura(cx, cy, H * (.34 + .1 * pw), H * (.82 + .1 * pw), GOLD, t, a * pw * (1 - hush))
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(GOLD, .9 * a * pw); g.lineWidth = 4; g.shadowColor = rgba(GOLD, 1); g.shadowBlur = 16; g.beginPath(); g.ellipse(cx, cy - H * .36, H * .06, H * .016, 0, 0, 7); g.stroke(); g.restore()
        for (let i = 0; i < 6; i++) E.add({ x: cx + (R() - .5) * H * .5, y: cy + H * .35, vx: (R() - .5) * 2, vy: -13 - R() * 9, s: 2.2, d: .03, c: R() < .3 ? WH : GOLD })
        if (p < .22) E.text('SOUL…', W * .5, H * .3, 120 * ease.back(seg(p, .02, .1)), GOLD, a * (1 - seg(p, .18, .22)), -.04) }
      // B. the prismatic sun gathers above his raised hand: rays in every colour, floating orbs drawn in
      if (p > .16 && p < .62) { const r0 = H * (.02 + .1 * ch) * (1 - .6 * hush)
        g.save(); g.globalCompositeOperation = 'lighter'
        for (let i = 0; i < 18; i++) { const an = i / 18 * 6.283 + t * .0006, col = PRISM[i % 6], L = H * (.5 + .4 * ch) * (1 - hush)
          g.strokeStyle = rgba(col, .35 * a * ch); g.lineWidth = 10 + 14 * ch; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + Math.cos(an) * L * 2, oy + Math.sin(an) * L * 2); g.stroke() }
        g.restore()
        for (let i = 0; i < 8; i++) { const an = R() * 6.283, d = H * (.25 + R() * .3); E.add({ x: ox + Math.cos(an) * d, y: oy + Math.sin(an) * d, vx: -Math.cos(an) * 13, vy: -Math.sin(an) * 13, s: 3, d: .05, f: 1, c: PRISM[(R() * 6) | 0] }) }
        E.orb(ox, oy, r0 * 2.2, BLU, a * .5); E.orb(ox, oy, r0 * 1.3, [255, 220, 255], a); E.orb(ox, oy, r0 * .6, WH, a)
        E.ring(ox, oy, r0 * 3, 0, PRISM[((t / 120) | 0) % 6], 3, a * ch * .8) }
      // C. the hush: the world dims, the sun shrinks to one white star
      if (hush > 0 && fall < 1) { g.save(); g.fillStyle = rgba([0, 0, 0], .7 * a * (hush - fall)); g.fillRect(0, 0, W, H); g.restore()
        if (fall === 0) { E.orb(ox, oy, H * .025, WH, a); E.ring(ox, oy, H * .3 * (1 - hush) + 4, 0, WH, 3, a * hush) } }
      // D. the throw: the sun is a ball. It is pulled back, then hurled in an arc, spinning prismatic rings, a comet tail of colour
      if (fall > 0) { const k = fall, x = ox + (tx - ox) * k, y = oy + (ty - oy) * k - Math.sin(k * Math.PI) * H * .22, rr = H * (.075 + .03 * Math.sin(t * .02))
        if (k < .12) { g.save(); g.fillStyle = rgba(WH, (1 - k / .12) * .8 * a); g.fillRect(0, 0, W, H); g.restore() }
        for (let q = 1; q <= 14; q++) { const kk = Math.max(0, k - q * .018), px = ox + (tx - ox) * kk, py = oy + (ty - oy) * kk - Math.sin(kk * Math.PI) * H * .22; E.orb(px, py, rr * (1 - q / 16), PRISM[q % 6], a * (1 - q / 15) * .7) }
        for (let r2 = 0; r2 < 3; r2++) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(t * .01 * (r2 + 1) + r2 * 2); g.strokeStyle = rgba(PRISM[(r2 * 2 + ((t / 90) | 0)) % 6], .9 * a); g.lineWidth = 4; g.shadowColor = rgba(WH, 1); g.shadowBlur = 14; g.beginPath(); g.ellipse(0, 0, rr * 1.9, rr * .55, 0, 0, 7); g.stroke(); g.restore() }
        E.orb(x, y, rr * 1.6, [255, 200, 255], a * .7); E.orb(x, y, rr, WH, a)
        for (let i = 0; i < 8; i++) E.add({ x: x + (R() - .5) * rr, y: y + (R() - .5) * rr, vx: -(tx - ox) * .004 + (R() - .5) * 6, vy: (R() - .5) * 6, s: 2.6, d: .045, c: PRISM[(R() * 6) | 0] })
        E.text('PUNISHER!!', W * .5, H * .16, 150 * ease.back(seg(p, .6, .68)), WH, a * (1 - seg(p, .86, .9)), -.06) }
      // E. purification: the target sinks into a rainbow sun, then white-out
      if (imp > 0) { const ie = ease.out(imp)
        for (let k = 0; k < 6; k++) E.ring(tx, ty, H * (1.5 - k * .12) * ie, 26 - k * 2, PRISM[k], 10, (1 - ie) * a)
        E.orb(tx, ty, H * (.12 + .8 * ie), [255, 220, 255], a * .6); E.orb(tx, ty, H * (.06 + .45 * ie), WH, a)
        E.rays(tx, ty, GOLD, a * .8 * (1 - imp * .5), t, 110)
        if (imp > .6) { g.save(); g.fillStyle = rgba(WH, (imp - .6) / .4 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_goku_black: { col: '#ff4ad8', long: 1, clearTitle: true, quote: '"Behold. The light of a god."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // a sphere of black ki swallowing the light around his palm, then a rosé-and-black wave wrapped in pink lightning
      const g = E.g, PINK = [255, 60, 190], ROSE = [255, 150, 225], VIO = [140, 50, 255], WH = [255, 235, 250]
      const ch = ease.out(seg(p, 0, .5)), hush = seg(p, .5, .56), fire = ease.out(seg(p, .56, .82)), imp = seg(p, .82, 1)
      const hx = cx + H * .14, hy = cy + H * .02
      // A. black aura, the light bends toward his hand
      if (p < .58) { E.aura(cx, cy + H * .05, H * .42, H * .74, VIO, t, a * ch * (1 - hush))
        for (let i = 0; i < 12; i++) { const an = R() * 6.283, d = H * (.18 + R() * .3); E.add({ x: hx + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 12, vy: -Math.sin(an) * 12, s: 2.6, d: .05, f: 1, c: R() < .6 ? PINK : ROSE }) }
        for (let q = 0; q < 2; q++) E.bolt(hx + (R() - .5) * H * .7, hy + (R() - .5) * H * .7, hx, hy, PINK, a * ch * .8, 7, 24)
        if (p < .27) E.text('BLACK…', W * .5, H * .17, 120 * ease.back(seg(p, .02, .1)), ROSE, a * (1 - seg(p, .23, .27)), -.04)
        else if (p < .5) E.text('KAMEHAMEHA', W * .5, H * .16, 108 * ease.back(seg(p, .27, .35)), PINK, a, -.04) }
      // B. the sphere: a hole of black with a burning pink rim and an accretion ring
      const r0 = H * (.025 + .09 * ch) * (1 - .5 * hush) * (fire > 0 ? 1 - fire * .5 : 1)
      if (p < .84) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(hx, hy); g.rotate(t * .006); g.strokeStyle = rgba(PINK, .8 * a); g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, r0 * 2.2, r0 * .5, 0, 0, 7); g.stroke(); g.rotate(1.2); g.strokeStyle = rgba(VIO, .7 * a); g.beginPath(); g.ellipse(0, 0, r0 * 1.9, r0 * .45, 0, 0, 7); g.stroke(); g.restore()
        E.orb(hx, hy, r0 * 1.9, PINK, a * .8); E.orb(hx, hy, r0 * 1.35, ROSE, a)
        g.save(); const gr = g.createRadialGradient(hx, hy, 0, hx, hy, r0 * 1.1); gr.addColorStop(0, rgba([0, 0, 0], a)); gr.addColorStop(.75, rgba([12, 0, 20], a)); gr.addColorStop(1, rgba([12, 0, 20], 0)); g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, r0 * 1.1, 0, 7); g.fill(); g.restore() }
      // C. hush
      if (hush > 0 && fire < 1) { g.save(); g.fillStyle = rgba([0, 0, 0], .6 * a * (hush - fire)); g.fillRect(0, 0, W, H); g.restore() }
      // D. the wave: pink beam with a black core and two lightning strands wound around it
      if (fire > 0) { const len = (W + 80 - hx) * fire, base = H * .36 * (1 - .15 * imp)
        if (fire < .15) { g.save(); g.fillStyle = rgba(ROSE, (1 - fire / .15) * .7 * a); g.fillRect(0, 0, W, H); g.restore() }
        { const al = a * (1 - imp * .6), wob = Math.sin(t * .03) * base * .03, top = hy - base * .5 - wob, bot = hy + base * .5 + wob
          g.save(); g.globalCompositeOperation = 'lighter'
          g.fillStyle = rgba(PINK, .14 * al); g.fillRect(hx, top - base * .35, len, base * 1.7)
          g.fillStyle = rgba([60, 10, 90], .35 * al); g.fillRect(hx, top, len, bot - top)
          for (const y0 of [top, bot]) { g.shadowColor = rgba(PINK, 1); g.shadowBlur = 30; g.fillStyle = rgba(PINK, .85 * al); g.fillRect(hx, y0 - base * .07, len, base * .14); g.shadowBlur = 0; g.fillStyle = rgba(WH, .9 * al); g.fillRect(hx, y0 - base * .02, len, base * .04) }
          g.restore(); E.orb(hx + len, hy, base * .5, PINK, al * .8); E.orb(hx + len, hy, base * .25, ROSE, al) }
        g.save(); g.globalCompositeOperation = 'lighter'
        for (const [ph, col] of [[0, PINK], [Math.PI, VIO]]) { g.strokeStyle = rgba(col, .95 * a); g.lineWidth = 4; g.shadowColor = rgba(PINK, 1); g.shadowBlur = 16; g.beginPath(); for (let x = 0; x <= len; x += 10) { const y = hy + Math.sin(x * .025 - t * .035 + ph) * base * .45; x ? g.lineTo(hx + x, y) : g.moveTo(hx, y) } g.stroke() }
        g.restore()
        for (let i = 0; i < 8; i++) E.add({ x: hx + R() * len, y: hy + (R() - .5) * base * 1.3, vx: 24 + R() * 10, vy: (R() - .5) * 6, s: 2.4, d: .05, c: R() < .5 ? PINK : ROSE }) }
      // E. impact: a black sun with a rosé corona
      if (imp > 0) { const ie = ease.out(imp)
        E.orb(tx, ty, H * (.15 + .7 * ie), PINK, a * .6); E.ring(tx, ty, H * 1.2 * ie, 26, PINK, 14, (1 - ie) * a); E.ring(tx, ty, H * .9 * ie, 20, VIO, 8, (1 - ie) * a)
        g.save(); g.fillStyle = rgba([10, 0, 16], a * (1 - ie) * .95); g.beginPath(); g.arc(tx, ty, H * (.05 + .25 * ie), 0, 7); g.fill(); g.restore()
        E.rays(tx, ty, PINK, a * .7 * (1 - imp * .5), t, 90) } } },
  nx_gohan_ssj2_bojack: { col: '#4fd2ff', long: 1, clearTitle: true, quote: '"You picked the wrong planet."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SSJ2 lightning, one hand forward, a wave that does not stop
      const BLU = [70, 200, 255], ICE = [210, 245, 255], GOLD = [255, 220, 80], WH = [255, 255, 255], charge = ease.out(seg(p, 0, .5)), fire = ease.out(seg(p, .5, .82)), hit = seg(p, .82, 1)
      const hx = cx + H * .12, hy = cy + H * .02
      if (p < .5) { E.text(p < .25 ? 'KA… ME…' : 'HA… ME…', W * .5, H * .17, 110, p < .25 ? GOLD : BLU, a, -.05)
        E.aura(cx, cy + H * .06, H * .42, H * .72, GOLD, t, a * charge)
        for (let q = 0; q < 3; q++) E.bolt(cx + (R() - .5) * H * .6, cy + (R() - .5) * H * .8, cx + (R() - .5) * H * .3, cy + (R() - .5) * H * .3, ICE, a * charge, 7, 22)
        for (let i = 0; i < 8; i++) { const an = R() * 6.283, d = H * (.1 + R() * .12); E.add({ x: hx + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 9, vy: -Math.sin(an) * 9, s: 2.2, d: .05, f: 1, c: R() < .4 ? WH : BLU }) } }
      E.orb(hx, hy, H * (.02 + .06 * charge) * (fire > 0 ? 1 - fire * .5 : 1), BLU, a); E.orb(hx, hy, H * .02 * (1 + charge), WH, a)
      if (fire > 0) { const len = (tx - hx) * fire + H * .05, base = H * .3
        E.beam(hx, hy, len, base, t, a * (1 - hit * .6), [[1.8, BLU, .2], [1.1, BLU, .55], [.6, ICE, .9], [.25, WH, 1]])
        for (let q = 0; q < 2; q++) { const x0 = hx + R() * len; E.bolt(x0, hy - base * .5, x0 + 90, hy + base * .5, GOLD, a * .7, 7, 30) }
        if (p < .66) E.text('HAAA!!', W * .5, H * .17, 150 * ease.back(seg(p, .5, .6)), WH, a, -.05) }
      if (hit > 0) { E.orb(tx, ty, H * (.2 + .4 * hit), WH, a * (1 - hit)); E.ring(tx, ty, H * .8 * hit, 24, BLU, 12, (1 - hit) * a); E.rays(tx, ty, BLU, a * (1 - hit) * .6, t, 80) } } },
  nx_super17: { col: '#b04aff', long: 1, clearTitle: true, quote: '"Your power belongs to me now."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // a dark sphere between his hands drinks the enemy's energy, then the storm comes back at them
      const g = E.g, PUR = [180, 70, 255], VIO = [120, 40, 220], PINK = [255, 90, 200], WH = [255, 240, 255]
      const ab = ease.out(seg(p, 0, .46)), hush = seg(p, .46, .54), fire = seg(p, .54, .84), imp = seg(p, .84, 1)
      const hx = cx + H * .08, hy = cy - H * .02
      // A. absorb: streams of the enemy's energy pulled across the screen into his hands
      if (p < .56) { E.aura(cx, cy + H * .05, H * .4, H * .72, VIO, t, a * ab * (1 - hush))
        for (let i = 0; i < 7; i++) { const sy0 = ty + (R() - .5) * H * .5; E.add({ x: tx + (R() - .5) * H * .2, y: sy0, vx: (hx - tx) * .045, vy: (hy - sy0) * .045, s: 2.6, d: .025, f: 1, c: R() < .5 ? PUR : PINK }) }
        for (let q = 0; q < 2; q++) E.bolt(tx + (R() - .5) * H * .3, ty + (R() - .5) * H * .4, hx, hy, PUR, a * ab * .8, 9, 40)
        if (p < .24) E.text('ENERGY…', W * .5, H * .17, 116 * ease.back(seg(p, .02, .1)), PINK, a * (1 - seg(p, .2, .24)), -.04)
        else if (p < .46) E.text('ABSORBED', W * .5, H * .16, 108 * ease.back(seg(p, .24, .32)), PUR, a, -.04) }
      // B. the sphere: a dark core with a burning violet rim and crackling arcs
      const r0 = H * (.03 + .1 * ab) * (1 - .4 * hush) * (fire > 0 ? 1 - Math.min(1, fire * 2) * .6 : 1)
      if (p < .7) { E.orb(hx, hy, r0 * 2, PUR, a * .7); E.orb(hx, hy, r0 * 1.4, PINK, a * .9)
        g.save(); const gr = g.createRadialGradient(hx, hy, 0, hx, hy, r0 * 1.15); gr.addColorStop(0, rgba([20, 0, 30], a)); gr.addColorStop(.7, rgba([40, 0, 60], a * .9)); gr.addColorStop(1, rgba([40, 0, 60], 0)); g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, r0 * 1.15, 0, 7); g.fill(); g.restore()
        E.ring(hx, hy, r0 * 1.25, 0, PINK, 3, a); for (let q = 0; q < 2; q++) { const an = R() * 6.283; E.bolt(hx, hy, hx + Math.cos(an) * r0 * 2.6, hy + Math.sin(an) * r0 * 2.6, WH, a * .8, 5, 14) } }
      // C. hush
      if (hush > 0 && fire < 1) { g.save(); g.fillStyle = rgba([0, 0, 0], .6 * a * (hush - fire)); g.fillRect(0, 0, W, H); g.restore() }
      // D. HELL STORM: a barrage of violet blasts, each with a pink trail, hammering the target
      if (fire > 0) { if (fire < .08) { g.save(); g.fillStyle = rgba(PINK, (1 - fire / .08) * .6 * a); g.fillRect(0, 0, W, H); g.restore() }
        for (let k = 0; k < 9; k++) { const st = k * .08, q = (fire - st) / .28; if (q <= 0 || q >= 1) continue
          const ey = ty + Math.sin(k * 2.1) * H * .18, x = hx + (tx - hx) * q, y = hy + (ey - hy) * q + Math.sin(q * Math.PI) * H * (k % 2 ? .12 : -.12)
          for (let j = 1; j <= 6; j++) { const qq = Math.max(0, q - j * .03); E.orb(hx + (tx - hx) * qq, hy + (ey - hy) * qq + Math.sin(qq * Math.PI) * H * (k % 2 ? .12 : -.12), H * .03 * (1 - j / 7), PINK, a * (1 - j / 7) * .7) }
          E.orb(x, y, H * .05, PUR, a); E.orb(x, y, H * .025, WH, a) }
        for (let k = 0; k < 9; k++) { const q = (fire - k * .08 - .28); if (q > 0 && q < .12) E.ring(tx, ty + Math.sin(k * 2.1) * H * .18, H * .3 * q / .12, 10, PUR, 6, a * (1 - q / .12)) }
        if (p < .7) E.text('HELL STORM!!', W * .5, H * .16, 140 * ease.back(seg(p, .54, .62)), WH, a, -.05) }
      // E. impact: violet detonation with a dark centre
      if (imp > 0) { const ie = ease.out(imp)
        E.orb(tx, ty, H * (.15 + .6 * ie), PUR, a * .6 * (1 - imp * .5)); E.ring(tx, ty, H * 1.1 * ie, 24, PINK, 12, (1 - ie) * a); E.ring(tx, ty, H * .8 * ie, 18, VIO, 8, (1 - ie) * a)
        g.save(); g.fillStyle = rgba([16, 0, 24], a * (1 - ie) * .9); g.beginPath(); g.arc(tx, ty, H * (.04 + .2 * ie), 0, 7); g.fill(); g.restore()
        E.rays(tx, ty, PUR, a * .7 * (1 - imp * .5), t, 90) } } },
  nx_android13: { col: '#ff3a3a', long: 1, clearTitle: true, quote: '"S.S. Deadly Bomber!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // a red energy bomb swells over his raised hand, he hurls it, it lands like a red sun
      const g = E.g, RED = [255, 40, 50], ORA = [255, 140, 60], HOT = [255, 220, 180], WH = [255, 255, 255]
      const ch = ease.out(seg(p, 0, .5)), hush = seg(p, .5, .56), fly = ease.inout(seg(p, .56, .8)), imp = seg(p, .8, 1)
      const ox = cx + H * .16, oy = cy - H * .12
      // A. red aura, sparks pulled up into the bomb
      if (p < .58) { E.aura(cx, cy + H * .05, H * .42, H * .74, RED, t, a * ch * (1 - hush))
        for (let i = 0; i < 9; i++) { const an = R() * 6.283, d = H * (.2 + R() * .3); E.add({ x: ox + Math.cos(an) * d, y: oy + Math.sin(an) * d, vx: -Math.cos(an) * 12, vy: -Math.sin(an) * 12, s: 2.6, d: .05, f: 1, c: R() < .5 ? RED : ORA }) }
        for (let q = 0; q < 2; q++) E.bolt(ox + (R() - .5) * H * .6, oy + (R() - .5) * H * .6, ox, oy, ORA, a * ch * .7, 7, 22)
        if (p < .26) E.text('S.S.…', W * .5, H * .17, 116 * ease.back(seg(p, .02, .1)), ORA, a * (1 - seg(p, .22, .26)), -.04)
        else if (p < .5) E.text('DEADLY', W * .5, H * .16, 112 * ease.back(seg(p, .26, .34)), RED, a, -.04) }
      // B. the bomb: a swelling red sphere with a white-hot core and a crackling surface
      const r0 = H * (.03 + .1 * ch) * (1 - .25 * hush)
      if (fly === 0) { E.orb(ox, oy, r0 * 1.8, RED, a * .7); E.orb(ox, oy, r0 * 1.2, ORA, a); E.orb(ox, oy, r0 * .55, HOT, a); E.ring(ox, oy, r0 * 1.3, 0, RED, 3, a)
        for (let q = 0; q < 2; q++) { const an = R() * 6.283; E.bolt(ox + Math.cos(an) * r0, oy + Math.sin(an) * r0, ox + Math.cos(an) * r0 * 1.9, oy + Math.sin(an) * r0 * 1.9, WH, a * .7, 4, 10) } }
      // C. hush
      if (hush > 0 && fly < 1) { g.save(); g.fillStyle = rgba([0, 0, 0], .6 * a * (hush - fly)); g.fillRect(0, 0, W, H); g.restore() }
      // D. the throw: the bomb arcs across the screen trailing fire
      if (fly > 0 && imp === 0) { const k = fly, x = ox + (tx - ox) * k, y = oy + (ty - oy) * k - Math.sin(k * Math.PI) * H * .18, rr = r0
        for (let q = 1; q <= 12; q++) { const kk = Math.max(0, k - q * .02); E.orb(ox + (tx - ox) * kk, oy + (ty - oy) * kk - Math.sin(kk * Math.PI) * H * .18, rr * (1 - q / 14), q % 2 ? ORA : RED, a * (1 - q / 13) * .7) }
        E.orb(x, y, rr * 1.6, RED, a * .8); E.orb(x, y, rr, ORA, a); E.orb(x, y, rr * .45, HOT, a)
        for (let i = 0; i < 6; i++) E.add({ x: x + (R() - .5) * rr, y: y + (R() - .5) * rr, vx: -(tx - ox) * .004 + (R() - .5) * 6, vy: (R() - .5) * 6, s: 2.6, d: .045, c: R() < .5 ? RED : ORA })
        E.text('BOMBER!!', W * .5, H * .16, 146 * ease.back(seg(p, .56, .64)), WH, a, -.05) }
      // E. impact: a red sun, shock rings, white-out
      if (imp > 0) { const ie = ease.out(imp)
        E.orb(tx, ty, H * (.2 + .8 * ie), RED, a * .6); E.orb(tx, ty, H * (.1 + .45 * ie), ORA, a * .8); E.orb(tx, ty, H * (.05 + .2 * ie), HOT, a)
        for (let k = 0; k < 3; k++) E.ring(tx, ty, H * (1.4 - k * .25) * ie, 22 - k * 4, k ? ORA : RED, 10, (1 - ie) * a)
        E.rays(tx, ty, ORA, a * .8 * (1 - imp * .5), t, 100)
        if (imp > .65) { g.save(); g.fillStyle = rgba(HOT, (imp - .65) / .35 * a * .8); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_goku_ui_sign: { col: '#cfe6ff', supreme: 1, long: 1, clearTitle: true, quote: '"…Kamehameha."', timeline: { cut: 420, atk: 2300, hit: 5600, out: 6900, end: 7500 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SUPREME: the silver aura ignites, afterimages dodge an incoming barrage, one calm silver Kamehameha
      const g = E.g, SIL = [210, 230, 255], BLU = [120, 170, 255], VIO = [150, 110, 255], WH = [255, 255, 255]
      const ig = ease.out(seg(p, 0, .2)), dg = seg(p, .16, .42), ch = ease.out(seg(p, .4, .58)), hush = seg(p, .58, .64), fire = ease.out(seg(p, .64, .84)), imp = seg(p, .84, 1)
      const hx = cx + H * .3, hy = cy + H * .02
      // A. silver-blue flame aura with drifting light motes
      if (p < .66) { E.aura(cx, cy, H * (.34 + .08 * ig), H * (.78 + .1 * ig), BLU, t, a * ig * .8 * (1 - hush)); E.aura(cx, cy, H * .28, H * .66, SIL, t * 1.3, a * ig * .6 * (1 - hush))
        for (let i = 0; i < 5; i++) E.add({ x: cx + (R() - .5) * H * .7, y: cy + H * (.1 + R() * .3), vx: (R() - .5) * 1.5, vy: -3 - R() * 3, s: 1.8, d: .02, c: R() < .5 ? WH : SIL })
        if (p < .2) E.text('…', W * .5, H * .17, 120 * ease.back(seg(p, .02, .08)), SIL, a, 0) }
      // B. the dodge: enemy ki blasts fly in and pass through silver afterimages
      if (dg > 0 && dg < 1) { for (let k = 0; k < 6; k++) { const q = (dg - k * .12) / .35; if (q <= 0 || q >= 1) continue
          const sy = cy + Math.sin(k * 1.9) * H * .25, x = tx + (cx - tx) * q * 1.3
          E.orb(x, sy, H * .035, [255, 120, 80], a); E.orb(x, sy, H * .015, WH, a)
          if (Math.abs(x - cx) < H * .15) { for (let j = 0; j < 3; j++) E.orb(cx + (j - 1) * H * .12, cy, H * .2, SIL, a * .12) } }
        E.text('SIGN', W * .5, H * .16, 130 * ease.back(seg(p, .18, .26)), SIL, a * (1 - seg(p, .38, .42)), -.04) }
      // C. charge: a small, perfectly calm sphere of silver light
      if (ch > 0 && p < .64) { const r0 = H * (.02 + .08 * ch) * (1 - .5 * hush)
        for (let i = 0; i < 6; i++) { const an = R() * 6.283, d = H * (.18 + R() * .2); E.add({ x: hx + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 10, vy: -Math.sin(an) * 10, s: 2, d: .05, f: 1, c: R() < .5 ? WH : BLU }) }
        E.orb(hx, hy, r0 * 2, BLU, a * .6); E.orb(hx, hy, r0, SIL, a); E.orb(hx, hy, r0 * .5, WH, a)
        E.ring(hx, hy, r0 * 1.6 + Math.sin(t * .01) * 4, 0, VIO, 2, a * .7)
        E.text('KAMEHAMEHA', W * .5, H * .15, 104 * ease.back(seg(p, .42, .5)), BLU, a, -.04) }
      // D. hush
      if (hush > 0 && fire < 1) { g.save(); g.fillStyle = rgba([0, 0, 0], .75 * a * (hush - fire)); g.fillRect(0, 0, W, H); g.restore(); if (fire === 0) E.orb(hx, hy, H * .025, WH, a) }
      // E. the wave: silver core, blue body, violet fringe
      if (fire > 0) { const len = (W + 80 - hx) * fire, base = H * .38
        if (fire < .18) { g.save(); g.fillStyle = rgba(WH, (1 - fire / .18) * .85 * a); g.fillRect(0, 0, W, H); g.restore() }
        E.beam(hx, hy, len, base, t, a * (1 - imp * .6), [[2, VIO, .14], [1.5, BLU, .38], [1, [170, 205, 255], .75], [.55, SIL, .95], [.24, WH, 1]])
        for (let i = 0; i < 8; i++) E.add({ x: hx + R() * len, y: hy + (R() - .5) * base * 1.2, vx: 24 + R() * 10, vy: (R() - .5) * 4, s: 2, d: .05, c: R() < .3 ? VIO : WH })
        if (R() < .3) E.ring(hx, hy, base * .3, 12, SIL, 5, .7 * a) }
      // F. impact
      if (imp > 0) { const ie = ease.out(imp)
        E.orb(tx, ty, H * (.15 + .8 * ie), BLU, a * .55); E.orb(tx, ty, H * (.08 + .5 * ie), SIL, a * .85); E.orb(tx, ty, H * (.04 + .3 * ie), WH, a)
        E.ring(tx, ty, H * 1.3 * ie, 26, SIL, 14, (1 - ie) * a); E.ring(tx, ty, H * 1 * ie, 18, VIO, 8, (1 - ie) * a); E.rays(tx, ty, SIL, a * .7 * (1 - imp * .5), t, 90)
        if (imp > .7) { g.save(); g.fillStyle = rgba(WH, (imp - .7) / .3 * a * .8); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_goku_mui: { col: '#e8f0ff', supreme: 1, long: 1, clearTitle: true, quote: '"…"', timeline: { cut: 420, atk: 2200, hit: 5400, out: 6800, end: 7400 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SUPREME: silver hair ignites, the enemy's barrage passes through him, then a silver dragon of strikes tears across the screen
      const g = E.g, SIL = [225, 235, 255], BLU = [140, 180, 255], VIO = [160, 120, 255], WH = [255, 255, 255]
      const ig = ease.out(seg(p, 0, .22)), dg = seg(p, .18, .44), hush = seg(p, .44, .52), rush = seg(p, .52, .86), imp = seg(p, .86, 1)
      if (p < .52) { E.aura(cx, cy, H * (.36 + .1 * ig), H * (.82 + .1 * ig), SIL, t * 1.4, a * ig * .85 * (1 - hush)); E.aura(cx, cy, H * .3, H * .7, VIO, t, a * ig * .45 * (1 - hush))
        for (let i = 0; i < 6; i++) E.add({ x: cx + (R() - .5) * H * .8, y: cy + H * (.15 + R() * .3), vx: (R() - .5) * 1.2, vy: -2.5 - R() * 2.5, s: 1.6, d: .018, c: R() < .6 ? WH : SIL })
        if (p < .22) E.text('MASTERED', W * .5, H * .16, 132 * ease.back(seg(p, .04, .12)), SIL, a, -.03) }
      if (dg > 0 && dg < 1) { for (let k = 0; k < 9; k++) { const q = (dg - k * .08) / .3; if (q <= 0 || q >= 1) continue
          const sy = cy + Math.sin(k * 2.3) * H * .28, x = tx + (cx - tx) * q * 1.35
          E.orb(x, sy, H * .03, [255, 110, 90], a); E.orb(x, sy, H * .012, WH, a)
          if (Math.abs(x - cx) < H * .18) for (let j = -1; j <= 1; j++) E.orb(cx + j * H * .14, cy + j * H * .03, H * .22, SIL, a * .1) }
        E.text('ULTRA INSTINCT', W * .5, H * .16, 104 * ease.back(seg(p, .2, .28)), SIL, a * (1 - seg(p, .4, .44)), -.04) }
      if (hush > 0 && rush < .1) { g.save(); g.fillStyle = rgba([0, 0, 0], .8 * a * hush * (1 - rush * 10)); g.fillRect(0, 0, W, H); g.restore(); E.orb(cx, cy, H * .02, WH, a) }
      if (rush > 0 && imp === 0) { const re = ease.inout(rush)
        for (let s = 0; s < 7; s++) { const k = Math.min(1, re * 1.25 - s * .04); if (k <= 0) continue
          const x = cx + (tx - cx) * k, y = cy + (ty - cy) * k + Math.sin(k * 9 + s) * H * .18 * (1 - k)
          E.orb(x, y, H * (.09 - s * .01), s ? SIL : WH, a * (1 - s / 8)) }
        for (let i = 0; i < 10; i++) E.add({ x: cx + (tx - cx) * re + (R() - .5) * H * .3, y: cy + (ty - cy) * re + (R() - .5) * H * .3, vx: -(tx - cx) * .02, vy: (R() - .5) * 5, s: 2, d: .05, c: R() < .4 ? VIO : WH })
        if (R() < .4) { g.save(); g.fillStyle = rgba(WH, .25 * a); g.fillRect(0, 0, W, H); g.restore() }
        E.text('SILVER DRAGON FLASH', W * .5, H * .15, 92 * ease.back(seg(p, .54, .62)), SIL, a, -.04) }
      if (imp > 0) { const ie = ease.out(imp)
        E.orb(tx, ty, H * (.15 + .85 * ie), VIO, a * .5); E.orb(tx, ty, H * (.08 + .5 * ie), SIL, a * .85); E.orb(tx, ty, H * (.04 + .3 * ie), WH, a)
        E.ring(tx, ty, H * 1.4 * ie, 26, SIL, 14, (1 - ie) * a); E.rays(tx, ty, SIL, a * .75 * (1 - imp * .5), t, 110)
        if (imp > .7) { g.save(); g.fillStyle = rgba(WH, (imp - .7) / .3 * a * .85); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_final_three: { col: '#ff9ce0', supreme: 1, long: 1, clearTitle: true, quote: '"Universe 7… TOGETHER!"', timeline: { cut: 420, atk: 2400, hit: 5600, out: 7000, end: 7600 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SUPREME: three auras rise (orange, violet, cyan), three attacks converge into one strike on the target
      const g = E.g, OR = [255, 150, 50], PU = [190, 90, 255], CY = [70, 230, 255], WH = [255, 255, 255], GD = [255, 215, 90]
      const rise = ease.out(seg(p, 0, .3)), line = seg(p, .26, .5), conv = ease.inout(seg(p, .52, .84)), imp = seg(p, .84, 1)
      const P = [[cx - H * .45, cy - H * .05, PU, 'FRIEZA'], [cx, cy + H * .12, CY, '17'], [cx + H * .45, cy - H * .05, OR, 'GOKU']]
      if (p < .52) { P.forEach(([x, y, c], i) => { const k = ease.out(seg(p, i * .06, .26 + i * .06)); E.aura(x, y, H * .22 * k, H * .5 * k, c, t + i * 300, a * k * .75)
          if (R() < .5) E.add({ x: x + (R() - .5) * H * .3, y: y + H * .2, vx: (R() - .5) * 2, vy: -6 - R() * 5, s: 2, d: .03, c }) })
        if (p > .02 && p < .3) E.text('THE FINAL THREE', W * .5, H * .15, 110 * ease.back(seg(p, .04, .12)), GD, a, -.03) }
      if (line > 0 && conv === 0) { P.forEach(([x, y, c, nm], i) => { const k = seg(p, .26 + i * .07, .36 + i * .07); if (k <= 0) return
          E.orb(x, y, H * (.04 + .05 * ease.out(k)), c, a); E.orb(x, y, H * .02, WH, a)
          E.text(nm, x, y - H * .32, 64 * ease.back(k), c, a * (1 - seg(p, .48, .52)), -.03) }) }
      if (conv > 0 && imp === 0) { P.forEach(([x, y, c]) => { const bx = x + (tx - x) * conv, by = y + (ty - y) * conv
          for (let q = 0; q < 12; q++) { const kk = Math.max(0, conv - q * .025); E.orb(x + (tx - x) * kk, y + (ty - y) * kk, H * .05 * (1 - q / 13), c, a * (1 - q / 12) * .7) }
          E.orb(bx, by, H * .07, c, a); E.orb(bx, by, H * .03, WH, a) })
        E.text('COMBINATION', W * .5, H * .15, 104 * ease.back(seg(p, .54, .62)), WH, a, -.04) }
      if (imp > 0) { const ie = ease.out(imp)
        if (imp < .12) { g.save(); g.fillStyle = rgba(WH, (1 - imp / .12) * a * .9); g.fillRect(0, 0, W, H); g.restore() }
        E.orb(tx, ty, H * (.2 + .9 * ie), PU, a * .45); E.orb(tx, ty, H * (.12 + .6 * ie), OR, a * .6); E.orb(tx, ty, H * (.06 + .35 * ie), CY, a * .8); E.orb(tx, ty, H * (.03 + .2 * ie), WH, a)
        for (const [c, k] of [[OR, 0], [CY, 1], [PU, 2]]) E.ring(tx, ty, H * (1.4 - k * .22) * ie, 22 - k * 4, c, 10, (1 - ie) * a)
        E.rays(tx, ty, GD, a * .8 * (1 - imp * .5), t, 120)
        if (imp > .7) { g.save(); g.fillStyle = rgba(WH, (imp - .7) / .3 * a * .8); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_jiren_lb: { col: '#ff2a3a', long: 1, clearTitle: true, quote: '"I will not… LOSE!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // the limit breaks: crimson flare, a red fist of pure force
      const g = E.g, RED = [255, 40, 50], PK = [255, 90, 160], HOT = [255, 230, 200], WH = [255, 255, 255]
      const pw = ease.out(seg(p, 0, .45)), dash = ease.inout(seg(p, .5, .64)), imp = seg(p, .64, 1)
      if (p < .52) { E.aura(cx, cy, H * (.4 + .12 * pw), H * (.85 + .15 * pw), RED, t * 1.3, a * pw); E.aura(cx, cy, H * .3, H * .6, PK, t, a * pw * .5)
        for (let i = 0; i < 8; i++) E.add({ x: cx + (R() - .5) * H * .7, y: cy + H * .35, vx: (R() - .5) * 4, vy: -14 - R() * 8, s: 2.4, d: .035, c: R() < .3 ? PK : RED })
        E.text('LIMIT BROKEN', W * .5, H * .16, 112 * ease.back(seg(p, .06, .14)), RED, a, -.04) }
      if (dash > 0 && imp === 0) { const x = cx + (tx - cx) * dash; for (let q = 0; q < 10; q++) E.orb(x - (tx - cx) * q * .03, ty, H * .07 * (1 - q / 11), RED, a * (1 - q / 10) * .7) }
      if (imp > 0) { const ie = ease.out(imp)
        if (imp < .12) { g.save(); g.fillStyle = rgba(WH, (1 - imp / .12) * a * .9); g.fillRect(0, 0, W, H); g.restore() }
        E.orb(tx, ty, H * (.2 + .8 * ie), RED, a * .6); E.orb(tx, ty, H * (.1 + .4 * ie), HOT, a)
        for (let k = 0; k < 3; k++) E.ring(tx, ty, H * (1.3 - k * .25) * ie, 20 - k * 4, k ? PK : RED, 10, (1 - ie) * a)
        E.text('OVERDRIVE', W * .5, H * .16, 120 * ease.back(seg(p, .66, .74)), HOT, a * (1 - seg(p, .92, 1)), -.04) } } },
  nx_toppo_god: { col: '#c04cff', long: 1, clearTitle: true, quote: '"Hakai."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // a violet sphere of destruction grows in his palm and swallows the target
      const g = E.g, VIO = [180, 70, 255], DK = [60, 10, 90], PK = [255, 120, 255], WH = [255, 255, 255]
      const ch = ease.out(seg(p, 0, .5)), fly = ease.inout(seg(p, .5, .7)), imp = seg(p, .7, 1)
      if (p < .7) { E.aura(cx, cy, H * .34, H * .76, VIO, t, a * ch * .7)
        const ox = cx + H * .22, oy = cy - H * .05, x = ox + (tx - ox) * fly, y = oy + (ty - oy) * fly, r0 = H * (.03 + .12 * ch)
        E.orb(x, y, r0 * 1.8, VIO, a * .6); E.orb(x, y, r0, DK, a); E.ring(x, y, r0 * 1.15, 0, PK, 3, a)
        for (let i = 0; i < 6; i++) { const an = R() * 6.283, d = H * (.2 + R() * .2); E.add({ x: x + Math.cos(an) * d, y: y + Math.sin(an) * d, vx: -Math.cos(an) * 9, vy: -Math.sin(an) * 9, s: 2, d: .05, f: 1, c: PK }) }
        E.text('HAKAI', W * .5, H * .16, 150 * ease.back(seg(p, .1, .2)), VIO, a, -.05) }
      if (imp > 0) { const ie = ease.out(imp)
        E.orb(tx, ty, H * (.1 + .7 * ie), VIO, a * .7); E.orb(tx, ty, H * (.06 + .45 * ie), DK, a * (1 - ie * .5))
        E.ring(tx, ty, H * 1.2 * ie, 20, PK, 10, (1 - ie) * a)
        for (let i = 0; i < 12; i++) E.add({ x: tx + (R() - .5) * H * .4, y: ty + (R() - .5) * H * .4, vx: (R() - .5) * 3, vy: -2 - R() * 4, s: 2.2, d: .03, c: R() < .5 ? VIO : PK }) } } },
  nx_kefla: { col: '#7dff5a', long: 1, clearTitle: true, quote: '"Gigantic… RAY!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // green-gold aura, a wide emerald blast
      const g = E.g, GR = [110, 255, 90], LM = [210, 255, 120], WH = [255, 255, 255]
      const pw = ease.out(seg(p, 0, .45)), fire = ease.out(seg(p, .5, .8)), imp = seg(p, .8, 1)
      if (p < .55) { E.aura(cx, cy, H * (.36 + .1 * pw), H * (.8 + .1 * pw), GR, t * 1.2, a * pw)
        E.text('POTARA FUSION', W * .5, H * .16, 104 * ease.back(seg(p, .06, .14)), LM, a, -.04) }
      if (fire > 0) { const hx = cx + H * .25, len = (W + 80 - hx) * fire
        E.beam(hx, cy, len, H * .5, t, a * (1 - imp * .6), [[1.8, GR, .3], [1, LM, .7], [.45, WH, 1]])
        E.text('GIGANTIC RAY', W * .5, H * .16, 112 * ease.back(seg(p, .5, .58)), GR, a, -.04) }
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.15 + .7 * ie), GR, a * .6); E.orb(tx, ty, H * (.06 + .3 * ie), WH, a); E.ring(tx, ty, H * 1.2 * ie, 20, LM, 10, (1 - ie) * a) } } },
  nx_vegeta_ssbe: { col: '#3ab8ff', long: 1, clearTitle: true, quote: '"FINAL… EXPLOSION!!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // deep-blue evolved aura, then everything he has detonates outward
      const g = E.g, BL = [40, 140, 255], CY = [120, 220, 255], WH = [255, 255, 255]
      const pw = ease.out(seg(p, 0, .5)), blast = ease.out(seg(p, .55, 1))
      if (p < .6) { E.aura(cx, cy, H * (.38 + .12 * pw), H * (.85 + .15 * pw), BL, t * 1.3, a * pw); E.aura(cx, cy, H * .3, H * .65, CY, t, a * pw * .5)
        for (let i = 0; i < 6; i++) E.add({ x: cx + (R() - .5) * H * .6, y: cy + H * .3, vx: (R() - .5) * 3, vy: -12 - R() * 6, s: 2.2, d: .035, c: R() < .4 ? CY : BL })
        E.text('BLUE EVOLUTION', W * .5, H * .16, 104 * ease.back(seg(p, .06, .14)), CY, a, -.04) }
      if (blast > 0) { E.orb(cx, cy, H * (.1 + 1.4 * blast), BL, a * .55 * (1 - blast * .4)); E.orb(cx, cy, H * (.06 + .9 * blast), CY, a * .75); E.orb(cx, cy, H * (.03 + .5 * blast), WH, a)
        for (let k = 0; k < 3; k++) E.ring(cx, cy, H * (1.6 - k * .3) * blast, 24 - k * 5, k ? CY : BL, 12, (1 - blast) * a)
        E.text('FINAL EXPLOSION', W * .5, H * .16, 108 * ease.back(seg(p, .56, .64)), WH, a, -.04)
        if (blast > .75) { g.save(); g.fillStyle = rgba(WH, (blast - .75) / .25 * a * .85); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_jiren_fp: { col: '#ff3a2a', long: 1, clearTitle: true, quote: '"Power is absolute."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // a crimson aura, one step forward, and the air between them explodes - no beam, just force
      const g = E.g, RED = [255, 50, 30], ORA = [255, 150, 60], HOT = [255, 230, 190], WH = [255, 255, 255]
      const pw = ease.out(seg(p, 0, .4)), hush = seg(p, .4, .5), dash = ease.inout(seg(p, .5, .62)), imp = seg(p, .62, 1)
      if (p < .52) { E.aura(cx, cy, H * (.36 + .1 * pw), H * (.8 + .12 * pw), RED, t, a * pw * (1 - hush))
        for (let i = 0; i < 6; i++) E.add({ x: cx + (R() - .5) * H * .6, y: cy + H * .35, vx: (R() - .5) * 3, vy: -12 - R() * 8, s: 2.4, d: .035, c: R() < .3 ? ORA : RED })
        for (let k = 0; k < 2; k++) E.ring(cx, cy, H * (.3 + .4 * ((t * .0015 + k * .5) % 1)), 0, RED, 3, a * pw * .5)
        if (p < .4) E.text('FULL POWER', W * .5, H * .16, 118 * ease.back(seg(p, .06, .14)), ORA, a, -.04) }
      if (hush > 0 && imp < .2) { g.save(); g.fillStyle = rgba([0, 0, 0], .7 * a * hush * (1 - imp * 5)); g.fillRect(0, 0, W, H); g.restore() }
      if (dash > 0 && imp === 0) { const x = cx + (tx - cx) * dash; for (let q = 0; q < 10; q++) E.orb(x - (tx - cx) * q * .03, ty + (cy - ty) * (1 - dash), H * .06 * (1 - q / 11), RED, a * (1 - q / 10) * .6)
        g.save(); g.strokeStyle = rgba(HOT, a * .8); g.lineWidth = 3; for (let q = 0; q < 8; q++) { const yy = ty + (R() - .5) * H * .6; g.beginPath(); g.moveTo(x - H * .5, yy); g.lineTo(x, yy); g.stroke() } g.restore() }
      if (imp > 0) { const ie = ease.out(imp)
        if (imp < .12) { g.save(); g.fillStyle = rgba(WH, (1 - imp / .12) * a * .9); g.fillRect(0, 0, W, H); g.restore() }
        for (let k = 0; k < 4; k++) { const q = Math.max(0, ie - k * .12); E.ring(tx, ty, H * 1.5 * q, 26 - k * 4, k % 2 ? ORA : RED, 12, (1 - q) * a) }
        E.orb(tx, ty, H * (.1 + .55 * ie), RED, a * .6 * (1 - imp * .4)); E.orb(tx, ty, H * (.05 + .28 * ie), HOT, a * (1 - imp * .5)); E.rays(tx, ty, ORA, a * .8 * (1 - imp * .5), t, 110)
        if (imp < .5) E.text('POWER IMPACT!!', W * .5, H * .16, 140 * ease.back(seg(p, .62, .7)), WH, a, -.05) } } },
  nx_vegeta_ssb_top: { col: '#5ad8ff', long: 1, clearTitle: true, quote: '"FINAL… FLASH!!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // arms thrown wide, two sparks charge in his palms, they meet and a golden-blue beam tears across the screen
      const g = E.g, CY = [80, 220, 255], GOLD = [255, 220, 100], YEL = [255, 245, 170], WH = [255, 255, 255]
      const ch = ease.out(seg(p, 0, .48)), meet = ease.inout(seg(p, .48, .56)), fire = ease.out(seg(p, .58, .82)), imp = seg(p, .82, 1)
      const hx = cx + H * .22, hy = cy - H * .02, spread = H * .3 * (1 - meet)
      if (p < .6) { E.aura(cx, cy, H * .38, H * .8, CY, t, a * ch * (1 - meet * .5))
        for (const s of [-1, 1]) { const px = hx - H * .1, py = hy + s * spread; E.orb(px, py, H * (.02 + .05 * ch), GOLD, a); E.orb(px, py, H * .02 * (1 + ch), WH, a)
          for (let q = 0; q < 1; q++) E.bolt(px + (R() - .5) * H * .3, py + (R() - .5) * H * .3, px, py, YEL, a * ch * .8, 6, 18) }
        for (let i = 0; i < 5; i++) E.add({ x: cx + (R() - .5) * H * .6, y: cy + H * .3, vx: (R() - .5) * 2, vy: -10 - R() * 8, s: 2, d: .04, c: R() < .3 ? GOLD : CY })
        if (p < .48) E.text('FINAL…', W * .5, H * .16, 116 * ease.back(seg(p, .04, .12)), GOLD, a, -.04) }
      if (meet > 0 && fire === 0) { E.orb(hx, hy, H * .1 * (1 + meet), YEL, a); E.orb(hx, hy, H * .05, WH, a); E.ring(hx, hy, H * .3 * meet, 0, GOLD, 3, a * (1 - meet)) }
      if (fire > 0) { const len = (W + 80 - hx) * fire, base = H * .42
        if (fire < .15) { g.save(); g.fillStyle = rgba(YEL, (1 - fire / .15) * .8 * a); g.fillRect(0, 0, W, H); g.restore() }
        E.beam(hx, hy, len, base, t, a * (1 - imp * .6), [[2, CY, .16], [1.4, GOLD, .45], [.9, YEL, .85], [.4, WH, 1]])
        for (let q = 0; q < 2; q++) { const x0 = hx + R() * len; E.bolt(x0, hy - base * .55, x0 + 100, hy + base * .55, CY, a * .6, 7, 30) }
        for (let i = 0; i < 8; i++) E.add({ x: hx + R() * len, y: hy + (R() - .5) * base * 1.3, vx: 26 + R() * 10, vy: (R() - .5) * 5, s: 2.2, d: .05, c: R() < .3 ? CY : WH })
        if (p < .74) E.text('FLASH!!', W * .5, H * .16, 150 * ease.back(seg(p, .58, .66)), WH, a, -.05) }
      if (imp > 0) { const ie = ease.out(imp)
        E.orb(tx, ty, H * (.15 + .8 * ie), GOLD, a * .55); E.orb(tx, ty, H * (.07 + .45 * ie), YEL, a * .85); E.orb(tx, ty, H * (.04 + .25 * ie), WH, a)
        E.ring(tx, ty, H * 1.3 * ie, 26, CY, 14, (1 - ie) * a); E.rays(tx, ty, GOLD, a * .75 * (1 - imp * .5), t, 100)
        if (imp > .7) { g.save(); g.fillStyle = rgba(WH, (imp - .7) / .3 * a * .8); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_vegeta_ssj4: { col: '#5aff7a', long: 1, clearTitle: true, quote: '"Final Shine… ATTACK!!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // crimson SSJ4 aura, a green-white sphere in one open palm, then a wide green wave
      const g = E.g, RED = [255, 60, 70], GRN = [90, 255, 120], LIM = [200, 255, 190], WH = [255, 255, 255]
      const ch = ease.out(seg(p, 0, .5)), hush = seg(p, .5, .58), fire = ease.out(seg(p, .58, .82)), imp = seg(p, .82, 1)
      const hx = cx + H * .26, hy = cy
      if (p < .6) { E.aura(cx, cy, H * .38, H * .8, RED, t, a * ch * (1 - hush))
        for (let i = 0; i < 5; i++) E.add({ x: cx + (R() - .5) * H * .6, y: cy + H * .3, vx: (R() - .5) * 2, vy: -10 - R() * 8, s: 2.2, d: .04, c: R() < .3 ? GRN : RED })
        const r0 = H * (.02 + .09 * ch) * (1 - .5 * hush)
        for (let i = 0; i < 7; i++) { const an = R() * 6.283, d = H * (.2 + R() * .25); E.add({ x: hx + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 11, vy: -Math.sin(an) * 11, s: 2, d: .05, f: 1, c: R() < .5 ? WH : GRN }) }
        for (let q = 0; q < 2; q++) { const an = R() * 6.283; E.bolt(hx, hy, hx + Math.cos(an) * r0 * 2.6, hy + Math.sin(an) * r0 * 2.6, LIM, a * .8, 5, 14) }
        E.orb(hx, hy, r0 * 2, GRN, a * .6); E.orb(hx, hy, r0, LIM, a); E.orb(hx, hy, r0 * .5, WH, a)
        if (p < .5) E.text('FINAL SHINE…', W * .5, H * .16, 112 * ease.back(seg(p, .04, .12)), GRN, a, -.04) }
      if (hush > 0 && fire < 1) { g.save(); g.fillStyle = rgba([0, 0, 0], .65 * a * (hush - fire)); g.fillRect(0, 0, W, H); g.restore() }
      if (fire > 0) { const len = (W + 80 - hx) * fire, base = H * .4
        if (fire < .15) { g.save(); g.fillStyle = rgba(LIM, (1 - fire / .15) * .8 * a); g.fillRect(0, 0, W, H); g.restore() }
        E.beam(hx, hy, len, base, t, a * (1 - imp * .6), [[2, GRN, .16], [1.4, GRN, .45], [.9, LIM, .85], [.4, WH, 1]])
        for (let i = 0; i < 8; i++) E.add({ x: hx + R() * len, y: hy + (R() - .5) * base * 1.3, vx: 26 + R() * 10, vy: (R() - .5) * 5, s: 2.2, d: .05, c: R() < .3 ? RED : WH })
        if (p < .74) E.text('ATTACK!!', W * .5, H * .16, 150 * ease.back(seg(p, .58, .66)), WH, a, -.05) }
      if (imp > 0) { const ie = ease.out(imp)
        E.orb(tx, ty, H * (.15 + .8 * ie), GRN, a * .55); E.orb(tx, ty, H * (.07 + .45 * ie), LIM, a * .85); E.orb(tx, ty, H * (.04 + .25 * ie), WH, a)
        E.ring(tx, ty, H * 1.3 * ie, 26, GRN, 14, (1 - ie) * a); E.ring(tx, ty, H * 1 * ie, 18, RED, 8, (1 - ie) * a); E.rays(tx, ty, GRN, a * .75 * (1 - imp * .5), t, 100)
        if (imp > .7) { g.save(); g.fillStyle = rgba(WH, (imp - .7) / .3 * a * .8); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_gogeta_ssj4: { col: '#4ff0ff', supreme: 1, long: 1, clearTitle: true, quote: '"Big Bang… KAMEHAMEHA!!"', timeline: { cut: 420, atk: 2300, hit: 5600, out: 6900, end: 7500 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SUPREME: crimson power-up, a planet-sized sphere, a dead-silent beat, then the beam that ends the fight
      const g = E.g, RED = [255, 40, 60], CY = [80, 240, 255], ICE = [200, 250, 255], WH = [255, 255, 255], GOLD = [255, 215, 110]
      const sx = cx + H * .34, sy = cy - H * .02
      const pw = ease.out(seg(p, 0, .22)), ch = ease.out(seg(p, .18, .5)), hush = seg(p, .5, .57), fire = ease.out(seg(p, .57, .8)), imp = seg(p, .8, 1)
      // A. crimson SSJ4 aura erupts
      if (p < .6) { E.aura(cx, cy, H * (.35 + .1 * pw), H * (.8 + .15 * pw), RED, t, a * pw * (1 - hush))
        for (let i = 0; i < 6; i++) E.add({ x: cx + (R() - .5) * H * .5, y: cy + H * .35, vx: (R() - .5) * 2, vy: -14 - R() * 10, s: 2.2, d: .03, c: R() < .25 ? GOLD : RED })
        if (p < .24) E.text('BIG BANG…', W * .5, H * .16, 110 * ease.back(seg(p, .02, .1)), GOLD, a * (1 - seg(p, .2, .24)), -.04) }
      // B. sphere charge: everything is dragged into his palms
      if (p > .18 && p < .57) { const r0 = H * (.03 + .19 * ch) * (1 - .55 * hush)
        for (let k = 0; k < 3; k++) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(sx, sy); g.rotate(t * .004 * (k + 1) + k); g.strokeStyle = rgba(k === 1 ? RED : CY, .55 * a * ch); g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, r0 * (1.7 + k * .35), r0 * (.5 + k * .1), 0, 0, 7); g.stroke(); g.restore() }
        for (let i = 0; i < 10; i++) { const an = R() * 6.283, d = H * (.25 + R() * .35); E.add({ x: sx + Math.cos(an) * d, y: sy + Math.sin(an) * d, vx: -Math.cos(an) * 16, vy: -Math.sin(an) * 16, s: 2.2, d: .05, f: 1, c: R() < .3 ? RED : R() < .5 ? WH : CY }) }
        for (let q = 0; q < 3; q++) E.bolt(sx + (R() - .5) * H * .8, sy + (R() - .5) * H * .8, sx, sy, R() < .5 ? RED : CY, a * ch * .9, 9, 30)
        E.orb(sx, sy, r0 * 1.6, CY, a * .5); E.orb(sx, sy, r0, ICE, a); E.orb(sx, sy, r0 * .5, WH, a)
        if (p > .26 && p < .5) E.text('KAMEHAMEHA', W * .5, H * .15, 104 * ease.back(seg(p, .26, .34)), CY, a, -.04) }
      // C. the hush: the world goes dark, the sphere compresses to a white point, one beat of silence
      if (hush > 0 && fire < 1) { g.save(); g.fillStyle = rgba([0, 0, 0], .72 * a * (hush - fire)); g.fillRect(0, 0, W, H); g.restore()
        if (fire === 0) { E.orb(sx, sy, H * .03, WH, a); E.ring(sx, sy, H * .25 * (1 - hush) + 4, 0, WH, 3, a * hush) } }
      // D. the beam: screen-filling, wrapped in crimson lightning, shockwaves pouring off the origin
      if (fire > 0) { const len = (W + 80 - sx) * fire, base = H * .5 * (1 - .15 * imp)
        if (fire < .2) { g.save(); g.fillStyle = rgba(WH, (1 - fire / .2) * .9 * a); g.fillRect(0, 0, W, H); g.restore() }
        E.beam(sx, sy, len, base, t, a * (1 - imp * .6), [[2.2, CY, .14], [1.6, CY, .35], [1.05, [130, 235, 255], .7], [.6, ICE, .95], [.26, WH, 1]])
        g.save(); g.globalCompositeOperation = 'lighter'
        for (const [ph, col] of [[0, RED], [Math.PI, [255, 120, 140]]]) { g.strokeStyle = rgba(col, .9 * a); g.lineWidth = 5; g.shadowColor = rgba(RED, 1); g.shadowBlur = 18; g.beginPath(); for (let x = 0; x <= len; x += 10) { const y = sy + Math.sin(x * .02 - t * .03 + ph) * base * .42; x ? g.lineTo(sx + x, y) : g.moveTo(sx, y) } g.stroke() }
        g.restore()
        if (R() < .35) E.ring(sx, sy, base * .3, 14, R() < .5 ? CY : WH, 6, .8 * a)
        for (let q = 0; q < 2; q++) { const x0 = sx + R() * len; E.bolt(x0, sy - base * .6, x0 + 120, sy + base * .6, R() < .5 ? RED : WH, a * .7, 8, 40) }
        for (let i = 0; i < 10; i++) E.add({ x: sx + R() * len, y: sy + (R() - .5) * base * 1.4, vx: 26 + R() * 10, vy: (R() - .5) * 6, s: 2.4, d: .05, c: R() < .2 ? RED : WH })
        if (fire > .5 && imp < .4) E.text('×100', W * .6, H * .26, 150 * ease.back(seg(p, .66, .72)), GOLD, a * (1 - seg(p, .86, .9)), -.1) }
      // E. impact: the target disappears inside a second sun, then white-out
      if (imp > 0) { const ie = ease.out(imp)
        E.orb(tx, ty, H * (.15 + .9 * ie), CY, a * .55); E.orb(tx, ty, H * (.1 + .7 * ie), ICE, a * .85); E.orb(tx, ty, H * (.05 + .45 * ie), WH, a)
        E.ring(tx, ty, H * 1.4 * ie, 30, CY, 16, (1 - ie) * a); E.ring(tx, ty, H * 1.1 * ie, 24, RED, 8, (1 - ie) * a)
        E.rays(tx, ty, CY, a * .8 * (1 - imp * .5), t, 110)
        if (imp > .6) { g.save(); g.fillStyle = rgba(WH, (imp - .6) / .4 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_majin_vegeta: { col: '#ffcf4a', long: 1, clearTitle: true, quote: '"This is the end. For all of you."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // the prince spends everything: gold light gathers, then the whole screen goes white
      const GLD = [255, 205, 80], HOT = [255, 250, 225], RED = [255, 80, 60], charge = ease.out(seg(p, 0, .55)), blast = ease.out(seg(p, .55, .9)), fade = seg(p, .9, 1)
      if (p < .55) { E.text(p < .28 ? 'NO MASTER…' : 'BUT ME!!', W * .5, H * .17, p < .28 ? 96 : 140, p < .28 ? [255, 200, 190] : GLD, a, -.05)
        E.aura(cx, cy, H * .4, H * .7, GLD, t, a * charge)
        for (let i = 0; i < 10; i++) { const an = R() * 6.283, d = H * (.2 + R() * .25); E.add({ x: cx + Math.cos(an) * d, y: cy + Math.sin(an) * d, vx: -Math.cos(an) * 10, vy: -Math.sin(an) * 10, s: 2.4, d: .05, f: 1, c: R() < .3 ? RED : GLD }) }
        for (let q = 0; q < 2; q++) E.bolt(cx + (R() - .5) * 260, cy + (R() - .5) * 260, cx, cy, GLD, a * charge * .8, 6, 18)
        E.orb(cx, cy, H * .05 * (1 + charge), HOT, a) }
      else {
        if (p < .7) E.text('FINAL EXPLOSION!!', W * .5, H * .17, 124 * ease.back(seg(p, .55, .66)), HOT, a, -.05)
        E.orb(cx, cy, H * (.1 + 1.1 * blast), GLD, a * (1 - fade) * .9); E.orb(cx, cy, H * (.06 + .8 * blast), HOT, a * (1 - fade))
        E.ring(cx, cy, H * 1.2 * blast, 26, GLD, 14, (1 - blast) * a); E.rays(cx, cy, GLD, a * (1 - fade) * .7, t, 80) } } },
  nx_goku_vegeta_rivals: { col: '#4fa8ff', long: 1, clearTitle: true, quote: '"Come on, Kakarot!! Show me everything!!"', timeline: { cut: 420, atk: 2000, hit: 6800, out: 8200, end: 8800 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // the screen tears in two: Majin Vegeta left, SSJ2 Goku right. Big Bang vs Kamehameha meet in the middle, then fold into one blast
      const g = E.g, GLD = [255, 205, 70], VEG = [120, 170, 255], MAJ = [255, 60, 150], KAM = [90, 220, 255], HOT = [255, 250, 230]
      const tear = ease.out(seg(p, 0, .1)), chg = ease.out(seg(p, .1, .4)), clash = seg(p, .4, .7), fold = ease.inout(seg(p, .7, .78)), blow = ease.out(seg(p, .78, 1))
      const sh = (clash > 0 && fold < 1 ? 14 * clash : 0) + (blow > 0 && blow < .3 ? 26 * (1 - blow / .3) : 0), ox = (R() - .5) * sh, oy = (R() - .5) * sh
      const mid = W * .5 + ox, lx = W * .2 + ox, rx = W * .8 + ox, hy = cy + oy
      // 1 · the tear: a jagged white seam rips down the middle, each half floods with its fighter's colour
      if (fold < 1) { const k = a * (1 - fold)
        g.globalCompositeOperation = 'lighter'
        const lg = g.createLinearGradient(0, 0, mid, 0); lg.addColorStop(0, rgba(MAJ, .26 * tear * k)); lg.addColorStop(1, rgba(GLD, .05 * k)); g.fillStyle = lg; g.fillRect(0, 0, mid, H)
        const rg = g.createLinearGradient(W, 0, mid, 0); rg.addColorStop(0, rgba(KAM, .26 * tear * k)); rg.addColorStop(1, rgba(GLD, .05 * k)); g.fillStyle = rg; g.fillRect(mid, 0, W - mid, H)
        const seamA = k * (clash > 0 ? 1 - clash : 1)
        if (seamA > .02) { for (let q = 0; q < 2; q++) E.bolt(mid, -20, mid + (R() - .5) * 30, H * tear + 20, WHITE, seamA, 22, 34); if (R() < .4) E.bolt(mid, R() * H, mid + (R() < .5 ? -1 : 1) * W * .12, R() * H, R() < .5 ? MAJ : KAM, seamA * .7, 8, 30) }
        if (p < .1) E.ring(mid, H * .5, H * .1, 22, WHITE, 6, .6 * a) }
      // 2 · the names, then both charge on their own side
      if (p > .03 && p < .4) { const n = ease.back(seg(p, .03, .1)), fade = 1 - seg(p, .3, .4)
        E.text('KAKAROT!!', W * .25, H * .24, Math.min(92, W * .07) * n, MAJ, a * fade, -.06); E.text('VEGETA!!', W * .75, H * .24, Math.min(92, W * .07) * n, KAM, a * fade, .06)
        E.aura(lx, hy, H * .3, H * .6, GLD, t, a * chg * .7); E.aura(rx, hy, H * .3, H * .6, GLD, t + 400, a * chg * .7)
        if (R() < .5) E.bolt(lx + (R() - .5) * H * .25, hy - H * .3, lx + (R() - .5) * H * .25, hy + H * .2, MAJ, a * chg, 8, 22)
        if (R() < .5) E.bolt(rx + (R() - .5) * H * .25, hy - H * .3, rx + (R() - .5) * H * .25, hy + H * .2, KAM, a * chg, 8, 22)
        if (p > .2) { E.text('BIG BANG…', W * .25, H * .7, Math.min(70, W * .05), VEG, a * fade, -.03); E.text('KA… ME… HA… ME…', W * .75, H * .7, Math.min(62, W * .045), KAM, a * fade, .03) }
        for (const [x, c] of [[lx + H * .1, VEG], [rx - H * .1, KAM]]) { E.orb(x, hy, H * (.02 + .07 * chg), c, a); E.orb(x, hy, H * (.01 + .03 * chg), HOT, a)
          for (let i = 0; i < 4; i++) { const an = R() * 6.283, d = H * (.12 + R() * .14); E.add({ x: x + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 9, vy: -Math.sin(an) * 9, s: 2.2, d: .05, f: 1, c: c }) } }
        if (R() < .1) { E.ring(lx + H * .1, hy, H * .06, 8, VEG, 5, .6); E.ring(rx - H * .1, hy, H * .06, 8, KAM, 5, .6) } }
      // 3 · the struggle: both beams fire and grind against each other, the clash point shoving back and forth
      if (clash > 0 && fold < 1) { const k = a * (1 - fold), push = Math.sin(clash * 19) * W * .05 * (1 - clash * .5) + Math.sin(t * .03) * 8, X = mid + push
        const sxL = lx + H * .1, sxR = rx - H * .1, grow = Math.min(1, clash * 6)
        E.beam(sxL, hy, (X - sxL) * grow, H * .13, t, k * .8, [[1.8, VEG, .3], [1.2, VEG, .5], [.7, [150, 190, 255], .6], [.3, WHITE, .8]])
        E.beam(sxR, hy, (sxR - X) * grow, H * .13, t, k * .8, [[1.8, KAM, .3], [1.2, KAM, .5], [.7, [140, 235, 255], .6], [.3, WHITE, .8]], -1)
        if (grow >= 1) { const r = H * (.05 + .02 * Math.sin(t * .05) + .04 * clash)
          E.orb(X, hy, r * 1.2, GLD, k * .6); E.orb(X, hy, r * .5, HOT, k * .8)
          if (R() < .5) E.ring(X, hy, r, 14 + clash * 10, R() < .5 ? VEG : KAM, 8, .7 * k)
          for (let i = 0; i < 10; i++) { const an = (R() - .5) * 2.4 + (R() < .5 ? 1.57 : -1.57), v = 18 + R() * 22; E.add({ x: X, y: hy, vx: Math.cos(an) * v, vy: Math.sin(an) * v, s: 2.6, d: .03, f: .95, c: R() < .33 ? VEG : R() < .5 ? KAM : HOT }) }
          if (R() < .35) E.bolt(X, hy, X + (R() - .5) * W * .4, hy + (R() < .5 ? -1 : 1) * H * (.2 + R() * .3), WHITE, .8 * k, 9, 28)
          E.text('HAAAAAAA!!', W * .5 + push * .4, H * .24, Math.min(120, W * .09) + 10 * Math.sin(t * .04), HOT, k * Math.min(1, clash * 4), (R() - .5) * .04) } }
      // 4 · the fold: rivals stop fighting each other, the clash point turns white and rolls onto the enemy
      if (fold > 0 && blow <= 0) { const X = mid + (tx - mid) * fold, Y = hy + (ty - hy) * fold, r = H * (.08 - .02 * fold)
        E.orb(X, Y, r * 1.4, GLD, a * .8); E.orb(X, Y, r * .6, HOT, a * .9)
        E.beam(lx + H * .1, hy, Math.hypot(X - lx, Y - hy) * .9, H * .2, t, a * (1 - fold * .6), [[1.2, VEG, .5], [.5, WHITE, .9]])
        E.text('TOGETHER!!', W * .5, H * .24, Math.min(130, W * .1) * ease.back(fold), GLD, a, -.04) }
      // 5 · impact: double-coloured shockwave, white-out, the name slams in
      if (blow > 0) { const R2 = H * 1.8 * blow
        E.orb(tx, ty, R2 * .45, VEG, a * (1 - blow) * .8); E.orb(tx, ty, R2 * .35, KAM, a * (1 - blow) * .7); E.orb(tx, ty, R2 * .22, HOT, a * (1 - blow))
        E.ring(tx, ty, R2 * .55, 26, MAJ, 16, (1 - blow) * a); E.ring(tx, ty, R2 * .45, 22, KAM, 12, (1 - blow) * a); E.ring(tx, ty, R2 * .3, 18, GLD, 10, (1 - blow) * a)
        E.rays(tx, ty, GLD, a * (1 - blow) * .9, t, 110)
        if (blow < .5) E.burst(tx, ty, R() < .5 ? VEG : KAM, 10, 30, 3.4)
        g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(HOT, .75 * Math.max(0, 1 - blow * 4) * a); g.fillRect(0, 0, W, H)
        if (blow > .08) { const n = ease.back(seg(p, .8, .88)), f = 1 - seg(p, .94, 1)
          E.text("RIVALS' CLASH!!", W * .5, H * .26, Math.min(150, W * .1) * n, GLD, a * f, -.05)
          E.text('BLOOD RIVALS', W * .5, H * .26 + Math.min(100, W * .07) * n, Math.min(46, W * .035) * n, WHITE, a * f * .9, -.05) } } } },
  nx_trunks_future_rage: { col: '#ffd23a', long: 1, clearTitle: true, quote: '"You took everything from me!!"', timeline: { cut: 420, atk: 2100, hit: 6600, out: 8000, end: 8600 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // a lost future cracks open behind him, two golden suns in his palms slam together, and a Final Flash wipes the screen
      const g = E.g, GLD = [255, 210, 60], AMB = [255, 150, 30], HOT = [255, 252, 225], ASH = [120, 110, 140], BLU = [120, 190, 255]
      const ruin = ease.out(seg(p, 0, .14)), spread = ease.out(seg(p, .14, .42)), clap = ease.inout(seg(p, .42, .5)), fire = ease.out(seg(p, .5, .78)), blow = ease.out(seg(p, .78, 1))
      const sh = (fire > 0 && blow <= 0 ? 12 + 16 * fire : 0) + (blow > 0 && blow < .3 ? 30 * (1 - blow / .3) : 0) + (clap > .8 && fire <= 0 ? 20 : 0), ox = (R() - .5) * sh, oy = (R() - .5) * sh
      const hx = cx + ox, hy = cy + oy
      // 1 · the ruined future: grey cracks spread across a dark screen, ash drifts up, his rage line
      if (p < .5) { const k = a * (1 - seg(p, .4, .5))
        g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba([10, 8, 16], .55 * ruin * k); g.fillRect(0, 0, W, H)
        for (let i = 0; i < 3; i++) if (R() < .5 * ruin) E.bolt(R() * W, R() < .5 ? 0 : H, hx + (R() - .5) * W * .3, hy + (R() - .5) * H * .3, ASH, .55 * k, 10, 26)
        for (let i = 0; i < 4; i++) E.add({ x: R() * W, y: H + 10, vx: (R() - .5) * 2, vy: -3 - R() * 4, s: 1.6 + R() * 2, d: .012, f: 1, c: R() < .3 ? AMB : ASH })
        if (p < .16) E.text('YOU TOOK EVERYTHING…', W * .5, H * .24, Math.min(84, W * .062) * ease.back(seg(p, .01, .07)), ASH, k, -.04) }
      // 2 · arms flung wide: a gold orb in each palm, lightning arcing between them across his body
      if (spread > 0 && fire <= 0) { const k = a, gap = W * .3 * (1 - clap), lx = hx - gap, rx = hx + gap, r = H * (.035 + .06 * spread)
        E.aura(hx, hy, H * .34, H * .66, GLD, t, k * spread * .75); E.aura(hx, hy, H * .24, H * .5, AMB, t + 300, k * spread * .5)
        for (const x of [lx, rx]) { E.orb(x, hy, r * 1.6, AMB, k * .6); E.orb(x, hy, r, GLD, k * .85); E.orb(x, hy, r * .45, HOT, k)
          if (R() < .25) E.ring(x, hy, r * 1.4, 10, GLD, 5, .7 * k)
          for (let i = 0; i < 5; i++) { const an = R() * 6.283, d = H * (.12 + R() * .16); E.add({ x: x + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 10, vy: -Math.sin(an) * 10, s: 2.2, d: .05, f: 1, c: R() < .3 ? HOT : GLD }) } }
        if (clap <= 0 && R() < .7) E.bolt(lx, hy, rx, hy + (R() - .5) * H * .1, R() < .5 ? GLD : HOT, .8 * k, 12, 26)
        if (R() < .4) E.bolt(hx + (R() - .5) * W * .5, -10, hx + (R() - .5) * H * .2, hy - H * .2, GLD, .6 * k, 8, 22)
        const n = ease.back(seg(p, .16, .24)); E.text('FINAL…', W * .5, H * .24, Math.min(120, W * .09) * n, GLD, k * (1 - clap), -.05)
        if (clap > 0) { E.ring(hx, hy, H * .25 * clap, 26, HOT, 12, (1 - clap * .5) * k); E.text('FLASH!!', W * .5, H * .24, Math.min(160, W * .12) * ease.back(clap), HOT, k, -.06) } }
      // 3 · the Final Flash: a wall of gold light from his palms to the far edge, thick enough to fill the screen
      if (fire > 0 && blow < 1) { const k = a * (1 - blow), len = Math.max(W * .4, (W + 80 - hx) * Math.min(1, fire * 2.2)), base = H * (.2 + .2 * fire)
        E.beam(hx, hy, len, base, t, k, [[2.2, AMB, .25], [1.6, GLD, .45], [1.05, [255, 230, 130], .6], [.6, HOT, .85], [.25, WHITE, 1]])
        E.orb(hx, hy, base * .9, GLD, k * .8); E.orb(hx, hy, base * .5, HOT, k)
        for (let i = 0; i < 14; i++) { const y = hy + (R() - .5) * base * 2.2; E.add({ x: hx + R() * len, y, vx: 30 + R() * 30, vy: (R() - .5) * 4, s: 2 + R() * 2, d: .04, f: .98, c: R() < .4 ? HOT : GLD }) }
        if (R() < .5) E.bolt(hx + R() * len, hy - base * 1.2, hx + R() * len, hy + base * 1.2, BLU, .5 * k, 8, 20)
        g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(GLD, .18 * fire * k); g.fillRect(0, 0, W, H)
        E.text('HAAAAAAAAA!!', W * .5, H * .2, Math.min(130, W * .1) + 8 * Math.sin(t * .05), HOT, k * Math.min(1, fire * 4), (R() - .5) * .04) }
      // 4 · impact: the screen whites out gold, rings tear outward, title slams in
      if (blow > 0) { const R2 = H * 2 * blow
        E.orb(tx, ty, R2 * .5, GLD, a * (1 - blow) * .9); E.orb(tx, ty, R2 * .3, HOT, a * (1 - blow))
        E.ring(tx, ty, R2 * .6, 28, AMB, 18, (1 - blow) * a); E.ring(tx, ty, R2 * .45, 22, GLD, 12, (1 - blow) * a); E.ring(tx, ty, R2 * .3, 16, HOT, 8, (1 - blow) * a)
        E.rays(tx, ty, GLD, a * (1 - blow), t, 120)
        if (blow < .5) E.burst(tx, ty, R() < .5 ? GLD : HOT, 12, 34, 3.6)
        g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(HOT, .85 * Math.max(0, 1 - blow * 3.5) * a); g.fillRect(0, 0, W, H)
        if (blow > .08) { const n = ease.back(seg(p, .8, .88)), f = 1 - seg(p, .94, 1)
          E.text('FINAL FLASH!!', W * .5, H * .26, Math.min(160, W * .11) * n, GLD, a * f, -.05)
          E.text('RAGE OF A LOST FUTURE', W * .5, H * .26 + Math.min(100, W * .07) * n, Math.min(42, W * .032) * n, WHITE, a * f * .9, -.05) } } } },
  nx_goku_ssb_kaioken: { col: '#b04aff', long: 1, clearTitle: true, quote: '"My body can’t take this for long!!"', timeline: { cut: 420, atk: 2200, hit: 6800, out: 8200, end: 8800 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // blue aura, then the Kaioken explodes over it stage by stage (x2 to x20), body cracking with strain, then a blue Kamehameha wrapped in a red spiral
      const g = E.g, BLU = [70, 190, 255], CY = [150, 235, 255], RED = [255, 40, 60], MAG = [255, 60, 170], HOT = [255, 245, 250]
      const blue = ease.out(seg(p, 0, .12)), kai = seg(p, .12, .44), kame = ease.out(seg(p, .44, .56)), fire = ease.out(seg(p, .56, .8)), blow = ease.out(seg(p, .8, 1))
      const STG = ['×2', '×3', '×4', '×10', '×20'], si = Math.min(4, Math.floor(kai * 5)), sub = (kai * 5) % 1
      const sh = (kai > 0 && kame <= 0 ? 4 + si * 4 : 0) + (fire > 0 && blow <= 0 ? 18 : 0) + (blow > 0 && blow < .3 ? 30 * (1 - blow / .3) : 0), ox = (R() - .5) * sh, oy = (R() - .5) * sh
      const hx = cx + ox, hy = cy + oy
      // 1 · Super Saiyan Blue: a calm cyan aura
      if (p < .56) E.aura(hx, hy, H * .3, H * .6, BLU, t, a * blue * (kai > 0 ? .6 : .8))
      if (p < .12) E.text('SUPER SAIYAN BLUE', W * .5, H * .24, Math.min(80, W * .06) * ease.back(seg(p, .01, .06)), CY, a, -.04)
      // 2 · Kaioken stacks: each stage a bigger red flare, screen pulse, the multiplier slams bigger every time, strain cracks
      if (kai > 0 && kame <= 0) { const k = a, lvl = (si + 1) / 5
        E.aura(hx, hy, H * (.32 + .1 * lvl), H * (.62 + .2 * lvl), RED, t, k * (.5 + .4 * lvl)); E.aura(hx, hy, H * .26, H * .5, MAG, t + 200, k * .35 * lvl)
        if (sub < .18) { E.ring(hx, hy, H * (.2 + .6 * sub / .18), 18 + si * 6, RED, 10, (1 - sub / .18) * k); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(RED, .28 * (1 - sub / .18) * k); g.fillRect(0, 0, W, H) }
        E.text('KAIOKEN', W * .5, H * .17, Math.min(70, W * .05), RED, k, -.03)
        E.text(STG[si] + '!!', W * .5, H * .29, Math.min(110 + si * 24, W * (.08 + si * .018)) * ease.back(Math.min(1, sub * 4)), si === 4 ? HOT : RED, k, (R() - .5) * .03 * si)
        for (let i = 0; i < 2 + si * 2; i++) if (R() < .6) E.bolt(hx + (R() - .5) * H * .3, hy + (R() - .5) * H * .5, hx + (R() - .5) * H * .5, hy + (R() - .5) * H * .6, R() < .5 ? RED : HOT, .7 * k, 6, 18)
        for (let i = 0; i < 4 + si * 2; i++) E.add({ x: hx + (R() - .5) * H * .4, y: hy + H * .3, vx: (R() - .5) * 3, vy: -8 - R() * 10 * lvl, s: 2 + R() * 2, d: .03, f: 1, c: R() < .5 ? RED : MAG }) }
      // 3 · Kamehameha charge: a blue orb in red flame cupped at his side
      if (kame > 0 && fire <= 0) { const k = a, ox2 = hx - H * .12, r = H * (.05 + .08 * kame)
        E.aura(hx, hy, H * .42, H * .8, RED, t, k * .8)
        E.orb(ox2, hy, r * 1.8, RED, k * .6); E.orb(ox2, hy, r, BLU, k * .9); E.orb(ox2, hy, r * .45, HOT, k)
        E.ring(ox2, hy, r * 1.3, 10, MAG, 6, .7 * k)
        for (let i = 0; i < 8; i++) { const an = R() * 6.283, d = H * (.14 + R() * .18); E.add({ x: ox2 + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 12, vy: -Math.sin(an) * 12, s: 2.4, d: .05, f: 1, c: R() < .5 ? RED : BLU }) }
        E.text('KA… ME… HA… ME…', W * .5, H * .24, Math.min(100, W * .075), CY, k, -.04) }
      // 4 · the beam: blue core, red Kaioken spiral twisting around it, the screen strobing red/blue
      if (fire > 0 && blow < 1) { const k = a * (1 - blow), len = Math.max(W * .4, (W + 80 - hx) * Math.min(1, fire * 2.4)), base = H * (.16 + .12 * fire)
        E.beam(hx, hy, len, base, t, k, [[2.3, RED, .3], [1.6, MAG, .35], [1.1, BLU, .6], [.6, CY, .8], [.25, WHITE, 1]])
        for (let i = 0; i < 26; i++) { const u = i / 26, x = hx + u * len, ph = t * .02 + u * 18
          for (const sgn of [1, -1]) E.orb(x, hy + Math.sin(ph) * base * 1.3 * sgn, H * .018, RED, k * .8) }
        E.orb(hx, hy, base * .9, BLU, k * .8); E.orb(hx, hy, base * .5, HOT, k)
        if (R() < .6) E.bolt(hx + R() * len, hy - base * 1.4, hx + R() * len, hy + base * 1.4, RED, .7 * k, 8, 22)
        g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(Math.sin(t * .04) > 0 ? RED : BLU, .14 * k); g.fillRect(0, 0, W, H)
        E.text('HAAAAAAAAA!!', W * .5, H * .2, Math.min(130, W * .1) + 8 * Math.sin(t * .05), HOT, k * Math.min(1, fire * 4), (R() - .5) * .04) }
      // 5 · impact
      if (blow > 0) { const R2 = H * 2 * blow
        E.orb(tx, ty, R2 * .5, RED, a * (1 - blow) * .8); E.orb(tx, ty, R2 * .35, BLU, a * (1 - blow) * .8); E.orb(tx, ty, R2 * .2, HOT, a * (1 - blow))
        E.ring(tx, ty, R2 * .6, 28, RED, 18, (1 - blow) * a); E.ring(tx, ty, R2 * .45, 22, BLU, 12, (1 - blow) * a); E.ring(tx, ty, R2 * .3, 16, MAG, 8, (1 - blow) * a)
        E.rays(tx, ty, RED, a * (1 - blow) * .9, t, 120)
        if (blow < .5) E.burst(tx, ty, R() < .5 ? RED : BLU, 12, 34, 3.6)
        g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(HOT, .8 * Math.max(0, 1 - blow * 3.5) * a); g.fillRect(0, 0, W, H)
        if (blow > .08) { const n = ease.back(seg(p, .82, .9)), f = 1 - seg(p, .95, 1)
          E.text('×20 KAMEHAMEHA!!', W * .5, H * .26, Math.min(150, W * .1) * n, RED, a * f, -.05)
          E.text('SUPER SAIYAN BLUE · KAIOKEN', W * .5, H * .26 + Math.min(100, W * .07) * n, Math.min(40, W * .03) * n, CY, a * f * .9, -.05) } } } },
  nx_omega_shenron: { col: '#b45aff', long: 1, clearTitle: true, quote: '"I am the strongest being in the universe!"', timeline: { cut: 420, atk: 1900, hit: 5400, out: 6600, end: 7200 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // every Dragon Ball's negative energy pulled into one black-violet sun overhead, then thrown down
      const PU = [180, 90, 255], TL = [60, 230, 210], DK = [40, 0, 60], HOT = [240, 215, 255]
      const hx = cx, hy = cy - H * .22, charge = ease.out(seg(p, 0, .55)), drop = ease.inout(seg(p, .55, .74)), blow = ease.out(seg(p, .74, 1))
      if (p < .55) { E.text(p < .3 ? 'MINUS ENERGY…' : 'POWER BALL!!', W * .5, H * .15, p < .3 ? 96 : 136, p < .3 ? TL : HOT, a, -.05)
        E.aura(cx, cy, H * .35, H * .6, PU, t, a * charge * .8)
        // negative energy streams in from every edge of the screen
        for (let i = 0; i < 12; i++) { const an = R() * 6.283, d = H * (.5 + R() * .5); E.add({ x: hx + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 14, vy: -Math.sin(an) * 14, s: 2.6, d: .04, f: 1, c: R() < .35 ? TL : PU }) }
        if (R() < .5) E.bolt(hx + (R() - .5) * W * .6, hy - H * .3, hx, hy, R() < .5 ? TL : PU, a * charge * .7, 7, 22)
        if (R() < .15) E.ring(hx, hy, H * .1 * (1 + charge), 10, TL, 5, .7 * a) }
      const by = hy + (ty - hy) * drop, bx = hx + (tx - hx) * drop, r = H * (.03 + .09 * charge)
      if (blow < 1) { E.orb(bx, by, r * 1.4, PU, a * (1 - blow) * .55); E.orb(bx, by, r * .5, TL, a * (1 - blow) * .5); E.ring(bx, by, r * 1.05, 12, PU, 6, a * (1 - blow)); E.ring(bx, by, r * .8, 8, TL, 4, a * (1 - blow) * .8) }
      if (blow > 0) { const R2 = H * 1.6 * blow
        E.orb(tx, ty, R2 * .5, PU, a * (1 - blow) * .9); E.orb(tx, ty, R2 * .3, HOT, a * (1 - blow))
        E.ring(tx, ty, R2 * .55, 24, TL, 14, (1 - blow) * a); E.ring(tx, ty, R2 * .4, 18, PU, 10, (1 - blow) * a)
        E.rays(tx, ty, PU, a * (1 - blow) * .8, t, 90)
        for (let i = 0; i < 12; i++) { const an = R() * 6.283, v = 28 * (.3 + R()); E.add({ x: tx, y: ty, vx: Math.cos(an) * v, vy: Math.sin(an) * v, s: 3.2 * (.5 + R()), d: .018, f: .95, c: R() < .4 ? TL : PU }) }
        if (blow < .35) E.text('MINUS ENERGY POWER BALL!!', W * .5, H * .15, 100 * ease.back(seg(p, .74, .82)), HOT, a, -.05) } } },
  nx_goku_pan_whatif: { col: '#ffb43a', long: 1, clearTitle: true, quote: '"Hold on tight, Pan!"', timeline: { cut: 420, atk: 1900, hit: 5400, out: 6600, end: 7200 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // red-gold SSJ4 charge, a 10x Kamehameha across the screen, then Pan's little blast lands the finish
      const GLD = [255, 190, 60], RED = [255, 70, 60], HOT = [255, 245, 210], PAN = [255, 140, 70], BLU = [120, 200, 255]
      const charge = ease.out(seg(p, 0, .45)), beam = ease.inout(seg(p, .45, .75)), pan = ease.out(seg(p, .75, .9)), fade = seg(p, .9, 1)
      const hx = cx - H * .05, hy = cy + H * .02
      if (p < .45) { E.text(p < .22 ? 'PAN, HOLD ON!' : 'KA… ME… HA… ME…', W * .5, H * .16, p < .22 ? 92 : 104, p < .22 ? PAN : GLD, a, -.04)
        E.aura(cx, cy, H * .38, H * .66, RED, t, a * charge * .7); E.aura(cx, cy, H * .3, H * .5, GLD, t, a * charge * .6)
        for (let i = 0; i < 9; i++) { const an = R() * 6.283, d = H * (.15 + R() * .2); E.add({ x: hx + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 9, vy: -Math.sin(an) * 9, s: 2.2, d: .05, f: 1, c: R() < .4 ? RED : BLU }) }
        E.orb(hx, hy, H * (.02 + .07 * charge), BLU, a); E.orb(hx, hy, H * (.01 + .04 * charge), HOT, a) }
      if (beam > 0 && fade < 1) { const g = E.g, ex = hx + (tx - hx) * Math.min(1, beam * 1.4), ey = hy + (ty - hy) * Math.min(1, beam * 1.4), w = H * .16 * (1 - fade)
        if (p < .75) E.text('×10 KAMEHAMEHA!!', W * .5, H * .16, 130 * ease.back(seg(p, .45, .55)), HOT, a, -.05)
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'
        for (const [col, k] of [[RED, 1], [BLU, .7], [HOT, .35]]) { g.strokeStyle = rgba(col, .85 * a); g.lineWidth = w * k * (1 + .08 * Math.sin(t * .05)); g.shadowColor = rgba(col, 1); g.shadowBlur = 30; g.beginPath(); g.moveTo(hx, hy); g.lineTo(ex, ey); g.stroke() }
        g.restore()
        for (let i = 0; i < 8; i++) { const k = R(); E.add({ x: hx + (ex - hx) * k, y: hy + (ey - hy) * k + (R() - .5) * w, vx: 20 + R() * 8, vy: (R() - .5) * 5, s: 2.4, d: .05, c: R() < .3 ? RED : HOT }) }
        E.orb(ex, ey, w * 1.2, GLD, a * .8); E.ring(ex, ey, w * 2 * beam, 16, RED, 10, a * (1 - beam) * .8) }
      if (pan > 0 && fade < 1) { const sx = cx + H * .12, sy = cy - H * .18, px = sx + (tx - sx) * pan, py = sy + (ty - sy) * pan
        E.text('PAN!', W * .62, H * .3, 110 * ease.back(seg(p, .75, .8)), PAN, a * (1 - fade), -.08)
        E.orb(px, py, H * .035, PAN, a); E.orb(px, py, H * .018, HOT, a)
        if (pan > .95) { E.ring(tx, ty, H * .5, 18, PAN, 12, a * (1 - fade)); E.rays(tx, ty, GLD, a * (1 - fade) * .7, t, 60) } } } },
  nx_kid_buu: { col: '#ff5ad0', long: 1, quote: '"Hee hee hee…"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // a small sphere, held up casually, that ends a planet
      const PK = [255, 90, 210], HOT = [255, 200, 245], hx = cx + H * .04, hy = cy - H * .2
      const charge = ease.out(seg(p, 0, .5)), drop = ease.inout(seg(p, .5, .72)), blow = ease.out(seg(p, .72, 1))
      if (p < .5) { E.text(p < .25 ? 'NO PLAN.' : 'NO MERCY.', W * .5, H * .18, 92, p < .25 ? WHITE : [255, 180, 235], a, -.04)
        for (let i = 0; i < 7; i++) { const an = R() * 6.283, d = H * (.12 + R() * .1); E.add({ x: hx + Math.cos(an) * d, y: hy + Math.sin(an) * d, vx: -Math.cos(an) * 8, vy: -Math.sin(an) * 8, s: 2, d: .05, f: 1, c: PK }) }
        if (R() < .12) E.ring(hx, hy, H * .025, 6, PK, 4, .6) }
      // deliberately small while charging - the joke is the size of it against what it does
      const sy = hy + (ty - hy) * drop
      E.orb(hx, sy, H * (.012 + .03 * charge) * (1 + 1.6 * blow), PK, a)
      E.orb(hx, sy, H * .012 * (1 + 3 * blow), HOT, a)
      if (blow > 0) { const r = H * 1.5 * blow
        E.ring(hx, sy, r * .5, 20, HOT, 14, (1 - blow) * a); E.ring(hx, sy, r * .32, 16, PK, 10, (1 - blow) * a)
        E.rays(hx, sy, PK, a * (1 - blow) * .7, t, 70)
        for (let i = 0; i < 10; i++) { const an = R() * 6.283, v = 26 * (.3 + R()); E.add({ x: hx, y: sy, vx: Math.cos(an) * v, vy: Math.sin(an) * v, s: 3.4 * (.5 + R()), d: .018, f: .95, c: R() < .45 ? WHITE : PK }) }
        E.g.globalCompositeOperation = 'lighter'; E.g.fillStyle = rgba(HOT, .5 * blow * (1 - blow) * 2); E.g.fillRect(0, 0, W, H) } } },

  nx_trunks_ssj: { col: '#ffc83a', long: 1, clearTitle: true, quote: '"BURNING… ATTACK!!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // the arm-weave windup, then one clean sphere
      const GLD = [255, 200, 60], HOT = [255, 245, 200], weave = ease.out(seg(p, 0, .5)), fire = ease.inout(seg(p, .52, .9))
      if (p < .52) { E.text('BURNING…', W * .5, H * .2, 100, [255, 225, 150], a, -.04)
        // the hands tracing circles: two rings counter-rotating in front of him
        for (let k = 0; k < 2; k++) { const dir = k ? 1 : -1, rr = H * (.07 + .03 * weave)
          const ox = cx + Math.cos(t * .012 * dir) * rr, oy = cy + Math.sin(t * .012 * dir) * rr * .6
          E.orb(ox, oy, H * .016, GLD, a * (.5 + .5 * weave))
          E.add({ x: ox, y: oy, vx: (R() - .5) * 3, vy: (R() - .5) * 3, s: 1.8, d: .04, c: GLD }) }
        if (R() < .2) E.ring(cx, cy, H * .09, 5, GLD, 3, .5 * weave) }
      else if (p < .66) E.text('ATTACK!!', W * .5, H * .2, 160 * ease.back(seg(p, .52, .62)), [255, 235, 170], a, -.06)
      const bx = cx + (tx + 60 - cx) * fire, by = cy + (ty - cy) * fire
      E.orb(cx, cy, H * (.02 + .06 * weave) * (fire > 0 ? 1 - fire : 1), GLD, a)
      if (fire > 0) { E.orb(bx, by, H * (.05 + .03 * Math.sin(t * .04)), GLD, a); E.orb(bx, by, H * .022, HOT, a)
        for (let i = 0; i < 7; i++) E.add({ x: bx - 20, y: by + (R() - .5) * H * .08, vx: -14 - R() * 8, vy: (R() - .5) * 4, s: 2.2, d: .04, c: R() < .4 ? HOT : GLD })
        if (R() < .25) E.ring(bx, by, H * .05, 7, GLD, 4, .6)
        if (fire > .95) { E.orb(tx, ty, H * .2, HOT, a); E.ring(tx, ty, H * .3, 18, GLD, 10, a) } } } },

  nx_goku_vegeta_buu: { col: '#7ad0ff', long: 1, clearTitle: true, quote: '"Together. Just this once."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // two of them, one after the other, the second through the guard
      const BL = [100, 200, 255], VIO = [185, 120, 255]
      const one = ease.inout(seg(p, .14, .46)), two = ease.inout(seg(p, .52, .88))
      if (p < .14) E.text('SAIYAN', W * .5, H * .2, 100, WHITE, a, -.05)
      else if (p < .5) E.text('SHOWDOWN!!', W * .5, H * .2, 128, [190, 230, 255], a, -.05)
      else if (p < .62) E.text('AGAIN!!', W * .5, H * .2, 150 * ease.back(seg(p, .52, .6)), [225, 190, 255], a, -.06)
      // first pass, Goku: blue streak left to right
      if (one > 0 && one < 1) { const x = cx + (tx - cx) * one
        E.orb(x, cy, H * .05, BL, a); E.bolt(cx, cy, x, cy, BL, a, 8, 18)
        for (let i = 0; i < 6; i++) E.add({ x, y: cy + (R() - .5) * H * .1, vx: -16, vy: (R() - .5) * 5, s: 2.2, d: .045, c: R() < .4 ? WHITE : BL }) }
      if (one >= 1 && p < .52) { E.orb(tx, ty, H * .1 * (1 - seg(p, .46, .52)), WHITE, a); E.ring(tx, ty, H * .16, 12, BL, 7, 1 - seg(p, .46, .52)) }
      // second pass, Vegeta: violet, steeper, and it goes through
      if (two > 0) { const x = cx + (tx - cx) * two, y = cy - H * .12 + (ty - cy + H * .12) * two
        E.orb(x, y, H * .055, VIO, a); E.bolt(cx, cy - H * .12, x, y, VIO, a, 9, 22)
        for (let i = 0; i < 7; i++) E.add({ x, y: y + (R() - .5) * H * .1, vx: -18, vy: (R() - .5) * 6, s: 2.4, d: .045, c: R() < .4 ? WHITE : VIO })
        if (two > .9) { E.text('GUARD BROKEN', W * .5, H * .84, 52, [235, 200, 255], a, 0)
          E.orb(tx, ty, H * .14, [245, 225, 255], a); E.ring(tx, ty, H * .34, 20, VIO, 11, a)
          E.rays(tx, ty, VIO, a * .4, t, 60) } } } },

  natsu_dragon_force: { col: '#ff6a2a', long: 1, quote: '"Fire Dragon\'s… CRIMSON LOTUS!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // fire dragon fist, then a lotus of flame blooms on impact
      const head = ease.inout(seg(p, 0, .7)), path = u => [cx + (tx - cx) * u, cy + Math.sin(u * 7 + t * .005) * H * .18 * Math.sin(u * Math.PI)]
      E.dragon(path, head, [255, 110, 30], a, t, H)
      for (let i = 0; i < 8; i++) { const [x, y] = path(R() * head); E.add({ k: 'glow', x, y, vx: -3, vy: -2 - R() * 3, s: 30 + R() * 40, d: .04, c: FIRE[R() * 4 | 0] }) }
      if (p > .65) { const bl = ease.out(seg(p, .65, 1)); for (let k = 0; k < 10; k++) { const ang = k / 10 * 6.283 + t * .001, rr = H * .25 * bl; E.g.globalCompositeOperation = 'lighter'; E.g.save(); E.g.translate(tx, ty); E.g.rotate(ang); const gr = E.g.createLinearGradient(0, 0, rr, 0); gr.addColorStop(0, rgba(WHITE, a)); gr.addColorStop(.4, rgba([255, 160, 40], .9 * a)); gr.addColorStop(1, rgba([255, 50, 20], 0)); E.g.fillStyle = gr; E.g.beginPath(); E.g.ellipse(rr * .5, 0, rr * .55, rr * .17, 0, 0, 7); E.g.fill(); E.g.restore() } E.orb(tx, ty, H * .08 * bl, [255, 200, 80], a) } } },
  luffy_nika: { col: '#fff4d6', long: 1, quote: '"Gum-Gum… BAJRANG GUN!!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) {
      // Gear 5: the world turns cartoon-white, the Drums of Liberation beat, a fist inflates to the size of an island,
      // coats itself in black Armament Haki crackling with Conqueror's lightning, then the rubber arm launches it.
      const g = E.g, INK = `rgba(14,8,10,${a})`
      // 1) toon world: white sun-burst behind everything, rotating cartoon rays
      const sun = ease.out(seg(p, 0, .2)); g.globalCompositeOperation = 'source-over'
      g.fillStyle = `rgba(255,250,235,${.55 * sun * a})`; g.fillRect(0, 0, W, H)
      g.save(); g.translate(cx, cy - H * .1); g.rotate(t * .0008)
      for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.fillStyle = i % 2 ? `rgba(255,236,190,${.55 * sun * a})` : `rgba(255,255,255,${.6 * sun * a})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 1.2, -60); g.lineTo(W * 1.2, 60); g.closePath(); g.fill() }
      g.restore()
      // 2) Drums of Liberation: beat rings + bouncy DON lettering
      const beat = Math.floor(p * 14)
      if (beat !== this._b && p < .55) { this._b = beat; E.ring(cx, cy - H * .12, 20, 16, [255, 255, 255], 10, .9); E.ring(cx, cy - H * .12, 10, 10, [255, 200, 120], 5, .7) }
      if (p < .55) { const bp = (p * 14) % 1, sz = 64 + 40 * (1 - bp); g.save(); g.translate(cx - H * .25 + (beat % 2) * H * .5, cy - H * .32); g.rotate((beat % 2 ? 1 : -1) * .18); g.scale(1 + (1 - bp) * .3, 1 - (1 - bp) * .15); g.font = `700 ${sz}px Teko, Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = INK; g.strokeText('DON', 0, 0); g.fillStyle = `rgba(255,255,255,${a})`; g.fillText('DON', 0, 0); g.restore() }
      // 3) the fist: inflates, then gets Haki-coated, then flies on a stretching rubber arm
      const grow = ease.back(seg(p, .18, .55)), coat = ease.inout(seg(p, .45, .75)), fly = ease.inout(seg(p, .7, 1))
      const FR = H * (.05 + .22 * grow) * (1 - .2 * fly), hx = cx + H * .14, hy = cy + H * .1
      const fx = hx + (tx - hx + FR * .3) * fly + (grow > 0 ? FR * .55 : 0) * (1 - fly), fy = hy + (ty - hy) * fly
      if (grow > 0) {
        // rubber arm: wobbly tapered tube from Luffy to the fist
        const wob = Math.sin(t * .03) * 18 * (1 - fly)
        g.lineCap = 'round'; for (const [lw, col] of [[FR * .42 + 8, INK], [FR * .42, `rgba(255,236,214,${a})`]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(hx - 20, hy + 10); g.quadraticCurveTo((hx + fx) / 2, (hy + fy) / 2 - 60 + wob, fx - FR * .6, fy); g.stroke() }
        // squash & stretch while flying
        const st = 1 + fly * (1 - fly) * 1.6
        g.save(); g.translate(fx, fy); g.scale(st, 1 / st)
        // fist body (cartoon: thick ink outline, flat shading, knuckle bumps)
        const skin = g.createRadialGradient(-FR * .3, -FR * .35, FR * .1, 0, 0, FR * 1.1); skin.addColorStop(0, `rgba(255,255,255,${a})`); skin.addColorStop(.6, `rgba(255,232,206,${a})`); skin.addColorStop(1, `rgba(232,190,160,${a})`)
        const shape = () => { g.beginPath(); g.ellipse(-FR * .15, 0, FR * .95, FR * .78, 0, 0, 7); for (let k = 0; k < 4; k++) { g.moveTo(FR * .88, -FR * .5 + k * FR * .34); g.ellipse(FR * .62, -FR * .5 + k * FR * .34, FR * .26, FR * .19, 0, 0, 7) } g.moveTo(FR * .7, FR * .5); g.ellipse(FR * .25, FR * .5, FR * .45, FR * .17, -.15, 0, 7) }
        g.lineWidth = Math.max(5, FR * .06); g.strokeStyle = INK; g.fillStyle = skin; shape(); g.fill(); shape(); g.stroke()
        // Armament Haki: black coating creeping back from the knuckles, glossy highlight
        if (coat > 0) { g.save(); shape(); g.clip(); const hk = g.createLinearGradient(FR, 0, -FR, 0); hk.addColorStop(0, `rgba(8,4,10,${a})`); hk.addColorStop(Math.max(.01, Math.min(.85, coat - .15)), `rgba(20,8,18,${a})`); hk.addColorStop(Math.min(1, coat + .15), 'rgba(0,0,0,0)'); g.fillStyle = hk; g.fillRect(-FR * 1.2, -FR, FR * 2.6, FR * 2); g.fillStyle = `rgba(255,255,255,${.35 * coat * a})`; g.beginPath(); g.ellipse(FR * .2, -FR * .45, FR * .5, FR * .12, -.2, 0, 7); g.fill(); g.restore() }
        g.restore()
        // Conqueror's Haki: black/red lightning crackling around the coated fist
        if (coat > .15) for (let q = 0; q < 7; q++) { const ang = R() * 6.283, r1 = FR * (.9 + R() * .4), r2 = FR * (1.4 + R() * .8); E.bolt(fx + Math.cos(ang) * r1, fy + Math.sin(ang) * r1, fx + Math.cos(ang + (R() - .5)) * r2, fy + Math.sin(ang + (R() - .5)) * r2, [255, 20, 40], a, 7, 34) }
        // cartoon speed lines behind the flying fist
        if (fly > 0) { g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 12; i++) { const yy = fy + (i - 6) * FR * .17; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(fx - FR * 1.2 - R() * 40, yy); g.lineTo(fx - FR * 1.2 - 160 - R() * 220, yy); g.stroke() } }
      }
      // 4) Luffy's grin: a cartoon "SHISHISHI" as the arm winds up
      if (p > .3 && p < .7) E.text('SHISHISHI!', cx, cy + H * .3, 46, [255, 255, 255], a, -.06)
    } },
  boruto_two_blue_vortex: { col: '#4fb0ff', long: 1, quote: '"Rasengan… UZUHIKO."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) {
      // Two Blue Vortex: Boruto's Jōgan opens, he flicks a Rasengan so small you can barely see it — a heat-haze ripple —
      // it reaches the enemy, then detonates in stages, each blow-up bigger, into a spiral galaxy that swallows the target.
      const g = E.g, BLUE = [80, 170, 255], ICE = [200, 235, 255]
      // 1) Jōgan: a blue eye opens across the background
      const eye = ease.out(seg(p, 0, .18)) * (1 - seg(p, .3, .45))
      if (eye > 0) { const ew = W * .42, eh = H * .24 * eye; g.save(); g.translate(W * .5, H * .5); g.globalCompositeOperation = 'lighter'
        g.strokeStyle = rgba(BLUE, .8 * a); g.lineWidth = 4; g.beginPath(); g.moveTo(-ew, 0); g.quadraticCurveTo(0, -eh * 2, ew, 0); g.quadraticCurveTo(0, eh * 2, -ew, 0); g.stroke()
        E.orb(W * .5, H * .5, eh * .8, BLUE, a * eye); g.fillStyle = rgba(WHITE, .9 * a * eye); g.beginPath(); g.moveTo(0, -eh * .7); g.lineTo(eh * .35, 0); g.lineTo(0, eh * .7); g.lineTo(-eh * .35, 0); g.closePath(); g.fill(); g.restore() }
      // 2) the tiny Rasengan: barely there, a distortion ripple + thin trail
      const fly = ease.inout(seg(p, .22, .45)), x = cx + H * .1 + (tx - cx - H * .1) * fly
      if (p > .2 && p < .47) { E.orb(x, ty, 6, ICE, a); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { g.strokeStyle = rgba(ICE, .35 * a); g.lineWidth = 1.5; g.beginPath(); g.arc(x, ty, 14 + k * 8 + Math.sin(t * .05 + k) * 3, 0, 7); g.stroke() } g.strokeStyle = rgba(BLUE, .3 * a); g.lineWidth = 1; g.beginPath(); g.moveTo(cx + H * .1, ty); g.lineTo(x, ty); g.stroke() }
      // 3) Uzuhiko: staged expansions (pop… pop… POP) into a spiral galaxy
      if (p > .45) { const e = seg(p, .45, 1), stage = Math.min(3, Math.floor(e * 4)), local = (e * 4) % 1, base = [.05, .14, .28, .5][stage], next = [.14, .28, .5, .6][stage]
        const RR = H * (base + (next - base) * ease.back(Math.min(1, local * 1.6)))
        if (stage !== this._s) { this._s = stage; E.ring(tx, ty, RR * .6, 18 + stage * 6, BLUE, 14, 1); E.burst(tx, ty, ICE, 30 + stage * 20, 18 + stage * 6, 2.4) }
        g.globalCompositeOperation = 'lighter'
        // spiral arms
        for (let arm = 0; arm < 5; arm++) { g.strokeStyle = rgba(arm % 2 ? WHITE : BLUE, .55 * a); g.lineWidth = 3 + (arm % 3); g.beginPath()
          for (let k = 0; k <= 60; k++) { const u = k / 60, ang = arm / 5 * 6.283 + u * 5 - t * .012, rr = RR * u; const px = tx + Math.cos(ang) * rr, py = ty + Math.sin(ang) * rr * .85; k ? g.lineTo(px, py) : g.moveTo(px, py) } g.stroke() }
        // wind shells
        for (let k = 0; k < 4; k++) { g.strokeStyle = rgba(ICE, .35 * a); g.lineWidth = 2; g.beginPath(); g.ellipse(tx, ty, RR * (.5 + k * .17), RR * (.42 + k * .14), t * .004 * (k % 2 ? 1 : -1), 0, 4.6); g.stroke() }
        E.orb(tx, ty, RR * .28, BLUE, a)
        // debris sucked into the vortex
        for (let i = 0; i < 5; i++) { const ang = R() * 6.283, d = RR * 1.3; E.add({ x: tx + Math.cos(ang) * d, y: ty + Math.sin(ang) * d, vx: -Math.sin(ang) * 14 - Math.cos(ang) * 6, vy: Math.cos(ang) * 14 - Math.sin(ang) * 6, s: 2, d: .04, f: .99, c: R() < .5 ? ICE : BLUE }) }
        if (R() < .3) E.add({ k: 'rock', x: tx + (R() - .5) * RR * 2.4, y: ty + RR, vx: (R() - .5) * 3, vy: -6 - R() * 4, g: .1, s: 5 + R() * 8, d: .02, vr: .2, c: BLUE }) }
    } },
  ash_his_team_final_stand: { col: '#ffd23a', long: 1, quote: '"Everyone… lend me your power!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // every Pokémon's attack at once: multi-type volley, then Pikachu's thunderbolt
      const TYPES = [[255, 90, 40], [80, 160, 255], [90, 220, 110], [255, 220, 60], [190, 110, 255], [255, 120, 200], [140, 230, 255]]
      if (p < .75) for (let i = 0; i < 6; i++) { const sy = cy + (R() - .5) * H * .6, sx = cx + H * .1, dx = tx - sx, dy = ty + (R() - .5) * H * .15 - sy, L = Math.hypot(dx, dy), v = 30 + R() * 12; E.add({ x: sx, y: sy, vx: dx / L * v, vy: dy / L * v, s: 4, d: .04, f: 1, c: TYPES[R() * 7 | 0] }) }
      if (R() < .5) { const x = tx + (R() - .5) * 140, y = ty + (R() - .5) * 140; E.orb(x, y, 26, TYPES[R() * 7 | 0], a) }
      if (p > .6) { for (let q = 0; q < 3; q++) E.bolt(tx + (R() - .5) * W * .3, -20, tx + (R() - .5) * 40, ty, [255, 230, 60], a, 16, 80); E.orb(tx, ty, 90, [255, 230, 60], a); if (R() < .4) { E.g.globalCompositeOperation = 'lighter'; E.g.fillStyle = 'rgba(255,230,80,.18)'; E.g.fillRect(0, 0, W, H) } } } },
  naruto_sasuke_team7: { col: '#7fc8ff', long: 1, quote: '"NARUTOOO!" "SASUKEEE!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Rasengan (blue spiral) and Chidori (lightning) meet and fuse, then drive into the enemy
      const g = E.g, meet = ease.inout(seg(p, 0, .55)), drive = ease.inout(seg(p, .6, 1))
      const ax = W * .15 + (W * .45 - W * .15) * meet, bx = W * .85 + (W * .45 - W * .85) * meet, y = cy - H * .05
      const px = p < .6 ? 0 : (tx - W * .45) * drive
      // rasengan
      const rx = ax + px; E.orb(rx, y, H * .07, [90, 170, 255], a); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { g.strokeStyle = `rgba(200,235,255,${.7 * a})`; g.lineWidth = 3; g.beginPath(); g.ellipse(rx, y, H * .08, H * .03, t * .02 + k, 0, 7); g.stroke() }
      // chidori
      const bx2 = bx + px; E.orb(bx2, y, H * .05, [190, 220, 255], a); for (let q = 0; q < 4; q++) E.bolt(bx2, y, bx2 + (R() - .5) * 240, y + (R() - .5) * 200, [170, 210, 255], a, 6, 26)
      if (meet >= 1) { E.orb(W * .45 + px, y, H * .14 * (1 + Math.sin(t * .05) * .1), [140, 200, 255], a); for (let i = 0; i < 6; i++) E.add({ x: W * .45 + px, y, vx: (R() - .5) * 26, vy: (R() - .5) * 26, s: 2, d: .04, c: R() < .5 ? [90, 170, 255] : WHITE }) } } },
  ichigo_true_bankai_anime: { col: '#ff2a3a', long: 1, quote: '"GETSUGA… JUJISHŌ!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // two black-red crescents carve a giant X
      const DARK = [40, 0, 10]
      for (const [st, a0, a1, off] of [[0, -2.4, .4, -40], [.3, 2.4, -.4, 40]]) { const pr = seg(p, st, st + .35)
        E.g.globalCompositeOperation = 'source-over'; E.crescent(tx + off, ty, H * .45, a0, a1, pr, [255, 30, 50], a, H * .06)
        if (pr > 0 && pr < 1) for (let i = 0; i < 4; i++) E.add({ k: 'smoke', x: tx + (R() - .5) * 300, y: ty + (R() - .5) * 260, vx: (R() - .5) * 4, vy: -1, s: 40, d: .02 }) }
      if (p > .65) { const k = seg(p, .65, 1); E.g.globalCompositeOperation = 'source-over'; E.g.fillStyle = rgba(DARK, .35 * k * a); E.g.fillRect(0, 0, W, H); E.orb(tx, ty, H * .12 * k, [255, 40, 60], a) } } },
  gon_adult_form: { col: '#ffb02a', long: 1, quote: '"Rock… Paper… ROCK!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // nen gathers into one fist, the chant counts up, then a crater-making punch
      const words = ['FIRST COMES ROCK…', 'JAN… KEN…', 'ROCK!!'], wi = p < .3 ? 0 : p < .6 ? 1 : 2
      E.text(words[wi], W * .5, H * .2, wi === 2 ? 110 : 70, wi === 2 ? [255, 210, 80] : WHITE, a * (wi === 2 ? 1 : .85), -.05)
      const gather = ease.out(seg(p, 0, .6)), fx = cx + (tx - cx) * ease.inout(seg(p, .62, 1)), fr = H * (.04 + .1 * gather)
      for (let i = 0; i < 8; i++) { const ang = R() * 6.283, d = fr * 4; E.add({ x: fx + Math.cos(ang) * d, y: cy + Math.sin(ang) * d, vx: -Math.cos(ang) * 9, vy: -Math.sin(ang) * 9, s: 2, d: .05, f: 1, c: C }) }
      E.orb(fx, cy, fr, C, a); E.g.globalCompositeOperation = 'lighter'; E.g.strokeStyle = rgba(C, .6 * a); E.g.lineWidth = 3; for (let k = 0; k < 3; k++) { E.g.beginPath(); E.g.arc(fx, cy, fr * (1.4 + k * .4 + Math.sin(t * .02 + k) * .1), 0, 7); E.g.stroke() } } },
  shinra_bansho: { col: '#ffffff', long: 1, quote: '"Creation… of all things."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // reality turns white, Adolla's eye opens, black-flame devil kick rewrites the enemy
      const g = E.g, wh = ease.out(seg(p, 0, .4))
      g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(255,255,255,${.9 * wh * a})`; g.fillRect(0, 0, W, H)
      // Adolla eye: rings + slit
      const er = H * .3 * wh; g.strokeStyle = `rgba(10,10,10,${a * wh})`; g.lineWidth = 6; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(W / 2, H * .45, er * (1 - k * .22) * (1 + Math.sin(t * .01 + k) * .02), 0, 7); g.stroke() }
      g.fillStyle = `rgba(10,10,10,${a * wh})`; g.beginPath(); g.ellipse(W / 2, H * .45, er * .12, er * .55 * ease.out(seg(p, .2, .5)), 0, 0, 7); g.fill()
      // black-flame kick streak
      const k = ease.inout(seg(p, .5, 1)), kx = cx + (tx - cx) * k
      for (let i = 0; i < 6; i++) E.add({ k: 'smoke', x: kx - R() * 80, y: cy + (R() - .5) * 60, vx: -6 - R() * 6, vy: (R() - .5) * 2, s: 30 + R() * 20, d: .04 })
      if (k > 0) E.orb(kx, cy, 30, [255, 255, 255], a) } },
  // ===== Festival Part 2 =====
  nx_goku_ssj4_daima: { col: '#ff3b3b', supreme: 1, long: 1, clearTitle: true, quote: '"10x… KAMEHAMEHAAA!"', timeline: { cut: 420, atk: 2300, hit: 5600, out: 6800, end: 7400 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SUPREME: crimson SSJ4 aura, a blue sphere pulled to the hip ringed in red lightning, x10 stamps, then a red-cored blue wave that floods the screen
      const g = E.g, RED = [255, 50, 60], BLUE = [90, 190, 255], sx = cx - H * .02, sy = cy + H * .06
      const pw = ease.out(seg(p, 0, .18)), ch = ease.out(seg(p, .14, .55)), fire = ease.out(seg(p, .58, .82)), imp = seg(p, .8, 1)
      if (p < .6) { E.aura(cx, cy, H * (.34 + .08 * pw), H * (.8 + .1 * pw), RED, t, a * pw)
        for (let i = 0; i < 5; i++) E.add({ x: cx + (R() - .5) * H * .5, y: cy + H * .35, vx: (R() - .5) * 2, vy: -12 - R() * 8, s: 2.4, d: .03, c: R() < .4 ? [255, 200, 90] : RED }) }
      if (p > .14 && p < .62) { const r0 = H * (.03 + .11 * ch)
        for (let i = 0; i < 7; i++) { const an = R() * 6.283, d = r0 * 4.5; E.add({ x: sx + Math.cos(an) * d, y: sy + Math.sin(an) * d, vx: -Math.cos(an) * 14, vy: -Math.sin(an) * 14, s: 2.6, d: .05, f: 1, c: R() < .35 ? RED : BLUE }) }
        for (let q = 0; q < 3; q++) { const an = R() * 6.283; E.bolt(sx + Math.cos(an) * r0 * 2.6, sy + Math.sin(an) * r0 * 2.6, sx, sy, RED, a * ch, 6, 18) }
        E.orb(sx, sy, r0 * 2, BLUE, a * .5); E.orb(sx, sy, r0, [190, 235, 255], a); E.orb(sx, sy, r0 * .45, WHITE, a)
        for (let k = 1; k <= 10; k++) if (p > .2 + k * .033) E.text('×' + k, sx + Math.cos(k * 1.9) * H * .3, sy - H * .28 + Math.sin(k * 1.9) * H * .12, (k === 10 ? 110 : 54) * ease.back(seg(p, .2 + k * .033, .25 + k * .033)), k === 10 ? [255, 230, 120] : WHITE, a * (k === 10 ? 1 : .55), -.08) }
      if (fire > 0) { const len = (W + 80 - sx) * fire, bw = H * .36
        E.beam(sx, sy, len, bw, t, a, [[1.8, BLUE, .16], [1.2, BLUE, .5], [.8, [180, 235, 255], .85], [.42, WHITE, 1]])
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(RED, .75 * a); g.lineWidth = 6; for (const sg of [-1, 1]) { g.beginPath(); for (let x = 0; x <= len; x += 10) { const y = sy + sg * bw * .48 + Math.sin(x * .03 - t * .03) * bw * .08; x ? g.lineTo(sx + x, y) : g.moveTo(sx, y) } g.stroke() } g.restore()
        for (let i = 0; i < 6; i++) E.add({ x: sx + R() * len, y: sy + (R() - .5) * bw, vx: 24, vy: (R() - .5) * 4, s: 2.2, d: .05, c: R() < .3 ? RED : WHITE }) }
      if (imp > 0) { const ie = ease.out(imp); for (let k = 0; k < 4; k++) E.ring(tx, ty, H * (1.3 - k * .2) * ie, 20, k % 2 ? RED : BLUE, 10, (1 - ie) * a)
        E.orb(tx, ty, H * (.1 + .6 * ie), BLUE, a * .6); E.orb(tx, ty, H * (.05 + .35 * ie), WHITE, a)
        if (imp > .65) { g.save(); g.fillStyle = rgba(WHITE, (imp - .65) / .35 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_gomah: { col: '#b07cff', long: 1, clearTitle: true, quote: '"Kneel."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // the third eye opens on his brow, a violet iris swells to fill the sky, chains of ki seal the target, then it crushes shut
      const g = E.g, VIO = [176, 110, 255], PINK = [255, 90, 200], ex = cx + H * .02, ey = cy - H * .3, open = ease.out(seg(p, 0, .35)), sky = ease.out(seg(p, .3, .6)), seal = ease.out(seg(p, .55, .8)), crush = seg(p, .8, 1)
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(VIO, .9 * a); g.beginPath(); g.ellipse(ex, ey, H * .03, H * .018 * open, 0, 0, 7); g.fill(); g.restore(); E.orb(ex, ey, H * .02 * open, WHITE, a)
      if (sky > 0) { const er = H * .55 * sky
        g.save(); g.fillStyle = rgba([10, 0, 20], .55 * a * sky); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'
        for (let k = 0; k < 3; k++) { g.strokeStyle = rgba(k ? PINK : VIO, .7 * a * sky); g.lineWidth = 8 - k * 2; g.beginPath(); g.ellipse(W / 2, H * .38, er * (1 - k * .18), er * .45 * (1 - k * .18) * (1 - crush), 0, 0, 7); g.stroke() }
        g.fillStyle = rgba(VIO, .8 * a * sky); g.beginPath(); g.ellipse(W / 2, H * .38, er * .14, er * .38 * (1 - crush), 0, 0, 7); g.fill(); g.restore()
        if (p < .6) E.text('THIRD EYE', W / 2, H * .82, 110 * ease.back(seg(p, .32, .42)), [230, 200, 255], a * (1 - seg(p, .56, .6)), -.05) }
      if (seal > 0) { for (let q = 0; q < 6; q++) { const an = q / 6 * 6.283 + t * .002, d = H * .45 * (1 - seal * .7); E.bolt(tx + Math.cos(an) * d, ty + Math.sin(an) * d, tx, ty, q % 2 ? PINK : VIO, a, 7, 22) }
        E.ring(tx, ty, H * .22 * (1 - seal * .5), 0, VIO, 6, a * seal) }
      if (crush > 0) { const ce = ease.out(crush); E.orb(tx, ty, H * (.05 + .4 * ce), VIO, a * .7); E.orb(tx, ty, H * (.03 + .2 * ce), WHITE, a); for (let k = 0; k < 3; k++) E.ring(tx, ty, H * (.9 - k * .2) * ce, 18, k % 2 ? PINK : VIO, 8, (1 - ce) * a)
        if (crush > .7) { g.save(); g.fillStyle = rgba([40, 0, 60], (crush - .7) / .3 * .8 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_vegeta_ssj3_daima: { col: '#ffd23a', long: 1, clearTitle: true, quote: '"GALICK… CANNON!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // long SSJ3 hair flares, purple ki gathers in cupped palms, a gold-rimmed violet beam with electricity crawling down it
      const g = E.g, PUR = [180, 90, 255], GLD = [255, 215, 80], sx = cx + H * .1, sy = cy - H * .02, ch = ease.out(seg(p, 0, .52)), fire = ease.out(seg(p, .55, .8)), imp = seg(p, .8, 1)
      if (p < .58) { E.aura(cx, cy, H * .36, H * .86, GLD, t, a * ch); for (let q = 0; q < 2; q++) E.bolt(cx + (R() - .5) * H * .4, cy - H * .4 + R() * H * .6, cx + (R() - .5) * H * .4, cy - H * .2 + R() * H * .6, [200, 240, 255], a, 5, 14)
        const r0 = H * (.02 + .08 * ch); for (let i = 0; i < 6; i++) { const an = R() * 6.283, d = r0 * 5; E.add({ x: sx + Math.cos(an) * d, y: sy + Math.sin(an) * d, vx: -Math.cos(an) * 12, vy: -Math.sin(an) * 12, s: 2.4, d: .05, f: 1, c: PUR }) }
        E.orb(sx, sy, r0 * 2, PUR, a * .6); E.orb(sx, sy, r0, WHITE, a)
        if (p > .3) E.text('GALICK…', W * .5, H * .2, 110 * ease.back(seg(p, .3, .4)), GLD, a * (1 - seg(p, .52, .56)), -.06) }
      if (fire > 0) { const len = (W + 60 - sx) * fire, bw = H * .26
        E.beam(sx, sy, len, bw, t, a, [[1.6, PUR, .2], [1.1, PUR, .55], [.7, GLD, .5], [.36, WHITE, 1]])
        for (let q = 0; q < 2; q++) { const x0 = sx + R() * len; E.bolt(x0, sy - bw * .5, x0 + 120, sy + bw * .5, [200, 240, 255], a, 5, 26) }
        if (p < .8) E.text('CANNON!', W * .55, H * .18, 130 * ease.back(seg(p, .56, .64)), WHITE, a, -.06) }
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.08 + .5 * ie), PUR, a * .7); E.orb(tx, ty, H * (.04 + .3 * ie), WHITE, a); for (let k = 0; k < 3; k++) E.ring(tx, ty, H * (1 - k * .22) * ie, 16, k ? GLD : PUR, 8, (1 - ie) * a) } } },
  // ===== Festival Part 3 =====
  nx_vegito_blue: { col: '#3ad6ff', supreme: 1, long: 1, clearTitle: true, quote: '"I\'m done playing. FINAL… KAMEHAMEHA!!"', timeline: { cut: 420, atk: 2300, hit: 5800, out: 7000, end: 7600 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SUPREME: Potara earrings flash, a cyan God aura, a twin-coloured ball (Goku blue + Vegeta gold) between his palms, then a huge two-tone beam
      const g = E.g, CY = [60, 215, 255], DEEP = [30, 110, 255], GD = [255, 215, 80], WH = [255, 255, 255], ox = cx + H * .12, oy = cy - H * .02
      const pw = ease.out(seg(p, 0, .2)), ch = ease.out(seg(p, .18, .56)), fire = ease.out(seg(p, .58, .8)), imp = seg(p, .8, 1)
      if (p < .6) { E.aura(cx, cy, H * (.36 + .1 * pw), H * (.88 + .08 * pw), CY, t, a * pw)
        for (let q = 0; q < 2; q++) E.bolt(cx + (R() - .5) * H * .6, cy + (R() - .5) * H * .8, cx + (R() - .5) * H * .6, cy + (R() - .5) * H * .8, [200, 245, 255], a * pw, 5, 18)
        for (let i = 0; i < 4; i++) E.add({ x: cx + (R() - .5) * H * .5, y: cy + H * .35, vx: (R() - .5) * 2, vy: -13 - R() * 8, s: 2.4, d: .03, c: R() < .3 ? WH : CY })
        if (p < .2) E.text('POTARA', W * .5, H * .2, 110 * ease.back(seg(p, .02, .1)), GD, a * (1 - seg(p, .16, .2)), -.04) }
      if (p > .18 && p < .6) { const r0 = H * (.03 + .11 * ch), sp = t * .004
        E.orb(ox + Math.cos(sp) * r0 * .6, oy + Math.sin(sp) * r0 * .6, r0 * 1.4, CY, a * .8); E.orb(ox - Math.cos(sp) * r0 * .6, oy - Math.sin(sp) * r0 * .6, r0 * 1.2, GD, a * .7); E.orb(ox, oy, r0 * .7, WH, a)
        for (let q = 0; q < 2; q++) { const an = R() * 6.283; E.bolt(ox + Math.cos(an) * r0 * 3, oy + Math.sin(an) * r0 * 3, ox, oy, WH, a * ch, 5, 16) }
        if (p > .3) E.text('FINAL…', W * .5, H * .2, 124 * ease.back(seg(p, .3, .4)), [200, 240, 255], a * (1 - seg(p, .54, .58)), -.05) }
      if (fire > 0) { const len = (W + 80 - ox) * fire
        E.beam(ox, oy, len, H * .58, t, a * (1 - imp * .6), [[2, DEEP, .3], [1.3, CY, .6], [.8, GD, .55], [.4, WH, 1]])
        E.text('KAMEHAMEHA!!', W * .5, H * .16, 140 * ease.back(seg(p, .58, .66)), WH, a * (1 - seg(p, .9, .94)), -.06) }
      if (imp > 0) { const ie = ease.out(imp); for (let k = 0; k < 4; k++) E.ring(tx, ty, H * (1.4 - k * .2) * ie, 22, k % 2 ? GD : CY, 10, (1 - ie) * a)
        E.orb(tx, ty, H * (.12 + .8 * ie), CY, a * .55); E.orb(tx, ty, H * (.06 + .45 * ie), WH, a); E.rays(tx, ty, CY, a * .8 * (1 - imp * .5), t, 110)
        if (imp > .6) { g.save(); g.fillStyle = rgba(WH, (imp - .6) / .4 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_broly_z: { col: '#7dff6a', supreme: 1, long: 1, clearTitle: true, quote: '"KAKAROT!! OMEGA… BLASTER!!"', timeline: { cut: 420, atk: 2300, hit: 5800, out: 7000, end: 7600 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SUPREME: the screen shakes with a green-gold Legendary aura, a tiny green ball in one palm swells to a giant Omega Blaster that crushes the whole enemy side
      const g = E.g, GR = [90, 255, 110], LM = [200, 255, 120], GD = [255, 220, 90], WH = [255, 255, 255], ox = cx + H * .18, oy = cy - H * .04
      const pw = ease.out(seg(p, 0, .25)), ch = ease.out(seg(p, .25, .58)), thr = ease.inout(seg(p, .6, .8)), imp = seg(p, .8, 1)
      if (p < .62) { E.aura(cx, cy, H * (.42 + .14 * pw), H * (.95 + .1 * pw), GR, t * 1.3, a * pw); E.aura(cx, cy, H * (.3 + .1 * pw), H * (.7 + .08 * pw), GD, t, a * pw * .6)
        for (let i = 0; i < 6; i++) E.add({ x: cx + (R() - .5) * H, y: cy + H * .4, vx: (R() - .5) * 4, vy: -6 - R() * 10, s: 3.4, d: .025, c: R() < .5 ? [140, 120, 90] : GR })
        if (p < .26) E.text('KAKAROT!!', W * .5, H * .2, 128 * ease.back(seg(p, .04, .12)), GR, a * (1 - seg(p, .22, .26)), -.05) }
      if (p > .25 && p < .62) { const r0 = H * (.02 + .2 * ch); E.orb(ox, oy, r0 * 1.6, GR, a * .55); E.orb(ox, oy, r0, LM, a); E.orb(ox, oy, r0 * .45, WH, a)
        E.ring(ox, oy, r0 * (1.8 + Math.sin(t * .01) * .2), 18, GR, 6, a * .6)
        if (p > .36) E.text('OMEGA…', W * .5, H * .2, 124 * ease.back(seg(p, .36, .46)), LM, a * (1 - seg(p, .56, .6)), -.05) }
      if (thr > 0 && imp < .4) { const x = ox + (tx - ox) * thr, y = oy + (ty - oy) * thr, r = H * (.24 - .04 * thr)
        E.orb(x, y, r * 1.5, GR, a * .5); E.orb(x, y, r, LM, a); E.orb(x, y, r * .4, WH, a)
        E.text('BLASTER!!', W * .5, H * .16, 150 * ease.back(seg(p, .6, .68)), WH, a * (1 - seg(p, .86, .9)), -.06) }
      if (imp > 0) { const ie = ease.out(imp); for (let k = 0; k < 6; k++) E.ring(tx, ty, H * (1.7 - k * .22) * ie, 24, k % 2 ? GD : GR, 12, (1 - ie) * a)
        E.orb(tx, ty, H * (.2 + 1 * ie), GR, a * .55); E.orb(tx, ty, H * (.08 + .5 * ie), WH, a); E.rays(tx, ty, GR, a * .8 * (1 - imp * .5), t, 120)
        if (imp > .55) { g.save(); g.fillStyle = rgba(LM, (imp - .55) / .45 * a * .8); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_bardock_wi_ssj: { col: '#b07cff', long: 1, clearTitle: true, quote: '"This is for every Saiyan! RIOT… JAVELIN!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // base Bardock: a red-violet aura, a dense ki spear charged in one hand and hurled straight through the target
      const g = E.g, VI = [190, 110, 255], RD = [255, 80, 90], WH = [255, 255, 255], ox = cx + H * .16, oy = cy - H * .08
      const pw = ease.out(seg(p, 0, .4)), thr = ease.out(seg(p, .45, .75)), imp = seg(p, .75, 1)
      if (p < .5) { E.aura(cx, cy, H * (.34 + .08 * pw), H * (.8 + .08 * pw), VI, t, a * pw); const r0 = H * .03 + H * .07 * pw
        E.orb(ox, oy, r0 * 1.6, RD, a * .5); E.orb(ox, oy, r0, VI, a); E.orb(ox, oy, r0 * .45, WH, a)
        E.text('FOR EVERY SAIYAN', W * .5, H * .18, 100 * ease.back(seg(p, .06, .14)), VI, a, -.04) }
      if (thr > 0) { const len = (W + 80 - ox) * thr; E.beam(ox, oy, len, H * .22, t, a * (1 - imp * .6), [[1.8, RD, .3], [1, VI, .7], [.4, WH, 1]])
        E.text('RIOT JAVELIN!', W * .5, H * .16, 126 * ease.back(seg(p, .45, .53)), WH, a * (1 - seg(p, .9, .94)), -.05) }
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.12 + .6 * ie), VI, a * .6); E.orb(tx, ty, H * (.05 + .3 * ie), WH, a); E.ring(tx, ty, H * 1.1 * ie, 20, RD, 10, (1 - ie) * a) } } },
  nx_bardock_wi_ssj_form: { col: '#ffd23a', supreme: 1, long: 1, clearTitle: true, quote: '"Kakarot… this one\'s for you. FINAL SPIRIT CANNON!!"', timeline: { cut: 420, atk: 2300, hit: 5800, out: 7000, end: 7600 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SUPREME (SSJ form): golden SSJ aura with lightning, a blue-white sphere raised overhead like the original Final Spirit Cannon, then thrown as a huge blue blast
      const g = E.g, GD = [255, 210, 60], BL = [80, 200, 255], WH = [255, 255, 255], ox = cx + H * .08, oy = cy - H * .32
      const pw = ease.out(seg(p, 0, .2)), ch = ease.out(seg(p, .2, .56)), fire = ease.out(seg(p, .58, .8)), imp = seg(p, .8, 1)
      if (p < .6) { E.aura(cx, cy, H * (.38 + .1 * pw), H * (.9 + .08 * pw), GD, t * 1.2, a * pw)
        for (let q = 0; q < 3; q++) E.bolt(cx + (R() - .5) * H * .6, cy + (R() - .5) * H * .8, cx + (R() - .5) * H * .6, cy + (R() - .5) * H * .8, [255, 245, 200], a * pw, 5, 18)
        for (let i = 0; i < 4; i++) E.add({ x: cx + (R() - .5) * H * .5, y: cy + H * .35, vx: (R() - .5) * 2, vy: -14 - R() * 8, s: 2.4, d: .03, c: R() < .3 ? WH : GD })
        if (p < .22) E.text('SUPER SAIYAN', W * .5, H * .2, 110 * ease.back(seg(p, .02, .1)), GD, a * (1 - seg(p, .18, .22)), -.04) }
      if (p > .2 && p < .6) { const r0 = H * (.03 + .13 * ch); E.orb(ox, oy, r0 * 1.7, BL, a * .5); E.orb(ox, oy, r0, [170, 230, 255], a); E.orb(ox, oy, r0 * .5, WH, a)
        if (p > .32) E.text('FINAL SPIRIT…', W * .5, H * .2, 118 * ease.back(seg(p, .32, .42)), [200, 240, 255], a * (1 - seg(p, .54, .58)), -.05) }
      if (fire > 0) { const sx = ox, sy = oy + (cy - oy) * fire, len = (W + 80 - sx) * fire
        E.beam(sx, sy, len, H * .5, t, a * (1 - imp * .6), [[2, [30, 110, 255], .3], [1.2, BL, .65], [.45, WH, 1]])
        E.text('CANNON!!', W * .5, H * .16, 150 * ease.back(seg(p, .58, .66)), WH, a * (1 - seg(p, .9, .94)), -.06) }
      if (imp > 0) { const ie = ease.out(imp); for (let k = 0; k < 4; k++) E.ring(tx, ty, H * (1.4 - k * .2) * ie, 22, k % 2 ? GD : BL, 10, (1 - ie) * a)
        E.orb(tx, ty, H * (.12 + .8 * ie), BL, a * .55); E.orb(tx, ty, H * (.06 + .45 * ie), WH, a); E.rays(tx, ty, GD, a * .8 * (1 - imp * .5), t, 110)
        if (imp > .6) { g.save(); g.fillStyle = rgba(WH, (imp - .6) / .4 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_goten_gohan_ssj: { col: '#ffd23a', long: 1, clearTitle: true, quote: '"Ready, Goten? KA… ME… HA… ME…"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // two golden auras side by side, two Kamehamehas merge into one with a faint orange-gi Goku glow behind them
      const g = E.g, GD = [255, 215, 70], BL = [90, 200, 255], OR = [255, 150, 60], WH = [255, 255, 255], y1 = cy - H * .12, y2 = cy + H * .1, ox = cx + H * .2
      const pw = ease.out(seg(p, 0, .42)), fire = ease.out(seg(p, .48, .78)), imp = seg(p, .78, 1)
      if (p < .5) { E.aura(cx - H * .1, y2, H * .3 * (.8 + .2 * pw), H * .6, GD, t, a * pw); E.aura(cx + H * .05, y1, H * .36 * (.8 + .2 * pw), H * .75, GD, t * 1.1, a * pw)
        const r0 = H * (.02 + .06 * pw); E.orb(ox, y1, r0 * 1.5, BL, a * .6); E.orb(ox, y1, r0 * .6, WH, a); E.orb(ox - H * .06, y2, r0 * 1.2, BL, a * .6); E.orb(ox - H * .06, y2, r0 * .5, WH, a)
        if (p > .2) E.aura(cx - H * .3, cy - H * .2, H * .4, H * .9, OR, t * .8, a * .25 * seg(p, .2, .4))
        E.text('BROTHERS!', W * .5, H * .18, 112 * ease.back(seg(p, .06, .14)), GD, a, -.04) }
      if (fire > 0) { const len = (W + 80 - ox) * fire, my = y1 + (y2 - y1) * .5
        E.beam(ox, y1 + (my - y1) * fire, len, H * .3, t, a * (1 - imp * .6), [[1.6, BL, .3], [.9, [170, 230, 255], .7], [.4, WH, 1]])
        E.beam(ox - H * .06, y2 + (my - y2) * fire, len, H * .26, t, a * (1 - imp * .6), [[1.6, BL, .3], [.9, [170, 230, 255], .7], [.4, WH, 1]])
        E.text('KAMEHAMEHA!!', W * .5, H * .16, 136 * ease.back(seg(p, .48, .56)), WH, a * (1 - seg(p, .9, .94)), -.05) }
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.15 + .7 * ie), BL, a * .6); E.orb(tx, ty, H * (.06 + .35 * ie), WH, a); E.ring(tx, ty, H * 1.2 * ie, 20, GD, 10, (1 - ie) * a) } } },
  nx_goku_ssj3_mini: { col: '#ffd23a', long: 1, clearTitle: true, quote: '"Small? Watch this! DRAGON FIST!!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // tiny SSJ3 Goku: long golden hair aura, he dashes in as a golden fist and a dragon of light coils out of the impact
      const g = E.g, GD = [255, 210, 60], OR = [255, 150, 40], WH = [255, 255, 255]
      const pw = ease.out(seg(p, 0, .35)), dash = ease.inout(seg(p, .38, .62)), imp = seg(p, .62, 1)
      if (p < .45) { E.aura(cx, cy, H * (.3 + .08 * pw), H * (.85 + .1 * pw), GD, t * 1.3, a * pw)
        for (let q = 0; q < 2; q++) E.bolt(cx + (R() - .5) * H * .5, cy + (R() - .5) * H * .7, cx + (R() - .5) * H * .5, cy + (R() - .5) * H * .7, [180, 240, 255], a * pw, 5, 16)
        for (let i = 0; i < 4; i++) E.add({ x: cx + (R() - .5) * H * .4, y: cy + H * .3, vx: (R() - .5) * 2, vy: -12 - R() * 8, s: 2.2, d: .03, c: R() < .3 ? WH : GD })
        E.text('SUPER SAIYAN 3', W * .5, H * .2, 108 * ease.back(seg(p, .04, .12)), GD, a * (1 - seg(p, .38, .44)), -.04) }
      if (dash > 0 && imp < .3) { const x = cx + (tx - cx) * dash, y = cy + (ty - cy) * dash
        E.orb(x, y, H * .22, OR, a * .5); E.orb(x, y, H * .12, GD, a); E.orb(x, y, H * .05, WH, a)
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(GD, a * .6); g.lineWidth = H * .08; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke(); g.restore() }
      if (imp > 0) { const ie = ease.out(imp)
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(GD, a * (1 - imp * .7)); g.lineWidth = H * .07 * (1 - imp * .5); g.lineCap = 'round'; g.beginPath()
        for (let i = 0; i <= 40; i++) { const k = i / 40, ang = k * 9 + t * .004, rr = H * (.08 + .7 * k) * ie; const x = tx + Math.cos(ang) * rr * .6, y = ty - k * H * .9 * ie + Math.sin(ang) * rr * .2; i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke(); g.restore()
        E.orb(tx, ty, H * (.1 + .5 * ie), GD, a * .6); E.orb(tx, ty, H * (.05 + .25 * ie), WH, a); E.ring(tx, ty, H * 1.2 * ie, 20, OR, 10, (1 - ie) * a); E.rays(tx, ty, GD, a * .7 * (1 - imp * .5), t, 90)
        E.text('DRAGON FIST!!', W * .5, H * .16, 140 * ease.back(seg(p, .62, .7)), WH, a * (1 - seg(p, .92, .96)), -.05) } } },
  nx_vegeta_ssj3_mini: { col: '#c06aff', long: 1, clearTitle: true, quote: '"Don\'t call me small! GALICK GUN!!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // tiny SSJ3 Vegeta: gold aura with green-cyan lightning, both palms forward, a violet Galick Gun
      const g = E.g, GD = [255, 210, 70], VI = [190, 100, 255], CY = [120, 230, 255], WH = [255, 255, 255], ox = cx + H * .14, oy = cy - H * .04
      const pw = ease.out(seg(p, 0, .42)), fire = ease.out(seg(p, .46, .76)), imp = seg(p, .76, 1)
      if (p < .5) { E.aura(cx, cy, H * (.3 + .08 * pw), H * (.85 + .1 * pw), GD, t * 1.2, a * pw)
        for (let q = 0; q < 3; q++) E.bolt(cx + (R() - .5) * H * .6, cy + (R() - .5) * H * .8, cx + (R() - .5) * H * .6, cy + (R() - .5) * H * .8, CY, a * pw, 5, 18)
        const r0 = H * (.02 + .08 * pw); E.orb(ox, oy, r0 * 1.6, VI, a * .6); E.orb(ox, oy, r0 * .6, WH, a)
        E.text('PRINCE OF SAIYANS', W * .5, H * .2, 100 * ease.back(seg(p, .05, .13)), VI, a * (1 - seg(p, .42, .48)), -.04) }
      if (fire > 0) { const len = (W + 80 - ox) * fire; E.beam(ox, oy, len, H * .38, t, a * (1 - imp * .6), [[1.8, [110, 40, 220], .35], [1.1, VI, .7], [.45, WH, 1]])
        E.text('GALICK GUN!!', W * .5, H * .16, 138 * ease.back(seg(p, .46, .54)), WH, a * (1 - seg(p, .9, .94)), -.05) }
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.12 + .7 * ie), VI, a * .55); E.orb(tx, ty, H * (.05 + .3 * ie), WH, a); E.ring(tx, ty, H * 1.2 * ie, 20, GD, 10, (1 - ie) * a); E.rays(tx, ty, VI, a * .7 * (1 - imp * .5), t, 90) } } },
  nx_beerus_bog: { col: '#b06aff', long: 1, clearTitle: true, quote: '"Hakai."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Beerus: violet God of Destruction aura with red cracks, one raised palm, a small purple orb that erases the target into dust
      const g = E.g, VI = [180, 90, 255], RD = [255, 70, 60], WH = [255, 255, 255], ox = cx + H * .1, oy = cy - H * .22
      const pw = ease.out(seg(p, 0, .4)), ch = ease.out(seg(p, .3, .55)), thr = ease.inout(seg(p, .55, .7)), imp = seg(p, .7, 1)
      if (p < .6) { E.aura(cx, cy, H * (.34 + .1 * pw), H * (.9 + .1 * pw), VI, t * .8, a * pw)
        for (let q = 0; q < 2; q++) E.bolt(cx + (R() - .5) * H * .7, cy + (R() - .5) * H * .9, cx + (R() - .5) * H * .7, cy + (R() - .5) * H * .9, RD, a * pw * .8, 6, 20)
        for (let i = 0; i < 3; i++) E.add({ x: cx + (R() - .5) * H * .6, y: cy + H * .35, vx: (R() - .5) * 2, vy: -6 - R() * 6, s: 2.4, d: .02, c: R() < .4 ? RD : VI })
        E.text('GOD OF DESTRUCTION', W * .5, H * .2, 96 * ease.back(seg(p, .04, .12)), VI, a * (1 - seg(p, .5, .56)), -.03) }
      if (ch > 0 && thr < 1 && imp === 0) { const x = ox + (tx - ox) * thr, y = oy + (ty - oy) * thr, r = H * .06 * ch; E.orb(x, y, r * 2, VI, a * .5); E.orb(x, y, r, [230, 190, 255], a); E.orb(x, y, r * .4, WH, a) }
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.1 + .6 * ie), VI, a * (1 - imp) * .8); E.ring(tx, ty, H * 1.1 * ie, 20, VI, 8, (1 - ie) * a)
        for (let i = 0; i < 8; i++) E.add({ x: tx + (R() - .5) * H * .4, y: ty + (R() - .5) * H * .6, vx: (R() - .5) * 6, vy: -3 - R() * 6, s: 2, d: .02, c: R() < .5 ? [200, 180, 255] : [120, 100, 140] })
        E.text('HAKAI', W * .5, H * .18, 180 * ease.back(seg(p, .7, .78)), WH, a * (1 - seg(p, .92, .97)), -.05) } } },
  nx_goku_ssbkk_top: { col: '#3ab8ff', long: 1, clearTitle: true, quote: '"Kaioken... TIMES TWENTY! KAMEHAMEHA!!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SSB Kaioken: red Kaioken aura wrapped round a blue God aura, then a blue beam with a red sheath
      const g = E.g, BL = [60, 190, 255], RD = [255, 50, 60], WH = [255, 255, 255], ox = cx + H * .14, oy = cy
      const pw = ease.out(seg(p, 0, .42)), fire = ease.out(seg(p, .46, .78)), imp = seg(p, .78, 1)
      if (p < .5) { E.aura(cx, cy, H * (.42 + .1 * pw), H * (.95 + .1 * pw), RD, t * 1.5, a * pw); E.aura(cx, cy, H * (.3 + .08 * pw), H * (.8 + .08 * pw), BL, t, a * pw)
        for (let i = 0; i < 4; i++) E.add({ x: cx + (R() - .5) * H * .5, y: cy + H * .35, vx: (R() - .5) * 2, vy: -14 - R() * 8, s: 2.4, d: .03, c: R() < .5 ? RD : BL })
        const r0 = H * (.02 + .08 * pw); E.orb(ox, oy, r0 * 1.6, BL, a * .6); E.orb(ox, oy, r0 * .6, WH, a)
        E.text('KAIOKEN ×20', W * .5, H * .2, 118 * ease.back(seg(p, .05, .13)), RD, a * (1 - seg(p, .42, .48)), -.04) }
      if (fire > 0) { const len = (W + 80 - ox) * fire; E.beam(ox, oy, len, H * .5, t, a * (1 - imp * .6), [[2, RD, .35], [1.2, BL, .7], [.45, WH, 1]])
        E.text('KAMEHAMEHA!!', W * .5, H * .16, 138 * ease.back(seg(p, .46, .54)), WH, a * (1 - seg(p, .9, .94)), -.05) }
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.12 + .7 * ie), BL, a * .55); E.orb(tx, ty, H * (.05 + .3 * ie), WH, a); E.ring(tx, ty, H * 1.2 * ie, 20, RD, 10, (1 - ie) * a); E.rays(tx, ty, BL, a * .7 * (1 - imp * .5), t, 90) } } },
  nx_tora: { col: '#4fd8ff', long: 1, clearTitle: true, quote: '"For Bardock. For all of us."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Tora: his white armband unravels into a spiral of light, it turns red, then a storm of blue shots and one huge blast wrapped in the ribbon
      const g = E.g, BL = [70, 200, 255], WH = [255, 255, 255], RD = [255, 50, 60], ox = cx + H * .14, oy = cy - H * .04
      const pw = ease.out(seg(p, 0, .4)), vol = seg(p, .34, .56), fire = ease.out(seg(p, .56, .78)), imp = seg(p, .78, 1), red = seg(p, .3, .5)
      const RB = [255, 255 - 205 * red, 255 - 195 * red]
      const ribbon = (x0, y0, len, amp, al, w) => { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [m, c, k] of [[1, RB, .55], [.35, WH, .9]]) { g.strokeStyle = rgba(c, al * k); g.lineWidth = w * m; g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, x = x0 + len * u, y = y0 + Math.sin(u * 11 - t * .012) * amp * (.3 + u); i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() } g.restore() }
      if (p < .56) { E.aura(cx, cy, H * (.3 + .1 * pw), H * (.85 + .1 * pw), BL, t * 1.1, a * pw)
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(RB, a * pw); g.lineWidth = H * .016; g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, an = u * 15 + t * .006, r = H * (.12 + .2 * u) * pw; const x = cx + Math.cos(an) * r, y = cy + H * .32 - u * H * .75 * pw + Math.sin(an) * r * .3; i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke(); g.restore()
        for (let i = 0; i < 3; i++) E.add({ x: cx + (R() - .5) * H * .5, y: cy + H * .35, vx: (R() - .5) * 2, vy: -10 - R() * 8, s: 2.2, d: .03, c: R() < .3 ? RB : BL })
        E.text("BARDOCK'S RIGHT HAND", W * .5, H * .225, 88 * ease.back(seg(p, .04, .12)), BL, a * (1 - seg(p, .32, .38)), -.04) }
      if (vol > 0 && vol < 1) for (let i = 0; i < 10; i++) { const q = vol * 2.2 - i * .12; if (q <= 0 || q > 1) continue; const e = ease.inout(q), ar = Math.sin(q * Math.PI) * H * (.1 + (i % 5) * .07) * (i % 2 ? 1 : -1), x = ox + (tx - ox) * e, y = oy + (ty - oy) * e + ar
        E.orb(x, y, H * .04, BL, a); E.orb(x, y, H * .015, WH, a); if (q > .93) E.ring(tx + (R() - .5) * H * .3, ty + (R() - .5) * H * .4, H * .03, 12, BL, 5, a * .8) }
      if (fire > 0) { const len = (W + 80 - ox) * fire; E.beam(ox, oy, len, H * .5, t, a * (1 - imp * .6), [[1.8, [30, 90, 220], .35], [1.1, BL, .7], [.45, WH, 1]]); ribbon(ox, oy, len, H * .16, a * (1 - imp * .7), H * .022)
        E.text('ELITE FINISHER!!', W * .5, H * .225, 126 * ease.back(seg(p, .56, .64)), WH, a * (1 - seg(p, .9, .94)), -.05) }
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.12 + .7 * ie), BL, a * .5); E.orb(tx, ty, H * (.05 + .3 * ie), WH, a); E.ring(tx, ty, H * 1.2 * ie, 20, RD, 9, (1 - ie) * a); E.rays(tx, ty, BL, a * .7 * (1 - imp * .5), t, 90)
        for (let i = 0; i < 4; i++) E.add({ k: 'petal', x: tx + (R() - .5) * H * .3, y: ty, vx: (R() - .5) * 14, vy: -R() * 10, g: .2, s: 7 + R() * 7, vr: .2, d: .015, c: R() < .6 ? RD : WH }) } } },
  nx_fasha: { col: '#ff4a9a', long: 1, clearTitle: true, quote: '"Try to keep up, boys."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Fasha: green scouter locks on, she vanishes into pink afterimages round the target, firing from every side, then every shot detonates at once
      const g = E.g, PK = [255, 70, 160], YL = [255, 225, 90], GN = [70, 255, 170], WH = [255, 255, 255]
      const pw = ease.out(seg(p, 0, .3)), lock = ease.out(seg(p, .1, .32)), bar = seg(p, .34, .74), imp = seg(p, .74, 1)
      if (p < .4) { E.aura(cx, cy, H * (.28 + .08 * pw), H * (.8 + .08 * pw), PK, t * 1.2, a * pw); E.text('TARGET LOCKED', W * .5, H * .225, 92 * ease.back(seg(p, .1, .18)), GN, a * (1 - seg(p, .3, .36)), -.03) }
      if (lock > 0 && imp < .05) { const r = H * (.55 - .33 * lock); g.save(); g.translate(tx, ty); g.rotate(t * .0012); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(GN, a * .8 * lock); g.lineWidth = H * .006
        for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(0, 0, r, k * 1.571 + .25, k * 1.571 + 1.32); g.stroke(); g.beginPath(); g.moveTo(Math.cos(k * 1.571) * r * .75, Math.sin(k * 1.571) * r * .75); g.lineTo(Math.cos(k * 1.571) * r * 1.2, Math.sin(k * 1.571) * r * 1.2); g.stroke() } g.restore() }
      if (bar > 0 && bar < 1) { for (let i = 0; i < 18; i++) { const q = bar * 19 - i; if (q <= 0 || q > 3) continue; const an = i * 2.4, r = H * .5, x0 = tx + Math.cos(an) * r * 1.15, y0 = ty + Math.sin(an) * r * .75
          E.orb(x0, y0, H * .09 * (1 - q / 3), PK, a * (1 - q / 3) * .8)
          const f = Math.min(1, q / 1.2), x = x0 + (tx - x0) * f, y = y0 + (ty - y0) * f; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.strokeStyle = rgba(PK, a * (1 - q / 3)); g.lineWidth = H * .016; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke(); g.restore()
          if (f < 1) { E.orb(x, y, H * .035, YL, a); E.orb(x, y, H * .014, WH, a) } else for (let k = 0; k < 2; k++) E.add({ x: tx, y: ty, vx: (R() - .5) * 26, vy: (R() - .5) * 26, s: 2.4, d: .04, c: R() < .5 ? YL : PK }) }
        E.text('SCARLET BARRAGE', W * .5, H * .225, 116 * ease.back(seg(p, .36, .44)), WH, a * (1 - seg(p, .68, .73)), -.05) }
      if (imp > 0) { const ie = ease.out(imp); for (let k = 0; k < 6; k++) { const an = k * 1.047 + .4, d = H * .32 * ie, z = seg(imp, k * .04, .5 + k * .04); E.orb(tx + Math.cos(an) * d, ty + Math.sin(an) * d * .8, H * .16 * Math.sin(Math.PI * z), k % 2 ? YL : PK, a * (1 - z * .5)) }
        E.orb(tx, ty, H * (.1 + .55 * ie), PK, a * .55); E.orb(tx, ty, H * (.05 + .25 * ie), WH, a); E.ring(tx, ty, H * 1.2 * ie, 22, YL, 10, (1 - ie) * a); E.rays(tx, ty, PK, a * .7 * (1 - imp * .5), t, 90)
        E.text('TOO EASY', W * .5, H * .225, 130 * ease.back(seg(p, .78, .86)), YL, a * (1 - seg(p, .93, .97)), -.05) } } },
  nx_borgos: { col: '#3ad88a', long: 1, clearTitle: true, quote: '"..."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Borgos: no words. The ground sinks under him, he leaps, both fists come down, and slabs of rock race along the ground and erupt under the target
      const g = E.g, GR = [70, 230, 150], BL = [70, 150, 255], WH = [255, 255, 255], gy = H * .76
      const pw = ease.out(seg(p, 0, .34)), up = ease.out(seg(p, .34, .46)), dn = seg(p, .46, .52), run = ease.inout(seg(p, .52, .74)), imp = seg(p, .74, 1)
      if (p < .36) { E.aura(cx, cy, H * (.38 + .12 * pw), H * (.9 + .1 * pw), GR, t * .6, a * pw); E.ring(cx, gy, H * .5 * pw, 5, GR, 4, a * .4)
        for (let i = 0; i < 2; i++) E.add({ k: 'rock', x: cx + (R() - .5) * H * .9, y: gy, vy: -2 - R() * 3, vx: 0, f: 1, vr: .03, s: 5 + R() * 10, d: .012, c: GR })
        E.text('. . .', W * .5, H * .225, 150 * ease.back(seg(p, .06, .16)), WH, a * (1 - seg(p, .3, .35)), 0) }
      if (up > 0 && dn < 1) { const y = cy - H * .5 * up + (gy - cy + H * .5) * dn * dn; E.orb(cx + H * .1, y, H * .16, GR, a * .7); E.orb(cx + H * .1, y, H * .07, WH, a); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(GR, a * .5); g.lineWidth = H * .09; g.beginPath(); g.moveTo(cx + H * .1, dn > 0 ? cy - H * .5 : cy); g.lineTo(cx + H * .1, y); g.stroke(); g.restore() }
      const slab = (x, h, al, tilt) => { g.save(); g.globalCompositeOperation = 'source-over'; g.translate(x, gy + H * .04); g.rotate(tilt); g.fillStyle = `rgba(46,40,58,${al})`; g.strokeStyle = rgba(GR, al); g.lineWidth = 2.5; g.beginPath(); g.moveTo(-H * .055, 0); g.lineTo(-H * .035, -h * .8); g.lineTo(H * .008, -h); g.lineTo(H * .045, -h * .7); g.lineTo(H * .06, 0); g.closePath(); g.fill(); g.stroke(); g.restore() }
      if (run > 0) { const n = 9; for (let i = 0; i < n; i++) { const u = i / (n - 1), k = cl((run * 1.15 - u) * 6); if (k > 0) slab(cx + H * .12 + (tx - cx - H * .12) * u, H * (.1 + .16 * u) * ease.back(k), a * (1 - imp), (i % 2 ? .14 : -.12)) }
        if (run < 1) { const x = cx + H * .12 + (tx - cx - H * .12) * run; E.orb(x, gy, H * .1, GR, a); for (let i = 0; i < 3; i++) E.add({ k: 'rock', x, y: gy, vx: (R() - .5) * 12, vy: -8 - R() * 10, g: .5, vr: .1, s: 4 + R() * 8, d: .02, c: GR }) } }
      if (imp > 0) { const ie = ease.out(imp); for (let i = -2; i <= 2; i++) slab(tx + i * H * .11, H * (.75 - Math.abs(i) * .15) * ease.back(cl(imp * 5)), a * (1 - seg(imp, .6, 1)), i * .16)
        E.orb(tx, ty, H * (.1 + .5 * ie), GR, a * .5); E.orb(tx, ty + H * .1, H * (.05 + .22 * ie), WH, a * (1 - imp * .5)); E.ring(tx, gy, H * 1.4 * ie, 26, BL, 12, (1 - ie) * a); E.rays(tx, ty, GR, a * .6 * (1 - imp * .5), t, 80)
        E.text('GROUND BREAKER', W * .5, H * .225, 122 * ease.back(seg(p, .74, .82)), WH, a * (1 - seg(p, .92, .96)), -.05) } } },
  nx_shugesh: { col: '#ff5a3c', long: 1, clearTitle: true, quote: '"Ha! Dinner can wait. MY TURN!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Shugesh: stamps like a bull, charges as a red wrecking ball, bounces through the target three times, then a giant fist of energy finishes it
      const g = E.g, RD = [255, 80, 50], OR = [255, 170, 60], TL = [60, 200, 180], WH = [255, 255, 255], gy = H * .76
      const pw = ease.out(seg(p, 0, .3)), ch = seg(p, .3, .7), fist = ease.inout(seg(p, .7, .8)), imp = seg(p, .8, 1)
      if (p < .32) { E.aura(cx, cy, H * (.36 + .1 * pw), H * (.85 + .1 * pw), RD, t * 1.3, a * pw); E.aura(cx, cy, H * .22, H * .6, TL, t, a * pw * .6)
        if (Math.sin(t * .02) > .6) { E.ring(cx, gy, H * .05, 14, OR, 6, a * .7); for (let i = 0; i < 3; i++) E.add({ k: 'smoke', x: cx - H * .1, y: gy, vx: -4 - R() * 6, vy: -R() * 2, s: 18 + R() * 16, d: .03 }) }
        E.text('MY TURN!', W * .5, H * .225, 128 * ease.back(seg(p, .05, .13)), OR, a * (1 - seg(p, .25, .31)), -.05) }
      if (ch > 0 && ch < 1) { const pts = [[cx, cy], [tx + H * .5, ty - H * .22], [tx - H * .48, ty + H * .16], [tx + H * .5, ty + H * .2]], k = Math.min(2.999, ch * 3), i = Math.floor(k), u = ease.inout(k - i), A0 = pts[i], B0 = pts[i + 1], x = A0[0] + (B0[0] - A0[0]) * u, y = A0[1] + (B0[1] - A0[1]) * u
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [w, c, al] of [[.17, RD, .35], [.09, OR, .6], [.03, WH, .9]]) { g.strokeStyle = rgba(c, a * al); g.lineWidth = H * w; g.beginPath(); g.moveTo(A0[0] + (x - A0[0]) * .35, A0[1] + (y - A0[1]) * .35); g.lineTo(x, y); g.stroke() } g.restore()
        E.orb(x, y, H * .13, RD, a); E.orb(x, y, H * .06, WH, a)
        if (Math.abs(x - tx) < H * .12) { E.ring(tx, ty, H * .08, 20, OR, 9, a); for (let q = 0; q < 6; q++) E.add({ x: tx, y: ty, vx: (R() - .5) * 34, vy: (R() - .5) * 34, s: 3, d: .035, c: R() < .5 ? OR : WH }) }
        E.text(['ONE!', 'TWO!', 'THREE!'][i], W * .5, H * .225, 120, WH, a * (1 - Math.abs(u - .5)), -.06 + i * .06) }
      if (fist > 0) { const x = cx + (tx - cx) * fist, s = H * (.1 + .12 * fist), al = a * (1 - seg(imp, .1, .5)) // the last charge: a blazing comet with bow shocks tearing off the front
        g.save(); g.globalCompositeOperation = 'lighter'; const tr = g.createLinearGradient(cx, 0, x, 0); tr.addColorStop(0, rgba(RD, 0)); tr.addColorStop(.7, rgba(RD, al * .55)); tr.addColorStop(1, rgba(OR, al)); g.fillStyle = tr
        g.beginPath(); g.moveTo(cx, ty); g.quadraticCurveTo((cx + x) / 2, ty - s * 1.3, x, ty - s); g.arc(x, ty, s, -1.571, 1.571); g.quadraticCurveTo((cx + x) / 2, ty + s * 1.3, cx, ty); g.fill()
        g.lineCap = 'round'; for (let k = 0; k < 9; k++) { const y = ty + (k - 4) * s * .24, l = (.35 + R() * .6) * (x - cx); g.strokeStyle = rgba(k % 3 ? OR : WH, al * .7); g.lineWidth = H * (.003 + R() * .004); g.beginPath(); g.moveTo(x - l, y); g.lineTo(x + s * .3, y); g.stroke() }
        for (let k = 0; k < 3; k++) { g.strokeStyle = rgba(k ? OR : WH, al * (1 - k * .28)); g.lineWidth = H * (.02 - k * .005); g.beginPath(); g.arc(x - s * .25, ty, s * (1.25 + k * .3), -1.05 + k * .12, 1.05 - k * .12); g.stroke() } g.restore()
        E.orb(x, ty, s * .75, OR, al); E.orb(x, ty, s * .35, WH, al); for (let k = 0; k < 4; k++) E.add({ x, y: ty + (R() - .5) * s * 2, vx: -16 - R() * 18, vy: (R() - .5) * 8, s: 2.6, d: .035, c: R() < .4 ? WH : OR }) }
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.12 + .65 * ie), RD, a * .5); E.orb(tx, ty, H * (.05 + .3 * ie), WH, a * (1 - imp * .4)); E.ring(tx, ty, H * 1.3 * ie, 24, OR, 12, (1 - ie) * a); E.rays(tx, ty, OR, a * .7 * (1 - imp * .5), t, 90)
        E.text('WRECKING CHARGE!!', W * .5, H * .225, 116 * ease.back(seg(p, .8, .87)), WH, a * (1 - seg(p, .94, .98)), -.05) } } },
  nx_krillin_es: { col: '#ffb43a', long: 1, clearTitle: true, quote: '"Everybody get behind me! DESTRUCTO DISC!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Krillin: arm raised, a spinning yellow disc grows overhead, then three discs slice across the target
      const g = E.g, YL = [255, 220, 60], OR = [255, 150, 40], WH = [255, 255, 255], ox = cx + H * .02, oy = cy - H * .38
      const pw = ease.out(seg(p, 0, .45)), thr = ease.inout(seg(p, .48, .72)), imp = seg(p, .72, 1)
      const disc = (x, y, r, al, sp) => { g.save(); g.translate(x, y); g.scale(1, .32); g.globalCompositeOperation = 'lighter'
        for (let k = 0; k < 3; k++) { g.strokeStyle = rgba(k ? YL : WH, al * (1 - k * .25)); g.lineWidth = r * (.18 - k * .04); g.beginPath(); g.arc(0, 0, r * (1 - k * .18), sp + k, sp + k + 5.2); g.stroke() }
        g.fillStyle = rgba(YL, al * .35); g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.fill(); g.restore() }
      if (p < .5) { E.aura(cx, cy, H * (.3 + .08 * pw), H * (.82 + .08 * pw), OR, t, a * pw)
        disc(ox, oy, H * (.04 + .16 * pw), a * pw, t * .03)
        E.text('DESTRUCTO DISC', W * .5, H * .2, 100 * ease.back(seg(p, .06, .14)), YL, a * (1 - seg(p, .44, .5)), -.04) }
      if (thr > 0 && imp < .2) for (let i = 0; i < 3; i++) { const q = Math.max(0, Math.min(1, thr * 1.3 - i * .15)); disc(ox + (tx - ox) * q, oy + (ty - oy + (i - 1) * H * .15) * q, H * .14, a, t * .04 + i) }
      if (imp > 0) { const ie = ease.out(imp)
        g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { g.strokeStyle = rgba(i === 1 ? WH : YL, a * (1 - imp)); g.lineWidth = H * .02; g.beginPath(); g.moveTo(tx - H * .7, ty + (i - 1) * H * .18 - H * .1); g.lineTo(tx + H * .7, ty + (i - 1) * H * .18 + H * .1); g.stroke() } g.restore()
        E.orb(tx, ty, H * (.08 + .4 * ie), YL, a * .5); E.ring(tx, ty, H * 1.1 * ie, 20, OR, 8, (1 - ie) * a)
        E.text('BARRAGE!!', W * .5, H * .16, 140 * ease.back(seg(p, .72, .8)), WH, a * (1 - seg(p, .92, .96)), -.05) } } },
  nx_tien_es: { col: '#4aff8a', long: 1, clearTitle: true, quote: '"Tri-Beam... HAAAA!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Tien: hands form the triangle, green Ki gathers in it, then a triangular pillar of force crushes down on the target
      const g = E.g, GR = [90, 255, 140], LM = [200, 255, 170], WH = [255, 255, 255], ox = cx + H * .12, oy = cy - H * .05
      const pw = ease.out(seg(p, 0, .45)), fire = ease.out(seg(p, .48, .7)), imp = seg(p, .7, 1)
      const tri = (x, y, r, al, w) => { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(GR, al); g.lineWidth = w; g.beginPath(); for (let k = 0; k < 4; k++) { const an = -1.571 + k * 2.094; k ? g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r) : g.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r) } g.stroke(); g.restore() }
      if (p < .5) { E.aura(cx, cy, H * (.3 + .08 * pw), H * (.82 + .08 * pw), GR, t * .9, a * pw); tri(ox, oy, H * (.03 + .12 * pw), a * pw, H * .018); E.orb(ox, oy, H * .05 * pw, LM, a * pw)
        E.text('TRI-BEAM', W * .5, H * .2, 112 * ease.back(seg(p, .06, .14)), GR, a * (1 - seg(p, .44, .5)), -.04) }
      if (fire > 0) { const len = (W + 80 - ox) * fire; E.beam(ox, oy, len, H * .5, t, a * (1 - imp * .6), [[1.8, [40, 160, 80], .35], [1.1, GR, .7], [.45, WH, 1]])
        E.text('HAAAA!!', W * .5, H * .16, 150 * ease.back(seg(p, .48, .56)), WH, a * (1 - seg(p, .88, .92)), -.05) }
      if (imp > 0) { const ie = ease.out(imp); for (let k = 0; k < 3; k++) tri(tx, ty, H * (.2 + .9 * ie) * (1 - k * .2), a * (1 - ie), H * .03)
        E.orb(tx, ty, H * (.1 + .5 * ie), GR, a * .55); E.orb(tx, ty, H * (.05 + .25 * ie), WH, a); E.rays(tx, ty, GR, a * .7 * (1 - imp * .5), t, 90) } } },
  nx_gohan_ult_sh: { col: '#ff4a5a', long: 1, clearTitle: true, quote: '"Nobody touches my family."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Ultimate Gohan: red-eyed awakening ripple, a storm of afterimage strikes on the target, then one punch down that cracks the ground
      const g = E.g, RD = [255, 60, 80], WH = [255, 255, 255], BL = [140, 190, 255]
      const pw = ease.out(seg(p, 0, .3)), rush = seg(p, .3, .74), imp = seg(p, .74, 1)
      if (p < .32) { E.aura(cx, cy, H * (.3 + .1 * pw), H * (.85 + .1 * pw), RD, t, a * pw); E.ring(cx, cy, H * 1.3 * pw, 12, WH, 6, a * (1 - pw))
        E.text('AWAKENED', W * .5, H * .2, 110 * ease.back(seg(p, .04, .12)), RD, a * (1 - seg(p, .26, .32)), -.04) }
      if (rush > 0 && rush < 1) { g.save(); g.globalCompositeOperation = 'lighter'
        for (let i = 0; i < 14; i++) { const k = (rush * 14 - i); if (k < 0 || k > 1.2) continue; const an = i * 2.4, r = H * .35, x0 = tx + Math.cos(an) * r, y0 = ty + Math.sin(an) * r
          g.strokeStyle = rgba(i % 2 ? RD : BL, a * (1.2 - k)); g.lineWidth = H * .016; g.beginPath(); g.moveTo(x0, y0); g.lineTo(tx + (x0 - tx) * (1 - Math.min(1, k)) * .2, ty + (y0 - ty) * (1 - Math.min(1, k)) * .2); g.stroke()
          E.orb(tx + (x0 - tx) * .15, ty + (y0 - ty) * .15, H * .07 * (1.2 - k), WH, a * (1.2 - k)) }
        g.restore(); E.text(String(Math.min(99, Math.floor(rush * 64) + 1)) + ' HITS', W * .5, H * .17, 90, WH, a * .9, -.04) }
      if (imp > 0) { const ie = ease.out(imp)
        E.beam(tx - 2, ty - H * .9, H * .9 * Math.min(1, imp * 4), H * .14, t, a * (1 - imp), [[1.6, RD, .4], [.6, WH, 1]])
        E.orb(tx, ty, H * (.1 + .55 * ie), RD, a * .5); E.orb(tx, ty, H * (.05 + .25 * ie), WH, a); E.ring(tx, ty, H * 1.3 * ie, 22, RD, 10, (1 - ie) * a); E.rays(tx, ty, RD, a * .7 * (1 - imp * .5), t, 90)
        E.text('AWAKENED RUSH', W * .5, H * .16, 120 * ease.back(seg(p, .74, .82)), WH, a * (1 - seg(p, .92, .96)), -.05) } } },
  nx_zamasu_rv: { col: '#c77dff', long: 1, clearTitle: true, quote: '"Mortals... you dare?"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Zamasu: a halo of holy light gathers in his hand, a grenade of light drops on the target and bursts
      const PU = [200, 125, 255], PK = [255, 110, 220], WH = [255, 255, 255], ox = cx + H * .1, oy = cy - H * .2
      const pw = ease.out(seg(p, 0, .45)), fly = ease.inout(seg(p, .48, .68)), imp = seg(p, .68, 1)
      if (p < .5) { E.aura(cx, cy, H * .32, H * .86, PU, t, a * pw); E.ring(ox, oy, H * .18 * pw, 8, PK, 4, a * pw); E.orb(ox, oy, H * .09 * pw, WH, a * pw)
        E.text('HOLY LIGHT', W * .5, H * .2, 104 * ease.back(seg(p, .06, .14)), PU, a * (1 - seg(p, .44, .5)), -.04) }
      if (fly > 0 && imp < .1) E.orb(ox + (tx - ox) * fly, oy + (ty - oy) * fly, H * .11, PK, a)
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.1 + .6 * ie), PU, a * .55); E.orb(tx, ty, H * (.05 + .3 * ie), WH, a); E.ring(tx, ty, H * 1.2 * ie, 18, PK, 8, (1 - ie) * a); E.rays(tx, ty, PU, a * .6 * (1 - imp * .5), t, 80)
        E.text('GRENADE!!', W * .5, H * .16, 130 * ease.back(seg(p, .68, .76)), WH, a * (1 - seg(p, .92, .96)), -.05) } } },
  nx_zamasu_rv_form: { col: '#ff4ad8', long: 1, clearTitle: true, quote: '"You cannot kill a god."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Revived Zamasu: violet flames explode off him, a giant blade of divine energy slashes the target and the one behind it
      const g = E.g, PU = [190, 90, 255], PK = [255, 70, 210], WH = [255, 255, 255]
      const pw = ease.out(seg(p, 0, .42)), sl = ease.inout(seg(p, .45, .66)), imp = seg(p, .66, 1)
      if (p < .46) { E.aura(cx, cy, H * (.34 + .1 * pw), H * (.9 + .1 * pw), PK, t * 1.2, a * pw); E.aura(cx, cy, H * .25, H * .7, PU, t, a * pw * .7)
        E.text('HOLY WRATH', W * .5, H * .2, 110 * ease.back(seg(p, .05, .13)), PK, a * (1 - seg(p, .4, .46)), -.04) }
      if (sl > 0 && imp < .3) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(tx, ty); g.rotate(-.6)
        for (let k = 0; k < 3; k++) { g.fillStyle = rgba(k ? PK : WH, a * (1 - k * .3)); g.beginPath(); g.ellipse(0, 0, H * (1.2 * sl) * (1 + k * .1), H * (.02 + k * .03), 0, 0, 6.283); g.fill() } g.restore() }
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.12 + .6 * ie), PK, a * .5); E.orb(tx, ty, H * (.05 + .3 * ie), WH, a); E.ring(tx, ty, H * 1.4 * ie, 24, PU, 10, (1 - ie) * a); E.rays(tx, ty, PK, a * .7 * (1 - imp * .5), t, 100)
        E.text('NO MORTAL SURVIVES', W * .5, H * .16, 96 * ease.back(seg(p, .66, .74)), WH, a * (1 - seg(p, .92, .96)), -.05) } } },
  nx_goku_ui_anni: { col: '#8fb8ff', supreme: 1, long: 1, clearTitle: true, quote: '"I can feel it. My body is moving on its own."', timeline: { cut: 420, atk: 2300, hit: 5400, out: 6600, end: 7200 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // -Sign-: the world goes still, afterimages slip past every shot, he slides in low and fires point-blank
      const g = E.g, SV = [205, 222, 255], BL = [90, 150, 255], VI = [170, 120, 255], WH = [255, 255, 255]
      const still = seg(p, 0, .2), slip = seg(p, .16, .52), chg = ease.out(seg(p, .48, .7)), fire = ease.out(seg(p, .7, .86)), imp = seg(p, .84, 1)
      if (p < .55) for (let i = 0; i < 4; i++) { const q = (p * 3 + i * .25) % 1; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(SV, a * (1 - q) * .7); g.lineWidth = H * .005 * (1 - q) + 1; g.beginPath(); g.ellipse(cx, cy + H * .3, H * (.08 + .9 * q), H * (.02 + .17 * q), 0, 0, 7); g.stroke(); g.restore() }
      E.aura(cx, cy, H * .32, H * (.8 + .15 * chg), still < 1 ? BL : SV, t * .7, a * (.2 + .2 * still))
      if (p < .2) E.text('...', W * .5, H * .235, H * 0.141, SV, a * (1 - seg(p, .13, .18)))
      if (slip > 0 && slip < 1) { for (let i = 0; i < 9; i++) { const q = slip * 3.4 - i * .28; if (q <= 0 || q > 1) continue // shots that never land
          const y0 = cy + (((i * 7) % 9) / 9 - .5) * H * .62, x = tx + (cx - W * .3 - tx) * q; g.save(); g.globalCompositeOperation = 'lighter'; const L = g.createLinearGradient(x, 0, x + H * .32, 0); L.addColorStop(0, rgba([255, 120, 90], a)); L.addColorStop(1, 'rgba(255,60,60,0)'); g.fillStyle = L; g.beginPath(); g.moveTo(x, y0 - H * .012); g.lineTo(x + H * .32, y0); g.lineTo(x, y0 + H * .012); g.fill(); g.restore() }
        for (let i = 0; i < 5; i++) { const an = Math.sin(t * .012 + i * 1.7), x = cx + an * H * .3; g.save(); g.globalCompositeOperation = 'lighter'; const L = g.createLinearGradient(x - H * .05, 0, x + H * .05, 0); L.addColorStop(0, rgba(SV, 0)); L.addColorStop(.5, rgba(i % 2 ? SV : VI, a * .32)); L.addColorStop(1, rgba(SV, 0)); g.fillStyle = L; g.fillRect(x - H * .05, cy - H * .42, H * .1, H * .8); g.restore() }
        E.text('AUTO DODGE', W * .5, H * .235, H * 0.122 * ease.back(seg(p, .2, .27)), SV, a * (1 - seg(p, .45, .5)), -.03) }
      const ox = cx + H * .2 + (tx - cx - H * .5) * ease.inout(chg), oy = cy + H * .12 * Math.sin(Math.PI * chg)
      if (chg > 0 && imp <= 0) { if (chg < 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(SV, a * .8); g.lineWidth = H * .01; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo((cx + ox) / 2, cy + H * .22, ox, oy); g.stroke(); g.restore() }
        E.orb(ox, oy, H * (.03 + .07 * chg), BL, a); E.orb(ox, oy, H * .035 * chg, WH, a); for (let k = 0; k < 3; k++) { const an = R() * 6.283, d = H * .16; E.bolt(ox, oy, ox + Math.cos(an) * d, oy + Math.sin(an) * d, VI, a * .8, 6, 14) } }
      if (fire > 0) { const len = (W + 80 - ox) * fire; glowBeam(E, ox, oy, len, H * .5, t, a * (1 - imp * .4), VI, BL, SV); E.text('SIGN KAMEHAMEHA!!', W * .5, H * .235, H * 0.144 * ease.back(seg(p, .7, .77)), WH, a * (1 - seg(p, .93, .97)), -.04) }
      if (imp > 0) { const e = ease.out(imp); E.orb(tx, ty, H * (.1 + .22 * e), BL, a * .6); E.orb(tx, ty, H * (.05 + .1 * e), WH, a); E.ring(tx, ty, H * e, 18, SV, 7, (1 - e) * a); E.rays(tx, ty, SV, a * .6, t, 70) } } },
  nx_goku_ui_anni_form: { col: '#cdd8ff', supreme: 1, mythic: 1, long: 1, clearTitle: true, quote: '"..."', timeline: { cut: 420, atk: 2600, hit: 7400, out: 8900, end: 9600 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Mastered: silence, silver pillar, the target is struck from every side by something it never sees, then the Divine Kamehameha swallows the screen
      const g = E.g, SV = [222, 230, 255], BL = [110, 170, 255], VI = [176, 110, 255], WH = [255, 255, 255]
      const pil = ease.out(seg(p, 0, .2)), rush = seg(p, .2, .48), chg = ease.out(seg(p, .48, .7)), fire = ease.out(seg(p, .7, .82)), imp = seg(p, .82, 1)
      const line = (x0, y0, x1, y1, w, c, al) => { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [m, cc, k] of [[1, c, .35], [.4, c, .8], [.14, WH, 1]]) { g.strokeStyle = rgba(cc, al * k); g.lineWidth = w * m; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke() } g.restore() }
      if (p < .5) { g.save(); g.globalCompositeOperation = 'lighter'; const w = H * .3 * pil, L = g.createLinearGradient(cx - w, 0, cx + w, 0); L.addColorStop(0, rgba(VI, 0)); L.addColorStop(.3, rgba(BL, a * .28)); L.addColorStop(.5, rgba(WH, a * .3 * (1 - seg(p, .3, .5)))); L.addColorStop(.7, rgba(VI, a * .28)); L.addColorStop(1, rgba(BL, 0)); g.fillStyle = L; g.fillRect(cx - w, 0, w * 2, H); g.restore()
        for (let i = 0; i < 5; i++) E.add({ x: cx + (R() - .5) * H * .5, y: cy + H * .45, vx: (R() - .5), vy: -12 - R() * 12, s: 2.4, d: .02, f: 1, c: R() < .5 ? SV : R() < .5 ? BL : VI })
        E.text('ULTRA INSTINCT', W * .5, H * .235, H * 0.139 * ease.back(seg(p, .05, .13)), SV, a * (1 - seg(p, .2, .25)), 0) }
      E.aura(cx, cy, H * .4, H * (.9 + .15 * chg), VI, t * .8, a * .4)
      if (rush > 0 && rush < 1) { for (let i = 0; i < 16; i++) { const q = rush * 17 - i; if (q <= 0 || q > 2.6) continue; const an = i * 2.4 + .5, r = H * .62, k = 1 - q / 2.6, dx = Math.cos(an) * r, dy = Math.sin(an) * r * .7, f = Math.min(1, q * 2.2)
          line(tx - dx, ty - dy, tx - dx + dx * 2 * f, ty - dy + dy * 2 * f, H * .035 * k, i % 3 ? SV : VI, a * k); if (q < .5) { E.orb(tx, ty, H * .1 * k, WH, a * k); E.ring(tx, ty, H * .05, 16, i % 2 ? BL : VI, 5, a * .7); for (let j = 0; j < 4; j++) E.add({ x: tx, y: ty, vx: (R() - .5) * 34, vy: (R() - .5) * 34, s: 2.6, d: .035, c: SV }) } }
        E.text("YOU CAN'T SEE ME", W * .5, H * .235, H * 0.122 * ease.back(seg(p, .25, .31)), WH, a * (1 - seg(p, .43, .47)), -.03) }
      const ox = cx + H * .2, oy = cy + H * .02
      if (chg > 0 && imp < .3) { const r = H * (.05 + .15 * chg) * (1 - .4 * fire); for (let i = 0; i < 8; i++) { const an = R() * 6.283, d = H * (.3 + R() * .35); E.add({ x: ox + Math.cos(an) * d, y: oy + Math.sin(an) * d, vx: -Math.cos(an) * 15, vy: -Math.sin(an) * 15, s: 2.4, d: .05, f: 1, c: R() < .4 ? VI : SV }) }
        E.orb(ox, oy, r, BL, a); E.orb(ox, oy, r * .55, WH, a); g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { g.strokeStyle = rgba(k % 2 ? VI : SV, a * .7); g.lineWidth = H * .005; g.beginPath(); g.ellipse(ox, oy, r * 2.2, r * .7, t * .004 + k * 1.05, 0, 7); g.stroke() } g.restore()
        for (let k = 0; k < 4; k++) { const an = R() * 6.283; E.bolt(ox, oy, ox + Math.cos(an) * r * 3, oy + Math.sin(an) * r * 3, k % 2 ? VI : BL, a * .8, 7, 18) } }
      if (fire > 0) { const len = (W + 120 - ox) * fire; glowBeam(E, ox, oy, len, H * (.7 + .2 * imp), t, a * (1 - seg(imp, .7, 1) * .5), VI, BL, SV)
        g.save(); g.globalCompositeOperation = 'lighter'; for (let s = 0; s < 2; s++) { g.strokeStyle = rgba(s ? VI : WH, a * .7); g.lineWidth = H * .008; g.beginPath(); for (let i = 0; i <= 50; i++) { const x = ox + len * i / 50, y = oy + Math.sin(i * .42 - t * .02 + s * 3.14) * H * .2; i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() } g.restore()
        E.text('DIVINE KAMEHAMEHA!!!', W * .5, H * .235, H * 0.155 * ease.back(seg(p, .7, .76)), WH, a * (1 - seg(p, .93, .97)), -.04) }
      if (imp > 0) { const e = ease.out(imp); E.orb(tx, ty, H * (.12 + .3 * e), BL, a * .6); E.orb(tx, ty, H * (.06 + .12 * e), WH, a); for (let k = 0; k < 3; k++) E.ring(tx, ty, H * (.3 + k * .3) * e, 18, [SV, VI, BL][k], 8, (1 - e) * a); E.rays(tx, ty, SV, a * .9, t, 110); for (let k = 0; k < 3; k++) E.bolt(tx, ty, tx + (R() - .5) * W * .7, ty + (R() - .5) * H, VI, a * .8, 9, 40) } } },
  nx_vegeta_ssbe_my: { col: '#2f9cff', supreme: 1, mythic: 1, long: 1, clearTitle: true, quote: '"This is the power of a promise!"', timeline: { cut: 420, atk: 2600, hit: 7000, out: 8400, end: 9100 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Evolved Vegeta: a cobalt aura evolves in stages, two spheres (one per hand) are crushed together, a cross-shaped flash and a wall of blue light
      const g = E.g, DB = [30, 80, 255], CY = [90, 220, 255], WH = [255, 255, 255], IN = [70, 50, 230]
      const pw = seg(p, 0, .3), hands = ease.out(seg(p, .28, .5)), crush = ease.inout(seg(p, .5, .64)), fire = ease.out(seg(p, .66, .8)), imp = seg(p, .8, 1), ox = cx + H * .2, oy = cy - H * .02
      const st = pw < .33 ? 1 : pw < .66 ? 2 : 3
      E.aura(cx, cy, H * (.22 + .07 * st), H * (.65 + .15 * st), st > 2 ? CY : DB, t * 1.3, a * (.6 + .4 * pw)); if (st > 1) E.aura(cx, cy, H * .5, H * .95, IN, t, a * .5)
      if (p < .3) { for (const k of [0, .33, .66]) { const q = seg(pw, k, k + .3); if (q > 0 && q < 1) E.ring(cx, cy + H * .1, H * .1 + H * .5 * q, 10, CY, 8, (1 - q) * a) } for (let i = 0; i < 5; i++) E.add({ k: R() < .25 ? 'rock' : 'spark', x: cx + (R() - .5) * H * .8, y: cy + H * .4, vx: 0, vy: -8 - R() * 12, s: 3 + R() * 4, d: .025, vr: .1, f: 1, c: CY }); for (let k = 0; k < 2; k++) E.bolt(cx + (R() - .5) * H * .5, cy + H * .4, cx + (R() - .5) * H * .4, cy - H * .4, CY, a * pw, 9, 30)
        E.text("THE PRINCE'S PROMISE", W * .5, H * .235, H * 0.118 * ease.back(seg(p, .04, .11)), CY, a * (1 - seg(p, .25, .29)), -.03) }
      if (hands > 0 && crush < 1) for (const s of [-1, 1]) { const y = oy + s * H * .2 * hands * (1 - crush), x = ox - H * .04 * (1 - crush), r = H * .075 * hands; E.orb(x, y, r, s > 0 ? DB : CY, a); E.orb(x, y, r * .5, WH, a); for (let k = 0; k < 2; k++) E.bolt(x, y, ox + (R() - .5) * 20, oy, CY, a * (.4 + .6 * crush), 8, 26) }
      if (crush >= 1 && fire <= 0 || (fire > 0 && fire < .5)) { const k = 1 - fire; g.save(); g.globalCompositeOperation = 'lighter'; for (const [dx, dy] of [[1, 0], [0, 1]]) { const L = g.createLinearGradient(ox - dx * W * .5, oy - dy * H * .6, ox + dx * W * .5, oy + dy * H * .6); L.addColorStop(0, rgba(CY, 0)); L.addColorStop(.5, rgba(WH, a * k)); L.addColorStop(1, rgba(CY, 0)); g.strokeStyle = L; g.lineWidth = H * .02 * k + 1; g.beginPath(); g.moveTo(ox - dx * W * .5, oy - dy * H * .6); g.lineTo(ox + dx * W * .5, oy + dy * H * .6); g.stroke() } g.restore(); E.orb(ox, oy, H * .13, CY, a); E.orb(ox, oy, H * .07, WH, a) }
      if (fire > 0) { const len = (W + 120 - ox) * fire; glowBeam(E, ox, oy, len, H * (.76 + .2 * imp), t, a * (1 - seg(imp, .7, 1) * .5), IN, DB, CY); for (let k = 0; k < 3; k++) { const x = ox + R() * len; E.bolt(x, oy - H * .3, x + H * .25, oy + H * .3, CY, a * .7, 8, 34) }
        E.text('GAMMA BURST FLASH!!!', W * .5, H * .235, H * 0.153 * ease.back(seg(p, .66, .72)), WH, a * (1 - seg(p, .93, .97)), -.05) }
      if (imp > 0) { const e = ease.out(imp); E.orb(tx, ty, H * (.12 + .3 * e), DB, a * .7); E.orb(tx, ty, H * (.06 + .12 * e), WH, a); for (let k = 0; k < 3; k++) E.ring(tx, ty, H * (.35 + k * .3) * e, 18, k % 2 ? CY : DB, 9, (1 - e) * a); E.rays(tx, ty, CY, a * .9, t, 100); for (let i = 0; i < 4; i++) E.add({ k: 'rock', x: tx, y: ty, vx: (R() - .5) * 34, vy: -R() * 24, g: .7, s: 6 + R() * 10, d: .014, vr: .3, c: CY }) } } },
  nx_belmod: { col: '#c46bff', long: 1, clearTitle: true, quote: '"Well now, isn\'t this entertaining?"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // Belmod: three spotlights find the target, violet hakai flames rise off one finger, a ring of cards of light closes in, a snap, and it is erased
      const g = E.g, VI = [196, 90, 255], PK = [255, 90, 200], RD = [255, 60, 80], WH = [255, 255, 255]
      const spot = ease.out(seg(p, 0, .22)), ring = seg(p, .24, .66), snap = seg(p, .66, .72), er = seg(p, .7, 1), fx = cx + H * .1, fy = cy - H * .28
      g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const x0 = W * (.3 + k * .28), sw = Math.sin(t * .003 + k * 2) * (1 - spot) * W * .3, x1 = tx + sw, w = H * .15; const L = g.createLinearGradient(x0, 0, x1, ty + H * .35); L.addColorStop(0, rgba([RD, WH, VI][k], a * .34 * spot)); L.addColorStop(1, rgba([RD, WH, VI][k], 0.03)); g.fillStyle = L; g.beginPath(); g.moveTo(x0 - 8, 0); g.lineTo(x0 + 8, 0); g.lineTo(x1 + w, ty + H * .4); g.lineTo(x1 - w, ty + H * .4); g.fill() } g.restore()
      if (p < .24) E.text('SHOWTIME', W * .5, H * .235, H * 0.136 * ease.back(seg(p, .04, .13)), WH, a * (1 - seg(p, .19, .23)), -.03)
      E.aura(cx, cy, H * .3, H * .85, VI, t, a * .8)
      if (snap < 1) { E.orb(fx, fy, H * (.02 + .05 * ring), PK, a); E.orb(fx, fy, H * .02, WH, a); for (let i = 0; i < 4; i++) E.add({ x: fx + (R() - .5) * 20, y: fy, vx: (R() - .5) * 3, vy: -5 - R() * 7, s: 3, d: .04, c: R() < .5 ? PK : VI }) }
      if (ring > 0 && er < .15) { const r = H * (.62 - .4 * ease.inout(ring)); for (let i = 0; i < 12; i++) { const an = i * .5236 + t * .0025 + ring * 3, x = tx + Math.cos(an) * r, y = ty + Math.sin(an) * r * .72, z = seg(ring, i * .03, i * .03 + .15); g.save(); g.translate(x, y); g.rotate(an + 1.57); g.scale(Math.cos(t * .008 + i) * .6 + .4, 1); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(i % 2 ? RD : VI, a * .5 * z); g.strokeStyle = rgba(WH, a * .9 * z); g.lineWidth = 2; const w = H * .036, h = H * .055; g.beginPath(); g.rect(-w, -h, w * 2, h * 2); g.fill(); g.stroke(); g.restore() }
        E.text("JESTER'S HAKAI", W * .5, H * .235, H * 0.139 * ease.back(seg(p, .3, .38)), PK, a * (1 - seg(p, .6, .65)), -.04) }
      if (snap > 0 && snap < 1) { E.orb(fx, fy, H * .22 * (1 - snap), WH, a); E.ring(fx, fy, H * .1, 26, WH, 8, a * .8) }
      if (er > 0) { const e = ease.out(er); E.orb(tx, ty, H * (.1 + .42 * e), VI, a * .7); E.orb(tx, ty, H * .16 * (1 - e * .5), WH, a * (1 - er * .6)); E.ring(tx, ty, H * .8 * e, 14, PK, 7, (1 - e) * a); for (let i = 0; i < 10; i++) E.add({ x: tx + (R() - .5) * H * .4, y: ty + (R() - .5) * H * .6, vx: (R() - .3) * 7, vy: -3 - R() * 8, s: 2 + R() * 3, d: .022, c: [VI, PK, RD][i % 3] }); E.text('ERASED', W * .5, H * .235, H * 0.158 * ease.back(seg(er, .05, .25)), WH, a * (1 - seg(er, .82, .95)), -.03) } } },
  nx_goku_ssj_namek_my: { col: '#ffd23a', supreme: 1, mythic: 1, long: 1, clearTitle: true, quote: '"I am the hope of the universe... I am the answer to all living things that cry out for peace."', timeline: { cut: 420, atk: 2600, hit: 7200, out: 8600, end: 9300 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // MYTHIC: Namek's green sky splits with lightning, a golden aura ERUPTS (white-out flash), teal Mythic sparks,
      // then a storm of golden afterimage strikes with a climbing hit counter, a rising uppercut, and one double-fisted hammer that splits the ground
      const g = E.g, GD = [255, 210, 60], AM = [255, 150, 30], WH = [255, 255, 255], TL = [70, 245, 230], NG = [120, 220, 120]
      const pw = ease.out(seg(p, 0, .26)), er = seg(p, .2, .3), rush = seg(p, .32, .7), up = seg(p, .7, .78), imp = seg(p, .78, 1)
      if (p < .32) {
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(NG, .12 * a * pw); g.fillRect(0, 0, W, H); g.restore()
        for (let q = 0; q < 3; q++) E.bolt(R() * W, 0, cx + (R() - .5) * H * .4, cy - H * .3, q ? [190, 255, 190] : WH, a * pw, 6, 22)
        E.aura(cx, cy, H * (.34 + .16 * pw), H * (.9 + .14 * pw), GD, t * 1.2, a * pw); E.aura(cx, cy, H * .24, H * .7, AM, t, a * pw * .6)
        for (let i = 0; i < 6; i++) E.add({ x: cx + (R() - .5) * H * .6, y: cy + H * .4, vx: (R() - .5) * 3, vy: -16 - R() * 10, s: 2.6, d: .025, c: R() < .35 ? TL : R() < .5 ? WH : GD })
        if (er > 0) { E.orb(cx, cy, H * (.2 + 1.4 * ease.out(er)), WH, a * (1 - er)); E.ring(cx, cy, H * 1.8 * ease.out(er), 26, GD, 12, a * (1 - er)); E.ring(cx, cy, H * 1.3 * ease.out(er), 14, TL, 6, a * (1 - er)) }
        E.text('SUPER SAIYAN', W * .5, H * .2, 130 * ease.back(seg(p, .05, .14)), GD, a * (1 - seg(p, .27, .32)), -.04)
        E.text('THE LEGEND AWAKENS', W * .5, H * .29, 46 * ease.back(seg(p, .1, .18)), TL, a * (1 - seg(p, .27, .32)), 0) }
      if (rush > 0 && rush < 1) { g.save(); g.globalCompositeOperation = 'lighter'
        for (let i = 0; i < 26; i++) { const k = rush * 26 - i; if (k < 0 || k > 1.3) continue; const an = i * 2.39996, r = H * (.28 + (i % 3) * .07), x0 = tx + Math.cos(an) * r, y0 = ty + Math.sin(an) * r * .8, f = Math.min(1, k)
          g.strokeStyle = rgba(i % 4 === 0 ? TL : GD, a * (1.3 - k)); g.lineWidth = H * (.022 - (i % 2) * .008); g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (tx - x0) * f * .85, y0 + (ty - y0) * f * .85); g.stroke()
          if (k > .8 && k < 1.1) { E.orb(tx + Math.cos(an) * H * .05, ty + Math.sin(an) * H * .05, H * .1, WH, a); E.ring(tx, ty, H * .3 * (k - .8) * 4, 8, GD, 4, a * (1.1 - k) * 3) } }
        g.restore(); E.text(Math.min(99, Math.floor(rush * 99) + 1) + ' HITS', W * .78, H * .2, 80, WH, a * .95, -.06)
        E.text('FURIOUS RUSH', W * .5, H * .86, 70, GD, a * Math.min(1, rush * 5), -.03) }
      if (up > 0 && imp === 0) { E.beam(tx, ty + H * .4, H * .9 * ease.out(up), H * .16, t, a, [[1.6, AM, .45], [.9, GD, .8], [.35, WH, 1]]); E.text('HAAAA!!', W * .5, H * .18, 140 * ease.back(up), WH, a, -.05) }
      if (imp > 0) { const ie = ease.out(imp)
        E.beam(tx - 2, ty - H, H * Math.min(1, imp * 5), H * .24, t, a * (1 - imp), [[1.8, AM, .45], [1, GD, .85], [.4, WH, 1]])
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(GD, a * (1 - imp)); g.lineWidth = H * .012
        for (let k = 0; k < 9; k++) { const an = -Math.PI + k * Math.PI / 8; g.beginPath(); g.moveTo(tx, ty + H * .12); let x = tx, y = ty + H * .12; for (let s2 = 0; s2 < 5; s2++) { x += Math.cos(an) * H * .12 * ie + (R() - .5) * 8; y += Math.abs(Math.sin(an)) * H * .02 + 4; g.lineTo(x, y) } g.stroke() } g.restore()
        E.orb(tx, ty, H * (.14 + .8 * ie), GD, a * .5); E.orb(tx, ty, H * (.06 + .36 * ie), WH, a); E.ring(tx, ty, H * 1.8 * ie, 30, GD, 14, (1 - ie) * a); E.ring(tx, ty, H * 1.2 * ie, 16, TL, 8, (1 - ie) * a)
        E.rays(tx, ty, GD, a * .8 * (1 - imp * .4), t, 120)
        E.text('LEGEND OF THE', W * .5, H * .12, 60 * ease.back(seg(p, .8, .86)), TL, a * (1 - seg(p, .95, .99)), 0)
        E.text('SUPER SAIYAN', W * .5, H * .22, 150 * ease.back(seg(p, .82, .9)), GD, a * (1 - seg(p, .95, .99)), -.05) } } },
  nx_gogeta_blue: { col: '#2fb8ff', supreme: 1, long: 1, clearTitle: true, quote: '"This is the power of a fusion… SOUL PUNISHER!"', timeline: { cut: 420, atk: 2300, hit: 5800, out: 7000, end: 7600 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SUPREME: a cyan God aura, blue lightning arcs, a crackling blue sun over his open palm, then he dashes through the screen and drives it home
      const g = E.g, CY = [60, 200, 255], DEEP = [30, 110, 255], ox = cx + H * .14, oy = cy - H * .06
      const pw = ease.out(seg(p, 0, .18)), ch = ease.out(seg(p, .15, .55)), dash = ease.inout(seg(p, .58, .78)), imp = seg(p, .78, 1)
      if (p < .6) { E.aura(cx, cy, H * (.36 + .08 * pw), H * (.86 + .08 * pw), CY, t, a * pw)
        for (let q = 0; q < 3; q++) E.bolt(cx + (R() - .5) * H * .6, cy + (R() - .5) * H * .8, cx + (R() - .5) * H * .6, cy + (R() - .5) * H * .8, [200, 245, 255], a * pw, 5, 18)
        for (let i = 0; i < 5; i++) E.add({ x: cx + (R() - .5) * H * .5, y: cy + H * .35, vx: (R() - .5) * 2, vy: -14 - R() * 8, s: 2.4, d: .03, c: R() < .3 ? WHITE : CY }) }
      if (p > .15 && p < .6) { const r0 = H * (.03 + .1 * ch)
        for (let i = 0; i < 16; i++) { const an = i / 16 * 6.283 + t * .001; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(i % 2 ? CY : DEEP, .3 * a * ch); g.lineWidth = 8; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + Math.cos(an) * H, oy + Math.sin(an) * H); g.stroke(); g.restore() }
        for (let q = 0; q < 3; q++) { const an = R() * 6.283; E.bolt(ox + Math.cos(an) * r0 * 3, oy + Math.sin(an) * r0 * 3, ox, oy, WHITE, a * ch, 5, 16) }
        E.orb(ox, oy, r0 * 2.2, DEEP, a * .6); E.orb(ox, oy, r0 * 1.3, CY, a); E.orb(ox, oy, r0 * .6, WHITE, a)
        if (p > .3) E.text('SOUL…', W * .5, H * .2, 120 * ease.back(seg(p, .3, .4)), [200, 240, 255], a * (1 - seg(p, .54, .58)), -.05) }
      if (dash > 0 && imp < .3) { const x = ox + (tx - ox) * dash, y = oy + (ty - oy) * dash
        g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 12; k++) { g.fillStyle = rgba(k % 2 ? CY : WHITE, .12 * a); g.fillRect(0, y - H * .02 - k * 8 + R() * 6, x, 3) } g.restore()
        E.orb(x, y, H * .12, CY, a * .8); E.orb(x, y, H * .06, WHITE, a)
        E.text('PUNISHER!!', W * .5, H * .16, 150 * ease.back(seg(p, .6, .68)), WHITE, a * (1 - seg(p, .86, .9)), -.06) }
      if (imp > 0) { const ie = ease.out(imp); for (let k = 0; k < 5; k++) E.ring(tx, ty, H * (1.5 - k * .2) * ie, 22, k % 2 ? DEEP : CY, 10, (1 - ie) * a)
        E.orb(tx, ty, H * (.12 + .8 * ie), CY, a * .55); E.orb(tx, ty, H * (.06 + .45 * ie), WHITE, a); E.rays(tx, ty, CY, a * .8 * (1 - imp * .5), t, 110)
        if (imp > .6) { g.save(); g.fillStyle = rgba(WHITE, (imp - .6) / .4 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_gohan_beast: { col: '#b46bff', supreme: 1, long: 1, clearTitle: true, quote: '"Special Beam Cannon!"', timeline: { cut: 420, atk: 2300, hit: 5600, out: 6800, end: 7400 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SUPREME: silver hair, red eyes, a violet-pink storm; two fingers to the brow, the charge crackles gold, then a drilling helix beam punches through everything
      const g = E.g, VIO = [190, 110, 255], PINK = [255, 80, 200], sx = cx + H * .12, sy = cy - H * .16
      const pw = ease.out(seg(p, 0, .18)), ch = ease.out(seg(p, .15, .55)), fire = ease.out(seg(p, .56, .8)), imp = seg(p, .8, 1)
      if (p < .6) { E.aura(cx, cy, H * (.36 + .08 * pw), H * (.86 + .08 * pw), VIO, t, a * pw)
        for (let q = 0; q < 3; q++) E.bolt(cx + (R() - .5) * H * .7, cy - H * .5 + R() * H, cx + (R() - .5) * H * .7, cy - H * .5 + R() * H, R() < .5 ? PINK : VIO, a * pw, 6, 20)
        if (p < .28) E.text('BEAST', W * .5, H * .26, 140 * ease.back(seg(p, .04, .14)), [235, 220, 255], a * (1 - seg(p, .24, .28)), -.05) }
      if (p > .15 && p < .6) { E.orb(sx, sy, H * (.02 + .05 * ch), VIO, a); E.orb(sx, sy, H * .02 * ch, WHITE, a)
        for (let q = 0; q < 4; q++) { const an = R() * 6.283, d = H * (.12 + R() * .12); E.bolt(sx + Math.cos(an) * d, sy + Math.sin(an) * d, sx, sy, R() < .5 ? GOLD : VIO, a * ch, 6, 16) }
        for (let i = 0; i < 5; i++) { const an = R() * 6.283, d = H * .28; E.add({ x: sx + Math.cos(an) * d, y: sy + Math.sin(an) * d, vx: -Math.cos(an) * 9, vy: -Math.sin(an) * 9, s: 2.2, d: .05, f: 1, c: R() < .3 ? GOLD : VIO }) } }
      if (fire > 0) { const len = (W + 80 - sx) * fire, ang = Math.atan2(ty - sy, tx - sx) * .5
        g.save(); g.translate(sx, sy); g.rotate(ang); g.globalCompositeOperation = 'lighter'
        for (const [w, col, al] of [[H * .09, VIO, .22], [H * .04, PINK, .55], [H * .015, WHITE, 1]]) { g.fillStyle = rgba(col, al * a); g.fillRect(0, -w / 2, len, w) }
        for (const [lw, col] of [[8, [255, 160, 40]], [3, [255, 245, 190]]]) { g.strokeStyle = rgba(col, a); g.lineWidth = lw; g.beginPath(); for (let x = 0; x <= len; x += 6) { const y = Math.sin(x * .045 - t * .05) * H * .05; x ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() }
        for (let k = 0; k < 9; k++) { const x = (t * 1.2 + k * 130) % Math.max(1, len); g.strokeStyle = rgba(GOLD, .75 * a); g.lineWidth = 2; g.beginPath(); g.ellipse(x, 0, H * .014, H * .07, 0, 0, 7); g.stroke() }
        g.restore(); if (p < .8) E.text('MAKANKOSAPPO!', W * .5, H * .17, 120 * ease.back(seg(p, .56, .64)), [255, 240, 200], a, -.06) }
      if (imp > 0) { const ie = ease.out(imp); for (let k = 0; k < 4; k++) E.ring(tx, ty, H * (1.3 - k * .22) * ie, 20, k % 2 ? PINK : VIO, 10, (1 - ie) * a)
        E.orb(tx, ty, H * (.1 + .6 * ie), VIO, a * .6); E.orb(tx, ty, H * (.05 + .35 * ie), WHITE, a)
        if (imp > .65) { g.save(); g.fillStyle = rgba([255, 235, 255], (imp - .65) / .35 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_broly_fp: { col: '#4fe08a', long: 1, clearTitle: true, quote: '"RAAAAAAAGH!!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // a roar that cracks the ground: green aura columns, rock chunks lifted, then the whole screen erupts in a green shockwave
      const g = E.g, GRN = [90, 255, 130], LIME = [190, 255, 90], rise = ease.out(seg(p, 0, .5)), erupt = ease.out(seg(p, .5, .8)), imp = seg(p, .78, 1)
      if (p < .55) { E.aura(cx, cy, H * (.4 + .12 * rise), H * (.9 + .1 * rise), GRN, t, a * rise)
        for (let i = 0; i < 4; i++) E.add({ x: cx + (R() - .5) * W * .8, y: H, vx: (R() - .5) * 3, vy: -6 - R() * 10 * rise, s: 5 + R() * 6, d: .02, c: [90, 80, 70] })
        g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { const x = cx + (k - 2) * H * .22; g.fillStyle = rgba(k % 2 ? LIME : GRN, .14 * a * rise); g.fillRect(x - 18, 0, 36, H) } g.restore()
        if (p > .25) E.text('RAAAGH', W * .5, H * .22, 150 * ease.back(seg(p, .25, .35)) * (1 + Math.sin(t * .08) * .03), LIME, a * (1 - seg(p, .5, .55)), -.04) }
      if (erupt > 0) { g.save(); g.fillStyle = rgba(GRN, .2 * a * erupt); g.fillRect(0, 0, W, H); g.restore()
        for (let k = 0; k < 5; k++) E.ring(cx, cy, H * (.2 + 1.4 * erupt) * (1 - k * .12), 14, k % 2 ? LIME : GRN, 12, a * (1 - erupt * .6))
        for (let q = 0; q < 3; q++) E.bolt(cx, cy, cx + (R() - .5) * W, cy + (R() - .5) * H, LIME, a, 8, 30)
        for (let i = 0; i < 8; i++) { const an = R() * 6.283; E.add({ x: cx, y: cy, vx: Math.cos(an) * 26, vy: Math.sin(an) * 26, s: 3, d: .04, c: R() < .5 ? WHITE : GRN }) } }
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.1 + .6 * ie), GRN, a * .6); E.orb(tx, ty, H * (.05 + .3 * ie), WHITE, a)
        if (imp > .6) { g.save(); g.fillStyle = rgba(LIME, (imp - .6) / .4 * .7 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  // ===== Part 2 opener: tag units =====
  nx_tag_ssg_gv: { col: '#ff3a4a', supreme: 1, long: 1, clearTitle: true, quote: '"God Kamehameha… God Galick Gun!"', timeline: { cut: 420, atk: 2300, hit: 5800, out: 7000, end: 7600 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // two red god auras flare side by side, a blue Kamehameha and a violet Galick Gun fire together and braid into one crimson beam
      const g = E.g, RED = [255, 70, 80], GOLD = [255, 190, 90], BLU = [90, 170, 255], VIO = [190, 110, 255], pw = ease.out(seg(p, 0, .25)), ch = ease.out(seg(p, .2, .55)), fire = ease.out(seg(p, .55, .8)), imp = seg(p, .78, 1)
      const ax = cx - H * .16, bx = cx + H * .16
      if (p < .62) { E.aura(ax, cy, H * (.3 + .06 * pw), H * (.8 + .06 * pw), RED, t, a * pw); E.aura(bx, cy, H * (.3 + .06 * pw), H * (.8 + .06 * pw), GOLD, t + 300, a * pw)
        for (let i = 0; i < 4; i++) E.add({ x: cx + (R() - .5) * H * .7, y: cy + H * .38, vx: (R() - .5) * 2, vy: -12 - R() * 8, s: 2.4, d: .03, c: R() < .4 ? WHITE : RED })
        if (p > .2) { E.orb(ax, cy, H * .1 * ch, BLU, a); E.orb(bx, cy, H * .1 * ch, VIO, a)
          E.text('GOD KAMEHAMEHA', W * .3, H * .17, 72 * ease.back(seg(p, .22, .32)), BLU, a * (1 - seg(p, .52, .56)), -.05)
          E.text('GOD GALICK GUN', W * .7, H * .27, 72 * ease.back(seg(p, .3, .4)), VIO, a * (1 - seg(p, .52, .56)), .05) } }
      if (fire > 0) { const len = (W + 60 - cx) * fire, bw = H * .2
        E.beam(cx, cy - bw * .35, len, bw * .7, t, a, [[1.4, BLU, .3], [.6, WHITE, .9]]); E.beam(cx, cy + bw * .35, len, bw * .7, t, a, [[1.4, VIO, .3], [.6, WHITE, .9]])
        E.beam(cx, cy, len, bw, t, a * fire, [[1.6, RED, .25], [1, GOLD, .45], [.4, WHITE, 1]])
        if (p < .82) E.text('GODLY COMBINATION', W * .5, H * .16, 104 * ease.back(seg(p, .58, .66)), WHITE, a, -.04) }
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.1 + .55 * ie), RED, a * .7); E.orb(tx, ty, H * (.05 + .3 * ie), WHITE, a); for (let k = 0; k < 3; k++) E.ring(tx, ty, H * (1 - k * .22) * ie, 16, k ? GOLD : RED, 8, (1 - ie) * a) } } },
  nx_tag_ssj4_gv: { col: '#ff2a5a', supreme: 1, long: 1, clearTitle: true, quote: '"Ten times… Final Shine… KAMEHAMEHA!"', timeline: { cut: 420, atk: 2300, hit: 5800, out: 7000, end: 7600 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // crimson primal auras crackle, the ground lifts, a 10x Kamehameha and Final Shine fire as one huge red-green-blue torrent
      const g = E.g, CRIM = [255, 50, 80], GRN = [110, 255, 140], BLU = [80, 160, 255], pw = ease.out(seg(p, 0, .3)), fire = ease.out(seg(p, .52, .78)), imp = seg(p, .76, 1)
      if (p < .6) { E.aura(cx, cy, H * (.4 + .1 * pw), H * (.92 + .08 * pw), CRIM, t, a * pw)
        for (let q = 0; q < 3; q++) E.bolt(cx + (R() - .5) * H * .7, cy + (R() - .5) * H * .9, cx + (R() - .5) * H * .7, cy + (R() - .5) * H * .9, [255, 200, 220], a * pw, 5, 20)
        for (let i = 0; i < 4; i++) E.add({ x: cx + (R() - .5) * W * .7, y: H, vx: (R() - .5) * 3, vy: -6 - R() * 9 * pw, s: 5 + R() * 5, d: .02, c: [90, 70, 70] })
        if (p > .22) { E.orb(cx - H * .12, cy, H * .09 * pw, BLU, a); E.orb(cx + H * .12, cy, H * .09 * pw, GRN, a)
          E.text('10X KAMEHAMEHA', W * .3, H * .18, 70 * ease.back(seg(p, .24, .34)), BLU, a * (1 - seg(p, .5, .54)), -.05)
          E.text('FINAL SHINE', W * .7, H * .28, 76 * ease.back(seg(p, .32, .42)), GRN, a * (1 - seg(p, .5, .54)), .05) } }
      if (fire > 0) { const len = (W + 60 - cx) * fire, bw = H * .3
        E.beam(cx, cy, len, bw, t, a, [[1.6, CRIM, .25], [1.1, BLU, .5], [.75, GRN, .5], [.35, WHITE, 1]])
        for (let q = 0; q < 2; q++) { const x0 = cx + R() * len; E.bolt(x0, cy - bw * .5, x0 + 120, cy + bw * .5, [255, 210, 230], a, 5, 26) }
        if (p < .8) E.text('KAMEHAMEHA!', W * .55, H * .16, 128 * ease.back(seg(p, .54, .62)), WHITE, a, -.05) }
      if (imp > 0) { const ie = ease.out(imp); E.orb(tx, ty, H * (.12 + .6 * ie), CRIM, a * .7); E.orb(tx, ty, H * (.05 + .32 * ie), WHITE, a)
        if (imp > .6) { g.save(); g.fillStyle = rgba(CRIM, (imp - .6) / .4 * .6 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_piccolo_orange: { col: '#ffa020', long: 1, clearTitle: true, quote: '"Hellzone… GRENADE!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // a rapid volley of orange shells fired wide, they hang in a ring around the target, then he clenches his fist and they all slam in at once
      const g = E.g, OR = [255, 150, 30], YEL = [255, 230, 90], vol = seg(p, 0, .5), hang = seg(p, .45, .65), slam = ease.inout(seg(p, .65, .82)), imp = seg(p, .8, 1), N = 14
      if (p < .5) { E.aura(cx, cy, H * .34, H * .82, OR, t, a * .8); if (R() < .6) E.orb(cx + H * .12, cy - H * .05, H * .04, YEL, a) }
      for (let i = 0; i < N; i++) { const fired = vol * N > i; if (!fired || imp > .1) continue
        const an = i / N * 6.283, rr = H * .34, hx = tx + Math.cos(an) * rr, hy = ty + Math.sin(an) * rr * .7, k = cl(vol * N - i)
        const fx = cx + H * .12 + (hx - cx - H * .12) * ease.out(k), fy = cy + (hy - cy) * ease.out(k) - Math.sin(k * Math.PI) * H * .2
        const x = fx + (tx - fx) * slam, y = fy + (ty - fy) * slam, pulse = 1 + Math.sin(t * .02 + i) * .15 * hang
        E.orb(x, y, H * .035 * pulse, OR, a); E.orb(x, y, H * .015, WHITE, a) }
      if (p > .45 && p < .66) E.text('HELLZONE…', W * .5, H * .18, 110 * ease.back(seg(p, .45, .55)), YEL, a, -.05)
      if (imp > 0) { const ie = ease.out(imp); for (let k = 0; k < 4; k++) E.ring(tx, ty, H * (1.1 - k * .2) * ie, 18, k % 2 ? YEL : OR, 9, (1 - ie) * a)
        E.orb(tx, ty, H * (.1 + .55 * ie), OR, a * .7); E.orb(tx, ty, H * (.05 + .3 * ie), WHITE, a); E.rays(tx, ty, OR, a * .7 * (1 - imp * .5), t, 90)
        if (imp < .5) E.text('GRENADE!', W * .5, H * .18, 140 * ease.back(seg(p, .8, .86)), WHITE, a, -.06) } } },
  // ===== Part 2 update: Cooler / Mecha Frieza / What-If Vegeta =====
  nx_cooler_ff: { col: '#ffb020', long: 1, clearTitle: true, quote: '"Disappear… along with this planet!"', timeline: { cut: 420, atk: 2200, hit: 5600, out: 6800, end: 7400 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // SUPERNOVA: violet aura, one finger raised; a tiny spark swells into a churning sun overhead, he hurls it and it swallows the screen
      const g = E.g, SUN = [255, 150, 30], CORE = [255, 230, 140], RED = [255, 60, 30], VIO = [170, 80, 255]
      const pw = ease.out(seg(p, 0, .2)), grow = ease.inout(seg(p, .12, .58)), thr = ease.inout(seg(p, .6, .82)), imp = seg(p, .8, 1)
      const ox = cx + H * .04, oy = cy - H * (.16 + .06 * grow), r = H * (.02 + .24 * grow)
      if (p < .62) { E.aura(cx, cy, H * (.34 + .06 * pw), H * (.84 + .06 * pw), VIO, t, a * pw * .9)
        for (let i = 0; i < 4; i++) { const an = R() * 6.283, d = H * (.5 + R() * .4); E.add({ x: ox + Math.cos(an) * d, y: oy + Math.sin(an) * d, vx: -Math.cos(an) * 14, vy: -Math.sin(an) * 14, s: 2.6, d: .04, f: 1, c: R() < .4 ? CORE : SUN }) }
        if (p < .32) E.text('EMPEROR', W * .5, H * .78, 120 * ease.back(seg(p, .04, .14)), [255, 220, 160], a * (1 - seg(p, .28, .32)), -.05) }
      const bx = ox + (tx - ox) * thr, by = oy + (ty - oy) * thr, br = r * (1 + .25 * thr)
      if (p > .1 && imp < .35) { g.save(); g.globalCompositeOperation = 'lighter'
        for (let k = 0; k < 14; k++) { const an = k / 14 * 6.283 + t * .0016, l = br * (1.5 + .35 * Math.sin(t * .012 + k * 2)); g.strokeStyle = rgba(k % 2 ? SUN : RED, .35 * a); g.lineWidth = br * .14; g.beginPath(); g.moveTo(bx + Math.cos(an) * br * .8, by + Math.sin(an) * br * .8); g.quadraticCurveTo(bx + Math.cos(an + .4) * l, by + Math.sin(an + .4) * l, bx + Math.cos(an + .7) * br, by + Math.sin(an + .7) * br); g.stroke() }
        g.restore(); E.orb(bx, by, br * 2.4, RED, a * .45); E.orb(bx, by, br * 1.35, SUN, a); E.orb(bx, by, br * .75, CORE, a); E.orb(bx, by, br * .3, WHITE, a)
        for (let q = 0; q < 2; q++) { const an = R() * 6.283; E.bolt(bx + Math.cos(an) * br * 1.6, by + Math.sin(an) * br * 1.6, bx, by, CORE, a * .8, 5, 14) }
        if (thr > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 10; k++) { g.fillStyle = rgba(k % 2 ? SUN : CORE, .1 * a); g.fillRect(Math.min(bx, ox), by - br * .5 + k * br * .1, Math.abs(bx - ox), 3) } g.restore() }
        if (p > .4) E.text('SUPERNOVA!!', W * .5, H * .15, 150 * ease.back(seg(p, .42, .52)), [255, 235, 170], a * (1 - seg(p, .84, .88)), -.06) }
      if (imp > 0) { const ie = ease.out(imp); g.save(); g.fillStyle = rgba(SUN, .35 * a * ie); g.fillRect(0, 0, W, H); g.restore()
        for (let k = 0; k < 6; k++) E.ring(tx, ty, H * (1.8 - k * .24) * ie, 24, k % 2 ? RED : SUN, 12, (1 - ie) * a)
        E.orb(tx, ty, H * (.2 + 1.1 * ie), SUN, a * .6); E.orb(tx, ty, H * (.1 + .6 * ie), CORE, a); E.rays(tx, ty, SUN, a * (1 - imp * .4), t, 120)
        for (let i = 0; i < 10; i++) { const an = R() * 6.283; E.add({ x: tx, y: ty, vx: Math.cos(an) * 30, vy: Math.sin(an) * 30, s: 4, d: .03, c: R() < .5 ? CORE : RED }) }
        if (imp > .6) { g.save(); g.fillStyle = rgba([255, 245, 220], (imp - .6) / .4 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_mecha_frieza: { col: '#c070ff', long: 1, clearTitle: true, quote: '"Did you really think a little thing like death would stop me?"', timeline: { cut: 420, atk: 2100, hit: 5200, out: 6400, end: 7000 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // DEATH SAUCER: green cyborg scan-lines, arm raised; a violet disc spins up overhead, splits into two and they carve an X through the target
      const g = E.g, VIO = [200, 90, 255], PINK = [255, 110, 220], GRN = [80, 255, 150]
      const pw = ease.out(seg(p, 0, .2)), sp = ease.out(seg(p, .15, .55)), fly = ease.inout(seg(p, .58, .8)), imp = seg(p, .8, 1)
      const ox = cx + H * .05, oy = cy - H * .2, rr = H * (.05 + .17 * sp)
      if (p < .6) { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 18; k++) { const y = (k * H / 18 + t * .25) % H; g.fillStyle = rgba(GRN, .06 * a * pw); g.fillRect(0, y, W, 2) } g.restore()
        E.aura(cx, cy, H * (.32 + .05 * pw), H * (.8 + .05 * pw), VIO, t, a * pw * .7)
        if (p < .3) E.text('SYSTEM ONLINE', W * .5, H * .8, 80 * ease.back(seg(p, .03, .12)), GRN, a * (1 - seg(p, .26, .3)), -.03) }
      const saucer = (x, y, r, rot, al) => { g.save(); g.translate(x, y); g.scale(1, .32); g.globalCompositeOperation = 'lighter'
        for (const [k, col, w] of [[1.25, VIO, .2], [1, PINK, .55], [.82, WHITE, .9]]) { g.strokeStyle = rgba(col, w * al); g.lineWidth = r * .22 * k; g.beginPath(); g.arc(0, 0, r * k, 0, 6.283); g.stroke() }
        for (let k = 0; k < 10; k++) { const an = rot + k / 10 * 6.283; g.strokeStyle = rgba(WHITE, .6 * al); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r * 1.1, an, an + .25); g.stroke() }
        g.restore(); E.orb(x, y, r * .5, VIO, al * .4) }
      if (p > .15 && imp < .3) { const rot = t * .03 * (1 + sp * 2)
        if (fly <= 0) { saucer(ox, oy, rr, rot, a); for (let i = 0; i < 3; i++) { const an = R() * 6.283; E.add({ x: ox + Math.cos(an) * rr * 1.2, y: oy + Math.sin(an) * rr * .4, vx: Math.cos(an) * 10, vy: Math.sin(an) * 4, s: 2, d: .05, c: R() < .5 ? PINK : WHITE }) } }
        else for (const sgn of [-1, 1]) { const x = ox + (tx - ox) * fly, y = oy + (ty - oy) * fly + sgn * H * .22 * Math.sin(fly * 3.14)
          saucer(x, y, rr * .8, rot, a); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(PINK, .3 * a); g.lineWidth = rr * .25; g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo((ox + x) / 2, (oy + y) / 2 + sgn * H * .25, x, y); g.stroke(); g.restore() }
        if (p > .35) E.text('DEATH SAUCER', W * .5, H * .15, 130 * ease.back(seg(p, .36, .46)), [245, 210, 255], a * (1 - seg(p, .82, .86)), -.05) }
      if (imp > 0) { const ie = ease.out(imp), L = H * .9 * ie
        g.save(); g.globalCompositeOperation = 'lighter'; for (const s of [1, -1]) for (const [lw, col] of [[26, VIO], [10, PINK], [3, WHITE]]) { g.strokeStyle = rgba(col, a * (1 - imp * .5)); g.lineWidth = lw; g.beginPath(); g.moveTo(tx - L, ty - L * s); g.lineTo(tx + L, ty + L * s); g.stroke() } g.restore()
        for (let k = 0; k < 4; k++) E.ring(tx, ty, H * (1.1 - k * .22) * ie, 18, k % 2 ? PINK : VIO, 9, (1 - ie) * a)
        E.orb(tx, ty, H * (.06 + .4 * ie), VIO, a * .6)
        if (imp > .65) { g.save(); g.fillStyle = rgba([250, 230, 255], (imp - .65) / .35 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_vegeta_ape_whatif: { col: '#ff3a4a', long: 1, clearTitle: true, quote: '"Galick Gun… FIRE!"', timeline: { cut: 420, atk: 2100, hit: 5000, out: 6200, end: 6800 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // GALICK GUN: hands pulled to one side, violet ki crackling between them, then a thick purple beam across the screen
      const g = E.g, VIO = [170, 70, 255], PINK = [255, 110, 230], hx = cx - H * .1, hy = cy - H * .02
      const ch = ease.out(seg(p, .05, .55)), fire = ease.out(seg(p, .56, .8)), imp = seg(p, .8, 1)
      if (p < .6) { E.aura(cx, cy, H * (.32 + .06 * ch), H * (.82 + .06 * ch), VIO, t, a * ch)
        E.orb(hx, hy, H * (.02 + .09 * ch), VIO, a); E.orb(hx, hy, H * .04 * ch, WHITE, a)
        for (let q = 0; q < 3; q++) { const an = R() * 6.283, d = H * (.1 + R() * .15); E.bolt(hx + Math.cos(an) * d, hy + Math.sin(an) * d, hx, hy, R() < .5 ? PINK : VIO, a * ch, 5, 14) }
        if (p > .2) E.text('GALICK…', W * .5, H * .2, 120 * ease.back(seg(p, .2, .3)), [235, 210, 255], a * (1 - seg(p, .52, .56)), -.05) }
      if (fire > 0) { const len = (W + 60 - hx) * fire, bw = H * .22
        E.beam(hx, hy, len, bw, t, a, [[1.6, VIO, .3], [1, PINK, .5], [.45, WHITE, 1]])
        if (p < .82) E.text('GUN!!', W * .5, H * .16, 170 * ease.back(seg(p, .57, .65)), WHITE, a, -.06) }
      if (imp > 0) { const ie = ease.out(imp); for (let k = 0; k < 4; k++) E.ring(tx, ty, H * (1.2 - k * .22) * ie, 18, k % 2 ? PINK : VIO, 9, (1 - ie) * a)
        E.orb(tx, ty, H * (.1 + .55 * ie), VIO, a * .65); E.orb(tx, ty, H * (.05 + .3 * ie), WHITE, a); E.rays(tx, ty, VIO, a * .7 * (1 - imp * .5), t, 90)
        if (imp > .65) { g.save(); g.fillStyle = rgba([240, 225, 255], (imp - .65) / .35 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
  nx_vegeta_ape_whatif_form: { col: '#ff3030', long: 1, clearTitle: true, quote: '"HAHAHA! Run, insects!"', timeline: { cut: 420, atk: 2100, hit: 5200, out: 6400, end: 7000 },
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { // GREAT APE ROAR: the full moon glows behind him, red eyes flare, the roar shakes the screen, then a mouth blast floods the field
      const g = E.g, MOON = [210, 230, 255], RED = [255, 50, 40], OR = [255, 140, 50], mx = W * .72, my = H * .22
      const rise = ease.out(seg(p, 0, .3)), roar = seg(p, .3, .58), fire = ease.out(seg(p, .58, .8)), imp = seg(p, .8, 1)
      if (p < .62) { E.orb(mx, my, H * .22, MOON, a * .35 * rise); E.orb(mx, my, H * .12, WHITE, a * .8 * rise)
        for (let i = 0; i < 3; i++) E.add({ x: R() * W, y: R() * H, vx: 0, vy: -1, s: 1.6, d: .02, c: [140, 190, 255] })
 }
      if (roar > 0 && roar < 1) { const sh = Math.sin(t * .09) * 10 * (1 - roar * .3)
        for (let k = 0; k < 5; k++) E.ring(cx, cy - H * .25, H * (.15 + 1.2 * ((roar + k * .2) % 1)), 18, k % 2 ? MOON : RED, 6, a * (1 - (roar + k * .2) % 1) * .8)
        E.text('ROOOAR', W * .5 + sh, H * .82, 170 * ease.back(seg(p, .3, .38)), [255, 220, 200], a * (1 - seg(p, .54, .58)), -.04) }
      if (fire > 0) { const len = (W + 60 - cx) * fire, bw = H * .3
        E.beam(cx, cy - H * .25, len, bw, t, a, [[1.6, RED, .3], [1, OR, .55], [.4, WHITE, 1]])
        if (p < .82) E.text('GREAT APE ROAR', W * .5, H * .14, 120 * ease.back(seg(p, .58, .66)), WHITE, a, -.05) }
      if (imp > 0) { const ie = ease.out(imp); g.save(); g.fillStyle = rgba(RED, .25 * a * ie); g.fillRect(0, 0, W, H); g.restore()
        for (let k = 0; k < 5; k++) E.ring(tx, ty, H * (1.5 - k * .22) * ie, 22, k % 2 ? OR : RED, 11, (1 - ie) * a)
        E.orb(tx, ty, H * (.12 + .7 * ie), RED, a * .6); E.orb(tx, ty, H * (.06 + .35 * ie), WHITE, a)
        if (imp > .65) { g.save(); g.fillStyle = rgba([255, 235, 225], (imp - .65) / .35 * a); g.fillRect(0, 0, W, H); g.restore() } } } },
}
const sigFor = c => { if (!c) return null; if (c.sigKey && SIG[c.sigKey]) return SIG[c.sigKey]; const raw = String(c.id || ''); return SIG[raw] || SIG[raw.replace(/_phase\d+$|_form$/, '')] || null }
export const hasSuper = c => !!sigFor(c)

function drawFinish(E, id, elapsed, C, x, y, W, H) {
  const g = E.g, size = Math.min(W, H);
  const progress = cl(elapsed / 850);
  const fade = 1 - progress;
  g.save(); g.translate(x, y);
  if (['ulquiorra_segunda', 'grimmjow_sexta', 'gojo_is_back'].includes(id)) {
    const spread = ease.out(progress);
    if (id === 'ulquiorra_segunda') {
      const height = size * (.14 + spread * .83);
      g.rotate(-Math.PI / 2);
      stamp(E, -height * .08, -size * .12 * spread, height, size * .24 * spread, fade)
    } else if (id === 'grimmjow_sexta') {
      const width = size * (.17 + spread * .46);
      stamp(E, -width * .78, -width * .32, width, width * .64, fade)
    } else {
      const diameter = size * .42 * (1 - progress * progress);
      g.rotate(-2.3 - progress * 3);
      stamp(E, -diameter / 2, -diameter / 2, diameter, diameter, fade)
    }
    g.restore(); return
  }
  if (id === 'sukuna_final' || id === 'madara_susanoo') {
    g.rotate(id === 'sukuna_final' ? -.38 : -.85);
    const reach = size * (.22 + .44 * ease.out(progress));
    const width = size * .045 * Math.sin(Math.PI * progress);
    const glow = g.createLinearGradient(0, -width - 2, 0, width + 2);
    glow.addColorStop(0, rgba(C, 0)); glow.addColorStop(.5, rgba(C, fade));
    glow.addColorStop(1, rgba(C, 0));
    g.fillStyle = glow; g.fillRect(-reach, -width - 2, reach * 2, width * 2 + 4);
    g.fillStyle = rgba([2, 1, 5], fade);
    g.beginPath(); g.moveTo(-reach, 0); g.lineTo(reach, -2);
    g.lineTo(reach * .45, width); g.lineTo(-reach * .6, width * .3);
    g.closePath(); g.fill()
  } else {
    const vertical = id === 'ulquiorra_segunda';
    const dark = id === 'ichigo_vasto_lorde';
    const radius = size * (.035 + .26 * ease.out(progress));
    g.scale(vertical ? .55 : 1.3, vertical ? 1.6 : .8);
    const bloom = g.createRadialGradient(0, 0, 0, 0, 0, radius);
    bloom.addColorStop(0, rgba(dark ? [7, 1, 6] : WHITE, fade * .85));
    bloom.addColorStop(.16, rgba(C, fade * .7));
    bloom.addColorStop(.5, rgba(C, fade * .12));
    bloom.addColorStop(1, rgba(C, 0));
    g.globalCompositeOperation = dark ? 'source-over' : 'lighter';
    g.fillStyle = bloom; g.fillRect(-radius, -radius, radius * 2, radius * 2);
    g.strokeStyle = rgba(C, fade * .7); g.lineWidth = 1.5;
    for (let arc = 0; arc < 5; arc++) {
      g.beginPath();
      g.arc(0, 0, radius * (.65 + arc * .08), arc * 1.25, arc * 1.25 + .65);
      g.stroke()
    }
  }
  g.restore()
}

// ---------- player ----------
const TL0 = { cut: 420, atk: 1750, hit: 2750, out: 3600, end: 4100 }, TLL = { cut: 420, atk: 2000, hit: 4100, out: 5000, end: 5500 }
export function superCut(card, move, col, foe, foeCard, dmg, sfx = () => { }, ko = false) {
  const sig = sigFor(card); if (!sig) return Promise.resolve()
  return new Promise(res => {
    const C = hex(sig.col || col), TL = sig.timeline || (sig.quiet ? { cut: 420, atk: 1400, hit: 2500, out: 3500, end: 4000 } : sig.long ? TLL : TL0)
    const SP = card.sprite, FS = foeCard && foeCard.sprite, poseAt = (sp, i) => (sp.cols > 1 ? ((i % sp.cols) / (sp.cols - 1)) * 100 : 0) + '% ' + (sp.rows > 1 ? (Math.floor(i / sp.cols) / (sp.rows - 1)) * 100 : 0) + '%'
    const o = document.createElement('div'); o.className = 'sx' + (SP ? ' sx-sprite' : '') + (sig.supreme ? ' sx-sup' : '') + (sig.mythic ? ' sx-myth' : ''); o.style.setProperty('--c', rgba(C, 1))
    o.innerHTML = `<div class="sx-cam"><i class="sx-dim"></i><i class="sx-bg"></i><div class="sx-kan">必殺</div><div class="sx-spirit"></div>
      <div class="sx-char"><i class="sx-art"></i><i class="sx-ghost"></i><i class="sx-edge"></i></div><canvas class="sx-fx"></canvas>
      <div class="sx-foe"><svg class="sx-crk" viewBox="0 0 100 140" preserveAspectRatio="none"><path d="M52 58 L30 20 L22 4 M52 58 L78 26 L90 10 M52 58 L20 70 L4 66 M52 58 L84 82 L98 96 M52 58 L46 100 L40 138 M52 58 L64 112 L70 138 M30 20 L14 26 M78 26 L94 34 M20 70 L12 88 M84 82 L76 104"/></svg><i class="sx-hurt"></i></div><b class="sx-ex">!?</b><b class="sx-ko">K.O.</b><i class="sx-tone"></i><i class="sx-flash"></i></div><i class="sx-bars"></i>
      <div class="sx-names"><small></small><b></b></div><div class="sx-quote"></div><div class="sx-dmg"><small>${foe ? 'ENEMY ' : ''}ULTIMATE</small><b>0</b></div><button class="sx-skip">SKIP ›</button>${sig.supreme ? '<i class="sx-bar t"><b>SUPREME ULTIMATE</b></i><i class="sx-bar b"><b>SUPREME ULTIMATE</b></i>' : ''}`
    const q = s => o.querySelector(s)
    const pos = c => Math.round((c.fx ?? .5) * 100) + '% ' + Math.round((c.fy ?? .25) * 100) + '%'
    q('.sx-art').style.backgroundImage = q('.sx-ghost').style.backgroundImage = `url('${card.url}')`; q('.sx-art').style.backgroundPosition = q('.sx-ghost').style.backgroundPosition = pos(card)
    if (foeCard) { q('.sx-foe').style.backgroundImage = `url('${FS ? FS.url : foeCard.url}')`; q('.sx-foe').style.backgroundPosition = FS ? poseAt(FS, FS.idle || 0) : pos(foeCard); if (FS) { q('.sx-foe').style.backgroundSize = FS.cols * 100 + '% ' + FS.rows * 100 + '%'; q('.sx-foe').classList.add('spr') } }
    if (SP) for (const el of [q('.sx-art'), q('.sx-ghost')]) { el.style.backgroundImage = `url('${SP.url}')`; el.style.backgroundSize = SP.cols * 100 + '% ' + SP.rows * 100 + '%'; el.style.backgroundPosition = poseAt(SP, SP.charge ?? 7) }
    if (sig.spirit) q('.sx-spirit').style.backgroundImage = `url('${sig.spirit}')`
    q('.sx-names small').textContent = card.name + (card.ver ? ' · ' + card.ver : ''); q('.sx-names b').textContent = move || card.mv || 'ULTIMATE'; q('.sx-quote').textContent = sig.quote || ''
    document.body.append(o); requestAnimationFrame(() => o.classList.add('on')); try { sfx('bcharge') } catch { }
    const E = makeEngine(q('.sx-fx'), !!sig.quiet), cam = q('.sx-cam'), T0 = performance.now(), num = q('.sx-dmg b'), D = Math.max(1, Math.round(dmg || 0))
    if (sig.avatar) { E.avatar = new Image(); E.avatar.src = sig.avatar }
    let hitDone = false, over = false, ph = 0, lastDraw = 0
    const clouds = Array.from({ length: 9 }, (_, i) => ({ x: R() * E.W, y: E.H * (.08 + R() * .3), r: E.H * (.12 + R() * .14), v: .3 + R() * .6 })), cracks = []
    const crackFrom = (x0, y0, n, len) => { for (let i = 0; i < n; i++) { let x = x0, y = y0, a = (R() < .5 ? Math.PI : 0) + (R() - .5) * .9; const pts = [[x, y]]; for (let k = 0; k < 7; k++) { a += (R() - .5) * .8; x += Math.cos(a) * len / 7; y += Math.abs(Math.sin(a)) * len / 22; pts.push([x, y]) } cracks.push({ pts, born: 0 }) } }
    const finish = () => { if (over) return; over = true; o.classList.add('out'); setTimeout(() => { o.remove(); res() }, 300) }
    q('.sx-skip').onclick = e => { e.stopPropagation(); finish() }
    // QoL: tap anywhere or press Space / Esc / Enter to skip the cutscene
    o.addEventListener('pointerdown', e => { e.stopPropagation(); finish() }); { const kk = e => { if (over) { removeEventListener('keydown', kk); return } if (/^( |Escape|Enter)$/.test(e.key)) { e.preventDefault(); finish() } }; addEventListener('keydown', kk) }
    // Seven Stars setting: a signature you have already watched jumps straight to the hit
    try { const seen = JSON.parse(localStorage.getItem('s7-cutseen') || '[]'), id = card.id || card.key
      if (localStorage.getItem('s7-cutshort') === 'on' && seen.includes(id)) setTimeout(finish, TL.hit + 500)
      else if (!seen.includes(id)) { seen.push(id); localStorage.setItem('s7-cutseen', JSON.stringify(seen)) } } catch { }
    const frame = now => {
      if (over) return
      if (now - lastDraw < 32 && window.__SX_T == null) { requestAnimationFrame(frame); return }
      lastDraw = now
      const rt = window.__SX_T != null ? window.__SX_T : now - T0;
      const SA = TL.hit - (sig.quiet ? 0 : 260), SL = sig.quiet ? 1 : .3;
      const slowDuration = sig.quiet ? 0 : 260;
      const slowed = rt < SA ? rt : rt < SA + slowDuration / SL ? SA + (rt - SA) * SL : rt - (slowDuration / SL - slowDuration);
      // Hold contact briefly, then let the target recoil and the aftermath unfold.
      const hold = sig.quiet ? 110 : 0;
      const t = slowed < TL.hit ? slowed : slowed < TL.hit + hold ? TL.hit + .01 : slowed - hold
      const W = E.W, H = E.H, cx = W * .3, cy = H * .52, tx = W * .7, ty = H * .5
      E.clear()
      let zoom = 1, sx = 0, sy = 0, rot = 0, filt = ''
      if (t < TL.atk) zoom = 1 + .05 * ease.inout(seg(t, TL.cut, TL.atk)); else if (t < TL.hit) { zoom = 1.05 + .04 * ease.out(seg(t, TL.atk, TL.hit)); sx = (R() - .5) * 5; sy = (R() - .5) * 5 } else { const h = seg(t, TL.hit, TL.hit + 500); zoom = 1.12 - .12 * ease.out(h); const s = (1 - h) * 34; sx = (R() - .5) * s; sy = (R() - .5) * s; rot = (R() - .5) * (1 - h) * 1.4 }
      const hh = t - TL.hit
      if (hh > 0 && hh < 70) filt = 'invert(1) contrast(1.6)'; else if (hh >= 70 && hh < 140) filt = 'grayscale(1) contrast(2.2) brightness(1.3)'; else if (hh >= 140 && hh < 420) filt = 'contrast(1.15)'
      cam.style.transform = `translate(${sx}px,${sy}px) scale(${zoom}) rotate(${rot}deg)`; cam.style.filter = filt
      q('.sx-tone').style.opacity = hh > 0 && hh < 360 ? 1 : 0
      const outA = 1 - seg(t, TL.out, TL.end)
      q('.sx-dim').style.opacity = .9 * seg(t, 0, 160) * outA; q('.sx-bg').style.opacity = seg(t, TL.cut, TL.cut + 120) * outA
      const kp = seg(t, 0, TL.cut + 80); q('.sx-kan').style.opacity = kp < .15 ? kp / .15 : kp > .7 ? (1 - kp) / .3 : 1; q('.sx-kan').style.transform = `scale(${2.2 - 1.2 * ease.out(Math.min(1, kp / .3)) - kp * .08})`
      if (SP) { const ps = poseAt(SP, t < TL.atk ? (SP.charge ?? 7) : (SP.ult ?? 8)); q('.sx-art').style.backgroundPosition = q('.sx-ghost').style.backgroundPosition = ps }
      if (FS) q('.sx-foe').style.backgroundPosition = poseAt(FS, t < TL.hit ? (FS.idle || 0) : ko && t > TL.hit + 380 ? (FS.ko ?? FS.hurt) : FS.hurt)
      const ci = seg(t, TL.cut, TL.cut + 480); q('.sx-char').style.opacity = ci > 0 ? outA : 0; const lunge = t > TL.atk ? Math.sin(Math.PI * seg(t, TL.atk, TL.atk + 300)) * 3 : 0, breathe = Math.sin(t * .008) * .012 * (t < TL.atk ? 1 : 0); q('.sx-char').style.transform = `translateX(${(1 - ease.back(ci)) * -70 + lunge}vw) rotate(${-14 * (1 - ease.out(ci)) - 3 + Math.sin(t * .005) * 1.2}deg) skewX(${Math.sin(t * .006) * 1.5}deg) scale(${.75 + .25 * ease.out(ci) + .06 * seg(t, TL.cut + 480, TL.atk) + breathe})`
      q('.sx-ghost').style.opacity = t > TL.atk && t < TL.hit ? .5 + R() * .3 : 0; q('.sx-ghost').style.transform = `translate(${(R() - .5) * 14}px, ${(R() - .5) * 8}px) scale(1.04)`
      const np = seg(t, TL.cut + 260, TL.cut + 560); q('.sx-names').style.opacity = np > 0 ? outA * ((sig.clearTitle || sig.avatar && sig !== SIG.madara_susanoo) ? 1 - seg(t, TL.atk - 200, TL.atk + 150) : 1) : 0; q('.sx-names').style.transform = `translateX(${(1 - ease.out(np)) * 60}px) scale(${1 + (1 - ease.back(np)) * .6})`
      let impactX = tx, impactY = ty
      const fo = seg(t, TL.cut + 200, TL.cut + 500), fe = q('.sx-foe')
      { let x = 0, y = 0, rz = 0, sc = 1, fl = ''
        if (t < TL.atk) { const tr = seg(t, TL.cut + 500, TL.atk); x = (R() - .5) * 4 * tr; y = (R() - .5) * 3 * tr; sc = 1 - .02 * tr }
        else if (t < TL.hit) { const pp = seg(t, TL.atk, TL.hit); x = 30 * ease.out(pp) + (R() - .5) * 10 * pp; y = (R() - .5) * 6 * pp; rz = 4 * pp; sc = .97; fl = `brightness(${1 + pp * .6})` }
        else if (!sig.quiet) { const k = seg(t, TL.hit, TL.hit + 420), back = ease.out(k); x = 30 + 140 * Math.sin(Math.PI * k) * (1 - k * .4) + 40 * back; y = -40 * Math.sin(Math.PI * k) + 18 * back; rz = 4 + (ko ? 70 : 14) * back; sc = .97 - .05 * back; fl = `brightness(${k < .2 ? 4 : 1}) grayscale(${ko ? .9 * back : .35 * back})` }
        else { const k = seg(t, TL.hit, TL.hit + 700), back = ease.out(k); x = 30 + Math.min(W * .12, 150) * back; y = -32 * Math.sin(Math.PI * k) + 20 * back; rz = 4 + (ko ? 70 : 21) * back; sc = .97 - .12 * back; fl = `brightness(${k < .06 ? 2.5 : 1}) grayscale(${ko ? .9 * back : .25 * back})` }
        impactX += x; impactY += y
        fe.style.opacity = fo * outA; fe.style.transform = `translate(${x}px,${y}px) rotate(${rz}deg) scale(${sc})` + (FS ? ' scaleX(-1)' : ''); fe.style.filter = fl
        q('.sx-crk').style.opacity = t > TL.hit ? 1 : 0; q('.sx-hurt').style.opacity = t > TL.hit ? Math.max(0, .55 - seg(t, TL.hit, TL.hit + 900) * .4) : 0
        const ex = seg(t, TL.cut + 520, TL.cut + 700) * (1 - seg(t, TL.atk + 100, TL.atk + 300)); q('.sx-ex').style.opacity = ex; q('.sx-ex').style.transform = `translate(-50%,-50%) scale(${.6 + .4 * ease.back(ex)}) rotate(8deg)`
        const kz = ko ? seg(t, TL.hit + 380, TL.hit + 620) : 0; q('.sx-ko').style.opacity = kz * outA; q('.sx-ko').style.transform = `translate(-50%,-50%) rotate(-12deg) scale(${2.4 - 1.4 * ease.back(kz)})` }
      const spA = seg(t, TL.atk - 300, TL.atk + 300) * (1 - seg(t, TL.hit, TL.hit + 400)); q('.sx-spirit').style.opacity = sig.spirit ? spA * .85 : 0
      q('.sx-quote').style.opacity = sig.quote ? seg(t, TL.atk - 200, TL.atk) * (1 - seg(t, TL.hit - 400, TL.hit - 100)) : 0
      { const g = E.g, gy = H * .74, life = seg(t, TL.cut, TL.cut + 300) * outA, charge = seg(t, TL.cut, TL.hit), flick = t > TL.atk && R() < .08
        // storm clouds drifting, lit from below by the aura colour, lightning flickers inside them
        g.globalCompositeOperation = 'source-over'
        for (const c of clouds) { c.x += c.v * (1 + charge * 3); if (c.x - c.r > W) c.x = -c.r; const rg = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r); rg.addColorStop(0, `rgba(${C[0] * .25 | 0},${C[1] * .2 | 0},${C[2] * .3 | 0},${.55 * life})`); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.fill() }
        if (flick) { g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(C, .12 * life); g.fillRect(0, 0, W, gy) }
        // ground plane with perspective lines
        g.globalCompositeOperation = 'source-over'; const gg = g.createLinearGradient(0, gy, 0, H); gg.addColorStop(0, `rgba(10,6,20,${.85 * life})`); gg.addColorStop(1, `rgba(0,0,0,${life})`); g.fillStyle = gg; g.fillRect(0, gy, W, H - gy)
        g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(C, .14 * life); g.lineWidth = 1; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(W / 2 + i * 40, gy); g.lineTo(W / 2 + i * 260, H); g.stroke() } g.strokeStyle = rgba(C, .4 * life); g.lineWidth = 2; g.beginPath(); g.moveTo(0, gy); g.lineTo(W, gy); g.stroke()
        // ground cracks spreading from the attacker as power builds, glowing
        if (t > TL.cut + 300 && cracks.length < 6) crackFrom(cx, gy + 4, 2, W * .25)
        if (!ph && t > TL.atk) { crackFrom(cx, gy + 4, 4, W * .4) }
        for (const k of cracks) { k.born = Math.min(1, k.born + .03); const n = Math.max(2, Math.ceil(k.pts.length * k.born)); for (const [lw, al] of [[6, .25], [2, .9]]) { g.strokeStyle = rgba(lw > 3 ? C : WHITE, al * life); g.lineWidth = lw; g.beginPath(); k.pts.slice(0, n).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke() } }
        // floating rocks rising off the ground while charging (gravity breaks)
        if (!sig.quiet && t > TL.cut && t < TL.hit && R() < .35) E.add({ k: 'rock', x: R() * W, y: gy + R() * 30, vx: (R() - .5) * .6, vy: -1 - R() * 2.2, g: -.01, s: 4 + R() * 12, d: .006, vr: (R() - .5) * .05, f: .995, c: C })
        // dust blown sideways during the attack
        if (!sig.quiet && t > TL.atk && t < TL.hit + 400 && R() < .6) E.add({ k: 'smoke', x: -40, y: gy - R() * 60, vx: 14 + R() * 10, vy: -.5, s: 40 + R() * 40, d: .015, f: .99 })
        // vignette heartbeat
        const hb = .35 + .25 * Math.max(0, Math.sin(t * .012)) * charge; const vg = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, Math.hypot(W, H) * .6); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${hb * life})`); g.globalCompositeOperation = 'source-over'; g.fillStyle = vg; g.fillRect(0, 0, W, H)
        // sound cues once per phase
        if (ph === 0 && t > TL.atk) { ph = 1; sfx('bblast') } }
      if (t > TL.cut && !sig.quiet) E.rays(cx, cy, C, seg(t, TL.cut, TL.cut + 200) * outA * .6 * (t > TL.atk ? 1.5 : 1), t, 48)
      if (t < TL.cut + 100) { const p = seg(t, 0, TL.cut); for (let i = 0; i < 6; i++) { const ang = R() * 6.283, r = 420 * (1 - p) + 60; E.add({ x: W / 2 + Math.cos(ang) * r, y: H / 2 + Math.sin(ang) * r, vx: -Math.cos(ang) * 9, vy: -Math.sin(ang) * 9, s: 2, d: .05, c: C }) } E.orb(W / 2, H / 2, 40 * ease.out(p), C, p) }
      if (t > TL.cut && t < TL.hit + 200) { E.aura(cx, cy, H * .36, H * .55, C, t, seg(t, TL.cut, TL.cut + 300) * .55 * (t > TL.atk ? 1.4 : 1)); if (R() < .9) E.add({ x: cx + (R() - .5) * H * .32, y: cy + H * .25, vx: (R() - .5), vy: -4 - R() * 6, s: 1.6 + R() * 2, d: .018, c: C, f: .99 }) }
      const sustain = sig.sustain || 0;
      if (t > TL.atk && t < TL.hit + sustain + 300) sig.draw(E, t, seg(t, TL.atk, TL.hit), 1 - seg(t, TL.hit + sustain, TL.hit + sustain + 300), C, { cx, cy, tx: impactX, ty: impactY, W, H })
      if (!hitDone && t > TL.hit) { hitDone = true; E.burst(impactX, impactY, C, sig.quiet ? 45 : 130, 34, 3.4); E.burst(impactX, impactY, WHITE, sig.quiet ? 12 : 40, 26, 2.4); for (let i = 0; i < 26; i++) { const ang = R() * 6.283, v = 8 + R() * 18; E.add({ k: 'rock', x: tx, y: ty, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 4, g: .5, s: 6 + R() * 12, d: .012, vr: (R() - .5) * .4, f: .985 }) } for (let i = 0; i < 18; i++) { const ang = R() * 6.283; E.add({ k: 'smoke', x: tx + Math.cos(ang) * 40, y: ty + Math.sin(ang) * 40, vx: Math.cos(ang) * 3, vy: Math.sin(ang) * 3 - 1, s: 60 + R() * 60, d: .008, f: .97 }) } for (const [r, v, lw] of (sig.quiet ? [] : [[30, 30, 22], [20, 22, 10], [10, 44, 6]])) E.ring(tx, ty, r, v, C, lw, 1)
        sfx('bko'); sfx('crit'); crackFrom(tx, H * .74 + 4, 6, W * .3); q('.sx-flash').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260 })
        const c0 = performance.now(); const st = n => { const k = Math.min(1, (n - c0) / 450); num.textContent = Math.round(D * ease.out(k)).toLocaleString(); if (k < 1 && !over) requestAnimationFrame(st) }; requestAnimationFrame(st) }
      if (!sig.quiet && t > TL.hit && t < TL.hit + 500) E.orb(tx, ty, 120 * (1 - seg(t, TL.hit, TL.hit + 500)), C, 1)
      if (sig.quiet && t >= TL.hit && t < TL.hit + 850) {
        drawFinish(E, String(card.id).replace(/_phase\d+$|_form$/, ''), t - TL.hit, C, impactX, impactY, W, H)
      }
      if (!(sig.quiet && slowed >= TL.hit && slowed < TL.hit + hold)) E.step(C)
      const dp = seg(t, TL.hit + 120, TL.hit + 400); q('.sx-dmg').style.opacity = dp > 0 ? 1 - seg(t, TL.end - 200, TL.end + 200) : 0; q('.sx-dmg').style.transform = `translate(-50%,-50%) scale(${1 + (1 - ease.back(dp)) * 1.6})`
      if (t > TL.end) { return finish() }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
}
