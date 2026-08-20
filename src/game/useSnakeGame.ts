import { useCallback, useEffect, useRef, useState } from "react";
import {
  APPLE_POINTS,
  DIFFICULTIES,
  DIRS,
  GOLDEN_EVERY,
  GOLDEN_POINTS,
  GOLDEN_TTL,
  GRID,
  MIN_TICK_FACTOR,
  SPEEDUP_PER_FOOD,
  STORAGE,
  type DeathCause,
  type Difficulty,
  type DifficultyId,
  type Status,
  type Vec,
} from "./constants";
import { sfx } from "./audio";

export type GameEvent =
  | { type: "eat"; x: number; y: number }
  | { type: "golden"; x: number; y: number }
  | { type: "goldenGone"; x: number; y: number }
  | { type: "die"; x: number; y: number }
  | { type: "record" }
  | { type: "win" };

export interface SimState {
  snake: Vec[];
  prev: Vec[];
  dir: Vec;
  queue: Vec[];
  food: Vec | null;
  golden: { pos: Vec; until: number } | null;
  rocks: Vec[];
  tickMs: number;
  lastTickAt: number;
  acc: number;
  eaten: number;
  score: number;
  status: Status;
  cause: DeathCause | null;
  shake: number;
  flash: number;
  wrap: boolean;
  events: GameEvent[];
}

export interface SessionStats {
  plays: number;
  apples: number;
  bestRun: number;
}

const rand = (n: number) => Math.floor(Math.random() * n);

function findFree(sim: SimState): Vec | null {
  const occ = new Set<number>();
  sim.snake.forEach((p) => occ.add(p.y * GRID + p.x));
  sim.rocks.forEach((p) => occ.add(p.y * GRID + p.x));
  if (sim.golden) occ.add(sim.golden.pos.y * GRID + sim.golden.pos.x);
  const free: Vec[] = [];
  for (let y = 0; y < GRID; y++)
    for (let x = 0; x < GRID; x++) if (!occ.has(y * GRID + x)) free.push({ x, y });
  return free.length ? free[rand(free.length)] : null;
}

function initSim(diff: Difficulty): SimState {
  const snake: Vec[] = [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 },
  ];
  const rocks: Vec[] = [];
  const forbidden = new Set<string>();
  snake.forEach((p) => {
    for (let dx = -2; dx <= 2; dx++)
      for (let dy = -2; dy <= 2; dy++) forbidden.add(`${p.x + dx},${p.y + dy}`);
  });
  for (let x = 3; x < 15; x++) forbidden.add(`${x},10`);
  let guard = 0;
  while (rocks.length < diff.rocks && guard++ < 600) {
    const v = { x: rand(GRID), y: rand(GRID) };
    const key = `${v.x},${v.y}`;
    if (!forbidden.has(key)) {
      forbidden.add(key);
      rocks.push(v);
    }
  }
  const sim: SimState = {
    snake,
    prev: snake.map((p) => ({ ...p })),
    dir: { ...DIRS.right },
    queue: [],
    food: null,
    golden: null,
    rocks,
    tickMs: diff.baseTick,
    lastTickAt: performance.now(),
    acc: 0,
    eaten: 0,
    score: 0,
    status: "menu",
    cause: null,
    shake: 0,
    flash: 0,
    wrap: diff.wrap,
    events: [],
  };
  sim.food = findFree(sim);
  return sim;
}

function loadBest(d: DifficultyId): number {
  try {
    return Number(localStorage.getItem(STORAGE.best(d))) || 0;
  } catch {
    return 0;
  }
}

function loadDifficulty(): DifficultyId {
  try {
    const d = localStorage.getItem(STORAGE.diff) as DifficultyId | null;
    if (d && DIFFICULTIES[d]) return d;
  } catch {
    /* ignore */
  }
  return "normal";
}

export function useSnakeGame() {
  const [difficulty, setDifficultyState] = useState<DifficultyId>(loadDifficulty);
  const [status, setStatus] = useState<Status>("menu");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => loadBest(loadDifficulty()));
  const [muted, setMuted] = useState(sfx.muted);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [cause, setCause] = useState<DeathCause | null>(null);
  const [tickMs, setTickMs] = useState(DIFFICULTIES[loadDifficulty()].baseTick);
  const [length, setLength] = useState(4);
  const [session, setSession] = useState<SessionStats>({ plays: 0, apples: 0, bestRun: 0 });

  const simRef = useRef<SimState>(initSim(DIFFICULTIES[loadDifficulty()]));
  const diffRef = useRef(difficulty);

  const finalizeRun = useCallback(
    (sim: SimState, won: boolean) => {
      const d = diffRef.current;
      const prevBest = loadBest(d);
      const record = sim.score > prevBest && sim.score > 0;
      if (record) {
        try {
          localStorage.setItem(STORAGE.best(d), String(sim.score));
        } catch {
          /* ignore */
        }
        setBest(sim.score);
        setIsNewRecord(true);
        sim.events.push({ type: "record" });
        sfx.record();
      }
      setSession((s) => ({
        plays: s.plays + 1,
        apples: s.apples + sim.eaten,
        bestRun: Math.max(s.bestRun, sim.score),
      }));
      setCause(won ? "win" : sim.cause);
      setStatus("over");
      if (!won) sfx.die();
    },
    [],
  );

  const die = useCallback(
    (sim: SimState, c: DeathCause, at: Vec) => {
      sim.status = "over";
      sim.cause = c;
      sim.shake = 15;
      sim.flash = 1;
      sim.events.push({ type: "die", x: at.x, y: at.y });
      finalizeRun(sim, false);
    },
    [finalizeRun],
  );

  const step = useCallback(
    (sim: SimState, now: number) => {
      const diff = DIFFICULTIES[diffRef.current];
      while (sim.queue.length) {
        const d = sim.queue.shift() as Vec;
        const isReverse = d.x === -sim.dir.x && d.y === -sim.dir.y;
        const isSame = d.x === sim.dir.x && d.y === sim.dir.y;
        if (!isReverse && !isSame) {
          sim.dir = d;
          break;
        }
      }
      sim.prev = sim.snake.map((p) => ({ ...p }));
      const head = sim.snake[0];
      let nx = head.x + sim.dir.x;
      let ny = head.y + sim.dir.y;

      if (diff.wrap) {
        nx = (nx + GRID) % GRID;
        ny = (ny + GRID) % GRID;
      } else if (nx < 0 || ny < 0 || nx >= GRID || ny >= GRID) {
        return die(sim, "wall", { x: Math.min(GRID - 1, Math.max(0, nx)), y: Math.min(GRID - 1, Math.max(0, ny)) });
      }
      if (sim.rocks.some((r) => r.x === nx && r.y === ny)) return die(sim, "rock", { x: nx, y: ny });

      const eatsApple = !!sim.food && sim.food.x === nx && sim.food.y === ny;
      const eatsGolden = !!sim.golden && sim.golden.pos.x === nx && sim.golden.pos.y === ny;
      const grows = eatsApple || eatsGolden;

      const body = grows ? sim.snake : sim.snake.slice(0, -1);
      if (body.some((p) => p.x === nx && p.y === ny)) return die(sim, "self", { x: nx, y: ny });

      sim.snake = [{ x: nx, y: ny }, ...body];
      while (sim.prev.length < sim.snake.length) {
        sim.prev.push({ ...(sim.prev[sim.prev.length - 1] ?? sim.snake[sim.snake.length - 1]) });
      }
      sim.lastTickAt = now;

      if (eatsApple) {
        sim.eaten += 1;
        sim.score += APPLE_POINTS;
        sim.events.push({ type: "eat", x: nx, y: ny });
        sfx.eat();
        sim.food = findFree(sim);
        if (!sim.food) {
          sim.status = "over";
          sim.events.push({ type: "win" });
          return finalizeRun(sim, true);
        }
        if (sim.eaten % GOLDEN_EVERY === 0 && !sim.golden) {
          const pos = findFree(sim);
          if (pos) sim.golden = { pos, until: now + GOLDEN_TTL };
        }
        sim.tickMs = Math.max(
          diff.baseTick * MIN_TICK_FACTOR,
          diff.baseTick * Math.pow(SPEEDUP_PER_FOOD, sim.eaten),
        );
      }
      if (eatsGolden) {
        sim.eaten += 1;
        sim.score += GOLDEN_POINTS;
        sim.golden = null;
        sim.events.push({ type: "golden", x: nx, y: ny });
        sfx.golden();
      }
      if (sim.eaten > 0) {
        setScore(sim.score);
        setLength(sim.snake.length);
        setTickMs(sim.tickMs);
      }
    },
    [die, finalizeRun],
  );

  /* ------------ main loop ------------ */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const sim = simRef.current;
      const dt = Math.min(100, now - last);
      last = now;
      if (sim.status !== "playing") return;
      sim.acc += dt;
      while (sim.acc >= sim.tickMs && sim.status === "playing") {
        sim.acc -= sim.tickMs;
        step(sim, now);
      }
      if (sim.golden && now > sim.golden.until) {
        sim.events.push({ type: "goldenGone", x: sim.golden.pos.x, y: sim.golden.pos.y });
        sim.golden = null;
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [step]);

  /* ------------ actions ------------ */
  const start = useCallback(() => {
    const diff = DIFFICULTIES[diffRef.current];
    const sim = initSim(diff);
    sim.status = "playing";
    sim.lastTickAt = performance.now();
    simRef.current = sim;
    setScore(0);
    setLength(4);
    setTickMs(diff.baseTick);
    setIsNewRecord(false);
    setCause(null);
    setStatus("playing");
    sfx.start();
  }, []);

  const togglePause = useCallback(() => {
    const sim = simRef.current;
    if (sim.status === "playing") {
      sim.status = "paused";
      setStatus("paused");
      sfx.pause();
    } else if (sim.status === "paused") {
      sim.status = "playing";
      sim.acc = 0;
      setStatus("playing");
      sfx.click();
    }
  }, []);

  const toMenu = useCallback(() => {
    const sim = initSim(DIFFICULTIES[diffRef.current]);
    simRef.current = sim;
    setScore(0);
    setLength(4);
    setIsNewRecord(false);
    setCause(null);
    setStatus("menu");
    sfx.click();
  }, []);

  const setDifficulty = useCallback((d: DifficultyId) => {
    diffRef.current = d;
    setDifficultyState(d);
    setBest(loadBest(d));
    setTickMs(DIFFICULTIES[d].baseTick);
    try {
      localStorage.setItem(STORAGE.diff, d);
    } catch {
      /* ignore */
    }
    const sim = initSim(DIFFICULTIES[d]);
    simRef.current = sim;
    sfx.click();
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      sfx.setMuted(!m);
      return !m;
    });
  }, []);

  const steer = useCallback((d: Vec) => {
    const sim = simRef.current;
    if (sim.status !== "playing") return;
    if (sim.queue.length >= 3) return;
    sim.queue.push(d);
    sfx.turn();
  }, []);

  /* ------------ keyboard ------------ */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.code;
      const dirMap: Record<string, Vec> = {
        ArrowUp: DIRS.up,
        KeyW: DIRS.up,
        ArrowDown: DIRS.down,
        KeyS: DIRS.down,
        ArrowLeft: DIRS.left,
        KeyA: DIRS.left,
        ArrowRight: DIRS.right,
        KeyD: DIRS.right,
      };
      sfx.unlock();
      if (dirMap[k]) {
        e.preventDefault();
        steer(dirMap[k]);
        return;
      }
      if (k === "Space" || k === "Escape" || k === "KeyP") {
        e.preventDefault();
        const st = simRef.current.status;
        if (st === "playing" || st === "paused") togglePause();
        else if (st === "menu" && k === "Space") start();
        else if (st === "over" && k === "Space") start();
        return;
      }
      if (k === "Enter") {
        e.preventDefault();
        const st = simRef.current.status;
        if (st === "menu" || st === "over") start();
        else if (st === "paused") togglePause();
        return;
      }
      if (k === "KeyR") {
        if (simRef.current.status !== "menu") start();
        return;
      }
      if (k === "KeyM") toggleMute();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steer, togglePause, start, toggleMute]);

  /* auto-pause when tab hidden */
  useEffect(() => {
    const onHide = () => {
      if (document.hidden && simRef.current.status === "playing") togglePause();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [togglePause]);

  const speedMult = DIFFICULTIES[difficulty].baseTick / tickMs;

  return {
    simRef,
    status,
    score,
    best,
    difficulty,
    muted,
    isNewRecord,
    cause,
    speedMult,
    length,
    session,
    start,
    restart: start,
    togglePause,
    toMenu,
    setDifficulty,
    toggleMute,
    steer,
  };
}
