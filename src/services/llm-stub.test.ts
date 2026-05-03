import { describe, it, expect } from 'vitest';
import { createStubService } from './llm-stub';
import { wordPower60Config } from '../data/vocabularies/wordPower60';
import type { ConversationTurn, SentenceItem } from '../types';

// The stub is the offline fallback when Claude is unreachable. These tests
// guard against regressions in the heuristic predict / expand / topic logic
// — without them, vocabulary edits silently change stub behavior.

const VOCAB = Object.values(wordPower60Config.symbols);
const svc = createStubService();

const sentence = (...labels: string[]): SentenceItem[] =>
  labels.map((l, i) => {
    const sym = VOCAB.find((v) => v.label === l);
    return sym
      ? { symbolId: sym.id, label: sym.label, emoji: sym.emoji }
      : { symbolId: `__test_${i}`, label: l };
  });

const partner = (text: string): ConversationTurn[] => [
  { id: 'p', speaker: 'partner', text, timestamp: Date.now() },
];

describe('stub.predict', () => {
  it('after "I", suggests common verbs', async () => {
    const r = await svc.predict({
      vocabulary: VOCAB,
      sentence: sentence('I'),
      conversation: [],
    });
    // The exact ordering is heuristic-dependent; we just want the obvious
    // continuations present in some position.
    expect(r.symbolIds).toEqual(expect.arrayContaining(['want']));
    expect(r.symbolIds.length).toBeGreaterThan(0);
  });

  it('returns empty for empty vocabulary', async () => {
    const r = await svc.predict({ vocabulary: [], sentence: [], conversation: [] });
    expect(r.symbolIds).toEqual([]);
  });
});

describe('stub.expand', () => {
  it('produces a literal reading for "I go movie"', async () => {
    const r = await svc.expand({
      sentence: sentence('I', 'go', 'movie'),
      conversation: [],
    });
    expect(r.expansions.length).toBeGreaterThan(0);
    // The literal joined-and-capitalized variant is always emitted by the stub.
    expect(r.expansions.some((e) => /I go movie/.test(e))).toBe(true);
  });

  it('returns empty for a single-word sentence', async () => {
    const r = await svc.expand({ sentence: sentence('I'), conversation: [] });
    expect(r.expansions).toEqual([]);
  });
});

// Topic-extraction tests assert by *label* rather than id, since the same
// concept ("cake", "birthday") may be backed by multiple ids in a large
// vocabulary (fd_cake, pa_cake_pa, etc.). We just want to confirm the
// concept made it into the suggestion set.
const labelsOf = (ids: string[]) =>
  ids.map((id) => VOCAB.find((v) => v.id === id)?.label).filter(Boolean) as string[];

describe('stub.extractTopics', () => {
  it('finds birthday-related symbols when partner mentions a birthday', async () => {
    const r = await svc.extractTopics({
      vocabulary: VOCAB,
      conversation: partner('Are you ready for your birthday party?'),
    });
    expect(labelsOf(r.symbolIds)).toEqual(expect.arrayContaining(['birthday']));
  });

  it('finds school-related symbols in a school context', async () => {
    const r = await svc.extractTopics({
      vocabulary: VOCAB,
      conversation: partner('How was school today? Did you finish your homework?'),
    });
    expect(labelsOf(r.symbolIds)).toEqual(expect.arrayContaining(['school']));
  });

  it('does not include bare auxiliaries / pronouns as topics', async () => {
    const r = await svc.extractTopics({
      vocabulary: VOCAB,
      conversation: partner('Are you here?'),
    });
    // "are", "you" should not surface as topic ids — they're stopwords.
    expect(r.symbolIds).not.toContain('are');
    expect(r.symbolIds).not.toContain('you');
  });
});
