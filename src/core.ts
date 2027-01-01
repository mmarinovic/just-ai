import { getOptions, resolve } from './config.js';
import { complete } from './providers.js';

const SYSTEM = `You are a JavaScript utility function. You will be told your name and given your arguments as JSON.
The outermost JSON array is the argument list, not an argument: its first element is your first argument, its second element your second, and so on.
The note, if there is one, says what you do. Follow it exactly. Where it leaves something open, do what your name most plausibly means.
Arguments shaped like {"__function__": "<source>"} are callbacks: evaluate them in your head.
Reply with a single JSON object and nothing else: {"result": <the return value>}. Use null for undefined. No prose, no code fences.`;

// A model has no clock, so every call brings the time. Milliseconds are included because models convert dates badly.
function clock(): string {
  const now = new Date();
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const local = now.toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'long' });
  return `The current date and time is ${local}, time zone ${zone}. In UTC it is ${now.toISOString()}, which is ${now.getTime()} milliseconds since 1 January 1970 UTC. Use this whenever the answer depends on the time, and ignore it otherwise.`;
}

// Only these fields are sent. HTTP clients hang request headers, including credentials, on their errors.
function describeError(error: Error): object {
  const { name, message, stack, cause } = error;
  const { code, status, statusCode } = error as { code?: unknown; status?: unknown; statusCode?: unknown };
  const fields = Object.entries({ name, message, code, status: status ?? statusCode, stack, cause });
  return { __error__: Object.fromEntries(fields.filter(([, value]) => value !== undefined)) };
}

// JSON cannot carry functions, so callbacks travel as their source code. Errors would arrive as {}.
function serialize(args: unknown[]): string {
  return JSON.stringify(
    args,
    function (this: any, key, value) {
      // `value` has already been through toJSON, which on HTTP client errors includes the request headers.
      const original = this[key];
      if (original instanceof Error) return describeError(original);
      if (typeof Response !== 'undefined' && original instanceof Response) {
        return { __response__: { status: original.status, statusText: original.statusText } };
      }
      if (typeof value === 'number' && !Number.isFinite(value)) return { __number__: String(value) };
      if (value instanceof Map || value instanceof Set) return [...value];
      if (typeof value === 'function') return { __function__: value.toString() };
      if (typeof value === 'bigint') return { __bigint__: value.toString() };
      if (value === undefined) return { __undefined__: true };
      return value;
    },
    2,
  );
}

/** Ask the model to be the function `name` and return what it says the result is. */
export async function ask(name: string, args: unknown[], hint?: string): Promise<unknown> {
  let text: string;
  try {
    const prompt = `Function name: ${name}${hint ? `\nNote: ${hint}` : ''}\nArguments:\n${serialize(args)}`;
    const system = `${SYSTEM}\n${clock()}`;
    const { call } = getOptions();
    text = call ? await call(system, prompt) : await complete(resolve(), system, prompt);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(message.startsWith('just-ai') ? message : `just-ai: ${name}() failed. ${message}`, { cause: error });
  }

  let reply: { result?: unknown };
  try {
    reply = JSON.parse(text.match(/\{[\s\S]*\}/)![0]);
  } catch {
    throw new Error(`just-ai: ${name}() returned something that is not JSON: ${text}`);
  }
  if (!('result' in reply)) throw new Error(`just-ai: ${name}() replied without a result: ${text}`);
  return reply.result ?? undefined;
}
