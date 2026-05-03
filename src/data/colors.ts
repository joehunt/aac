import type { AacSymbol, SemanticClass, PartOfSpeech } from '../types';

// Fitzgerald Key color palette (WordPower variant). Returns inline-style values
// suitable for the cell button. Semantic class wins over POS when both are set.

export interface CellPalette {
  bg: string;
  border: string;
  fg?: string;
}

const SEMANTIC_PALETTE: Record<SemanticClass, CellPalette> = {
  negation: { bg: '#fecaca', border: '#dc2626' }, // red — stop / don't / no
  person: { bg: '#fbcfe8', border: '#ec4899' }, // pink — people-category nouns
  place: { bg: '#fde68a', border: '#f59e0b' }, // amber — places
  feeling: { bg: '#fce7f3', border: '#f472b6' }, // light pink — emotional adjectives
  question: { bg: '#ddd6fe', border: '#a78bfa' }, // lavender — wh-words
  'time-named': { bg: '#fef3c7', border: '#fbbf24' }, // pale yellow — calendar terms
  'social-phrase': { bg: '#fed7aa', border: '#fb923c' }, // peach — greetings/social
  'core-anchor': { bg: '#fde68a', border: '#fbbf24' }, // gold — good/more/colors top-row
  navigation: { bg: '#fde68a', border: '#f59e0b' }, // gold — home/back arrows
  lock: { bg: '#bbf7d0', border: '#10b981' }, // bright green — lock-page affordance
  slang: { bg: '#5eead4', border: '#14b8a6' }, // teal — texting subfolder slang
  letter: { bg: '#fef9c3', border: '#facc15' }, // yellow — keyboard letters
  number: { bg: '#fef9c3', border: '#facc15' }, // yellow — digits
};

const POS_PALETTE: Partial<Record<PartOfSpeech, CellPalette>> = {
  pronoun: { bg: '#fef9c3', border: '#facc15' }, // yellow — pronouns
  determiner: { bg: '#fef9c3', border: '#facc15' }, // yellow with pronouns/articles
  verb: { bg: '#bbf7d0', border: '#22c55e' }, // green — actions
  preposition: { bg: '#a7f3d0', border: '#10b981' }, // teal — prepositions
  conjunction: { bg: '#bae6fd', border: '#3b82f6' }, // light blue
  adverb: { bg: '#a7f3d0', border: '#10b981' }, // teal — most adverbs
  noun: { bg: '#bae6fd', border: '#0ea5e9' }, // sky-blue — generic nouns
  adjective: { bg: '#fce7f3', border: '#f472b6' }, // pink — descriptors
  interjection: { bg: '#fed7aa', border: '#fb923c' }, // peach — social/exclamations
  punctuation: { bg: '#f3e8ff', border: '#a855f7' }, // light purple — period/?
  phrase: { bg: '#fed7aa', border: '#fb923c' }, // peach — pre-stored phrases
};

export const FOLDER_PALETTE: CellPalette = { bg: '#fb923c', border: '#ea580c', fg: '#ffffff' };

export function deriveCellPalette(symbol: AacSymbol): CellPalette {
  // Semantic class wins — it's the most specific signal.
  if (symbol.semanticClass && SEMANTIC_PALETTE[symbol.semanticClass]) {
    return SEMANTIC_PALETTE[symbol.semanticClass];
  }
  // Explicit per-symbol color takes precedence over POS fallback.
  if (symbol.color) return { bg: symbol.color, border: shade(symbol.color, -20) };
  if (symbol.partOfSpeech && POS_PALETTE[symbol.partOfSpeech]) {
    return POS_PALETTE[symbol.partOfSpeech]!;
  }
  return { bg: '#ffffff', border: '#d8dde8' };
}

// Naive HSL-shift for borders relative to a background hex.
function shade(hex: string, deltaPct: number): string {
  const c = hex.replace('#', '');
  if (c.length !== 6) return hex;
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  const factor = 1 + deltaPct / 100;
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const rr = clamp(r * factor);
  const gg = clamp(g * factor);
  const bb = clamp(b * factor);
  return `#${rr.toString(16).padStart(2, '0')}${gg.toString(16).padStart(2, '0')}${bb.toString(16).padStart(2, '0')}`;
}
