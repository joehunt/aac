# Context-Aware AAC

A browser-based assistive communication app that combines a **stable WordPower-60-style symbol grid** with **LLM-driven word prediction, telegraphic-to-natural sentence expansion, and conversation-aware topic suggestions**.

The user always chooses what is spoken. The AI never composes; it proposes.

> **Status:** Phase 0 prototype. Functional end-to-end with or without an Anthropic API key (deterministic offline stub fallback). Designed in collaboration with a real AAC user (school-age, primary persona).

![Home page — WordPower 60 layout with predict strip and category folders](docs/screenshots/desktop-01-home.png)

---

## Why this exists

Existing AAC apps (TouchChat WordPower, Proloquo2Go, LAMP Words for Life) are excellent at preserving motor memory but treat each utterance as a fresh start — they don't _listen_ to the conversation around the user, and they don't help the user generalize from telegraphic input ("me go movie") to fluent English. The full design rationale lives in [`aac-system-requirements.md`](./aac-system-requirements.md).

**Concrete capabilities the app adds on top of a static AAC layout:**

- **Telegraphic-to-natural expansion.** Tap `me go movie` → the system offers `"I want to go to the movies."` / `"I am going to a movie."` Reorders, adds function words, never invents content.
- **Press-and-hold preview.** Hold any cell to hear the spoken label without committing it.
- **In-place word morphology.** Tap any word in the sentence to open a popup and pluralize, conjugate, or add `-ly`/`-er`/`-est`. Irregular forms supported (`go → went`, `child → children`, `good → well`).
- **Follow-on context pages.** Tapping verbs like `eat`, `play`, `watch` inserts the word and opens a context-relevant grid (foods, sports, TV shows).
- **Unified prediction strip.** Search results, LLM next-word predictions, and conversation-topic symbols share one compact strip.
- **Free-typed search.** Type any word in the sentence bar — predictions become live vocabulary search; press Space to commit even out-of-vocab words.
- **Configurable vocabulary.** Switch between an emoji-default 6×9 grid and the full WordPower 60 replica with ~70 multi-page folders.

## Try it

```sh
npm install
cp .env.example .env.local           # optional — for Claude
# add your ANTHROPIC_API_KEY to .env.local
npm run dev                          # http://localhost:5173
```

Without a key the app runs in **stub mode** (deterministic heuristic predictions and rule-based expansion). With a key it routes through `claude-haiku-4-5` for prediction/topics and `claude-sonnet-4-6` for expansion (switching to extended thinking for sentences with 4+ words).

## Architecture at a glance

```
src/
├── App.tsx                       App shell — header / composer / expansion / predict / grid
├── main.tsx                      React mount
├── types.ts                      Shared types: Cell, Page, AacSymbol, VocabularyConfig
│
├── state/
│   └── store.ts                  Zustand store (sentence, navigation, settings, predictions, topics)
│
├── components/
│   ├── CompositionBar.tsx        Inline-typing sentence composer (no icons; words + cursor)
│   ├── PredictionStrip.tsx       Unified strip: search / predict / topic suggestions
│   ├── PageGrid.tsx              The 6×10 vocabulary grid + nav stack rendering
│   ├── WordMorphPopup.tsx        Tap-a-word → modify (-s/-ing/-ed/-er/-est/-ly) + delete
│   ├── ExpansionBar.tsx          Telegraphic→natural English suggestions
│   ├── Settings.tsx              Vocabulary picker, voice, LLM mode, contrast, font scale
│   └── SymbolButton.tsx          Symbol cell with long-press preview
│
├── data/
│   ├── colors.ts                 Fitzgerald Key palette (POS + semantic class → cell color)
│   ├── morphology.ts             English plural / past / -ing / -ly rules with irregulars
│   ├── brandIcons.tsx            Letter-mark badges for brands (Netflix, McDonald's, etc.)
│   └── vocabularies/
│       ├── index.ts              Vocabulary registry
│       ├── emojiDefault.ts       Original 6×9 emoji vocab
│       ├── wordPower60.ts        Main WordPower 60 layout (home + folders + symbols)
│       ├── wordPower60_categories.ts   ~290 themed entries (animals/food/colors/etc.)
│       └── wordPower60_subpages.ts     ~30 sub-folder pages
│
├── services/
│   ├── llm.ts                    Service interface + fast/slow router
│   ├── llm-claude.ts             Anthropic SDK calls (cached system prompts, thinking mode)
│   ├── llm-stub.ts               Deterministic offline heuristics
│   ├── tts.ts                    SpeechSynthesis wrapper with cold-start workarounds
│   └── asr.ts                    Web Speech API wrapper
│
└── hooks/
    ├── useOrchestration.ts       Effects coordinating predict / expand / topics
    └── useLongPress.ts           Touch-friendly press-and-hold detection
```

## Screenshots

|                                                                                                                                                                                                                                                                          |                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tap a verb → context page**<br/>Tapping `eat` inserts the word and opens a context-relevant grid of foods, meals, drinks. The standard verb-frame stays on the left so you can keep composing.<br/>![Eat follow-on page](docs/screenshots/desktop-02-eat-followon.png) | **Type to search vocabulary**<br/>Just start typing in the sentence bar — the predict strip becomes a live vocabulary search. Press Space to commit even out-of-vocab words.<br/>![Search-driven prediction](docs/screenshots/desktop-05-search.png) |
| **Tap a word to modify it**<br/>Big tap targets, in-place morphology (-ing / -ed / -s / -er / -est / -ly) with previews. Speak and Remove are always available.<br/>![Word-tap morph popup](docs/screenshots/desktop-04-morph-popup.png)                                 | **Phone-friendly layout**<br/>The 10-column grid scrolls horizontally below 440px to preserve motor-memory order; everything else collapses for one-handed use.<br/><img src="docs/screenshots/phone-01-home.png" width="240" alt="Phone home"/>     |

> Generate fresh screenshots locally with `npm run screenshots` (requires the dev server running and a system Chrome at `/usr/bin/google-chrome` or `CHROME_BIN`).

## Demo flow (5 minutes)

1. **Switch to WordPower 60.** Open Settings → Vocabulary configuration → "WordPower 60 (Talmage's talker)".
2. **Telegraphic expansion.** Tap `I` → `go` → search "movie" → tap movie. Expansion bar offers _"I am going to the movies."_ Tap to speak it.
3. **Follow-on context page.** Tap `play` on home — sentence gets "play" and the lower grid jumps to the Play folder (sports, games, team names, Wii). Tap `soccer`. Speak.
4. **In-place morphology.** Compose `she walk park`, then tap "walk" → popup → choose `-ed`. Sentence becomes `she walked park`. Speak.
5. **Listening.** Click the mic in the header, say _"Are you hungry yet?"_ — topic-related symbols (food, snack, hungry) appear in the predict strip.
6. **Press-and-hold preview.** Long-press any symbol or any word in the sentence to hear it spoken — without committing.

## Tech stack

- **Vite + React 18 + TypeScript** — fast dev loop, narrow runtime
- **Zustand** — state without ceremony
- **Anthropic SDK** — Claude calls via local proxy in dev
- **SpeechSynthesis / Web Speech API** — TTS / ASR (Chromium-strong)
- **Vitest** — unit tests
- **Dexie** — IndexedDB persistence (Phase 2 use)

## Known limitations

- **Listening (ASR)** works in Chromium and Safari. Firefox doesn't implement `webkitSpeechRecognition`; the mic toggle is disabled there.
- **Vite dev proxy** for Anthropic is plaintext over localhost — not for production. Real deployment needs a backend.
- **Pictograms** in the WordPower config use emoji approximations and brand letter-marks. ARASAAC support is in the type model but not wired to a fetcher.
- **Switch scanning, dwell-click**, multi-device sync, and the SLP analytics export from the requirements doc are deferred to Phase 1+.

## Scripts

| Command                | What it does                               |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | Start Vite dev server with Anthropic proxy |
| `npm run build`        | Production build                           |
| `npm run preview`      | Serve the production build locally         |
| `npm run typecheck`    | TypeScript type-check (no emit)            |
| `npm test`             | Run the Vitest unit suite                  |
| `npm run lint`         | ESLint with React + a11y plugins           |
| `npm run format`       | Prettier write                             |
| `npm run format:check` | Prettier check (CI-friendly)               |
| `npm run ci`           | Aggregate: typecheck + lint + test + build |

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). PRs are welcome; please open an issue first for anything that touches the requirements doc or the WordPower vocabulary schema.

## Acknowledgments

- **Nancy Inman, M.A.T., CCC-SLP** — the WordPower vocabulary the layout replicates is her work.
- **ARASAAC** — open-licensed pictogram library (used as a target for future pictogram support).
- **Anthropic** — Claude API, prompt caching, and extended thinking.

## License

MIT — see [LICENSE](./LICENSE). Third-party attributions (WordPower trademark, ARASAAC pictograms, brand letter-marks) live in [NOTICE](./NOTICE).
