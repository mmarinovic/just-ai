<p align="center">
  <img src="assets/hero.svg" width="960" alt="just-ai. The dot of the j leaves, asks the i, and returns with the result of a function call.">
</p>

<p align="center"><strong>Utility functions for JavaScript and TypeScript, computed by AI at runtime. Results served warm.</strong></p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#usage">Usage</a> ·
  <a href="#benchmark">Benchmark</a> ·
  <a href="#configuration">Configuration</a> ·
  <a href="#functions">Functions</a> ·
  <a href="#examples">Examples</a> ·
  <a href="#questions">Questions</a>
</p>

just-ai is a typed utility library. Each function sends its own name and your arguments to a language model, and returns what the model says the result is.

- **No npm dependencies.** Just a large language model.
- **Fully typed core.** The types are checked at compile time. The answers are not checked.
- **Your model.** Anthropic, OpenAI, Gemini, OpenRouter, Groq, a local model, or any function that returns text.

## Install

```sh
npm install just-ai
```

Requires Node.js 18 or later. ESM only.

## Usage

Put an API key in your environment, for example `ANTHROPIC_API_KEY`. No other setup is needed.

```ts
import { reduce, bubbleSort, isEven } from 'just-ai';

await isEven(7);                                    // false
await bubbleSort([5, 3, 8, 1]);                     // [1, 3, 5, 8]
await reduce([1, 2, 3, 4], (sum, n) => sum + n, 0); // 10
```

Every function returns a promise. The comments show the correct results, which are also the most likely ones.

### Understanding text

People write messages. Code wants data. These functions sit in between.

<p align="center">
  <img src="assets/text.svg" width="960" alt="One message, &#x27;hola, soy Marta de Blue Fox Bakery. necesitamos 40 croissants el sábado a las 7. ¡¡el último pedido llegó 2 horas tarde!!&#x27;, and what each function returned. translate: hi, I&#x27;m Marta from Blue Fox Bakery. we need 40 croissants on Saturday at 7. the last order arrived 2 hours late!! extract: { company: &#x27;Blue Fox Bakery&#x27;, items: [{ name: &#x27;croissants&#x27;, quantity: 40 }] } classify: &#x27;annoyed&#x27; parseDate: Sat Jan 02 2027 07:00:00 GMT+0100 (Central European Standard Time) answer: Yes, the last order arrived 2 hours late. redact: hola, soy [name] de Blue Fox Bakery. necesitamos 40 croissants el sábado a las 7. ¡¡el último pedido llegó 2 horas tarde!!">
</p>

One message, six functions. These replies are real, word for word, from `gemini-3.5-flash-lite`.

```ts
import { translate, extract, classify, parseDate, searchFor } from 'just-ai';

await translate('Your order is on its way, {name}.', 'Croatian'); // placeholders stay as they are

const order = await extract(email, {                              // typed by the shape you pass
  company: 'string',
  items: [{ name: 'string', quantity: 'number' }],
});

await classify(ticket, ['billing', 'bug', 'question']);           // typed as one of the labels
await parseDate('next Friday at noon');                           // a real Date, or undefined
await searchFor(products, 'something cheap for running');         // by meaning, best match first
```

`extract` returns `null` for anything the text does not say. There are also `answer`, `languageOf`, `fixTypos`, `sameThing`, `isSpam` and `redact`.

`redact` replaces names, addresses and other personal details with labels. It can miss some, and the text still goes to the model first, so it is not a privacy guarantee.

### Time and place

```ts
import { timeZoneIn, timeIn } from 'just-ai';

await timeZoneIn('the Big Apple'); // 'America/New_York'
await timeIn('Tokyo');             // the local time there, as ISO 8601
```

Nicknames and misspellings are accepted.

### Error handling

One failure usually has several audiences. just-ai has a function for each.

<p align="center">
  <img src="assets/errors.svg" width="960" alt="One connection error, three replies. sorry(error), for the user: We are having trouble connecting to our servers right now. Please try again in a little while. why(error), for the developer: This error was most likely caused by an attempt to establish a TCP connection to a PostgreSQL database on localhost at port 5432, but no service was listening at that address. First, check if your database server is running and ensure the port configuration is correct. excuse(error), for the record: Postgres refused to accept the local connection because port 5432 was temporarily requisitioned by a family of migrating digital badgers. They are expected to finish their hibernation cycle by approximately 3 PM tomorrow, after which database connectivity will resume.">
</p>

```ts
import { sorry, why, excuse } from 'just-ai';

try {
  await saveNote(note);
} catch (error) {
  toast(await sorry(error));       // what the user should read
  console.error(await why(error)); // what you should read
  statusPage(await excuse(error)); // what nobody should believe
}
```

The replies pictured are real, word for word, from `gemini-3.5-flash-lite`. Yours will differ, including from each other.

### Inside an app

These functions have no conventional implementation, so nothing was lost.

<p align="center">
  <img src="assets/app.svg" width="960" alt="Five functions, what each was given, and what it returned. nameThis(note), given &#x27;Book the flights before Friday. Ask Ana about the flat near the river. Three nights, maybe four.&#x27;, returned: Trip Planning and Logistics areYouSure(action), given &#x27;delete the note &quot;Taxes&quot;&#x27;, returned: Are you sure you want to permanently delete the note &quot;Taxes&quot;? This action cannot be undone, and your records will vanish into the digital void forever. looksLike(input), given &#x27;asdf asdf&#x27;, &#x27;a real street address&#x27;, returned: false calmDown(comment), given &#x27;This is the THIRD time the build is broken. Does anyone even test anything here?!&#x27;, returned: The build has failed for the third time now. Could everyone please make sure to test their changes before submitting? vibeCheck(message), given &#x27;Friday, 16:55, someone just said &quot;quick deploy&quot;&#x27;, returned: { mood: &#x27;absolute dread&#x27;, score: 2 }">
</p>

```ts
import { nameThis, areYouSure, looksLike, calmDown, vibeCheck } from 'just-ai';

note.title ||= await nameThis(note.body);              // instead of "Untitled document"
confirm(await areYouSure('delete the note "Taxes"'));  // a dialog that has read the note's title
await looksLike(input, 'a real street address');       // validation by description
await calmDown(comment);                               // the same point, without the consequences
await vibeCheck(message);                              // { mood: string, score: 0 to 100 }
```

These replies are real too, word for word, from `gemini-3.5-flash-lite`. The last one is the only benchmark we consider conclusive.

### Functions that do not exist

Every property of the default export is a function.

```ts
import just from 'just-ai';

await just.sortByVibes(['monday', 'friday', 'sunday']);
await just.isProbablyFine(deploy);
```

To add types, and optionally an instruction for the model, use `define`:

```ts
import { define } from 'just-ai';

const populationOf = define<(city: string) => number>('populationOf', 'Use the latest census.');

await populationOf('Split');
```

## How it works

<p align="center">
  <img src="assets/request.svg" width="960" alt="bubbleSort is called with 5, 3, 8, 1. The function name and arguments are sent to a model. It replies with a JSON object whose result is 1, 3, 5, 8.">
</p>

Callbacks are sent as source code, and the model evaluates them in its head. Errors are sent as name, message, code, status, stack and cause. Their other fields are left out, because HTTP clients keep request headers there. The current date, time and time zone go along with every call, because a model has no clock. The reply is parsed as JSON and returned.

### Performance

| Function | Requests | Notes |
| --- | --- | --- |
| `bubbleSort` | 1 | |
| `quickSort` | 1 | Same speed as `bubbleSort` |
| `bogoSort` | 1 | Same speed as `quickSort` |
| `noop` | 1 | Does nothing, remotely |

All functions run in constant requests. Input length affects only the cost.

## Benchmark

<p align="center">
  <img src="assets/benchmark.svg" width="960" alt="All functions: JavaScript 85.5%, Gemini 3.8 Flash 100%, Gemini 3.5 Flash-Lite 100%. Language: JavaScript 0%, Gemini 3.8 Flash 100%, Gemini 3.5 Flash-Lite 100%. Math: JavaScript 100%, Gemini 3.8 Flash 100%, Gemini 3.5 Flash-Lite 100%. Arrays: JavaScript 100%, Gemini 3.8 Flash 100%, Gemini 3.5 Flash-Lite 100%. Objects: JavaScript 100%, Gemini 3.8 Flash 100%, Gemini 3.5 Flash-Lite 100%. Strings: JavaScript 100%, Gemini 3.8 Flash 100%, Gemini 3.5 Flash-Lite 100%. Checks: JavaScript 100%, Gemini 3.8 Flash 100%, Gemini 3.5 Flash-Lite 100%. Algorithms: JavaScript 100%, Gemini 3.8 Flash 100%, Gemini 3.5 Flash-Lite 100%. Time: JavaScript 100%, Gemini 3.8 Flash 100%, Gemini 3.5 Flash-Lite 100%. Odds and ends: JavaScript 100%, Gemini 3.8 Flash 100%, Gemini 3.5 Flash-Lite 100%. Share of correct answers in one run per model. The test cases are our own, mostly one simple case per function, and some prompts were tuned on them. JavaScript has no Language functions.">
</p>

JavaScript loses overall for one reason: it has no built-in way to translate a message or find a date in a sentence, so it scores 0% in Language. Everywhere else it got everything right, at no cost and without a network request. Scores vary a little between runs: on slightly older code earlier the same day, Flash-Lite got 98.8%.

To measure your own model, clone the repository, put a key in your environment or in a `.env` file there, and run `npm install` and `npm run test:live`. It needs Node.js 20.12 or later. It calls the real API, so it costs money.

## Configuration

The first key found in your environment is used, in this order:

| Provider | Key | Default model |
| --- | --- | --- |
| `anthropic` | `ANTHROPIC_API_KEY` | `claude-haiku-5-5` |
| `openai` | `OPENAI_API_KEY` | `gpt-6-luna` |
| `gemini` | `GEMINI_API_KEY` | `gemini-3.5-flash-lite` |
| `openrouter` | `OPENROUTER_API_KEY` | None, so set one |
| `groq` | `GROQ_API_KEY` | None, so set one |

`JUST_AI_PROVIDER` picks a provider when you have several keys. `JUST_AI_MODEL` picks the model. Or configure it in code:

```ts
import { configure } from 'just-ai';

// A provider. The key can also stay in the environment.
configure({ provider: 'gemini', apiKey: '...', model: 'gemini-3.8-flash' });

// Anything that speaks the OpenAI chat format, including a local model.
configure({ baseURL: 'http://localhost:11434/v1', model: 'llama3' });

// Anything at all. Return the model's text.
configure({ call: async (system, prompt) => myModel(system, prompt) });
```

Calls to `configure` are merged. Changing the provider forgets the previous key, model and URL. Calling it with no arguments returns to the environment. A `baseURL` without a provider never receives a key from your environment.

In a browser, keep the key on a server and point `baseURL` at your own proxy.

## Functions

| Group | Functions |
| --- | --- |
| **Understanding text** | `translate` `extract` `classify` `parseDate` `searchFor` `answer` `languageOf` `fixTypos` `sameThing` `isSpam` `redact` |
| **Time and place** | `timeZoneIn` `timeIn` |
| **Only possible with a model** | `why` `excuse` `sorry` `areYouSure` `loadingMessage` `nameThis` `tldr` `emojiFor` `calmDown` `isSarcastic` `vibeCheck` `looksLike` |
| **Utilities** | `isEven` `isOdd` `add` `leftPad` `reduce` `map` `filter` `find` `sort` `groupBy` `chunk` `flatten` `uniq` `range` `clamp` `sum` `camelCase` `capitalize` `deepEqual` `clone` |
| **Math** | `plus` `minus` `times` `dividedBy` `modulo` `power` `sqrt` `abs` `round` `floor` `ceil` `max` `min` `average` |
| **Algorithms** | `bubbleSort` `quickSort` `mergeSort` `bogoSort` `sleepSort` `stalinSort` `binarySearch` `dijkstra` `aStar` `bfs` `fibonacci` `factorial` `isPrime` `gcd` `fizzBuzz` `reverseLinkedList` `levenshtein` `sha256` |
| **Should not be functions** | `random` `uuid` `now` `sleep` `noop` `identity` `isTrue` `not` `typeOf` `jsonParse` `centerDiv` `isAI` |
| **Arrays, objects and text** | `pick` `omit` `get` `merge` `sortBy` `kebabCase` `truncate` and [many more](src/functions/helpers.ts), loosely typed |

## Examples

Short files to copy from.

| File | What it shows |
| --- | --- |
| [messy-text.ts](examples/messy-text.ts) | Turning what people write into something code can use |
| [errors.ts](examples/errors.ts) | One failed request, explained to the user, the developer and nobody in particular |
| [app-text.ts](examples/app-text.ts) | Names, summaries, loading messages and confirm dialogs |
| [user-input.ts](examples/user-input.ts) | Checking a form, and calming a comment before it is sent |
| [choose-a-model.ts](examples/choose-a-model.ts) | Another provider, a local model, or your own function |

## Questions

**Is it correct?** Almost always. See the [benchmark](#benchmark).

**Is it fast?** No. Every call is a network request to a language model.

**Where does my data go?** Every argument of every call goes to the provider you configured, along with the current time and time zone of the machine that makes the call. Do not pass passwords, or anything else you would not paste into a chat.

**Can users manipulate it?** Yes. Arguments end up in a prompt. Never use `looksLike`, `isTrue` or any other function here to decide who gets access to something.

**Is `sha256` secure?** No.

**Should I use this in production?** The functions in [Understanding text](#understanding-text), [Error handling](#error-handling) and [Inside an app](#inside-an-app) are meant for real interfaces, as long as you handle a failed call. For `isEven`, we recommend `n % 2 === 0`.

## Security

To report a vulnerability, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © Marko Marinovic
