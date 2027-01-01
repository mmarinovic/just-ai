import { ask } from './core.js';

/** The same signature, except the answer arrives later and costs money. */
export type Vibe<F extends (...args: any[]) => any> = (...args: Parameters<F>) => Promise<Awaited<ReturnType<F>>>;

/** Create a function that is implemented by asking a model. `hint` is extra instruction for it. */
export function define<F extends (...args: any[]) => any>(name: string, hint?: string): Vibe<F> {
  const fn = (...args: unknown[]) => ask(name, args, hint);
  Object.defineProperty(fn, 'name', { value: name });
  return fn as Vibe<F>;
}
