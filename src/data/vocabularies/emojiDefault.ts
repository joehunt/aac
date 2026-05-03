import type { Cell, Page, VocabularyConfig } from '../../types';
import { DEFAULT_VOCABULARY, HOME_GRID_COLS, HOME_GRID_ROWS } from '../coreVocabulary';

// Wrap the original 6x9 emoji vocabulary into the new page-based config so it
// can coexist with the WordPower-style hierarchical configs.

const symbolsById = Object.fromEntries(DEFAULT_VOCABULARY.map((s) => [s.id, s]));

function buildHomeCells(): Cell[] {
  const cells: Cell[] = Array.from({ length: HOME_GRID_ROWS * HOME_GRID_COLS }, () => ({
    kind: 'empty',
  }));
  for (const s of DEFAULT_VOCABULARY) {
    if (s.homeGridPosition) {
      const i = s.homeGridPosition.row * HOME_GRID_COLS + s.homeGridPosition.col;
      cells[i] = { kind: 'symbol', symbolId: s.id };
    }
  }
  return cells;
}

const homePage: Page = {
  id: 'home',
  title: 'Home',
  rows: HOME_GRID_ROWS,
  cols: HOME_GRID_COLS,
  cells: buildHomeCells(),
};

export const emojiDefaultConfig: VocabularyConfig = {
  id: 'emoji-default',
  name: 'Emoji default (Phase 0)',
  description: '6×9 emoji-based core vocabulary with searchable fringe.',
  rows: HOME_GRID_ROWS,
  cols: HOME_GRID_COLS,
  homePageId: 'home',
  pages: { home: homePage },
  folders: {},
  symbols: symbolsById,
};
