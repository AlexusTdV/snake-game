import type { DirName, Status } from "../game/constants";
import { IconChevron, IconPause, IconPlay } from "./icons";

const ROT: Record<DirName, string> = {
  up: "rotate-0",
  right: "rotate-90",
  down: "rotate-180",
  left: "-rotate-90",
};

export default function Dpad({
  status,
  onSteer,
  onPauseToggle,
}: {
  status: Status;
  onSteer: (name: DirName) => void;
  onPauseToggle: () => void;
}) {
  const btn =
    "dpad-btn flex h-14 select-none items-center justify-center rounded-xl border border-line bg-pine-800/85 text-mint-300 active:text-mint-200";
  const cell = (name: DirName, label: string) => (
    <button
      aria-label={label}
      className={btn}
      onPointerDown={(e) => {
        e.preventDefault();
        onSteer(name);
      }}
    >
      <IconChevron className={`h-6 w-6 ${ROT[name]}`} />
    </button>
  );

  return (
    <div className="dpad-zone w-52 grid-cols-3 gap-2" aria-label="Сенсорное управление">
      <span />
      {cell("up", "Вверх")}
      <span />
      {cell("left", "Влево")}
      <button
        aria-label={status === "paused" ? "Продолжить" : "Пауза"}
        className={`${btn} ${status === "paused" ? "border-gold-600/60 text-gold-300" : "text-dim"}`}
        onPointerDown={(e) => {
          e.preventDefault();
          onPauseToggle();
        }}
      >
        {status === "paused" ? <IconPlay className="h-5 w-5" /> : <IconPause className="h-5 w-5" />}
      </button>
      {cell("right", "Вправо")}
      <span />
      {cell("down", "Вниз")}
      <span />
    </div>
  );
}

