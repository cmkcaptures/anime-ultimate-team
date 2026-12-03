import { ROSTER } from "./engine.js?v=next3";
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
    if (now - previous < 30) return;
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
    if (move) {
      const enemy = move.side === "enemy",
        source = enemy ? rx : lx,
        dest = enemy ? lx : rx,
        sign = enemy ? -1 : 1;
      const rush =
        move.kind === "ultimate"
          ? out(segment(progress, 0.35, 0.6)) - out(segment(progress, 0.82, 1))
          : out(segment(progress, 0, 0.38)) - out(segment(progress, 0.65, 1));
      const offset = Math.abs(dest - source) * 0.4 * rush * sign;
      const pose =
        move.kind === "ultimate"
          ? progress < 0.35
            ? "charge"
            : "ult"
          : move.kind === "special"
            ? progress < 0.3 ? "windup" : "blast"
            : progress < 0.2 ? "dash" : progress < 0.35 ? "windup" : "strike";
      const landed = !move.results?.every((r) => r.dodged), hurt = landed && progress > 0.55 && progress < 0.85 ? "hurt" : 0;
      if (enemy) {
        right += offset;
        rightPose = pose;
        leftPose = hurt;
        left -= Math.sin(segment(progress, 0.5, 1) * Math.PI) * 12;
      } else {
        left += offset;
        leftPose = pose;
        rightPose = hurt;
        right += Math.sin(segment(progress, 0.5, 1) * Math.PI) * 12;
      }
      if (move.attacker === "natsu" && !move.transformed) {
        if (enemy) rightPose = progress < 0.35 ? 0 : progress < 0.6 ? 1 : 2;
        else leftPose = progress < 0.35 ? 0 : progress < 0.6 ? 1 : 2;
      }
    }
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
    if (a) sprite(a, left, y + Math.sin(now * 0.003) * 1.5, size, leftPose);
    if (b)
      sprite(
        b,
        right,
        y + Math.sin(now * 0.003 + 1) * 1.5,
        size,
        rightPose,
        true,
      );
    if (move) {
      const enemy = move.side === "enemy",
        sx = enemy ? right : left,
        tx = enemy ? left : right,
        sy = y - size * 0.55,
        ty = sy;
      const allDodged = move.results?.every((r) => r.dodged),
        impact = segment(progress, 0.55, 0.8);
      g.save();
      if (move.attacker === "natsu") {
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
        g.font = "800 " + Math.max(20, size * 0.15) + "px Barlow,Arial";
        g.shadowColor = "#000";
        g.shadowBlur = 15;
        g.fillStyle = allDodged ? "#b5e8ff" : "#ffdfb2";
        g.fillText(
          allDodged ? "DODGE" : move.damage.toLocaleString(),
          tx,
          y - size * 0.86 - impact * 16,
        );
        g.restore();
      }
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
                ? 1.45
                : 1.05,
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
