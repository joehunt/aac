// English morphology rules for the AAC `-s` / `-ed` / `-ing` modifier cells.
// These are intentionally simple: they handle the common cases and fall back
// to safe defaults. The TTS layer will pronounce odd outputs phonetically.

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
const IRREGULAR_PLURAL: Record<string, string> = {
  child: 'children',
  man: 'men',
  woman: 'women',
  foot: 'feet',
  tooth: 'teeth',
  goose: 'geese',
  mouse: 'mice',
  person: 'people',
  ox: 'oxen',
  leaf: 'leaves',
  knife: 'knives',
  life: 'lives',
  wife: 'wives',
  wolf: 'wolves',
  fish: 'fish',
  sheep: 'sheep',
  deer: 'deer',
};
const IRREGULAR_PAST: Record<string, string> = {
  go: 'went',
  come: 'came',
  see: 'saw',
  eat: 'ate',
  drink: 'drank',
  run: 'ran',
  sit: 'sat',
  stand: 'stood',
  take: 'took',
  give: 'gave',
  do: 'did',
  have: 'had',
  get: 'got',
  put: 'put',
  make: 'made',
  say: 'said',
  tell: 'told',
  think: 'thought',
  feel: 'felt',
  find: 'found',
  fly: 'flew',
  buy: 'bought',
  bring: 'brought',
  catch: 'caught',
  teach: 'taught',
  hear: 'heard',
  read: 'read',
  write: 'wrote',
  sleep: 'slept',
  sing: 'sang',
  speak: 'spoke',
  swim: 'swam',
  know: 'knew',
  grow: 'grew',
  throw: 'threw',
  fall: 'fell',
  leave: 'left',
  meet: 'met',
  win: 'won',
  begin: 'began',
  ride: 'rode',
  rise: 'rose',
  drive: 'drove',
  break: 'broke',
  choose: 'chose',
  forget: 'forgot',
  lose: 'lost',
  is: 'was',
  am: 'was',
  are: 'were',
  hide: 'hid',
};
const IRREGULAR_ING: Record<string, string> = {
  // Most verbs follow rules; this map captures spelling-change exceptions.
  lie: 'lying',
  die: 'dying',
  tie: 'tying',
  be: 'being',
  see: 'seeing',
};

export function pluralize(word: string): string {
  const w = word.trim();
  if (!w) return w;
  const lower = w.toLowerCase();
  if (IRREGULAR_PLURAL[lower]) return matchCase(w, IRREGULAR_PLURAL[lower]);
  // -y → -ies (after consonant)
  if (lower.endsWith('y') && lower.length > 1 && !VOWELS.has(lower[lower.length - 2])) {
    return w.slice(0, -1) + 'ies';
  }
  // -s, -x, -z, -ch, -sh → -es
  if (/(s|x|z|ch|sh)$/i.test(lower)) return w + 'es';
  // -f / -fe → -ves (covered partially in IRREGULAR_PLURAL)
  return w + 's';
}

export function pastTense(word: string): string {
  const w = word.trim();
  if (!w) return w;
  const lower = w.toLowerCase();
  if (IRREGULAR_PAST[lower]) return matchCase(w, IRREGULAR_PAST[lower]);
  // ends with 'e' → just add 'd'
  if (lower.endsWith('e')) return w + 'd';
  // consonant + y → ied
  if (lower.endsWith('y') && lower.length > 1 && !VOWELS.has(lower[lower.length - 2])) {
    return w.slice(0, -1) + 'ied';
  }
  // CVC pattern → double consonant + ed
  if (isCVC(lower)) return w + lower[lower.length - 1] + 'ed';
  return w + 'ed';
}

export function progressiveTense(word: string): string {
  const w = word.trim();
  if (!w) return w;
  const lower = w.toLowerCase();
  if (IRREGULAR_ING[lower]) return matchCase(w, IRREGULAR_ING[lower]);
  // ends with silent 'e' → drop e + ing
  if (
    lower.endsWith('e') &&
    !lower.endsWith('ee') &&
    !lower.endsWith('ye') &&
    !lower.endsWith('oe')
  ) {
    return w.slice(0, -1) + 'ing';
  }
  // CVC pattern → double consonant + ing (run → running)
  if (isCVC(lower)) return w + lower[lower.length - 1] + 'ing';
  return w + 'ing';
}

export function comparative(word: string): string {
  const w = word.trim();
  if (!w) return w;
  if (w.length > 6) return 'more ' + w;
  const lower = w.toLowerCase();
  if (lower.endsWith('y') && lower.length > 1 && !VOWELS.has(lower[lower.length - 2])) {
    return w.slice(0, -1) + 'ier';
  }
  if (lower.endsWith('e')) return w + 'r';
  if (isCVC(lower)) return w + lower[lower.length - 1] + 'er';
  return w + 'er';
}

export function adverbial(word: string): string {
  const w = word.trim();
  if (!w) return w;
  const lower = w.toLowerCase();
  // Words that already end in -ly are unchanged (e.g., "lovely").
  if (lower.endsWith('ly')) return w;
  // Words that don't take -ly idiomatically (English stays the same).
  const noLy = new Set([
    'fast',
    'hard',
    'late',
    'early',
    'high',
    'low',
    'long',
    'far',
    'near',
    'wrong',
  ]);
  if (noLy.has(lower)) return w;
  // Irregular: good → well
  if (lower === 'good') return matchCase(w, 'well');
  // -y → -ily after consonant (happy → happily)
  if (lower.endsWith('y') && lower.length > 1 && !VOWELS.has(lower[lower.length - 2])) {
    return w.slice(0, -1) + 'ily';
  }
  // -le → -ly (gentle → gently)
  if (lower.endsWith('le') && lower.length > 2 && !VOWELS.has(lower[lower.length - 3])) {
    return w.slice(0, -1) + 'y';
  }
  // -ic → -ically (basic → basically)
  if (lower.endsWith('ic')) return w + 'ally';
  // -ll already → just add 'y' (full → fully)
  if (lower.endsWith('ll')) return w + 'y';
  return w + 'ly';
}

// Third-person singular present (he/she/it walks, watches, plays).
const IRREGULAR_3SG: Record<string, string> = {
  have: 'has',
  do: 'does',
  go: 'goes',
  be: 'is',
  am: 'is',
  are: 'is',
};
export function thirdSingular(word: string): string {
  const lower = word.trim().toLowerCase();
  if (IRREGULAR_3SG[lower]) return matchCase(word, IRREGULAR_3SG[lower]);
  // Same morphology rules as plural for regular verbs.
  return pluralize(word);
}

export function superlative(word: string): string {
  const w = word.trim();
  if (!w) return w;
  if (w.length > 6) return 'most ' + w;
  const lower = w.toLowerCase();
  if (lower.endsWith('y') && lower.length > 1 && !VOWELS.has(lower[lower.length - 2])) {
    return w.slice(0, -1) + 'iest';
  }
  if (lower.endsWith('e')) return w + 'st';
  if (isCVC(lower)) return w + lower[lower.length - 1] + 'est';
  return w + 'est';
}

function isCVC(w: string): boolean {
  if (w.length < 3) return false;
  const a = w[w.length - 3];
  const b = w[w.length - 2];
  const c = w[w.length - 1];
  if (VOWELS.has(a) || !VOWELS.has(b) || VOWELS.has(c)) return false;
  if ('wxy'.includes(c)) return false;
  return true;
}

// Preserve original capitalization style (Title-case, lowercase, ALL CAPS).
function matchCase(orig: string, transformed: string): string {
  if (orig === orig.toUpperCase()) return transformed.toUpperCase();
  if (orig[0] === orig[0].toUpperCase()) {
    return transformed[0].toUpperCase() + transformed.slice(1);
  }
  return transformed;
}
