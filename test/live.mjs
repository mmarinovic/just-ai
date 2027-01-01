// The benchmark: asks a real model and prints the share of right answers per category. Costs money.
// npm run test:live                                     every provider that has a key, with its default model
// npm run test:live -- gemini                           one provider
// npm run test:live -- gemini gemini-3.8-flash          one provider and model
// npm run test:live -- gemini model-one model-two       several models, side by side
import '../scripts/load-env.mjs';
import { setTimeout as wait } from 'node:timers/promises';
import * as just from '../dist/index.js';
import { CATEGORIES, functionOf, isRight, table } from './benchmark.mjs';
import { plain } from './plain.mjs';

const error = Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:5432'), { code: 'ECONNREFUSED' });
const SAMPLES = {
  why: [error],
  excuse: [error],
  sorry: [error],
  areYouSure: ['delete the production database'],
  loadingMessage: ['uploading your photos'],
  nameThis: ['Buy milk, call the bank, renew passport before March'],
  tldr: ['The meeting moved to Thursday because the room is taken on Wednesday. Bring the budget.'],
  emojiFor: ['quarterly tax return'],
  calmDown: ['This is the THIRD time the build is broken. Does anyone even test anything here?!'],
  isAI: [],
  isSarcastic: ['Oh great, another outage. Just what I needed.'],
  vibeCheck: ['Friday, 16:55, someone just said "quick deploy"'],
  looksLike: ['asdf asdf', 'a real full name'],
};

async function run(names, size, task) {
  const queue = [...names];
  await Promise.all(Array.from({ length: size }, async () => {
    while (queue.length) await task(queue.shift());
  }));
}

// The provider never gave the model a chance, or broke off.
const NO_ANSWER = / replied \d{3}:|fetch failed/;

// Rate limits, overload and dropped connections say nothing about the model, so wait and retry.
async function call(name, args) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await just[name](...args);
    } catch (failure) {
      if (attempt === 5 || !/ replied (429|5\d\d)|fetch failed/.test(failure.message)) throw failure;
      await wait(15_000 * attempt);
    }
  }
}

async function score(provider, model) {
  just.configure();
  just.configure({ provider, model });
  console.log(`\n${provider} ${model}`);
  const right = {};
  let unanswered = 0;
  for (const [category, cases] of Object.entries(CATEGORIES)) {
    right[category] = 0;
    await run(Object.keys(cases), 4, async (name) => {
      try {
        const got = await call(functionOf(name), cases[name][0]);
        if (isRight(cases[name], got)) right[category]++;
        else console.log(`  wrong: ${name} returned`, got);
      } catch (failure) {
        if (NO_ANSWER.test(failure.message)) unanswered++;
        console.log(`  failed: ${failure.message}`);
      }
    });
  }
  console.log('\n  No right answer, read these yourself:');
  await run(Object.keys(SAMPLES), 4, async (name) => {
    console.log(`  ${name}:`, await call(name, SAMPLES[name]).catch((failure) => failure.message));
  });
  return { name: model, right, unanswered };
}

function scorePlain() {
  const count = (cases) => Object.keys(cases).filter((name) => functionOf(name) in plain && isRight(cases[name], plain[functionOf(name)](...cases[name][0]))).length;
  const right = Object.fromEntries(Object.entries(CATEGORIES).map(([category, cases]) => [category, count(cases)]));
  return { name: 'Plain JavaScript', right, unanswered: 0 };
}

const [only, ...chosenModels] = process.argv.slice(2);
if (only && !(only in just.PROVIDERS)) {
  console.error(`Unknown provider "${only}". Use ${Object.keys(just.PROVIDERS).join(', ')}.`);
  process.exit(1);
}
const withKey = Object.keys(just.PROVIDERS).filter((name) => process.env[just.PROVIDERS[name].env]);
const targets = (only ? [only] : withKey)
  .flatMap((provider) => (chosenModels.length ? chosenModels : [just.PROVIDERS[provider].model]).map((model) => [provider, model]))
  .filter(([provider, model]) => model || console.log(`Skipping ${provider}: it has no default model, so name one.`));
if (!targets.length) {
  console.error(`Nothing to test. Set one of ${Object.values(just.PROVIDERS).map((info) => info.env).join(', ')}.`);
  process.exit(1);
}

const scores = [];
for (const [provider, model] of targets) scores.push(await score(provider, model));
console.log(`\n${table([...scores, scorePlain()])}`);
for (const { name, unanswered } of scores) {
  if (unanswered) console.log(`\n${name}: ${unanswered} calls got no answer and count as wrong. Run it again before you quote this.`);
}
