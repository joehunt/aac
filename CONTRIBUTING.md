# Contributing

Thanks for your interest. This project is an early-stage prototype, and the most useful contributions right now fall into a few buckets:

- **Vocabulary additions** — filling out stub sub-pages, adding new configs for other AAC users, fixing bad/non-descriptive icons.
- **LLM prompt improvements** — the prompts in `src/services/llm-claude.ts` are open territory. Bring measurable evidence (live-test cases that improve).
- **Accessibility fixes** — focus management, screen-reader behavior, keyboard navigation, motor-access affordances.
- **Bug reports from real AAC use** — the app's biggest blind spot is feedback from actual users; descriptive issue reports are gold.

## Development setup

```sh
git clone <repo>
cd AAC
npm install
cp .env.example .env.local        # optional — for Claude
npm run dev                       # http://localhost:5173
```

**Node** 18+ is required. The Vite dev server proxies `/api/anthropic/*` to `api.anthropic.com` and injects the API key from `.env.local` server-side; the key never reaches the browser bundle.

## Before opening a PR

```sh
npm run ci                        # typecheck + lint + test + build
```

If any step fails locally it'll fail in CI. The aggregate is fast (under 30s on most machines).

## Style

- **TypeScript strict.** No `any` without a comment explaining why.
- **Prettier** is the source of truth for formatting. `npm run format` before committing.
- **ESLint** rules include `react-hooks` and `jsx-a11y` — both are load-bearing for an AAC app.
- **No comments explaining what the code does.** Comments should explain the _why_ — a constraint, an invariant, or a non-obvious workaround.

## Project structure

See the README. Two files most contributors interact with:

- `src/data/vocabularies/wordPower60.ts` — the main WordPower vocabulary. Adding new pages or symbols happens here.
- `src/services/llm-claude.ts` — prompts and Claude integration.

## Testing

- Pure-function tests live in `src/**/*.test.ts` (Vitest).
- The stub LLM has assertion-based regression tests in `src/services/llm-stub.test.ts`.
- Component / E2E tests aren't expected at this stage; speech APIs make them flaky.

If you change the vocabulary, run `npm test` to confirm the stub LLM still produces reasonable expansions for the canonical demo cases.

## Live-testing prompt changes

```sh
npx tsx scripts/probe-claude.ts "I go movie"
```

Outputs the raw Claude response for a given input. Use this to compare prompt revisions.

## Commit style

- Short imperative subject, ≤72 chars (`Add -ly morphology rule`).
- Body when the _why_ isn't obvious from the diff. Mention the affected behavior.

## Where to ask questions

Open a GitHub issue with the `question` label. For anything sensitive (a real user's vocabulary, voice samples) please email instead.
