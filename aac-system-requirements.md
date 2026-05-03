# Context-Aware AAC Communication System

## Requirements Document — v0.1

**Status:** Draft for review
**Owner:** Joe
**Last updated:** May 2026

---

## 1. Vision

Build a communication application that helps non-verbal individuals express themselves more naturally and efficiently by combining the discoverability of a symbol-based AAC interface with context awareness drawn from live conversation, large language models, and personalization.

The system listens to the surrounding conversation, extracts relevant concepts, dynamically surfaces predicted words and related topics, and offers grammatical expansions of telegraphic input (e.g., _"me go movie"_ → _"I am going to a movie"_) — while preserving the stable motor patterns and clear authorship that define good AAC.

The user always chooses what is spoken. The AI never composes; it proposes.

---

## 2. Goals

- Reduce the number of selections required to express a complete thought relative to a static symbol hierarchy.
- Support both **emergent communicators** (early stage, fewer than 50 reliable words) and **established communicators** (fluent users seeking speed and expressivity).
- Preserve **user authorship**: the AI never speaks unless the user explicitly chooses an option.
- Preserve **motor memory**: existing symbol locations on the user's home grid remain stable across sessions.
- Run **browser-first** for development velocity, with a clear path to native iOS, Android, and on-device LLM execution.
- Work with or without a network connection; degrade gracefully.
- Be designed in collaboration with speech-language pathologists (SLPs) and AAC users from day one.

## 3. Non-Goals

- Replacing existing static AAC systems (this app augments, not replaces).
- Generating original messages on the user's behalf without selection.
- Medical or diagnostic claims.
- Cross-language translation (deferred to later versions).
- Hardware speech-generating device manufacturing.

---

## 4. Personas

### 4.1 Established AAC user (school-age) — primary

Currently uses a static symbol hierarchy AAC app on iPad (TouchChat WordPower, LAMP Words for Life, or Proloquo2Go). Wants to keep up with peers in conversation. Has motor memory of common word locations. Reading-capable for high-frequency words.

### 4.2 Telegraphic communicator — primary

Uses 2–4 word phrases (_"me go movie"_, _"want apple"_). Benefits from offered grammatical expansions that they can choose to speak instead of, or in addition to, the original.

### 4.3 Late-onset AAC user (ALS, post-stroke aphasia) — secondary

Adult, fully literate, recent loss of speech. Needs speed and expressivity for work and family. Likely cares about voice cloning and Personal Voice integration.

### 4.4 Communication partner / caregiver — secondary

Family member or aide. Wants to pair their phone to feed conversation context, model use of the system to the user, and edit vocabulary remotely.

### 4.5 Speech-Language Pathologist (SLP) — tertiary

Programs vocabulary, customizes layouts, reviews usage analytics, generates progress reports for IEP and insurance.

---

## 5. Core Design Principles

| #   | Principle                              | Rationale                                                                                                                                          |
| --- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **AI proposes, user composes**         | The AI may surface words, related topics, and grammatical expansions, but only user selections produce spoken output. Authorship is unambiguous.   |
| 2   | **Stable motor base, dynamic surface** | Existing core vocabulary positions never change unless the user reorders them. Predictions appear in a separate, predictable region of the screen. |
| 3   | **Latency before quality**             | A worse prediction shown in 100 ms beats a better prediction shown in 800 ms. AAC speed is measured in seconds-per-word.                           |
| 4   | **Local-first**                        | Sensitive ambient audio and a vulnerable user population mean default behavior must work offline and not transmit conversation data.               |
| 5   | **Symbol + word always paired**        | Every option shows both the icon and the printed word, supporting literacy growth.                                                                 |
| 6   | **Reversible**                         | All AI-suggested expansions are clearly distinguished from user input; the user can always choose the original telegraphic version.                |
| 7   | **No surprise speech**                 | The device never speaks anything the user did not actively select. Predictions are silent until chosen.                                            |
| 8   | **Co-designed**                        | Every design decision is reviewed by an AAC user or SLP before shipping.                                                                           |

---

## 6. Functional Requirements

### 6.1 Listening & Context Capture

| ID     | Requirement                                                                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-1.1 | Capture audio from the device microphone with explicit user opt-in per session.                                                                  |
| FR-1.2 | Transcribe partner speech using streaming ASR (Web Speech API for browser MVP; Whisper.cpp / platform ASR for mobile).                           |
| FR-1.3 | Maintain a rolling conversation buffer (configurable; default last 10 turns or 60 seconds).                                                      |
| FR-1.4 | Distinguish between the user (selecting symbols) and the partner (speaking). MVP can assume single partner; v2 supports multi-party diarization. |
| FR-1.5 | Allow listening to be paused/muted via a single tap; status must be visually obvious at all times.                                               |
| FR-1.6 | Never persist raw audio. Transcripts are persisted only with explicit opt-in.                                                                    |
| FR-1.7 | Provide a one-tap "panic stop" that disables listening for the remainder of the session.                                                         |

### 6.2 Topic & Concept Extraction

| ID     | Requirement                                                                                                                                                   |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-2.1 | From the conversation buffer, extract key concepts (entities, topics, activities) on a sliding window — every N seconds or after each partner utterance ends. |
| FR-2.2 | Map extracted concepts to symbols in the user's vocabulary using embedding-based similarity.                                                                  |
| FR-2.3 | Surface the top K (default 6–12) related symbols in a dedicated **topic shelf** UI region.                                                                    |
| FR-2.4 | The topic shelf updates with a smooth visual transition; previous shelf contents remain accessible via a "back" affordance.                                   |
| FR-2.5 | Support manual override: the user can pin a topic to keep it on screen across context shifts.                                                                 |
| FR-2.6 | Surface "anticipated" related topics not yet mentioned (e.g., partner mentions _birthday_ → shelf includes _cake_, _present_, _party_).                       |

### 6.3 Next-Word Prediction

| ID     | Requirement                                                                                                                                  |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-3.1 | Given the conversation context plus the user's partial utterance, rank symbols/words from the user's vocabulary by likelihood of being next. |
| FR-3.2 | Display top 6 candidates in a **prediction strip** above the home grid.                                                                      |
| FR-3.3 | Predictions update on every user selection.                                                                                                  |
| FR-3.4 | Predictions never reorganize the home grid itself.                                                                                           |
| FR-3.5 | Predictions render within 200 ms (target) or 500 ms (max) of the previous selection.                                                         |
| FR-3.6 | Predictions degrade gracefully offline using cached n-gram + recent-history fallback.                                                        |

### 6.4 Telegraphic-to-Natural Expansion

| ID     | Requirement                                                                                                                                                                                                   |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-4.1 | When the user assembles two or more words in the sentence builder, offer one or more grammatical expansion candidates. Example: _"me go movie"_ → _"I am going to a movie"_ / _"I want to go to the movies"_. |
| FR-4.2 | Expansions render in a dedicated **expansion bar** clearly distinguished from the user's original input.                                                                                                      |
| FR-4.3 | The user may speak the original, any expansion, or none. Expansions never auto-speak.                                                                                                                         |
| FR-4.4 | Expansion preserves user intent: the system must not introduce new entities or sentiment beyond grammatical glue (no inferred destinations, no inferred mood).                                                |
| FR-4.5 | Expansion accepts conversation context — _"movie"_ can become _"the movie"_ if a specific movie was just discussed.                                                                                           |
| FR-4.6 | A toggle disables expansion entirely for users/SLPs who prefer pure telegraphic output.                                                                                                                       |
| FR-4.7 | Expansion candidate count is configurable (default 2, max 4).                                                                                                                                                 |
| FR-4.8 | If expansion confidence is low, the system shows fewer or no candidates rather than risk hallucination.                                                                                                       |

### 6.5 Visual Semantic Search

| ID     | Requirement                                                                                                                                                                                               |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-5.1 | A persistent search input allows typing or dictating a query.                                                                                                                                             |
| FR-5.2 | Search returns symbols ranked by semantic similarity, not just exact label match (_"happy"_ surfaces _joyful_, _excited_, _smiling_).                                                                     |
| FR-5.3 | Search incorporates current conversation context: a search for _"shot"_ during a basketball conversation surfaces a basketball symbol; the same query during a doctor visit surfaces an injection symbol. |
| FR-5.4 | Search supports synonyms, plurals, and tense variations.                                                                                                                                                  |
| FR-5.5 | Results render within 100 ms for in-vocabulary queries.                                                                                                                                                   |
| FR-5.6 | When no in-vocabulary match exists, the system can suggest adding a new symbol to the user's vocabulary (caregiver-approved).                                                                             |

### 6.6 Sentence Construction & Speech Output

| ID     | Requirement                                                                                                                         |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| FR-6.1 | Selected symbols accumulate in a horizontal **sentence bar** at the top of the screen.                                              |
| FR-6.2 | Each item in the sentence bar is individually editable, deletable, and reorderable.                                                 |
| FR-6.3 | A **Speak** button renders the sentence to audio using the user's chosen voice.                                                     |
| FR-6.4 | Long-press on Speak exposes options: speak as-is, speak with expansion, speak with emotional tone (excited, calm, urgent, serious). |
| FR-6.5 | Spoken output uses the user's selected voice (system TTS, Apple Personal Voice, or third-party voice clone).                        |
| FR-6.6 | Spoken output appears as text on screen during and after speech for the partner to read.                                            |
| FR-6.7 | A "speak preview" plays the audio at low volume into the user's earpiece for confirmation before committing.                        |

### 6.7 Stored Phrases & Quick Comments

| ID     | Requirement                                                                                           |
| ------ | ----------------------------------------------------------------------------------------------------- |
| FR-7.1 | Pre-populated and user-defined phrases for greetings, social closures, jokes, requests for help, etc. |
| FR-7.2 | Quick-access strip for the user's most-used phrases.                                                  |
| FR-7.3 | Phrases can be assigned an emoji/icon and an optional pre-recorded voice clip (message banking).      |
| FR-7.4 | Phrase categories with a 1-tap drill-down (e.g., greetings, emergencies, school, food).               |

### 6.8 Abbreviation Expansion (v2)

| ID     | Requirement                                                                                                                |
| ------ | -------------------------------------------------------------------------------------------------------------------------- |
| FR-8.1 | Power users can type initials (_"igtm"_ → _"I'm going to the meeting"_) with the LLM expanding using conversation context. |
| FR-8.2 | Multiple candidate expansions are offered.                                                                                 |
| FR-8.3 | User can mix initials and full words (_"i g t the m"_).                                                                    |

### 6.9 Voice Selection & TTS

| ID     | Requirement                                                                                                      |
| ------ | ---------------------------------------------------------------------------------------------------------------- |
| FR-9.1 | Default: platform system TTS voices.                                                                             |
| FR-9.2 | Support Apple Personal Voice on iOS via `AVSpeechSynthesizer` authorization API.                                 |
| FR-9.3 | Optional integration with ElevenLabs for cloud-based personal voice clones.                                      |
| FR-9.4 | Optional message-banked clips played as recorded for emotional/identity moments (laughter, signature greetings). |
| FR-9.5 | Per-phrase voice override (e.g., laughter played as recorded clip rather than synthesized).                      |
| FR-9.6 | SSML-aware rendering for prosody, emphasis, and pause control.                                                   |

### 6.10 Vocabulary Management

| ID      | Requirement                                                                                                                      |
| ------- | -------------------------------------------------------------------------------------------------------------------------------- |
| FR-10.1 | Default starter vocabulary loaded from ARASAAC (Creative Commons) or equivalent open symbol set.                                 |
| FR-10.2 | SLP/caregiver portal to add, remove, edit, and reposition symbols.                                                               |
| FR-10.3 | Custom photo/symbol upload (e.g., a photo of grandma labeled _"Grandma"_).                                                       |
| FR-10.4 | Vocabulary changes never silently move existing symbols — additions and reorderings require explicit confirmation, with an undo. |
| FR-10.5 | Versioned vocabulary with rollback.                                                                                              |
| FR-10.6 | Multiple home grid layouts per user (e.g., _Home_, _School_, _Doctor_) selectable on the fly.                                    |

### 6.11 Multi-Device Sync (v2)

| ID      | Requirement                                                                                     |
| ------- | ----------------------------------------------------------------------------------------------- |
| FR-11.1 | User profile, vocabulary, voice preferences, and stored phrases sync across the user's devices. |
| FR-11.2 | A separate caregiver app role can edit the user's vocabulary remotely with permission.          |
| FR-11.3 | Sync uses end-to-end encryption. Server cannot read content.                                    |
| FR-11.4 | Conflict resolution: last-writer-wins on a per-symbol basis, with a visible change log.         |

### 6.12 Analytics for SLPs

| ID      | Requirement                                                                                                                                     |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-12.1 | Track per-session metrics: total selections, words per minute, KSR (keystroke savings rate), unique vocabulary used, expansion acceptance rate. |
| FR-12.2 | Generate weekly/monthly progress reports as PDF/CSV.                                                                                            |
| FR-12.3 | Privacy: analytics are opt-in. They never include conversation transcripts by default.                                                          |
| FR-12.4 | Export of vocabulary growth and category coverage over time.                                                                                    |

### 6.13 Accessibility & Input Modalities

| ID      | Requirement                                                                        |
| ------- | ---------------------------------------------------------------------------------- |
| FR-13.1 | Touch input (primary).                                                             |
| FR-13.2 | Switch scanning (configurable scan rate, 1- and 2-switch modes).                   |
| FR-13.3 | Dwell-click for users with eye-gaze hardware (browser via mouse-equivalent input). |
| FR-13.4 | External Bluetooth keyboard support.                                               |
| FR-13.5 | Adjustable button size, spacing, and contrast.                                     |
| FR-13.6 | High-contrast and dyslexia-friendly font options.                                  |
| FR-13.7 | Adjustable visual transitions for vestibular-sensitive users.                      |

---

## 7. Non-Functional Requirements

| ID     | Requirement                        | Target                                                                                          |
| ------ | ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| NFR-1  | Prediction latency (P95)           | ≤ 200 ms                                                                                        |
| NFR-2  | Expansion latency (P95)            | ≤ 500 ms                                                                                        |
| NFR-3  | TTS playback start                 | ≤ 300 ms after Speak                                                                            |
| NFR-4  | First meaningful paint (cold load) | ≤ 2 s                                                                                           |
| NFR-5  | Offline functional capability      | Core grid + stored phrases + basic prediction (n-gram fallback) work offline                    |
| NFR-6  | Accessibility                      | WCAG 2.2 AA. Switch control, dwell-click, scanning, and external keyboard supported.            |
| NFR-7  | Browser support (MVP)              | Latest 2 versions of Chrome, Edge, Safari, Firefox                                              |
| NFR-8  | Mobile-friendly                    | Touch targets ≥ 44 × 44 pt; works in mobile Safari and mobile Chrome.                           |
| NFR-9  | Privacy                            | No raw audio leaves device. Transcripts ephemeral by default. COPPA-compliant for child users.  |
| NFR-10 | Multilingual                       | Architecture supports multiple languages; MVP ships English; v2 adds Spanish, French, Mandarin. |
| NFR-11 | Open-source friendly               | Symbol set, prompts, and core architecture documented for community contribution.               |
| NFR-12 | Battery (mobile)                   | < 10% battery per hour of active use on a 3-year-old phone.                                     |

---

## 8. Architecture Overview (Browser MVP)

```
┌─────────────────────────────────────────────────────────────────┐
│                          BROWSER (PWA)                          │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ ASR (Web     │  │ Conversation │  │ Symbol Vocabulary +  │   │
│  │ Speech API   │→→│ Context      │  │ Embeddings           │   │
│  │ or Whisper-  │  │ Buffer       │  │ (IndexedDB +         │   │
│  │ wasm)        │  │              │  │ transformers.js)     │   │
│  └──────────────┘  └──────┬───────┘  └──────────┬───────────┘   │
│                           ↓                     ↓               │
│                   ┌───────────────────────────────────┐         │
│                   │  Prediction Engine                │         │
│                   │  - Concept extraction (LLM)       │         │
│                   │  - Word ranking (LLM logprobs +   │         │
│                   │    embedding similarity)          │         │
│                   │  - Telegraphic expansion (LLM)    │         │
│                   └───────────────┬───────────────────┘         │
│                                   ↓                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    UI Layer (React)                      │   │
│  │  Sentence Bar │ Expansion Bar │ Prediction Strip         │   │
│  │  Topic Shelf  │ Stable Home Grid │ Search │ Phrases      │   │
│  └──────────────────────────────┬───────────────────────────┘   │
│                                 ↓                               │
│                   ┌─────────────────────────┐                   │
│                   │  TTS (SpeechSynthesis   │                   │
│                   │  or ElevenLabs API)     │                   │
│                   └─────────────────────────┘                   │
└─────────────────────────────────────────────────────────────────┘
                                 ↑
                                 │ (optional, opt-in)
                                 ↓
                   ┌──────────────────────────┐
                   │  Cloud LLM API           │
                   │  (Claude, GPT, etc.)     │
                   │  for higher-quality      │
                   │  predictions when online │
                   └──────────────────────────┘
```

### 8.1 Browser MVP Tech Stack

| Layer              | Choice (MVP)                                                    | Notes                                               |
| ------------------ | --------------------------------------------------------------- | --------------------------------------------------- |
| Frontend framework | React + TypeScript                                              | Svelte or Solid acceptable alternatives             |
| ASR                | Web Speech API                                                  | whisper.cpp via WASM as fallback                    |
| Embeddings         | `transformers.js` running `all-MiniLM-L6-v2` in a WebWorker     | ~25 MB model, ~10 ms per query                      |
| LLM (cloud)        | Claude or GPT via streaming API                                 | Used for predictions, expansion, concept extraction |
| LLM (offline, v3)  | WebLLM / candle.rs running quantized Llama 3.2 1B or Phi-3-mini | For privacy-sensitive contexts                      |
| TTS                | Web Speech Synthesis API                                        | ElevenLabs as upgrade                               |
| Local storage      | IndexedDB via Dexie.js                                          | Vocabulary, preferences, conversation log           |
| Symbols            | ARASAAC pictograms (CC BY-NC-SA)                                | Bundled subset for offline use                      |
| Build / host       | Vite + PWA manifest                                             | Static-hostable                                     |

### 8.2 Prediction Engine Design

For each user selection, the engine produces three parallel outputs in parallel API calls (or one structured call):

**1. Next-word predictions** — target ≤ 200 ms

- Input: conversation buffer + sentence bar contents + user vocabulary (or its embedding index)
- Method: LLM call returning a ranked list constrained to the user's vocabulary; cached n-gram + embedding similarity for offline fallback
- Output: top 6 symbols

**2. Topic shelf** — refreshed on partner utterance, target ≤ 1 s

- Input: last partner utterance(s)
- Method: LLM-based concept extraction → embed concepts → cosine-similarity match against the full symbol set
- Output: top 8–12 topically-related symbols

**3. Telegraphic expansion** — triggered on 2+ words in sentence bar, target ≤ 500 ms

- Input: sentence bar + conversation buffer
- Method: LLM with a constrained prompt that _expands to a grammatical sentence preserving the user's content words_ and _forbids introducing new entities or sentiment_
- Output: 1–3 candidate expansions, each ranked by confidence

### 8.3 Prompt Constraints (sketch)

The expansion prompt must include guardrails:

> You are a grammatical expansion assistant for an AAC system. The user has selected the following symbols in order: `[symbols]`. Recent conversation: `[context]`.
> Produce 1–3 grammatical English expansions that:
>
> - Use ALL the user's content words
> - Add ONLY function words, verb tense, articles, and pluralization
> - Do NOT introduce new nouns, verbs, locations, times, or emotions not implied by the user's selections
> - Do NOT change the meaning
>   If you are not confident, return an empty list.
>   Return strict JSON: `{"expansions": ["...", "..."]}`

---

## 9. Data Model (sketch)

```typescript
interface Symbol {
  id: string;
  label: string; // displayed word
  imageUri: string; // local or remote
  partOfSpeech?: PoS;
  embedding?: Float32Array; // 384d for MiniLM
  category?: string;
  alternateLabels?: string[]; // for search
  isCore: boolean; // core vs fringe
  homeGridPosition?: { row: number; col: number }; // null = not on home grid
  voiceClipUri?: string; // optional message-banked playback
  ageAppropriate?: boolean;
}

interface ConversationTurn {
  speaker: 'user' | 'partner' | 'partner2';
  text: string;
  timestamp: number;
  symbolIds?: string[]; // when the user spoke
  spokenForm?: 'literal' | 'expanded';
  expansionAccepted?: string;
}

interface UserProfile {
  id: string;
  displayName: string;
  homeGridLayouts: GridLayout[];
  activeLayoutId: string;
  vocabularyId: string;
  voiceProfile: VoiceConfig;
  preferences: {
    expansionEnabled: boolean;
    listeningEnabled: boolean;
    predictionStripEnabled: boolean;
    topicShelfEnabled: boolean;
    accessibility: AccessibilitySettings;
  };
  consentRecord: ConsentRecord;
}

interface GridLayout {
  id: string;
  name: string; // 'Home', 'School', 'Doctor'
  rows: number;
  cols: number;
  cells: (string | null)[]; // symbol IDs in row-major order
}
```

---

## 10. UI Layout (target)

```
┌──────────────────────────────────────────────────────────────┐
│  Sentence:   [I] [want] [pizza]              [Speak] [Clear] │
├──────────────────────────────────────────────────────────────┤
│  Expansion:  "I want pizza."                                 │
│              "I want some pizza, please."                    │
├──────────────────────────────────────────────────────────────┤
│  Predict:   [now] [tonight] [too] [also] [for_dinner] [.]   │
├──────────────────────────────────────────────────────────────┤
│  Topic:     [hungry][eat][food][cheese][delivery][more]     │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│            STABLE HOME GRID (core vocabulary)                │
│                                                              │
│   I    you   want   go    stop   help   yes   no   more      │
│   it   like  don't  do    make   feel   here  there go       │
│   eat  drink see    hear  big    small  good  bad  ...       │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│  [🔍 Search] [📚 Categories] [⭐ Phrases] [🎙 Mic] [⚙ Settings]│
└──────────────────────────────────────────────────────────────┘
```

Visual rules:

- The home grid has a consistent background; dynamic regions (prediction, topic, expansion) have visually distinct treatments.
- Listening state is always shown (mic icon + animation).
- All spoken output appears as on-screen text for partner reading.

---

## 11. Ethics & Safety

| #   | Concern                                              | Mitigation                                                                                                                                                                                                 |
| --- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E1  | AI hijacks authorship                                | The system never speaks unselected content. Expansions are always optional and visually distinct.                                                                                                          |
| E2  | Hallucinated word predictions in vulnerable contexts | Predictions are filtered against the user's vocabulary; novel words appear only via explicit search/typing. Profanity and adult content suppressed by default for child profiles, with caregiver override. |
| E3  | Listening to partner speech without consent          | Mic state is always visible and easily toggled. App displays "Listening — say STOP to disable" at session start. Onboarding explains. Two-party-consent jurisdictions surface a clearer warning.           |
| E4  | PHI/PII in transcripts                               | Audio never persisted. Transcripts ephemeral by default. Cloud LLM calls strip identifiable content where possible.                                                                                        |
| E5  | Child users (COPPA)                                  | Verifiable parental consent flow. No advertising, no third-party tracking, no data sale.                                                                                                                   |
| E6  | Disrupting motor memory                              | Home grid edits require explicit confirmation. Dynamic content lives outside the grid.                                                                                                                     |
| E7  | Insurance / funding eligibility                      | Architecture documented so it can be considered for SGD insurance coverage where applicable.                                                                                                               |
| E8  | Bias in symbol set                                   | Default vocabulary reviewed for cultural breadth. Custom upload supported. Multilingual roadmap.                                                                                                           |
| E9  | Authorship in legal/medical settings                 | A "low-suggestion" mode disables expansion entirely so the user's literal output is unambiguous.                                                                                                           |
| E10 | Model drift over time                                | Versioned prompts and models; SLP-visible changelog when defaults change.                                                                                                                                  |

---

## 12. Phased Roadmap

### Phase 0 — Prototype (4–6 weeks)

Browser-only proof of concept. No login, no sync. Hard-coded English ARASAAC subset (~500 symbols). Web Speech API for ASR/TTS. Cloud LLM API for predictions and expansion. Goal: validate the interaction model with 1–2 users + 1 SLP partner.

### Phase 1 — MVP (3–4 months)

- All Section 6 functional requirements except v2-flagged ones
- User profiles persisted via IndexedDB
- ARASAAC vocabulary with editable home grid
- Browser-based, mobile-responsive PWA
- Basic SLP analytics export
- Cloud LLM for predictions; n-gram fallback offline

### Phase 2 — Production browser app (~6 months)

- Multi-device sync via end-to-end encrypted backend
- Caregiver companion app
- ElevenLabs voice clone integration
- Abbreviation expansion (FR-8)
- Polished SLP portal
- Beta with 20+ AAC users across age ranges

### Phase 3 — Native mobile (~6 months)

- iOS app (Swift/SwiftUI) with Apple Personal Voice integration, switch control, AssistiveTouch compatibility
- Android app (Kotlin/Compose) with TalkBack support
- React Native or shared logic via WASM evaluated as alternative
- App Store and Play Store submission

### Phase 4 — On-device LLM (research)

- Quantized small model (Llama 3.2 1B, Phi-3-mini, or Gemma 2B) running on-device
- ExecuTorch / MLX / Core ML / TensorFlow Lite
- Offline parity with cloud predictions for common cases
- Battery and thermal benchmarking on 3-year-old hardware

---

## 13. Open Questions

1. **Symbol licensing.** Start with ARASAAC for MVP. Decide later whether commercial release requires SymbolStix / Boardmaker licensing for parity with established AAC products.
2. **Cloud LLM provider for MVP.** Anthropic Claude vs. OpenAI vs. self-hosted Llama. Decision driver: latency + privacy posture + cost at scale.
3. **Eye-gaze input on browser.** Deferred to Phase 2; investigate Pointer Events API + dwell-click polyfills.
4. **HIPAA stance.** Likely not necessary for consumer launch but advisable if pursuing SLP/clinic distribution.
5. **FERPA stance.** Relevant if marketed to schools.
6. **Monetization.** Free + premium tier, B2B school licensing, grant/non-profit, or hybrid.
7. **SGD insurance coverage (HCPCS E2510 etc.).** Requires becoming a registered SGD; deferred but worth tracking.
8. **Should the system auto-suggest new symbols** to add when the user repeatedly types the same out-of-vocabulary word? (Probably yes, with caregiver approval.)
9. **What's the policy when LLM is unreachable mid-session?** (Probably degrade silently to local fallback with a subtle banner.)

---

## 14. Success Metrics

| Metric                                   | Definition                                          | Target (12 mo. post-launch)         |
| ---------------------------------------- | --------------------------------------------------- | ----------------------------------- |
| Words per minute                         | Median during natural conversation                  | 10–15 (vs. 5–8 baseline static AAC) |
| Keystroke savings rate                   | (predicted + context selections) / total selections | ≥ 40%                               |
| Expansion acceptance rate                | % of offered expansions chosen                      | 30–50%                              |
| Daily active sessions                    | Users with ≥ 1 session/day                          | 60% of monthly actives              |
| Vocabulary growth                        | Unique symbols used / month                         | trending up over first 6 months     |
| SLP NPS                                  | Net Promoter Score from clinician users             | ≥ 40                                |
| User-reported communicative independence | Survey                                              | ≥ 75% report improvement            |
| Time-to-first-utterance for new users    | Onboarding metric                                   | ≤ 5 minutes                         |

---

## 15. Risks

| Risk                                                | Likelihood | Impact | Mitigation                                                                                                        |
| --------------------------------------------------- | ---------- | ------ | ----------------------------------------------------------------------------------------------------------------- |
| Latency too high for natural conversation           | M          | H      | Strict latency budgets; small-model fallback; speculative prediction; progressive rendering                       |
| LLM hallucinated/inappropriate suggestions          | M          | H      | Constrained vocabulary, content filters, expansion prompting that forbids new content, human-curated default sets |
| Disruption of motor memory                          | L          | H      | Architectural separation of stable grid and dynamic surfaces; explicit confirmation on grid edits                 |
| Symbol licensing dispute                            | L          | M      | Start with permissively-licensed ARASAAC; document provenance                                                     |
| AAC community skepticism of AI                      | M          | M      | Co-design from day one; transparent authorship UX; partner with SLP organizations and disability advocates        |
| Privacy backlash over listening                     | M          | H      | Local-first; explicit consent; clear UI states; opt-in transcript retention                                       |
| Competitive entry by Saltillo / PRC / AssistiveWare | M          | M      | Differentiate on context awareness; consider partnership rather than competition                                  |
| Insurance non-coverage limits adoption              | H          | M      | Pursue dedicated-device path in Phase 3; partner with SGD distributors                                            |
| Browser ASR quality insufficient                    | M          | M      | whisper.cpp WASM fallback; partner-phone listening as alternative input source                                    |
| Voice cloning misuse                                | L          | H      | Apple Personal Voice authorization model; ElevenLabs identity verification; never export user voice               |

---

## 16. Glossary

| Term                  | Meaning                                                                    |
| --------------------- | -------------------------------------------------------------------------- |
| **AAC**               | Augmentative and Alternative Communication                                 |
| **SGD**               | Speech-Generating Device                                                   |
| **SLP**               | Speech-Language Pathologist                                                |
| **Core vocabulary**   | High-frequency words used across contexts (~80% of typical speech)         |
| **Fringe vocabulary** | Lower-frequency, topic-specific words                                      |
| **PODD**              | Pragmatic Organization Dynamic Display — vocabulary organization framework |
| **LAMP**              | Language Acquisition through Motor Planning                                |
| **JIT**               | Just-In-Time supports — vocabulary generated for the moment                |
| **KSR**               | Keystroke Savings Rate — % reduction in user actions vs. typing each word  |
| **Personal Voice**    | Apple's on-device voice cloning feature                                    |
| **Message banking**   | Recording phrases in one's natural voice for future playback               |
| **Voice banking**     | Recording sentences to synthesize a TTS voice modeled on the speaker       |
| **TTS / ASR**         | Text-to-Speech / Automatic Speech Recognition                              |
| **PWA**               | Progressive Web App                                                        |
| **ARASAAC**           | Aragonese Center for AAC — open-licensed symbol library                    |
| **SSML**              | Speech Synthesis Markup Language                                           |

---

## 17. Appendix: Reference Prior Art

- **SpeakFaster** (Google Research + Team Gleason, _Nature Communications_ 2024) — LLM-driven abbreviation expansion for eye-gaze AAC users with ALS; 29–60% text-entry speedup.
- **QuickPic AAC** (Boston Children's Hospital, Howard Shane) — JIT topic-display generation from photographs using GPT-3.5.
- **Speak Ease** (arXiv 2025) — multimodal ASR + LLM AAC system; closest published architecture to this proposal.
- **Vocable** (TELUS Digital, free, open-source) — head-tracking AAC with ChatGPT-powered Listening Mode.
- **Spoken** — commercial AAC with adaptive next-word prediction; closest commercial analog for established communicators.
- **LAMP Words for Life / TouchChat / Proloquo2Go** — established static-hierarchy AAC apps; baseline for what motor-memory preservation looks like in practice.
- **Apple Personal Voice (iOS 17+)** — free on-device voice banking with third-party AAC API.

---

_End of v0.1. Next step: review with an SLP collaborator and one current AAC user; revise; produce technical design doc and Phase 0 sprint plan._
