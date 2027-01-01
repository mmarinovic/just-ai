import test from 'node:test';
import assert from 'node:assert/strict';
import just, * as all from '../dist/index.js';

const { configure, reduce, bubbleSort, plus, noop, now, kebabCase } = all;
const calls = [];
const anthropicReply = (result) => ({
  ok: true,
  json: async () => ({ content: [{ type: 'text', text: '```json\n' + JSON.stringify({ result }) + '\n```' }] }),
});
const openaiReply = (result) => ({
  ok: true,
  json: async () => ({ choices: [{ message: { content: JSON.stringify({ result }) } }] }),
});
const spy = (reply) => async (url, init) => {
  calls.push({ url, headers: init.headers, body: JSON.parse(init.body) });
  return reply;
};
const clearEnv = () => {
  for (const key of Object.keys(process.env)) if (/_API_KEY$|^JUST_AI_(MODEL|PROVIDER)$/.test(key)) delete process.env[key];
};

test.beforeEach(() => {
  configure();
  clearEnv();
  calls.length = 0;
});

test('exports every planned function exactly once', () => {
  const fns = Object.entries(all).filter(([k, v]) => typeof v === 'function' && !['configure', 'define', 'ask', 'default'].includes(k));
  assert.equal(fns.length, 64 + 12 + 79 + 10 + 11);
  for (const [name, fn] of fns) assert.equal(fn.name, name);
});

test('every function tells the model what it does', async () => {
  const prompts = [];
  configure({ call: (_system, prompt) => (prompts.push(prompt), '{"result":1}') });
  for (const [name, fn] of Object.entries(all)) {
    if (typeof fn === 'function' && !['configure', 'define', 'ask', 'default'].includes(name)) await fn();
  }
  assert.deepEqual(prompts.filter((prompt) => !/^Note: \S/m.test(prompt)), []);
});

test('zero config: picks up ANTHROPIC_API_KEY and sends name, args and callback source', async () => {
  process.env.ANTHROPIC_API_KEY = 'k';
  configure({ fetch: spy(anthropicReply(10)) });
  assert.equal(await reduce([1, 2, 3, 4], (s, n) => s + n, 0), 10);
  const { url, headers, body } = calls[0];
  assert.equal(url, 'https://api.anthropic.com/v1/messages');
  assert.equal(headers['x-api-key'], 'k');
  assert.equal(body.model, 'claude-haiku-5-5');
  assert.match(body.messages[0].content, /Function name: reduce/);
  assert.match(body.messages[0].content, /s \+ n/);
});

test('zero config: other keys map to their OpenAI-compatible endpoint', async () => {
  process.env.OPENROUTER_API_KEY = 'or';
  process.env.JUST_AI_MODEL = 'some/model';
  configure({ fetch: spy(openaiReply(4)) });
  assert.equal(await plus(2, 2), 4);
  assert.equal(calls[0].url, 'https://openrouter.ai/api/v1/chat/completions');
  assert.equal(calls[0].headers.authorization, 'Bearer or');
  assert.equal(calls[0].body.model, 'some/model');
});

test('each main provider has its own endpoint and default model, and the model can be changed', async () => {
  const expected = {
    anthropic: ['https://api.anthropic.com/v1/messages', 'claude-haiku-5-5', anthropicReply(4)],
    openai: ['https://api.openai.com/v1/chat/completions', 'gpt-6-luna', openaiReply(4)],
    gemini: [
      'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      'gemini-3.5-flash-lite',
      openaiReply(4),
    ],
  };
  for (const [provider, [url, model, reply]] of Object.entries(expected)) {
    calls.length = 0;
    configure({ provider, apiKey: provider, fetch: spy(reply) });
    await plus(2, 2);
    configure({ model: 'another-model' });
    await plus(2, 2);
    assert.deepEqual(calls.map((call) => [call.url, call.body.model]), [[url, model], [url, 'another-model']]);
  }
});

test('JUST_AI_PROVIDER picks between several keys', async () => {
  Object.assign(process.env, { ANTHROPIC_API_KEY: 'a', GEMINI_API_KEY: 'g', JUST_AI_PROVIDER: 'gemini' });
  configure({ fetch: spy(openaiReply(4)) });
  await plus(2, 2);
  assert.equal(calls[0].headers.authorization, 'Bearer g');
});

test('a bare baseURL never receives a key from the environment', async () => {
  process.env.OPENAI_API_KEY = 'secret';
  configure({ baseURL: 'http://localhost:1/v1', model: 'm', fetch: spy(openaiReply(4)) });
  await plus(2, 2);
  assert.equal(calls[0].headers.authorization, undefined);
});

test('baseURL alone works for local models, no key needed', async () => {
  configure({ baseURL: 'http://localhost:11434/v1/', model: 'm', fetch: spy(openaiReply('hello-world')) });
  assert.equal(await kebabCase('Hello World'), 'hello-world');
  assert.equal(calls[0].url, 'http://localhost:11434/v1/chat/completions');
  assert.equal(calls[0].headers.authorization, undefined);
});

test('bring your own call function', async () => {
  let seen;
  configure({ call: async (system, prompt) => ((seen = { system, prompt }), '{"result":[1,3,5,8]}') });
  assert.deepEqual(await bubbleSort([5, 3, 8, 1]), [1, 3, 5, 8]);
  assert.match(seen.prompt, /bubble sort step by step/);
  assert.match(seen.system, /"result"/);
});

test('every call tells the model the time, read anew', async (t) => {
  // Node 18 cannot mock Date with mock.timers.
  const RealDate = Date;
  let time = Date.UTC(2027, 0, 1, 15, 6, 8);
  globalThis.Date = class extends RealDate {
    constructor() {
      super(time);
    }
  };
  t.after(() => (globalThis.Date = RealDate));
  const seen = [];
  configure({ call: (system) => (seen.push(system), '{"result":1}') });
  await now();
  time += 5000;
  await now();
  assert.match(seen[0], /2027-01-01T15:06:08\.000Z, which is 1798815968000 milliseconds/);
  assert.ok(seen[0].includes(`time zone ${Intl.DateTimeFormat().resolvedOptions().timeZone}`));
  assert.match(seen[1], /1798815973000/);
});

test('timeIn asks for the time zone only, and works out the time itself', async () => {
  const replies = ['"America/New_York"', '"Asia/Kolkata"', 'null', '"Mars/Olympus"'];
  configure({ call: () => `{"result":${replies.shift()}}` });
  assert.equal(await all.timeIn('the Big Apple', new Date('2027-07-15T02:45:00Z')), '2027-07-14T22:45:00-04:00');
  assert.equal(await all.timeIn('Delhi', '2027-01-15T18:20:00.900Z'), '2027-01-15T23:50:00+05:30');
  assert.equal(await all.timeIn('Narnia'), undefined);
  assert.equal(await all.timeIn('Mars'), undefined);
});

test('answer returns only the answer, or undefined', async () => {
  const replies = ['{"language":"English","answer":"Yes, it was late."}', '{"language":"English","answer":null}', 'null'];
  configure({ call: () => `{"result":${replies.shift()}}` });
  assert.equal(await all.answer('Was it late?', 'Llegó tarde.'), 'Yes, it was late.');
  assert.equal(await all.answer('Who is it from?', 'Llegó tarde.'), undefined);
  assert.equal(await all.answer('Who is it from?', 'Llegó tarde.'), undefined);
});

test('parseDate returns a real Date, or undefined', async () => {
  const replies = ['"2027-01-08T12:00:00+01:00"', 'null', '"soon"'];
  configure({ call: () => `{"result":${replies.shift()}}` });
  assert.deepEqual(await all.parseDate('next Friday at noon'), new Date('2027-01-08T11:00:00Z'));
  assert.equal(await all.parseDate('no date here'), undefined);
  assert.equal(await all.parseDate('soon'), undefined);
});

test('proxy: any name is a function; null becomes undefined', async () => {
  configure({ call: () => '{"result":["friday"]}' });
  assert.deepEqual(await just.sortByVibes(['friday']), ['friday']);
  configure({ call: () => '{"result":null}' });
  assert.equal(await noop(), undefined);
});

test('proxy: known names keep their hint', async () => {
  let seen;
  configure({ call: (_system, prompt) => ((seen = prompt), '{"result":[1]}') });
  await just.bubbleSort([1]);
  assert.match(seen, /bubble sort step by step/);
});

test('errors are sent as useful fields, without the credentials HTTP clients attach', async () => {
  let seen;
  configure({ call: (_system, prompt) => ((seen = prompt), '{"result":"x"}') });
  const error = Object.assign(new TypeError('save failed', { cause: new Error('db down') }), {
    status: 503,
    config: { headers: { Authorization: 'Bearer secret' } },
    toJSON() {
      return { ...this };
    },
  });
  await just.whatever(error, new Response('', { status: 418 }));
  assert.match(seen, /418/);
  assert.match(seen, /TypeError/);
  assert.match(seen, /save failed/);
  assert.match(seen, /503/);
  assert.match(seen, /db down/);
  assert.doesNotMatch(seen, /secret/);
});

test('cut-off, refused and incomplete replies throw', async () => {
  const stop = (stop_reason) => async () => ({ ok: true, json: async () => ({ stop_reason, content: [] }) });
  configure({ provider: 'anthropic', apiKey: 'k', fetch: stop('max_tokens') });
  await assert.rejects(() => plus(1, 2), /cut off/);
  configure({ fetch: stop('refusal') });
  await assert.rejects(() => plus(1, 2), /refused/);
  configure({ call: () => '{"answer":3}' });
  await assert.rejects(() => plus(1, 2), /without a result/);
});

test('errors are readable', async () => {
  await assert.rejects(() => plus(1, 2), /needs a model to ask/);
  process.env.GROQ_API_KEY = 'k';
  await assert.rejects(() => plus(1, 2), /no model chosen/);
  configure({ provider: 'gemini' });
  await assert.rejects(() => plus(1, 2), /Set GEMINI_API_KEY/);
  configure({ provider: 'gmeini' });
  await assert.rejects(() => plus(1, 2), /unknown provider "gmeini"/);
  configure({ apiKey: 'k', provider: 'anthropic', fetch: async () => ({ ok: false, status: 401, text: async () => 'nope' }) });
  await assert.rejects(() => plus(1, 2), /plus\(\) failed.*401/);
  configure({ call: () => 'I think it is 3' });
  await assert.rejects(() => plus(1, 2), /not JSON/);
});
