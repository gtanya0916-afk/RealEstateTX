// Thin wrapper around the Anthropic SDK. Every caller in this codebase keeps its
// own fallback copy (per the API spec) for when this throws — this module's job
// is only to make the real call when a key is configured, and fail clearly otherwise.
import Anthropic from '@anthropic-ai/sdk';

let client = null;
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not configured — AI features are disabled.');
  }
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5';

/**
 * complete({ system, messages }) -> string
 * messages: [{ role: 'user'|'assistant', text: string }, ...]
 * Returns the concatenated text of the response.
 */
export async function complete({ system, messages }) {
  const anthropic = getClient();
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system,
    messages: messages.map((m) => ({ role: m.role, content: m.text })),
  });

  return response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n')
    .trim();
}
