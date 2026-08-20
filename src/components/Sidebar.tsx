import type { ReactNode } from "react";
import { DIFFICULTIES, type DifficultyId } from "../game/constants";
import type { SessionStats } from "../game/useSnakeGame";
import { IconApple, IconRock, IconStar, KeyCap } from "./icons";

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-pine-800/55 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-faint">
        <span className="inline-block h-2 w-2 rounded-[3px] bg-mint-400/80" />
        {title}
      </h3>
      {children}
    </section>
  );
}

export default function Sidebar({
  difficulty,
  session,
}: {
  difficulty: DifficultyId;
  session: SessionStats;
}) {
  const diff = DIFFICULTIES[difficulty];
  return (
    <aside className="flex flex-col gap-4">
      <Panel title="Управление">
        <ul className="flex flex-col gap-2.5 text-xs text-dim">
          <li className="flex items-center justify-between gap-2">
            <span>Движение</span>
            <span className="flex items-center gap-1">
              <KeyCap>↑↓←→</KeyCap>
              <KeyCap>WASD</KeyCap>
            </span>
          </li>
          <li className="flex items-center justify-between gap-2">
            <span>Пауза</span>
            <span className="flex items-center gap-1">
              <KeyCap>Space</KeyCap>
              <KeyCap>Esc</KeyCap>
            </span>
          </li>
          <li className="flex items-center justify-between gap-2">
            <span>Рестарт</span>
            <KeyCap>R</KeyCap>
          </li>
          <li className="flex items-center justify-between gap-2">
            <span>Звук вкл/выкл</span>
            <KeyCap>M</KeyCap>
          </li>
        </ul>
      </Panel>

      <Panel title="Правила">
        <ul className="flex flex-col gap-3 text-xs text-dim">
          <li className="flex items-start gap-2.5">
            <IconApple className="mt-0.5 h-4.5 w-4.5 shrink-0" />
            <span>
              Яблоко — <b className="text-mint-300">+10 очков</b> и один сегмент роста. Каждые 4
              яблока скорость чуть выше.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <IconStar className="mt-0.5 h-4.5 w-4.5 shrink-0" />
            <span>
              Золотое яблоко — <b className="text-gold-300">+30 очков</b>, но исчезает через
              ~5 секунд.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <IconRock className="mt-0.5 h-4.5 w-4.5 shrink-0" />
            <span>
              Камни — только на уровне <b className="text-coral-300">«Хард»</b>. Столкновение
              смертельно.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span
              className="mt-1 inline-block h-3 w-3 shrink-0 rounded-[3px] border-2"
              style={{ borderColor: diff.accent }}
            />
            <span>
              Сейчас: <b style={{ color: diff.accent }}>{diff.label}</b> — {diff.wrap
                ? "стены сквозные, змейка выходит с другой стороны."
                : "удар о стену заканчивает игру."}
            </span>
          </li>
        </ul>
      </Panel>

      <Panel title="Сессия">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-pine-950/50 px-1 py-2.5">
            <div className="font-pixel text-sm text-mint-300">{session.plays}</div>
            <div className="mt-1 text-[10px] uppercase tracking-wider text-faint">Игр</div>
          </div>
          <div className="rounded-lg bg-pine-950/50 px-1 py-2.5">
            <div className="font-pixel text-sm text-mint-300">{session.apples}</div>
            <div className="mt-1 text-[10px] uppercase tracking-wider text-faint">Яблок</div>
          </div>
          <div className="rounded-lg bg-pine-950/50 px-1 py-2.5">
            <div className="font-pixel text-sm text-gold-300">{session.bestRun}</div>
            <div className="mt-1 text-[10px] uppercase tracking-wider text-faint">Лучший</div>
          </div>
        </div>
      </Panel>
    </aside>
  );
}
