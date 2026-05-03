import { describe, it, expect, beforeEach } from 'vitest';
import { useAacStore } from './store';

// JSDOM-free: store interactions are pure (only localStorage is touched on
// settings, and the in-memory shim below covers it).
beforeEach(() => {
  const data = new Map<string, string>();
  globalThis.localStorage = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
    removeItem: (k: string) => {
      data.delete(k);
    },
    clear: () => data.clear(),
    get length() {
      return data.size;
    },
    key: () => null,
  } as unknown as Storage;
  // Switch to the WordPower 60 vocabulary so symbol ids match what the tests
  // refer to ("I", "want", "p_play", "people_p1"). updateSettings rebuilds
  // the vocabulary state and resets the nav stack to the new home page.
  useAacStore.getState().updateSettings({ vocabularyId: 'wordpower60' });
  // Reset transient editing + navigation state between tests.
  useAacStore.getState().navigateHome();
  useAacStore.setState({ sentence: [], composerPrefix: '', expansion: null });
});

describe('store: sentence editing', () => {
  it('selectSymbol appends a known symbol', () => {
    useAacStore.getState().selectSymbol('I');
    expect(useAacStore.getState().sentence.map((i) => i.label)).toEqual(['I']);
  });

  it('appendText inserts an inline word', () => {
    useAacStore.getState().appendText('hello');
    expect(useAacStore.getState().sentence.map((i) => i.label)).toEqual(['hello']);
  });

  it('removeSentenceItem removes by index', () => {
    useAacStore.getState().selectSymbol('I');
    useAacStore.getState().selectSymbol('want');
    useAacStore.getState().selectSymbol('go');
    useAacStore.getState().removeSentenceItem(1);
    expect(useAacStore.getState().sentence.map((i) => i.label)).toEqual(['I', 'go']);
  });

  it('clearSentence empties the sentence', () => {
    useAacStore.getState().selectSymbol('I');
    useAacStore.getState().clearSentence();
    expect(useAacStore.getState().sentence).toEqual([]);
  });
});

describe('store: composer prefix', () => {
  it('appendComposer extends the prefix', () => {
    const { setComposerPrefix, appendComposer } = useAacStore.getState();
    setComposerPrefix('he');
    appendComposer('llo');
    expect(useAacStore.getState().composerPrefix).toBe('hello');
  });

  it('commitComposer pushes a typed item and clears prefix', () => {
    useAacStore.getState().setComposerPrefix('elephant');
    useAacStore.getState().commitComposer();
    expect(useAacStore.getState().composerPrefix).toBe('');
    expect(useAacStore.getState().sentence.map((i) => i.label)).toEqual(['elephant']);
  });
});

describe('store: morphology', () => {
  it('applyMorph(plural) on the last item', () => {
    useAacStore.getState().selectSymbol('I');
    useAacStore.getState().appendText('cat');
    useAacStore.getState().applyMorph('plural');
    const labels = useAacStore.getState().sentence.map((i) => i.label);
    expect(labels).toEqual(['I', 'cats']);
  });

  it('applyMorph(progressive, index) targets a specific word', () => {
    useAacStore.getState().selectSymbol('I');
    useAacStore.getState().appendText('walk');
    useAacStore.getState().selectSymbol('here');
    useAacStore.getState().applyMorph('progressive', 1);
    expect(useAacStore.getState().sentence.map((i) => i.label)).toEqual(['I', 'walking', 'here']);
  });

  it('applyMorph(delete, index) removes the targeted item', () => {
    useAacStore.getState().selectSymbol('I');
    useAacStore.getState().selectSymbol('want');
    useAacStore.getState().selectSymbol('go');
    useAacStore.getState().applyMorph('delete', 1);
    expect(useAacStore.getState().sentence.map((i) => i.label)).toEqual(['I', 'go']);
  });

  it('refuses to stack morphs on an already-inflected item', () => {
    useAacStore.getState().appendText('walk');
    useAacStore.getState().applyMorph('progressive');
    const beforeSecond = useAacStore.getState().sentence[0].label;
    useAacStore.getState().applyMorph('past');
    const afterSecond = useAacStore.getState().sentence[0].label;
    expect(beforeSecond).toBe('walking');
    expect(afterSecond).toBe('walking');
  });
});

describe('store: navigation', () => {
  it('navigatePush stacks a valid page id', () => {
    const homeId = useAacStore.getState().vocabularyConfig.homePageId;
    useAacStore.getState().navigatePush('people_p1');
    expect(useAacStore.getState().navStack).toEqual([homeId, 'people_p1']);
  });

  it('navigatePop returns to home', () => {
    const homeId = useAacStore.getState().vocabularyConfig.homePageId;
    useAacStore.getState().navigatePush('people_p1');
    useAacStore.getState().navigatePop();
    expect(useAacStore.getState().navStack).toEqual([homeId]);
  });

  it('selectSymbolWithFollowOn opens the registered follow-on page', () => {
    useAacStore.getState().selectSymbolWithFollowOn('p_play');
    expect(useAacStore.getState().sentence.map((i) => i.label)).toContain('play');
    // play_followon should be the page on top of the stack now.
    const stack = useAacStore.getState().navStack;
    expect(stack[stack.length - 1]).toBe('play_followon');
  });
});
