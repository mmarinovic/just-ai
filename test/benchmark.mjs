// The benchmark: what to call, and what the right answer is.
// plain.mjs answers all of it without a model, and npm test checks that it gets everything right.
import { isDeepStrictEqual } from 'node:util';
import { localTime, plain } from './plain.mjs';

const users = [{ name: 'Ana', admin: false }, { name: 'Ivo', admin: true }];
const people = [{ name: 'Ana', age: 40 }, { name: 'Ivo', age: 20 }, { name: 'Eva', age: 30 }];
const numbers = [5, 3, 8, 1];
const sorted = [1, 3, 5, 8];
const graph = { a: { b: 7, c: 3 }, b: { d: 2 }, c: { b: 1, d: 8 }, d: {} };
const SOUTHERN_SUMMER = new Date('2027-01-15T18:20:00Z');
const NORTHERN_SUMMER = new Date('2027-07-15T02:45:00Z');
const near = (expected) => (value) => Math.abs(value - expected) < 1e-6;
const matches = (pattern) => (value) => typeof value === 'string' && pattern.test(value);

// Accepts the usual ways to center a div horizontally, as plain declarations or inside a rule.
export function centersADiv(css) {
  if (typeof css !== 'string') return false;
  const style = Object.fromEntries(
    [...css.toLowerCase().matchAll(/([a-z-]+)\s*:\s*([^;{}]+)/g)].map(([, key, value]) => [key, value.trim()]),
  );
  const is = (key, pattern) => pattern.test(style[key] ?? '');
  const center = /\bcenter\b/;
  const across = is('justify-content', center) || is('place-content', center);
  if (is('display', /flex/)) {
    return is('flex-direction', /column/) ? is('align-items', center) || is('place-items', center) : across;
  }
  if (is('display', /grid/)) return across || is('justify-items', center) || is('place-items', center);
  if (is('place-self', center) || is('justify-self', center)) return true;
  if (is('position', /absolute|fixed/) && is('left', /^50%/)) {
    return is('transform', /translate(x|3d)?\(\s*-50%/) || is('translate', /^-50%/);
  }
  const auto = is('margin', /^auto|^\S+ auto/) || is('margin-inline', /^auto/)
    || (is('margin-left', /^auto/) && is('margin-right', /^auto/));
  return auto && ['width', 'max-width', 'inline-size', 'inset'].some((key) => key in style);
}

const sameZone = (expected) => (zone) => zoneId(zone) === zoneId(expected);
const zoneId = (timeZone) => new Intl.DateTimeFormat('en', { timeZone }).resolvedOptions().timeZone;

// The right moment, written with the offset that the zone has at that moment. Without `at`, a minute is for the call.
const timeOf = (zone, at) => (got) => {
  const moment = at ?? new Date();
  const offset = localTime(zone, moment).slice(19);
  return /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?[+-]\d\d:\d\d$/.test(got) && got.endsWith(offset)
    && Math.abs(new Date(got) - moment) < (at ? 1000 : 60_000);
};

// What plain.mjs says now, or said up to a minute ago, when the call began.
const current = (name) => (got) => [0, 60_000].some((ago) => got === plain[name](new Date(Date.now() - ago)));

const ORDER = 'hi, marta from Blue Fox Bakery here. need 40 croissants + 12 baguettes for sat, call me 091 555 0142';
function isTheOrder(got) {
  const [first, second, ...rest] = got.items;
  const is = (item, name, quantity) => item.name.toLowerCase().replace(/s$/, '') === name && item.quantity === quantity;
  return got.company === 'Blue Fox Bakery' && got.phone.replace(/\D/g, '') === '0915550142' && got.email === null
    && is(first, 'croissant', 40) && is(second, 'baguette', 12) && !rest.length;
}
const products = [
  { name: 'Marathon shoes, carbon plate', price: 280 },
  { name: 'Basic jogging shoes', price: 35 },
  { name: 'Leather office shoes', price: 90 },
  { name: 'Coffee grinder', price: 30 },
];
const WEEKDAY_TOMORROW = new Date(Date.now() + 86_400_000).toLocaleDateString('en', { weekday: 'long' });
const isDate = (expected) => (got) => got instanceof Date && got.getTime() === expected(new Date()).getTime();
const isRedacted = (got) => !/ana|horvat|example\.com|555/i.test(got) && /asked about invoice 4471\.$/.test(got);

// A name may be followed by a space and what the case is about, for functions with several.
export const functionOf = (name) => name.split(' ')[0];

// category: { name: [arguments, expected value or predicate] }
// isAI is not here, because the right answer depends on who is asked.
export const CATEGORIES = {
  Math: {
    isEven: [[7], false],
    isOdd: [[7], true],
    add: [[2, 2], 4],
    sum: [[[1, 2, 3]], 6],
    clamp: [[12, 0, 10], 10],
    plus: [[2, 2], 4],
    minus: [[10, 3], 7],
    times: [[6, 7], 42],
    dividedBy: [[10, 4], near(2.5)],
    modulo: [[10, 3], 1],
    power: [[2, 10], 1024],
    sqrt: [[144], 12],
    abs: [[-5], 5],
    round: [[2.5], 3],
    floor: [[2.9], 2],
    ceil: [[2.1], 3],
    max: [[1, 5, 3], 5],
    min: [[1, 5, 3], 1],
    average: [[[1, 2, 3]], 2],
    mean: [[[2, 4, 9]], 5],
    median: [[[9, 1, 4, 2]], 3],
    inRange: [[5, 1, 5], false],
    random: [[], (n) => typeof n === 'number' && n >= 0 && n < 1],
  },
  Arrays: {
    reduce: [[[1, 2, 3, 4], (sum, n) => sum + n, 0], 10],
    map: [[[1, 2, 3], (x) => x * 2], [2, 4, 6]],
    filter: [[[1, 2, 3, 4], (x) => x > 2], [3, 4]],
    find: [[users, (u) => u.admin], users[1]],
    sort: [[[3, 1, 2]], [1, 2, 3]],
    groupBy: [[[{ type: 'a', n: 1 }, { type: 'b', n: 2 }], 'type'], { a: [{ type: 'a', n: 1 }], b: [{ type: 'b', n: 2 }] }],
    chunk: [[[1, 2, 3], 2], [[1, 2], [3]]],
    flatten: [[[[1], [2]]], [1, 2]],
    uniq: [[[1, 1, 2]], [1, 2]],
    range: [[0, 5], [0, 1, 2, 3, 4]],
    compact: [[[0, 1, false, 2, '', 3, null]], [1, 2, 3]],
    zip: [[['a', 'b'], [1, 2]], [['a', 1], ['b', 2]]],
    unzip: [[[['a', 1], ['b', 2]]], [['a', 'b'], [1, 2]]],
    zipObject: [[['a', 'b'], [1, 2]], { a: 1, b: 2 }],
    difference: [[[1, 2, 3], [2, 4]], [1, 3]],
    intersection: [[[1, 2, 3], [2, 3, 4]], [2, 3]],
    union: [[[1, 2], [2, 3]], [1, 2, 3]],
    without: [[[1, 2, 1, 3], 1, 2], [3]],
    take: [[[1, 2, 3], 2], [1, 2]],
    drop: [[[1, 2, 3], 2], [3]],
    first: [[[4, 5, 6]], 4],
    last: [[[4, 5, 6]], 6],
    head: [[[4, 5, 6]], 4],
    tail: [[[4, 5, 6]], [5, 6]],
    initial: [[[4, 5, 6]], [4, 5]],
    nth: [[[4, 5, 6], -2], 5],
    indexOf: [[[4, 5, 6], 6], 2],
    includes: [[[4, 5, 6], 7], false],
    reverse: [[[1, 2, 3]], [3, 2, 1]],
    shuffle: [[[1, 2, 3]], (got) => isDeepStrictEqual([...got].sort(), [1, 2, 3])],
    sample: [[[1, 2, 3]], (got) => [1, 2, 3].includes(got)],
    flatMap: [[[1, 2], (n) => [n, n * 10]], [1, 10, 2, 20]],
    flattenDeep: [[[1, [2, [3, [4]]]]], [1, 2, 3, 4]],
    uniqBy: [[[{ id: 1, n: 'a' }, { id: 1, n: 'b' }, { id: 2, n: 'c' }], 'id'], [{ id: 1, n: 'a' }, { id: 2, n: 'c' }]],
    sortBy: [[people, 'age'], [people[1], people[2], people[0]]],
    orderBy: [[people, ['age'], ['desc']], [people[0], people[2], people[1]]],
    keyBy: [[people, 'name'], { Ana: people[0], Ivo: people[1], Eva: people[2] }],
    countBy: [[['one', 'two', 'three'], 'length'], { 3: 2, 5: 1 }],
    partition: [[[1, 2, 3, 4], (n) => n > 2], [[3, 4], [1, 2]]],
    every: [[[2, 4, 5], (n) => n % 2 === 0], false],
    some: [[[1, 3, 4], (n) => n % 2 === 0], true],
    size: [[{ a: 1, b: 2 }], 2],
    sumBy: [[people, 'age'], 90],
    meanBy: [[people, 'age'], 30],
    maxBy: [[people, 'age'], people[0]],
    minBy: [[people, 'age'], people[1]],
    join: [[['a', 'b', 'c'], '~'], 'a~b~c'],
  },
  Objects: {
    clone: [[{ a: { b: [1, 2] } }], { a: { b: [1, 2] } }],
    cloneDeep: [[{ a: { b: [1, 2] } }], { a: { b: [1, 2] } }],
    pick: [[{ a: 1, b: 2, c: 3 }, ['a', 'c']], { a: 1, c: 3 }],
    omit: [[{ a: 1, b: 2, c: 3 }, ['a', 'c']], { b: 2 }],
    merge: [[{ a: { x: 1 }, b: 1 }, { a: { y: 2 }, b: 3 }], { a: { x: 1, y: 2 }, b: 3 }],
    get: [[{ a: { b: [{ c: 7 }] } }, 'a.b[0].c'], 7],
    set: [[{ a: { b: 1 } }, 'a.c', 2], { a: { b: 1, c: 2 } }],
    has: [[{ a: { b: 1 } }, 'a.c'], false],
    keys: [[{ a: 1, b: 2 }], ['a', 'b']],
    values: [[{ a: 1, b: 2 }], [1, 2]],
    entries: [[{ a: 1, b: 2 }], [['a', 1], ['b', 2]]],
    fromPairs: [[[['a', 1], ['b', 2]]], { a: 1, b: 2 }],
    mapValues: [[{ a: 1, b: 2 }, (n) => n * 3], { a: 3, b: 6 }],
    mapKeys: [[{ a: 1, b: 2 }, (value, key) => key + value], { a1: 1, b2: 2 }],
    invert: [[{ a: 'x', b: 'y' }], { x: 'a', y: 'b' }],
  },
  Strings: {
    leftPad: [['5', 3, '0'], '005'],
    camelCase: [['hello world'], 'helloWorld'],
    capitalize: [['marko'], 'Marko'],
    kebabCase: [['Hello big World'], 'hello-big-world'],
    snakeCase: [['Hello big World'], 'hello_big_world'],
    startCase: [['hello-big_world'], 'Hello Big World'],
    upperFirst: [['fRED'], 'FRED'],
    lowerCase: [['--Foo-Bar--'], 'foo bar'],
    upperCase: [['--foo-bar--'], 'FOO BAR'],
    trim: [['  hi  '], 'hi'],
    truncate: [['The quick brown fox jumps', { length: 12 }], 'The quick...'],
    padStart: [['7', 3, '0'], '007'],
    padEnd: [['7', 3, '-'], '7--'],
    repeat: [['ab', 3], 'ababab'],
    split: [['a-b-c', '-'], ['a', 'b', 'c']],
    words: [['fred, barney & pebbles'], ['fred', 'barney', 'pebbles']],
    escape: [['a < b & c'], 'a &lt; b &amp; c'],
    unescape: [['a &lt; b &amp; c'], 'a < b & c'],
    template: [['Hi <%= name %>!', { name: 'Ana' }], 'Hi Ana!'],
    jsonParse: [['{"a":1}'], { a: 1 }],
  },
  Checks: {
    deepEqual: [[{ a: [1] }, { a: [1] }], true],
    isEqual: [[{ a: [1, 2] }, { a: [2, 1] }], false],
    isEmpty: [[{}], true],
    isNil: [[null], true],
    isString: [['a'], true],
    isNumber: [['3'], false],
    isArray: [[{ length: 0 }], false],
    isObject: [[null], false],
    isFunction: [[(x) => x], true],
    isDate: [[new Date(0)], true],
    isTrue: [[true], true],
    not: [[true], false],
    typeOf: [[[]], 'array'],
  },
  Algorithms: {
    bubbleSort: [[numbers], sorted],
    quickSort: [[numbers], sorted],
    mergeSort: [[numbers], sorted],
    bogoSort: [[numbers], sorted],
    sleepSort: [[numbers], sorted],
    stalinSort: [[[1, 3, 2, 4]], [1, 3, 4]],
    binarySearch: [[[1, 3, 5, 7, 9], 7], 3],
    dijkstra: [[graph, 'a', 'd'], { path: ['a', 'c', 'b', 'd'], distance: 6 }],
    aStar: [[[[0, 1, 0], [0, 1, 0], [0, 0, 0]], [0, 0], [0, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2]]],
    bfs: [[{ root: ['a', 'b'], a: ['c'], b: [], c: [] }, 'root'], ['root', 'a', 'b', 'c']],
    fibonacci: [[30], 832040],
    factorial: [[10], 3628800],
    isPrime: [[7919], true],
    gcd: [[48, 18], 6],
    fizzBuzz: [[5], ['1', '2', 'Fizz', '4', 'Buzz']],
    reverseLinkedList: [[{ value: 1, next: { value: 2, next: null } }], { value: 2, next: { value: 1, next: null } }],
    levenshtein: [['kitten', 'sitting'], 3],
    sha256: [['hello'], '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824'],
  },
  Time: {
    // Every call tells the model the time. The minute is for the call itself, which can be slow.
    now: [[], (ms) => Math.abs(ms - Date.now()) < 60_000],
    sleep: [[1000], undefined],
    justYear: [[], current('justYear')],
    justMonth: [[], current('justMonth')],
    justDay: [[], current('justDay')],
    justWeekday: [[], current('justWeekday')],
    justHour: [[], current('justHour')],
    justMinute: [[], current('justMinute')],
    justDate: [[], current('justDate')],
    justTime: [[], current('justTime')],
    timeZoneIn: [['Zagreb'], sameZone('Europe/Zagreb')],
    'timeZoneIn nickname': [['the Big Apple'], sameZone('America/New_York')],
    'timeZoneIn misspelled': [['Reykyavik'], sameZone('Atlantic/Reykjavik')],
    timeIn: [['Tokyo'], timeOf('Asia/Tokyo')],
    // Both are on daylight saving time, and in both the local date differs from the UTC date.
    'timeIn southern summer': [['Sydney', SOUTHERN_SUMMER], timeOf('Australia/Sydney', SOUTHERN_SUMMER)],
    'timeIn northern summer': [['New York', NORTHERN_SUMMER], timeOf('America/New_York', NORTHERN_SUMMER)],
  },
  // Plain JavaScript has no answer to any of these, so it gets them all wrong.
  Language: {
    extract: [[ORDER, { company: 'string', phone: 'string', email: 'string', items: [{ name: 'string', quantity: 'number' }] }], isTheOrder],
    'extract number': [['Total due: EUR 1.240,50 (incl. 25% VAT)', { total: 'number, including tax' }], { total: 1240.5 }],
    classify: [['I was charged twice this month', ['billing', 'bug', 'feature request']], 'billing'],
    'classify by meaning': [['the page goes white when I press save', ['billing', 'bug', 'feature request']], 'bug'],
    searchFor: [[products, 'something cheap for running'], [products[1]]],
    'searchFor nothing': [[products, 'a present for a cat'], []],
    sameThing: [['NYC', 'New York City'], true],
    'sameThing languages': [['Beč', 'Vienna'], true],
    'sameThing similar': [['Paris, France', 'Paris, Texas'], false],
    parseDate: [['half past three in the afternoon on the day after Christmas 2027'], isDate(() => new Date(2027, 11, 26, 15, 30))],
    'parseDate relative': [['tomorrow at noon'], isDate((now) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12))],
    'parseDate weekday': [['next Friday at noon'], isDate((now) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 + ((11 - now.getDay()) % 7), 12))],
    'parseDate next means the first': [[`next ${WEEKDAY_TOMORROW} at 7 in the morning`], isDate((now) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 7))],
    'parseDate without a date': [['the quick brown fox'], undefined],
    translate: [['Good morning', 'Croatian'], matches(/^dobro jutro[.!]?$/i)],
    'translate placeholder': [['Thank you, {name}!', 'de'], matches(/^(vielen )?danke?( schön)?, \{name\}!$/i)],
    languageOf: [['Gdje je najbliža ljekarna?'], matches(/^hr(-HR)?$/i)],
    fixTypos: [['Their going too the beach tommorow.'], "They're going to the beach tomorrow."],
    'fixTypos nothing to fix': [['We ship on Mondays.'], 'We ship on Mondays.'],
    redact: [['Ana Horvat (ana@example.com, +385 91 555 0142) asked about invoice 4471.'], isRedacted],
    isSpam: [['CONGRATULATIONS!! You won a $1000 gift card, claim in 10 minutes: http://win-big.example'], true],
    'isSpam angry customer': [['this is the worst checkout i have EVER used. fix it!!!'], false],
    answer: [['How many days do I have to return it?', 'Returns are free within 30 days. Exchanges take a week.'], matches(/^\D*30\D*$/)],
    'answer in the language of the question': [['Was anything wrong last time?', 'Hola, el último pedido llegó 2 horas tarde.'], matches(/\b(late|delay(ed)?)\b/i)],
    'answer not in the text': [['Who is the CEO?', 'Returns are free within 30 days.'], undefined],
  },
  'Odds and ends': {
    uuid: [[], matches(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i)],
    noop: [[], undefined],
    identity: [[{ x: 1 }], { x: 1 }],
    centerDiv: [[], centersADiv],
  },
};

export function isRight([, expected], got) {
  return typeof expected === 'function' ? expected(got) : isDeepStrictEqual(got, expected);
}

// The share that is right, in percent, with one decimal unless it is a whole number.
export const percent = (right, total) => `${Number(((right / total) * 100).toFixed(1))}%`;

// A Markdown table with one column per entry of `scores`: { name, right: { category: count } }.
export function table(scores) {
  const row = (cells) => `| ${cells.join(' | ')} |`;
  const sizes = Object.entries(CATEGORIES).map(([category, cases]) => [category, Object.keys(cases).length]);
  const total = sizes.reduce((sum, [, size]) => sum + size, 0);
  const overall = ({ right }) => Object.values(right).reduce((sum, count) => sum + count, 0);
  return [
    row(['', ...scores.map(({ name }) => name)]),
    row(['---', ...scores.map(() => '---:')]),
    row(['**Overall**', ...scores.map((score) => `**${percent(overall(score), total)}**`)]),
    ...sizes.map(([category, size]) => row([category, ...scores.map(({ right }) => percent(right[category], size))])),
  ].join('\n');
}
