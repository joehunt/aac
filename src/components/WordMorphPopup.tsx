import { useEffect, useMemo, useRef } from 'react';
import { useAacStore } from '../state/store';
import {
  pluralize,
  pastTense,
  progressiveTense,
  thirdSingular,
  comparative,
  superlative,
  adverbial,
} from '../data/morphology';
import { speak } from '../services/tts';

// Centered modal that lets the user modify or remove a word in the sentence.
// Designed for limited-dexterity use: oversized full-width buttons with
// generous vertical spacing, large hit targets, and a backdrop that dismisses
// on any miss. Tap a button → apply, close. Tap outside or press Escape → close.

type Op =
  | 'plural'
  | 'past'
  | 'progressive'
  | 'third_singular'
  | 'comparative'
  | 'superlative'
  | 'adverbial';

interface Modifier {
  op: Op;
  chipLabel: string;
  preview: string;
  description: string;
}

interface Props {
  itemIndex: number;
  onClose: () => void;
}

export function WordMorphPopup({ itemIndex, onClose }: Props) {
  const sentence = useAacStore((s) => s.sentence);
  const vocabulary = useAacStore((s) => s.vocabulary);
  const settings = useAacStore((s) => s.settings);
  const applyMorph = useAacStore((s) => s.applyMorph);
  const removeSentenceItem = useAacStore((s) => s.removeSentenceItem);

  const item = sentence[itemIndex];
  const sym = item ? vocabulary.find((v) => v.id === item.symbolId) : undefined;

  // Esc to dismiss.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Focus management: move focus into the dialog on open, restore on close.
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    restoreFocusRef.current = (document.activeElement as HTMLElement) ?? null;
    const firstButton = dialogRef.current?.querySelector<HTMLButtonElement>(
      'button.word-popup-btn, button.word-popup-close'
    );
    firstButton?.focus();
    return () => {
      restoreFocusRef.current?.focus?.();
    };
  }, []);

  const mods = useMemo<Modifier[]>(() => {
    if (!item || item.morphApplied) return [];
    const word = item.label;
    const pos = sym?.partOfSpeech;
    const candidates: Modifier[] = [];
    if (pos === 'noun') {
      candidates.push({
        op: 'plural',
        chipLabel: '-s',
        preview: pluralize(word),
        description: 'plural',
      });
    } else if (pos === 'verb') {
      candidates.push({
        op: 'progressive',
        chipLabel: '-ing',
        preview: progressiveTense(word),
        description: 'present progressive',
      });
      candidates.push({
        op: 'past',
        chipLabel: '-ed',
        preview: pastTense(word),
        description: 'past tense',
      });
      candidates.push({
        op: 'third_singular',
        chipLabel: '-s',
        preview: thirdSingular(word),
        description: 'he/she/it form',
      });
    } else if (pos === 'adjective') {
      candidates.push({
        op: 'comparative',
        chipLabel: '-er',
        preview: comparative(word),
        description: 'more',
      });
      candidates.push({
        op: 'superlative',
        chipLabel: '-est',
        preview: superlative(word),
        description: 'most',
      });
      candidates.push({
        op: 'adverbial',
        chipLabel: '-ly',
        preview: adverbial(word),
        description: 'as an adverb',
      });
    } else if (!pos || pos === 'phrase' || pos === 'pronoun' || pos === 'determiner') {
      candidates.push({
        op: 'progressive',
        chipLabel: '-ing',
        preview: progressiveTense(word),
        description: 'present progressive',
      });
      candidates.push({
        op: 'past',
        chipLabel: '-ed',
        preview: pastTense(word),
        description: 'past tense',
      });
      candidates.push({
        op: 'plural',
        chipLabel: '-s',
        preview: pluralize(word),
        description: 'plural / he-she-it',
      });
    }
    return candidates.filter((m) => m.preview.toLowerCase() !== word.toLowerCase());
  }, [item, sym]);

  if (!item) return null;

  const handleSpeak = () => {
    speak({
      text: item.label,
      voiceURI: settings.voiceURI,
      rate: settings.speechRate,
    });
  };

  const handleMorph = (op: Op) => {
    applyMorph(op, itemIndex);
    onClose();
  };

  const handleDelete = () => {
    removeSentenceItem(itemIndex);
    onClose();
  };

  return (
    <div className="word-popup-backdrop">
      <button
        type="button"
        className="word-popup-backdrop-btn"
        onClick={onClose}
        aria-label="Close dialog"
        tabIndex={-1}
      />
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- onClick stops backdrop dismissal; semantics are dialog */}
      <div
        className="word-popup"
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Modify "${item.label}"`}
      >
        <header className="word-popup-head">
          <h3 className="word-popup-title">
            <span className="word-popup-tag">Modify</span>
            <span className="word-popup-word">"{item.label}"</span>
          </h3>
          <button
            className="word-popup-close"
            onClick={onClose}
            aria-label="Close"
            title="Close (Esc)"
          >
            ✕
          </button>
        </header>

        <div className="word-popup-body">
          {item.morphApplied && (
            <div className="word-popup-locked">
              Already inflected. Delete and re-pick to apply a different form.
            </div>
          )}

          {mods.length > 0 && (
            <div className="word-popup-section">
              <span className="word-popup-section-label">Change to</span>
              <div className="word-popup-grid">
                {mods.map((m) => (
                  <button
                    key={m.op}
                    className="word-popup-btn word-popup-morph"
                    onClick={() => handleMorph(m.op)}
                    title={`${item.label} → ${m.preview}`}
                  >
                    <span className="word-popup-btn-main">{m.preview}</span>
                    <span className="word-popup-btn-sub">
                      {m.chipLabel} · {m.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="word-popup-section">
            <div className="word-popup-grid word-popup-grid-2">
              <button
                className="word-popup-btn word-popup-speak"
                onClick={handleSpeak}
                aria-label={`Speak "${item.label}"`}
              >
                <span className="word-popup-btn-main">🔊 Speak</span>
                <span className="word-popup-btn-sub">hear "{item.label}"</span>
              </button>
              <button
                className="word-popup-btn word-popup-delete"
                onClick={handleDelete}
                aria-label="Remove this word"
              >
                <span className="word-popup-btn-main">🗑 Remove</span>
                <span className="word-popup-btn-sub">delete "{item.label}"</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
// (close-button-as-backdrop is rendered visually as a fullscreen invisible
// element so screen-reader users dismiss via Esc or the explicit close
// button; sighted users can click anywhere outside the dialog.)
