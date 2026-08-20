import { useMemo, useRef, type CSSProperties } from "react";
import { DIRS, type DirName } from "./game/constants";
import { sfx } from "./game/audio";
import { useSnakeGame } from "./game/useSnakeGame";
import GameCanvas from "./components/GameCanvas";
import Dpad from "./components/Dpad";
import Sidebar from "./components/Sidebar";
import { GameOverOverlay, MenuOverlay, PauseOverlay } from "./components/Overlays";
import { IconCrown, IconPause, IconPlay, IconSoundOff, IconSoundOn, KeyCap, SnakeMark } from "./components/icons";

interface Firefly {
  left: number;
  top: number;
  size: number;
  dur: number;
  delay: number;
  color: string;
}

export default function App() {
  const game = useSnakeGame();
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  const fireflies = useMemo<Firefly[]>(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 2 + Math.random() * 3,
        dur: 7 + Math.random() * 9,
        delay: -Math.random() * 12,
        color: i % 3 === 0 ? "rgba(255,190,92,0.85)" : "rgba(95,227,161,0.8)",
      })),
    [],
  );

  const steer = (name: DirName) => game.steer(DIRS[name]);
  const beating = game.best > 0 && game.score > game.best;
  const { status } = game;

  return (
    <div
      className="flex min-h-screen flex-col overflow-x-hidden"
      onPointerDown={() => sfx.unlock()}
    >
      {/* ambient background */}
      <div className="scene-bg" aria-hidden />
      <div className="scene-grid" aria-hidden />
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        {fireflies.map((f, i) => (
          <span
            key={i}
            className="firefly"
            style={{
              left: `${f.left}%`,
              top: `${f.top}%`,
              width: f.size,
              height: f.size,
              background: f.color,
              boxShadow: `0 0 ${f.size * 3}px ${f.color}`,
              "--dur": `${f.dur}s`,
              "--delay": `${f.delay}s`,
            } as CSSProperties}
          />
        ))}
      </div>
      <div className="scene-vignette" aria-hidden />

      {/* header */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-5 sm:px-6">
        <div className="flex items-center gap-3">
          <SnakeMark className="h-10 w-10" />
          <div className="leading-tight">
            <div className="font-pixel pixel-shadow text-[11px] text-mint-300">ЗМЕЙКА</div>
            <div className="mt-1 text-[9px] font-semibold uppercase tracking-[0.32em] text-faint">
              неоновая аркада
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          {(status === "playing" || status === "paused") && (
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] sm:flex ${
                status === "playing"
                  ? "border-mint-700/60 bg-mint-400/10 text-mint-300"
                  : "border-gold-600/50 bg-gold-400/10 text-gold-300"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  status === "playing" ? "animate-pulse bg-mint-400" : "bg-gold-400"
                }`}
              />
              {status === "playing" ? "в игре" : "пауза"}
            </span>
          )}
          <button
            onClick={game.toggleMute}
            aria-label={game.muted ? "Включить звук" : "Выключить звук"}
            aria-pressed={game.muted}
            className="rounded-lg border border-line bg-pine-800/70 p-2.5 text-dim transition-colors hover:border-mint-700 hover:text-mint-300"
          >
            {game.muted ? <IconSoundOff className="h-4 w-4" /> : <IconSoundOn className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* main */}
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pb-8 pt-5 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="flex flex-col items-center">
            {/* HUD */}
            <div className="mb-3 flex w-full max-w-[640px] items-end justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-faint">
                  Счёт
                </div>
                <div className="font-pixel text-[26px] leading-tight text-mint-300 sm:text-3xl">
                  <span key={game.score} className="anim-pop inline-block tabular-nums">
                    {game.score}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="hidden flex-col items-end leading-tight min-[420px]:flex">
                  <span className="text-[9px] uppercase tracking-[0.2em] text-faint">Скорость</span>
                  <span className="font-pixel text-[11px] text-mint-300">
                    ×{game.speedMult.toFixed(2)}
                  </span>
                </div>
                <div className="hidden flex-col items-end leading-tight min-[420px]:flex">
                  <span className="text-[9px] uppercase tracking-[0.2em] text-faint">Длина</span>
                  <span className="font-pixel text-[11px] text-mint-300">{game.length}</span>
                </div>
                <div
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 transition-colors ${
                    beating
                      ? "border-gold-600/70 bg-gold-400/10"
                      : "border-line bg-pine-800/60"
                  }`}
                  title="Рекорд для выбранной сложности"
                >
                  <IconCrown
                    className={`h-4 w-4 ${beating ? "anim-wiggle text-gold-300" : "text-gold-400/75"}`}
                  />
                  <div className="flex flex-col leading-tight">
                    <span className="text-[9px] uppercase tracking-[0.18em] text-faint">Рекорд</span>
                    <span className="font-pixel text-[11px] text-gold-300">{game.best}</span>
                  </div>
                </div>
                {(status === "playing" || status === "paused") && (
                  <button
                    onClick={game.togglePause}
                    aria-label={status === "playing" ? "Пауза" : "Продолжить"}
                    className="rounded-lg border border-line bg-pine-800/70 p-2.5 text-dim transition-colors hover:border-mint-700 hover:text-mint-300"
                  >
                    {status === "playing" ? (
                      <IconPause className="h-4 w-4" />
                    ) : (
                      <IconPlay className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* board */}
            <div
              className={`board-frame relative w-full max-w-[640px] rounded-[18px] border border-line bg-pine-900 p-2 sm:p-2.5 ${
                status === "playing" ? "is-playing" : ""
              } ${status === "over" ? "is-over" : ""}`}
              style={{ touchAction: "none" }}
              onTouchStart={(e) => {
                sfx.unlock();
                const t = e.touches[0];
                touchRef.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchMove={(e) => {
                const s = touchRef.current;
                if (!s) return;
                const t = e.touches[0];
                const dx = t.clientX - s.x;
                const dy = t.clientY - s.y;
                if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
                if (Math.abs(dx) > Math.abs(dy)) {
                  game.steer(dx > 0 ? DIRS.right : DIRS.left);
                } else {
                  game.steer(dy > 0 ? DIRS.down : DIRS.up);
                }
                touchRef.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchEnd={() => {
                touchRef.current = null;
              }}
            >
              {/* corner brackets */}
              <span className="pointer-events-none absolute left-1.5 top-1.5 h-3.5 w-3.5 rounded-tl border-l-2 border-t-2 border-mint-400/50" />
              <span className="pointer-events-none absolute right-1.5 top-1.5 h-3.5 w-3.5 rounded-tr border-r-2 border-t-2 border-mint-400/50" />
              <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-3.5 w-3.5 rounded-bl border-b-2 border-l-2 border-mint-400/50" />
              <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-3.5 w-3.5 rounded-br border-b-2 border-r-2 border-mint-400/50" />

              <div className="relative">
                <GameCanvas simRef={game.simRef} />
                {status === "menu" && (
                  <MenuOverlay
                    difficulty={game.difficulty}
                    best={game.best}
                    onDifficulty={game.setDifficulty}
                    onStart={game.start}
                  />
                )}
                {status === "paused" && (
                  <PauseOverlay
                    onResume={game.togglePause}
                    onRestart={game.restart}
                    onMenu={game.toMenu}
                  />
                )}
                {status === "over" && (
                  <GameOverOverlay
                    score={game.score}
                    best={game.best}
                    isNewRecord={game.isNewRecord}
                    cause={game.cause}
                    length={game.length}
                    onRestart={game.restart}
                    onMenu={game.toMenu}
                  />
                )}
              </div>
            </div>

            {/* touch controls + hints */}
            <div className="mt-4 flex w-full flex-col items-center gap-3">
              <Dpad status={status} onSteer={steer} onPauseToggle={game.togglePause} />
              <p className="hint-keys items-center gap-1.5 text-[11px] text-faint">
                <KeyCap>← ↑ ↓ →</KeyCap>
                <span>/</span>
                <KeyCap>WASD</KeyCap>
                <span>движение</span>
                <span>·</span>
                <KeyCap>Space</KeyCap>
                <span>пауза</span>
                <span>·</span>
                <KeyCap>R</KeyCap>
                <span>заново</span>
              </p>
              <p className="hint-touch text-[11px] text-faint">
                Свайпай по полю или жми кнопки, чтобы повернуть
              </p>
            </div>
          </div>

          <Sidebar difficulty={game.difficulty} session={game.session} />
        </div>
      </main>

      {/* footer */}
      <footer className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-2 border-t border-line/60 pt-4 text-[11px] text-faint sm:flex-row">
          <span className="flex items-center gap-2">
            <SnakeMark className="h-5 w-5" />
            Змейка · аркадный протокол v2.1
          </span>
          <span>Рекорды хранятся локально в твоём браузере · {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}
