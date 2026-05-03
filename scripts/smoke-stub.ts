import { createStubService } from '../src/services/llm-stub';
import { DEFAULT_VOCABULARY } from '../src/data/coreVocabulary';
import type { ConversationTurn, SentenceItem } from '../src/types';

async function main() {
  const svc = createStubService();

  const sentenceMovie: SentenceItem[] = [
    { symbolId: 'i', label: 'I' },
    { symbolId: 'go', label: 'go' },
    { symbolId: 'movie', label: 'movie' },
  ];
  const conversationMovie: ConversationTurn[] = [
    { id: '1', speaker: 'partner', text: 'Want to watch a movie tonight?', timestamp: Date.now() },
  ];

  const predictAfterI = await svc.predict({
    vocabulary: DEFAULT_VOCABULARY,
    sentence: [{ symbolId: 'i', label: 'I' }],
    conversation: conversationMovie,
  });
  console.log('predict-after-I:', predictAfterI.symbolIds.join(', '));

  const expandMovie = await svc.expand({
    sentence: sentenceMovie,
    conversation: conversationMovie,
  });
  console.log('expand-movie:', JSON.stringify(expandMovie.expansions));

  const sentenceWantPizza: SentenceItem[] = [
    { symbolId: 'i', label: 'I' },
    { symbolId: 'want', label: 'want' },
    { symbolId: 'pizza', label: 'pizza' },
  ];
  const expandPizza = await svc.expand({ sentence: sentenceWantPizza, conversation: [] });
  console.log('expand-pizza:', JSON.stringify(expandPizza.expansions));

  const topics = await svc.extractTopics({
    vocabulary: DEFAULT_VOCABULARY,
    conversation: [
      {
        id: '1',
        speaker: 'partner',
        text: 'Are you ready for your birthday party?',
        timestamp: Date.now(),
      },
    ],
  });
  console.log('topics:', topics.symbolIds.join(', '));
  console.log('concepts:', topics.concepts.join(', '));

  const topicsSchool = await svc.extractTopics({
    vocabulary: DEFAULT_VOCABULARY,
    conversation: [
      {
        id: '2',
        speaker: 'partner',
        text: 'How was school today? Did you finish your homework?',
        timestamp: Date.now(),
      },
    ],
  });
  console.log('topics-school:', topicsSchool.symbolIds.join(', '));
}

main().catch((err) => {
  console.error('SMOKE FAILED', err);
  process.exit(1);
});
