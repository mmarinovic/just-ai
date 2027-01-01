// Without any setup, just-ai uses the first provider whose API key is in the environment, such as
// ANTHROPIC_API_KEY, OPENAI_API_KEY or GEMINI_API_KEY. Call configure() once, at startup, to decide yourself.
import { configure, plus } from 'just-ai';

// A provider, with its default model. The key still comes from the environment.
configure({ provider: 'gemini' });
console.log(await plus(2, 2));

// A specific model.
configure({ provider: 'gemini', model: 'gemini-3.8-flash' });
console.log(await plus(2, 2));

// A model on your own computer, or any other server that speaks the OpenAI chat format.
// Settings add up, so reset first. Otherwise this server would get your Gemini key.
configure();
configure({ baseURL: 'http://localhost:11434/v1', model: 'your-local-model' });

// Or answer yourself, which is handy in tests. This one always says 4.
configure({ call: () => '{"result": 4}' });
console.log(await plus(2, 2));
