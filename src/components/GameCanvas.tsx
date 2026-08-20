import { useEffect, useRef, type MutableRefObject } from "react";
import { APPLE_POINTS, COLORS, GOLDEN_POINTS, GRID, type Vec } from "../game/constants";
import type { GameEvent, SimState } from "../game/useSnakeGame";

interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; size: number; color: string;
}
interface Popup {
  x: number; y: number; text: string; life: number; maxLife: number; color: string; big: boolean;
}
interface LocalFx {
  particles: Particle[];
  popups: Popup[];
  last: number;
  size: number;
  dpr: number;
}

const hexRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: string, b: string, t: number) => {
  const A = hexRgb(a);
  const B = hexRgb(b);
  const r = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return `rgb(${r[0]},${r[1]},${r[2]})`;
};
const smooth = (t: number) => t * t * (3 - 2 * t);

function burst(fx: LocalFx, cx: number, cy: number, colors: string[], n: number, speed: number) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.75);
    fx.particles.push({
      x: cx, y: cy,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.25,
      life: 1, maxLife: 0.55 + Math.random() * 0.5,
      size: 2 + Math.random() * 3.4,
      color: colors[(Math.random() * colors.length) | 0],
    });
  }
  if (fx.particles.length > 260) fx.particles.splice(0, fx.particles.length - 260);
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function handleEvent(fx: LocalFx, ev: GameEvent, cell: number, size: number) {
  const px = (x: number) => (x + 0.5) * cell;
  switch (ev.type) {
    case "eat":
      burst(fx, px(ev.x), px(ev.y), ["#5fe3a1", "#9ff5c4", "#ffbe5c"], 12, 130);
      fx.popups.push({ x: px(ev.x), y: px(ev.y) - cell * 0.4, text: `+${APPLE_POINTS}`, life: 1, maxLife: 1, color: "#9ff5c4", big: false });
      break;
    case "golden":
      burst(fx, px(ev.x), px(ev.y), ["#ffd98e", "#ffcf4d", "#fff3c4", "#5fe3a1"], 20, 190);
      fx.popups.push({ x: px(ev.x), y: px(ev.y) - cell * 0.4, text: `+${GOLDEN_POINTS}`, life: 1.2, maxLife: 1.2, color: "#ffd98e", big: true });
      break;
    case "goldenGone":
      burst(fx, px(ev.x), px(ev.y), ["#8fb3a6", "#5d8274"], 6, 60);
      break;
    case "die":
      burst(fx, px(ev.x), px(ev.y), ["#ff6b5e", "#ff9d94", "#ffd98e"], 26, 220);
      break;
    case "record":
      for (let i = 0; i < 3; i++) {
        burst(fx, size * (0.25 + Math.random() * 0.5), size * (0.2 + Math.random() * 0.35), ["#ffd98e", "#ffcf4d", "#9ff5c4", "#fff3c4"], 18, 210);
      }
      fx.popups.push({ x: size / 2, y: size * 0.3, text: "РЕКОРД!", life: 1.6, maxLife: 1.6, color: "#ffd98e", big: true });
      break;
    case "win":
      for (let i = 0; i < 5; i++) {
        burst(fx, size * Math.random(), size * Math.random(), ["#5fe3a1", "#ffd98e", "#9ff5c4"], 20, 230);
      }
      break;
  }
}

function drawWorld(ctx: CanvasRenderingContext2D, fx: LocalFx, sim: SimState, now: number, dt: number) {
  const size = fx.size;
  const cell = size / GRID;
  ctx.setTransform(fx.dpr, 0, 0, fx.dpr, 0, 0);

  /* events → fx */
  if (sim.events.length) {
    for (const ev of sim.events) handleEvent(fx, ev, cell, size);
    sim.events.length = 0;
  }

  /* board background */
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = COLORS.boardBg;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = COLORS.gridLine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 1; i < GRID; i++) {
    ctx.moveTo(i * cell + 0.5, 0);
    ctx.lineTo(i * cell + 0.5, size);
    ctx.moveTo(0, i * cell + 0.5);
    ctx.lineTo(size, i * cell + 0.5);
  }
  ctx.stroke();

  /* shake */
  if (sim.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * sim.shake, (Math.random() - 0.5) * sim.shake);
    sim.shake *= Math.exp(-dt * 7);
  } else sim.shake = 0;

  /* rocks */
  for (const r of sim.rocks) {
    const x = r.x * cell + cell * 0.08;
    const y = r.y * cell + cell * 0.08;
    const w = cell * 0.84;
    roundedRect(ctx, x, y, w, w, cell * 0.22);
    ctx.fillStyle = COLORS.rock;
    ctx.fill();
    ctx.strokeStyle = COLORS.rockEdge;
    ctx.lineWidth = Math.max(1, cell * 0.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y + w * 0.32);
    ctx.lineTo(x + w * 0.5, y + w * 0.18);
    ctx.strokeStyle = COLORS.rockLight;
    ctx.lineWidth = Math.max(1, cell * 0.06);
    ctx.stroke();
  }

  /* danger border hint when head nears the wall */
  const headCell = sim.snake[0];
  const nearWall = headCell && (headCell.x <= 0 || headCell.y <= 0 || headCell.x >= GRID - 1 || headCell.y >= GRID - 1);
  if (nearWall && sim.status === "playing" && !sim.wrap) {
    roundedRect(ctx, 1.5, 1.5, size - 3, size - 3, 6);
    ctx.strokeStyle = "rgba(255,107,94,0.22)";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  /* apple */
  if (sim.food) {
    const ax = (sim.food.x + 0.5) * cell;
    const ay = (sim.food.y + 0.5) * cell;
    const pulse = 1 + 0.09 * Math.sin(now / 260);
    const r = cell * 0.3 * pulse;
    ctx.save();
    ctx.shadowColor = COLORS.appleGlow;
    ctx.shadowBlur = cell * 0.6;
    const g = ctx.createRadialGradient(ax - r * 0.35, ay - r * 0.4, r * 0.15, ax, ay, r * 1.15);
    g.addColorStop(0, COLORS.appleHi);
    g.addColorStop(1, COLORS.apple);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ax, ay, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    /* stem + leaf */
    ctx.strokeStyle = "#8a5a2b";
    ctx.lineWidth = Math.max(1.5, cell * 0.06);
    ctx.beginPath();
    ctx.moveTo(ax, ay - r * 0.9);
    ctx.lineTo(ax + r * 0.12, ay - r * 1.35);
    ctx.stroke();
    ctx.fillStyle = COLORS.leaf;
    ctx.save();
    ctx.translate(ax + r * 0.42, ay - r * 1.22);
    ctx.rotate(-0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.42, r * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* golden apple */
  if (sim.golden) {
    const gx = (sim.golden.pos.x + 0.5) * cell;
    const gy = (sim.golden.pos.y + 0.5) * cell;
    const left = sim.golden.until - now;
    const blink = left < 1600 ? 0.4 + 0.6 * Math.abs(Math.sin(now / 90)) : 1;
    const r = cell * 0.33 * (1 + 0.1 * Math.sin(now / 180));
    ctx.save();
    ctx.globalAlpha = blink;
    ctx.shadowColor = COLORS.goldenGlow;
    ctx.shadowBlur = cell * 0.9;
    const g = ctx.createRadialGradient(gx - r * 0.35, gy - r * 0.4, r * 0.12, gx, gy, r * 1.15);
    g.addColorStop(0, COLORS.goldenHi);
    g.addColorStop(1, COLORS.golden);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(gx, gy, r, 0, Math.PI * 2);
    ctx.fill();
    /* sparkles */
    ctx.fillStyle = "#fff3c4";
    for (let j = 0; j < 4; j++) {
      const a = now / 620 + (j * Math.PI) / 2;
      const sx = gx + Math.cos(a) * r * 1.7;
      const sy = gy + Math.sin(a) * r * 1.7;
      const ss = cell * 0.09;
      ctx.beginPath();
      ctx.moveTo(sx, sy - ss);
      ctx.lineTo(sx + ss * 0.6, sy);
      ctx.lineTo(sx, sy + ss);
      ctx.lineTo(sx - ss * 0.6, sy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  /* snake (interpolated) */
  const t = sim.status === "playing" ? Math.min(1, Math.max(0, sim.acc / sim.tickMs)) : 1;
  const pts: Vec[] = sim.snake.map((p, i) => {
    const q = sim.prev[i] ?? p;
    if (Math.abs(p.x - q.x) + Math.abs(p.y - q.y) > 1) return { x: (p.x + 0.5) * cell, y: (p.y + 0.5) * cell };
    return {
      x: (q.x + (p.x - q.x) * t + 0.5) * cell,
      y: (q.y + (p.y - q.y) * t + 0.5) * cell,
    };
  });
  const n = pts.length;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let i = n - 1; i > 0; i--) {
    /* skip the segment crossing the board when the snake wraps through walls */
    if (Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y) > cell * 1.6) continue;
    const k = n === 1 ? 1 : 1 - i / (n - 1);
    const e = smooth(k);
    ctx.strokeStyle = mix(COLORS.tail, COLORS.head, e);
    ctx.lineWidth = cell * (0.42 + 0.3 * e);
    if (k > 0.6) {
      ctx.shadowColor = "rgba(95,227,161,0.5)";
      ctx.shadowBlur = cell * 0.5;
    } else {
      ctx.shadowBlur = 0;
    }
    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[i - 1].x, pts[i - 1].y);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;

  /* head */
  if (n > 0) {
    const hp = pts[0];
    const ref = pts[1] ?? { x: hp.x - sim.dir.x * cell, y: hp.y - sim.dir.y * cell };
    let dx = hp.x - ref.x;
    let dy = hp.y - ref.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const hr = cell * 0.38;
    ctx.save();
    ctx.shadowColor = "rgba(141,240,182,0.85)";
    ctx.shadowBlur = cell * 0.7;
    const hg = ctx.createRadialGradient(hp.x - dx * hr * 0.3, hp.y - dy * hr * 0.3, hr * 0.2, hp.x, hp.y, hr * 1.1);
    hg.addColorStop(0, COLORS.headHi);
    hg.addColorStop(1, COLORS.head);
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(hp.x, hp.y, hr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    /* eyes */
    const ex = -dy;
    const ey = dx;
    const dead = sim.status === "over";
    for (const s of [-1, 1]) {
      const cx = hp.x + dx * hr * 0.32 + ex * s * hr * 0.45;
      const cy = hp.y + dy * hr * 0.32 + ey * s * hr * 0.45;
      if (dead) {
        ctx.strokeStyle = "#0e3b29";
        ctx.lineWidth = Math.max(1.5, cell * 0.06);
        const d = cell * 0.09;
        ctx.beginPath();
        ctx.moveTo(cx - d, cy - d);
        ctx.lineTo(cx + d, cy + d);
        ctx.moveTo(cx + d, cy - d);
        ctx.lineTo(cx - d, cy + d);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#f4fbf6";
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.115, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0e3b29";
        ctx.beginPath();
        ctx.arc(cx + dx * cell * 0.045, cy + dy * cell * 0.045, cell * 0.058, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* particles */
  for (let i = fx.particles.length - 1; i >= 0; i--) {
    const p = fx.particles[i];
    p.life -= dt / p.maxLife;
    if (p.life <= 0) {
      fx.particles.splice(i, 1);
      continue;
    }
    p.vy += 240 * dt;
    p.vx *= 0.985;
    p.vy *= 0.985;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.5 + p.life * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  /* popups */
  for (let i = fx.popups.length - 1; i >= 0; i--) {
    const p = fx.popups[i];
    p.life -= dt / p.maxLife;
    if (p.life <= 0) {
      fx.popups.splice(i, 1);
      continue;
    }
    p.y -= 26 * dt;
    ctx.globalAlpha = Math.min(1, p.life * 1.6);
    ctx.font = p.big ? `${Math.round(cell * 0.5)}px "Press Start 2P"` : `${Math.round(cell * 0.34)}px "Press Start 2P"`;
    ctx.textAlign = "center";
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 8;
    ctx.fillText(p.text, p.x, p.y);
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;

  /* death flash */
  if (sim.flash > 0.01) {
    ctx.fillStyle = `rgba(${COLORS.flashDeath},${(sim.flash * 0.26).toFixed(3)})`;
    ctx.fillRect(-20, -20, size + 40, size + 40);
    sim.flash *= Math.exp(-dt * 5.5);
  } else sim.flash = 0;
}

export default function GameCanvas({ simRef }: { simRef: MutableRefObject<SimState> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<LocalFx>({ particles: [], popups: [], last: performance.now(), size: 320, dpr: 1 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const fx = fxRef.current;

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      fx.size = Math.max(180, Math.min(r.width, r.height));
      fx.dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(fx.size * fx.dpr);
      canvas.height = Math.round(fx.size * fx.dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(50, now - fx.last) / 1000;
      fx.last = now;
      drawWorld(ctx, fx, simRef.current, now, dt);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [simRef]);

  return (
    <div ref={wrapRef} className="board-scan relative aspect-square w-full overflow-hidden rounded-xl bg-pine-850">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
