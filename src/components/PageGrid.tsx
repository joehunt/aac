import { type CSSProperties, useCallback } from 'react';
import { useAacStore } from '../state/store';
import type { Cell, Page } from '../types';
import { deriveCellPalette, FOLDER_PALETTE } from '../data/colors';
import { useLongPress } from '../hooks/useLongPress';
import { speak } from '../services/tts';
import { BrandBadge, ColorSwatch, isKnownBrand } from '../data/brandIcons';

interface Props {
  onSpeakText: (text: string) => void;
}

export function PageGrid({ onSpeakText }: Props) {
  const config = useAacStore((s) => s.vocabularyConfig);
  const navStack = useAacStore((s) => s.navStack);
  const select = useAacStore((s) => s.selectSymbol);
  const append = useAacStore((s) => s.appendText);
  const backspace = useAacStore((s) => s.backspaceLast);
  const clear = useAacStore((s) => s.clearSentence);
  const appendComposer = useAacStore((s) => s.appendComposer);
  const backspaceComposer = useAacStore((s) => s.backspaceComposer);
  const commitComposer = useAacStore((s) => s.commitComposer);
  const applyMorph = useAacStore((s) => s.applyMorph);
  const navigatePush = useAacStore((s) => s.navigatePush);
  const navigatePop = useAacStore((s) => s.navigatePop);
  const navigateHome = useAacStore((s) => s.navigateHome);
  const navigateReplace = useAacStore((s) => s.navigateReplace);

  const currentPageId = navStack[navStack.length - 1];
  const page: Page | undefined = config.pages[currentPageId];

  // The ABC 123 keyboard pages route letter/number cells into the composer
  // prefix instead of inserting symbols into the sentence directly.
  const isKeyboardPage = currentPageId.startsWith('abc123');

  const handleCell = useCallback(
    (cell: Cell) => {
      switch (cell.kind) {
        case 'empty':
          return;
        case 'symbol': {
          const sym = config.symbols[cell.symbolId];
          if (!sym) return;
          // Keyboard mode: append the symbol's label to the composer.
          if (
            isKeyboardPage &&
            (sym.semanticClass === 'letter' || sym.semanticClass === 'number')
          ) {
            appendComposer(sym.label);
            return;
          }
          select(cell.symbolId);
          // Follow-on takes precedence over auto-return-home: insert the word
          // then push the context page so the user can keep composing.
          if (cell.followOn) {
            navigatePush(cell.followOn);
            return;
          }
          // Pages flagged staysOnSelect (the follow-on pages themselves) keep
          // the user where they are after each tap.
          if (page?.staysOnSelect) return;
          // Default fringe-page behavior: return Home so the verb-frame is reachable.
          if (currentPageId !== config.homePageId && !isKeyboardPage) navigateHome();
          return;
        }
        case 'phrase': {
          // A phrase cell either appends its text to the sentence or speaks it.
          // For consistency with WordPower behavior we *append*. The user can
          // press Speak to vocalize.
          append(cell.text);
          if (currentPageId !== config.homePageId) navigateHome();
          return;
        }
        case 'folder': {
          const folder = config.folders[cell.folderId];
          if (folder) navigatePush(folder.rootPageId);
          return;
        }
        case 'home':
          navigateHome();
          return;
        case 'back':
          navigatePop();
          return;
        case 'next': {
          if (page?.nextPageId) navigateReplace(page.nextPageId);
          return;
        }
        case 'prev': {
          if (page?.prevPageId) navigateReplace(page.prevPageId);
          return;
        }
        case 'clear':
          if (isKeyboardPage) {
            // Clearing on the keyboard wipes the composer prefix, not the sentence.
            useAacStore.getState().clearComposer();
          } else {
            clear();
          }
          return;
        case 'backspace':
          if (isKeyboardPage) backspaceComposer();
          else backspace();
          return;
        case 'space':
          if (isKeyboardPage) commitComposer();
          else append(' ');
          return;
        case 'speak':
          onSpeakText('');
          return;
        case 'lock':
          // Visual-only in Phase 0.
          return;
        case 'morph':
          applyMorph(cell.op);
          return;
      }
    },
    [
      config,
      page,
      currentPageId,
      isKeyboardPage,
      select,
      append,
      backspace,
      clear,
      appendComposer,
      backspaceComposer,
      commitComposer,
      applyMorph,
      navigatePush,
      navigatePop,
      navigateHome,
      navigateReplace,
      onSpeakText,
    ]
  );

  if (!page) {
    return <div className="page-grid-missing">Page “{currentPageId}” not found in vocabulary.</div>;
  }

  return (
    <div className="page-region">
      <div className="page-bar">
        {navStack.length > 1 && (
          <button className="page-bar-btn" onClick={navigatePop} aria-label="Back">
            ← Back
          </button>
        )}
        <span className="page-title">
          {navStack.length > 1 ? '🏠 ' : ''}
          {navStack.map((id) => config.pages[id]?.title ?? id).join(' › ')}
        </span>
        {navStack.length > 1 && (
          <button className="page-bar-btn" onClick={navigateHome} aria-label="Home">
            🏠 Home
          </button>
        )}
      </div>
      <div
        className="page-grid"
        style={{
          gridTemplateColumns: `repeat(${page.cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${page.rows}, minmax(0, 1fr))`,
        }}
        role="grid"
        aria-label={`${page.title} grid`}
      >
        {page.cells.map((cell, i) => (
          <CellButton key={i} cell={cell} onActivate={handleCell} configRef={config} />
        ))}
      </div>
    </div>
  );
}

function CellButton({
  cell,
  onActivate,
  configRef,
}: {
  cell: Cell;
  onActivate: (c: Cell) => void;
  configRef: ReturnType<typeof useAacStore.getState>['vocabularyConfig'];
}) {
  // Long-press hook must run unconditionally to satisfy rules-of-hooks; we
  // only attach its handlers below for cells that should preview.
  const longPress = useLongPress<HTMLButtonElement>(() => {
    if (cell.kind !== 'symbol' && cell.kind !== 'folder' && cell.kind !== 'phrase') return;
    const settings = useAacStore.getState().settings;
    let textToSpeak = '';
    if (cell.kind === 'symbol') {
      const sym = configRef.symbols[cell.symbolId];
      textToSpeak = sym?.speakAs ?? sym?.label ?? '';
    } else if (cell.kind === 'phrase') {
      textToSpeak = cell.text;
    } else if (cell.kind === 'folder') {
      textToSpeak = cell.label ?? configRef.folders[cell.folderId]?.name ?? '';
    }
    if (!textToSpeak) return;
    speak({
      text: textToSpeak,
      voiceURI: settings.voiceURI,
      rate: settings.speechRate,
    });
  }, 450);

  if (cell.kind === 'empty') {
    return <div className="cell cell-empty" aria-hidden="true" />;
  }

  let label = '';
  let emoji = '';
  let bg: string | undefined;
  let border: string | undefined;
  let fg: string | undefined;
  let className = 'cell';
  let swatchColor: string | undefined;
  let brandIconKey: string | undefined;

  switch (cell.kind) {
    case 'symbol': {
      const sym = configRef.symbols[cell.symbolId];
      if (!sym) {
        return <div className="cell cell-missing">⚠ {cell.symbolId}</div>;
      }
      label = sym.label;
      emoji = sym.emoji ?? '';
      const pal = deriveCellPalette(sym);
      bg = pal.bg;
      border = pal.border;
      fg = pal.fg;
      swatchColor = sym.swatchColor;
      brandIconKey = sym.iconKey;
      className += sym.isCore ? ' cell-core' : ' cell-fringe';
      if (sym.isPhrase) className += ' cell-phrase';
      break;
    }
    case 'folder': {
      const folder = configRef.folders[cell.folderId];
      label = cell.label ?? folder?.name ?? cell.folderId;
      emoji = cell.emoji ?? folder?.emoji ?? '🗂️';
      bg = cell.color ?? folder?.color ?? FOLDER_PALETTE.bg;
      border = FOLDER_PALETTE.border;
      fg = FOLDER_PALETTE.fg;
      className += ' cell-folder';
      break;
    }
    case 'phrase': {
      label = cell.label ?? cell.text;
      emoji = cell.emoji ?? '';
      bg = cell.color ?? '#fed7aa';
      border = '#fb923c';
      className += ' cell-phrase';
      break;
    }
    case 'home':
      label = cell.label ?? 'Home';
      emoji = cell.emoji ?? '🏠';
      className += ' cell-nav cell-home';
      break;
    case 'back':
      label = cell.label ?? 'Back';
      emoji = cell.emoji ?? '⬅';
      className += ' cell-nav cell-back';
      break;
    case 'next':
      label = cell.label ?? 'Next';
      emoji = cell.emoji ?? '➡';
      className += ' cell-nav cell-next';
      break;
    case 'prev':
      label = cell.label ?? 'Prev';
      emoji = cell.emoji ?? '⬅';
      className += ' cell-nav cell-prev';
      break;
    case 'clear':
      label = cell.label ?? 'clear';
      className += ' cell-nav cell-clear';
      break;
    case 'backspace':
      label = cell.label ?? '⌫';
      className += ' cell-nav cell-bksp';
      break;
    case 'space':
      label = cell.label ?? 'Space';
      className += ' cell-nav cell-space';
      break;
    case 'speak':
      label = cell.label ?? 'Speak';
      className += ' cell-nav cell-speak';
      break;
    case 'lock':
      label = cell.label ?? 'LOCK';
      emoji = '🔒';
      className += ' cell-lock';
      break;
    case 'morph': {
      const opLabels: Record<typeof cell.op, [string, string]> = {
        plural: ['-s', '➕'],
        past: ['-ed', '⏪'],
        progressive: ['-ing', '🔄'],
        third_singular: ['-s', '➕'],
        comparative: ['-er', '⬆️'],
        superlative: ['-est', '⏫'],
        adverbial: ['-ly', '✨'],
        delete: ['delete word', '🗑️'],
      };
      const [defLabel, defEmoji] = opLabels[cell.op];
      label = cell.label ?? defLabel;
      emoji = cell.emoji ?? defEmoji;
      className += ' cell-morph';
      bg = '#fde68a';
      border = '#f59e0b';
      break;
    }
  }

  const style: CSSProperties = {};
  if (bg) style.background = bg;
  if (border) style.borderColor = border;
  if (fg) style.color = fg;

  const previewable = cell.kind === 'symbol' || cell.kind === 'folder' || cell.kind === 'phrase';

  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={() => {
        if (longPress.consumeIfFired()) return;
        onActivate(cell);
      }}
      {...(previewable ? longPress.handlers : {})}
      aria-label={label}
      title={previewable ? `${label} (hold to preview)` : label}
    >
      {swatchColor ? (
        <ColorSwatch color={swatchColor} />
      ) : brandIconKey && isKnownBrand(brandIconKey) ? (
        <BrandBadge keyName={brandIconKey} />
      ) : emoji ? (
        <span className="cell-emoji" aria-hidden="true">
          {emoji}
        </span>
      ) : null}
      <span className="cell-label">{label}</span>
    </button>
  );
}
