import { useMemo } from 'react';
import { useAacStore } from '../state/store';
import { SymbolButton } from './SymbolButton';
import type { AacSymbol } from '../types';

// One unified suggestion strip. Three modes:
//
//   1. Search mode (composer prefix non-empty): show vocab matches.
//   2. Assist mode (composer empty, sentence non-empty): LLM predictions
//      first, then conversation-topic symbols (deduped). Word morphology
//      lives in the WordMorphPopup that opens when the user taps a word.
//   3. Starter mode (composer + sentence both empty): show LLM predictions
//      plus topic symbols.

interface SymbolSuggestion {
  kind: 'symbol';
  symbol: AacSymbol;
  source: 'predict' | 'topic' | 'search';
}

type Suggestion = SymbolSuggestion;

const MAX_SUGGESTIONS = 12;

export function PredictionStrip() {
  const settings = useAacStore((s) => s.settings);
  const sentence = useAacStore((s) => s.sentence);
  const vocabulary = useAacStore((s) => s.vocabulary);
  const predictions = useAacStore((s) => s.predictions);
  const topics = useAacStore((s) => s.topics);
  const prefix = useAacStore((s) => s.composerPrefix);
  const select = useAacStore((s) => s.selectSymbolWithFollowOn);

  const last = sentence[sentence.length - 1];

  const suggestions = useMemo<Suggestion[]>(() => {
    // ---- Search mode ----
    if (prefix.trim()) {
      return searchVocabulary(prefix, vocabulary).map<Suggestion>((s) => ({
        kind: 'symbol',
        symbol: s,
        source: 'search',
      }));
    }

    const out: Suggestion[] = [];
    const seen = new Set<string>();

    // ---- LLM predictions ----
    for (const s of predictions?.symbols ?? []) {
      if (seen.has(s.id)) continue;
      seen.add(s.id);
      out.push({ kind: 'symbol', symbol: s, source: 'predict' });
      if (out.length >= MAX_SUGGESTIONS) break;
    }

    // ---- Topic-related symbols (dedup against predictions) ----
    if (settings.topicShelfEnabled && out.length < MAX_SUGGESTIONS) {
      for (const s of topics?.symbols ?? []) {
        if (seen.has(s.id)) continue;
        seen.add(s.id);
        out.push({ kind: 'symbol', symbol: s, source: 'topic' });
        if (out.length >= MAX_SUGGESTIONS) break;
      }
    }

    return out.slice(0, MAX_SUGGESTIONS);
  }, [prefix, vocabulary, predictions, topics, settings.topicShelfEnabled]);

  const sourceLabel = prefix.trim()
    ? `Find: ${suggestions.length || 'no matches'}`
    : last
      ? `After "${last.label}":`
      : 'Predict:';

  return (
    <div
      className={`predict-strip ${prefix.trim() ? 'is-search' : 'is-assist'}`}
      aria-label="Suggestions"
    >
      <span className="strip-label">{sourceLabel}</span>
      {suggestions.length === 0 && !prefix.trim() && <span className="strip-hint">—</span>}
      {suggestions.length === 0 && prefix.trim() && (
        <span className="strip-hint">No vocabulary match. Press Space to add as typed.</span>
      )}
      {suggestions.map((sug, i) => (
        <SymbolButton
          key={`${sug.symbol.id}-${i}-${sug.source}`}
          symbol={sug.symbol}
          variant={sug.source === 'topic' ? 'topic' : 'predict'}
          size="sm"
          onSelect={select}
        />
      ))}
      {predictions &&
        !prefix.trim() &&
        suggestions.some((s) => s.kind === 'symbol' && s.source === 'predict') && (
          <span
            className={`source-badge src-${predictions.source}`}
            title={`predict: ${predictions.source} in ${predictions.latencyMs} ms`}
          >
            <span className="src-name">{predictions.source}</span>
            <span className="src-latency">{predictions.latencyMs}ms</span>
          </span>
        )}
    </div>
  );
}

function searchVocabulary(rawPrefix: string, vocabulary: AacSymbol[]): AacSymbol[] {
  const q = rawPrefix.trim().toLowerCase();
  if (!q) return [];
  const scored: Array<{ s: AacSymbol; score: number }> = [];
  for (const s of vocabulary) {
    const labels = [s.label, ...(s.alternateLabels ?? [])].map((l) => l.toLowerCase());
    let best = 0;
    for (const l of labels) {
      if (l === q) best = Math.max(best, 1000);
      else if (l.startsWith(q)) best = Math.max(best, 500 - (l.length - q.length));
      else if (l.includes(q)) best = Math.max(best, 200 - (l.length - q.length));
    }
    if (best > 0) {
      if (s.isCore) best += 5;
      scored.push({ s, score: best });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, MAX_SUGGESTIONS).map((x) => x.s);
}
