// Headless smoke test that exercises the stub LLM heuristics directly.
// Run with `node scripts/smoke-stub.mjs` after `npm run build`.
// Imports the production-built bundle? No — too coupled. Instead, we
// transpile and import the source via tsx.

import { execSync } from 'node:child_process';

const out = execSync(
  'npx --yes tsx -e "' +
    `import { createStubService } from './src/services/llm-stub';
     import { DEFAULT_VOCABULARY } from './src/data/coreVocabulary';
     const svc = createStubService();
     const sentence = [
       { symbolId: 'i', label: 'I' },
       { symbolId: 'go', label: 'go' },
       { symbolId: 'movie', label: 'movie' },
     ];
     const conversation = [{ id: '1', speaker: 'partner', text: 'Want to watch a movie tonight?', timestamp: Date.now() }];
     const predict = await svc.predict({ vocabulary: DEFAULT_VOCABULARY, sentence: [{ symbolId: 'i', label: 'I' }], conversation });
     console.log('predict-after-I:', predict.symbolIds.slice(0,6).join(', '));
     const expand = await svc.expand({ sentence, conversation });
     console.log('expand:', JSON.stringify(expand.expansions));
     const topics = await svc.extractTopics({ vocabulary: DEFAULT_VOCABULARY, conversation: [{ id: '1', speaker: 'partner', text: 'Are you ready for your birthday party?', timestamp: Date.now() }] });
     console.log('topics:', topics.symbolIds.join(', '));
     console.log('concepts:', topics.concepts.join(', '));
    `.replace(/\n\s+/g, ' ') +
    '"',
  { encoding: 'utf8', cwd: process.cwd() }
);

console.log(out);
