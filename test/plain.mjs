// The functions of the benchmark in plain JavaScript, for comparison.
import { createHash, randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

const by = (key) => (typeof key === 'function' ? key : (item) => item[key]);
const sum = (xs) => xs.reduce((total, x) => total + x, 0);
const mean = (xs) => sum(xs) / xs.length;
const ascending = (xs) => [...xs].sort((a, b) => a - b);
const uniq = (xs) => [...new Set(xs)];
const words = (text) => text.match(/[A-Z]?[a-z]+|[A-Z]+|\d+/g) ?? [];
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
const upperFirst = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const pathOf = (path) => path.match(/[^.[\]]+/g);
const get = (object, path) => pathOf(path).reduce((value, key) => value?.[key], object);
const mapEntries = (object, change) => Object.fromEntries(Object.entries(object).map(change));
const isObject = (value) => value !== null && typeof value === 'object';
const merge = (a, b) =>
  isObject(a) && isObject(b) ? { ...a, ...mapEntries(b, ([key, value]) => [key, merge(a[key], value)]) } : b;
const range = (from, to) => Array.from({ length: to - from }, (_, i) => from + i);
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function bubbleSort(input) {
  const xs = [...input];
  for (let end = xs.length - 1; end > 0; end--) {
    for (let i = 0; i < end; i++) if (xs[i] > xs[i + 1]) [xs[i], xs[i + 1]] = [xs[i + 1], xs[i]];
  }
  return xs;
}

function quickSort([pivot, ...rest]) {
  if (pivot === undefined) return [];
  return [...quickSort(rest.filter((x) => x < pivot)), pivot, ...quickSort(rest.filter((x) => x >= pivot))];
}

function mergeSort(xs) {
  if (xs.length < 2) return xs;
  const middle = xs.length >> 1;
  const [a, b] = [mergeSort(xs.slice(0, middle)), mergeSort(xs.slice(middle))];
  const merged = [];
  while (a.length && b.length) merged.push(a[0] <= b[0] ? a.shift() : b.shift());
  return [...merged, ...a, ...b];
}

function shuffle(input) {
  const xs = [...input];
  for (let i = xs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [xs[i], xs[j]] = [xs[j], xs[i]];
  }
  return xs;
}

function bogoSort(input) {
  let xs = input;
  while (xs.some((x, i) => i > 0 && xs[i - 1] > x)) xs = shuffle(xs);
  return xs;
}

function binarySearch(xs, target) {
  let [low, high] = [0, xs.length - 1];
  while (low <= high) {
    const middle = (low + high) >> 1;
    if (xs[middle] === target) return middle;
    if (xs[middle] < target) low = middle + 1;
    else high = middle - 1;
  }
  return -1;
}

function dijkstra(graph, from, to) {
  const open = [{ path: [from], distance: 0 }];
  const done = new Set();
  while (open.length) {
    open.sort((a, b) => a.distance - b.distance);
    const { path, distance } = open.shift();
    const node = path.at(-1);
    if (node === to) return { path, distance };
    if (done.has(node)) continue;
    done.add(node);
    for (const [next, weight] of Object.entries(graph[node])) {
      open.push({ path: [...path, next], distance: distance + weight });
    }
  }
}

function aStar(grid, start, goal) {
  const left = ([row, col]) => Math.abs(row - goal[0]) + Math.abs(col - goal[1]);
  const open = [[start]];
  const done = new Set();
  while (open.length) {
    open.sort((a, b) => a.length + left(a.at(-1)) - b.length - left(b.at(-1)));
    const path = open.shift();
    const [row, col] = path.at(-1);
    if (left([row, col]) === 0) return path;
    if (done.has(`${row},${col}`)) continue;
    done.add(`${row},${col}`);
    for (const [r, c] of [[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]]) {
      if (grid[r]?.[c] === 0) open.push([...path, [r, c]]);
    }
  }
  return [];
}

function bfs(graph, start) {
  const seen = new Set([start]);
  for (const node of seen) for (const next of graph[node]) seen.add(next);
  return [...seen];
}

function levenshtein(a, b) {
  let row = range(0, b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

function reverseLinkedList(head) {
  let reversed = null;
  for (let node = head; node; node = node.next) reversed = { value: node.value, next: reversed };
  return reversed;
}

function set(object, path, value) {
  const copy = structuredClone(object);
  const keys = pathOf(path);
  const last = keys.pop();
  keys.reduce((target, key) => (target[key] ??= {}), copy)[last] = value;
  return copy;
}

// Plain JavaScript needs a list. A real one would have thousands of names in it.
const ZONES = {
  zagreb: 'Europe/Zagreb',
  'the big apple': 'America/New_York',
  'new york': 'America/New_York',
  reykyavik: 'Atlantic/Reykjavik',
  tokyo: 'Asia/Tokyo',
  sydney: 'Australia/Sydney',
};
const timeZoneIn = (place) => ZONES[place.toLowerCase()];

export function localTime(timeZone, at = new Date()) {
  const format = new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short', timeStyle: 'medium' });
  const local = format.format(at).replace(' ', 'T');
  const minutes = Math.round((new Date(`${local}Z`) - at) / 60_000);
  const two = (n) => String(n).padStart(2, '0');
  return `${local}${minutes < 0 ? '-' : '+'}${two(Math.floor(Math.abs(minutes) / 60))}:${two(Math.abs(minutes) % 60)}`;
}

function partition(xs, test) {
  return [xs.filter((x) => test(x)), xs.filter((x) => !test(x))];
}

const chunk = (xs, size) => range(0, Math.ceil(xs.length / size)).map((i) => xs.slice(i * size, (i + 1) * size));
const zip = (...lists) => lists[0].map((_, i) => lists.map((list) => list[i]));
const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const clone = (value) => structuredClone(value);
const sortBy = (xs, key) => [...xs].sort((a, b) => by(key)(a) - by(key)(b));

export const plain = {
  // Math
  isEven: (n) => n % 2 === 0,
  isOdd: (n) => n % 2 !== 0,
  add: (a, b) => a + b,
  sum,
  clamp: (n, low, high) => Math.min(Math.max(n, low), high),
  plus: (a, b) => a + b,
  minus: (a, b) => a - b,
  times: (a, b) => a * b,
  dividedBy: (a, b) => a / b,
  modulo: (a, b) => a % b,
  power: (a, b) => a ** b,
  sqrt: Math.sqrt,
  abs: Math.abs,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
  max: Math.max,
  min: Math.min,
  average: mean,
  mean,
  median: (xs) => mean(ascending(xs).slice((xs.length - 1) >> 1, (xs.length >> 1) + 1)),
  inRange: (n, from, to) => n >= from && n < to,
  random: Math.random,

  // Arrays
  reduce: (xs, step, start) => xs.reduce(step, start),
  map: (xs, change) => xs.map(change),
  filter: (xs, test) => xs.filter(test),
  find: (xs, test) => xs.find(test),
  sort: ascending,
  groupBy: (xs, key) => xs.reduce((groups, x) => ({ ...groups, [by(key)(x)]: [...(groups[by(key)(x)] ?? []), x] }), {}),
  chunk,
  flatten: (xs) => xs.flat(),
  uniq,
  range,
  compact: (xs) => xs.filter(Boolean),
  zip,
  unzip: (pairs) => zip(...pairs),
  zipObject: (keys, values) => Object.fromEntries(zip(keys, values)),
  difference: (xs, ys) => xs.filter((x) => !ys.includes(x)),
  intersection: (xs, ys) => uniq(xs).filter((x) => ys.includes(x)),
  union: (...lists) => uniq(lists.flat()),
  without: (xs, ...unwanted) => xs.filter((x) => !unwanted.includes(x)),
  take: (xs, n) => xs.slice(0, n),
  drop: (xs, n) => xs.slice(n),
  first: (xs) => xs[0],
  last: (xs) => xs.at(-1),
  head: (xs) => xs[0],
  tail: (xs) => xs.slice(1),
  initial: (xs) => xs.slice(0, -1),
  nth: (xs, n) => xs.at(n),
  indexOf: (xs, x) => xs.indexOf(x),
  includes: (xs, x) => xs.includes(x),
  reverse: (xs) => [...xs].reverse(),
  shuffle,
  sample: (xs) => xs[Math.floor(Math.random() * xs.length)],
  flatMap: (xs, change) => xs.flatMap(change),
  flattenDeep: (xs) => xs.flat(Infinity),
  uniqBy: (xs, key) => xs.filter((x, i) => xs.findIndex((y) => by(key)(y) === by(key)(x)) === i),
  sortBy,
  orderBy: (xs, [key], [direction]) => (direction === 'desc' ? sortBy(xs, key).reverse() : sortBy(xs, key)),
  keyBy: (xs, key) => Object.fromEntries(xs.map((x) => [by(key)(x), x])),
  countBy: (xs, key) => xs.reduce((counts, x) => ({ ...counts, [by(key)(x)]: (counts[by(key)(x)] ?? 0) + 1 }), {}),
  partition,
  every: (xs, test) => xs.every(test),
  some: (xs, test) => xs.some(test),
  size: (value) => Object.keys(value).length,
  sumBy: (xs, key) => sum(xs.map(by(key))),
  meanBy: (xs, key) => mean(xs.map(by(key))),
  maxBy: (xs, key) => sortBy(xs, key).at(-1),
  minBy: (xs, key) => sortBy(xs, key)[0],
  join: (xs, separator) => xs.join(separator),

  // Objects
  clone,
  cloneDeep: clone,
  pick: (object, keys) => Object.fromEntries(keys.map((key) => [key, object[key]])),
  omit: (object, keys) => Object.fromEntries(Object.entries(object).filter(([key]) => !keys.includes(key))),
  merge,
  get,
  set,
  has: (object, path) => get(object, path) !== undefined,
  keys: Object.keys,
  values: Object.values,
  entries: Object.entries,
  fromPairs: Object.fromEntries,
  mapValues: (object, change) => mapEntries(object, ([key, value]) => [key, change(value, key)]),
  mapKeys: (object, change) => mapEntries(object, ([key, value]) => [change(value, key), value]),
  invert: (object) => mapEntries(object, ([key, value]) => [value, key]),

  // Strings
  leftPad: (text, length, fill) => text.padStart(length, fill),
  camelCase: (text) => words(text).map((word, i) => (i ? capitalize(word) : word.toLowerCase())).join(''),
  capitalize,
  kebabCase: (text) => words(text).join('-').toLowerCase(),
  snakeCase: (text) => words(text).join('_').toLowerCase(),
  startCase: (text) => words(text).map(upperFirst).join(' '),
  upperFirst,
  lowerCase: (text) => words(text).join(' ').toLowerCase(),
  upperCase: (text) => words(text).join(' ').toUpperCase(),
  trim: (text) => text.trim(),
  truncate: (text, { length }) => (text.length > length ? `${text.slice(0, length - 3)}...` : text),
  padStart: (text, length, fill) => text.padStart(length, fill),
  padEnd: (text, length, fill) => text.padEnd(length, fill),
  repeat: (text, times) => text.repeat(times),
  split: (text, separator) => text.split(separator),
  words,
  escape: (text) => text.replace(/[&<>"']/g, (character) => ENTITIES[character]),
  unescape: (text) =>
    text.replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => Object.keys(ENTITIES).find((key) => ENTITIES[key] === entity)),
  template: (text, data) => text.replace(/<%=\s*(\w+)\s*%>/g, (_, key) => data[key]),
  jsonParse: (text) => JSON.parse(text),

  // Checks
  deepEqual: isDeepStrictEqual,
  isEqual: isDeepStrictEqual,
  isEmpty: (value) => Object.keys(value ?? {}).length === 0,
  isNil: (value) => value == null,
  isString: (value) => typeof value === 'string',
  isNumber: (value) => typeof value === 'number',
  isArray: Array.isArray,
  isObject,
  isFunction: (value) => typeof value === 'function',
  isDate: (value) => value instanceof Date,
  isTrue: (value) => value === true,
  not: (value) => !value,
  typeOf: (value) => (Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value),

  // Algorithms
  bubbleSort,
  quickSort,
  mergeSort,
  bogoSort,
  // Real timers would make this asynchronous, so sort by waking time instead.
  sleepSort: (xs) => ascending(xs),
  stalinSort: (xs) => xs.reduce((kept, x) => (kept.length && x < kept.at(-1) ? kept : [...kept, x]), []),
  binarySearch,
  dijkstra,
  aStar,
  bfs,
  fibonacci: (n) => range(0, n).reduce(([a, b]) => [b, a + b], [0, 1])[0],
  factorial,
  isPrime: (n) => n > 1 && range(2, Math.floor(Math.sqrt(n)) + 1).every((divisor) => n % divisor !== 0),
  gcd,
  fizzBuzz: (n) => range(1, n + 1).map((i) => (i % 3 ? '' : 'Fizz') + (i % 5 ? '' : 'Buzz') || String(i)),
  reverseLinkedList,
  levenshtein,
  sha256: (text) => createHash('sha256').update(text).digest('hex'),

  // Time
  now: Date.now,
  sleep: (ms) => void Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms),
  justYear: (now = new Date()) => now.getFullYear(),
  justMonth: (now = new Date()) => now.getMonth() + 1,
  justDay: (now = new Date()) => now.getDate(),
  justWeekday: (now = new Date()) => now.toLocaleDateString('en', { weekday: 'long' }),
  justHour: (now = new Date()) => now.getHours(),
  justMinute: (now = new Date()) => now.getMinutes(),
  justDate: (now = new Date()) => now.toLocaleDateString('sv-SE'),
  justTime: (now = new Date()) => now.toLocaleTimeString('sv-SE', { timeStyle: 'short' }),
  timeZoneIn,
  timeIn: (place, at) => localTime(timeZoneIn(place), at),

  // Odds and ends
  uuid: randomUUID,
  noop: () => {},
  identity: (value) => value,
  centerDiv: () => 'display: grid; place-items: center;',
};
