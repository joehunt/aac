import { describe, it, expect } from 'vitest';
import {
  pluralize,
  pastTense,
  progressiveTense,
  thirdSingular,
  comparative,
  superlative,
  adverbial,
} from './morphology';

// English inflection rules silently break when contributors edit the table —
// table-driven tests of a representative slice of regular + irregular forms
// catch regressions cheaply.

describe('pluralize', () => {
  it.each([
    ['cat', 'cats'],
    ['box', 'boxes'],
    ['bus', 'buses'],
    ['baby', 'babies'],
    ['day', 'days'], // vowel-y stays
    ['child', 'children'],
    ['foot', 'feet'],
    ['mouse', 'mice'],
    ['fish', 'fish'],
    ['knife', 'knives'],
    ['Cat', 'Cats'],
  ])('pluralize(%s) → %s', (input, expected) => {
    expect(pluralize(input)).toBe(expected);
  });
});

describe('pastTense', () => {
  it.each([
    ['walk', 'walked'],
    ['bake', 'baked'],
    ['try', 'tried'],
    ['plan', 'planned'],
    ['run', 'ran'],
    ['go', 'went'],
    ['eat', 'ate'],
    ['have', 'had'],
    ['feel', 'felt'],
    ['see', 'saw'],
  ])('pastTense(%s) → %s', (input, expected) => {
    expect(pastTense(input)).toBe(expected);
  });
});

describe('progressiveTense', () => {
  it.each([
    ['walk', 'walking'],
    ['bake', 'baking'],
    ['run', 'running'],
    ['sit', 'sitting'],
    ['lie', 'lying'],
    ['play', 'playing'],
    ['swim', 'swimming'],
    ['make', 'making'],
    ['be', 'being'],
  ])('progressiveTense(%s) → %s', (input, expected) => {
    expect(progressiveTense(input)).toBe(expected);
  });
});

describe('thirdSingular', () => {
  it.each([
    ['walk', 'walks'],
    ['watch', 'watches'],
    ['study', 'studies'],
    ['play', 'plays'],
    ['fix', 'fixes'],
    ['have', 'has'],
    ['do', 'does'],
    ['go', 'goes'],
  ])('thirdSingular(%s) → %s', (input, expected) => {
    expect(thirdSingular(input)).toBe(expected);
  });
});

describe('comparative / superlative', () => {
  it.each([
    ['big', 'bigger', 'biggest'],
    ['happy', 'happier', 'happiest'],
    ['old', 'older', 'oldest'],
    ['beautiful', 'more beautiful', 'most beautiful'],
  ])('compare(%s) → %s / %s', (input, comp, sup) => {
    expect(comparative(input)).toBe(comp);
    expect(superlative(input)).toBe(sup);
  });
});

describe('adverbial', () => {
  it.each([
    ['slow', 'slowly'],
    ['quick', 'quickly'],
    ['happy', 'happily'],
    ['gentle', 'gently'],
    ['basic', 'basically'],
    ['full', 'fully'],
    ['good', 'well'],
    ['bad', 'badly'],
    ['fast', 'fast'], // idiomatic exception
    ['lovely', 'lovely'], // already -ly
  ])('adverbial(%s) → %s', (input, expected) => {
    expect(adverbial(input)).toBe(expected);
  });
});
