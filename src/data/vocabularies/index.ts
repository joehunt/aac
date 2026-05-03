import type { VocabularyConfig } from '../../types';
import { emojiDefaultConfig } from './emojiDefault';
import { wordPower60Config } from './wordPower60';

export const VOCABULARIES: VocabularyConfig[] = [emojiDefaultConfig, wordPower60Config];

export function getVocabulary(id: string): VocabularyConfig {
  return VOCABULARIES.find((v) => v.id === id) ?? VOCABULARIES[0];
}
