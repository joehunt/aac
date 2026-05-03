import type { ReactNode } from 'react';

// Brand visual marks for cells where the recognizable identity matters more
// than a generic emoji (Netflix, YouTube, Disney, etc.). We use letter-mark
// badges in brand colors rather than copying logo SVG paths — this keeps us
// clear of trademark issues, makes for a more literacy-friendly visual, and
// reinforces beginning-letter recognition in the AAC user.

interface BrandMark {
  letter: string;
  bg: string;
  fg: string;
  // Optional override label tag (e.g., "▶" for play-button-style)
  glyph?: string;
}

const BRANDS: Record<string, BrandMark> = {
  // Streaming / TV
  netflix: { letter: 'N', bg: '#e50914', fg: '#ffffff' },
  youtube: { letter: '▶', bg: '#ff0000', fg: '#ffffff' },
  disney: { letter: 'D', bg: '#113ccf', fg: '#ffffff' },
  hulu: { letter: 'H', bg: '#1ce783', fg: '#040405' },
  pbs: { letter: 'P', bg: '#2638c4', fg: '#ffffff' },
  nick: { letter: 'N', bg: '#ff7300', fg: '#ffffff' },
  sesame: { letter: 'S', bg: '#ffd400', fg: '#1a1a1a' },
  elmo: { letter: 'E', bg: '#ff0033', fg: '#ffffff' },
  magicbus: { letter: 'M', bg: '#ffd400', fg: '#1a1a1a' },

  // Restaurants
  mcdonalds: { letter: 'M', bg: '#ffc72c', fg: '#da291c' },
  wendys: { letter: 'W', bg: '#e2231a', fg: '#ffffff' },
  burger_king: { letter: 'B', bg: '#d62300', fg: '#ffe7c4' },
  subway: { letter: 'S', bg: '#008c15', fg: '#ffc600' },
  chick_fil_a: { letter: 'C', bg: '#dd0031', fg: '#ffffff' },
  kfc: { letter: 'K', bg: '#e4002b', fg: '#ffffff' },
  taco_bell: { letter: 'T', bg: '#702082', fg: '#fed141' },
  pizza_hut: { letter: 'P', bg: '#ee3124', fg: '#ffffff' },
  dominos: { letter: 'D', bg: '#0078ae', fg: '#e31837' },
  papa_johns: { letter: 'P', bg: '#006937', fg: '#cf2031' },
  chipotle: { letter: 'C', bg: '#a81612', fg: '#ffffff' },
  panera: { letter: 'P', bg: '#7d8b2f', fg: '#ffffff' },
  starbucks: { letter: 'S', bg: '#006241', fg: '#ffffff' },
  dunkin: { letter: 'D', bg: '#ff671f', fg: '#da1884' },
  olive_garden: { letter: 'O', bg: '#1d4e26', fg: '#ffffff' },
  applebees: { letter: 'A', bg: '#cd1417', fg: '#ffffff' },
  ihop: { letter: 'I', bg: '#0066b3', fg: '#ffffff' },

  // Stores
  target: { letter: '◯', bg: '#cc0000', fg: '#ffffff' },
  walmart: { letter: 'W', bg: '#0071ce', fg: '#ffc220' },
  amazon: { letter: 'A', bg: '#232f3e', fg: '#ff9900' },
  best_buy: { letter: 'B', bg: '#003b64', fg: '#fff200' },
  costco: { letter: 'C', bg: '#005daa', fg: '#e31837' },
  home_depot: { letter: 'H', bg: '#f96302', fg: '#ffffff' },
  lowes: { letter: 'L', bg: '#004990', fg: '#ffffff' },
  kroger: { letter: 'K', bg: '#004990', fg: '#ffffff' },
  whole_foods: { letter: 'W', bg: '#00674b', fg: '#ffffff' },
  trader_joes: { letter: 'T', bg: '#a8232f', fg: '#ffffff' },
  apple_store: { letter: '', bg: '#1a1a1a', fg: '#ffffff', glyph: '' },
  safeway: { letter: 'S', bg: '#e31837', fg: '#ffffff' },

  // Drinks
  coke: { letter: 'C', bg: '#f40009', fg: '#ffffff' },
  sprite: { letter: 'S', bg: '#00964e', fg: '#ffd900' },

  // Voice assistants
  alexa: { letter: 'A', bg: '#00caff', fg: '#1a1a1a' },
  hey_siri: { letter: 'S', bg: '#1a1a1a', fg: '#ffffff' },
};

// Render the badge as a small flex container (visually a rounded square with
// a centered letter). Used inline in the same slot the emoji normally fills.
export function BrandBadge({ keyName }: { keyName: string }): ReactNode {
  const b = BRANDS[keyName];
  if (!b) return null;
  return (
    <span className="brand-badge" style={{ background: b.bg, color: b.fg }} aria-hidden="true">
      {b.glyph ?? b.letter}
    </span>
  );
}

// Color-swatch component. Renders a circle in `color` with a thin neutral
// border so it stands out on any cell background. Used by color cells.
export function ColorSwatch({ color }: { color: string }): ReactNode {
  return <span className="color-swatch" style={{ background: color }} aria-hidden="true" />;
}

export function isKnownBrand(key: string | undefined): boolean {
  return !!key && key in BRANDS;
}
