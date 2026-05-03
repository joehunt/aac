import type { ExpandRequest, LlmService, PredictRequest, TopicRequest } from './llm';
import { sentenceText } from '../state/store';

// Heuristic, deterministic stand-in for the LLM. Good enough to demo the UX
// without an API key and to keep the app functional offline. Three pieces:
// 1. Predict: rank by simple last-word transition affinities + frequency.
// 2. Expand: template-based grammatical expansion using small POS rules.
// 3. Topics: keyword overlap between the partner's recent words and symbol
//    labels/alternates.

// ---------- bigram-ish transition table (last_pos -> likely next_pos) ----------
const POS_NEXT: Record<string, string[]> = {
  pronoun: ['verb'],
  determiner: ['noun', 'adjective'],
  verb: ['determiner', 'pronoun', 'noun', 'preposition', 'adverb'],
  noun: ['verb', 'preposition', 'conjunction', 'punctuation'],
  adjective: ['noun'],
  adverb: ['verb', 'adjective'],
  preposition: ['determiner', 'noun', 'pronoun'],
  conjunction: ['pronoun', 'noun', 'verb'],
  interjection: ['punctuation', 'pronoun'],
  punctuation: [],
  phrase: ['punctuation'],
};

// Boost: words that commonly follow specific words
const FOLLOW_HINTS: Record<string, string[]> = {
  i: ['want', 'like', 'need', 'feel', 'see', 'have', 'go', 'eat', 'know', 'think', 'am'],
  you: ['are', 'have', 'want', 'like', 'know', 'see', 'do', 'help'],
  want: ['to', 'a', 'the', 'more', 'food', 'help', 'pizza', 'water'],
  go: ['to', 'home', 'school', 'park', 'now', 'there'],
  eat: ['food', 'pizza', 'cookie', 'apple', 'sandwich', 'cake', 'now'],
  drink: ['water', 'milk', 'juice', 'more'],
  feel: ['happy', 'sad', 'tired', 'hungry', 'sick', 'good', 'bad'],
  see: ['mom', 'dad', 'friend', 'doctor', 'movie', 'this', 'that'],
  more: ['food', 'water', 'please', 'time', 'cookie', 'milk'],
  help: ['me', 'please', 'now'],
  please: ['help', 'period'],
  the: ['movie', 'park', 'school', 'doctor', 'food', 'cookie', 'apple'],
  a: ['movie', 'cookie', 'sandwich', 'friend', 'book'],
  to: ['the', 'school', 'home', 'park', 'play', 'eat', 'see'],
  is: ['good', 'bad', 'happy', 'sad', 'big', 'small', 'fun', 'cool'],
  am: ['happy', 'sad', 'hungry', 'tired', 'sick', 'bored'],
  not: ['happy', 'good', 'sad', 'tired'],
  thank_you: ['period'],
  bye: ['period'],
  hi: ['mom', 'dad', 'teacher', 'friend'],
  big: ['cake', 'cookie', 'movie', 'ball'],
  small: ['cookie', 'cake', 'apple'],
  birthday: ['party', 'cake', 'present', 'happy', 'today', 'tomorrow'],
};

// Frequency baseline (rough by category)
const FREQ_BOOST: Record<string, number> = {
  i: 4,
  you: 3,
  the: 3,
  a: 2,
  to: 3,
  want: 4,
  go: 3,
  eat: 3,
  please: 3,
  period: 3,
  more: 3,
  yes: 2,
  no: 2,
  like: 3,
  help: 3,
  am: 3,
  is: 3,
  are: 2,
  not: 2,
};

export function createStubService(): LlmService {
  return {
    source: 'stub',
    async predict(req: PredictRequest) {
      // Latency kept small but non-zero to simulate work.
      await tick(20);
      const last = req.sentence.at(-1);
      const usedIds = new Set(req.sentence.map((s) => s.symbolId));
      const scored = req.vocabulary
        .filter((s) => !usedIds.has(s.id))
        .map((s) => {
          let score = 0;
          if (last) {
            const hints = FOLLOW_HINTS[last.symbolId] ?? [];
            const idx = hints.indexOf(s.id);
            if (idx >= 0) score += 100 - idx * 5;
            const lastSym = req.vocabulary.find((v) => v.id === last.symbolId);
            if (lastSym?.partOfSpeech && s.partOfSpeech) {
              const okNext = POS_NEXT[lastSym.partOfSpeech] ?? [];
              if (okNext.includes(s.partOfSpeech)) score += 10;
            }
          } else {
            // No last word — favor sentence starters
            if (s.partOfSpeech === 'pronoun') score += 30;
            if (s.partOfSpeech === 'interjection') score += 15;
          }
          // Conversation overlap: if partner just said this word or alt label, boost
          const partnerText = lastPartnerText(req).toLowerCase();
          if (partnerText) {
            const hits = [s.label, ...(s.alternateLabels ?? [])].some((l) =>
              partnerText.includes(l.toLowerCase())
            );
            if (hits) score += 25;
          }
          score += FREQ_BOOST[s.id] ?? 0;
          if (s.isCore) score += 1;
          return { s, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 6)
        .map((x) => x.s.id);
      return { symbolIds: scored };
    },

    async expand(req: ExpandRequest) {
      await tick(40);
      const text = sentenceText(req.sentence);
      if (!text || req.sentence.length < 2) return { expansions: [] };
      const expansions = stubExpand(text, req.sentence);
      return { expansions };
    },

    async extractTopics(req: TopicRequest) {
      await tick(30);
      const partner = lastPartnerText(req).toLowerCase();
      if (!partner) return { symbolIds: [], concepts: [] };
      const STOPWORDS = new Set([
        'the',
        'a',
        'an',
        'is',
        'are',
        'was',
        'were',
        'be',
        'been',
        'being',
        'and',
        'or',
        'but',
        'so',
        'for',
        'to',
        'of',
        'in',
        'on',
        'at',
        'with',
        'by',
        'from',
        'this',
        'that',
        'these',
        'those',
        'i',
        'you',
        'he',
        'she',
        'we',
        'they',
        'it',
        'me',
        'him',
        'her',
        'us',
        'them',
        'my',
        'your',
        'his',
        'their',
        'our',
        'do',
        'does',
        'did',
        'have',
        'has',
        'had',
        'will',
        'would',
        'can',
        'could',
        'should',
        'may',
        'might',
        'must',
        'not',
        'no',
        'yes',
        'too',
        'very',
        'really',
      ]);
      const tokens = tokenize(partner).filter((t) => t.length >= 3 && !STOPWORDS.has(t));
      const concepts = Array.from(new Set(tokens.filter((t) => t.length > 3))).slice(0, 6);
      const matches = req.vocabulary
        .filter((s) => !s.isCore && s.category !== 'function' && s.category !== 'punctuation')
        .map((s) => {
          const labels = [s.label, ...(s.alternateLabels ?? [])].map((l) => l.toLowerCase());
          let score = 0;
          for (const t of tokens) {
            for (const l of labels) {
              if (l === t) score += 10;
              else if (l.length >= 4 && t.length >= 4 && (l.includes(t) || t.includes(l)))
                score += 4;
            }
          }
          // Birthday-style anticipation: if partner mentions birthday, surface
          // related fringe symbols even without a literal match.
          if (
            partner.includes('birthday') &&
            ['cake', 'birthday', 'happy', 'gift', 'party'].includes(s.id)
          ) {
            score += 10;
          }
          if (
            partner.includes('school') &&
            ['school', 'teacher', 'homework', 'book', 'class'].includes(s.id)
          ) {
            score += 10;
          }
          if (
            (partner.includes('hungry') || partner.includes('eat')) &&
            ['food', 'snack', 'apple', 'pizza', 'cookie', 'sandwich'].includes(s.id)
          ) {
            score += 10;
          }
          return { s, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 10)
        .map((x) => x.s.id);
      return { symbolIds: matches, concepts };
    },
  };
}

function tick(ms: number) {
  return new Promise<void>((res) => setTimeout(res, ms));
}

function lastPartnerText(req: { conversation: { speaker: string; text: string }[] }): string {
  const partner = req.conversation.filter((t) => t.speaker === 'partner');
  return partner
    .slice(-2)
    .map((t) => t.text)
    .join(' ');
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9' ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

// Tiny rule-based expander. Only safe transformations: pronoun normalization,
// article insertion, "to be" insertion when missing, "-ing" for present
// progressive after "I/you/we" + bare verb. Never adds new content words.
function stubExpand(_raw: string, items: { symbolId: string; label: string }[]): string[] {
  const labels = items.map((i) => i.label.toLowerCase());

  // Normalize pronouns at start. Always uppercase "i" → "I"; map oblique
  // pronouns (me/him/her) to their nominative form.
  const pronounMap: Record<string, string> = {
    i: 'I',
    me: 'I',
    him: 'he',
    her: 'she',
    us: 'we',
    them: 'they',
  };
  const norm = labels.map((w, i) => (i === 0 && pronounMap[w] ? pronounMap[w] : w));

  const candidates = new Set<string>();

  // Variant A: literal joined and capitalized
  candidates.add(capitalize(norm.join(' ')) + endingPunct(norm));

  // Variant B: insert "am/are/is" between subject and bare verb-or-adjective
  const subj = norm[0];
  const subjL = subj.toLowerCase();
  const isSubj = (s: string) =>
    ['i', 'you', 'we', 'he', 'she', 'they', 'it'].includes(s.toLowerCase());
  if (isSubj(subj) && norm.length >= 2) {
    const beVerb =
      subjL === 'i' ? 'am' : subjL === 'he' || subjL === 'she' || subjL === 'it' ? 'is' : 'are';
    const second = norm[1];
    // Add "-ing" if second word is a bare verb that takes -ing.
    const ingFormable = [
      'go',
      'eat',
      'play',
      'read',
      'sleep',
      'work',
      'watch',
      'drink',
      'see',
      'hear',
      'help',
      'come',
      'do',
      'make',
    ];
    if (ingFormable.includes(second)) {
      const ing = toIng(second);
      const rest = norm.slice(2);
      // Insert "to the/a" between verb and remaining noun if relevant.
      const tail = articulateTail(rest);
      candidates.add(
        capitalize(`${subj} ${beVerb} ${ing}${tail ? ' ' + tail : ''}`) + endingPunct(norm)
      );
    }
  }

  // Variant C: simple article insertion ("I want pizza" -> "I want a pizza" or "I want some pizza")
  if (norm.length >= 3 && (norm[1] === 'want' || norm[1] === 'need' || norm[1] === 'like')) {
    const obj = norm.slice(2).join(' ');
    if (obj && !startsWithArticle(obj)) {
      const article = chooseArticle(obj);
      candidates.add(capitalize(`${subj} ${norm[1]} ${article} ${obj}`) + endingPunct(norm));
    }
    candidates.add(
      capitalize(
        `${subj} would like ${chooseArticle(norm.slice(2).join(' '))} ${norm.slice(2).join(' ')}`
      ) + '.'
    );
  }

  return Array.from(candidates).slice(0, 3);
}

function endingPunct(words: string[]): string {
  const last = words.at(-1);
  if (last === '.' || last === '?' || last === '!') return '';
  return '.';
}

function capitalize(s: string): string {
  if (!s) return s;
  return s[0].toUpperCase() + s.slice(1);
}

function toIng(verb: string): string {
  if (verb.endsWith('e') && !verb.endsWith('ee')) return verb.slice(0, -1) + 'ing';
  if (/[^aeiou][aeiou][^aeiouwxy]$/.test(verb) && verb.length === 3)
    return verb + verb.slice(-1) + 'ing';
  return verb + 'ing';
}

function articulateTail(words: string[]): string {
  if (!words.length) return '';
  const joined = words.join(' ');
  if (startsWithArticle(joined) || words[0] === 'to' || words[0] === 'home') return joined;
  // For movie/park/store/school we want "to the X"
  const placeNouns = [
    'movie',
    'park',
    'store',
    'school',
    'beach',
    'restaurant',
    'bathroom',
    'bedroom',
    'home',
  ];
  if (placeNouns.includes(words[0])) {
    if (words[0] === 'home') return 'home';
    return `to the ${joined}`;
  }
  return `${chooseArticle(joined)} ${joined}`;
}

function startsWithArticle(s: string): boolean {
  return /^(a |an |the |some |my |your |his |her |our |their )/i.test(s);
}

function chooseArticle(noun: string): string {
  const first = noun.trim()[0]?.toLowerCase() ?? '';
  if (['a', 'e', 'i', 'o', 'u'].includes(first)) return 'an';
  return 'a';
}
