'use client';

// Minimal inline SVG icon set for the ops chrome. Deliberately hand-rolled rather
// than pulling an icon package: every icon here is a 24x24 stroked path that
// inherits `currentColor` + stroke width, so they sit consistently next to text at
// any size — which is what the reference interface's icon-dense toolbars need.
//
// A few glyphs are FILLED rather than stroked (the reference uses solid squares for
// its "AI insights" mark and solid dots for status). Those are listed in
// FILLED_ICONS and rendered with fill:currentColor / stroke:none.

export type IconName =
  | 'menu'
  | 'chevron-down'
  | 'chevron-up'
  | 'chevron-left'
  | 'chevron-right'
  | 'search'
  | 'bell'
  | 'message'
  | 'help'
  | 'settings'
  | 'panel'
  | 'layers'
  | 'filter'
  | 'orbit'
  | 'camera'
  | 'flag'
  | 'globe'
  | 'sun'
  | 'plane'
  | 'gate'
  | 'board'
  | 'wrench'
  | 'tower'
  | 'users'
  | 'pin'
  | 'move'
  | 'close'
  | 'play'
  | 'alert'
  | 'grid'
  | 'sparkle'
  | 'refresh'
  | 'calendar'
  | 'clock'
  | 'expand'
  | 'route'
  | 'share'
  | 'crosshair'
  | 'eye'
  | 'star'
  | 'pencil'
  | 'trash'
  | 'trend-up'
  | 'trend-down'
  | 'activity'
  | 'bar-chart'
  | 'shield'
  | 'cloud'
  | 'wind'
  | 'droplet'
  | 'bolt'
  | 'luggage'
  | 'check'
  | 'moon'
  | 'zoom-in'
  | 'zoom-out'
  | 'download'
  | 'upload'
  | 'plus'
  | 'skip'
  | 'collapse'
  | 'sunrise'
  | 'sunset';

const PATHS: Record<IconName, string> = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-up': 'M6 15l6-6 6 6',
  'chevron-left': 'M15 6l-6 6 6 6',
  'chevron-right': 'M9 6l6 6-6 6',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.35-4.35',
  bell: 'M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0',
  message: 'M21 11.5a8.4 8.4 0 01-9 8.5 9 9 0 01-4-1L3 21l2-4a8.4 8.4 0 01-1-4 8.5 8.5 0 018.5-8.5 8.4 8.4 0 019 8.5z',
  help: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.1 9a3 3 0 015.8 1c0 2-3 3-3 3M12 17h.01',
  settings:
    'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-1.8-.3 1.6 1.6 0 00-1 1.5V21a2 2 0 11-4 0v-.1A1.6 1.6 0 008 19.4a1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00.3-1.8 1.6 1.6 0 00-1.5-1H2a2 2 0 110-4h.1A1.6 1.6 0 004.6 8a1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 001.8.3H9a1.6 1.6 0 001-1.5V2a2 2 0 114 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V9a1.6 1.6 0 001.5 1H22a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z',
  panel: 'M3 4h18v16H3zM15 4v16',
  layers: 'M12 3l9 5-9 5-9-5 9-5zM3 14l9 5 9-5M3 11l9 5 9-5',
  filter: 'M3 5h18M7 12h10M11 19h2',
  orbit: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3.6 9a9 9 0 0016.8 0M12 3a13 13 0 000 18M12 3a13 13 0 010 18',
  camera: 'M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2zM12 17a4 4 0 100-8 4 4 0 000 8z',
  flag: 'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V4s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7',
  globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3a14 14 0 010 18 14 14 0 010-18z',
  sun: 'M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  plane: 'M21 15l-9-4v-5a1.5 1.5 0 00-3 0v5l-9 4v2l9-2.5V19l-2.5 1.5V22L12 21l3.5 1.5V20.5L13 19v-4.5L21 17z',
  gate: 'M4 21V6a2 2 0 012-2h12a2 2 0 012 2v15M4 21h16M9 21v-6h6v6M8 9h2M14 9h2',
  board: 'M3 4h18v13H3zM3 9h18M8 21h8M12 17v4M7 13h3M14 13h3',
  wrench: 'M14.7 6.3a4 4 0 105.4 5.4l-2.6-2.6-1.4-1.4zM14.7 6.3L4.5 16.5a2.1 2.1 0 003 3L17.7 9.3',
  tower: 'M9 21V10l3-7 3 7v11M9 21h6M4 21l4-6M20 21l-4-6M12 3v-1',
  users: 'M17 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9.5 11a4 4 0 100-8 4 4 0 000 8zM22 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8',
  pin: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1116 0zM12 13a3 3 0 100-6 3 3 0 000 6z',
  move: 'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
  close: 'M18 6L6 18M6 6l12 12',
  play: 'M6 4l14 8-14 8z',
  alert: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
  // The reference's "AI insights" mark: four solid rounded squares.
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  sparkle: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
  refresh: 'M21 12a9 9 0 11-2.6-6.4M21 3v6h-6',
  calendar: 'M4 6a2 2 0 012-2h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2zM4 10h16M9 3v3M15 3v3',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3.5 2',
  expand: 'M15 3h6v6M9 21H3v-6M21 3l-8 8M3 21l8-8',
  route: 'M6 5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM18 14a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM6 10v3a3 3 0 003 3h6',
  share: 'M18 8a3 3 0 100-6 3 3 0 000 6zM6 15a3 3 0 100-6 3 3 0 000 6zM18 22a3 3 0 100-6 3 3 0 000 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
  crosshair: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 2v4M12 18v4M2 12h4M18 12h4',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7zM12 15a3 3 0 100-6 3 3 0 000 6z',
  star: 'M12 3l2.7 5.7 6.3.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.3-.9z',
  pencil: 'M17 3.5a2.1 2.1 0 013 3L8 18.5 3 20l1.5-5z',
  trash: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5',
  'trend-up': 'M3 17l6-6 4 4 8-8M15 7h6v6',
  'trend-down': 'M3 7l6 6 4-4 8 8M15 17h6v-6',
  activity: 'M3 12h4l3 8 4-16 3 8h4',
  'bar-chart': 'M5 21V10M12 21V4M19 21v-7',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  cloud: 'M17.5 19a4.5 4.5 0 00.5-9 6 6 0 00-11.6 1.4A3.8 3.8 0 007 19z',
  wind: 'M3 8h10a3 3 0 10-3-3M3 16h13a3 3 0 11-3 3M3 12h17',
  droplet: 'M12 3s6 6.4 6 10.5a6 6 0 01-12 0C6 9.4 12 3 12 3z',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  luggage: 'M5 7h14v14H5zM9 7V4h6v3M8 21v1M16 21v1M12 11v6',
  check: 'M4 12.5l5 5L20 6.5',
  moon: 'M21 13.2A9 9 0 1110.8 3a7 7 0 1010.2 10.2z',
  'zoom-in': 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.35-4.35M11 8v6M8 11h6',
  'zoom-out': 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.35-4.35M8 11h6',
  download: 'M12 3v12M7.5 10.5L12 15l4.5-4.5M4 20h16',
  // The mirror of `download`, sharing its baseline so the import/export pair reads as
  // one idea in the Data popover.
  upload: 'M12 15V3M7.5 7.5L12 3l4.5 4.5M4 20h16',
  plus: 'M12 5v14M5 12h14',
  skip: 'M5 4l10 8-10 8zM19 5v14',
  // The twin of `expand` above — the same diagonal, arrowheads pointing back in.
  collapse: 'M4 10h6V4M20 14h-6v6M3 3l7 7M21 21l-7-7',
  // Sun on the horizon with the arrow's direction telling the two apart: rising for
  // sunrise, setting for sunset. Same horizon line and same half-disc, so the pair reads as
  // one idea at 14px — which is the size they are actually used at in the top bar.
  sunrise:
    'M3 18h18M17 18a5 5 0 00-10 0M12 3v5M9 6l3-3 3 3M4.6 10.6l1.1 1.1M19.4 10.6l-1.1 1.1',
  sunset:
    'M3 18h18M17 18a5 5 0 00-10 0M12 8V3M9 5l3 3 3-3M4.6 10.6l1.1 1.1M19.4 10.6l-1.1 1.1',
};

// Icons drawn as solid shapes rather than strokes.
const FILLED_ICONS = new Set<IconName>(['grid', 'play', 'star', 'bolt', 'skip']);

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 16, className, strokeWidth = 1.6 }: IconProps) {
  const filled = FILLED_ICONS.has(name);
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
