export const GRID = 20;

export type Vec = { x: number; y: number };

export type Status = "menu" | "playing" | "paused" | "over";

export type DifficultyId = "easy" | "normal" | "hard";

export type DeathCause = "wall" | "self" | "rock" | "win";

export interface Difficulty {
  id: DifficultyId;
  label: string;
  hint: string;
  baseTick: number;
  wrap: boolean;
  rocks: number;
  accent: string;
}

export const DIFFICULTIES: Record<DifficultyId, Difficulty> = {
  easy: {
    id: "easy",
    label: "Легко",
    hint: "Сквозные стены",
    baseTick: 170,
    wrap: true,
    rocks: 0,
    accent: "#5fe3a1",
  },
  normal: {
    id: "normal",
    label: "Средне",
    hint: "Стены смертельны",
    baseTick: 122,
    wrap: false,
    rocks: 0,
    accent: "#ffbe5c",
  },
  hard: {
    id: "hard",
    label: "Хард",
    hint: "Стены + камни",
    baseTick: 88,
    wrap: false,
    rocks: 7,
    accent: "#ff6b5e",
  },
};

export const DIFF_ORDER: DifficultyId[] = ["easy", "normal", "hard"];

export const APPLE_POINTS = 10;
export const GOLDEN_POINTS = 30;
export const GOLDEN_EVERY = 4;
export const GOLDEN_TTL = 5200;
export const MIN_TICK_FACTOR = 0.55;
export const SPEEDUP_PER_FOOD = 0.965;

export const COLORS = {
  boardBg: "#0a2019",
  gridLine: "rgba(159,245,196,0.04)",
  headHi: "#b8f8d2",
  head: "#8df0b6",
  tail: "#1e6e49",
  appleHi: "#ffe0a3",
  apple: "#ff9e3d",
  appleGlow: "rgba(255,190,92,0.75)",
  goldenHi: "#fff3c4",
  golden: "#ffcf4d",
  goldenGlow: "rgba(255,215,110,0.9)",
  rock: "#16332b",
  rockEdge: "#2c5548",
  rockLight: "rgba(233,245,238,0.08)",
  flashDeath: "255,107,94",
  leaf: "#5fe3a1",
};

export const STORAGE = {
  best: (d: DifficultyId) => `snake.best.${d}`,
  diff: "snake.difficulty",
  muted: "snake.muted",
};

export const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
} as const;

export type DirName = keyof typeof DIRS;
