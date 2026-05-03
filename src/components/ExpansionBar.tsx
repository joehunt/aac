import { useAacStore } from '../state/store';

interface Props {
  onSpeakExpansion: (text: string) => void;
}

export function ExpansionBar({ onSpeakExpansion }: Props) {
  const expansion = useAacStore((s) => s.expansion);
  const settings = useAacStore((s) => s.settings);
  const sentence = useAacStore((s) => s.sentence);
  const llmStatus = useAacStore((s) => s.llmStatus);

  if (!settings.expansionEnabled) return null;

  // Thoughtful (extended-thinking) expansion can take several seconds. Show a
  // "Thinking…" placeholder so the user knows we're working on something
  // smarter rather than nothing happening.
  if (
    llmStatus === 'loading' &&
    sentence.length >= 4 &&
    (!expansion || expansion.expansions.length === 0)
  ) {
    return (
      <div className="expansion-bar expansion-thinking" aria-live="polite">
        <span className="expansion-prefix">Thinking…</span>
        <span className="expansion-hint">
          crafting a more thoughtful expansion for {sentence.length} words
        </span>
      </div>
    );
  }

  if (!expansion || expansion.expansions.length === 0) {
    return (
      <div className="expansion-bar expansion-empty" aria-hidden="true">
        <span className="expansion-hint">Expansion will appear here once you have 2+ words.</span>
      </div>
    );
  }

  return (
    <div className="expansion-bar" aria-label="Suggested grammatical expansions">
      <span className="expansion-prefix">Try:</span>
      {expansion.expansions.map((text, i) => (
        <button
          key={i}
          className="expansion-item"
          onClick={() => onSpeakExpansion(text)}
          title="Speak this expansion"
        >
          <span className="quote">“{text}”</span>
        </button>
      ))}
      <SourceBadge source={expansion.source} latencyMs={expansion.latencyMs} kind="expand" />
    </div>
  );
}

function SourceBadge({
  source,
  latencyMs,
  kind,
}: {
  source: 'claude' | 'stub' | 'cache';
  latencyMs: number;
  kind: string;
}) {
  return (
    <span className={`source-badge src-${source}`} title={`${kind}: ${source} in ${latencyMs} ms`}>
      <span className="src-name">{source}</span>
      <span className="src-latency">{latencyMs}ms</span>
    </span>
  );
}
