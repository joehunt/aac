import type { AacSymbol } from '../types';

// 6-row x 9-col stable home grid = 54 core slots, tuned for a school-age established
// AAC user. Outside-grid entries are fringe vocabulary surfaced via search, topic
// shelf, or category drill-down.
const HOME_GRID: Array<
  Array<{ id: string; label: string; emoji: string; pos?: PartOfSpeechShort }>
> = [
  // Row 0 — pronouns + demonstratives
  [
    { id: 'i', label: 'I', emoji: '🙋', pos: 'pronoun' },
    { id: 'you', label: 'you', emoji: '👉', pos: 'pronoun' },
    { id: 'he', label: 'he', emoji: '👦', pos: 'pronoun' },
    { id: 'she', label: 'she', emoji: '👧', pos: 'pronoun' },
    { id: 'we', label: 'we', emoji: '👫', pos: 'pronoun' },
    { id: 'they', label: 'they', emoji: '👥', pos: 'pronoun' },
    { id: 'it', label: 'it', emoji: '🟦', pos: 'pronoun' },
    { id: 'this', label: 'this', emoji: '👇', pos: 'determiner' },
    { id: 'that', label: 'that', emoji: '👆', pos: 'determiner' },
  ],
  // Row 1 — high-frequency verbs (mental/perception/state)
  [
    { id: 'want', label: 'want', emoji: '🙏', pos: 'verb' },
    { id: 'need', label: 'need', emoji: '❗', pos: 'verb' },
    { id: 'like', label: 'like', emoji: '❤️', pos: 'verb' },
    { id: 'have', label: 'have', emoji: '🤲', pos: 'verb' },
    { id: 'see', label: 'see', emoji: '👀', pos: 'verb' },
    { id: 'hear', label: 'hear', emoji: '👂', pos: 'verb' },
    { id: 'know', label: 'know', emoji: '🧠', pos: 'verb' },
    { id: 'think', label: 'think', emoji: '💭', pos: 'verb' },
    { id: 'feel', label: 'feel', emoji: '💗', pos: 'verb' },
  ],
  // Row 2 — high-frequency action verbs
  [
    { id: 'go', label: 'go', emoji: '🏃', pos: 'verb' },
    { id: 'stop', label: 'stop', emoji: '🛑', pos: 'verb' },
    { id: 'come', label: 'come', emoji: '🫳', pos: 'verb' },
    { id: 'do', label: 'do', emoji: '✅', pos: 'verb' },
    { id: 'make', label: 'make', emoji: '🛠️', pos: 'verb' },
    { id: 'get', label: 'get', emoji: '🤏', pos: 'verb' },
    { id: 'give', label: 'give', emoji: '🎁', pos: 'verb' },
    { id: 'put', label: 'put', emoji: '📥', pos: 'verb' },
    { id: 'help', label: 'help', emoji: '🆘', pos: 'verb' },
  ],
  // Row 3 — daily activity verbs
  [
    { id: 'eat', label: 'eat', emoji: '🍽️', pos: 'verb' },
    { id: 'drink', label: 'drink', emoji: '🥤', pos: 'verb' },
    { id: 'play', label: 'play', emoji: '🎮', pos: 'verb' },
    { id: 'look', label: 'look', emoji: '🔎', pos: 'verb' },
    { id: 'read', label: 'read', emoji: '📖', pos: 'verb' },
    { id: 'work', label: 'work', emoji: '💼', pos: 'verb' },
    { id: 'sleep', label: 'sleep', emoji: '😴', pos: 'verb' },
    { id: 'watch', label: 'watch', emoji: '📺', pos: 'verb' },
    { id: 'say', label: 'say', emoji: '🗨️', pos: 'verb' },
  ],
  // Row 4 — social + frequency adverbs
  [
    { id: 'yes', label: 'yes', emoji: '👍', pos: 'interjection' },
    { id: 'no', label: 'no', emoji: '👎', pos: 'interjection' },
    { id: 'more', label: 'more', emoji: '➕', pos: 'adverb' },
    { id: 'again', label: 'again', emoji: '🔁', pos: 'adverb' },
    { id: 'please', label: 'please', emoji: '🥺', pos: 'interjection' },
    { id: 'thank_you', label: 'thank you', emoji: '🙇', pos: 'interjection' },
    { id: 'sorry', label: 'sorry', emoji: '😔', pos: 'interjection' },
    { id: 'hi', label: 'hi', emoji: '👋', pos: 'interjection' },
    { id: 'bye', label: 'bye', emoji: '🫶', pos: 'interjection' },
  ],
  // Row 5 — prepositions + locatives + mod. function words
  [
    { id: 'in', label: 'in', emoji: '📦', pos: 'preposition' },
    { id: 'on', label: 'on', emoji: '⬆️', pos: 'preposition' },
    { id: 'at', label: 'at', emoji: '📍', pos: 'preposition' },
    { id: 'with', label: 'with', emoji: '🤝', pos: 'preposition' },
    { id: 'for', label: 'for', emoji: '🎯', pos: 'preposition' },
    { id: 'to', label: 'to', emoji: '➡️', pos: 'preposition' },
    { id: 'here', label: 'here', emoji: '📌', pos: 'adverb' },
    { id: 'there', label: 'there', emoji: '🗺️', pos: 'adverb' },
    { id: 'now', label: 'now', emoji: '⏰', pos: 'adverb' },
  ],
];

// Fringe vocabulary — accessible via search, topic shelf, and category drill-down.
// Not pinned to the home grid.
const FRINGE: Array<{
  id: string;
  label: string;
  emoji: string;
  pos: PartOfSpeechShort;
  category: string;
  alts?: string[];
}> = [
  // Food & drink
  { id: 'apple', label: 'apple', emoji: '🍎', pos: 'noun', category: 'food', alts: ['fruit'] },
  { id: 'banana', label: 'banana', emoji: '🍌', pos: 'noun', category: 'food', alts: ['fruit'] },
  { id: 'pizza', label: 'pizza', emoji: '🍕', pos: 'noun', category: 'food' },
  { id: 'sandwich', label: 'sandwich', emoji: '🥪', pos: 'noun', category: 'food' },
  { id: 'cookie', label: 'cookie', emoji: '🍪', pos: 'noun', category: 'food', alts: ['biscuit'] },
  { id: 'cake', label: 'cake', emoji: '🍰', pos: 'noun', category: 'food', alts: ['dessert'] },
  { id: 'ice_cream', label: 'ice cream', emoji: '🍦', pos: 'noun', category: 'food' },
  { id: 'cheese', label: 'cheese', emoji: '🧀', pos: 'noun', category: 'food' },
  { id: 'bread', label: 'bread', emoji: '🍞', pos: 'noun', category: 'food' },
  { id: 'milk', label: 'milk', emoji: '🥛', pos: 'noun', category: 'food' },
  { id: 'water', label: 'water', emoji: '💧', pos: 'noun', category: 'food' },
  { id: 'juice', label: 'juice', emoji: '🧃', pos: 'noun', category: 'food' },
  { id: 'food', label: 'food', emoji: '🍱', pos: 'noun', category: 'food' },
  { id: 'snack', label: 'snack', emoji: '🥨', pos: 'noun', category: 'food' },

  // Family & people
  {
    id: 'mom',
    label: 'mom',
    emoji: '👩',
    pos: 'noun',
    category: 'people',
    alts: ['mother', 'mommy'],
  },
  {
    id: 'dad',
    label: 'dad',
    emoji: '👨',
    pos: 'noun',
    category: 'people',
    alts: ['father', 'daddy'],
  },
  { id: 'sister', label: 'sister', emoji: '👧', pos: 'noun', category: 'people' },
  { id: 'brother', label: 'brother', emoji: '👦', pos: 'noun', category: 'people' },
  {
    id: 'grandma',
    label: 'grandma',
    emoji: '👵',
    pos: 'noun',
    category: 'people',
    alts: ['grandmother'],
  },
  {
    id: 'grandpa',
    label: 'grandpa',
    emoji: '👴',
    pos: 'noun',
    category: 'people',
    alts: ['grandfather'],
  },
  { id: 'friend', label: 'friend', emoji: '🧑‍🤝‍🧑', pos: 'noun', category: 'people' },
  { id: 'teacher', label: 'teacher', emoji: '👩‍🏫', pos: 'noun', category: 'people' },
  { id: 'doctor', label: 'doctor', emoji: '🧑‍⚕️', pos: 'noun', category: 'people' },
  { id: 'baby', label: 'baby', emoji: '👶', pos: 'noun', category: 'people' },

  // Feelings
  {
    id: 'happy',
    label: 'happy',
    emoji: '😊',
    pos: 'adjective',
    category: 'feelings',
    alts: ['glad', 'joyful'],
  },
  { id: 'sad', label: 'sad', emoji: '😢', pos: 'adjective', category: 'feelings' },
  {
    id: 'angry',
    label: 'angry',
    emoji: '😠',
    pos: 'adjective',
    category: 'feelings',
    alts: ['mad'],
  },
  {
    id: 'scared',
    label: 'scared',
    emoji: '😨',
    pos: 'adjective',
    category: 'feelings',
    alts: ['afraid'],
  },
  { id: 'excited', label: 'excited', emoji: '🤩', pos: 'adjective', category: 'feelings' },
  { id: 'tired', label: 'tired', emoji: '😪', pos: 'adjective', category: 'feelings' },
  { id: 'sick', label: 'sick', emoji: '🤒', pos: 'adjective', category: 'feelings', alts: ['ill'] },
  {
    id: 'hurt',
    label: 'hurt',
    emoji: '🤕',
    pos: 'adjective',
    category: 'feelings',
    alts: ['pain'],
  },
  { id: 'hungry', label: 'hungry', emoji: '🍽️', pos: 'adjective', category: 'feelings' },
  { id: 'thirsty', label: 'thirsty', emoji: '🥵', pos: 'adjective', category: 'feelings' },
  { id: 'bored', label: 'bored', emoji: '😑', pos: 'adjective', category: 'feelings' },

  // Activities & places
  { id: 'school', label: 'school', emoji: '🏫', pos: 'noun', category: 'places' },
  { id: 'home', label: 'home', emoji: '🏠', pos: 'noun', category: 'places', alts: ['house'] },
  { id: 'park', label: 'park', emoji: '🏞️', pos: 'noun', category: 'places' },
  { id: 'store', label: 'store', emoji: '🏬', pos: 'noun', category: 'places', alts: ['shop'] },
  {
    id: 'movie',
    label: 'movie',
    emoji: '🎬',
    pos: 'noun',
    category: 'places',
    alts: ['movies', 'film', 'cinema'],
  },
  { id: 'restaurant', label: 'restaurant', emoji: '🍴', pos: 'noun', category: 'places' },
  { id: 'beach', label: 'beach', emoji: '🏖️', pos: 'noun', category: 'places' },
  {
    id: 'bathroom',
    label: 'bathroom',
    emoji: '🚻',
    pos: 'noun',
    category: 'places',
    alts: ['toilet', 'restroom'],
  },
  { id: 'bedroom', label: 'bedroom', emoji: '🛏️', pos: 'noun', category: 'places' },
  { id: 'car', label: 'car', emoji: '🚗', pos: 'noun', category: 'places' },
  { id: 'bus', label: 'bus', emoji: '🚌', pos: 'noun', category: 'places' },

  // School + things
  { id: 'book', label: 'book', emoji: '📚', pos: 'noun', category: 'school' },
  { id: 'pencil', label: 'pencil', emoji: '✏️', pos: 'noun', category: 'school' },
  { id: 'computer', label: 'computer', emoji: '💻', pos: 'noun', category: 'school' },
  { id: 'phone', label: 'phone', emoji: '📱', pos: 'noun', category: 'school' },
  { id: 'tv', label: 'TV', emoji: '📺', pos: 'noun', category: 'school', alts: ['television'] },
  { id: 'game', label: 'game', emoji: '🎲', pos: 'noun', category: 'school' },
  { id: 'ball', label: 'ball', emoji: '⚽', pos: 'noun', category: 'school' },
  { id: 'toy', label: 'toy', emoji: '🧸', pos: 'noun', category: 'school' },
  { id: 'music', label: 'music', emoji: '🎵', pos: 'noun', category: 'school', alts: ['song'] },
  { id: 'class', label: 'class', emoji: '🎒', pos: 'noun', category: 'school' },
  { id: 'homework', label: 'homework', emoji: '📝', pos: 'noun', category: 'school' },

  // Time
  { id: 'today', label: 'today', emoji: '📅', pos: 'noun', category: 'time' },
  { id: 'tomorrow', label: 'tomorrow', emoji: '🔜', pos: 'noun', category: 'time' },
  { id: 'yesterday', label: 'yesterday', emoji: '📆', pos: 'noun', category: 'time' },
  { id: 'morning', label: 'morning', emoji: '🌅', pos: 'noun', category: 'time' },
  { id: 'night', label: 'night', emoji: '🌙', pos: 'noun', category: 'time' },
  { id: 'birthday', label: 'birthday', emoji: '🎂', pos: 'noun', category: 'time' },
  { id: 'weekend', label: 'weekend', emoji: '🛋️', pos: 'noun', category: 'time' },

  // Adjectives & modifiers
  { id: 'big', label: 'big', emoji: '🐘', pos: 'adjective', category: 'descriptors' },
  {
    id: 'small',
    label: 'small',
    emoji: '🐭',
    pos: 'adjective',
    category: 'descriptors',
    alts: ['little'],
  },
  { id: 'good', label: 'good', emoji: '🌟', pos: 'adjective', category: 'descriptors' },
  { id: 'bad', label: 'bad', emoji: '⛔', pos: 'adjective', category: 'descriptors' },
  { id: 'hot', label: 'hot', emoji: '🔥', pos: 'adjective', category: 'descriptors' },
  { id: 'cold', label: 'cold', emoji: '❄️', pos: 'adjective', category: 'descriptors' },
  {
    id: 'fast',
    label: 'fast',
    emoji: '💨',
    pos: 'adjective',
    category: 'descriptors',
    alts: ['quick'],
  },
  { id: 'slow', label: 'slow', emoji: '🐢', pos: 'adjective', category: 'descriptors' },
  { id: 'fun', label: 'fun', emoji: '🎉', pos: 'adjective', category: 'descriptors' },
  { id: 'cool', label: 'cool', emoji: '😎', pos: 'adjective', category: 'descriptors' },
  { id: 'pretty', label: 'pretty', emoji: '🌸', pos: 'adjective', category: 'descriptors' },
  { id: 'funny', label: 'funny', emoji: '😂', pos: 'adjective', category: 'descriptors' },

  // Connectors & function words
  { id: 'and', label: 'and', emoji: '➕', pos: 'conjunction', category: 'function' },
  { id: 'or', label: 'or', emoji: '↔️', pos: 'conjunction', category: 'function' },
  { id: 'but', label: 'but', emoji: '↩️', pos: 'conjunction', category: 'function' },
  { id: 'because', label: 'because', emoji: '🤔', pos: 'conjunction', category: 'function' },
  { id: 'not', label: 'not', emoji: '🚫', pos: 'adverb', category: 'function' },
  { id: 'a', label: 'a', emoji: '🅰️', pos: 'determiner', category: 'function' },
  { id: 'the', label: 'the', emoji: '🆎', pos: 'determiner', category: 'function' },
  { id: 'is', label: 'is', emoji: '🟰', pos: 'verb', category: 'function' },
  { id: 'am', label: 'am', emoji: '🟰', pos: 'verb', category: 'function' },
  { id: 'are', label: 'are', emoji: '🟰', pos: 'verb', category: 'function' },
  { id: 'was', label: 'was', emoji: '⏪', pos: 'verb', category: 'function' },
  { id: 'will', label: 'will', emoji: '⏩', pos: 'verb', category: 'function' },

  // Punctuation
  { id: 'period', label: '.', emoji: '🔵', pos: 'punctuation', category: 'punctuation' },
  { id: 'question', label: '?', emoji: '❓', pos: 'punctuation', category: 'punctuation' },
  { id: 'exclaim', label: '!', emoji: '❗', pos: 'punctuation', category: 'punctuation' },
];

type PartOfSpeechShort = NonNullable<AacSymbol['partOfSpeech']>;

function flattenHomeGrid(): AacSymbol[] {
  const result: AacSymbol[] = [];
  HOME_GRID.forEach((row, rIdx) => {
    row.forEach((cell, cIdx) => {
      result.push({
        id: cell.id,
        label: cell.label,
        emoji: cell.emoji,
        partOfSpeech: cell.pos,
        category: 'core',
        isCore: true,
        homeGridPosition: { row: rIdx, col: cIdx },
        ageAppropriate: true,
      });
    });
  });
  return result;
}

function buildFringe(): AacSymbol[] {
  return FRINGE.map((s) => ({
    id: s.id,
    label: s.label,
    emoji: s.emoji,
    partOfSpeech: s.pos,
    category: s.category,
    alternateLabels: s.alts,
    isCore: false,
    ageAppropriate: true,
  }));
}

export const HOME_GRID_ROWS = HOME_GRID.length;
export const HOME_GRID_COLS = HOME_GRID[0].length;

export const DEFAULT_VOCABULARY: AacSymbol[] = [...flattenHomeGrid(), ...buildFringe()];

export function symbolById(id: string): AacSymbol | undefined {
  return DEFAULT_VOCABULARY.find((s) => s.id === id);
}

export function homeGridSymbols(): AacSymbol[] {
  return DEFAULT_VOCABULARY.filter((s) => s.homeGridPosition);
}

export const CATEGORIES = Array.from(
  new Set(
    DEFAULT_VOCABULARY.filter((s) => s.category && s.category !== 'core').map((s) => s.category!)
  )
).sort();
