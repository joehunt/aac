import type { ExpandRequest, LlmService, PredictRequest, TopicRequest } from './llm';
import type { AacSymbol, ConversationTurn } from '../types';
import { sentenceText } from '../state/store';

// Browser-side Anthropic client routed through the Vite dev proxy at
// /api/anthropic so the API key never reaches the browser bundle. All three
// calls share a cached system prompt + vocabulary block to keep p95 low.

// Per-task model selection: predictions and topic extraction stay on Haiku for
// latency. Expansion uses Sonnet because grammatical quality matters more than
// the extra ~500 ms there.
const MODEL_FAST = 'claude-haiku-4-5-20251001';
const MODEL_SMART = 'claude-sonnet-4-6';
const PROXY_BASE = '/api/anthropic';

interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string | Array<{ type: 'text'; text: string; cache_control?: { type: 'ephemeral' } }>;
}

interface AnthropicRequestBody {
  model: string;
  max_tokens: number;
  system?: Array<{ type: 'text'; text: string; cache_control?: { type: 'ephemeral' } }>;
  messages: AnthropicMessage[];
  temperature?: number;
  thinking?: { type: 'enabled'; budget_tokens: number };
}

interface AnthropicResponse {
  content: Array<{ type: 'text' | 'thinking'; text?: string; thinking?: string }>;
  usage?: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number };
}

async function callClaude(
  body: AnthropicRequestBody,
  signal?: AbortSignal
): Promise<AnthropicResponse> {
  const start = performance.now();
  try {
    const res = await fetch(`${PROXY_BASE}/v1/messages`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
    if (!res.ok) {
      const text = await res.text();
      const err = new Error(`Anthropic API error ${res.status}: ${text}`);
      console.warn(
        '[claude]',
        body.model,
        'failed',
        Math.round(performance.now() - start),
        'ms',
        err.message
      );
      throw err;
    }
    return (await res.json()) as AnthropicResponse;
  } catch (err) {
    if ((err as Error).name !== 'AbortError') {
      console.warn(
        '[claude]',
        body.model,
        'error after',
        Math.round(performance.now() - start),
        'ms',
        (err as Error).message
      );
    }
    throw err;
  }
}

// Compact vocabulary serialization: id:label[alts]. We dropped POS and
// core/fringe flags from the per-symbol line — Claude infers POS from the
// label well enough for ID-picking tasks, and the savings are large
// (~20-30k tokens at ~700 entries). The same block is shared across predict
// and topic calls so prompt caching amortizes the cost.
function vocabBlock(vocabulary: AacSymbol[]): string {
  return vocabulary
    .map((s) => {
      const alts = s.alternateLabels?.length ? `[${s.alternateLabels.join(',')}]` : '';
      return `${s.id}:${s.label}${alts}`;
    })
    .join('\n');
}

function conversationBlock(conversation: ConversationTurn[]): string {
  return conversation
    .slice(-10)
    .map((t) => `${t.speaker === 'partner' ? 'Partner' : 'User'}: ${t.text}`)
    .join('\n');
}

function parseJsonLoose<T>(text: string): T | null {
  // Models occasionally wrap in markdown fences; strip them.
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?/, '')
    .replace(/```$/, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // Try to find the first {...} or [...] block
    const m = cleaned.match(/[[{][\s\S]*[\]}]/);
    if (m) {
      try {
        return JSON.parse(m[0]) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

const SYSTEM_BASE =
  'You are a low-latency assistant inside an AAC (Augmentative and Alternative Communication) app for a non-verbal user. ' +
  'You never speak for the user — you only propose options the user may choose. ' +
  'You produce strict JSON only, with no preamble, no markdown fences, and no commentary. ' +
  'When unsure, prefer fewer or empty results over speculation.';

// AAC expansion is **translation**, not glue-insertion. Three insights drive
// this prompt:
//
//   1. The user's tap order reflects motor access (which cell was reachable),
//      NOT the natural English word order. Treat the selections as a BAG of
//      content words and reorder freely.
//   2. AAC users routinely skip subjects they can't quickly reach. If no
//      subject pronoun is selected, default to "I".
//   3. When two verbs co-occur, one is matrix and one is subordinate. Modal
//      verbs (want/need/like/can/would) take infinitive complements. Without
//      this rule, "want eat" stays as "want eat" instead of "want to eat".
const EXPANSION_RULES = `TASK: telegraphic-to-natural expansion for an AAC user.

The user is non-verbal and selects AAC symbols one at a time. The tap order reflects motor access (which symbol was reachable), NOT natural English word order. Treat the selections as a BAG of content words; reorder freely to produce idiomatic English.

SUBJECT INFERENCE:
- If a subject pronoun (I/you/he/she/we/they) is selected, use it.
- If NO subject pronoun is selected, default to "I" — AAC users routinely skip the implicit subject.
- For social/greeting words ("hello", "thanks", "please"), no subject is needed.

VERB STACKING (the most common reordering case):
- When two or more verbs are selected, one is the MATRIX verb and others are SUBORDINATE.
- MODAL/DESIRE verbs (want, need, like, would, could, can, must, have_to) take infinitive complements:
    "want" + "drink" + "milk"  →  "I want to drink milk."  (NOT "I want drink milk.")
    "need" + "go"              →  "I need to go."
    "like" + "play"            →  "I like to play."
- AUXILIARIES (is, am, are, was, were, will, do, does, did) take participle or bare-verb complements:
    "is" + "run"               →  "is running"
    "will" + "go"              →  "will go"
- SENSE/PERCEPTION verbs (see, hear, watch, feel) take direct objects or -ing complements:
    "watch" + "play"           →  "watch them play" / "watch playing"
- HELP-style verbs (help, let, make) take "help X <verb>" or "help <verb>-ing":
    "help" + "go"              →  "help me go" / "help me going"
    "want" + "help" + "go"     →  "I want help going" / "I want to help <obj> go"

THREE-OR-MORE VERBS:
- Pick the most modal/desire verb as the matrix.
- Chain the rest as infinitives or participles.
- Example: "want help go" → "I want help going" (matrix=want, "help" as object, "go" as -ing complement).
- Example: "want need go" → "I really want to go" (combine the two desire verbs into emphasis).
- NEVER leave a bare uninflected verb floating at the end of a sentence ("...want help" or "...go store").

OBJECT IDENTIFICATION:
- A noun selected with a transitive verb is almost always its object. Place it after the verb in natural English position.
- Multiple nouns + a verb: pick the one that semantically fits as the verb's object; treat others as locations or instruments.

OPERATORS (apply grammatically; do not preserve literally):
- "not" + verb → use a contraction: don't / doesn't / isn't / aren't / won't. NEVER leave bare "not" floating before a verb.
- "more" + noun → "more <noun(s)>" (pluralize the noun if reasonable).
- "again" → end of the clause.
- "please" → end of the clause with a comma.

SOFT MODALS:
- "like" can mean "like to" OR "want to" depending on context.
- "have" before a noun often means "have a/some <noun>".

YOU MAY ADD: auxiliaries (do/does/did/will/would/can/could/am/is/are/was/were), articles (a/an/the/some), contractions, verb tense, pluralization, prepositions (to/at/on/in/for/with/of), and natural punctuation.

YOU MUST NOT INVENT new content words. Do NOT add nouns, main verbs, places, times, or feelings that the user did not select.

POS RESPECT: a noun stays a noun; a verb stays a verb; an adjective stays an adjective. NEVER coerce a verb into a noun ("a go") or a noun into a verb.

PROCEDURE (apply in this order):
1. List all selected words and their parts of speech.
2. Identify the SUBJECT — selected pronoun, default "I", or none for greetings.
3. Identify the MATRIX VERB — the most modal/desire verb (want/need/like) wins; otherwise the only verb; if no verb, structure is "subject + be + adjective/noun".
4. Bind every other selected word into a grammatical role: object, location (with preposition), modifier, subordinate verb (as infinitive or -ing), etc.
5. Add minimum function words (articles, auxiliaries, prepositions) to make it grammatical.
6. CHECK: did every selected content word land somewhere meaningful in the output? If not, restructure. NEVER leave a content word floating without a grammatical role.
7. If multiple readings are plausible, produce up to 3 distinct ones.

OUTPUT:
- Return 1-3 grammatical English sentences, ordered by likelihood.
- If unambiguous, 1 sentence is fine.
- If multiple readings are genuinely plausible, return up to 3.
- If you can't produce anything grammatical, return an empty list.

EXAMPLES (input → output):
- "me go movie" (pronoun, verb, noun) → ["I want to go to the movies.","I am going to a movie."]
- "drink milk want" (verb, noun, verb) → ["I want to drink milk.","I want some milk to drink."]
- "want pizza eat" (verb, noun, verb) → ["I want to eat pizza.","I want some pizza to eat."]
- "movie watch we" (noun, verb, pronoun) → ["We want to watch a movie.","We are watching a movie."]
- "go school me bus" (verb, noun, pronoun, noun) → ["I am going to school on the bus.","I take the bus to school."]
- "feel happy" (verb, adjective) → ["I feel happy.","I'm feeling happy."]
- "feel happy I" (verb, adjective, pronoun) → ["I feel happy.","I'm feeling happy."]
- "tired me" (adjective, pronoun) → ["I am tired.","I'm so tired."]
- "she like not go" (pronoun, verb, adverb, verb) → ["She doesn't want to go.","She doesn't like to go."]
- "I not like school" (pronoun, adverb, verb, noun) → ["I don't like school.","I don't like going to school."]
- "more cookie please" (adverb, noun, interjection) → ["Can I have more cookies, please?","I want more cookies, please."]
- "you help me" (pronoun, verb, pronoun) → ["Can you help me?","Please help me."]
- "go park now" (verb, noun, adverb) → ["Let's go to the park now.","I want to go to the park now."]
- "she happy" (pronoun, adjective) → ["She is happy.","She's happy."]
- "want red ball" (verb, adjective, noun) → ["I want a red ball.","I want the red ball."]
- "ride bike park" (verb, noun, noun) → ["I want to ride my bike at the park.","I'm riding my bike to the park."]
- "thirsty water need" (adjective, noun, verb) → ["I'm thirsty — I need water.","I need some water, I'm thirsty."]
- "me go bedroom want help" (pronoun, verb, noun, verb, verb) → ["I want help going to my bedroom.","I want to go to my bedroom — please help.","Help me go to my bedroom."]
- "want eat cookie more please" (verb, verb, noun, adverb, interjection) → ["I want to eat more cookies, please.","Can I have more cookies to eat, please?"]
- "need go bathroom now" (verb, verb, noun, adverb) → ["I need to go to the bathroom now.","I need to go to the bathroom right now."]
- "watch movie tonight we want" (verb, noun, noun, pronoun, verb) → ["We want to watch a movie tonight.","We want to watch the movie tonight."]
- "tired sleep want bed" (adjective, verb, verb, noun) → ["I'm tired — I want to go to bed and sleep.","I want to sleep, I'm tired and going to bed."]
- "help homework do" (verb, noun, verb) → ["Can you help me do my homework?","I need help doing my homework."]

Return strict JSON: {"expansions":["...","..."]}.`;

export function createClaudeService(): LlmService {
  return {
    source: 'claude',

    async predict(req: PredictRequest) {
      const sys = [
        { type: 'text' as const, text: SYSTEM_BASE },
        // Vocabulary block is its OWN cache breakpoint, separate from the
        // task instructions. Predict and topics share this prefix so the
        // ~700-entry vocab is paid for once per session, not per task.
        {
          type: 'text' as const,
          text: `VOCABULARY (id:label[alt,alt]):\n${vocabBlock(req.vocabulary)}`,
          cache_control: { type: 'ephemeral' as const },
        },
        {
          type: 'text' as const,
          text: 'TASK: next-word prediction. Return JSON {"ids":[id1,id2,...]} listing 6 symbol IDs from VOCABULARY most likely to be the user\'s next selection given CONVERSATION and SENTENCE_SO_FAR. Use only IDs that exist in VOCABULARY. Order by likelihood. If sentence is empty, prefer sentence-starter symbols (pronouns, interjections).',
          cache_control: { type: 'ephemeral' as const },
        },
      ];
      const user =
        `CONVERSATION:\n${conversationBlock(req.conversation) || '(none)'}\n\n` +
        `SENTENCE_SO_FAR: ${sentenceText(req.sentence) || '(empty)'}\n\n` +
        `Return JSON only.`;
      const resp = await callClaude(
        {
          model: MODEL_FAST,
          max_tokens: 200,
          system: sys,
          messages: [{ role: 'user', content: user }],
          temperature: 0.2,
        },
        req.signal
      );
      const text = resp.content.map((c) => c.text).join('');
      const parsed = parseJsonLoose<{ ids: string[] }>(text);
      if (!parsed) console.warn('[claude] predict: failed to parse JSON:', text.slice(0, 200));
      const validIds = new Set(req.vocabulary.map((v) => v.id));
      const ids = (parsed?.ids ?? []).filter((id) => validIds.has(id)).slice(0, 6);
      return { symbolIds: ids };
    },

    async expand(req: ExpandRequest) {
      const sys = [
        { type: 'text' as const, text: SYSTEM_BASE },
        {
          type: 'text' as const,
          text: EXPANSION_RULES,
          cache_control: { type: 'ephemeral' as const },
        },
      ];
      const vocabIndex = new Map((req.vocabulary ?? []).map((v) => [v.id, v]));
      const symbolDetails = req.sentence
        .map((i) => {
          const v = vocabIndex.get(i.symbolId);
          const pos = v?.partOfSpeech ?? 'unknown';
          return `"${i.label}" (${pos})`;
        })
        .join(', ');
      const user =
        `CONVERSATION:\n${conversationBlock(req.conversation) || '(none)'}\n\n` +
        `USER_SELECTIONS (bag of content words in tap order — REORDER freely for natural English):\n${symbolDetails}\n\n` +
        `Apply the verb-stacking, subject-inference, and operator rules from the system prompt. Return strict JSON {"expansions":["...","..."]}.`;
      const useThinking = !!req.thoughtful;
      // Tighter thinking budget: empirically Sonnet 4.6 reaches a confident
      // answer in <800 thinking tokens for AAC expansion (verb-stacking +
      // subject-inference). Generous 1500 was just buying latency.
      const resp = await callClaude(
        {
          model: MODEL_SMART,
          max_tokens: useThinking ? 1300 : 400,
          system: sys,
          messages: [{ role: 'user', content: user }],
          temperature: useThinking ? 1 : 0.3,
          ...(useThinking ? { thinking: { type: 'enabled', budget_tokens: 800 } } : {}),
        },
        req.signal
      );
      // Extract only the final text blocks, ignoring thinking blocks.
      const text = resp.content
        .filter((c) => c.type === 'text')
        .map((c) => c.text ?? '')
        .join('');
      const parsed = parseJsonLoose<{ expansions: string[] }>(text);
      if (!parsed) console.warn('[claude] expand: failed to parse JSON:', text.slice(0, 200));
      const expansions = (parsed?.expansions ?? [])
        .filter((e) => typeof e === 'string')
        .slice(0, 3);
      return { expansions };
    },

    async extractTopics(req: TopicRequest) {
      // Mirror predict's structure so the vocabulary block is identical and
      // the prompt cache is shared.
      const sys = [
        { type: 'text' as const, text: SYSTEM_BASE },
        {
          type: 'text' as const,
          text: `VOCABULARY (id:label[alt,alt]):\n${vocabBlock(req.vocabulary)}`,
          cache_control: { type: 'ephemeral' as const },
        },
        {
          type: 'text' as const,
          text: 'TASK: from the recent partner conversation, extract relevant topics and pick up to 10 symbol IDs from VOCABULARY that the user may want to reach for soon. Include both directly mentioned topics and reasonable anticipations (birthday -> cake, present, party). Use only IDs in VOCABULARY. Return JSON {"concepts":["..."],"ids":[id, ...]}.',
          cache_control: { type: 'ephemeral' as const },
        },
      ];
      const user = `CONVERSATION:\n${conversationBlock(req.conversation) || '(none)'}`;
      const resp = await callClaude(
        {
          model: MODEL_FAST,
          max_tokens: 300,
          system: sys,
          messages: [{ role: 'user', content: user }],
          temperature: 0.3,
        },
        req.signal
      );
      const text = resp.content.map((c) => c.text).join('');
      const parsed = parseJsonLoose<{ ids: string[]; concepts: string[] }>(text);
      if (!parsed) console.warn('[claude] topics: failed to parse JSON:', text.slice(0, 200));
      const validIds = new Set(req.vocabulary.map((v) => v.id));
      const ids = (parsed?.ids ?? []).filter((id) => validIds.has(id)).slice(0, 10);
      const concepts = (parsed?.concepts ?? []).slice(0, 8);
      return { symbolIds: ids, concepts };
    },
  };
}
