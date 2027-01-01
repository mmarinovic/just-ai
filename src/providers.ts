import type { Resolved } from './config.js';

/** Send one system + user message and return the model's text. */
export async function complete(r: Resolved, system: string, prompt: string): Promise<string> {
  const anthropic = r.format === 'anthropic';
  const url = anthropic ? `${r.baseURL}/messages` : `${r.baseURL}/chat/completions`;
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (anthropic) {
    if (r.apiKey) headers['x-api-key'] = r.apiKey;
    headers['anthropic-version'] = '2023-06-01';
  } else if (r.apiKey) {
    headers.authorization = `Bearer ${r.apiKey}`;
  }
  const body = anthropic
    ? { model: r.model, max_tokens: 16000, system, messages: [{ role: 'user', content: prompt }] }
    : {
        model: r.model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt },
        ],
      };

  const { fetch } = r; // Called unbound, because browsers reject fetch with another `this`.
  const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
  if (!response.ok) {
    throw new Error(`${r.name} replied ${response.status}: ${await response.text()}`);
  }
  const data = (await response.json()) as any;
  const stopped = anthropic ? data.stop_reason : data.choices?.[0]?.finish_reason;
  if (stopped === 'max_tokens' || stopped === 'length') throw new Error('The reply was cut off at the token limit.');
  if (stopped === 'refusal') throw new Error('The model refused to be this function.');
  if (anthropic) {
    return (data.content ?? [])
      .filter((block: any) => block.type === 'text')
      .map((block: any) => block.text)
      .join('');
  }
  return data.choices?.[0]?.message?.content ?? '';
}
