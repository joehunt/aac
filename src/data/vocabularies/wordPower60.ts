import type { AacSymbol, Cell, FolderDef, Page, VocabularyConfig } from '../../types';
import { CATEGORY_SYMBOLS } from './wordPower60_categories';
import { SUB_SYMBOLS, SUB_FOLDERS, SUB_PAGES } from './wordPower60_subpages';
import { COMMON_SYMBOLS, COMMON_FOLDERS, COMMON_PAGES } from './wordPower60_common';

// WordPower 60 Basic SS — replica of Talmage's talker layout.
// 10 columns × 6 rows. Top row of home = category folders. Other folders are
// reached from home; each folder may have multiple pages chained by next/prev.
//
// Cells are written here as compact strings using small DSLs:
//   '.'         empty
//   'home'      home button
//   'back'      back button
//   'next:ID'   next-page arrow that navigates to page ID
//   'prev:ID'   previous-page arrow
//   'clear'     clear sentence
//   'lock'      lock-page button (visual only)
//   'fld:ID'    folder cell pointing to folder ID
//   'sym:ID'    symbol cell pointing to symbol ID
//   'phr:KEY'   phrase cell whose text is in the PHRASES table
//   else        treated as 'sym:<token>' for ergonomics

const ROWS = 6;
const COLS = 10;

// ---------- color palette by category (mirrors WordPower's pastels) ----------
const C = {
  pronoun: '#fef9c3', // yellow
  pronounAlt: '#fde68a',
  pronounDeep: '#fcd34d',
  verb: '#bbf7d0', // green
  verbAlt: '#86efac',
  noun: '#bae6fd', // light blue
  adjective: '#fbcfe8', // pink
  adjectivePastel: '#fce7f3',
  determiner: '#fde2e4',
  preposition: '#a7f3d0',
  question: '#ddd6fe',
  social: '#fed7aa',
  time: '#fbcfe8',
  place: '#fde68a',
  folder: '#f97316', // orange (folder header strip)
  good: '#fde68a',
  more: '#fde68a',
  colorsRainbow: '#fef3c7',
  yes: '#fef3c7',
  no: '#fecaca',
  navHome: '#fde68a',
  lock: '#86efac',
  punct: '#f5d0fe',
  describe: '#fde68a',
  numbers: '#fef9c3',
  category: '#fed7aa',
  textingTeal: '#5eead4',
  newsYellow: '#fef9c3',
};

// ---------- helpers ----------
function pad(cells: Cell[]): Cell[] {
  while (cells.length < ROWS * COLS) cells.push({ kind: 'empty' });
  return cells.slice(0, ROWS * COLS);
}

// Each row entry is either a Cell or a string token interpreted via `toCell`.
type RowSpec = (string | Cell)[];

function mkPage(
  id: string,
  title: string,
  rows: RowSpec[],
  opts?: { prev?: string; next?: string; staysOnSelect?: boolean }
): Page {
  const cells: Cell[] = [];
  for (const row of rows) {
    for (const tok of row) cells.push(toCell(tok));
  }
  return {
    id,
    title,
    rows: ROWS,
    cols: COLS,
    cells: pad(cells),
    prevPageId: opts?.prev,
    nextPageId: opts?.next,
    staysOnSelect: opts?.staysOnSelect,
  };
}

function toCell(tok: string | Cell): Cell {
  if (typeof tok !== 'string') return tok;
  if (tok === '.' || tok === '' || tok === '_') return { kind: 'empty' };
  if (tok === 'home') return { kind: 'home', emoji: '🏠', label: 'Home' };
  if (tok === 'back') return { kind: 'back', emoji: '⬅', label: 'Back' };
  if (tok === 'clear') return { kind: 'clear', label: 'clear' };
  if (tok === 'lock') return { kind: 'lock', label: 'LOCK PAGE' };
  if (tok === 'speak') return { kind: 'speak', label: 'Speak' };
  if (tok === 'space') return { kind: 'space', label: 'Space' };
  if (tok === 'bksp') return { kind: 'backspace', label: '⌫' };
  if (tok.startsWith('next:')) return { kind: 'next', label: '→' };
  if (tok.startsWith('prev:')) return { kind: 'prev', label: '←' };
  if (tok.startsWith('morph:')) {
    const op = tok.slice(6) as
      | 'plural'
      | 'past'
      | 'progressive'
      | 'comparative'
      | 'superlative'
      | 'delete';
    return { kind: 'morph', op };
  }
  if (tok.startsWith('fld:')) {
    const id = tok.slice(4);
    return { kind: 'folder', folderId: id };
  }
  if (tok.startsWith('phr:')) {
    const key = tok.slice(4);
    const ph = PHRASES[key];
    if (!ph) throw new Error('unknown phrase: ' + key);
    return {
      kind: 'phrase',
      text: ph.text,
      label: ph.label ?? ph.text,
      emoji: ph.emoji,
      color: ph.color,
    };
  }
  // `id>followon_page` shorthand: tapping the cell inserts the symbol AND
  // navigates to the follow-on page.
  if (tok.includes('>')) {
    const [symId, followOn] = tok.split('>');
    return { kind: 'symbol', symbolId: symId.replace(/^sym:/, ''), followOn };
  }
  if (tok.startsWith('sym:')) return { kind: 'symbol', symbolId: tok.slice(4) };
  return { kind: 'symbol', symbolId: tok };
}

// ---------- symbol table ----------
// Helper to declare a symbol once. Any AacSymbol field can be passed via opts.
type S = AacSymbol;
function s(
  id: string,
  label: string,
  emoji: string,
  partOfSpeech: NonNullable<S['partOfSpeech']>,
  opts?: Partial<S>
): [string, S] {
  return [
    id,
    {
      id,
      label,
      emoji,
      partOfSpeech,
      isCore: false,
      category: 'word',
      ageAppropriate: true,
      ...opts,
    },
  ];
}

const symEntries: [string, S][] = [
  // Core pronouns
  s('I', 'I', '🙋', 'pronoun', { isCore: true, color: C.pronoun }),
  s('me', 'me', '👇', 'pronoun', { isCore: true, color: C.pronoun }),
  s('you', 'you', '👉', 'pronoun', { isCore: true, color: C.pronoun }),
  s('your', 'your', '👤', 'pronoun', { isCore: true, color: C.pronoun }),
  s('we', 'we', '👫', 'pronoun', { isCore: true, color: C.pronoun }),
  s('our', 'our', '👨‍👩‍👧', 'pronoun', { isCore: true, color: C.pronoun }),
  s('us', 'us', '🤝', 'pronoun', { isCore: true, color: C.pronoun }),
  s('he', 'he', '👦', 'pronoun', { isCore: true, color: C.pronoun }),
  s('his', 'his', '👨', 'pronoun', { isCore: true, color: C.pronoun }),
  s('him', 'him', '👨', 'pronoun', { isCore: true, color: C.pronoun }),
  s('she', 'she', '👧', 'pronoun', { isCore: true, color: C.pronoun }),
  s('her', 'her', '👩', 'pronoun', { isCore: true, color: C.pronoun }),
  s('they', 'they', '👥', 'pronoun', { isCore: true, color: C.pronoun }),
  s('their', 'their', '👪', 'pronoun', { isCore: true, color: C.pronoun }),
  s('them', 'them', '👥', 'pronoun', { isCore: true, color: C.pronoun }),
  s('it', 'it', '🟦', 'pronoun', { isCore: true, color: C.pronoun }),
  s('my', 'my', '🙋', 'pronoun', { isCore: true, color: C.pronoun }),
  s('mine', 'mine', '🎁', 'pronoun', { isCore: true, color: C.pronoun }),

  // Core verbs (home grid)
  s('want', 'want', '🙏', 'verb', { isCore: true, color: C.verb }),
  s('like', 'like', '😊', 'verb', { isCore: true, color: C.verb }),
  s('go', 'go', '➡️', 'verb', { isCore: true, color: C.verb }),
  s('eat', 'eat', '🍽️', 'verb', { isCore: true, color: C.verb }),
  s('drink', 'drink', '🥤', 'verb', { isCore: true, color: C.verb }),
  s('come', 'come', '🫳', 'verb', { isCore: true, color: C.verb }),
  s('take', 'take', '🤲', 'verb', { isCore: true, color: C.verb }),
  s('play', 'play', '🎮', 'verb', { isCore: true, color: C.verb }),
  s('help', 'help', '🆘', 'verb', { isCore: true, color: C.verb }),
  s('finish', 'finish', '✅', 'verb', { isCore: true, color: C.verb }),
  s('open', 'open', '📂', 'verb', { isCore: true, color: C.verb }),
  s('get', 'get', '🤏', 'verb', { isCore: true, color: C.verb }),
  s('tell', 'tell', '🗣️', 'verb', { isCore: true, color: C.verb }),
  s('read', 'read', '📖', 'verb', { isCore: true, color: C.verb }),
  s('stop', 'stop', '🛑', 'verb', { isCore: true, color: C.verb }),
  s('put', 'put', '📥', 'verb', { isCore: true, color: C.verb }),
  s('turn', 'turn', '🔄', 'verb', { isCore: true, color: C.verb }),
  s('watch', 'watch', '📺', 'verb', { isCore: true, color: C.verb }),
  s('do', 'do', '✅', 'verb', { isCore: true, color: C.verb }),
  s('can', 'can', '💪', 'verb', { isCore: true, color: C.verb }),
  s('is', 'is', '🟰', 'verb', { isCore: true, color: C.verb }),

  // Function words
  s('to', 'to', '➡️', 'preposition', { isCore: true, color: C.preposition }),
  s('that', 'that', '👆', 'determiner', { isCore: true, color: C.determiner }),
  s('the', 'the', '🅰️', 'determiner', { isCore: true, color: C.determiner }),
  s('a-', 'a-', '🅰', 'determiner', {
    isCore: true,
    color: C.determiner,
    alternateLabels: ['a', 'an'],
  }),
  s('all', 'all', '🟦', 'determiner', { isCore: true, color: C.determiner }),
  s('and', 'and', '➕', 'conjunction', { isCore: true, color: C.preposition }),
  s('at', 'at', '📍', 'preposition', { isCore: true, color: C.preposition }),
  s('in', 'in', '📦', 'preposition', { isCore: true, color: C.preposition }),
  s('for', 'for', '🎯', 'preposition', { isCore: true, color: C.preposition }),
  s('on', 'on', '⬆️', 'preposition', { isCore: true, color: C.preposition }),
  s('off', 'off', '🔘', 'preposition', { isCore: true, color: C.preposition }),
  s('out', 'out', '🚪', 'preposition', { isCore: true, color: C.preposition }),
  s('up', 'up', '⬆️', 'adverb', { isCore: true, color: C.preposition }),
  s('down', 'down', '⬇️', 'adverb', { isCore: true, color: C.preposition }),
  s('here', 'here', '📌', 'adverb', { isCore: true, color: C.preposition }),
  s('with', 'with', '🤝', 'preposition', { isCore: true, color: C.preposition }),

  // Yes/no, social
  s('yes', 'yes', '👍', 'interjection', { isCore: true, color: C.yes }),
  s('no', 'no', '❌', 'interjection', { isCore: true, semanticClass: 'negation' }),
  s('more', 'more', '🤲', 'adverb', { isCore: true, color: C.more }),
  s('good', 'good', '👍', 'adjective', { isCore: true, color: C.good }),
  s('not', 'not', '🚫', 'adverb', { isCore: false, semanticClass: 'negation' }),
  s('please', 'please', '🥺', 'interjection', { isCore: true }),
  s('thank_you', 'thank you', '🙇', 'interjection', { isCore: true, isPhrase: true }),
  s('hello', 'hello', '👋', 'interjection', { isCore: true }),
  s('hi', 'hi', '👋', 'interjection', { isCore: true }),
  s('bye', 'bye', '👋', 'interjection', { isCore: true }),
  s('goodbye', 'goodbye', '👋', 'interjection', { isCore: true }),
  s('okay', 'okay', '👌', 'interjection', { isCore: false }),

  // Auxiliaries
  s('am', 'am', '🟰', 'verb', { isCore: true }),
  s('are', 'are', '🟰', 'verb', { isCore: true }),
  s('was', 'was', '⏪', 'verb', { isCore: true }),
  s('were', 'were', '⏪', 'verb', { isCore: true }),
  s('will', 'will', '⏩', 'verb', { isCore: true }),
  s('would', 'would', '🌀', 'verb', { isCore: true }),
  s('could', 'could', '🌀', 'verb', { isCore: true }),
  s('had', 'had', '🤲', 'verb', { isCore: true }),
  s('has', 'has', '🤲', 'verb', { isCore: true }),
  s('have', 'have', '🤲', 'verb', { isCore: true }),
  s('did', 'did', '✅', 'verb', { isCore: true }),
  s('does', 'does', '✅', 'verb', { isCore: true }),
  s("don't", "don't", '🚫', 'verb', {
    isCore: true,
    semanticClass: 'negation',
    alternateLabels: ['dont', 'do not'],
  }),
  s("won't", "won't", '🚫', 'verb', {
    isCore: false,
    semanticClass: 'negation',
    alternateLabels: ['wont', 'will not'],
  }),
  s("let's", "let's", '👫', 'verb', { isCore: true, alternateLabels: ['lets'] }),
  s('think', 'think', '💭', 'verb', { isCore: true }),

  // Punctuation / utility
  s('period', '.', '🔵', 'punctuation', { isCore: true, speakAs: '.' }),
  s('question_mark', '?', '❓', 'punctuation', { isCore: false, speakAs: '?' }),
  s('exclaim', '!', '❗', 'punctuation', { isCore: false, speakAs: '!' }),
  s('colors_rainbow', 'COLORS', '🌈', 'noun', { isCore: false, color: C.colorsRainbow }),

  // Question words
  s('what', 'what', '❓', 'pronoun', { isCore: true, color: C.question }),
  s('when', 'when', '🕐', 'pronoun', { isCore: true, color: C.question }),
  s('where', 'where', '🗺️', 'pronoun', { isCore: true, color: C.question }),
  s('how', 'how', '🤔', 'pronoun', { isCore: true, color: C.question }),
  s('who', 'who', '🙋', 'pronoun', { isCore: true, color: C.question }),
  s('why', 'why', '❓', 'pronoun', { isCore: true, color: C.question }),
  s('which', 'which', '❓', 'pronoun', { isCore: true, color: C.question }),
  s('am_I', 'am I', '🙋', 'verb', { isCore: false, isPhrase: true }),

  // ===== People folder =====
  s('family', 'family', '👨‍👩‍👧', 'noun'),
  s('mom', 'mom', '👩', 'noun', { alternateLabels: ['mother', 'mommy'] }),
  s('dad', 'dad', '👨', 'noun', { alternateLabels: ['father', 'daddy'] }),
  s('grandma', 'grandma', '👵', 'noun', { alternateLabels: ['grandmother'] }),
  s('grandpa', 'grandpa', '👴', 'noun', { alternateLabels: ['grandfather'] }),
  s('husband', 'husband', '🤵', 'noun'),
  s('wife', 'wife', '👰', 'noun'),
  s('baby', 'baby', '👶', 'noun'),
  s('sister', 'sister', '👧', 'noun'),
  s('brother', 'brother', '👦', 'noun'),
  s('girl', 'girl', '👧', 'noun'),
  s('boy', 'boy', '👦', 'noun'),
  s('children', 'children', '👶', 'noun'),
  s('child', 'child', '🧒', 'noun'),
  s('kid', 'kid', '🧒', 'noun'),
  s('friend', 'friend', '🧑‍🤝‍🧑', 'noun'),
  s('Talmage', 'Talmage', '⭐', 'noun'),
  s('Abraham', 'Abraham', '⭐', 'noun'),
  s('Hunt', 'Hunt', '⭐', 'noun'),
  s('camie', 'camie', '⭐', 'noun'),
  s('big', 'big', '🐘', 'adjective'),
  s('little', 'little', '🐭', 'adjective', { alternateLabels: ['small'] }),

  // ===== Actions folder (subset) =====
  s('answer', 'answer', '🙋', 'verb'),
  s('buy', 'buy', '💵', 'verb'),
  s('call', 'call', '📞', 'verb'),
  s('clean', 'clean', '🧹', 'verb'),
  s('cook', 'cook', '🍳', 'verb'),
  s('color', 'color', '🎨', 'verb'),
  s('close', 'close', '🚪', 'verb'),
  s('drive', 'drive', '🚗', 'verb'),
  s('give', 'give', '🎁', 'verb'),
  s('dance', 'dance', '💃', 'verb'),
  s('find', 'find', '🔎', 'verb'),
  s('feel', 'feel', '💗', 'verb'),
  s('draw', 'draw', '✏️', 'verb'),
  s('hurt', 'hurt', '🤕', 'verb'),
  s('hear', 'hear', '👂', 'verb'),
  s('know', 'know', '🧠', 'verb'),
  s('listen', 'listen', '👂', 'verb'),
  s('look', 'look', '🔎', 'verb'),
  s('jump', 'jump', '🤸', 'verb'),
  s('learn', 'learn', '🎓', 'verb'),
  s('leave', 'leave', '🏃', 'verb'),
  s('love', 'love', '❤️', 'verb'),
  s('make', 'make', '🛠️', 'verb'),
  s('need', 'need', '❗', 'verb'),
  s('line_up', 'line up', '🚶', 'verb', { isPhrase: true }),
  s('pull', 'pull', '🪢', 'verb'),
  s('push', 'push', '👋', 'verb'),
  s('remember', 'remember', '💭', 'verb'),
  s('ride', 'ride', '🚲', 'verb'),
  s('say', 'say', '🗨️', 'verb'),
  s('see', 'see', '👀', 'verb'),
  s('show', 'show', '📺', 'verb'),
  s('run', 'run', '🏃', 'verb'),
  s('shop', 'shop', '🛒', 'verb'),
  s('sing', 'sing', '🎤', 'verb'),
  s('sit', 'sit', '🪑', 'verb'),
  s('sleep', 'sleep', '😴', 'verb'),
  s('talk', 'talk', '🗣️', 'verb'),
  s('walk', 'walk', '🚶', 'verb'),
  s('stand', 'stand', '🧍', 'verb'),
  s('swim', 'swim', '🏊', 'verb'),
  s('swing', 'swing', '🎢', 'verb'),
  s('write', 'write', '📝', 'verb'),
  s('wash', 'wash', '🧼', 'verb'),
  s('wear', 'wear', '👕', 'verb'),
  s('work', 'work', '💼', 'verb'),
  s('ask', 'ask', '❓', 'verb'),
  s('balance', 'balance', '⚖️', 'verb'),
  s('blow', 'blow', '💨', 'verb'),
  s('blush', 'blush', '😊', 'verb'),
  s('bowl', 'bowl', '🎳', 'verb'),
  s('brush', 'brush', '🪥', 'verb'),
  s('catch', 'catch', '⚾', 'verb'),
  s('chew', 'chew', '🦷', 'verb'),
  s('clap', 'clap', '👏', 'verb'),
  s('cry', 'cry', '😢', 'verb'),
  s('cut', 'cut', '✂️', 'verb'),
  s('dress_up', 'dress up', '👗', 'verb', { isPhrase: true }),
  s('dry', 'dry', '🌬️', 'verb'),
  s('email', 'email', '📧', 'verb'),
  s('fall', 'fall', '🍂', 'verb'),
  s('fly', 'fly', '🦅', 'verb'),
  s('forget', 'forget', '😶', 'verb'),
  s('guess', 'guess', '🤔', 'verb'),
  s('hate', 'hate', '😠', 'verb'),
  s('told', 'told', '🗨️', 'verb'),
  s('hope', 'hope', '🤞', 'verb'),
  s('kick', 'kick', '🦵', 'verb'),
  s('kiss', 'kiss', '💋', 'verb'),
  s('live', 'live', '🏠', 'verb'),
  s('lose', 'lose', '😞', 'verb'),
  s('meet', 'meet', '🤝', 'verb'),
  s('move', 'move', '🚚', 'verb'),
  s('nap', 'nap', '😴', 'verb'),
  s('paint', 'paint', '🎨', 'verb'),
  s('pray', 'pray', '🙏', 'verb'),
  s('smile', 'smile', '😊', 'verb'),
  s('smell', 'smell', '👃', 'verb'),
  s('speak', 'speak', '🗣️', 'verb'),
  s('squeeze', 'squeeze', '🤏', 'verb'),
  s('taste', 'taste', '👅', 'verb'),
  s('throw', 'throw', '🥏', 'verb'),
  s('touch', 'touch', '✋', 'verb'),
  s('trouble', 'trouble', '😟', 'verb'),
  s('try', 'try', '💪', 'verb'),
  s('understand', 'understand', '🧠', 'verb'),
  s('use', 'use', '🛠️', 'verb'),
  s('wait', 'wait', '⏳', 'verb'),
  s('wish', 'wish', '🌠', 'verb'),
  s('brush_teeth', 'brush teeth', '🪥', 'verb', { isPhrase: true }),
  s('wash_hair', 'wash hair', '💇', 'verb', { isPhrase: true }),
  s('bathe', 'bathe', '🛁', 'verb'),
  s('shower', 'shower', '🚿', 'verb'),
  s('wash_hands', 'wash hands', '🧼', 'verb', { isPhrase: true }),
  s('polish_nails', 'polish nails', '💅', 'verb', { isPhrase: true }),

  // ===== Social folder =====
  s('I_spy', 'I spy…', '🔍', 'phrase', { isPhrase: true }),
  s('youre_welcome', "you're welcome", '😊', 'phrase', { isPhrase: true }),
  s('nice_to_meet', 'nice to meet you', '🤝', 'phrase', { isPhrase: true }),
  s('scared', 'scared', '😨', 'adjective'),
  s('problem', 'problem', '⚠️', 'noun'),
  s('I_love_u', 'I love you', '❤️', 'phrase', { isPhrase: true }),
  s('then', 'then…?', '↪️', 'adverb', { isPhrase: true }),
  s('hows_going', "How's it going?", '💬', 'phrase', { isPhrase: true }),
  s('how_r_u', 'How r u?', '🤔', 'phrase', { isPhrase: true }),
  s('whats_up', "what's up", '🤷', 'phrase', { isPhrase: true }),
  s('Im', "I'm…", '🙋', 'phrase', { isPhrase: true }),
  s('hungry', 'hungry', '🍽️', 'adjective'),
  s('thirsty', 'thirsty', '🥵', 'adjective'),
  s('tired', 'tired', '😪', 'adjective'),
  s('sick', 'sick', '🤒', 'adjective'),
  s('leave_me_alone', 'leave me alone', '🙅', 'phrase', { isPhrase: true }),
  s('your_day', 'your day?', '☀️', 'phrase', { isPhrase: true }),
  s('weekend_q', 'weekend?', '📅', 'phrase', { isPhrase: true }),
  s('maybe', 'maybe', '🤷', 'adverb'),
  s('be_quiet', 'be quiet', '🤫', 'phrase', { isPhrase: true }),
  s('my_day_was', 'My day was…', '☀️', 'phrase', { isPhrase: true }),
  s('a_little_bit', 'a little bit', '🤏', 'phrase', { isPhrase: true }),
  s('awesome', 'awesome', '🤩', 'adjective'),
  s('cool_excl', 'cool!', '😎', 'interjection', { isPhrase: true }),
  s('great', 'great', '🌟', 'adjective'),
  s('funny', 'funny', '😂', 'adjective'),
  s('I_love_it', 'I love it', '❤️', 'phrase', { isPhrase: true }),
  s('say_q', 'say?', '❓', 'phrase', { isPhrase: true }),
  s('Im_sorry', "I'm sorry", '😔', 'phrase', { isPhrase: true }),
  s('sometimes', 'sometimes', '⏰', 'adverb'),
  s('bathroom', 'bathroom', '🚻', 'noun'),
  s('No_way', 'No way!', '🙅', 'phrase', { isPhrase: true }),
  s('oh_my', 'oh my', '😯', 'phrase', { isPhrase: true }),
  s('I_dont_want_to', "I don't want to", '🙅', 'phrase', { isPhrase: true }),
  s('uh_oh', 'uh oh…', '😬', 'phrase', { isPhrase: true }),
  s('OMG', 'OMG', '😱', 'interjection'),
  s('I_dont_know', "I don't know", '🤷', 'phrase', { isPhrase: true }),
  s('whatever', 'whatever', '🙄', 'interjection'),
  s('oh_no', 'oh no', '😟', 'phrase', { isPhrase: true }),
  s('MY_DEVICE', 'MY DEVICE', '📱', 'noun'),
  s('please_be_patient', 'Please be patient', '🙏', 'phrase', { isPhrase: true }),
  s('let_me_show_you', 'Let me show you', '👀', 'phrase', { isPhrase: true }),
  s('hey_there', 'hey there', '👋', 'phrase', { isPhrase: true }),
  s('good_dots', 'good…', '😊', 'phrase', { isPhrase: true }),

  // Texting / slang
  s('bam', 'bam', '⚡', 'interjection'),
  s('bang', 'bang', '💥', 'interjection'),
  s('boom', 'boom', '💥', 'interjection'),
  s('clang', 'clang', '🔔', 'interjection'),
  s('crack', 'crack', '⚡', 'interjection'),
  s('crash', 'crash', '💥', 'interjection'),
  s('splash', 'splash', '💦', 'interjection'),
  s('Allergy', 'Allergy', '🤧', 'noun'),
  s('probably', 'probably', '🤔', 'adverb'),
  s('Wow', 'Wow!', '🤩', 'interjection'),
  s('Yikes', 'Yikes!', '😬', 'interjection'),
  s('Aura_Points', 'Aura Points', '✨', 'phrase', { isPhrase: true }),
  s('basic', 'basic', '🅱️', 'adjective'),
  s('bruh', 'bruh', '🙄', 'interjection'),
  s('cap', 'cap', '🧢', 'interjection'),
  s('drip', 'drip', '💧', 'noun'),
  s('fam', 'fam', '👥', 'noun'),
  s('hits_different', 'hits different', '🔥', 'phrase', { isPhrase: true }),
  s('oof', 'oof', '😬', 'interjection'),
  s('rizz', 'rizz', '😎', 'noun'),
  s('serving', 'serving', '💁', 'verb'),
  s('skibidi', 'skibidi', '🚽', 'interjection'),
  s('Stan', 'Stan', '⭐', 'verb'),
  s('straight_fire', 'straight fire', '🔥', 'phrase', { isPhrase: true }),
  s('thats_tuff', "That's tuff!", '💪', 'phrase', { isPhrase: true }),
  s('unc', 'unc', '👨‍🦳', 'noun'),
  s('yeet', 'yeet', '🥏', 'verb'),
  s('it_hurts_my_feelings', 'It hurts my feelings', '😢', 'phrase', { isPhrase: true }),
  s('I_am_cool', 'I am cool', '😎', 'phrase', { isPhrase: true }),

  // ===== Places folder (subset) =====
  s('building', 'building', '🏢', 'noun'),
  s('airport', 'airport', '✈️', 'noun'),
  s('aquarium', 'aquarium', '🐠', 'noun'),
  s('bank', 'bank', '🏦', 'noun'),
  s('place', 'place', '📍', 'noun'),
  s('bowl_alley', 'bowling alley', '🎳', 'noun', { isPhrase: true }),
  s('anywhere', 'anywhere', '🗺️', 'noun'),
  s('church', 'church', '⛪', 'noun'),
  s('doctor', 'doctor', '🩺', 'noun'),
  s('grocery', 'grocery', '🛒', 'noun'),
  s('mall', 'mall', '🛍️', 'noun'),
  s('movie', 'movie', '🎬', 'noun', { alternateLabels: ['movies', 'film'] }),
  s('restaurant', 'restaurant', '🍴', 'noun', { alternateLabels: ["rest'rant"] }),
  s('store', 'store', '🏬', 'noun'),
  s('home_place', 'home', '🏠', 'noun'),
  s('house', 'house', '🏠', 'noun'),
  s('bed', 'bed', '🛏️', 'noun'),
  s('bedroom', 'bedroom', '🛏️', 'noun'),
  s('closet', 'closet', '🚪', 'noun'),
  s('dining_rm', 'dining room', '🍽️', 'noun', { isPhrase: true }),
  s('kitchen', 'kitchen', '🍳', 'noun'),
  s('living_rm', 'living room', '🛋️', 'noun', { isPhrase: true }),
  s('room', 'room', '🚪', 'noun'),
  s('outside', 'outside', '🌳', 'noun'),
  s('beach', 'beach', '🏖️', 'noun'),
  s('camp', 'camp', '🏕️', 'noun'),
  s('farm', 'farm', '🚜', 'noun'),
  s('garden', 'garden', '🌷', 'noun'),
  s('jungle_gym', 'jungle gym', '🧗', 'noun', { isPhrase: true }),
  s('lake', 'lake', '🏞️', 'noun'),
  s('ocean', 'ocean', '🌊', 'noun'),
  s('park', 'park', '🏞️', 'noun'),
  s('playgrnd', 'playground', '🛝', 'noun'),
  s('pond', 'pond', '🪷', 'noun'),
  s('pool', 'pool', '🏊', 'noun'),
  s('river', 'river', '🏞️', 'noun'),
  s('yard', 'yard', '🌳', 'noun'),
  s('zoo', 'zoo', '🦁', 'noun'),
  s('baseball', 'baseball', '⚾', 'noun'),
  s('basketball', 'basketball', '🏀', 'noun'),
  s('football', 'football', '🏈', 'noun'),
  s('soccer', 'soccer', '⚽', 'noun'),
  s('elevator', 'elevator', '🛗', 'noun'),
  s('school', 'school', '🏫', 'noun'),
  s('bus', 'bus', '🚌', 'noun'),
  s('class', 'class', '🎒', 'noun'),
  s('library', 'library', '📚', 'noun'),
  s('lunch', 'lunch', '🥪', 'noun'),
  s('Ranch_View', 'Ranch View Middle School', '🏫', 'noun', { isPhrase: true }),
  s('Thunder_Ridge', 'Thunder Ridge High School', '🏫', 'noun', { isPhrase: true }),
  s('OT', 'OT', '🤲', 'noun'),
  s('speech_room', 'speech', '🗣️', 'noun'),

  // Time
  s('Time_Date', 'Time & Date', '⏰', 'phrase', { isPhrase: true }),
  s('five_more_min', '5 more minutes', '⏳', 'phrase', { isPhrase: true }),
  s('day', 'day', '☀️', 'noun'),
  s('night', 'night', '🌙', 'noun'),
  s('time', 'time', '⏰', 'noun'),
  s('appt', 'appointment', '📅', 'noun', { alternateLabels: ['appt'] }),
  s('TELL_TIME', 'TELL TIME', '🕒', 'phrase', { isPhrase: true }),
  s('ACTIVITIES_t', 'ACTIVITIES', '🎯', 'noun'),
  s('last_nite', 'last night', '🌙', 'phrase', { isPhrase: true }),
  s('morning', 'morning', '🌅', 'noun'),
  s('afternoon', 'afternoon', '🌳', 'noun'),
  s('tonight', 'tonight', '🌙', 'noun'),
  s('yesterday', 'yesterday', '📆', 'noun'),
  s('today', 'today', '📅', 'noun'),
  s('tomorrow', 'tomorrow', '🔜', 'noun'),
  s('now', 'now', '⏰', 'adverb'),
  s('Its_time_to', "It's time to…", '⏰', 'phrase', { isPhrase: true }),
  s('bedtime', 'bedtime', '😴', 'noun'),
  s('month', 'month', '📅', 'noun'),
  s('Jan', 'January', '📅', 'noun', { alternateLabels: ['Jan'] }),
  s('Feb', 'February', '📅', 'noun', { alternateLabels: ['Feb'] }),
  s('March', 'March', '📅', 'noun'),
  s('April', 'April', '📅', 'noun'),
  s('May', 'May', '📅', 'noun'),
  s('June', 'June', '📅', 'noun'),
  s('July', 'July', '📅', 'noun'),
  s('August', 'August', '📅', 'noun'),
  s('Sept', 'September', '📅', 'noun', { alternateLabels: ['Sept'] }),
  s('Oct', 'October', '📅', 'noun', { alternateLabels: ['Oct'] }),
  s('Nov', 'November', '📅', 'noun', { alternateLabels: ['Nov'] }),
  s('Dec', 'December', '📅', 'noun', { alternateLabels: ['Dec'] }),
  s('before', 'before', '↩️', 'preposition'),
  s('after', 'after', '↪️', 'preposition'),
  s('early', 'early', '🌅', 'adjective'),
  s('late', 'late', '🌃', 'adjective'),
  s('soon', 'soon', '⏳', 'adverb'),
  s('later', 'later', '🕐', 'adverb'),
  s('Today_is', 'Today is…', '📅', 'phrase', { isPhrase: true }),
  s('last', 'last', '⬇️', 'adjective'),
  s('next', 'next', '➡️', 'adjective'),
  s('Sun', 'Sunday', '📅', 'noun', { alternateLabels: ['Sun'] }),
  s('Mon', 'Monday', '📅', 'noun', { alternateLabels: ['Mon'] }),
  s('Tues', 'Tuesday', '📅', 'noun', { alternateLabels: ['Tues'] }),
  s('Wed', 'Wednesday', '📅', 'noun', { alternateLabels: ['Wed'] }),
  s('Thur', 'Thursday', '📅', 'noun', { alternateLabels: ['Thur'] }),
  s('Fri', 'Friday', '📅', 'noun', { alternateLabels: ['Fri'] }),
  s('Sat', 'Saturday', '📅', 'noun', { alternateLabels: ['Sat'] }),
  s('week', 'week', '📅', 'noun'),
  s('weekend', 'weekend', '📅', 'noun'),
  s('DATE', 'date', '📅', 'noun'),
  s('year_2024', '2024', '📅', 'noun'),
  s('Tomorrow_will_be', 'Tomorrow will be…', '🔜', 'phrase', { isPhrase: true }),
  s('Yesterday_was', 'Yesterday was…', '📆', 'phrase', { isPhrase: true }),
  s('season', 'season', '🍂', 'noun'),
  s('spring', 'spring', '🌷', 'noun'),
  s('summer', 'summer', '☀️', 'noun'),
  s('fall_season', 'fall', '🍁', 'noun'),
  s('winter', 'winter', '❄️', 'noun'),
  s('always', 'always', '♾️', 'adverb'),
  s('never', 'never', '🚫', 'adverb'),
  s('until', 'until', '⏳', 'preposition'),
  s('year', 'year', '📅', 'noun'),
  s('second', 'second', '⏱️', 'noun'),
  s('minute', 'minute', '⏱️', 'noun'),
  s('hour', 'hour', '🕐', 'noun'),

  // Describe (subset)
  s('cold', 'cold', '🥶', 'adjective'),
  s('hot', 'hot', '🔥', 'adjective'),
  s('clean_adj', 'clean', '✨', 'adjective'),
  s('dirty', 'dirty', '🟫', 'adjective'),
  s('happy', 'happy', '😊', 'adjective'),
  s('sad', 'sad', '😢', 'adjective'),
  s('fine', 'fine', '🙂', 'adjective'),
  s('yummy', 'yummy', '😋', 'adjective'),
  s('cool_adj', 'cool', '😎', 'adjective'),
  s('easy', 'easy', '👌', 'adjective'),
  s('hard', 'hard', '💪', 'adjective'),
  s('fast', 'fast', '💨', 'adjective'),
  s('slow', 'slow', '🐢', 'adjective'),
  s('cute', 'cute', '🥰', 'adjective'),
  s('full', 'full', '🥛', 'adjective'),
  s('empty', 'empty', '🥃', 'adjective'),
  s('loud', 'loud', '📢', 'adjective'),
  s('quiet', 'quiet', '🤫', 'adjective'),
  s('busy', 'busy', '🏃', 'adjective'),
  s('excited', 'excited', '🤩', 'adjective'),
  s('great_adj', 'great', '🌟', 'adjective'),
  s('nice', 'nice', '😊', 'adjective'),
  s('proud', 'proud', '🦚', 'adjective'),
  s('fun', 'fun', '🎉', 'adjective'),
  s('new', 'new', '✨', 'adjective'),
  s('old', 'old', '👴', 'adjective'),
  s('right', 'right', '✅', 'adjective'),
  s('wrong', 'wrong', '❌', 'adjective'),
  s('angry', 'angry', '😠', 'adjective'),
  s('bored', 'bored', '😑', 'adjective'),
  s('frustrated', 'frustrated', '😤', 'adjective', { alternateLabels: ["frustr'd"] }),
  s('mean', 'mean', '😡', 'adjective'),
  s('funny_adj', 'funny', '😂', 'adjective'),
  s('same', 'same', '🟰', 'adjective'),
  s('different', 'different', '🔄', 'adjective', { alternateLabels: ["diff'rnt"] }),
  s('wet', 'wet', '💧', 'adjective'),
  s('dry_adj', 'dry', '🌬️', 'adjective'),
  s('messy', 'messy', '🌪️', 'adjective'),
  s('stinky', 'stinky', '🤢', 'adjective'),
  s('uncomfortable', 'uncomfortable', '😣', 'adjective', { alternateLabels: ['uncomf'] }),
  s('yucky', 'yucky', '🤢', 'adjective'),
  s('bad', 'bad', '👎', 'adjective'),
  s('too', 'too', '➕', 'adverb'),
  s('very', 'very', '✨', 'adverb'),
  s('really', 'really', '✨', 'adverb'),
  s('so', 'so', '✨', 'adverb'),

  // Question phrases
  s('What_will_we_do', 'What will we do…', '❓', 'phrase', { isPhrase: true }),
  s('Guess_what', 'Guess what?', '❓', 'phrase', { isPhrase: true }),
  s('question_word', 'question', '❓', 'noun'),
  s('SOCIAL_QUESTIONS', 'social questions', '💬', 'phrase', { isPhrase: true }),
  s('EXTRA_WORDS', 'EXTRA WORDS', '📚', 'phrase', { isPhrase: true }),
  s('PEOPLE_label', 'PEOPLE', '👥', 'noun'),
  s('ABC_123_label', 'ABC 123', '🔤', 'noun'),
  s('TEXTING_label', 'TEXTING', '📱', 'noun'),
  s('LOCK_PAGE', 'LOCK PAGE', '🔒', 'phrase', { isPhrase: true }),
  s('howl_awards', 'howl awards', '🐺', 'phrase', { isPhrase: true }),

  // Misc
  s('conversation_group', 'conversation group', '💬', 'phrase', { isPhrase: true }),
  s('SCHOOL_PEOPLE', 'school people', '🏫', 'phrase', { isPhrase: true }),
  s('JOBS', 'jobs', '💼', 'noun'),

  // Numbers (for ABC 123 page)
  s('num0', '0', '0️⃣', 'noun'),
  s('num1', '1', '1️⃣', 'noun'),
  s('num2', '2', '2️⃣', 'noun'),
  s('num3', '3', '3️⃣', 'noun'),
  s('num4', '4', '4️⃣', 'noun'),
  s('num5', '5', '5️⃣', 'noun'),
  s('num6', '6', '6️⃣', 'noun'),
  s('num7', '7', '7️⃣', 'noun'),
  s('num8', '8', '8️⃣', 'noun'),
  s('num9', '9', '9️⃣', 'noun'),
];

// Morphology / utility cells used on follow-on pages
symEntries.push(
  ...[
    s('morph:plural', '-s', '➕', 'phrase', { isCore: true, isPhrase: true }),
    s('morph:past', '-ed', '⏪', 'phrase', { isCore: true, isPhrase: true }),
    s('morph:progressive', '-ing', '🔄', 'phrase', { isCore: true, isPhrase: true }),
    s('morph:delete', 'delete word', '🗑️', 'phrase', { isCore: true, isPhrase: true }),
    s('again_t', 'again', '🔁', 'adverb', { isCore: true }),
    s('this', 'this', '👇', 'determiner', { isCore: true }),
  ]
);

// Watch follow-on
symEntries.push(
  ...[
    s('w_TV', 'TV', '📺', 'noun'),
    s('w_movie', 'movie', '🎬', 'noun'),
    s('w_youtube', 'YouTube', '▶️', 'noun', { iconKey: 'youtube' }),
    s('w_netflix', 'Netflix', '🅽', 'noun', { iconKey: 'netflix' }),
    s('w_disney', 'Disney', '🏰', 'noun', { iconKey: 'disney' }),
    s('w_elmo', 'Elmo', '🐾', 'noun', { iconKey: 'elmo' }),
    s('w_tvshow', 'TV show', '📺', 'noun', { isPhrase: true }),
    s('w_cartoon', 'cartoon', '🦄', 'noun'),
    s('w_magicbus', 'Magic Bus', '🚌', 'noun', { isPhrase: true, iconKey: 'magicbus' }),
    s('w_nick', 'Nickelodeon', '🟧', 'noun', { iconKey: 'nick' }),
    s('w_pbskids', 'PBS Kids', '🐷', 'noun', { isPhrase: true, iconKey: 'pbs' }),
    s('w_gameshow', 'game show', '🎲', 'noun', { isPhrase: true }),
    s('w_sesame', 'Sesame', '🐦', 'noun', { iconKey: 'sesame' }),
    s('w_channel', 'channel', '🔢', 'noun'),
    s('w_turn_on', 'turn on', '🔘', 'verb', { isPhrase: true }),
    s('w_turn_off', 'turn off', '⚫', 'verb', { isPhrase: true }),
    s('w_turn_up', 'turn up', '🔊', 'verb', { isPhrase: true }),
    s('w_turn_dn', 'turn down', '🔉', 'verb', { isPhrase: true }),
  ]
);

// Eat follow-on
symEntries.push(
  ...[
    s('e_apple_sauce', 'apple sauce', '🍎', 'noun', { isPhrase: true }),
    s('e_candy', 'candy', '🍬', 'noun'),
    s('e_cookie', 'cookie', '🍪', 'noun'),
    s('e_fruit_snack', 'fruit snack', '🍇', 'noun', { isPhrase: true }),
    s('e_cheese', 'cheese', '🧀', 'noun'),
    s('e_crackers', 'crackers', '🍘', 'noun'),
    s('e_goldfish', 'goldfish', '🐟', 'noun'),
    s('e_peanut_butter', 'peanut butter', '🥜', 'noun', { isPhrase: true }),
    s('e_popcorn', 'popcorn', '🍿', 'noun'),
    s('e_pretzels', 'pretzels', '🥨', 'noun'),
    s('e_nuts', 'nuts', '🥜', 'noun'),
    s('e_pizza', 'pizza', '🍕', 'noun'),
    s('e_pudding', 'pudding', '🍮', 'noun'),
    s('e_yogurt', 'yogurt', '🥣', 'noun'),
    s('e_breakfast', 'breakfast', '🍳', 'noun'),
    s('e_lunch', 'lunch', '🥪', 'noun'),
    s('e_dinner', 'dinner', '🍝', 'noun'),
    s('e_feast', 'feast', '🍴', 'noun'),
    s('e_chips', 'chips', '🍟', 'noun'),
    s('e_salsa', 'salsa', '🌶️', 'noun'),
    s('e_food', 'food', '🍱', 'noun'),
    s('e_snack', 'snack', '🥨', 'noun'),
    s('e_ate', 'ate', '🍽️', 'verb'),
  ]
);

// Drink follow-on
symEntries.push(
  ...[
    s('d_drink', 'drink', '🥤', 'verb'),
    s('d_water', 'water', '💧', 'noun'),
    s('d_juice', 'juice', '🧃', 'noun'),
    s('d_milk', 'milk', '🥛', 'noun'),
    s('d_choc_milk', 'chocolate milk', '🥛', 'noun', { isPhrase: true }),
    s('d_apple_juice', 'apple juice', '🍎', 'noun', { isPhrase: true }),
    s('d_lemonade', 'lemonade', '🍋', 'noun'),
    s('d_juice_box', 'juice box', '🧃', 'noun', { isPhrase: true }),
    s('d_OJ', 'OJ', '🍊', 'noun'),
    s('d_soda', 'soda', '🥤', 'noun'),
    s('d_coke', 'Coke', '🥤', 'noun', { iconKey: 'coke' }),
    s('d_sprite', 'Sprite', '🥤', 'noun', { iconKey: 'sprite' }),
    s('d_shake', 'shake', '🥤', 'noun'),
    s('d_cream', 'cream', '🥛', 'noun'),
    s('d_sugar', 'sugar', '🧂', 'noun'),
    s('d_ice', 'ice', '🧊', 'noun'),
    s('d_small', 'small', '🤏', 'adjective'),
    s('d_medium', 'medium', '🥃', 'adjective'),
    s('d_large', 'large', '🍺', 'adjective'),
    s('d_iced_tea', 'iced tea', '🧊', 'noun', { isPhrase: true }),
    s('d_hot_tea', 'hot tea', '🍵', 'noun', { isPhrase: true }),
    s('d_coffee', 'coffee', '☕', 'noun'),
    s('d_drank', 'drank', '🥤', 'verb'),
    s('d_condimnt', 'condiments', '🥫', 'noun'),
  ]
);

// Play follow-on
symEntries.push(
  ...[
    s('p_play', 'play', '🎮', 'verb'),
    s('p_game', 'game', '🎲', 'noun'),
    s('p_award', 'award', '🏆', 'noun'),
    s('p_medal', 'medal', '🏅', 'noun'),
    s('p_team', 'team', '👥', 'noun'),
    s('p_sport', 'sport', '🎾', 'noun'),
    s('p_sports', 'sports', '⚽', 'noun'),
    s('p_baseball', 'baseball', '⚾', 'noun'),
    s('p_basketball', 'basketball', '🏀', 'noun'),
    s('p_biking', 'biking', '🚴', 'verb'),
    s('p_bowling', 'bowling', '🎳', 'verb'),
    s('p_fishing', 'fishing', '🎣', 'verb'),
    s('p_football', 'football', '🏈', 'noun'),
    s('p_gymnastics', 'gymnastics', '🤸', 'noun'),
    s('p_horseback', 'horseback', '🐎', 'noun'),
    s('p_racing', 'racing', '🏎️', 'verb'),
    s('p_running', 'running', '🏃', 'verb'),
    s('p_skating', 'skating', '⛸️', 'verb'),
    s('p_skateboard', 'skateboard', '🛹', 'noun'),
    s('p_skiing', 'skiing', '⛷️', 'verb'),
    s('p_soccer', 'soccer', '⚽', 'noun'),
    s('p_swimming', 'swimming', '🏊', 'verb'),
    s('p_tennis', 'tennis', '🎾', 'noun'),
    s('p_dodgeball', 'dodgeball', '🏐', 'noun'),
    s('p_golf', 'golf', '⛳', 'noun'),
    s('p_hockey', 'hockey', '🏒', 'noun'),
    s('p_pilates', 'pilates', '🧘', 'noun'),
    s('p_weightlift', 'weight lift', '🏋️', 'verb', { isPhrase: true }),
    s('p_wrestling', 'wrestling', '🤼', 'verb'),
    s('p_yoga', 'yoga', '🧘', 'noun'),
    s('p_volleyball', 'volleyball', '🏐', 'noun'),
    s('p_orioles', 'Orioles', '⚾', 'noun'),
    s('p_ravens', 'Ravens', '🏈', 'noun'),
    s('p_yankees', 'Yankees', '⚾', 'noun'),
    s('p_wii', 'Wii', '🎮', 'noun'),
  ]
);

// Color follow-on extras
symEntries.push(
  ...[
    s('color_verb', 'color', '🌈', 'verb'),
    s('color_blackwhite', 'black & white', '⚫', 'phrase', { isPhrase: true }),
    s('color_brownwhite', 'brown & white', '🟫', 'phrase', { isPhrase: true }),
    s('POSITION_label', 'POSITION WORDS', '📐', 'phrase', { isPhrase: true }),
    s('GROUPS_label', 'GROUPS', '🗂️', 'noun'),
    s('DESCRIBE_label', 'DESCRIBE', '🎨', 'noun'),
  ]
);

// Position words
symEntries.push(
  ...[
    s('pw_above', 'above', '⬆️', 'preposition'),
    s('pw_below', 'below', '⬇️', 'preposition'),
    s('pw_behind', 'behind', '↩️', 'preposition'),
    s('pw_top', 'top', '🔝', 'preposition'),
    s('pw_bottom', 'bottom', '🔽', 'preposition'),
    s('pw_back', 'back', '↩️', 'preposition'),
    s('pw_front', 'front', '👆', 'preposition'),
    s('pw_an', 'an', '🅰', 'determiner'),
    s('pw_through', 'through', '↪️', 'preposition'),
    s('pw_between', 'between', '↔️', 'preposition'),
    s('pw_next_to', 'next to', '↔️', 'preposition', { isPhrase: true }),
    s('pw_side', 'side', '↔️', 'noun'),
    s('pw_middle', 'middle', '🟡', 'noun'),
    s('pw_beside', 'beside', '↔️', 'preposition'),
    s('pw_away', 'away', '↗️', 'adverb'),
    s('pw_then', 'then', '↪️', 'adverb'),
    s('pw_as', 'as', '🟰', 'preposition'),
    s('pw_if', 'if', '❓', 'conjunction'),
    s('pw_again2', 'again', '🔁', 'adverb'),
    s('pw_around', 'around', '🔄', 'preposition'),
    s('pw_another', 'another', '➕', 'determiner'),
    s('pw_or2', 'or', '↔️', 'conjunction'),
    s('pw_but2', 'but', '↩️', 'conjunction'),
    s('pw_because2', 'because', '🤔', 'conjunction'),
    s('pw_by', 'by', '👈', 'preposition'),
    s('pw_enough', 'enough', '✋', 'adverb'),
    s('pw_from', 'from', '↩️', 'preposition'),
    s('pw_of', 'of', '🔵', 'preposition'),
    s('pw_over2', 'over', '⬆️', 'preposition'),
    s('pw_under2', 'under', '⬇️', 'preposition'),
    s('pw_left', 'left', '⬅️', 'noun'),
    s('pw_right', 'right', '➡️', 'noun'),
    s('pw_up2', 'up', '⬆️', 'adverb'),
    s('pw_down2', 'down', '⬇️', 'adverb'),
    s('pw_some2', 'some', '🥧', 'determiner'),
    s('pw_al', 'al-', '🅰', 'phrase'),
    s('pw_any', 'any', '❓', 'determiner'),
    s('pw_every', 'every', '♾️', 'determiner'),
    s('pw_here2', 'here', '📌', 'adverb'),
    s('pw_there', 'there', '📍', 'adverb'),
    s('pw_none', 'none', '🚫', 'determiner'),
    s('pw_nothing', 'nothing', '🚫', 'pronoun'),
    s('pw_dont', "don't", '🚫', 'verb', { semanticClass: 'negation' }),
    s('pw_not2', 'not', '🚫', 'adverb', { semanticClass: 'negation' }),
    s('pw_these', 'these', '👇', 'determiner'),
    s('pw_those', 'those', '👆', 'determiner'),
    s('pw_this2', 'this', '👇', 'determiner'),
  ]
);

// Letters a-z
for (let c = 97; c <= 122; c++) {
  const ch = String.fromCharCode(c);
  symEntries.push([
    `ltr_${ch}`,
    {
      id: `ltr_${ch}`,
      label: ch,
      emoji: '',
      partOfSpeech: 'noun',
      isCore: false,
      isPhrase: false,
      color: '#fef9c3',
      category: 'letter',
      ageAppropriate: true,
    },
  ]);
}

// ---------- bulk semantic tagging ----------
const PERSON_IDS = new Set([
  'family',
  'mom',
  'dad',
  'grandma',
  'grandpa',
  'husband',
  'wife',
  'baby',
  'sister',
  'brother',
  'girl',
  'boy',
  'children',
  'child',
  'kid',
  'friend',
  'Talmage',
  'Abraham',
  'Hunt',
  'camie',
  'doctor',
  'unc',
  'fam',
  'PEOPLE_label',
  'SCHOOL_PEOPLE',
  'JOBS',
  'conversation_group',
]);
const FEELING_IDS = new Set([
  'happy',
  'sad',
  'angry',
  'scared',
  'tired',
  'sick',
  'hungry',
  'thirsty',
  'excited',
  'bored',
  'frustrated',
  'mean',
  'proud',
  'cute',
  'busy',
  'great_adj',
  'nice',
  'fun',
  'funny_adj',
  'yucky',
  'stinky',
  'uncomfortable',
  'wet',
  'messy',
  'cool_adj',
  'hurt',
  'fine',
]);
const PLACE_IDS = new Set([
  'building',
  'airport',
  'aquarium',
  'bank',
  'place',
  'bowl_alley',
  'anywhere',
  'church',
  'grocery',
  'mall',
  'movie',
  'restaurant',
  'store',
  'home_place',
  'house',
  'bathroom',
  'bed',
  'bedroom',
  'closet',
  'dining_rm',
  'kitchen',
  'living_rm',
  'room',
  'outside',
  'beach',
  'camp',
  'farm',
  'garden',
  'jungle_gym',
  'lake',
  'ocean',
  'park',
  'playgrnd',
  'pond',
  'pool',
  'river',
  'yard',
  'zoo',
  'baseball',
  'basketball',
  'football',
  'soccer',
  'elevator',
  'school',
  'bus',
  'class',
  'library',
  'lunch',
  'Ranch_View',
  'Thunder_Ridge',
  'OT',
  'speech_room',
]);
const TIME_NAMED_IDS = new Set([
  'Sun',
  'Mon',
  'Tues',
  'Wed',
  'Thur',
  'Fri',
  'Sat',
  'Jan',
  'Feb',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'Sept',
  'Oct',
  'Nov',
  'Dec',
  'today',
  'tomorrow',
  'yesterday',
  'morning',
  'afternoon',
  'tonight',
  'night',
  'day',
  'now',
  'soon',
  'later',
  'early',
  'late',
  'before',
  'after',
  'week',
  'weekend',
  'month',
  'year',
  'season',
  'spring',
  'summer',
  'fall_season',
  'winter',
  'second',
  'minute',
  'hour',
  'time',
  'bedtime',
  'last_nite',
  'DATE',
  'year_2024',
  'appt',
]);
const SOCIAL_PHRASE_IDS = new Set([
  'hello',
  'hi',
  'bye',
  'goodbye',
  'thank_you',
  'please',
  'sorry',
  'youre_welcome',
  'nice_to_meet',
  'I_love_u',
  'Im',
  'Im_sorry',
  'hey_there',
  'good_dots',
  'okay',
  'I_spy',
  'I_love_it',
  'awesome',
  'cool_excl',
  'great',
  'funny',
  'I_dont_want_to',
  'oh_my',
  'uh_oh',
  'OMG',
  'No_way',
  'oh_no',
  'I_dont_know',
  'whatever',
  'please_be_patient',
  'let_me_show_you',
  'maybe',
  'be_quiet',
  'a_little_bit',
  'whats_up',
  'hows_going',
  'how_r_u',
  'your_day',
  'weekend_q',
  'my_day_was',
  'say_q',
  'leave_me_alone',
  'then',
  'problem',
  'MY_DEVICE',
]);
const QUESTION_IDS = new Set([
  'what',
  'when',
  'where',
  'how',
  'who',
  'why',
  'which',
  'am_I',
  'question_word',
  'SOCIAL_QUESTIONS',
  'What_will_we_do',
  'Guess_what',
]);
const SLANG_IDS = new Set([
  'bam',
  'bang',
  'boom',
  'clang',
  'crack',
  'crash',
  'splash',
  'Aura_Points',
  'basic',
  'bruh',
  'cap',
  'drip',
  'fam',
  'hits_different',
  'oof',
  'rizz',
  'serving',
  'skibidi',
  'Stan',
  'straight_fire',
  'thats_tuff',
  'unc',
  'yeet',
  'Wow',
  'Yikes',
  'probably',
  'Allergy',
  'it_hurts_my_feelings',
  'I_am_cool',
  'howl_awards',
]);
const NEGATION_IDS = new Set(['no', 'not', "don't", "won't", 'never', 'stop']);

function classifyExisting(id: string, sym: AacSymbol): AacSymbol {
  if (sym.semanticClass) return sym; // already set explicitly
  if (NEGATION_IDS.has(id)) return { ...sym, semanticClass: 'negation' };
  if (PERSON_IDS.has(id)) return { ...sym, semanticClass: 'person' };
  if (FEELING_IDS.has(id)) return { ...sym, semanticClass: 'feeling' };
  if (PLACE_IDS.has(id)) return { ...sym, semanticClass: 'place' };
  if (TIME_NAMED_IDS.has(id)) return { ...sym, semanticClass: 'time-named' };
  if (SOCIAL_PHRASE_IDS.has(id)) return { ...sym, semanticClass: 'social-phrase' };
  if (QUESTION_IDS.has(id)) return { ...sym, semanticClass: 'question' };
  if (SLANG_IDS.has(id)) return { ...sym, semanticClass: 'slang' };
  if (id.startsWith('ltr_')) return { ...sym, semanticClass: 'letter' };
  if (id.startsWith('num')) return { ...sym, semanticClass: 'number' };
  return sym;
}

const SYMBOLS: Record<string, AacSymbol> = Object.fromEntries(
  [...symEntries, ...CATEGORY_SYMBOLS, ...SUB_SYMBOLS, ...COMMON_SYMBOLS].map(([id, sym]) => [
    id,
    classifyExisting(id, sym),
  ])
);

void SUB_PAGES; // referenced below where PAGES is being filled

// Phrase table — exists so `phr:KEY` cells stay terse.
const PHRASES: Record<string, { text: string; label?: string; emoji?: string; color?: string }> = {
  EXTRA_WORDS: { text: 'And It The Up', label: 'EXTRA WORDS', emoji: '📚' },
};

// ---------- pages ----------
// Verbs that have a context follow-on page get the `id>page` syntax — tapping
// inserts the verb AND opens the follow-on with likely next words.
const homeRows: (string | Cell)[][] = [
  [
    'fld:abc123',
    'fld:people',
    'fld:question',
    'fld:actions',
    'fld:social',
    'fld:places',
    'fld:time',
    'fld:groups',
    'fld:describe',
    'good',
  ],
  ['clear', 'I', 'me', 'to', 'come', 'that', 'a-', 'the', 'and', 'more'],
  [
    'period',
    'my',
    'is',
    'eat>eat_followon',
    'drink>drink_followon',
    'finish',
    'get',
    'all',
    'at',
    'fld:colors',
  ],
  ['fld:extra_words', 'it', 'can', 'go', 'help', 'open', 'put', 'in', 'for', 'on'],
  ['here', 'you', 'do', 'like', 'play>play_followon', 'read', 'stop', 'out', 'up', 'off'],
  ['yes', 'your', 'no', 'want', 'take', 'tell', 'turn', 'watch>watch_followon', 'down', 'with'],
];

const PAGES: Record<string, Page> = {};

PAGES['home'] = {
  id: 'home',
  title: 'Home',
  rows: ROWS,
  cols: COLS,
  cells: pad(homeRows.flatMap((r) => r.map(toCell))),
};

// ----- People -----
PAGES['people_p1'] = mkPage(
  'people_p1',
  'People',
  [
    ['home', 'PEOPLE_label', '.', 'family', 'mom', 'dad', 'grandma', 'grandpa', 'husband', 'wife'],
    ['.', 'mine', '.', 'Talmage', 'Abraham', 'Hunt', 'camie', 'baby', 'and', 'lock'],
    ['they', 'their', 'them', '.', '.', '.', '.', 'big', 'sister', 'brother'],
    ['she', 'her', '.', 'friend', '.', '.', '.', 'little', 'girl', 'boy'],
    ['he', 'his', 'him', '.', '.', '.', '.', '.', 'children', 'child'],
    [
      'we',
      'our',
      'us',
      'fld:conversation_group',
      'fld:school_people',
      'fld:jobs',
      '.',
      'kid',
      '.',
      'next:people_p2',
    ],
  ],
  { next: 'people_p2' }
);

// PEOPLE p2 — placeholder; the original photo only shows page 1.
PAGES['people_p2'] = mkPage(
  'people_p2',
  'People (page 2)',
  [
    ['home', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', 'lock'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['prev:people_p1', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ],
  { prev: 'people_p1' }
);

// ----- Questions -----
PAGES['question_p1'] = mkPage('question_p1', 'Questions', [
  [
    'home',
    'fld:people',
    'question_mark',
    'exclaim',
    '.',
    '.',
    '.',
    '.',
    '.',
    'fld:social_questions',
  ],
  ['am_I', '.', 'what', 'when', 'where', 'how', '.', 'a-', 'the', '.'],
  ['would', 'are', 'is', 'was', 'were', 'who', 'why', 'which', '.', '.'],
  ['will', 'could', 'can', '.', '.', '.', '.', '.', '.', '.'],
  ['have', 'had', 'do', 'does', '.', '.', '.', '.', '.', 'question_word'],
  ['has', 'did', "won't", '.', '.', 'What_will_we_do', '.', '.', 'Guess_what', '.'],
]);

// ----- Actions A-Z -----
PAGES['actions_p1'] = mkPage(
  'actions_p1',
  'Actions A-Z',
  [
    ['home', 'answer', 'buy', 'call', 'clean', 'cook', 'color', 'close', 'drive', 'give'],
    ['fld:actions_az', 'dance', 'find', 'feel', 'draw', 'hurt', 'hear', 'know', 'listen', 'look'],
    ['would', 'are', 'was', 'were', 'jump', 'learn', 'leave', 'love', 'make', 'need'],
    ['will', 'could', 'line_up', 'pull', 'push', 'remember', 'ride', 'say', 'see', 'show'],
    ['have', 'had', 'run', 'shop', 'sing', 'sit', 'sleep', 'talk', 'walk', 'next:actions_p2'],
    ['think', "let's", "don't", 'stand', 'swim', 'swing', 'write', 'wash', 'wear', 'work'],
  ],
  { next: 'actions_p2' }
);

PAGES['actions_p2'] = mkPage(
  'actions_p2',
  'Actions A-Z (page 2)',
  [
    ['ask', 'balance', 'blow', 'blush', 'bowl', 'brush', 'catch', 'chew', 'clap', 'cry'],
    ['home', 'cut', 'dress_up', 'dry', 'email', 'fall', 'fly', 'forget', 'guess', 'hate'],
    ['.', '.', 'told', 'hope', 'kick', 'kiss', 'live', 'lose', 'meet', '.'],
    ['.', '.', 'move', 'nap', 'paint', 'pray', 'smile', 'smell', 'speak', 'squeeze'],
    ['.', 'taste', 'throw', 'touch', 'trouble', 'try', 'understand', 'use', 'wait', 'wish'],
    [
      'prev:actions_p1',
      '.',
      'brush_teeth',
      'wash_hair',
      'bathe',
      'shower',
      'wash_hands',
      'polish_nails',
      '.',
      '.',
    ],
  ],
  { prev: 'actions_p1' }
);

// ----- Social -----
PAGES['social_p1'] = mkPage(
  'social_p1',
  'Social',
  [
    [
      'home',
      'fld:people',
      'fld:texting',
      'I_spy',
      'please',
      'thank_you',
      'youre_welcome',
      'okay',
      '.',
      'fld:social_questions',
    ],
    [
      'clear',
      'hello',
      'hey_there',
      'good_dots',
      'nice_to_meet',
      'scared',
      'problem',
      'I_love_u',
      'wait',
      'then',
    ],
    [
      'hows_going',
      'how_r_u',
      'whats_up',
      'goodbye',
      'Im',
      'hungry',
      'thirsty',
      'tired',
      'sick',
      'leave_me_alone',
    ],
    [
      'your_day',
      'weekend_q',
      'maybe',
      'be_quiet',
      'my_day_was',
      'awesome',
      'cool_excl',
      'great',
      'funny',
      'I_love_it',
    ],
    [
      'say_q',
      'Im_sorry',
      'sometimes',
      'bathroom',
      'a_little_bit',
      'No_way',
      'oh_my',
      'I_dont_want_to',
      'uh_oh',
      'OMG',
    ],
    [
      'yes',
      'I_dont_know',
      'no',
      'maybe',
      'whatever',
      'oh_no',
      'MY_DEVICE',
      'please_be_patient',
      'let_me_show_you',
      'next:social_p2',
    ],
  ],
  { next: 'social_p2' }
);

// SOCIAL p2 — placeholder for the page beyond what was photographed.
PAGES['social_p2'] = mkPage(
  'social_p2',
  'Social (page 2)',
  [
    ['home', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', 'lock'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['prev:social_p1', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ],
  { prev: 'social_p1' }
);

// SOCIAL_QUESTIONS sub-folder — the photo of Questions shows it in the corner
// linking to a social-questions page; we render a small page of common social
// question phrases derived from the SOCIAL p1 photo.
PAGES['social_questions_p1'] = mkPage('social_questions_p1', 'Social Questions', [
  ['home', 'how_r_u', 'whats_up', 'your_day', 'weekend_q', 'say_q', '.', '.', '.', '.'],
  ['.', 'hows_going', 'What_will_we_do', 'Guess_what', '.', '.', '.', '.', '.', 'lock'],
  ['.', 'what', 'when', 'where', 'how', 'who', 'why', 'which', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);

// ----- Texting (sub-folder of social) -----
PAGES['texting_p1'] = mkPage('texting_p1', 'Texting', [
  ['home', '.', 'bam', 'bang', 'boom', 'clang', 'crack', 'crash', 'splash', '.'],
  ['clear', '.', 'Allergy', 'probably', 'Wow', 'Yikes', '.', '.', '.', '.'],
  ['Aura_Points', 'basic', 'bruh', 'cap', 'drip', 'fam', 'hits_different', 'oof', 'rizz', '.'],
  ['serving', 'skibidi', 'Stan', 'straight_fire', 'thats_tuff', 'unc', 'yeet', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', 'howl_awards', '.', '.', '.', '.', '.', 'it_hurts_my_feelings', 'I_am_cool', '.'],
]);

// ----- Places -----
// The top row in the photo shows REST'RNT, STORES, GEOGRAP labels — those are
// folder shortcuts to dedicated sub-pages.
PAGES['places_p1'] = mkPage(
  'places_p1',
  'Places',
  [
    [
      'home',
      'building',
      'airport',
      'aquarium',
      'bank',
      'place',
      'bowl_alley',
      'fld:restaurants',
      'fld:stores',
      'fld:geography',
    ],
    [
      'anywhere',
      'church',
      'doctor',
      'to',
      'grocery',
      'mall',
      'movie',
      'restaurant',
      'store',
      'lock',
    ],
    [
      'home_place',
      'house',
      'bathroom',
      'bed',
      'bedroom',
      'closet',
      'dining_rm',
      'kitchen',
      'living_rm',
      'room',
    ],
    [
      'outside',
      'beach',
      'camp',
      'farm',
      'garden',
      'jungle_gym',
      'lake',
      'ocean',
      'park',
      'playgrnd',
    ],
    [
      'pond',
      'pool',
      'river',
      'yard',
      'zoo',
      'baseball',
      'basketball',
      'football',
      'soccer',
      'next:places_p2',
    ],
    [
      'elevator',
      'school',
      'bus',
      'class',
      'library',
      'lunch',
      'Ranch_View',
      'Thunder_Ridge',
      'OT',
      'speech_room',
    ],
  ],
  { next: 'places_p2' }
);

PAGES['places_p2'] = mkPage(
  'places_p2',
  'Places (page 2)',
  [
    ['home', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', 'and', 'lock'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['prev:places_p1', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ],
  { prev: 'places_p1' }
);

// ----- Time -----
// TELL TIME and ACTIVITIES are folder shortcuts in the photo.
PAGES['time_p1'] = mkPage(
  'time_p1',
  'Time',
  [
    [
      'home',
      'Time_Date',
      'five_more_min',
      'day',
      'night',
      '.',
      'time',
      'appt',
      'fld:tell_time',
      'fld:activities',
    ],
    [
      'last_nite',
      'morning',
      'afternoon',
      'tonight',
      '.',
      'yesterday',
      'today',
      'tomorrow',
      'now',
      'lock',
    ],
    ['Its_time_to', '.', 'bedtime', '.', 'month', 'Jan', 'Feb', 'March', 'before', 'after'],
    ['Today_is', 'last', 'next', '.', '.', 'April', 'May', 'June', 'early', 'late'],
    ['Sun', 'Mon', 'Tues', 'week', 'weekend', 'July', 'August', 'Sept', 'soon', 'later'],
    ['Wed', 'Thur', 'Fri', 'Sat', 'DATE', 'Oct', 'Nov', 'Dec', 'year_2024', 'next:time_p2'],
  ],
  { next: 'time_p2' }
);

PAGES['time_p2'] = mkPage(
  'time_p2',
  'Time (page 2)',
  [
    ['home', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['clear', '.', 'season', 'spring', 'summer', '.', '.', '.', '.', 'lock'],
    ['period', '.', '.', 'fall_season', 'winter', '.', 'always', 'never', '.', '.'],
    ['Tomorrow_will_be', '.', '.', '.', '.', '.', 'until', '.', '.', '.'],
    ['Yesterday_was', '.', '.', '.', '.', '.', '.', '.', '.', 'year'],
    ['prev:time_p1', '.', 'second', 'minute', 'hour', '.', '.', '.', '.', '.'],
  ],
  { prev: 'time_p1' }
);

// ----- Groups (categories directory) -----
// Reproduces IMG_4927 — a multi-row grid of sub-category folders.
PAGES['groups_p1'] = mkPage('groups_p1', 'Groups', [
  [
    'home',
    'fld:appliances',
    'fld:art',
    'fld:body',
    'fld:imagine',
    'fld:party',
    'fld:technology',
    'fld:bugs',
    'fld:health',
    'fld:alexa',
  ],
  [
    'fld:holidays',
    'fld:hygiene',
    'fld:jokes',
    'fld:clothes',
    'fld:containers',
    'fld:drinks',
    'fld:food',
    'fld:furniture',
    'fld:geography',
    'fld:hey_siri',
  ],
  [
    'fld:numbers_grp',
    'fld:phonics',
    'fld:nature',
    'fld:jobs_grp',
    'fld:kitchen_grp',
    'fld:money',
    'fld:music',
    'fld:dinosaur',
    'fld:animal_sounds',
    'fld:visual_scenes',
  ],
  [
    'fld:tips',
    'fld:sports',
    'fld:reading',
    'fld:school_grp',
    'fld:sensory',
    'fld:shapes_colors',
    'fld:space',
    'fld:tools',
    'fld:news',
    'fld:writing_apps',
  ],
  [
    'fld:wordpower_credit',
    'fld:more_words',
    'fld:extra_pg2',
    'fld:extra_pg3',
    'fld:photos',
    'fld:videos',
    'fld:stories_scripts',
    'fld:tv_movies',
    'fld:vehicles',
    'fld:weather',
  ],
  [
    'fld:pets',
    'fld:farm',
    'fld:wild',
    'fld:birds',
    'fld:water',
    'fld:sea',
    'fld:toys_games',
    'fld:games_grp',
    'fld:desert',
    '.',
  ],
]);

// ----- Colors -----
// Replicates IMG_4934: rich color picker with the standard verb-frame on the
// left and chromatic cells on the right. Stays-on-select so the user can
// compose multi-word phrases like "I want red" without bouncing back home.
PAGES['colors_p1'] = mkPage(
  'colors_p1',
  'Colors',
  [
    [
      'home',
      '.',
      'question_mark',
      'again_t',
      'please',
      '.',
      'fld:position_words',
      'fld:groups',
      'fld:describe',
      'p_play>play_followon',
    ],
    ['clear', 'I', 'what', 'to', '.', 'that', 'a-', 'the', 'and', 'more'],
    [
      'period',
      'my',
      'is',
      '.',
      'color_verb',
      'color_blackwhite',
      'col_red',
      'col_orange',
      'col_yellow',
      'col_green',
    ],
    [
      'morph:delete',
      'it',
      'can',
      '.',
      '.',
      'color_brownwhite',
      'put',
      'col_blue',
      'col_purple',
      'col_pink',
    ],
    ['morph:plural', 'you', 'do', '.', '.', '.', '.', 'col_black', 'col_white', 'col_brown'],
    ['yes', 'your', 'no', '.', '.', '.', '.', 'col_gold', 'col_silver', 'col_tan'],
  ],
  { staysOnSelect: true }
);

// ----- Position Words (IMG_4933) -----
PAGES['position_words_p1'] = mkPage(
  'position_words_p1',
  'Position Words',
  [
    [
      'home',
      'pw_if',
      'pw_then',
      'pw_as',
      'pw_again2',
      'pw_around',
      'pw_another',
      'pw_top',
      'pw_above',
      'pw_over2',
    ],
    [
      'pw_any',
      '.',
      'pw_away',
      '.',
      'pw_but2',
      'pw_or2',
      'pw_an',
      'pw_bottom',
      'pw_below',
      'pw_under2',
    ],
    [
      'pw_every',
      'pw_none',
      'pw_beside',
      'pw_next_to',
      'pw_side',
      '.',
      'pw_front',
      'pw_back',
      'pw_behind',
      'lock',
    ],
    [
      'pw_some2',
      'pw_nothing',
      '.',
      'pw_between',
      'pw_middle',
      'pw_through',
      '.',
      'pw_of',
      '.',
      'pw_some2',
    ],
    [
      'pw_here2',
      'pw_there',
      '.',
      'pw_because2',
      'pw_by',
      'pw_enough',
      'pw_from',
      'pw_up2',
      '.',
      'pw_al',
    ],
    [
      'pw_not2',
      'pw_dont',
      'pw_this2',
      '.',
      'pw_these',
      'pw_those',
      '.',
      'pw_left',
      'pw_down2',
      'pw_right',
    ],
  ],
  { staysOnSelect: true }
);

// ----- Watch follow-on (IMG_4935) -----
PAGES['watch_followon'] = mkPage(
  'watch_followon',
  'Watch',
  [
    ['home', '.', 'question_mark', '.', 'please', '.', '.', 'fld:groups', 'fld:describe', 'give'],
    ['clear', 'I', 'me', 'to', '.', 'that', 'a-', 'the', 'and', 'more'],
    ['period', 'my', 'is', 'w_TV', 'w_movie', 'w_youtube', 'w_netflix', 'w_disney', 'w_elmo', '.'],
    [
      'morph:delete',
      'it',
      'morph:past',
      'w_tvshow',
      'w_cartoon',
      '.',
      'w_magicbus',
      'w_nick',
      'w_pbskids',
      '.',
    ],
    [
      'morph:plural',
      'you',
      'morph:progressive',
      'w_gameshow',
      'w_turn_on',
      'w_turn_up',
      '.',
      'w_sesame',
      '.',
      '.',
    ],
    [
      'yes',
      'your',
      'this',
      'fld:sports',
      'w_channel',
      'w_turn_off',
      'w_turn_dn',
      'watch',
      '.',
      'with',
    ],
  ],
  { staysOnSelect: true }
);

// ----- Eat follow-on (IMG_4938) -----
PAGES['eat_followon'] = mkPage(
  'eat_followon',
  'Eat',
  [
    [
      'home',
      'fld:drinks',
      'question_mark',
      'fld:breakfast',
      'fld:meals',
      'fld:snacks',
      'fld:fruit_veg',
      'fld:groups',
      'fld:describe',
      'fld:dessert',
    ],
    ['clear', 'I', 'me', 'to', 'please', 'that', 'a-', 'the', 'and', 'more'],
    [
      'period',
      'my',
      'eat',
      'e_apple_sauce',
      'e_candy',
      'e_cookie',
      'e_fruit_snack',
      '.',
      'at',
      'e_food',
    ],
    [
      'morph:delete',
      'it',
      'e_ate',
      'e_cheese',
      'e_crackers',
      'e_goldfish',
      'e_peanut_butter',
      'e_popcorn',
      '.',
      'e_snack',
    ],
    [
      'morph:plural',
      'you',
      'morph:progressive',
      'e_pretzels',
      'e_nuts',
      'e_pizza',
      'e_pudding',
      'e_yogurt',
      '.',
      '.',
    ],
    [
      'yes',
      'your',
      'this',
      'e_breakfast',
      'e_lunch',
      'e_dinner',
      'e_feast',
      'e_chips',
      'e_salsa',
      'with',
    ],
  ],
  { staysOnSelect: true }
);

// ----- Drink follow-on (IMG_4940) -----
PAGES['drink_followon'] = mkPage(
  'drink_followon',
  'Drink',
  [
    [
      'home',
      'fld:drinks',
      'question_mark',
      'fld:breakfast',
      'fld:meals',
      'fld:snacks',
      'fld:fruit_veg',
      'fld:groups',
      'fld:describe',
      'fld:dessert',
    ],
    ['clear', 'I', 'me', 'to', 'please', 'that', 'a-', 'the', 'and', 'more'],
    [
      'period',
      'my',
      '.',
      'd_drink',
      'd_water',
      'd_juice',
      'd_milk',
      'd_choc_milk',
      '.',
      'fld:condiments',
    ],
    [
      'morph:delete',
      'it',
      'd_drank',
      '.',
      'd_apple_juice',
      'd_lemonade',
      '.',
      'd_juice_box',
      'of',
      'd_OJ',
    ],
    [
      'morph:plural',
      'you',
      'morph:progressive',
      'd_soda',
      'd_coke',
      'd_sprite',
      'd_shake',
      'd_cream',
      'd_sugar',
      'd_ice',
    ],
    [
      'yes',
      'your',
      'this',
      'd_small',
      'd_medium',
      'd_large',
      'd_iced_tea',
      'd_hot_tea',
      'd_coffee',
      'with',
    ],
  ],
  { staysOnSelect: true }
);

// ----- Play follow-on (IMG_4936/4937 — 2 pages) -----
PAGES['play_followon'] = mkPage(
  'play_followon',
  'Play',
  [
    [
      'home',
      'fld:people',
      'question_mark',
      'again_t',
      'please',
      'p_game',
      '.',
      'fld:groups',
      'fld:describe',
      'give',
    ],
    ['clear', 'I', 'what', 'to', 'p_wii', 'that', 'a-', 'the', 'and', 'more'],
    [
      'period',
      'my',
      'is',
      'p_award',
      'p_sport',
      'p_baseball',
      'p_basketball',
      'p_biking',
      'p_bowling',
      'fld:colors',
    ],
    [
      'she',
      'it',
      'can',
      'p_medal',
      'p_team',
      'p_fishing',
      'p_football',
      'p_gymnastics',
      'p_horseback',
      'p_sports',
    ],
    [
      'he',
      'you',
      'do',
      'fld:toys_games',
      'p_play',
      'p_racing',
      'p_running',
      'p_skating',
      'p_skateboard',
      'next:play_followon_p2',
    ],
    [
      "let's",
      'your',
      'no',
      'fld:games_grp',
      'p_skiing',
      'p_soccer',
      'p_swimming',
      'p_tennis',
      '.',
      'with',
    ],
  ],
  { staysOnSelect: true, next: 'play_followon_p2' }
);

PAGES['play_followon_p2'] = mkPage(
  'play_followon_p2',
  'Play (page 2)',
  [
    [
      'home',
      '.',
      'question_mark',
      'again_t',
      'please',
      'p_game',
      '.',
      'fld:groups',
      'fld:describe',
      'give',
    ],
    ['clear', 'I', 'what', 'to', 'p_wii', 'that', 'a-', 'the', 'and', 'more'],
    ['period', 'my', 'is', 'p_sport', '.', '.', '.', '.', '.', 'fld:colors'],
    ['she', 'it', 'can', 'p_dodgeball', 'p_golf', 'p_hockey', 'p_pilates', '.', '.', 'p_sports'],
    [
      'he',
      'you',
      'do',
      'p_play',
      'p_weightlift',
      'p_wrestling',
      'p_yoga',
      'p_volleyball',
      '.',
      '.',
    ],
    [
      "let's",
      'your',
      'prev:play_followon',
      '.',
      '.',
      '.',
      'p_orioles',
      'p_ravens',
      'p_yankees',
      'with',
    ],
  ],
  { staysOnSelect: true, prev: 'play_followon' }
);

// ----- Extra Words -----
PAGES['extra_words_p1'] = mkPage('extra_words_p1', 'Extra Words', [
  ['home', 'and', 'it', 'the', 'up', 'a-', 'an', 'or', 'but', 'because'],
  ['.', 'so', 'if', 'with', 'without', 'about', 'after', 'before', 'into', 'lock'],
  ['.', 'over', 'under', 'around', 'through', 'between', 'across', 'against', 'along', 'beside'],
  [
    '.',
    'something',
    'someone',
    'somewhere',
    'anything',
    'anyone',
    'anywhere',
    'everyone',
    'everything',
    'everywhere',
  ],
  [
    '.',
    'nothing',
    'nobody',
    'nowhere',
    'always',
    'never',
    'sometimes',
    'often',
    'rarely',
    'usually',
  ],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);

// Generic stub used by sub-folder pages we haven't fully populated yet. Each
// is a one-page placeholder with a Home cell so navigation always works.
function stubPage(id: string, title: string): Page {
  return mkPage(id, title, [
    ['home', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', 'lock'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ]);
}

// Single-page sub-folders referenced from elsewhere.
PAGES['restaurants_p1'] = stubPage('restaurants_p1', 'Restaurants');
PAGES['stores_p1'] = stubPage('stores_p1', 'Stores');
PAGES['geography_p1'] = stubPage('geography_p1', 'Geography');
PAGES['tell_time_p1'] = stubPage('tell_time_p1', 'Tell Time');
PAGES['activities_p1'] = stubPage('activities_p1', 'Activities');
PAGES['describe_az_p1'] = stubPage('describe_az_p1', 'Describe A-Z');
PAGES['actions_az_p1'] = stubPage('actions_az_p1', 'Actions A-Z (alpha)');
PAGES['conversation_group_p1'] = stubPage('conversation_group_p1', 'Conversation Group');
PAGES['school_people_p1'] = stubPage('school_people_p1', 'School People');
PAGES['jobs_p1'] = stubPage('jobs_p1', 'Jobs');

// Animals
PAGES['pets_p1'] = mkPage('pets_p1', 'Pets', [
  [
    'home',
    'an_dog',
    'an_cat',
    'an_bird',
    'an_fish',
    'an_hamster',
    'an_rabbit',
    'an_turtle',
    'an_lizard',
    'an_snake',
  ],
  ['.', 'an_guinea_pig', 'an_mouse', 'an_rat', 'an_ferret', 'an_parrot', '.', '.', '.', 'lock'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);
PAGES['farm_p1'] = mkPage('farm_p1', 'Farm Animals', [
  [
    'home',
    'an_cow',
    'an_pig',
    'an_sheep',
    'an_goat',
    'an_chicken',
    'an_horse',
    'an_duck',
    'an_rooster',
    'an_donkey',
  ],
  ['.', 'an_goose', 'an_turkey', 'an_lamb', 'an_calf', 'an_bull', '.', '.', '.', 'lock'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);
PAGES['wild_p1'] = mkPage('wild_p1', 'Wild Animals', [
  [
    'home',
    'an_lion',
    'an_tiger',
    'an_bear',
    'an_elephant',
    'an_giraffe',
    'an_zebra',
    'an_monkey',
    'an_kangaroo',
    'an_panda',
  ],
  [
    '.',
    'an_wolf',
    'an_fox',
    'an_deer',
    'an_moose',
    'an_skunk',
    'an_squirrel',
    'an_raccoon',
    'an_bat',
    'lock',
  ],
  [
    '.',
    'an_gorilla',
    'an_hippo',
    'an_rhino',
    'an_cheetah',
    'an_leopard',
    'an_jaguar',
    'an_camel',
    'an_koala',
    '.',
  ],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);
PAGES['birds_p1'] = mkPage('birds_p1', 'Birds', [
  [
    'home',
    'an_eagle',
    'an_owl',
    'an_hawk',
    'an_robin',
    'an_sparrow',
    'an_pigeon',
    'an_seagull',
    'an_penguin',
    'an_flamingo',
  ],
  ['.', 'an_peacock', 'an_swan', 'an_ostrich', 'an_woodpecker', 'an_crow', '.', '.', '.', 'lock'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);
PAGES['water_p1'] = mkPage('water_p1', 'Water Animals', [
  [
    'home',
    'an_fish',
    'an_shark',
    'an_whale',
    'an_dolphin',
    'an_octopus',
    'an_crab',
    'an_lobster',
    'an_jellyfish',
    'an_seahorse',
  ],
  ['.', 'an_starfish', 'an_seal', 'an_otter', 'an_eel', 'an_squid', '.', '.', '.', 'lock'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);
PAGES['sea_p1'] = stubPage('sea_p1', 'Sea');

// Food / drinks
PAGES['food_p1'] = mkPage('food_p1', 'Food', [
  [
    'home',
    'fd_pizza',
    'fd_sandwich',
    'fd_burger',
    'fd_hotdog',
    'fd_taco',
    'fd_pasta',
    'fd_rice',
    'fd_soup',
    'fd_salad',
  ],
  [
    '.',
    'fd_apple',
    'fd_banana',
    'fd_orange',
    'fd_grape',
    'fd_strawberry',
    'fd_watermelon',
    'fd_pineapple',
    'fd_pear',
    'lock',
  ],
  [
    '.',
    'fd_carrot',
    'fd_potato',
    'fd_corn',
    'fd_broccoli',
    'fd_tomato',
    'fd_cucumber',
    'fd_lettuce',
    'fd_onion',
    '.',
  ],
  [
    '.',
    'fd_bread',
    'fd_cheese',
    'fd_egg',
    'fd_butter',
    'fd_yogurt',
    'fd_cereal',
    'fd_pancake',
    'fd_waffle',
    '.',
  ],
  ['.', 'fd_chicken', 'fd_beef', 'fd_fish_food', 'fd_bacon', 'fd_steak', 'fd_meat', '.', '.', '.'],
  [
    'back',
    'fd_cookie',
    'fd_cake',
    'fd_icecream',
    'fd_chocolate',
    'fd_candy',
    'fd_donut',
    'fd_brownie',
    'fd_cupcake',
    '.',
  ],
]);
PAGES['drinks_p1'] = mkPage('drinks_p1', 'Drinks', [
  [
    'home',
    'dr_water',
    'dr_milk',
    'dr_juice',
    'dr_soda',
    'dr_lemonade',
    'dr_tea',
    'dr_coffee',
    'dr_smoothie',
    'dr_chocolate_milk',
  ],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', 'lock'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);

// Body parts
PAGES['body_p1'] = mkPage('body_p1', 'Body', [
  [
    'home',
    'b_head',
    'b_face',
    'b_eye',
    'b_ear',
    'b_nose',
    'b_mouth',
    'b_tooth',
    'b_tongue',
    'b_neck',
  ],
  [
    '.',
    'b_shoulder',
    'b_arm',
    'b_elbow',
    'b_hand',
    'b_finger',
    'b_chest',
    'b_stomach',
    'b_back',
    'lock',
  ],
  ['.', 'b_leg', 'b_knee', 'b_foot', 'b_toe', 'b_hair', 'b_skin', 'b_bone', 'b_brain', 'b_heart'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);

// Clothing
PAGES['clothes_p1'] = mkPage('clothes_p1', 'Clothes', [
  [
    'home',
    'cl_shirt',
    'cl_pants',
    'cl_shorts',
    'cl_dress',
    'cl_skirt',
    'cl_jacket',
    'cl_coat',
    'cl_sweater',
    'cl_hat',
  ],
  [
    '.',
    'cl_socks',
    'cl_shoes',
    'cl_boots',
    'cl_gloves',
    'cl_scarf',
    'cl_pajamas',
    'cl_underwear',
    'cl_swimsuit',
    'lock',
  ],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);

// Vehicles
PAGES['vehicles_p1'] = mkPage('vehicles_p1', 'Vehicles', [
  [
    'home',
    'v_car',
    'v_truck',
    'v_bus',
    'v_train',
    'v_plane',
    'v_helicopter',
    'v_boat',
    'v_ship',
    'v_bike',
  ],
  [
    '.',
    'v_motorcycle',
    'v_scooter',
    'v_skateboard',
    'v_taxi',
    'v_ambulance',
    'v_firetruck',
    'v_police',
    'v_tractor',
    'lock',
  ],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);

// Weather
PAGES['weather_p1'] = mkPage('weather_p1', 'Weather', [
  [
    'home',
    'w_sunny',
    'w_cloudy',
    'w_rainy',
    'w_snowy',
    'w_windy',
    'w_stormy',
    'w_foggy',
    'w_hot',
    'w_cold',
  ],
  [
    '.',
    'w_rainbow',
    'w_lightning',
    'w_thunder',
    'w_tornado',
    'w_hurricane',
    'w_hail',
    '.',
    '.',
    'lock',
  ],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);

// Sports
PAGES['sports_p1'] = mkPage('sports_p1', 'Sports', [
  [
    'home',
    'sp_baseball',
    'sp_basketball',
    'sp_football',
    'sp_soccer',
    'sp_tennis',
    'sp_golf',
    'sp_hockey',
    'sp_volleyball',
    'sp_rugby',
  ],
  [
    '.',
    'sp_swimming',
    'sp_running',
    'sp_skating',
    'sp_skiing',
    'sp_cycling',
    'sp_bowling',
    'sp_boxing',
    'sp_wrestling',
    'lock',
  ],
  [
    '.',
    'sp_gymnastics',
    'sp_dance',
    'sp_yoga',
    'sp_archery',
    'sp_climbing',
    'sp_surfing',
    '.',
    '.',
    '.',
  ],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);

// Music
PAGES['music_p1'] = mkPage('music_p1', 'Music', [
  [
    'home',
    'm_song',
    'm_drums',
    'm_guitar',
    'm_piano',
    'm_violin',
    'm_trumpet',
    'm_flute',
    'm_microphone',
    'm_speaker',
  ],
  ['.', 'm_dance', 'm_sing', 'm_concert', 'm_band', 'm_loud', 'm_quiet', '.', '.', 'lock'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);

// Shapes / Colors share a folder per the photo
PAGES['shapes_colors_p1'] = mkPage('shapes_colors_p1', 'Shapes & Colors', [
  [
    'home',
    'sh_round',
    'sh_square',
    'sh_triangle',
    'sh_rectangle',
    'sh_diamond',
    'sh_oval',
    'sh_star',
    'sh_heart',
    'sh_circle',
  ],
  [
    '.',
    'col_red',
    'col_orange',
    'col_yellow',
    'col_green',
    'col_blue',
    'col_purple',
    'col_pink',
    'col_black',
    'lock',
  ],
  ['.', 'col_white', 'col_brown', 'col_grey', 'col_rainbow', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);

// Numbers
PAGES['numbers_grp_p1'] = mkPage('numbers_grp_p1', 'Numbers', [
  ['home', 'num1', 'num2', 'num3', 'num4', 'num5', 'num6', 'num7', 'num8', 'num9'],
  ['.', 'num0', '.', '.', '.', '.', '.', '.', '.', 'lock'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['back', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
]);

// Apply the populated sub-pages — these override the stubs created above.
for (const [id, page] of SUB_PAGES) {
  PAGES[id] = page;
}
// Common-words pages (More Words folder).
for (const [id, page] of COMMON_PAGES) {
  PAGES[id] = page;
}

// Catch-all stubs for the remaining GROUPS sub-folders the photo shows.
const STUB_FOLDERS = [
  ['appliances', 'Appliances'],
  ['art', 'Art'],
  ['imagine', 'Imagine'],
  ['party', 'Party'],
  ['technology', 'Technology'],
  ['bugs', 'Bugs'],
  ['health', 'Health'],
  ['alexa', 'Alexa'],
  ['hey_siri', 'Hey Siri'],
  ['holidays', 'Holidays'],
  ['hygiene', 'Hygiene'],
  ['jokes', 'Jokes'],
  ['containers', 'Containers'],
  ['furniture', 'Furniture'],
  ['geography', 'Geography'],
  ['phonics', 'Phonics'],
  ['nature', 'Nature'],
  ['jobs_grp', 'Jobs'],
  ['kitchen_grp', 'Kitchen'],
  ['money', 'Money'],
  ['dinosaur', 'Dinosaur'],
  ['animal_sounds', 'Animal Sounds'],
  ['visual_scenes', 'Visual Scenes'],
  ['tips', 'Tips for WordPower'],
  ['reading', 'Reading'],
  ['school_grp', 'School'],
  ['sensory', 'Sensory'],
  ['space', 'Space'],
  ['tools', 'Tools'],
  ['news', 'News'],
  ['writing_apps', 'Writing to Apps'],
  ['wordpower_credit', 'WordPower 60'],
  ['extra_pg1', 'Extra Pg 1'],
  ['extra_pg2', 'Extra Pg 2'],
  ['extra_pg3', 'Extra Pg 3'],
  ['photos', 'Photos'],
  ['videos', 'Videos'],
  ['stories_scripts', 'Stories & Scripts'],
  ['tv_movies', 'TV / Movies'],
  ['toys_games', 'Toys / Games'],
  ['games_grp', 'Games'],
  ['desert', 'Desert'],
];
for (const [id, title] of STUB_FOLDERS) {
  PAGES[`${id}_p1`] = stubPage(`${id}_p1`, title);
}

// ----- Describe -----
PAGES['describe_p1'] = mkPage(
  'describe_p1',
  'Describe',
  [
    ['home', 'big', 'little', 'too', 'very', 'really', 'so', 'okay', 'bad', 'good'],
    [
      'fld:describe_az',
      'cold',
      'hot',
      'clean_adj',
      'dirty',
      'happy',
      'sad',
      'fine',
      'yummy',
      'more',
    ],
    ['cool_adj', 'easy', 'hard', 'fast', 'slow', 'hungry', 'thirsty', 'tired', 'sick', 'lock'],
    ['cute', 'full', 'empty', 'loud', 'quiet', 'busy', 'excited', 'great_adj', 'nice', 'proud'],
    [
      'fun',
      'new',
      'old',
      'right',
      'wrong',
      'angry',
      'bored',
      'frustrated',
      'mean',
      'next:describe_p2',
    ],
    [
      'funny_adj',
      'same',
      'different',
      'wet',
      'dry_adj',
      'messy',
      'scared',
      'stinky',
      'uncomfortable',
      'yucky',
    ],
  ],
  { next: 'describe_p2' }
);

PAGES['describe_p2'] = mkPage(
  'describe_p2',
  'Describe (page 2)',
  [
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['home', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', 'lock'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', 'next:describe_p3'],
    ['prev:describe_p1', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ],
  { prev: 'describe_p1', next: 'describe_p3' }
);

PAGES['describe_p3'] = mkPage(
  'describe_p3',
  'Describe (page 3)',
  [
    ['home', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', 'lock'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
    ['prev:describe_p2', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ],
  { prev: 'describe_p2' }
);

// ----- ABC 123 keyboard -----
PAGES['abc123_p1'] = mkPage('abc123_p1', 'ABC 123', [
  ['num1', 'num2', 'num3', 'num4', 'num5', 'num6', 'num7', 'num8', 'num9', 'num0'],
  ['clear', '.', '.', '.', '.', '.', '.', '.', '.', '.'],
  ['ltr_q', 'ltr_w', 'ltr_e', 'ltr_r', 'ltr_t', 'ltr_y', 'ltr_u', 'ltr_i', 'ltr_o', 'ltr_p'],
  ['period', 'ltr_a', 'ltr_s', 'ltr_d', 'ltr_f', 'ltr_g', 'ltr_h', 'ltr_j', 'ltr_k', 'ltr_l'],
  [',', '.', 'ltr_z', 'ltr_x', 'ltr_c', 'ltr_v', 'ltr_b', 'ltr_n', 'ltr_m', 'bksp'],
  ['home', '.', '.', '.', '.', 'space', '.', '.', '.', '.'],
]);

// ---------- folders ----------
function fld(id: string, name: string, emoji: string, rootPageId: string): [string, FolderDef] {
  return [id, { id, name, emoji, color: C.folder, rootPageId }];
}

const FOLDERS: Record<string, FolderDef> = Object.fromEntries([
  // Top-level (from home page)
  fld('people', 'PEOPLE', '👥', 'people_p1'),
  fld('question', 'QUESTION', '❓', 'question_p1'),
  fld('actions', 'ACTIONS', '🏃', 'actions_p1'),
  fld('social', 'SOCIAL', '👋', 'social_p1'),
  fld('places', 'PLACES', '🗺️', 'places_p1'),
  fld('time', 'TIME', '🕐', 'time_p1'),
  fld('groups', 'GROUPS', '🗂️', 'groups_p1'),
  fld('describe', 'DESCRIBE', '🎨', 'describe_p1'),
  fld('abc123', 'ABC 123', '🔤', 'abc123_p1'),
  fld('colors', 'COLORS', '🌈', 'colors_p1'),
  fld('extra_words', 'EXTRA WORDS', '📚', 'extra_words_p1'),
  fld('position_words', 'POSITION WORDS', '📐', 'position_words_p1'),
  // Sub-folders within other pages
  fld('texting', 'TEXTING', '📱', 'texting_p1'),
  fld('social_questions', 'SOCIAL QUESTIONS', '💬', 'social_questions_p1'),
  fld('restaurants', "REST'RNT", '🍴', 'restaurants_p1'),
  fld('stores', 'STORES', '🏬', 'stores_p1'),
  fld('geography', 'GEOGRAPHY', '🗺️', 'geography_p1'),
  fld('tell_time', 'TELL TIME', '🕒', 'tell_time_p1'),
  fld('activities', 'ACTIVITIES', '🎯', 'activities_p1'),
  fld('describe_az', 'DESCRIBE A-Z', '🎨', 'describe_az_p1'),
  fld('actions_az', 'ACTIONS A-Z', '🔤', 'actions_az_p1'),
  fld('conversation_group', 'Conv Group', '💬', 'conversation_group_p1'),
  fld('school_people', 'School People', '🏫', 'school_people_p1'),
  fld('jobs', 'Jobs', '💼', 'jobs_p1'),
  // Groups sub-folders
  fld('pets', 'PETS', '🐾', 'pets_p1'),
  fld('farm', 'FARM', '🚜', 'farm_p1'),
  fld('wild', 'WILD', '🦁', 'wild_p1'),
  fld('birds', 'BIRDS', '🦅', 'birds_p1'),
  fld('water', 'WATER', '🐟', 'water_p1'),
  fld('sea', 'SEA', '🌊', 'sea_p1'),
  fld('food', 'FOOD', '🍽️', 'food_p1'),
  fld('drinks', 'DRINKS', '🥤', 'drinks_p1'),
  fld('body', 'BODY', '🧍', 'body_p1'),
  fld('clothes', 'CLOTHES', '👕', 'clothes_p1'),
  fld('vehicles', 'VEHICLES', '🚗', 'vehicles_p1'),
  fld('weather', 'WEATHER', '🌤️', 'weather_p1'),
  fld('sports', 'SPORTS', '⚽', 'sports_p1'),
  fld('music', 'MUSIC', '🎵', 'music_p1'),
  fld('shapes_colors', 'SHAPES/COLORS', '🔷', 'shapes_colors_p1'),
  fld('numbers_grp', 'NUMBERS', '🔢', 'numbers_grp_p1'),
  // Stub categories (one-page placeholders)
  fld('appliances', 'APPLIANCES', '🍴', 'appliances_p1'),
  fld('art', 'ART', '🎨', 'art_p1'),
  fld('imagine', 'IMAGINE', '✨', 'imagine_p1'),
  fld('party', 'PARTY', '🎉', 'party_p1'),
  fld('technology', 'TECHNOLOGY', '💻', 'technology_p1'),
  fld('bugs', 'BUGS', '🐛', 'bugs_p1'),
  fld('health', 'HEALTH', '🩺', 'health_p1'),
  fld('alexa', 'ALEXA', '🔵', 'alexa_p1'),
  fld('hey_siri', 'HEY SIRI', '📱', 'hey_siri_p1'),
  fld('holidays', 'HOLIDAYS', '🎄', 'holidays_p1'),
  fld('hygiene', 'HYGIENE', '🛁', 'hygiene_p1'),
  fld('jokes', 'JOKES', '😂', 'jokes_p1'),
  fld('containers', 'CONTAINERS', '📦', 'containers_p1'),
  fld('furniture', 'FURNITURE', '🛋️', 'furniture_p1'),
  fld('phonics', 'PHONICS', '🔤', 'phonics_p1'),
  fld('nature', 'NATURE', '🌳', 'nature_p1'),
  fld('jobs_grp', 'JOBS', '💼', 'jobs_grp_p1'),
  fld('kitchen_grp', 'KITCHEN', '🍳', 'kitchen_grp_p1'),
  fld('money', 'MONEY', '💵', 'money_p1'),
  fld('dinosaur', 'DINOSAUR', '🦖', 'dinosaur_p1'),
  fld('animal_sounds', 'ANIMAL SOUNDS', '🔊', 'animal_sounds_p1'),
  fld('visual_scenes', 'VISUAL SCENES', '🖼️', 'visual_scenes_p1'),
  fld('tips', 'TIPS', '💡', 'tips_p1'),
  fld('reading', 'READING', '📖', 'reading_p1'),
  fld('school_grp', 'SCHOOL', '🏫', 'school_grp_p1'),
  fld('sensory', 'SENSORY', '✋', 'sensory_p1'),
  fld('space', 'SPACE', '🚀', 'space_p1'),
  fld('tools', 'TOOLS', '🔧', 'tools_p1'),
  fld('news', 'NEWS', '📰', 'news_p1'),
  fld('writing_apps', 'WRITING', '✍️', 'writing_apps_p1'),
  fld('wordpower_credit', 'WordPwr', '📘', 'wordpower_credit_p1'),
  fld('extra_pg1', 'EXTRA PG 1', '🟦', 'extra_pg1_p1'),
  fld('extra_pg2', 'EXTRA PG 2', '🟦', 'extra_pg2_p1'),
  fld('extra_pg3', 'EXTRA PG 3', '🟦', 'extra_pg3_p1'),
  fld('photos', 'PHOTOS', '📷', 'photos_p1'),
  fld('videos', 'VIDEOS', '🎥', 'videos_p1'),
  fld('stories_scripts', 'STORIES', '📖', 'stories_scripts_p1'),
  fld('tv_movies', 'TV/MOVIES', '📺', 'tv_movies_p1'),
  fld('toys_games', 'TOYS/GAMES', '🧸', 'toys_games_p1'),
  fld('games_grp', 'GAMES', '🎲', 'games_grp_p1'),
  fld('desert', 'DESERT', '🏜️', 'desert_p1'),
  ...SUB_FOLDERS,
  ...COMMON_FOLDERS,
]);

export const wordPower60Config: VocabularyConfig = {
  id: 'wordpower60',
  name: "WordPower 60 (Talmage's talker)",
  description: '10×6 grid replicating WordPower 60 Basic SS by Nancy Inman.',
  rows: ROWS,
  cols: COLS,
  homePageId: 'home',
  pages: PAGES,
  folders: FOLDERS,
  symbols: SYMBOLS,
};
