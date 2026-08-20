import type { ReactNode } from "react";

type P = { className?: string };

export const IconPlay = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M8 5.2v13.6c0 .8.9 1.3 1.6.9l10.4-6.8c.6-.4.6-1.4 0-1.8L9.6 4.3c-.7-.4-1.6.1-1.6.9z" />
  </svg>
);

export const IconPause = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <rect x="6" y="4.5" width="4.2" height="15" rx="1.4" />
    <rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4" />
  </svg>
);

export const IconRestart = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
    <path d="M20 12a8 8 0 1 1-2.5-5.8" />
    <path d="M18 2.5v4.3h-4.3" strokeLinejoin="round" />
  </svg>
);

export const IconHome = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 11.5 12 4l8 7.5" />
    <path d="M6.5 10.5V20h11v-9.5" />
  </svg>
);

export const IconCrown = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M3.2 7.6 7.5 11l4.5-6 4.5 6 4.3-3.4-1.6 10.2c-.1.7-.7 1.2-1.4 1.2H6.2c-.7 0-1.3-.5-1.4-1.2L3.2 7.6z" />
  </svg>
);

export const IconSoundOn = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4z" fill="currentColor" stroke="none" />
    <path d="M15.5 9a4.2 4.2 0 0 1 0 6" />
    <path d="M18 6.6a8 8 0 0 1 0 10.8" />
  </svg>
);

export const IconSoundOff = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4z" fill="currentColor" stroke="none" />
    <path d="m16 9.5 5 5M21 9.5l-5 5" />
  </svg>
);

export const IconChevron = ({ className = "h-5 w-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m6 14 6-6 6 6" />
  </svg>
);

export const IconApple = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden>
    <path d="M12 7.5c-3.6-2.4-7.5.3-7.5 4.4 0 3.9 3 8.1 5.6 8.1 1 0 1.3-.5 1.9-.5s.9.5 1.9.5c2.6 0 5.6-4.2 5.6-8.1 0-4.1-3.9-6.8-7.5-4.4z" fill="#ff9e3d" />
    <path d="M12 7.5c0-2 1.2-3.2 2.8-3.5" stroke="#8a5a2b" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M13.6 5.6c.4-1.5 1.7-2.4 3.2-2.4-.2 1.6-1.4 2.7-3.2 2.4z" fill="#5fe3a1" />
  </svg>
);

export const IconStar = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="#ffcf4d" aria-hidden>
    <path d="m12 2.8 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.1l6.1-.7L12 2.8z" />
  </svg>
);

export const IconRock = ({ className = "h-4 w-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden>
    <path d="M5 18.5 7 8.8c.2-.8.8-1.3 1.6-1.3h6.8c.8 0 1.4.5 1.6 1.3l2 9.7c.2 1-.5 1.5-1.5 1.5H6.5c-1 0-1.7-.5-1.5-1.5z" fill="#16332b" stroke="#2c5548" strokeWidth="1.6" />
    <path d="m8.5 12 2.5-2.5 2.3 1.6" stroke="rgba(233,245,238,0.35)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SnakeMark = ({ className = "h-8 w-8" }: P) => (
  <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden>
    <rect width="32" height="32" rx="8" fill="#0e2620" />
    <path
      d="M8 23V12a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2a4 4 0 0 1-4 4h-6a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h9"
      stroke="#5fe3a1"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
    <circle cx="23" cy="23" r="2.6" fill="#ffbe5c" />
    <circle cx="22.2" cy="22.2" r="0.9" fill="#fff3c4" />
  </svg>
);

export const KeyCap = ({ children }: { children: ReactNode }) => (
  <kbd className="keycap">{children}</kbd>
);
