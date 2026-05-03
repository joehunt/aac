import type { AacSymbol, ConversationTurn, LlmMode, SentenceItem } from '../types';

export interface PredictRequest {
  vocabulary: AacSymbol[];
  sentence: SentenceItem[];
  conversation: ConversationTurn[];
  signal?: AbortSignal;
}

export interface ExpandRequest {
  sentence: SentenceItem[];
  conversation: ConversationTurn[];
  // Full vocabulary so consumers (Claude) can look up POS metadata for the
  // sentence symbols. Optional — stub doesn't need it.
  vocabulary?: AacSymbol[];
  signal?: AbortSignal;
  // When true, the Claude implementation enables extended thinking for more
  // deliberate output. Used by the orchestrator for long/multi-verb inputs.
  thoughtful?: boolean;
}

export interface TopicRequest {
  vocabulary: AacSymbol[];
  conversation: ConversationTurn[];
  signal?: AbortSignal;
}

export interface LlmService {
  readonly source: 'claude' | 'stub';
  predict(req: PredictRequest): Promise<{ symbolIds: string[] }>;
  expand(req: ExpandRequest): Promise<{ expansions: string[] }>;
  extractTopics(req: TopicRequest): Promise<{ symbolIds: string[]; concepts: string[] }>;
}

export interface LlmRouter {
  resolve(): Promise<LlmService>;
  preferredSource(): 'claude' | 'stub';
}

import { createStubService } from './llm-stub';
import { createClaudeService } from './llm-claude';

export function hasClaudeKey(): boolean {
  return import.meta.env.VITE_HAS_ANTHROPIC_KEY === 'true';
}

export function createRouter(getMode: () => LlmMode): LlmRouter {
  const stub = createStubService();
  const claude = createClaudeService();
  return {
    preferredSource() {
      const mode = getMode();
      if (mode === 'stub') return 'stub';
      if (mode === 'claude') return 'claude';
      // 'auto': use Claude if a key is configured, else stub.
      return hasClaudeKey() ? 'claude' : 'stub';
    },
    async resolve() {
      const pref = this.preferredSource();
      return pref === 'claude' ? claude : stub;
    },
  };
}
