import { useEffect, useRef, useState } from 'react';
import { useAacStore, sentenceText } from '../state/store';
import { WordMorphPopup } from './WordMorphPopup';
import { useLongPress } from '../hooks/useLongPress';
import { speak } from '../services/tts';

// Single combined composition + search field. Renders the committed sentence
// as plain words-with-spaces text and an inline input the user can type into.
// Typing characters extends the in-progress word; a space commits it. The
// Predict strip below picks up the prefix and shows search results.

interface Props {
  onSpeakLiteral: () => void;
}

export function CompositionBar({ onSpeakLiteral }: Props) {
  const sentence = useAacStore((s) => s.sentence);
  const prefix = useAacStore((s) => s.composerPrefix);
  const setPrefix = useAacStore((s) => s.setComposerPrefix);
  const commitComposer = useAacStore((s) => s.commitComposer);
  const clearComposer = useAacStore((s) => s.clearComposer);
  const clearSentence = useAacStore((s) => s.clearSentence);
  const removeSentenceItem = useAacStore((s) => s.removeSentenceItem);
  const isSpeaking = useAacStore((s) => s.isSpeaking);
  const navStack = useAacStore((s) => s.navStack);
  const onKeyboardPage = navStack[navStack.length - 1]?.startsWith('abc123');

  const settings = useAacStore((s) => s.settings);
  const inputRef = useRef<HTMLInputElement>(null);
  const text = sentenceText(sentence);
  const totalLength = text.length + (prefix ? prefix.length + 1 : 0);
  const [popupIndex, setPopupIndex] = useState<number | null>(null);

  // Word-tap clears any stale popup index when the sentence shrinks below it.
  useEffect(() => {
    if (popupIndex !== null && popupIndex >= sentence.length) setPopupIndex(null);
  }, [sentence.length, popupIndex]);

  useEffect(() => {
    if (onKeyboardPage) inputRef.current?.focus();
  }, [onKeyboardPage]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ' ') {
      // Space commits the current word. If the prefix is empty and the user
      // hits space, ignore (no double-spaces).
      if (prefix.trim()) {
        e.preventDefault();
        commitComposer();
      } else {
        e.preventDefault();
      }
    } else if (e.key === 'Backspace' && !prefix) {
      // Backspace into an empty composer removes the last sentence item.
      e.preventDefault();
      if (sentence.length) removeSentenceItem(sentence.length - 1);
    } else if (e.key === 'Enter') {
      // Enter speaks the sentence.
      e.preventDefault();
      if (prefix.trim()) commitComposer();
      onSpeakLiteral();
    } else if (e.key === 'Escape') {
      clearComposer();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    // Spaces are word boundaries — commit the leading word and keep any
    // characters that came after the space as the new prefix. We only handle
    // a single space at a time; subsequent spaces re-enter this handler.
    const spaceIdx = v.indexOf(' ');
    if (spaceIdx === -1) {
      setPrefix(v);
      return;
    }
    const head = v.slice(0, spaceIdx);
    const tail = v.slice(spaceIdx + 1);
    setPrefix(head);
    if (head.trim()) commitComposer();
    if (tail) setPrefix(tail);
  };

  return (
    <div className="composition-bar">
      <div className="composition-text" onClick={() => inputRef.current?.focus()}>
        {sentence.length === 0 && !prefix && (
          <span className="composition-placeholder">Tap symbols, predictions, or type…</span>
        )}
        {sentence.map((item, i) => (
          <CompositionWord
            key={`${item.symbolId}-${i}`}
            label={item.label}
            morphed={Boolean(item.morphApplied)}
            onTap={() => setPopupIndex(i)}
            onPreview={() =>
              speak({
                text: item.label,
                voiceURI: settings.voiceURI,
                rate: settings.speechRate,
              })
            }
          />
        ))}
        <input
          ref={inputRef}
          className="composition-input"
          value={prefix}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={sentence.length === 0 ? '' : ''}
          aria-label="Type a word"
          spellCheck={false}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          style={{ width: `${Math.max(2, prefix.length + 1)}ch` }}
        />
      </div>
      <div className="composition-actions">
        <button
          className="action-btn action-speak"
          onClick={() => {
            if (prefix.trim()) commitComposer();
            onSpeakLiteral();
          }}
          disabled={isSpeaking || totalLength === 0}
          aria-label="Speak sentence"
        >
          {isSpeaking ? 'Stop' : 'Speak'}
        </button>
        <button
          className="action-btn action-clear"
          onClick={() => {
            clearSentence();
            clearComposer();
          }}
          disabled={totalLength === 0}
          aria-label="Clear sentence"
        >
          Clear
        </button>
      </div>
      {popupIndex !== null && (
        <WordMorphPopup itemIndex={popupIndex} onClose={() => setPopupIndex(null)} />
      )}
    </div>
  );
}

// Inner component so each word gets its own long-press hook instance.
function CompositionWord({
  label,
  morphed,
  onTap,
  onPreview,
}: {
  label: string;
  morphed: boolean;
  onTap: () => void;
  onPreview: () => void;
}) {
  const longPress = useLongPress<HTMLSpanElement>(onPreview, 450);
  return (
    <span
      className={`composition-word ${morphed ? 'is-morphed' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        if (longPress.consumeIfFired()) return;
        onTap();
      }}
      {...longPress.handlers}
      title={`Tap to modify · hold to hear "${label}"`}
      role="button"
      tabIndex={0}
    >
      {label}
    </span>
  );
}
