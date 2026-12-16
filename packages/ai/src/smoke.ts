import { z } from 'zod';
import { loadLlmConfig, OpenAiCompatibleClient } from './index.js';

const llm = new OpenAiCompatibleClient(loadLlmConfig());

const Schema = z.object({
  category: z.enum(['billing', 'technical', 'account', 'feature_request', 'other']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
});

console.log('1) Structured output...');
const r = await llm.complete({
  system: 'You classify support tickets. Reply with JSON only.',
  user: '<ticket>I was charged twice this month, please refund</ticket>',
  schema: Schema,
  maxTokens: 100,
});
console.log(r);

console.log('\n2) Streaming...');
let chunks = 0;
for await (const t of llm.stream({ system: 'You are helpful.', user: 'Say hi in 5 words', maxTokens: 30 })) {
  process.stdout.write(t);
  chunks++;
}
console.log(`\n(${chunks} chunks)`);

console.log('\n3) Embeddings...');
const [v] = await llm.embed(['hello']);
console.log('dimensions =', v!.length);