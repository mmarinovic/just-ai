import { configure } from './config.js';
import { define, type Vibe } from './define.js';
import * as functions from './functions/index.js';

export { configure, PROVIDERS } from './config.js';
export type { JustAiOptions, Provider, ProviderInfo } from './config.js';
export { define } from './define.js';
export type { Vibe } from './define.js';
export { ask } from './core.js';

export * from './functions/index.js';

type AnyVibe = Vibe<(...args: any[]) => any>;

// Any property is a function: just.whateverYouType(...). Known names keep their hints.
const cache = new Map<string, AnyVibe>(Object.entries(functions) as [string, AnyVibe][]);
const just = new Proxy({} as { configure: typeof configure } & Record<string, AnyVibe>, {
  get(_target, name) {
    if (typeof name !== 'string' || name === 'then') return undefined;
    if (name === 'configure') return configure;
    if (!cache.has(name)) cache.set(name, define(name));
    return cache.get(name);
  },
});

export default just;
