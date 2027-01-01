import { define } from '../define.js';

type Key = string | number;

export const isEven = define<(n: number) => boolean>('isEven', 'Whether the number is even.');
export const isOdd = define<(n: number) => boolean>('isOdd', 'Whether the number is odd.');
export const add = define<(a: number, b: number) => number>('add', 'Add the two numbers.');
export const leftPad = define<(value: string | number, length: number, char?: string) => string>(
  'leftPad',
  'Pad the start of the value with the given character, a space if there is none, until it has the given length. Return a string.',
);

// Generic helpers are cast by hand: Parameters<F> would erase the type parameters.
export const reduce = define(
  'reduce',
  'Combine the array into one value: start with the initial value, then call the callback with the value so far, the element and its index, for each element in order.',
) as <T, A>(xs: T[], fn: (acc: A, x: T, i: number) => A, initial: A) => Promise<A>;
export const map = define(
  'map',
  'Call the callback with each element and its index, and return an array of the results.',
) as <T, R>(xs: T[], fn: (x: T, i: number) => R) => Promise<R[]>;
export const filter = define(
  'filter',
  'Return the elements for which the callback returns a truthy value, in their original order.',
) as <T>(xs: T[], fn: (x: T, i: number) => boolean) => Promise<T[]>;
export const find = define(
  'find',
  'Return the first element for which the callback returns a truthy value, or undefined if there is none.',
) as <T>(xs: T[], fn: (x: T, i: number) => boolean) => Promise<T | undefined>;
export const sort = define(
  'sort',
  'Return the elements in ascending order: numbers by value, strings alphabetically. If there is a compare callback, use it to order them instead.',
) as <T>(xs: T[], compare?: (a: T, b: T) => number) => Promise<T[]>;
export const groupBy = define(
  'groupBy',
  'Group the elements into an object. Each key is the value of the given property, or what the callback returns, and each value is the array of elements with that key.',
) as <T>(xs: T[], by: keyof T | ((x: T) => Key)) => Promise<Record<Key, T[]>>;
export const chunk = define(
  'chunk',
  'Split the array into arrays of the given size. The last one holds whatever is left.',
) as <T>(xs: T[], size: number) => Promise<T[][]>;
export const flatten = define(
  'flatten',
  'Replace every inner array of the first argument with its elements, one level deep: flatten([["a", "b"], ["c"]]) returns ["a", "b", "c"].',
) as <T>(xs: (T | T[])[]) => Promise<T[]>;
export const uniq = define('uniq', 'Remove duplicates, keeping the first of each.') as <T>(xs: T[]) => Promise<T[]>;
export const clone = define('clone', 'Return a deep copy of the value, unchanged.') as <T>(value: T) => Promise<T>;

export const range = define<(start: number, end?: number, step?: number) => number[]>(
  'range',
  'Return the numbers from start up to but not including end, in steps of the third argument, or 1. With a single argument, count from 0 up to it.',
);
export const clamp = define<(n: number, min: number, max: number) => number>(
  'clamp',
  'Limit the number to the range between the lower bound and the upper bound.',
);
export const sum = define<(xs: number[]) => number>('sum', 'Add up all the numbers in the array.');
export const camelCase = define<(text: string) => string>(
  'camelCase',
  'Convert the text to camel case, such as fooBarBaz.',
);
export const capitalize = define<(text: string) => string>(
  'capitalize',
  'Make the first character upper case and the rest lower case.',
);
export const deepEqual = define<(a: unknown, b: unknown) => boolean>(
  'deepEqual',
  'Whether the two values have the same structure and contents.',
);
