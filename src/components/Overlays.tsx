import type { ReactNode } from "react";
import { DIFFICULTIES, DIFF_ORDER, type DeathCause, type DifficultyId } from "../game/constants";
import { IconCrown, IconHome, IconPause, IconPlay, IconRestart, KeyCap, SnakeMark } from "./icons";

function ArcadeButton({
  children,
  onClick,
  variant = "primary",
  autoFocus,
}: {
  children: ReactNode;
  onClick: () => void;
  variant?: "primary" | "gold" | "ghost";
  autoFocus?: boolean;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-pixel text-[10px] tracking-wide transition-colors";
  const styles =
    variant === "primary"
      ? "btn-arcade bg-mint-400 text-pine-950 hover:bg-mint-300"
      : variant === "gold"
        ? "btn-arcade btn-gold bg-gold-400 text-pine-950 hover:bg-gold-300"
        : "border border-line bg-pine-800/70 text-dim hover:border-mint-700 hover:text-mint-300";
  return (
    <button autoFocus={autoFocus} onClick={onClick} className={`${base} ${styles}`}>
      {children}
    </button>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto rounded-xl bg-pine-950/88 backdrop-blur-[3px]">
      <div className="anim-rise flex w-full max-w-sm flex-col items-center gap-4 px-5 py-6 text-center">
        {children}
      </div>
    </div>
  );
}

/* ================= MENU ================= */
export function MenuOverlay({
  difficulty,
  best,
  onDifficulty,
  onStart,
}: {
  difficulty: DifficultyId;
  best: number;
  onDifficulty: (d: DifficultyId) => void;
  onStart: () => void;
}) {
  return (
    <Shell>
      <SnakeMark className="anim-float h-14 w-14" />
      <div>
        <h1 className="font-pixel pixel-shadow text-[24px] leading-snug text-mint-400 sm:text-[28px]">
          ЗМЕЙКА
        </h1>
        <p className="mt-2 text-sm text-dim">
          Собирай яблоки, расти — и не врезайся в собственный хвост.
        </p>
      </div>

      <div className="w-full">
        <div className="mb-1.5 flex items-baseline justify-between">
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-faint">
            Сложность
          </span>
          <span className="text-[10px] text-faint">{DIFFICULTIES[difficulty].hint}</span>
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-pine-950/60 p-1" role="radiogroup" aria-label="Сложность">
          {DIFF_ORDER.map((id) => {
            const d = DIFFICULTIES[id];
            const active = id === difficulty;
            return (
              <button
                key={id}
                role="radio"
                aria-checked={active}
                onClick={() => onDifficulty(id)}
                className={`rounded-md px-2 py-2 transition-all duration-150 ${
                  active
                    ? "bg-mint-400 text-pine-950 shadow-[0_2px_0_0_#0e3b29]"
                    : "text-dim hover:bg-pine-800 hover:text-ink"
                }`}
              >
                <span className="block text-xs font-bold">{d.label}</span>
                <span className={`block text-[10px] ${active ? "text-pine-950/70" : "text-faint"}`}>
                  {d.baseTick} мс
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-dim">
        <IconCrown className={`h-4 w-4 ${best > 0 ? "text-gold-400" : "text-faint"}`} />
        {best > 0 ? (
          <span>
            Рекорд на этом уровне:{" "}
            <span className="font-pixel text-[11px] text-gold-300">{best}</span>
          </span>
        ) : (
          <span>Рекорда пока нет — установи первый!</span>
        )}
      </div>

      <button
        onClick={onStart}
        className="btn-arcade anim-start-pulse mt-1 inline-flex items-center gap-2.5 rounded-lg bg-mint-400 px-8 py-4 font-pixel text-[11px] text-pine-950 hover:bg-mint-300"
      >
        <IconPlay className="h-3.5 w-3.5" />
        СТАРТ
      </button>
      <div className="-mt-1 text-[11px] text-faint">
        или нажми <KeyCap>Enter</KeyCap>
      </div>

      <div className="hint-keys items-center gap-1.5 border-t border-line/70 pt-3 text-[11px] text-faint">
        <KeyCap>↑</KeyCap>
        <KeyCap>↓</KeyCap>
        <KeyCap>←</KeyCap>
        <KeyCap>→</KeyCap>
        <span className="mx-0.5">/</span>
        <KeyCap>WASD</KeyCap>
        <span>— движение</span>
        <span className="mx-0.5">·</span>
        <KeyCap>Space</KeyCap>
        <span>— пауза</span>
      </div>
      <div className="hint-touch border-t border-line/70 pt-3 text-[11px] text-faint">
        Управление: свайпы по полю или кнопки под ним
      </div>
    </Shell>
  );
}

/* ================= PAUSE ================= */
export function PauseOverlay({
  onResume,
  onRestart,
  onMenu,
}: {
  onResume: () => void;
  onRestart: () => void;
  onMenu: () => void;
}) {
  return (
    <Shell>
      <span className="flex h-14 w-14 items-center justify-center rounded-xl border border-line bg-pine-800/80 text-gold-300">
        <IconPause className="h-7 w-7" />
      </span>
      <h2 className="font-pixel pixel-shadow-gold text-xl text-gold-300">ПАУЗА</h2>
      <p className="-mt-2 text-sm text-dim">Змейка замерла и ждёт команды.</p>
      <div className="mt-1 flex w-full max-w-[260px] flex-col gap-2.5">
        <ArcadeButton onClick={onResume} autoFocus>
          <IconPlay className="h-3.5 w-3.5" /> ПРОДОЛЖИТЬ
        </ArcadeButton>
        <ArcadeButton onClick={onRestart} variant="ghost">
          <IconRestart className="h-3.5 w-3.5" /> ЗАНОВО
        </ArcadeButton>
        <ArcadeButton onClick={onMenu} variant="ghost">
          <IconHome className="h-3.5 w-3.5" /> В МЕНЮ
        </ArcadeButton>
      </div>
      <div className="hint-keys items-center gap-1.5 text-[11px] text-faint">
        <KeyCap>Space</KeyCap>
        <span>— продолжить</span>
        <span className="mx-0.5">·</span>
        <KeyCap>R</KeyCap>
        <span>— заново</span>
      </div>
    </Shell>
  );
}

/* ================= GAME OVER ================= */
const CAUSE_TEXT: Record<DeathCause, string> = {
  wall: "Змейка врезалась в стену",
  self: "Змейка врезалась в собственный хвост",
  rock: "Змейка налетела на камень",
  win: "Поле заполнено полностью. Невероятно!",
};

export function GameOverOverlay({
  score,
  best,
  isNewRecord,
  cause,
  length,
  onRestart,
  onMenu,
}: {
  score: number;
  best: number;
  isNewRecord: boolean;
  cause: DeathCause | null;
  length: number;
  onRestart: () => void;
  onMenu: () => void;
}) {
  const won = cause === "win";
  return (
    <Shell>
      <h2
        className={`font-pixel text-[20px] leading-snug sm:text-2xl ${
          won ? "pixel-shadow text-mint-400" : "pixel-shadow-coral text-coral-400"
        }`}
      >
        {won ? "ПОБЕДА!" : "ИГРА ОКОНЧЕНА"}
      </h2>
      {cause && <p className="-mt-2 text-sm text-dim">{CAUSE_TEXT[cause]}</p>}

      {isNewRecord && (
        <div className="flex items-center gap-2 rounded-lg border border-gold-600/50 bg-gold-400/10 px-4 py-2">
          <IconCrown className="anim-wiggle h-5 w-5 text-gold-300" />
          <span className="anim-record font-pixel text-[11px] text-gold-300">НОВЫЙ РЕКОРД!</span>
        </div>
      )}

      <div>
        <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-faint">
          Твой счёт
        </div>
        <div className={`font-pixel text-4xl ${isNewRecord ? "text-gold-300" : "text-mint-300"}`}>
          {score}
        </div>
        <div className="mt-1.5 flex items-center justify-center gap-1.5 text-xs text-dim">
          <IconCrown className="h-3.5 w-3.5 text-gold-400/80" />
          Рекорд: <span className="font-pixel text-[10px] text-gold-300/90">{best}</span>
        </div>
      </div>

      <div className="flex items-center gap-4 text-[11px] text-faint">
        <span>
          Длина: <span className="font-bold text-dim">{length}</span>
        </span>
        <span className="h-3 w-px bg-line" />
        <span>
          Яблок: <span className="font-bold text-dim">{Math.max(0, length - 4)}</span>
        </span>
      </div>

      <div className="mt-1 flex w-full max-w-[260px] flex-col gap-2.5">
        <ArcadeButton onClick={onRestart} autoFocus>
          <IconRestart className="h-3.5 w-3.5" /> ЕЩЁ РАЗ
        </ArcadeButton>
        <ArcadeButton onClick={onMenu} variant="ghost">
          <IconHome className="h-3.5 w-3.5" /> В МЕНЮ
        </ArcadeButton>
      </div>
      <div className="hint-keys items-center gap-1.5 text-[11px] text-faint">
        <KeyCap>Enter</KeyCap>
        <span>— сыграть ещё раз</span>
      </div>
    </Shell>
  );
}
