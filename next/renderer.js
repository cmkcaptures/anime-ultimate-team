import { ROSTER } from "./engine.js?v=u6dz7bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
let g, width, height;
const clamp = (n) => Math.max(0, Math.min(1, n));
const segment = (t, a, b) => clamp((t - a) / (b - a));
const out = (n) => 1 - (1 - n) ** 3;
function glow(x, y, r, color, alpha = 1) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, `rgba(255,244,205,${alpha})`);
  grad.addColorStop(0.16, `rgba(255,184,74,${alpha * 0.85})`);
  grad.addColorStop(0.45, `rgba(${color},${alpha * 0.35})`);
  grad.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

function background(t, heat) {
  g.fillStyle = "#17151b";
  g.fillRect(0, 0, width, height);
  const light = g.createRadialGradient(
    width * 0.3,
    height * 0.43,
    0,
    width * 0.3,
    height * 0.43,
    width * 0.75,
  );
  light.addColorStop(0, "#453033");
  light.addColorStop(0.5, "#22212b");
  light.addColorStop(1, "#0b1019");
  g.fillStyle = light;
  g.fillRect(0, 0, width, height);
  const floor = height * 0.78;
  // Stone arches and recessed masonry.
  for (let i = 0; i < 7; i++) {
    const x = width * (i / 6) - width * 0.085,
      span = width * 0.12;
    g.fillStyle = i % 2 ? "#191922" : "#1b1b24";
    g.fillRect(x, 0, span * 0.19, floor);
    g.strokeStyle = "#52505a20";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x + span * 0.14, floor);
    g.lineTo(x + span * 0.14, height * 0.3);
    g.bezierCurveTo(
      x + span * 0.14,
      height * 0.06,
      x + span * 1.09,
      height * 0.06,
      x + span * 1.09,
      height * 0.3,
    );
    g.lineTo(x + span * 1.09, floor);
    g.stroke();
    g.strokeStyle = "#8f666214";
    for (let j = 0; j < 7; j++) {
      g.beginPath();
      g.moveTo(x, height * j * 0.11);
      g.lineTo(x + span * 0.19, height * j * 0.11);
      g.stroke();
    }
  }
  const ground = g.createLinearGradient(0, floor, 0, height);
  ground.addColorStop(0, "#393139");
  ground.addColorStop(1, "#18151a");
  g.fillStyle = ground;
  g.fillRect(0, floor, width, height - floor);
  g.strokeStyle = "#b4a3aa12";
  g.lineWidth = 1;
  for (let i = -8; i < 12; i++) {
    g.beginPath();
    g.moveTo(width * 0.5 + i * width * 0.065, floor);
    g.lineTo(width * 0.5 + i * width * 0.17, height);
    g.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const y = floor + (height - floor) * Math.pow(i / 4, 1.7);
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(width, y);
    g.stroke();
  }
  g.strokeStyle = "#a7948830";
  g.beginPath();
  g.ellipse(
    width * 0.5,
    floor + 25,
    width * 0.34,
    height * 0.055,
    0,
    0,
    Math.PI * 2,
  );
  g.stroke();
  for (let i = 0; i < 23; i++) {
    const x = (i * 127.7 + t * (8 + (i % 5))) % width,
      y = floor - ((t * 12 + i * 47) % (height * 0.7));
    g.fillStyle = `rgba(245,159,90,${0.08 + (i % 3) * 0.035})`;
    g.fillRect(x, y, 1.5, 1.5);
  }
  if (heat > 0) {
    g.globalCompositeOperation = "screen";
    glow(width * 0.3, height * 0.65, height * 0.7, "255,64,12", heat * 0.25);
    g.globalCompositeOperation = "source-over";
  }
}

function fireFist(x, y, r, t, alpha = 1) {
  g.save();
  g.globalCompositeOperation = "lighter";
  glow(x, y, r * 2, "255,64,8", alpha * 0.5);
  for (let layer = 0; layer < 3; layer++) {
    g.fillStyle = [
      `rgba(227,40,10,${alpha * 0.8})`,
      `rgba(255,134,17,${alpha * 0.9})`,
      `rgba(255,233,156,${alpha})`,
    ][layer];
    const radius = r * (1 - layer * 0.23);
    g.beginPath();
    for (let i = 0; i <= 44; i++) {
      const angle = (i / 44) * Math.PI * 2;
      const edge =
        radius *
        (0.83 +
          0.13 * Math.sin(angle * 7 + t * 18) +
          0.09 * Math.sin(angle * 13 - t * 12));
      const px = x + Math.cos(angle) * edge,
        py = y + Math.sin(angle) * edge;
      (i ? g.lineTo.bind(g) : g.moveTo.bind(g))(px, py);
    }
    g.closePath();
    g.fill();
  }
  g.restore();
}
function dragon(sx, sy, tx, ty, p, t) {
  const head = out(p),
    length = tx - sx,
    x = sx + length * head,
    y = sy + (ty - sy) * head - Math.sin(head * Math.PI) * height * 0.13;
  g.save();
  g.globalCompositeOperation = "lighter";
  for (let layer = 0; layer < 3; layer++) {
    g.strokeStyle = ["#d83b12aa", "#ff8116ee", "#ffe1a4"][layer];
    g.lineWidth = height * [0.07, 0.038, 0.012][layer];
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    for (let i = 0; i <= 42; i++) {
      const u = (head * i) / 42,
        px = sx + length * u,
        py =
          sy +
          (ty - sy) * u -
          Math.sin(u * Math.PI) * height * 0.13 +
          Math.sin(u * 18 - t * 10) * height * 0.018 * Math.sin(u * Math.PI);
      if (i) g.lineTo(px, py);
      else g.moveTo(px, py);
    }
    g.stroke();
  }
  // A swept flame dragon jaw with horns and an incandescent eye.
  const size = height * 0.095;
  g.translate(x, y);
  g.rotate(Math.atan2(ty - sy, tx - sx));
  for (let layer = 0; layer < 2; layer++) {
    g.save();
    g.scale(1 - layer * 0.18, 1 - layer * 0.18);
    g.fillStyle = layer ? "#ffde7f" : "#ff6817";
    g.beginPath();
    g.moveTo(size * 0.88, -size * 0.12);
    g.lineTo(size * 0.28, -size * 0.46);
    g.lineTo(-size * 0.45, -size * 0.49);
    g.lineTo(-size * 0.95, -size * 0.97);
    g.lineTo(-size * 0.65, -size * 0.12);
    g.lineTo(-size * 0.97, size * 0.25);
    g.lineTo(-size * 0.18, size * 0.65);
    g.lineTo(size * 0.74, size * 0.36);
    g.lineTo(size * 0.2, size * 0.12);
    g.closePath();
    g.fill();
    g.restore();
  }
  g.fillStyle = "#fff6de";
  g.beginPath();
  g.moveTo(size * 0.08, -size * 0.25);
  g.lineTo(size * 0.42, -size * 0.14);
  g.lineTo(size * 0.03, -size * 0.11);
  g.fill();
  g.restore();
}
function lotus(x, y, p, t) {
  const spread = out(clamp(p / 0.75)),
    fade = 1 - segment(p, 0.6, 1),
    r = height * 0.38 * spread;
  g.save();
  g.globalCompositeOperation = "lighter";
  g.globalAlpha = fade;
  glow(x, y, r * 1.55, "255,63,8", 0.7);
  for (let layer = 0; layer < 2; layer++)
    for (let i = 0; i < 9; i++) {
      g.save();
      g.translate(x, y);
      g.rotate((i / 9) * Math.PI * 2 + layer * 0.35 + t * 0.09);
      const reach = r * (layer ? 0.72 : 1),
        bend = reach * 0.27;
      const grad = g.createLinearGradient(0, 0, reach, 0);
      grad.addColorStop(0, "#fff5b7");
      grad.addColorStop(0.3, "#ffc343");
      grad.addColorStop(0.7, "#f66b10c9");
      grad.addColorStop(1, "#ae241000");
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(reach * 0.25, -bend, reach * 0.86, -bend * 0.9, reach, 0);
      g.bezierCurveTo(
        reach * 0.66,
        bend * 0.65,
        reach * 0.25,
        bend * 0.7,
        0,
        0,
      );
      g.fill();
      g.restore();
    }
  fireFist(x, y, height * 0.09 * (1 - p * 0.4), t, fade);
  g.restore();
}


// ---------- Saiyan Saga fighter effects (hand-built, additive canvas) ----------
const rgbs = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function softOrb(x, y, r, c, a = 1) {
  g.save(); g.globalCompositeOperation = "lighter";
  for (const [k, al] of [[3, 0.16], [1.7, 0.4], [1, 0.95]]) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r * k);
    gr.addColorStop(0, `rgba(255,255,255,${al * a})`); gr.addColorStop(0.35, rgbs(c, al * a)); gr.addColorStop(1, rgbs(c, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * k, 0, 7); g.fill();
  }
  g.restore();
}
function impactStar(x, y, r, c, a = 1, spin = 0) {
  if (a <= 0) return;
  g.save(); g.globalCompositeOperation = "lighter"; g.translate(x, y); g.rotate(spin);
  for (const [k, col, al] of [[1, c, 0.7], [0.55, [255, 255, 255], 1]]) {
    g.fillStyle = rgbs(col, al * a); g.beginPath();
    for (let i = 0; i < 16; i++) { const ang = (i / 16) * Math.PI * 2, rr = (i % 2 ? 0.28 : 1) * r * k * (0.85 + ((i * 37) % 7) / 20); g.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
    g.closePath(); g.fill();
  }
  g.restore(); softOrb(x, y, r * 0.35, c, a);
}
function speedLines(x, y, dir, len, c, a) {
  g.save(); g.globalCompositeOperation = "lighter"; g.strokeStyle = rgbs(c, 0.55 * a); g.lineCap = "round";
  for (let i = 0; i < 9; i++) { const yy = y + (i - 4) * len * 0.07 + Math.sin(i * 7.3) * 6, l = len * (0.5 + ((i * 53) % 10) / 20); g.lineWidth = 2 + (i % 3); g.beginPath(); g.moveTo(x - dir * len * 0.15, yy); g.lineTo(x - dir * (len * 0.15 + l), yy); g.stroke(); }
  g.restore();
}
function flameAura(x, y, size, c, t, a) {
  g.save(); g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 18; i++) {
    const u = i / 17, px = x - size * 0.32 + u * size * 0.64 + Math.sin(t * 6 + i) * 5, hh = size * (0.55 + 0.45 * Math.abs(Math.sin(t * 3.4 + i * 1.7))), py = y;
    const gr = g.createLinearGradient(px, py, px, py - hh); gr.addColorStop(0, rgbs(c, 0)); gr.addColorStop(0.18, rgbs(c, 0.42 * a)); gr.addColorStop(1, rgbs(c, 0));
    g.fillStyle = gr; g.beginPath(); g.moveTo(px - size * 0.05, py); g.quadraticCurveTo(px + Math.sin(t * 9 + i) * size * 0.04, py - hh * 0.6, px + Math.sin(t * 7 + i * 2) * size * 0.05, py - hh); g.quadraticCurveTo(px + size * 0.02, py - hh * 0.5, px + size * 0.05, py); g.fill();
  }
  g.restore();
}
function sparkles(x, y, size, c, t, a) {
  g.save(); g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 14; i++) { const ph = (t * 0.7 + i / 14) % 1, px = x + Math.sin(i * 12.9) * size * 0.3, py = y - ph * size * 0.9; g.fillStyle = rgbs(c, (1 - ph) * a); g.beginPath(); g.arc(px, py, 2 + (i % 3), 0, 7); g.fill(); }
  g.restore();
}
const KAIO = [255, 50, 40], PRIDE = [170, 110, 255], NAMEK = [120, 255, 130];
// unit-level auras drawn BEHIND the sprite
function auras(u, x, y, size, now) {
  if (!u) return;
  const t = now / 1000;
  if (u.kaioken > 0) { flameAura(x, y, size, KAIO, t, 0.9); softOrb(x, y - size * 0.45, size * 0.2, KAIO, 0.25); }
  if (u.kaiokenAt && Date.now() - u.kaiokenAt < 900) { const k = (Date.now() - u.kaiokenAt) / 900; impactStar(x, y - size * 0.5, size * (0.4 + k), KAIO, 1 - k, k); }
  if (u.id === "vegeta_ss" && u.pride >= 20) flameAura(x, y, size * 0.9, PRIDE, t, 0.55);
  if (u.regenAt && Date.now() - u.regenAt < 1600) { const k = (Date.now() - u.regenAt) / 1600; sparkles(x, y, size, NAMEK, t, 1 - k); softOrb(x, y - size * 0.45, size * 0.16, NAMEK, 0.5 * (1 - k)); }
  if (u.mentored && Date.now() - u.mentored < 1400) { const k = (Date.now() - u.mentored) / 1400; sparkles(x, y, size, [255, 220, 90], t, 1 - k); }
}
// per-character Strike / Special effects. p = animation progress 0..1
function fighterFx(move, p, sx, sy, tx, ty, size, now, dir) {
  const id = move.attacker, landed = !move.results?.every((r) => r.dodged), t = now / 1000;
  const C = id === "goku_ss" ? (move.kaioken ? KAIO : [255, 170, 60]) : id === "vegeta_ss" ? PRIDE : NAMEK;
  if (move.kind === "strike") {
    if (p < 0.4) speedLines(sx + dir * size * 0.1, sy, dir, size * 1.2, [255, 255, 255], Math.sin((p / 0.4) * Math.PI));
    const hit = segment(p, 0.42, 0.7);
    if (hit > 0 && hit < 1 && landed) impactStar(tx - dir * size * 0.1, ty, size * 0.32 * (0.6 + hit), C, 1 - hit, hit);
    return true;
  }
  if (move.kind !== "special") return false;
  if (id === "goku_ss") { // Kaioken Rush: red afterimage streak, three heavy blows
    if (p < 0.5) speedLines(sx + dir * size * 0.15, sy, dir, size * 1.6, KAIO, 1);
    for (const [k, at] of [[0, 0.45], [1, 0.58], [2, 0.71]]) { const h = segment(p, at, at + 0.16); if (h > 0 && h < 1 && landed) impactStar(tx - dir * size * 0.08 + (k - 1) * 14, ty + (k - 1) * size * 0.12, size * (0.25 + 0.15 * k) * (0.6 + h), KAIO, 1 - h, k + h); }
    return true;
  }
  if (id === "vegeta_ss") { // Rapid Ki Barrage: five purple ki blasts in a stream, popping on the target
    const hx = sx + dir * size * 0.32, hy = sy - size * 0.02;
    softOrb(hx, hy, size * 0.05 * (1 + Math.sin(t * 30) * 0.3), PRIDE, segment(p, 0.25, 0.35) * (1 - segment(p, 0.85, 1)));
    for (let i = 0; i < 5; i++) { const st = 0.3 + i * 0.09, f = segment(p, st, st + 0.18); if (f <= 0) continue; const x = hx + (tx - hx) * f, y = hy + (ty - hy) * f + Math.sin(i * 2.1) * size * 0.08 * f; if (f < 1) softOrb(x, y, size * 0.045, PRIDE, 1); const pop = segment(p, st + 0.18, st + 0.3); if (pop > 0 && pop < 1 && landed) impactStar(tx + Math.sin(i * 3) * size * 0.12, ty + Math.cos(i * 2) * size * 0.12, size * 0.2 * (0.5 + pop), PRIDE, 1 - pop, i); }
    return true;
  }
  if (id === "piccolo_ss") { // Masenko: hands above the head, a wide yellow wave
    const hx = sx + dir * size * 0.05, hy = sy - size * 0.36, ch = segment(p, 0.1, 0.35), f = out(segment(p, 0.35, 0.6)), fade = 1 - segment(p, 0.75, 1);
    softOrb(hx, hy, size * (0.03 + 0.07 * ch), [255, 230, 90], ch * fade);
    if (f > 0) { const ex = hx + (tx - hx) * f, ey = hy + (ty - hy) * f; g.save(); g.globalCompositeOperation = "lighter";
      for (const [w, c, al] of [[0.2, [255, 210, 60], 0.3], [0.11, [255, 235, 120], 0.7], [0.04, [255, 255, 255], 1]]) { g.strokeStyle = rgbs(c, al * fade); g.lineWidth = size * w; g.lineCap = "round"; g.beginPath(); g.moveTo(hx, hy); g.lineTo(ex, ey); g.stroke(); }
      g.restore(); softOrb(ex, ey, size * 0.12, [255, 220, 80], fade); }
    const h = segment(p, 0.6, 0.85); if (h > 0 && h < 1 && landed) impactStar(tx, ty, size * 0.4 * (0.6 + h), [255, 220, 80], 1 - h, h);
    return true;
  }
  return false;
}

const P12 = { idle: 0, idle2: 1, dash: 2, windup: 3, strike: 4, blast: 5, guard: 6, charge: 7, ult: 8, hurt: 9, ko: 10, win: 11 };
export function createRenderer(canvas, readState) {
  g = canvas.getContext("2d");
  const images = {};
  let animation = null,
    previous = 0,
    disposed = false,
    dpr = 1;
  const ready = Promise.all(
    ROSTER.map((r) => r.id).map(
      (id) =>
        new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => {
            images[id] = image;
            resolve();
          };
          image.onerror = () => reject(Error("Could not load " + id));
          image.src = "assets/" + id + (ROSTER.find((r) => r.id === id)?.sheet === 12 ? "-v2.webp" : "-v1.webp");
        }),
    ),
  );
  const observer = new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
  });
  observer.observe(canvas);
  function sprite(unit, x, y, size, pose = 0, mirror = false, alpha = 1) {
    const im = images[unit.id];
    if (!im) return;
    if (unit.id === "natsu" && unit.transformed) {
      pose = pose === 0 ? 3 : pose === 1 ? 4 : 5;
    }
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);
    g.scale(mirror ? -1 : 1, 1);
    const twelve = unit.sheet === 12;
    if (twelve) pose = typeof pose === "string" ? P12[pose] ?? 0 : pose === 0 ? (Math.floor(performance.now() / 520) % 2) : [0, 2, 4, 9, 7, 8][pose] ?? 0;
    else if (typeof pose === "string") pose = { idle: 0, dash: 1, windup: 1, strike: 2, blast: 2, hurt: 3, charge: 4, ult: 5, ko: 3, win: 0, guard: 0 }[pose] ?? 0;
    const cols = twelve ? 4 : 3;
    g.drawImage(
      im,
      (pose % cols) * 256,
      Math.floor(pose / cols) * 256,
      256,
      256,
      -size * 0.5,
      -size,
      size,
      size,
    );
    g.restore();
  }
  function frame(now) {
    if (disposed) return;
    requestAnimationFrame(frame);
    previous = now;
    if (!width || !height) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const state = readState();
    const a = state?.team[state.active],
      b = state?.enemies[state.enemyActive];
    const size = Math.min(height * 0.57, width < 650 ? width * 0.47 : 310),
      y = height * 0.85,
      lx = width * 0.25,
      rx = width * 0.75;
    const t = animation ? (now - animation.start) / 1000 : 0,
      duration = animation?.duration || 0;
    const progress = animation ? clamp(t / duration) : 0,
      move = animation?.event;
    let left = lx,
      right = rx,
      leftPose = 0,
      rightPose = 0;
    let cam = { zoom: 1, fx: width / 2, fy: y - size * 0.5, sx: 0, sy: 0, flash: 0 };
    if (move) {
      const enemy = move.side === "enemy", dir = enemy ? -1 : 1, home = enemy ? rx : lx, foeHome = enemy ? lx : rx;
      const landed = !move.results?.every((r) => r.dodged), contactX = foeHome - dir * size * 0.42;
      const kind = move.kind, rush = kind === "strike" || (kind === "special" && move.attacker === "goku_ss");
      // contact moments (progress) per move
      const contacts = kind === "strike" ? [0.42] : move.attacker === "goku_ss" ? [0.45, 0.58, 0.71] : move.attacker === "vegeta_ss" ? [0.48, 0.57, 0.66, 0.75, 0.84] : move.attacker === "piccolo_ss" ? [0.62] : [0.55];
      let ax = home, pose = "idle", dx = 0, dPose = 0;
      if (kind === "ultimate") { pose = progress < 0.35 ? "charge" : "ult"; }
      else if (rush) {
        const back = segment(progress, 0, 0.15), go = segment(progress, 0.15, contacts[0]), ret = segment(progress, 0.8, 0.97);
        ax = home - dir * 18 * Math.sin(back * Math.PI) + (contactX - home) * (go * go) * (1 - ret) ;
        pose = progress < 0.15 ? "windup" : progress < contacts[0] ? "dash" : progress < 0.8 ? (contacts.length > 1 ? (Math.floor((progress - contacts[0]) / 0.065) % 2 ? "windup" : "strike") : "strike") : "dash";
        if (progress >= 0.97) pose = "idle";
      } else {
        // projectile specials: step in, wind up, release
        ax = home + dir * size * 0.12 * Math.sin(segment(progress, 0, 0.3) * Math.PI / 2) * (1 - segment(progress, 0.85, 1));
        pose = progress < 0.3 ? "windup" : progress < 0.88 ? "blast" : "idle";
      }
      // defender: flinch + knockback on every landed contact, slide back home afterwards
      let kb = 0, hurtNow = false, flash = 0, shake = 0;
      for (const c of contacts) { const k = segment(progress, c, c + 0.12); if (progress >= c && landed) { kb += 26 * (1 - (1 - k) ** 3); if (progress < c + 0.12) hurtNow = true; } const f = progress >= c && progress < c + 0.05 ? 1 - (progress - c) / 0.05 : 0; flash = Math.max(flash, f); shake = Math.max(shake, progress >= c && progress < c + 0.14 ? 1 - (progress - c) / 0.14 : 0); }
      if (kind !== "ultimate" && landed) { const settle = segment(progress, 0.86, 1); dx = dir * kb * (1 - settle); dPose = progress > contacts[0] && progress < 0.9 ? "hurt" : 0; }
      if (!landed && progress > contacts[0] - 0.05 && progress < contacts[0] + 0.2) dx = dir * size * 0.18 * Math.sin(segment(progress, contacts[0] - 0.05, contacts[0] + 0.2) * Math.PI); // dodge sidestep
      if (enemy) { right = ax; rightPose = pose; left = foeHome + dx; leftPose = dPose; }
      else { left = ax; leftPose = pose; right = foeHome + dx; rightPose = dPose; }
      // camera: drift toward the action, punch in on contact, shake on impact
      if (kind !== "ultimate") {
        const engage = Math.sin(segment(progress, 0.05, 0.95) * Math.PI);
        cam.fx = width / 2 + (foeHome - width / 2) * 0.35 * engage;
        cam.zoom = 1 + 0.06 * engage + 0.08 * shake;
        cam.sx = (Math.random() - 0.5) * 18 * shake; cam.sy = (Math.random() - 0.5) * 12 * shake;
        cam.flash = flash * (landed ? 0.35 : 0);
        cam.hit = landed && flash > 0 ? { x: foeHome + dx, y: y - size * 0.5 } : null;
      }
      if (move.attacker === "natsu" && !move.transformed && kind === "ultimate") {
        if (enemy) rightPose = progress < 0.35 ? 0 : progress < 0.6 ? 1 : 2;
        else leftPose = progress < 0.35 ? 0 : progress < 0.6 ? 1 : 2;
      }
    }
    // apply camera to everything drawn in the world
    g.setTransform(dpr * cam.zoom, 0, 0, dpr * cam.zoom, dpr * (cam.fx * (1 - cam.zoom) + cam.sx), dpr * (cam.fy * (1 - cam.zoom) + cam.sy));
    const heat = move?.attacker === "natsu" ? 0.45 : 0.08;
    background(now / 1000, heat);
    for (const x of [left, right]) {
      g.fillStyle = "#0006";
      g.beginPath();
      g.ellipse(x, y + 2, size * 0.25, 7, 0, 0, 7);
      g.fill();
    }
    if (a && a.hp <= 0) leftPose = "ko";
    if (b && b.hp <= 0) rightPose = "ko";
    if (state?.winner === "player") leftPose = "win";
    if (state?.winner === "enemy") rightPose = "win";
    auras(a, left, y, size, now); auras(b, right, y, size, now);
    const ghost = (u, x, pose, mirror) => { if (u?.sheet === 12 && (pose === "dash" || pose === "strike")) for (const k of [2, 1]) sprite(u, x - (mirror ? -1 : 1) * k * size * 0.09, y, size, pose, mirror, 0.18 / k); };
    if (move) { if (move.side === "enemy") ghost(b, right, rightPose, true); else ghost(a, left, leftPose, false); }
    const shake = () => 0;
    const whiteA = cam.hit && move && move.side === "enemy", whiteB = cam.hit && move && move.side !== "enemy";
    if (whiteA) { g.save(); g.filter = "brightness(4) saturate(0)"; }
    if (a) sprite(a, left + shake(leftPose), y + Math.sin(now * 0.003) * 1.5, size, leftPose);
    if (whiteA) g.restore();
    if (whiteB) { g.save(); g.filter = "brightness(4) saturate(0)"; }
    if (b)
      sprite(
        b,
        right + shake(rightPose),
        y + Math.sin(now * 0.003 + 1) * 1.5,
        size,
        rightPose,
        true,
      );
    if (whiteB) { g.restore(); }
    if (cam.hit) { const hx = cam.hit.x; g.save(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 5; i++) { const gr = g.createRadialGradient(hx + (i - 2) * 14, y, 0, hx + (i - 2) * 14, y, 40); gr.addColorStop(0, "rgba(220,200,190,.28)"); gr.addColorStop(1, "rgba(220,200,190,0)"); g.fillStyle = gr; g.fillRect(hx - 120, y - 50, 240, 80); } g.restore(); }
    if (move) {
      const enemy = move.side === "enemy",
        sx = enemy ? right : left,
        tx = enemy ? left : right,
        sy = y - size * 0.55,
        ty = sy;
      const allDodged = move.results?.every((r) => r.dodged),
        impact = segment(progress, 0.55, 0.8);
      g.save();
      if (["goku_ss", "vegeta_ss", "piccolo_ss"].includes(move.attacker) && move.kind !== "ultimate" && fighterFx(move, progress, sx, sy, tx, ty, size, now, enemy ? -1 : 1)) {
      } else if (move.attacker === "natsu") {
        if (progress < 0.35)
          fireFist(
            sx + (enemy ? -1 : 1) * size * 0.16,
            sy,
            size * (0.04 + (0.08 * progress) / 0.35),
            now / 1000,
            0.8,
          );
        if (move.kind === "ultimate") {
          if (progress > 0.35 && progress < 0.76) {
            if (enemy) {
              g.translate(width, 0);
              dragon(
                width - sx,
                sy,
                width - tx,
                ty,
                segment(progress, 0.35, 0.65),
                now / 1000,
              );
            } else
              dragon(sx, sy, tx, ty, segment(progress, 0.35, 0.65), now / 1000);
          }
          if (progress > 0.65 && !allDodged)
            lotus(tx, ty, segment(progress, 0.65, 1), now / 1000);
        } else if (progress > 0.35 && progress < 0.8)
          fireFist(
            sx + (enemy ? -1 : 1) * size * 0.3,
            sy,
            size * 0.12,
            now / 1000,
            Math.sin(progress * Math.PI),
          );
      } else if (move.kind === "ultimate") {
        if (progress < 0.45) {
          g.globalCompositeOperation = "lighter";
          glow(
            sx,
            sy,
            size * (0.03 + 0.2 * segment(progress, 0, 0.45)),
            "80,156,255",
            1,
          );
        } else {
          const reach = out(segment(progress, 0.45, 0.65)),
            end = sx + (tx - sx) * reach;
          g.globalCompositeOperation = "lighter";
          g.strokeStyle = "#3b83ff88";
          g.lineWidth = size * 0.13;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(sx, sy);
          g.lineTo(end, ty);
          g.stroke();
          g.strokeStyle = "#d9f9ff";
          g.lineWidth = size * 0.05;
          g.stroke();
          glow(
            end,
            ty,
            size * 0.19,
            "70,146,255",
            1 - segment(progress, 0.85, 1),
          );
        }
      } else if (progress > 0.4 && progress < 0.85) {
        g.globalCompositeOperation = "lighter";
        glow(
          tx,
          ty,
          size * 0.18,
          "142,193,255",
          Math.sin(segment(progress, 0.4, 0.85) * Math.PI),
        );
      }
      g.restore();
      if (impact > 0 && progress < 0.95) {
        g.save();
        g.textAlign = "center";
        const pop = 1 + (1 - Math.min(1, impact * 4)) * 0.8;
        g.translate(tx, y - size * 0.86 - impact * 26); g.scale(pop, pop); g.translate(-tx, -(y - size * 0.86 - impact * 26));
        g.font = "900 " + Math.max(30, size * 0.22) + "px Teko, Barlow, Arial";
        g.lineWidth = 6; g.strokeStyle = "#000"; g.strokeText(allDodged ? "DODGE" : move.damage.toLocaleString(), tx, y - size * 0.86 - impact * 26);
        g.shadowColor = "#000";
        g.shadowBlur = 15;
        g.fillStyle = allDodged ? "#b5e8ff" : "#ffdfb2";
        g.fillText(
          allDodged ? "DODGE" : move.damage.toLocaleString(),
          tx,
          y - size * 0.86 - impact * 26,
        );
        g.restore();
      }
      if (cam.flash > 0) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = "rgba(255,255,255," + cam.flash + ")"; g.fillRect(0, 0, width, height); }
      if (progress >= 1) {
        const resolve = animation.resolve;
        animation = null;
        resolve();
      }
    }
  }
  requestAnimationFrame(frame);
  return {
    ready,
    kaioken() {},
    play(event) {
      if (animation) animation.resolve();
      return new Promise((resolve) => {
        animation = {
          event,
          start: performance.now(),
          duration:
            event.kind === "ultimate"
              ? 3.6
              : event.kind === "special"
                ? 1.75
                : 1.25,
          resolve,
        };
      });
    },
    cancel() {
      if (animation) {
        animation.resolve();
        animation = null;
      }
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      this.cancel();
    },
  };
}
