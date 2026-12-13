import type { ReactNode } from "react";

const glyphs: Record<string, ReactNode> = {
  start: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="1.4" fill="currentColor" />
      <rect x="13" y="3" width="8" height="8" rx="1.4" fill="currentColor" opacity=".82" />
      <rect x="3" y="13" width="8" height="8" rx="1.4" fill="currentColor" opacity=".82" />
      <rect x="13" y="13" width="8" height="8" rx="1.4" fill="currentColor" opacity=".6" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.5 15.5 4.3 4.3" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8.6a6 6 0 1 0-12 0c0 5-2 6.4-2 6.4h16s-2-1.4-2-6.4Z" />
      <path d="M10 19a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  wifi: (
    <>
      <path d="M2.8 9.3a14 14 0 0 1 18.4 0" />
      <path d="M5.8 12.6a9.4 9.4 0 0 1 12.4 0" />
      <path d="M8.9 15.9a5 5 0 0 1 6.2 0" />
      <circle cx="12" cy="19" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  volume: (
    <>
      <path d="M11 5 6.8 8.6H3.3v6.8h3.5L11 19z" />
      <path d="M15.2 9a4.3 4.3 0 0 1 0 6" />
      <path d="M18 6.4a8.3 8.3 0 0 1 0 11.2" />
    </>
  ),
  battery: (
    <>
      <rect x="2.5" y="7.5" width="16.5" height="9" rx="2.4" />
      <path d="M21.5 10.5v3" />
      <rect x="4.8" y="9.6" width="9.5" height="4.8" rx="1" fill="currentColor" stroke="none" />
    </>
  ),
  power: (
    <>
      <path d="M12 3.2v8.2" />
      <path d="M7.2 6.1a7.3 7.3 0 1 0 9.6 0" />
    </>
  ),
  restart: (
    <>
      <path d="M3.8 12a8.2 8.2 0 1 0 2.6-6" />
      <path d="M3.3 3.8v4.7h4.7" />
    </>
  ),
  chevronDown: <path d="m6.5 9.3 5.5 5.4 5.5-5.4" />,
  chevronRight: <path d="m9.3 5.5 5.4 6.5-5.4 6.5" />,
  chevronLeft: <path d="m14.7 5.5-5.4 6.5 5.4 6.5" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  minus: <path d="M5 12h14" />,
  square: <rect x="5.2" y="5.2" width="13.6" height="13.6" rx="1.8" />,
  restore: (
    <>
      <rect x="4.6" y="7.6" width="11.8" height="11.8" rx="1.8" />
      <path d="M8 7.6V6.1a1.5 1.5 0 0 1 1.5-1.5h9a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-1.5" />
    </>
  ),
  check: <path d="m5 12.8 4.6 4.4L19.4 6.7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  moon: <path d="M20 14.6A8.6 8.6 0 0 1 9.4 4a8.6 8.6 0 1 0 10.6 10.6Z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4" />
    </>
  ),
  bluetooth: <path d="m7.5 7.5 9 9-4.5 4V3.5l4.5 4-9 9" />,
  night: (
    <>
      <path d="M20 14.6A8.6 8.6 0 0 1 9.4 4a8.6 8.6 0 1 0 10.6 10.6Z" />
      <path d="M4.5 5.5v3M3 7h3" />
    </>
  ),
  airplane: <path d="M21 15.5v-2l-8-4V4.2a1.4 1.4 0 0 0-2.8 0V9.5l-8 4v2l8-2.2v4.4l-2.2 1.4v1.5l3.8-.9 3.8.9v-1.5L13.4 17v-4.4z" />,
  lock: (
    <>
      <rect x="4.8" y="10.4" width="14.4" height="10" rx="2.6" />
      <path d="M8.2 10.4V7.8a3.8 3.8 0 0 1 7.6 0v2.6" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.6 20a7.4 7.4 0 0 1 14.8 0" />
    </>
  ),
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
    </>
  ),
  list: <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.1M3.5 12h.1M3.5 18h.1" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  forward: <path d="M5 12h14M13 6l6 6-6 6" />,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
  home: <path d="m3.5 10.5 8.5-7 8.5 7M5.5 9v11h13V9" />,
  refresh: (
    <>
      <path d="M20 12a8 8 0 1 1-2.6-5.9" />
      <path d="M20.4 3.8v4.7h-4.7" />
    </>
  ),
  trash: <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 13h9.4l.8-13M10 11v5.5M14 11v5.5" />,
  palette: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 1.5-3.3 1.9 1.9 0 0 1 1.5-3.2h1.9A2.6 2.6 0 0 0 21 11.9 9 9 0 0 0 12 3Z" />
      <circle cx="7.5" cy="10" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="10" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="7" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="16.8" cy="10" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 7h7M15 7h5M4 17h4M12 17h8" />
      <circle cx="13" cy="7" r="2.2" />
      <circle cx="8" cy="17" r="2.2" />
    </>
  ),
  monitor: (
    <>
      <rect x="2.8" y="4" width="18.4" height="12.4" rx="2.2" />
      <path d="M9 20h6M12 16.4V20" />
    </>
  ),
  keyboard: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2.4" />
      <path d="M6 9.5h.1M9.5 9.5h.1M13 9.5h.1M16.5 9.5h.1M6 13h.1M9.5 13h.1M13 13h.1M16.5 13h.1M7.5 16h9" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.8v.3" />
    </>
  ),
  cpu: (
    <>
      <rect x="6.2" y="6.2" width="11.6" height="11.6" rx="2.2" />
      <rect x="9.6" y="9.6" width="4.8" height="4.8" rx="1.2" />
      <path d="M9.5 2.8v3.4M14.5 2.8v3.4M9.5 17.8v3.4M14.5 17.8v3.4M2.8 9.5h3.4M2.8 14.5h3.4M17.8 9.5h3.4M17.8 14.5h3.4" />
    </>
  ),
  gauge: (
    <>
      <path d="M3.6 18a9 9 0 1 1 16.8 0" />
      <path d="m12 14 4-4.5" />
      <circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),
  memory: (
    <>
      <rect x="2.8" y="7" width="18.4" height="9" rx="2" />
      <path d="M7 10.4v2.2M11 10.4v2.2M15 10.4v2.2M19 10.4v2.2M6 16v2.4M18 16v2.4" />
    </>
  ),
  activity: <path d="M2.8 13h4L9.4 5l3.6 14 3-10 2 4h3.2" />,
  file: (
    <>
      <path d="M6 3.5h7l5 5v12H6z" />
      <path d="M13 3.5v5h5" />
    </>
  ),
  image: (
    <>
      <rect x="3.2" y="4.5" width="17.6" height="15" rx="2.2" />
      <circle cx="8.6" cy="9.4" r="1.5" />
      <path d="m4.5 17 4.7-5 3.6 3.4 2.8-2.6 4 4.2" />
    </>
  ),
  download: <path d="M12 3.5v11M7.5 10l4.5 4.5L16.5 10M4.5 19.5h15" />,
  shield: <path d="M12 3 4.8 6v6c0 4.5 3 7.6 7.2 9 4.2-1.4 7.2-4.5 7.2-9V6z" />,
  dots: (
    <>
      <circle cx="5.5" cy="12" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="18.5" cy="12" r="1.3" fill="currentColor" stroke="none" />
    </>
  ),
  pencil: <path d="m4 20 1-4.2L16.8 4a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.2 19zM14.8 6l3.2 3.2" />,
  copy: (
    <>
      <rect x="8.5" y="8.5" width="12" height="12" rx="2" />
      <path d="M15.5 8.5V5.8a1.8 1.8 0 0 0-1.8-1.8H5.8A1.8 1.8 0 0 0 4 5.8v7.9a1.8 1.8 0 0 0 1.8 1.8h2.7" />
    </>
  ),
  play: <path d="M7.5 5.2 19 12 7.5 18.8z" fill="currentColor" />,
  gamepad: (
    <>
      <path d="M7.8 8h8.4a4.8 4.8 0 0 1 4.7 5.7l-.6 3.2a2.5 2.5 0 0 1-4.2 1.4L14 16.5h-4l-2.1 1.8a2.5 2.5 0 0 1-4.2-1.4l-.6-3.2A4.8 4.8 0 0 1 7.8 8Z" />
      <path d="M8.3 11v3M6.8 12.5h3M15.5 11.6h.1M17.4 13.4h.1" />
    </>
  ),
  zap: <path d="M13.2 2.8 4.8 13.4h6L10 21.2l8.8-11h-6z" />,
  drive: (
    <>
      <rect x="2.8" y="5" width="18.4" height="14" rx="2.4" />
      <path d="M2.8 12.6h18.4M17.4 15.8h.1" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5.4l3.4 2" />
    </>
  ),
  sort: <path d="M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3" />,
  folderOpen: (
    <>
      <path d="M3 8.2A2.2 2.2 0 0 1 5.2 6h3.2l1.8 2H18a2.2 2.2 0 0 1 2.2 2.2v.6" />
      <path d="M3 8.8h18l-2 8.4a2 2 0 0 1-2 1.6H5.4a2 2 0 0 1-2-1.6z" />
    </>
  ),
  dot: <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />,
};

const appIcons: Record<string, ReactNode> = {
  explorer: (
    <>
      <path
        d="M2.4 7.4A2.6 2.6 0 0 1 5 4.8h3.3l1.9 2h8.8A2.6 2.6 0 0 1 21.6 9.4v7.2a2.6 2.6 0 0 1-2.6 2.6H5a2.6 2.6 0 0 1-2.6-2.6z"
        fill="#f0b23e"
      />
      <path
        d="M2.4 10.2h19.2v6.4a2.6 2.6 0 0 1-2.6 2.6H5a2.6 2.6 0 0 1-2.6-2.6z"
        fill="#ffd166"
      />
      <path d="M2.4 10.2h19.2v1.5H2.4z" fill="#df9a1c" opacity=".5" />
      <path d="M10 13.2h5.5v3.2H10z" fill="#fff5d8" opacity=".65" rx="1" />
    </>
  ),
  notepad: (
    <>
      <rect x="4" y="2.6" width="16" height="18.8" rx="2.6" fill="#f7f9fd" />
      <rect x="4" y="2.6" width="16" height="18.8" rx="2.6" fill="none" stroke="#9aa8bd" strokeOpacity=".4" />
      <path d="M4 8.2h16v3.2H4z" fill="#4c8dff" />
      <g stroke="#93a4bb" strokeWidth="1.3" strokeLinecap="round">
        <path d="M7.2 14.2h9.4M7.2 17h6.6" />
      </g>
      <rect x="13.4" y="15.4" width="5.4" height="5.4" rx="1.2" fill="#ffc857" transform="rotate(-8 16 18)" />
    </>
  ),
  terminal: (
    <>
      <rect x="2.4" y="3.8" width="19.2" height="16.4" rx="3.2" fill="#141821" />
      <rect x="2.4" y="3.8" width="19.2" height="16.4" rx="3.2" fill="none" stroke="#ffffff" strokeOpacity=".14" />
      <path d="m7.2 9.4 3.2 2.8-3.2 2.8" fill="none" stroke="#5fe3b0" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12.6 15.2h5" stroke="#5fe3b0" strokeWidth="1.9" strokeLinecap="round" />
    </>
  ),
  settings: (
    <>
      <path
        d="m12 2.4 1.8 2.1 2.7-.5.9 2.6 2.4 1.4-1 2.5 1 2.5-2.4 1.4-.9 2.6-2.7-.5L12 21.6l-1.8-2.1-2.7.5-.9-2.6-2.4-1.4 1-2.5-1-2.5 2.4-1.4.9-2.6 2.7.5z"
        fill="#a7b1c6"
      />
      <circle cx="12" cy="12" r="3.4" fill="#252b38" />
      <circle cx="12" cy="12" r="1.5" fill="#a7b1c6" />
    </>
  ),
  kernel: (
    <>
      <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="4.2" fill="#181c2a" />
      <rect x="7" y="7" width="10" height="10" rx="2.4" fill="#46c6ff" />
      <rect x="10.4" y="10.4" width="6.4" height="6.4" rx="1.4" fill="#8b7bff" />
      <g stroke="#5fd4ff" strokeWidth="1.5" strokeLinecap="round">
        <path d="M9 2.6v3M15 2.6v3M9 18.4v3M15 18.4v3M2.6 9h3M2.6 15h3M18.4 9h3M18.4 15h3" />
      </g>
    </>
  ),
  taskmgr: (
    <>
      <rect x="2.4" y="3.6" width="19.2" height="16.8" rx="3.2" fill="#16251f" />
      <rect x="5.8" y="12.6" width="3.2" height="4.6" rx="1" fill="#59d18b" />
      <rect x="10.4" y="9.4" width="3.2" height="7.8" rx="1" fill="#4cc2ff" />
      <rect x="15" y="6.2" width="3.2" height="11" rx="1" fill="#ffc857" />
    </>
  ),
  calculator: (
    <>
      <rect x="4" y="2.4" width="16" height="19.2" rx="3" fill="#20242e" />
      <rect x="6.4" y="5" width="11.2" height="4.2" rx="1.2" fill="#7fd8ff" />
      <g fill="#9aa4b8">
        <circle cx="8" cy="12.4" r="1.05" />
        <circle cx="12" cy="12.4" r="1.05" />
        <circle cx="16" cy="12.4" r="1.05" />
        <circle cx="8" cy="15.6" r="1.05" />
        <circle cx="12" cy="15.6" r="1.05" />
        <circle cx="8" cy="18.8" r="1.05" />
        <circle cx="12" cy="18.8" r="1.05" />
      </g>
      <rect x="14.6" y="14.4" width="2.8" height="5.6" rx="1.1" fill="#ffc857" />
    </>
  ),
  photos: (
    <>
      <defs>
        <clipPath id="nova-photo-clip">
          <rect x="2.6" y="4.2" width="18.8" height="15.6" rx="3" />
        </clipPath>
      </defs>
      <rect x="2.6" y="4.2" width="18.8" height="15.6" rx="3" fill="#1d2747" />
      <g clipPath="url(#nova-photo-clip)">
        <circle cx="8.4" cy="9.4" r="2.2" fill="#ffd166" />
        <path d="M2 18.4 8 12l4.2 4 3-2.8 5 5.2z" fill="#4cc2ff" />
        <path d="M11 20.4l5.2-5.6 6 5.6z" fill="#7b6cff" />
      </g>
    </>
  ),
  browser: (
    <>
      <defs>
        <linearGradient id="zeph-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6ee7ff" />
          <stop offset="0.5" stopColor="#4c8dff" />
          <stop offset="1" stopColor="#a06bff" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="9.4" fill="#0d1526" />
      <circle cx="12" cy="12" r="9.4" fill="none" stroke="url(#zeph-ring)" strokeWidth="1.7" />
      <path d="M12 4.2c3.1 3 4.2 6.2 4.2 7.8H7.8c0-1.6 1.1-4.8 4.2-7.8Z" fill="url(#zeph-ring)" opacity=".92" />
      <path d="M4.9 15.9c4.2-1 7.5-.3 8.9.5l-2.2 3.9c-1.4-.8-4.7-1.5-6.7-4.4Z" fill="url(#zeph-ring)" opacity=".62" />
      <path d="M19.1 15.9c-4.2-1-7.5-.3-8.9.5l2.2 3.9c1.4-.8 4.7-1.5 6.7-4.4Z" fill="url(#zeph-ring)" opacity=".42" />
      <circle cx="12" cy="12" r="2.1" fill="#eaf6ff" />
    </>
  ),
};

interface IconProps {
  name: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 20, className, strokeWidth = 1.7 }: IconProps) {
  const app = appIcons[name];
  if (app) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className={className}
        aria-hidden="true"
        focusable="false"
      >
        {app}
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {glyphs[name] ?? glyphs.dot}
    </svg>
  );
}
