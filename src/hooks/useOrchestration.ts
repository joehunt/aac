import { useEffect, useRef } from 'react';
import { useAacStore } from '../state/store';
import { createRouter, type LlmService } from '../services/llm';
import { createStubService } from '../services/llm-stub';

// Latency budgets. Predict is hot-path so it's kept tight; expand uses Sonnet
// for grammar quality and tolerates a longer wait; topic refresh follows a
// partner utterance and is naturally less time-critical. Long/multi-verb
// sentences (4+ items) get a much larger budget because Claude switches to
// extended thinking and the request can take 5–10s.
const PREDICT_BUDGET_MS = 1200;
const EXPAND_BUDGET_MS_FAST = 5000;
const EXPAND_BUDGET_MS_SLOW = 15000;
const TOPIC_BUDGET_MS = 3500;

const stub = createStubService();

export function useOrchestration() {
  const sentence = useAacStore((s) => s.sentence);
  const conversation = useAacStore((s) => s.conversation);
  const vocabulary = useAacStore((s) => s.vocabulary);
  const settings = useAacStore((s) => s.settings);
  const setPredictions = useAacStore((s) => s.setPredictions);
  const setExpansion = useAacStore((s) => s.setExpansion);
  const setTopics = useAacStore((s) => s.setTopics);
  const setLlmStatus = useAacStore((s) => s.setLlmStatus);

  const routerRef = useRef(createRouter(() => useAacStore.getState().settings.llmMode));

  // Track current request controllers so we can cancel stale ones.
  const predictCtrl = useRef<AbortController | null>(null);
  const expandCtrl = useRef<AbortController | null>(null);
  const topicCtrl = useRef<AbortController | null>(null);

  // Predictions: refresh whenever the sentence changes.
  useEffect(() => {
    if (!settings.predictionEnabled) {
      setPredictions(null);
      return;
    }
    predictCtrl.current?.abort();
    const ctrl = new AbortController();
    predictCtrl.current = ctrl;
    const start = performance.now();
    let cancelled = false;

    (async () => {
      const router = routerRef.current;
      const service = await router.resolve();
      const fallbackTimer = setTimeout(() => {
        if (!cancelled) ctrl.abort();
      }, PREDICT_BUDGET_MS);

      try {
        setLlmStatus('loading');
        const r = await runWithFallback(
          service,
          (s) => s.predict({ vocabulary, sentence, conversation, signal: ctrl.signal }),
          (s) => s.predict({ vocabulary, sentence, conversation })
        );
        if (cancelled) return;
        const symbols = r.result.symbolIds
          .map((id) => vocabulary.find((v) => v.id === id))
          .filter(Boolean) as typeof vocabulary;
        setPredictions({
          symbols,
          source: r.source,
          latencyMs: Math.round(performance.now() - start),
        });
        setLlmStatus(
          'idle',
          r.source === 'stub' && router.preferredSource() === 'claude'
            ? 'Fell back to stub for this turn'
            : null
        );
      } catch (err) {
        if (!cancelled) {
          setLlmStatus('error', (err as Error).message);
          setPredictions(null);
        }
      } finally {
        clearTimeout(fallbackTimer);
      }
    })();

    return () => {
      cancelled = true;
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentence, conversation, settings.predictionEnabled, settings.llmMode]);

  // Expansion: only when sentence has 2+ words.
  useEffect(() => {
    if (!settings.expansionEnabled || sentence.length < 2) {
      setExpansion(null);
      return;
    }
    expandCtrl.current?.abort();
    const ctrl = new AbortController();
    expandCtrl.current = ctrl;
    const start = performance.now();
    let cancelled = false;
    // Long sentences (4+ items) trigger Claude extended thinking. The added
    // deliberation produces materially better multi-verb expansions but takes
    // up to 10s, so we widen the budget accordingly.
    const thoughtful = sentence.length >= 4;
    const budget = thoughtful ? EXPAND_BUDGET_MS_SLOW : EXPAND_BUDGET_MS_FAST;

    (async () => {
      const service = await routerRef.current.resolve();
      const timer = setTimeout(() => ctrl.abort(), budget);
      try {
        const r = await runWithFallback(
          service,
          (s) => s.expand({ sentence, conversation, vocabulary, signal: ctrl.signal, thoughtful }),
          (s) => s.expand({ sentence, conversation, vocabulary, thoughtful })
        );
        if (cancelled) return;
        setExpansion({
          expansions: r.result.expansions,
          source: r.source,
          latencyMs: Math.round(performance.now() - start),
        });
      } catch {
        if (!cancelled) setExpansion(null);
      } finally {
        clearTimeout(timer);
      }
    })();

    return () => {
      cancelled = true;
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentence, conversation, settings.expansionEnabled, settings.llmMode]);

  // Topics: refresh when partner adds an utterance.
  useEffect(() => {
    if (!settings.topicShelfEnabled) {
      setTopics(null);
      return;
    }
    const lastPartner = [...conversation].reverse().find((t) => t.speaker === 'partner');
    if (!lastPartner) {
      setTopics(null);
      return;
    }
    topicCtrl.current?.abort();
    const ctrl = new AbortController();
    topicCtrl.current = ctrl;
    const start = performance.now();
    let cancelled = false;

    (async () => {
      const service = await routerRef.current.resolve();
      const timer = setTimeout(() => ctrl.abort(), TOPIC_BUDGET_MS);
      try {
        const r = await runWithFallback(
          service,
          (s) => s.extractTopics({ vocabulary, conversation, signal: ctrl.signal }),
          (s) => s.extractTopics({ vocabulary, conversation })
        );
        if (cancelled) return;
        const symbols = r.result.symbolIds
          .map((id) => vocabulary.find((v) => v.id === id))
          .filter(Boolean) as typeof vocabulary;
        setTopics({
          symbols,
          concepts: r.result.concepts,
          source: r.source,
          latencyMs: Math.round(performance.now() - start),
        });
      } catch {
        if (!cancelled) setTopics(null);
      } finally {
        clearTimeout(timer);
      }
    })();

    return () => {
      cancelled = true;
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversation, settings.topicShelfEnabled, settings.llmMode]);
}

async function runWithFallback<T>(
  primary: LlmService,
  primaryCall: (s: LlmService) => Promise<T>,
  stubCall: (s: LlmService) => Promise<T>
): Promise<{ result: T; source: 'claude' | 'stub' }> {
  if (primary.source === 'stub') {
    const result = await primaryCall(primary);
    return { result, source: 'stub' };
  }
  try {
    const result = await primaryCall(primary);
    return { result, source: 'claude' };
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    // Fall back to deterministic stub if Claude failed for any other reason.
    const result = await stubCall(stub);
    return { result, source: 'stub' };
  }
}
