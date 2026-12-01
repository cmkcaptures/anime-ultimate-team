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
  E.text = (txt, x, y, size, C, a, rot = 0) => { g.save(); g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(rot); g.font = `700 ${size}px Teko, Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = size * .08; g.strokeStyle = `rgba(0,0,0,${a})`; g.strokeText(txt, 0, 0); g.fillStyle = rgba(C, a); g.fillText(txt, 0, 0); g.restore() }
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
export const SIG = {
  ulquiorra_segunda: { quiet: true, col: '#59ef9f', long: 1, quote: '"Segunda Etapa. Lanza del Relámpago."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { const g = E.g, charge = seg(p, 0, .34), flight = seg(p, .34, .48);
      // The wings open behind the spear as the green lightning contracts.
      const wing = Math.min(W, H) * .27 * ease.out(charge);
      for (const side of [-1, 1]) {
        g.save(); g.translate(cx, cy - wing * .3); g.scale(side, 1);
        g.fillStyle = rgba([7, 32, 25], a * (1 - flight) * .84);
        g.strokeStyle = rgba(C, a * (1 - flight) * .7); g.lineWidth = 2;
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(wing * .4, -wing, wing, -wing * .8);
        g.quadraticCurveTo(wing * .63, -wing * .2, wing * .88, wing * .2);
        g.quadraticCurveTo(wing * .4, -wing * .2, 0, 0); g.fill(); g.stroke(); g.restore()
      }
      for (let i = 0; i < 12; i++) { const ang = i * 6.283 / 12 + t * .0007, r = Math.min(W, H) * (.09 + charge * .13); E.bolt(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, cx, cy, C, a * charge * (1 - flight) * .45, 4, 12) }
      E.orb(cx, cy, H * (.025 + charge * .075), C, a * (1 - flight));
      const release = seg(p, .37, .92);
      const size = Math.min(W, H);
      if (p > .16 && release < 1) {
        const x = cx + (tx - cx) * release;
        const y = cy + (ty - cy) * release - size * .32 * release * (1 - release);
        const length = size * .23 * ease.out(seg(p, .16, .37));
        g.save();
        g.translate(x, y);
        g.rotate(Math.atan2(ty - cy - size * .32 * (1 - 2 * release), tx - cx));
        g.globalCompositeOperation = 'lighter';
        for (const [width, opacity, color] of [[.12, .23, C], [.055, .9, C], [.017, 1, WHITE]]) {
          g.fillStyle = rgba(color, a * opacity);
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(-length * .25, -length * width);
          g.lineTo(-length, 0);
          g.lineTo(-length * .25, length * width);
          g.closePath();
          g.fill()
        }
        g.restore()
      }
      // The detonation rises vertically, with a dark core and torn emerald edges.
      const shock = ease.out(seg(p, .89, 1));
      if (shock > 0) {
        const radius = size * .23 * shock;
        g.save(); g.translate(tx, ty);
        for (const [scale, color, alpha] of [[1.35, C, .18], [1, C, .7], [.55, WHITE, .9]]) {
          g.fillStyle = rgba(color, a * alpha * (1 - shock * .35));
          g.beginPath();
          for (let point = 0; point < 48; point++) {
            const angle = point * Math.PI * 2 / 48;
            const edge = radius * scale * (point % 2 ? .65 : 1);
            g.lineTo(Math.cos(angle) * edge * .55, Math.sin(angle) * edge * 1.75)
          }
          g.closePath(); g.fill()
        }
        g.restore()
      }
    } },
  grimmjow_sexta: { quiet: true, col: '#159eff', long: 1, quote: '"Gran Rey Cero!"',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) {
      const size = Math.min(W, H);
      const charge = ease.out(seg(p, .06, .45));
      const fire = seg(p, .5, .95);
      const angle = Math.atan2(ty - cy, tx - cx);
      const g = E.g;
      g.save(); g.translate(cx, cy); g.rotate(angle);
      if (fire > 0) {
        // Gran Rey Cero winds into a dense helix that drills through the target.
        const travel = Math.hypot(tx - cx, ty - cy) * fire;
        g.globalCompositeOperation = 'lighter';
        for (let strand = 0; strand < 3; strand++) {
          g.strokeStyle = rgba(strand === 1 ? WHITE : C, a * .75);
          g.lineWidth = strand === 1 ? 3 : 6;
          g.beginPath();
          for (let step = 0; step <= 60; step++) {
            const u = step / 60;
            const x = travel * u;
            const y = Math.sin(u * 14 - t * .014 + strand * 2.094) *
              size * .065 * Math.sin(Math.PI * u);
            step ? g.lineTo(x, y) : g.moveTo(x, y)
          }
          g.stroke()
        }
        const length = Math.hypot(tx - cx, ty - cy) * fire;
        for (const side of [-1, 1]) {
          g.save(); g.scale(1, side);
          E.beam(0, size * .012, length, size * .07, t, a, [[2, C, .2], [1, C, .65], [.26, WHITE, .9]]);
          g.restore()
        }
      } else if (charge > 0) {
        E.orb(0, 0, size * .045 * charge, C, a);
        for (let i = 0; i < 4; i++) {
          const spin = t * .008 + i * Math.PI / 2;
          const r = size * .12 * (1 - .65 * charge);
          E.bolt(Math.cos(spin) * r, Math.sin(spin) * r, 0, 0, WHITE, a * charge * .6, 3, 4)
        }
      }
      g.restore()
    } },
  ichigo_vasto_lorde: { quiet: true, col: '#ef3744', long: 1, quote: '"Cero Oscuras."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) {
      const size = Math.min(W, H);
      const sourceY = cy - size * .1;
      const charge = seg(p, 0, .46);
      const fire = seg(p, .52, .96);
      const g = E.g;
      if (fire === 0) {
        const radius = size * (.015 + charge * .07);
        E.orb(cx, sourceY, radius, C, a * charge);
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = rgba([6, 2, 8], a * charge);
        g.beginPath(); g.arc(cx, sourceY, radius * .62, 0, Math.PI * 2); g.fill()
      } else {
        g.save(); g.translate(cx, sourceY);
        g.rotate(Math.atan2(ty - sourceY, tx - cx));
        const length = Math.hypot(tx - cx, ty - sourceY) * fire;
        const width = size * (.045 + .055 * ease.out(fire));
        const edge = [255, 38, 66];
        // The cross-section has a broad dark interior and luminous red boundaries.
        const glow = g.createLinearGradient(0, -width * 1.7, 0, width * 1.7);
        for (const [stop, color, opacity] of [
          [0, edge, 0], [.14, edge, .04], [.25, edge, .22],
          [.31, edge, .85], [.35, [255, 168, 164], .8],
          [.39, [110, 4, 22], .95], [.44, [8, 0, 7], 1],
          [.56, [8, 0, 7], 1], [.61, [110, 4, 22], .95],
          [.65, [255, 168, 164], .8], [.69, edge, .85],
          [.75, edge, .22], [.86, edge, .04], [1, edge, 0]
        ]) glow.addColorStop(stop, rgba(color, opacity * a));
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = glow;
        g.beginPath(); g.moveTo(-8, -width * .6);
        g.bezierCurveTo(length * .24, -width * 1.5, length * .7, -width * 1.7, length, -width);
        g.quadraticCurveTo(length + width * .2, 0, length, width);
        g.bezierCurveTo(length * .7, width * 1.7, length * .24, width * 1.5, -8, width * .6);
        g.closePath(); g.fill();
        // Energy runs along the edges, leaving the centre dense and dark.
        g.globalCompositeOperation = 'lighter';
        for (const side of [-1, 1]) {
          for (let strand = 0; strand < 3; strand++) {
            g.strokeStyle = rgba(strand === 1 ? [255, 133, 127] : edge, a * .6);
            g.lineWidth = strand === 1 ? 1.2 : 2.5;
            g.beginPath();
            for (let step = 0; step <= 48; step++) {
              const u = step / 48;
              const taper = .62 + .32 * Math.sin(Math.PI * u);
              const wave = Math.sin(u * 24 - t * .025 + strand * 2) * width * .035;
              const y = side * (width * taper + strand * width * .05 + wave);
              step ? g.lineTo(length * u, y) : g.moveTo(0, y)
            }
            g.stroke()
          }
        }
        const tip = g.createRadialGradient(length, 0, width * .12, length, 0, width * 1.3);
        tip.addColorStop(0, rgba([5, 0, 5], a));
        tip.addColorStop(.4, rgba([37, 0, 13], a));
        tip.addColorStop(.55, rgba(edge, a * .8));
        tip.addColorStop(.72, rgba(edge, a * .17));
        tip.addColorStop(1, rgba(edge, 0));
        g.fillStyle = tip; g.fillRect(length - width * 1.3, -width * 1.3, width * 2.6, width * 2.6);
        g.restore()
      }
    } },
  sukuna_final: { quiet: true, col: '#e8495b', long: 1, quote: '"The world itself is the target."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { const g = E.g, shrine = seg(p, 0, .4), cut = seg(p, .5, .86);
      const size = Math.min(W, H);
      const open = ease.out(shrine);
      const baseY = H * .7;
      // Shrine columns, tiered eaves and a dark central doorway form in sequence.
      g.save(); g.translate(cx, baseY);
      for (let tier = 0; tier < 3; tier++) {
        const half = size * (.22 - tier * .045) * open;
        const y = -size * (.21 + tier * .085);
        g.fillStyle = rgba([25, 6, 12], a * open);
        g.strokeStyle = rgba([220, 153, 126], a * open * .7);
        g.lineWidth = 2;
        g.beginPath(); g.moveTo(-half * 1.2, y + 10);
        g.quadraticCurveTo(-half * .6, y + 4, 0, y - 24 * open);
        g.quadraticCurveTo(half * .6, y + 4, half * 1.2, y + 10);
        g.lineTo(half * .7, y + 16); g.lineTo(-half * .7, y + 16);
        g.closePath(); g.fill(); g.stroke()
      }
      for (const side of [-1, 1]) {
        g.fillStyle = rgba([133, 42, 42], a * open);
        g.fillRect(side * size * .13 - 5, -size * .22, 10, size * .22)
      }
      g.fillStyle = rgba([4, 1, 3], a * open);
      g.fillRect(-size * .065, -size * .18, size * .13, size * .18);
      g.restore();
      // Small cuts accumulate before a single held world-splitting slash.
      const barrage = seg(p, .35, .73);
      for (let i = 0; i < 9; i++) {
        const reveal = seg(barrage, i / 12, i / 12 + .14);
        if (!reveal) continue;
        const x = tx + Math.sin(i * 17) * size * .15;
        const y = ty + Math.cos(i * 11) * size * .2;
        g.strokeStyle = rgba(C, a * .6); g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(x - size * .09, y + size * .04);
        g.lineTo(x - size * .09 + size * .18 * reveal, y + size * .04 - size * .08 * reveal);
        g.stroke()
      }
      const split = ease.out(seg(p, .75, .84));
      if (split > 0) {
        g.save(); g.translate(tx, ty); g.rotate(-.38);
        const length = W * split;
        g.fillStyle = rgba(C, a * .35);
        g.fillRect(-length / 2, -5, length, 10);
        g.fillStyle = rgba(WHITE, a);
        g.fillRect(-length / 2, -1.3, length, 2.6);
        g.fillStyle = rgba([0, 0, 0], a);
        g.beginPath(); g.moveTo(-length / 2, 4); g.lineTo(length / 2, 4);
        g.lineTo(length / 2, 4 + size * .15 * seg(p, .84, 1));
        g.closePath(); g.fill(); g.restore()
      }
    } },
  gojo_is_back: { quiet: true, col: '#b57cff', long: 1, quote: '"Cursed Technique: Purple."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) {
      const g = E.g, size = Math.min(W, H);
      const merge = ease.inout(seg(p, .25, .58));
      const fire = ease.inout(seg(p, .66, .97));
      const radius = size * .043;
      const distance = size * .18 * (1 - merge);
      for (const side of [-1, 1]) {
        const angle = t * .003 + (side < 0 ? Math.PI : 0);
        const x = cx + Math.cos(angle) * distance;
        const y = cy + Math.sin(angle) * distance;
        const color = side < 0 ? [255, 42, 64] : [50, 124, 255];
        if (merge < 1) {
          E.orb(x, y, radius * seg(p, 0, .15), color, a * (1 - merge));
          g.strokeStyle = rgba(color, a * (1 - merge) * .7);
          g.lineWidth = 2; g.beginPath();
          g.arc(cx, cy, distance, angle - .9, angle); g.stroke()
        }
      }
      const purple = seg(p, .46, .64);
      if (purple > 0) {
        const x = cx + (tx - cx) * fire, y = cy + (ty - cy) * fire;
        const r = size * (.025 + .075 * purple);
        E.orb(x, y, r, C, a * purple);
        g.save(); g.translate(x, y);
        g.globalCompositeOperation = 'lighter';
        for (let shell = 0; shell < 6; shell++) {
          g.strokeStyle = rgba(shell % 2 ? WHITE : C, a * .55);
          g.lineWidth = shell % 2 ? 1 : 2.5;
          g.beginPath();
          g.ellipse(0, 0, r * 1.05, r * (.22 + shell * .035),
            t * .004 + shell * .6, 0, Math.PI * 2); g.stroke()
        }
        g.restore();
        // A moving sphere tears a tapering wake, instead of holding a beam.
        if (fire > 0) {
          g.save(); g.translate(x, y); g.rotate(Math.atan2(ty - cy, tx - cx));
          const trail = Math.min(size * .28, (tx - cx) * fire);
          const fade = g.createLinearGradient(-trail, 0, 0, 0);
          fade.addColorStop(0, rgba(C, 0)); fade.addColorStop(1, rgba(C, a * .45));
          g.fillStyle = fade; g.beginPath(); g.moveTo(-trail, 0);
          g.lineTo(0, -r * .7); g.lineTo(0, r * .7);
          g.closePath(); g.fill(); g.restore()
        }
      }
    } },
  madara_susanoo: { quiet: true, col: '#8764ef', long: 1, quote: '"Perfect Susanoo."',
    draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) {
      const g = E.g, size = Math.min(W, H);
      const form = ease.out(seg(p, 0, .36));
      const swing = ease.inout(seg(p, .44, .85));
      const originY = cy + size * .12;
      g.save(); g.translate(cx, originY);
      // Armoured torso and overlapping ribs establish the giant's silhouette.
      g.strokeStyle = rgba(C, a * .8 * form); g.lineWidth = 2;
      g.fillStyle = rgba([72, 42, 126], a * form * .35);
      g.beginPath(); g.moveTo(-size * .1, size * .13);
      g.lineTo(-size * .15, -size * .16 * form);
      g.lineTo(0, -size * .27 * form);
      g.lineTo(size * .15, -size * .16 * form);
      g.lineTo(size * .1, size * .13); g.closePath(); g.fill(); g.stroke();
      for (let rib = 0; rib < 5; rib++) {
        const y = -size * .12 + rib * size * .04;
        g.beginPath(); g.moveTo(-size * .12 * form, y);
        g.lineTo(0, y + size * .035); g.lineTo(size * .12 * form, y);
        g.stroke()
      }
      for (const side of [-1, 1]) {
        g.save(); g.scale(side, 1);
        g.beginPath(); g.moveTo(size * .08, -size * .15);
        g.lineTo(size * .26 * form, -size * .23 * form);
        g.lineTo(size * .21 * form, -size * .08);
        g.lineTo(size * .1, -size * .06); g.closePath(); g.fill(); g.stroke();
        g.restore()
      }
      // The sword draws back and sweeps forward with the arm.
      const angle = -1.65 + swing * 2.1;
      g.translate(size * .13, -size * .1); g.rotate(angle);
      g.fillStyle = rgba(C, a * form * .85);
      g.beginPath(); g.moveTo(0, -4); g.lineTo(size * .43 * form, -3);
      g.lineTo(size * .49 * form, 0); g.lineTo(size * .43 * form, 6);
      g.lineTo(0, 4); g.closePath(); g.fill(); g.restore();
      if (swing > .25) {
        const travel = seg(swing, .25, 1);
        const x = cx + (tx - cx) * travel;
        E.crescent(x, ty, size * .3, -1.5, 1.5, 1, C, a * .8, size * .045)
      }
    } },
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
}
const sigFor = c => { if (!c) return null; const raw = String(c.id || ''); return SIG[raw] || SIG[raw.replace(/_phase\d+$|_form$/, '')] || null }
export const hasSuper = c => !!sigFor(c)

function drawFinish(E, id, elapsed, C, x, y, W, H) {
  const g = E.g, size = Math.min(W, H);
  const progress = cl(elapsed / 850);
  const fade = 1 - progress;
  g.save(); g.translate(x, y);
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
    const C = hex(sig.col || col), TL = sig.quiet ? { cut: 420, atk: 1400, hit: 2500, out: 3500, end: 4000 } : sig.long ? TLL : TL0
    const o = document.createElement('div'); o.className = 'sx'; o.style.setProperty('--c', rgba(C, 1))
    o.innerHTML = `<div class="sx-cam"><i class="sx-dim"></i><i class="sx-bg"></i><div class="sx-kan">必殺</div><div class="sx-spirit"></div>
      <div class="sx-char"><i class="sx-art"></i><i class="sx-ghost"></i><i class="sx-edge"></i></div><canvas class="sx-fx"></canvas>
      <div class="sx-foe"><svg class="sx-crk" viewBox="0 0 100 140" preserveAspectRatio="none"><path d="M52 58 L30 20 L22 4 M52 58 L78 26 L90 10 M52 58 L20 70 L4 66 M52 58 L84 82 L98 96 M52 58 L46 100 L40 138 M52 58 L64 112 L70 138 M30 20 L14 26 M78 26 L94 34 M20 70 L12 88 M84 82 L76 104"/></svg><i class="sx-hurt"></i></div><b class="sx-ex">!?</b><b class="sx-ko">K.O.</b><i class="sx-tone"></i><i class="sx-flash"></i></div><i class="sx-bars"></i>
      <div class="sx-names"><small></small><b></b></div><div class="sx-quote"></div><div class="sx-dmg"><small>${foe ? 'ENEMY ' : ''}ULTIMATE</small><b>0</b></div><button class="sx-skip">SKIP ›</button>`
    const q = s => o.querySelector(s)
    const pos = c => Math.round((c.fx ?? .5) * 100) + '% ' + Math.round((c.fy ?? .25) * 100) + '%'
    q('.sx-art').style.backgroundImage = q('.sx-ghost').style.backgroundImage = `url('${card.url}')`; q('.sx-art').style.backgroundPosition = q('.sx-ghost').style.backgroundPosition = pos(card)
    if (foeCard) { q('.sx-foe').style.backgroundImage = `url('${foeCard.url}')`; q('.sx-foe').style.backgroundPosition = pos(foeCard) }
    if (sig.spirit) q('.sx-spirit').style.backgroundImage = `url('${sig.spirit}')`
    q('.sx-names small').textContent = card.name + (card.ver ? ' · ' + card.ver : ''); q('.sx-names b').textContent = move || card.mv || 'ULTIMATE'; q('.sx-quote').textContent = sig.quote || ''
    document.body.append(o); requestAnimationFrame(() => o.classList.add('on')); try { sfx('bcharge') } catch { }
    const E = makeEngine(q('.sx-fx'), !!sig.quiet), cam = q('.sx-cam'), T0 = performance.now(), num = q('.sx-dmg b'), D = Math.max(1, Math.round(dmg || 0))
    let hitDone = false, over = false, ph = 0, lastDraw = 0
    const clouds = Array.from({ length: 9 }, (_, i) => ({ x: R() * E.W, y: E.H * (.08 + R() * .3), r: E.H * (.12 + R() * .14), v: .3 + R() * .6 })), cracks = []
    const crackFrom = (x0, y0, n, len) => { for (let i = 0; i < n; i++) { let x = x0, y = y0, a = (R() < .5 ? Math.PI : 0) + (R() - .5) * .9; const pts = [[x, y]]; for (let k = 0; k < 7; k++) { a += (R() - .5) * .8; x += Math.cos(a) * len / 7; y += Math.abs(Math.sin(a)) * len / 22; pts.push([x, y]) } cracks.push({ pts, born: 0 }) } }
    const finish = () => { if (over) return; over = true; o.classList.add('out'); setTimeout(() => { o.remove(); res() }, 300) }
    q('.sx-skip').onclick = e => { e.stopPropagation(); finish() }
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
      const ci = seg(t, TL.cut, TL.cut + 480); q('.sx-char').style.opacity = ci > 0 ? outA : 0; const lunge = t > TL.atk ? Math.sin(Math.PI * seg(t, TL.atk, TL.atk + 300)) * 3 : 0, breathe = Math.sin(t * .008) * .012 * (t < TL.atk ? 1 : 0); q('.sx-char').style.transform = `translateX(${(1 - ease.back(ci)) * -70 + lunge}vw) rotate(${-14 * (1 - ease.out(ci)) - 3 + Math.sin(t * .005) * 1.2}deg) skewX(${Math.sin(t * .006) * 1.5}deg) scale(${.75 + .25 * ease.out(ci) + .06 * seg(t, TL.cut + 480, TL.atk) + breathe})`
      q('.sx-ghost').style.opacity = t > TL.atk && t < TL.hit ? .5 + R() * .3 : 0; q('.sx-ghost').style.transform = `translate(${(R() - .5) * 14}px, ${(R() - .5) * 8}px) scale(1.04)`
      const np = seg(t, TL.cut + 260, TL.cut + 560); q('.sx-names').style.opacity = np > 0 ? outA : 0; q('.sx-names').style.transform = `translateX(${(1 - ease.out(np)) * 60}px) scale(${1 + (1 - ease.back(np)) * .6})`
      let impactX = tx, impactY = ty
      const fo = seg(t, TL.cut + 200, TL.cut + 500), fe = q('.sx-foe')
      { let x = 0, y = 0, rz = 0, sc = 1, fl = ''
        if (t < TL.atk) { const tr = seg(t, TL.cut + 500, TL.atk); x = (R() - .5) * 4 * tr; y = (R() - .5) * 3 * tr; sc = 1 - .02 * tr }
        else if (t < TL.hit) { const pp = seg(t, TL.atk, TL.hit); x = 30 * ease.out(pp) + (R() - .5) * 10 * pp; y = (R() - .5) * 6 * pp; rz = 4 * pp; sc = .97; fl = `brightness(${1 + pp * .6})` }
        else if (!sig.quiet) { const k = seg(t, TL.hit, TL.hit + 420), back = ease.out(k); x = 30 + 140 * Math.sin(Math.PI * k) * (1 - k * .4) + 40 * back; y = -40 * Math.sin(Math.PI * k) + 18 * back; rz = 4 + (ko ? 70 : 14) * back; sc = .97 - .05 * back; fl = `brightness(${k < .2 ? 4 : 1}) grayscale(${ko ? .9 * back : .35 * back})` }
        else { const k = seg(t, TL.hit, TL.hit + 700), back = ease.out(k); x = 30 + Math.min(W * .12, 150) * back; y = -32 * Math.sin(Math.PI * k) + 20 * back; rz = 4 + (ko ? 70 : 21) * back; sc = .97 - .12 * back; fl = `brightness(${k < .06 ? 2.5 : 1}) grayscale(${ko ? .9 * back : .25 * back})` }
        impactX += x; impactY += y
        fe.style.opacity = fo * outA; fe.style.transform = `translate(${x}px,${y}px) rotate(${rz}deg) scale(${sc})`; fe.style.filter = fl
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
      if (t > TL.atk && t < TL.hit + 300) sig.draw(E, t, seg(t, TL.atk, TL.hit), 1 - seg(t, TL.hit, TL.hit + 300), C, { cx, cy, tx: impactX, ty: impactY, W, H })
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
