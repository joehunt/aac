import { useAacStore } from '../state/store';
import { HOME_GRID_COLS, HOME_GRID_ROWS, homeGridSymbols } from '../data/coreVocabulary';
import { SymbolButton } from './SymbolButton';

export function HomeGrid() {
  const select = useAacStore((s) => s.selectSymbol);
  const symbols = homeGridSymbols();

  // Build a row-major lookup so missing slots render as placeholders.
  const cell: Record<string, ReturnType<typeof homeGridSymbols>[number]> = {};
  for (const s of symbols) {
    if (s.homeGridPosition) cell[`${s.homeGridPosition.row}-${s.homeGridPosition.col}`] = s;
  }

  return (
    <div
      className="home-grid"
      style={{
        gridTemplateColumns: `repeat(${HOME_GRID_COLS}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${HOME_GRID_ROWS}, minmax(0, 1fr))`,
      }}
      role="grid"
      aria-label="Core vocabulary grid"
    >
      {Array.from({ length: HOME_GRID_ROWS }).map((_, r) =>
        Array.from({ length: HOME_GRID_COLS }).map((_, c) => {
          const sym = cell[`${r}-${c}`];
          if (!sym) return <div key={`${r}-${c}`} className="grid-empty" />;
          return <SymbolButton key={sym.id} symbol={sym} variant="core" onSelect={select} />;
        })
      )}
    </div>
  );
}
