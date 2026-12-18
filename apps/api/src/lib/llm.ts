import { OpenAiCompatibleClient, loadLlmConfig } from '@helpdesk/ai';

// Lazy: LLM env na ho toh sirf search fail ho, poori API start hi na ho aisa nahi
let client: OpenAiCompatibleClient | undefined;
export const getLlm = () => (client ??= new OpenAiCompatibleClient(loadLlmConfig()));