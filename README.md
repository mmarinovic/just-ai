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
npm install github:mmarinovic/just-ai
```

This installs it straight from this repository. npm 12 and later refuse to install from Git until you allow it. Run this in your project first:

```sh
npm config set allow-git root --location=project
```

npm may then warn that a `prepare` script was blocked. You can ignore that, because the package is already built by then.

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
import { justYear, justWeekday, timeZoneIn, timeIn } from 'just-ai';

await justYear();                  // 2027
await justWeekday();               // 'Friday'
await timeZoneIn('the Big Apple'); // 'America/New_York'
await timeIn('Tokyo');             // the local time there, as ISO 8601
```

Nicknames and misspellings are accepted. `justYear` is suitable for copyright footers.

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

Every function returns a promise. A `?` marks an argument you can leave out.

### Language

| Function | What it does |
| --- | --- |
| `translate(text, language)` | Translates the text. Keeps the tone, links, markup and placeholders such as `{name}`. The language is a name or a code. |
| `extract(text, shape)` | Pulls data out of the text in the shape you describe. Anything the text does not say is `null`. |
| `classify(text, labels)` | Picks the one label that fits the text best. Always picks one. |
| `parseDate(text)` | Turns words such as "next Friday at noon" into a `Date`, or `undefined` if there is no date. |
| `searchFor(items, query)` | Returns the items that fit the query, by meaning instead of matching words. Best match first. |
| `answer(question, text)` | Answers the question using only the text, in the language of the question. `undefined` if the text does not say. |
| `languageOf(text)` | Returns the language of the text as a code, such as `en` or `pt-BR`. |
| `fixTypos(text)` | Corrects spelling, grammar and punctuation, and leaves the style alone. |
| `sameThing(a, b)` | Tells whether two values mean the same thing in the real world, such as "NYC" and "New York City". |
| `isSpam(text)` | Tells whether the text is advertising, a scam or phishing. Says no when in doubt. |
| `redact(text)` | Replaces personal details with labels such as `[name]` and `[email]`. It can miss some. |

### Time

| Function | What it does |
| --- | --- |
| `justYear()` | Returns the current year. |
| `justMonth()` | Returns the current month, from 1 to 12. |
| `justDay()` | Returns the current day of the month, from 1 to 31. |
| `justWeekday()` | Returns the current day of the week, such as `Friday`. |
| `justHour()` | Returns the current hour, from 0 to 23. |
| `justMinute()` | Returns the current minute, from 0 to 59. |
| `justDate()` | Returns today's date, such as `2027-01-01`. |
| `justTime()` | Returns the current time, such as `20:37`. |
| `timeZoneIn(place)` | Returns the time zone of a place, such as `America/New_York`. Accepts nicknames and misspellings. |
| `timeIn(place, at?)` | Returns the local time in a place, now or at the moment you pass. |

### Only possible with a model

| Function | What it does |
| --- | --- |
| `why(error)` | Explains to a developer what most likely caused the error and what to check first. |
| `sorry(error)` | Writes the error message a user should see, without technical details. |
| `excuse(error)` | Invents an absurd reason for the error, told with total confidence. |
| `areYouSure(action)` | Writes the text of a confirm dialog for this specific action. |
| `loadingMessage(task?)` | Writes a funny loading message of at most eight words. |
| `nameThis(content)` | Gives the content a title of two to five words. |
| `tldr(text)` | Sums up the text in one short sentence. |
| `emojiFor(content)` | Returns the one emoji that fits best. |
| `calmDown(text)` | Rewrites an angry message so that it makes the same point politely. |
| `isSarcastic(text)` | Tells whether the author clearly means the opposite of what they wrote. |
| `vibeCheck(anything)` | Returns a mood in one or two words, and a score from 0 to 100. |
| `looksLike(value, description)` | Tells whether the value plausibly matches the description. Not a security check. |

### Utilities

| Function | What it does |
| --- | --- |
| `isEven(n)` | Tells whether the number is even. |
| `isOdd(n)` | Tells whether the number is odd. |
| `add(a, b)` | Adds two numbers. |
| `sum(numbers)` | Adds up all the numbers in an array. |
| `clamp(n, min, max)` | Keeps the number between a lower and an upper bound. |
| `range(start, end?, step?)` | Returns the numbers from start up to, but not including, end. |
| `leftPad(value, length, char?)` | Adds characters to the start of the value until it has the given length. |
| `camelCase(text)` | Converts the text to `fooBarBaz`. |
| `capitalize(text)` | Makes the first character upper case and the rest lower case. |
| `map(array, fn)` | Calls the function with each element and returns the results. |
| `filter(array, fn)` | Keeps the elements for which the function returns true. |
| `find(array, fn)` | Returns the first element for which the function returns true. |
| `reduce(array, fn, initial)` | Combines all the elements into one value, one element at a time. |
| `sort(array, compare?)` | Sorts the elements in ascending order, or with your compare function. |
| `groupBy(array, by)` | Groups the elements by a property, or by what the function returns. |
| `chunk(array, size)` | Splits the array into arrays of the given size. |
| `flatten(array)` | Removes one level of nesting. |
| `uniq(array)` | Removes duplicates. |
| `clone(value)` | Returns a deep copy. |
| `deepEqual(a, b)` | Tells whether two values have the same structure and contents. |

### Math

| Function | What it does |
| --- | --- |
| `plus(a, b)` | Adds two numbers. |
| `minus(a, b)` | Subtracts the second number from the first. |
| `times(a, b)` | Multiplies two numbers. |
| `dividedBy(a, b)` | Divides the first number by the second. Dividing by zero returns an explanation. |
| `modulo(a, b)` | Returns the remainder of a division. |
| `power(a, b)` | Raises the first number to the power of the second. |
| `sqrt(n)` | Returns the square root. |
| `abs(n)` | Returns the number without its sign. |
| `round(n)` | Rounds to the nearest whole number. Halves round up. |
| `floor(n)` | Rounds down to a whole number. |
| `ceil(n)` | Rounds up to a whole number. |
| `max(...numbers)` | Returns the largest number. |
| `min(...numbers)` | Returns the smallest number. |
| `average(numbers)` | Returns the average of the numbers in an array. |

### Algorithms

| Function | What it does |
| --- | --- |
| `bubbleSort(numbers)` | Sorts the numbers. The model is asked to follow bubble sort step by step. |
| `quickSort(numbers)` | Sorts the numbers. The model is asked to follow quicksort step by step. |
| `mergeSort(numbers)` | Sorts the numbers. The model is asked to follow merge sort step by step. |
| `bogoSort(numbers)` | Sorts the numbers by imagining random shuffles until one is in order. |
| `sleepSort(numbers)` | Sorts the numbers by imagining that each one sleeps for that many milliseconds. |
| `stalinSort(numbers)` | Removes every number that is smaller than the one before it. The rest is sorted. |
| `binarySearch(sorted, target)` | Returns the index of the target in a sorted array, or -1. |
| `dijkstra(graph, from, to)` | Returns the shortest path through a weighted graph, and its distance. |
| `aStar(grid, start, goal)` | Returns the shortest path through a grid with walls, or `[]` if there is none. |
| `bfs(graph, start)` | Returns the nodes of a graph in breadth-first order. |
| `fibonacci(n)` | Returns the nth Fibonacci number, counting from `fibonacci(0) = 0`. |
| `factorial(n)` | Multiplies all whole numbers from 1 to n. |
| `isPrime(n)` | Tells whether the number is prime. |
| `gcd(a, b)` | Returns the greatest common divisor of two numbers. |
| `fizzBuzz(n)` | Counts from 1 to n, with "Fizz" for multiples of 3, "Buzz" for multiples of 5 and "FizzBuzz" for both. |
| `reverseLinkedList(head)` | Reverses a linked list and returns its new first node. |
| `levenshtein(a, b)` | Counts the single-character edits that turn one text into the other. |
| `sha256(text)` | Returns what the model believes is the SHA-256 hash of the text. |

### Should not be functions

| Function | What it does |
| --- | --- |
| `random()` | Returns a number from 0 up to, but not including, 1. |
| `uuid()` | Makes up a version 4 UUID. |
| `now()` | Returns the current time in milliseconds, which the request told the model. |
| `sleep(ms)` | Waits in spirit. In practice, it takes as long as the request. |
| `noop()` | Does nothing. |
| `identity(value)` | Returns the value unchanged. |
| `isTrue(value)` | Tells whether the value is exactly `true`. |
| `not(value)` | Returns `true` for falsy values and `false` for the rest. |
| `typeOf(value)` | Returns the type of the value, with `array` and `null` told apart from `object`. |
| `jsonParse(text)` | Parses JSON. |
| `centerDiv()` | Returns CSS that centers a div. |
| `isAI()` | Tells whether the function is computed by an AI. |

<details>
<summary><strong>Arrays</strong></summary>

Loosely typed: anything in, a promise of anything out. Where a function takes `by`, pass a property name or a callback.

| Function | What it does |
| --- | --- |
| `compact(array)` | Removes every falsy element. |
| `zip(...arrays)` | Groups the elements of several arrays by position. |
| `unzip(groups)` | Undoes `zip`. |
| `zipObject(keys, values)` | Builds an object from an array of keys and an array of values. |
| `difference(array, ...others)` | Returns the elements that are in none of the other arrays. |
| `intersection(...arrays)` | Returns the elements that are in every array. |
| `union(...arrays)` | Joins the arrays, without duplicates. |
| `without(array, ...values)` | Returns the array without the given values. |
| `take(array, n?)` | Returns the first n elements, or the first one. |
| `drop(array, n?)` | Returns the array without its first n elements, or without the first one. |
| `first(array)` | Returns the first element. |
| `head(array)` | Returns the first element. Same as `first`. |
| `last(array)` | Returns the last element. |
| `tail(array)` | Returns everything except the first element. |
| `initial(array)` | Returns everything except the last element. |
| `nth(array, index)` | Returns the element at the index. Negative numbers count from the end. |
| `indexOf(array, value)` | Returns the index of the value, or -1. |
| `includes(collection, value)` | Tells whether an array, text or object contains the value. |
| `reverse(array)` | Returns the elements in the opposite order. |
| `shuffle(array)` | Returns the elements in a random order. |
| `sample(array)` | Returns one element, picked at random. |
| `flatMap(array, fn)` | Calls the function with each element and joins the returned arrays. |
| `flattenDeep(array)` | Removes all nesting. |
| `uniqBy(array, by)` | Removes elements that have the same key as an earlier one. |
| `sortBy(array, by)` | Sorts the elements in ascending order of the key. |
| `orderBy(array, keys, directions)` | Sorts by several properties, each `asc` or `desc`. |
| `keyBy(array, by)` | Returns an object with each element under its key. |
| `countBy(array, by)` | Counts how many elements have each key. |
| `partition(array, fn)` | Splits the elements into those for which the function returns true, and the others. |
| `every(array, fn)` | Tells whether the function returns true for all elements. |
| `some(array, fn)` | Tells whether the function returns true for at least one element. |
| `size(collection)` | Returns the number of elements, characters or keys. |
| `sumBy(array, by)` | Adds up one number from each element. |
| `meanBy(array, by)` | Returns the average of one number from each element. |
| `maxBy(array, by)` | Returns the element with the largest number. |
| `minBy(array, by)` | Returns the element with the smallest number. |
| `mean(numbers)` | Returns the average of the numbers. |
| `median(numbers)` | Returns the middle number. |
| `inRange(n, start, end)` | Tells whether the number is at least start and less than end. |

</details>

<details>
<summary><strong>Objects</strong></summary>

Loosely typed: anything in, a promise of anything out.

| Function | What it does |
| --- | --- |
| `pick(object, keys)` | Returns a new object with only the listed keys. |
| `omit(object, keys)` | Returns a new object without the listed keys. |
| `merge(...objects)` | Merges the objects deeply into one. Later values win. |
| `get(object, path, fallback?)` | Returns the value at a path such as `a.b[0].c`, or the fallback. |
| `set(object, path, value)` | Returns the object with the value placed at the path. |
| `has(object, path)` | Tells whether the object has something at the path. |
| `keys(object)` | Returns the keys. |
| `values(object)` | Returns the values. |
| `entries(object)` | Returns the `[key, value]` pairs. |
| `fromPairs(pairs)` | Builds an object from `[key, value]` pairs. |
| `mapValues(object, fn)` | Changes every value with the function, and keeps the keys. |
| `mapKeys(object, fn)` | Changes every key with the function, and keeps the values. |
| `invert(object)` | Swaps the keys and the values. |
| `cloneDeep(value)` | Returns a deep copy. |

</details>

<details>
<summary><strong>Checks</strong></summary>

Loosely typed: anything in, a promise of anything out.

| Function | What it does |
| --- | --- |
| `isEmpty(value)` | Tells whether the value has nothing in it. Numbers and booleans count as empty. |
| `isEqual(a, b)` | Tells whether two values have the same structure and contents. |
| `isNil(value)` | Tells whether the value is `null` or `undefined`. |
| `isString(value)` | Tells whether the value is a string. |
| `isNumber(value)` | Tells whether the value is a number. |
| `isArray(value)` | Tells whether the value is an array. |
| `isObject(value)` | Tells whether the value is an object, an array or a function. |
| `isFunction(value)` | Tells whether the value is a function. |
| `isDate(value)` | Tells whether the value is a date. ISO 8601 strings count, because that is how dates are sent. |

</details>

<details>
<summary><strong>Text</strong></summary>

Loosely typed: anything in, a promise of anything out.

| Function | What it does |
| --- | --- |
| `kebabCase(text)` | Converts the text to `foo-bar-baz`. |
| `snakeCase(text)` | Converts the text to `foo_bar_baz`. |
| `startCase(text)` | Converts the text to `Foo Bar Baz`. |
| `lowerCase(text)` | Converts the text to `foo bar baz`, without punctuation. |
| `upperCase(text)` | Converts the text to `FOO BAR BAZ`, without punctuation. |
| `upperFirst(text)` | Makes the first character upper case and leaves the rest as it is. |
| `trim(text, characters?)` | Removes spaces and line breaks, or the given characters, from both ends. |
| `truncate(text, { length }?)` | Shortens the text to the given length, or 30, and ends it in "...". |
| `padStart(text, length, characters?)` | Adds spaces, or the given characters, to the start until the text has the length. |
| `padEnd(text, length, characters?)` | Adds spaces, or the given characters, to the end until the text has the length. |
| `repeat(text, times)` | Repeats the text. |
| `split(text, separator)` | Splits the text at every separator. |
| `join(array, separator?)` | Joins the elements into one text, with a comma or the separator between them. |
| `words(text)` | Returns the words in the text, without punctuation. |
| `escape(text)` | Replaces `&`, `<`, `>`, `"` and `'` with HTML entities. |
| `unescape(text)` | Turns those HTML entities back into characters. |
| `template(text, data)` | Replaces each `<%= name %>` in the text with that property of the data. |

</details>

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

**Is this audited?** No.

## License

[MIT](LICENSE) © Marko Marinovic
