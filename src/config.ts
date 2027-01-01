export type Provider = 'anthropic' | 'openai' | 'gemini' | 'openrouter' | 'groq';

export interface ProviderInfo {
  /** Environment variable that holds the key. */
  env: string;
  baseURL: string;
  /** Wire format. 'openai' means the OpenAI chat format, which most providers also accept. */
  format: 'anthropic' | 'openai';
  /** Used when no model is set. */
  model?: string;
}

/** Checked in order: without configuration, the first provider whose key is in the environment wins. */
export const PROVIDERS: Record<Provider, ProviderInfo> = {
  anthropic: {
    env: 'ANTHROPIC_API_KEY',
    baseURL: 'https://api.anthropic.com/v1',
    format: 'anthropic',
    model: 'claude-haiku-5-5',
  },
  openai: {
    env: 'OPENAI_API_KEY',
    baseURL: 'https://api.openai.com/v1',
    format: 'openai',
    model: 'gpt-6-luna',
  },
  gemini: {
    env: 'GEMINI_API_KEY',
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai',
    format: 'openai',
    model: 'gemini-3.5-flash-lite',
  },
  openrouter: { env: 'OPENROUTER_API_KEY', baseURL: 'https://openrouter.ai/api/v1', format: 'openai' },
  groq: { env: 'GROQ_API_KEY', baseURL: 'https://api.groq.com/openai/v1', format: 'openai' },
};

export interface JustAiOptions {
  provider?: Provider;
  apiKey?: string;
  model?: string;
  /** Your own proxy, or with no provider, any endpoint that speaks the OpenAI chat format. */
  baseURL?: string;
  /** Bring your own backend: return the model's text reply. Overrides everything else. */
  call?: (system: string, prompt: string) => Promise<string> | string;
  fetch?: typeof fetch;
}

export interface Resolved {
  name: string;
  format: ProviderInfo['format'];
  apiKey: string | undefined;
  model: string;
  baseURL: string;
  fetch: typeof fetch;
}

let options: JustAiOptions = {};

/**
 * Merge settings. Call with no arguments to reset to environment detection.
 * Changing the provider forgets the old key, model, URL and `call`, which would not fit the new one.
 */
export function configure(next?: JustAiOptions): void {
  if (!next) options = {};
  else if (next.provider && next.provider !== options.provider) options = { fetch: options.fetch, ...next };
  else options = { ...options, ...next };
}

export const getOptions = (): JustAiOptions => options;

const env = (key: string): string | undefined =>
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[key] || undefined;

const NAMES = Object.keys(PROVIDERS) as Provider[];

const HELP = `just-ai needs a model to ask. Pick one:
  1. Set an API key in the environment: ${NAMES.map((name) => PROVIDERS[name].env).join(', ')}
  2. configure({ provider, apiKey, model }) or configure({ baseURL, apiKey, model })
  3. configure({ call: async (system, prompt) => text })`;

function pickProvider(): Provider | undefined {
  // A bare baseURL is someone else's server, so it must not receive a key found in the environment.
  const chosen = options.provider ?? (options.baseURL ? undefined : env('JUST_AI_PROVIDER'));
  if (chosen && !NAMES.includes(chosen as Provider)) {
    throw new Error(`just-ai: unknown provider "${chosen}". Use ${NAMES.join(', ')}, or configure({ baseURL }).`);
  }
  if (chosen || options.baseURL) return chosen as Provider | undefined;
  return NAMES.find((name) => env(PROVIDERS[name].env));
}

export function resolve(): Resolved {
  const name = pickProvider();
  const info = name && PROVIDERS[name];
  if (!info && !options.baseURL) throw new Error(HELP);

  const apiKey = options.apiKey ?? (info && env(info.env));
  if (info && !apiKey && !options.baseURL) {
    throw new Error(`just-ai: no API key for ${name}. Set ${info.env} or call configure({ apiKey }).`);
  }
  const model = options.model ?? env('JUST_AI_MODEL') ?? info?.model;
  if (!model) {
    throw new Error('just-ai: no model chosen. Set JUST_AI_MODEL or call configure({ model }).');
  }

  return {
    name: name ?? options.baseURL!,
    format: info?.format ?? 'openai',
    apiKey,
    model,
    baseURL: (options.baseURL ?? info!.baseURL).replace(/\/+$/, ''),
    fetch: options.fetch ?? fetch,
  };
}
