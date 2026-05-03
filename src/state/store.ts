import { create } from 'zustand';
import type {
  AacSymbol,
  AppSettings,
  ConversationTurn,
  ExpansionResult,
  PredictionResult,
  SentenceItem,
  TopicResult,
  VocabularyConfig,
} from '../types';
import { getVocabulary, VOCABULARIES } from '../data/vocabularies';
import {
  pluralize,
  pastTense,
  progressiveTense,
  comparative,
  superlative,
  adverbial,
  thirdSingular,
} from '../data/morphology';

const SETTINGS_KEY = 'aac.settings.v1';

const defaultSettings: AppSettings = {
  llmMode: 'auto',
  expansionEnabled: true,
  predictionEnabled: true,
  topicShelfEnabled: true,
  listeningEnabled: false,
  highContrast: false,
  fontScale: 1,
  voiceURI: null,
  speechRate: 1,
  vocabularyId: VOCABULARIES[0].id,
};

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    return defaultSettings;
  }
}

function saveSettings(s: AppSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}

interface AacState {
  // Active vocabulary config (recomputed when settings.vocabularyId changes).
  vocabularyConfig: VocabularyConfig;
  // Flat list of all symbols in the active config — used by predict/expand/topics.
  vocabulary: AacSymbol[];

  // Pre-computed map symbolId -> followOn pageId, built by walking every cell
  // in the active vocabulary. Lets non-grid selection paths (Predict strip,
  // Search results, etc.) honor the same "tap word -> open follow-on page"
  // behavior the home grid uses.
  followOnIndex: Record<string, string>;

  // Navigation stack of page IDs. Top = current. The bottom is always the home page.
  navStack: string[];

  // Unified composer / search prefix. When non-empty:
  // - prediction strip switches to search-result mode
  // - ABC 123 keyboard letter taps append to this
  // - selecting a search result inserts the matched symbol and clears the prefix
  composerPrefix: string;

  sentence: SentenceItem[];
  predictions: PredictionResult | null;
  expansion: ExpansionResult | null;
  topics: TopicResult | null;
  conversation: ConversationTurn[];
  partialPartnerText: string;
  isListening: boolean;
  isSpeaking: boolean;
  lastSpoken: string | null;
  settings: AppSettings;
  llmStatus: 'idle' | 'loading' | 'error';
  llmStatusMessage: string | null;

  selectSymbol: (id: string) => void;
  // Like selectSymbol but also navigates to the symbol's follow-on page if
  // one is registered (e.g., picking "play" from the Predict strip opens the
  // Play follow-on page). Used by Predict and Search.
  selectSymbolWithFollowOn: (id: string) => void;
  removeSentenceItem: (index: number) => void;
  clearSentence: () => void;
  appendText: (text: string) => void;
  backspaceLast: () => void;

  setComposerPrefix: (prefix: string) => void;
  appendComposer: (chars: string) => void;
  backspaceComposer: () => void;
  commitComposer: () => void;
  clearComposer: () => void;

  applyMorph: (
    op:
      | 'plural'
      | 'past'
      | 'progressive'
      | 'third_singular'
      | 'comparative'
      | 'superlative'
      | 'adverbial'
      | 'delete',
    index?: number
  ) => void;

  navigatePush: (pageId: string) => void;
  navigatePop: () => void;
  navigateHome: () => void;
  navigateReplace: (pageId: string) => void;

  setPredictions: (p: PredictionResult | null) => void;
  setExpansion: (e: ExpansionResult | null) => void;
  setTopics: (t: TopicResult | null) => void;

  setIsListening: (v: boolean) => void;
  setIsSpeaking: (v: boolean) => void;
  setLastSpoken: (s: string | null) => void;
  setPartialPartnerText: (text: string) => void;
  pushPartnerUtterance: (text: string) => void;
  pushUserUtterance: (
    text: string,
    spokenForm: 'literal' | 'expanded',
    symbolIds: string[]
  ) => void;

  updateSettings: (patch: Partial<AppSettings>) => void;
  setLlmStatus: (status: AacState['llmStatus'], message?: string | null) => void;
}

// Monotonic counter for ad-hoc symbol IDs (typed text, morphed words). Using
// Date.now() collides on rapid successive operations within the same ms,
// which masks bugs when components do `vocabulary.find(v => v.id === ...)`.
let inlineIdCounter = 0;
const nextInlineId = (prefix: string) => `__${prefix}_${++inlineIdCounter}`;

function buildVocabState(vocabularyId: string): {
  vocabularyConfig: VocabularyConfig;
  vocabulary: AacSymbol[];
  navStack: string[];
  followOnIndex: Record<string, string>;
} {
  const config = getVocabulary(vocabularyId);
  // Build a symbol -> followOn map from every cell in every page so non-grid
  // selection paths (Predict strip, Search results) can navigate too.
  const followOnIndex: Record<string, string> = {};
  for (const page of Object.values(config.pages)) {
    for (const cell of page.cells) {
      if (cell.kind === 'symbol' && cell.followOn && !followOnIndex[cell.symbolId]) {
        followOnIndex[cell.symbolId] = cell.followOn;
      }
    }
  }
  return {
    vocabularyConfig: config,
    vocabulary: Object.values(config.symbols),
    navStack: [config.homePageId],
    followOnIndex,
  };
}

export const useAacStore = create<AacState>((set, get) => {
  const initialSettings = loadSettings();
  const initialVocab = buildVocabState(initialSettings.vocabularyId);

  return {
    ...initialVocab,
    composerPrefix: '',
    sentence: [],
    predictions: null,
    expansion: null,
    topics: null,
    conversation: [],
    partialPartnerText: '',
    isListening: false,
    isSpeaking: false,
    lastSpoken: null,
    settings: initialSettings,
    llmStatus: 'idle',
    llmStatusMessage: null,

    selectSymbol: (id) => {
      const sym = get().vocabularyConfig.symbols[id];
      if (!sym) return;
      set((state) => ({
        sentence: [...state.sentence, { symbolId: sym.id, label: sym.label, emoji: sym.emoji }],
        composerPrefix: '',
      }));
    },

    selectSymbolWithFollowOn: (id) => {
      const state = get();
      const sym = state.vocabularyConfig.symbols[id];
      if (!sym) return;
      const followOn = state.followOnIndex[id];
      set((s) => ({
        sentence: [...s.sentence, { symbolId: sym.id, label: sym.label, emoji: sym.emoji }],
        composerPrefix: '',
        // If the symbol has a follow-on page, push it onto the nav stack so
        // the lower grid switches to context-relevant words.
        navStack: followOn ? [...s.navStack, followOn] : s.navStack,
      }));
    },

    setComposerPrefix: (prefix) => set({ composerPrefix: prefix }),
    appendComposer: (chars) => set((state) => ({ composerPrefix: state.composerPrefix + chars })),
    backspaceComposer: () =>
      set((state) => ({ composerPrefix: state.composerPrefix.slice(0, -1) })),
    commitComposer: () => {
      const prefix = get().composerPrefix.trim();
      if (!prefix) return;
      set((state) => ({
        sentence: [
          ...state.sentence,
          {
            symbolId: nextInlineId('typed'),
            label: prefix,
            emoji: undefined,
          },
        ],
        composerPrefix: '',
      }));
    },
    clearComposer: () => set({ composerPrefix: '' }),

    applyMorph: (op, index) => {
      const sentence = get().sentence;
      if (sentence.length === 0) return;
      // Default to the last item when no index is given.
      const targetIndex = index !== undefined ? index : sentence.length - 1;
      if (targetIndex < 0 || targetIndex >= sentence.length) return;
      if (op === 'delete') {
        set({ sentence: sentence.filter((_, i) => i !== targetIndex) });
        return;
      }
      const target = sentence[targetIndex];
      // Refuse to stack morphology on an already-transformed item — that's how
      // we'd get "feelinged".
      if (target.morphApplied) return;
      const transformed =
        op === 'plural'
          ? pluralize(target.label)
          : op === 'past'
            ? pastTense(target.label)
            : op === 'progressive'
              ? progressiveTense(target.label)
              : op === 'third_singular'
                ? thirdSingular(target.label)
                : op === 'comparative'
                  ? comparative(target.label)
                  : op === 'superlative'
                    ? superlative(target.label)
                    : op === 'adverbial'
                      ? adverbial(target.label)
                      : target.label;
      // No-op transforms shouldn't bump the symbolId / mark morphApplied.
      if (transformed === target.label) return;
      set({
        sentence: sentence.map((item, i) =>
          i === targetIndex
            ? {
                ...item,
                label: transformed,
                symbolId: nextInlineId(`morph_${op}`),
                morphApplied: op,
              }
            : item
        ),
      });
    },

    removeSentenceItem: (index) =>
      set((state) => ({
        sentence: state.sentence.filter((_, i) => i !== index),
      })),

    clearSentence: () => set({ sentence: [], expansion: null }),

    appendText: (text) => {
      // Used for keyboard letter cells, space, etc. We add them as a synthetic
      // "symbol" item — the label is the text itself, no symbolId reference.
      set((state) => ({
        sentence: [
          ...state.sentence,
          { symbolId: nextInlineId('inline'), label: text, emoji: undefined },
        ],
      }));
    },

    backspaceLast: () => set((state) => ({ sentence: state.sentence.slice(0, -1) })),

    navigatePush: (pageId) => {
      const config = get().vocabularyConfig;
      if (!config.pages[pageId]) return;
      set((state) => ({ navStack: [...state.navStack, pageId] }));
    },

    navigatePop: () =>
      set((state) => {
        if (state.navStack.length <= 1) return state;
        return { navStack: state.navStack.slice(0, -1) };
      }),

    navigateHome: () => set((state) => ({ navStack: [state.vocabularyConfig.homePageId] })),

    navigateReplace: (pageId) => {
      const config = get().vocabularyConfig;
      if (!config.pages[pageId]) return;
      set((state) => ({ navStack: [...state.navStack.slice(0, -1), pageId] }));
    },

    setPredictions: (p) => set({ predictions: p }),
    setExpansion: (e) => set({ expansion: e }),
    setTopics: (t) => set({ topics: t }),

    setIsListening: (v) => set({ isListening: v }),
    setIsSpeaking: (v) => set({ isSpeaking: v }),
    setLastSpoken: (s) => set({ lastSpoken: s }),
    setPartialPartnerText: (text) => set({ partialPartnerText: text }),

    pushPartnerUtterance: (text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      set((state) => ({
        conversation: [
          ...state.conversation.slice(-19),
          {
            id: `${Date.now()}-p`,
            speaker: 'partner',
            text: trimmed,
            timestamp: Date.now(),
          },
        ],
        partialPartnerText: '',
      }));
    },

    pushUserUtterance: (text, spokenForm, symbolIds) => {
      set((state) => ({
        conversation: [
          ...state.conversation.slice(-19),
          {
            id: `${Date.now()}-u`,
            speaker: 'user',
            text,
            timestamp: Date.now(),
            symbolIds,
            spokenForm,
          },
        ],
      }));
    },

    updateSettings: (patch) => {
      const next = { ...get().settings, ...patch };
      saveSettings(next);
      // If vocabulary changed, also reset nav stack and rebuild vocabulary list.
      if (patch.vocabularyId && patch.vocabularyId !== get().settings.vocabularyId) {
        set({ settings: next, ...buildVocabState(next.vocabularyId), sentence: [] });
        return;
      }
      set({ settings: next });
    },

    setLlmStatus: (status, message = null) => set({ llmStatus: status, llmStatusMessage: message }),
  };
});

export function sentenceText(items: SentenceItem[]): string {
  return items.map((i) => i.label).join(' ');
}
