// Compile-only check that the public types are what the README promises.
import just, { reduce, map, isEven, bubbleSort, dijkstra, kebabCase, define, excuse, vibeCheck, timeIn, timeZoneIn, extract, classify, searchFor, parseDate, justYear, justWeekday } from '../src/index.js';

const total: Promise<number> = reduce([1, 2], (acc, n) => acc + n, 0);
const labels: Promise<string[]> = map([1, 2], (n) => `#${n}`);
const even: Promise<boolean> = isEven(2);
const sorted: Promise<number[]> = bubbleSort([3, 1]);
const route: Promise<{ path: string[]; distance: number }> = dijkstra({ a: { b: 1 } }, 'a', 'b');
const anything: Promise<any> = kebabCase('x');
const custom = define<(city: string) => number>('populationOf');
const people: Promise<number> = custom('Split');
const invented: Promise<any> = just.sortByVibes([1]);
const reason: Promise<string> = excuse(new Error('503'));
const vibe: Promise<{ mood: string; score: number }> = vibeCheck('fine');
const zone: Promise<string | undefined> = timeZoneIn('Zagreb');
const time: Promise<string | undefined> = timeIn('Tokyo', new Date());
const order: Promise<{ company: string | null; total: number | null; items: { name: string | null; paid: boolean | null }[] }> = extract('...', {
  company: 'string',
  total: 'number, including tax',
  items: [{ name: 'string', paid: 'boolean' }],
});
const label: Promise<'bug' | 'billing'> = classify('...', ['bug', 'billing']);
const found: Promise<{ price: number }[]> = searchFor([{ price: 1 }], 'cheap');
const date: Promise<Date | undefined> = parseDate('tomorrow');
const year: Promise<number> = justYear();
const weekday: Promise<string> = justWeekday();
// @ts-expect-error not one of the labels
const wrongLabel: Promise<'bug'> = classify('...', ['bug', 'billing']);
// @ts-expect-error wrong argument type
isEven('two');
export { total, labels, even, sorted, route, anything, people, invented, reason, vibe, zone, time, order, label, found, date, year, weekday, wrongLabel };
