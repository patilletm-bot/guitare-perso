import type { ReactNode } from 'react';

const PATHS = {
  play: <path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z" fill="currentColor" stroke="none" />,
  pause: <><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" /><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" /></>,
  star: <path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z" />,
  starFull: <path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z" fill="currentColor" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  back: <path d="M15 5l-7 7 7 7" />,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
  down: <path d="M12 5v14M6 13l6 6 6-6" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" /></>,
  tuner: <><path d="M3.5 17a8.5 8.5 0 0 1 17 0" /><path d="M12 17l3.5-6" /><circle cx="12" cy="17" r="1.2" fill="currentColor" /></>,
  metronome: <><path d="M9 3.5h6l3.5 17h-13z" /><path d="M12 16l6.5-10M6.5 16h11" /></>,
  note: <><path d="M10 17V5l9-2v11.5" /><circle cx="7.2" cy="17" r="2.8" /><circle cx="16.2" cy="14.5" r="2.8" /></>,
  timer: <><circle cx="12" cy="13.5" r="7.5" /><path d="M12 9.5v4l2.5 2M9.5 2.8h5" /></>,
  chord: <><path d="M5 4.5h14M5 4.5v16M9.7 4.5v16M14.3 4.5v16M19 4.5v16M5 12.5h14M5 20.5h14" /><circle cx="9.7" cy="8.6" r="1.9" fill="currentColor" /><circle cx="14.3" cy="16.5" r="1.9" fill="currentColor" /></>,
  fretboard: <><path d="M2.5 7h19M2.5 12h19M2.5 17h19M7.5 5v14M16.5 5v14" /><circle cx="12" cy="12" r="2.1" fill="currentColor" /></>,
  swap: <path d="M7 4v15M3.5 7.5L7 4l3.5 3.5M17 20V5M13.5 16.5L17 20l3.5-3.5" />,
  flame: <path d="M12 3c.6 3.6 5.5 5.6 5.5 10.6a5.5 5.5 0 0 1-11 0c0-2 1-3.4 2.2-4.6.2 1.6.9 2.4 1.8 2.8C10.2 8.5 10.5 5.5 12 3z" />,
  hand: <path d="M8 12.500V6a1.5 1.5 0 0 1 3 0v5-6.500a1.5 1.5 0 0 1 3 0V11 6a1.5 1.5 0 0 1 3 0v8.500a6 6 0 0 1-6 6c-2.6 0-4-1.2-5.2-3.300L3.6 13.600a1.5 1.5 0 0 1 2.5-1.600L8 14" />,
  bolt: <path d="M13.5 2.500L5 13.500h6l-1 8 8.5-11h-6z" />,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  wave: <path d="M3 12h3l3-8 6 16 3-8h3" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
