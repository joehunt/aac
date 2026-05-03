export type PartOfSpeech =
  | 'pronoun'
  | 'verb'
  | 'noun'
  | 'adjective'
  | 'adverb'
  | 'preposition'
  | 'determiner'
  | 'conjunction'
  | 'interjection'
  | 'phrase'
  | 'punctuation';

// Semantic class tags used for color derivation when POS alone isn't expressive
// enough (Fitzgerald Key extensions).
export type SemanticClass =
  | 'negation' // no, not, don't, won't, never
  | 'person' // mom, dad, sister, friend (people-category nouns)
  | 'place' // park, school, store (place-category nouns)
  | 'feeling' // happy, sad, scared (emotional adjectives)
  | 'question' // what, when, where, etc.
  | 'time-named' // monday, january, today
  | 'social-phrase' // hello, please, thank you
  | 'core-anchor' // good, more, COLORS — top-row anchors
  | 'navigation' // home, back, next/prev arrows
  | 'lock' // LOCK PAGE
  | 'slang' // bruh, rizz, skibidi
  | 'letter' // a, b, c, ...
  | 'number'; // 0-9

export interface AacSymbol {
  id: string;
  label: string;
  emoji?: string;
  imageUri?: string;
  partOfSpeech?: PartOfSpeech;
  semanticClass?: SemanticClass;
  category?: string;
  alternateLabels?: string[];
  isCore: boolean;
  homeGridPosition?: { row: number; col: number };
  ageAppropriate?: boolean;
  // Per-symbol color override. When omitted, the renderer derives a Fitzgerald
  // Key palette from partOfSpeech + semanticClass.
  color?: string;
  // For color-name cells: render a colored swatch INSIDE the cell instead of
  // tinting the cell background (which would conflict with the POS palette).
  // Hex string like '#ff0000'.
  swatchColor?: string;
  // Optional brand-icon key (Netflix, Disney, etc.). The renderer maps this
  // to an inline SVG/letter-mark in `data/brandIcons.tsx`. Falls back to
  // the regular emoji when unknown.
  iconKey?: string;
  // Optional speak override — what to say when this symbol is spoken. Defaults
  // to label.
  speakAs?: string;
  // For phrase-style buttons that aren't grammatical content words, mark them
  // so they're skipped from prediction/expansion content tracking.
  isPhrase?: boolean;
}

// A single grid cell. Most cells are 'symbol' (tap to add to sentence) or
// 'folder' (tap to navigate). The remaining kinds are special navigation
// affordances copied from the WordPower layout.
//
// `followOn` on a symbol cell makes the cell BOTH insert the word AND
// navigate to the named page — used in WordPower for verbs like "watch",
// "eat", "drink", "play" that surface a context page of likely next words.
export type Cell =
  | { kind: 'empty' }
  | { kind: 'symbol'; symbolId: string; followOn?: string }
  | {
      kind: 'folder';
      folderId: string;
      label?: string;
      emoji?: string;
      imageUri?: string;
      color?: string;
    }
  | { kind: 'home'; label?: string; emoji?: string }
  | { kind: 'back'; label?: string; emoji?: string }
  | { kind: 'next'; label?: string; emoji?: string }
  | { kind: 'prev'; label?: string; emoji?: string }
  | { kind: 'clear'; label?: string }
  | { kind: 'backspace'; label?: string }
  | { kind: 'space'; label?: string }
  | { kind: 'speak'; label?: string }
  | { kind: 'lock'; label?: string }
  | {
      kind: 'phrase';
      text: string;
      label?: string;
      emoji?: string;
      imageUri?: string;
      color?: string;
    }
  // Morphology modifier — mutates the last sentence item rather than appending.
  // E.g. `-s` makes the last word plural; `-ing` adds a present participle;
  // `delete` removes the last word entirely.
  | {
      kind: 'morph';
      op:
        | 'plural'
        | 'past'
        | 'progressive'
        | 'third_singular'
        | 'comparative'
        | 'superlative'
        | 'adverbial'
        | 'delete';
      label?: string;
      emoji?: string;
    };

export interface Page {
  id: string;
  title: string;
  rows: number;
  cols: number;
  // cells.length === rows * cols, row-major order. null/empty positions = blank
  cells: Cell[];
  // Optional links for paging within a folder.
  prevPageId?: string;
  nextPageId?: string;
  // When true, tapping a content symbol does NOT auto-return to Home. Used by
  // follow-on pages (Watch, Eat, Drink, Play) so the user can keep composing
  // multi-word phrases on the same context page.
  staysOnSelect?: boolean;
}

export interface FolderDef {
  id: string;
  name: string;
  emoji?: string;
  imageUri?: string;
  color?: string;
  // First page of the folder. Subsequent pages chained via Page.nextPageId.
  rootPageId: string;
}

export interface VocabularyConfig {
  id: string;
  name: string;
  description: string;
  rows: number;
  cols: number;
  homePageId: string;
  pages: Record<string, Page>;
  folders: Record<string, FolderDef>;
  symbols: Record<string, AacSymbol>;
}

export interface ConversationTurn {
  id: string;
  speaker: 'user' | 'partner';
  text: string;
  timestamp: number;
  symbolIds?: string[];
  spokenForm?: 'literal' | 'expanded';
  expansionAccepted?: string;
}

export interface SentenceItem {
  symbolId: string;
  label: string;
  emoji?: string;
  // Set once a morphology transform has been applied to this item. The
  // ModifierStrip uses this to suppress further morph chips so the user can't
  // accidentally produce non-words like "feelinged" by stacking transforms.
  morphApplied?:
    | 'plural'
    | 'past'
    | 'progressive'
    | 'third_singular'
    | 'comparative'
    | 'superlative'
    | 'adverbial';
}

export type LlmMode = 'auto' | 'claude' | 'stub';

export interface AppSettings {
  llmMode: LlmMode;
  expansionEnabled: boolean;
  predictionEnabled: boolean;
  topicShelfEnabled: boolean;
  listeningEnabled: boolean;
  highContrast: boolean;
  fontScale: number;
  voiceURI: string | null;
  speechRate: number;
  vocabularyId: string;
}

export interface PredictionResult {
  symbols: AacSymbol[];
  source: 'claude' | 'stub' | 'cache';
  latencyMs: number;
}

export interface ExpansionResult {
  expansions: string[];
  source: 'claude' | 'stub';
  latencyMs: number;
}

export interface TopicResult {
  symbols: AacSymbol[];
  concepts: string[];
  source: 'claude' | 'stub';
  latencyMs: number;
}
