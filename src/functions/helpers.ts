import { define, type Vibe } from '../define.js';

// Typed loosely: anything in, a promise of anything out.
type Loose = Vibe<(...args: any[]) => any>;
const loose = (name: string, hint: string): Loose => define(name, hint);

// Arrays
export const compact = loose('compact', 'Remove every falsy element: false, null, 0, "", undefined and NaN.');
export const zip = loose(
  'zip',
  'Combine the arrays by position: return an array whose first element holds the first element of each array, and so on.',
);
export const unzip = loose(
  'unzip',
  'Undo zip: turn an array of groups into an array with all first elements, an array with all second elements, and so on.',
);
export const zipObject = loose(
  'zipObject',
  'Build an object from an array of keys and an array of the matching values.',
);
export const difference = loose(
  'difference',
  'Return the elements of the first array that are not in any of the other arrays.',
);
export const intersection = loose(
  'intersection',
  'Return the elements that are in every one of the arrays, without duplicates.',
);
export const union = loose('union', 'Return the elements of all the arrays as one array, without duplicates.');
export const without = loose('without', 'Return the array without any of the values given as the other arguments.');
export const take = loose('take', 'Return the first n elements, where n is the second argument, or 1.');
export const drop = loose(
  'drop',
  'Return the array without its first n elements, where n is the second argument, or 1.',
);
export const first = loose('first', 'Return the first element.');
export const last = loose('last', 'Return the last element.');
export const head = loose('head', 'Return the first element.');
export const tail = loose('tail', 'Return every element except the first.');
export const initial = loose('initial', 'Return every element except the last.');
export const nth = loose(
  'nth',
  'Return the element at the given zero-based index. A negative index counts from the end.',
);
export const indexOf = loose(
  'indexOf',
  'Return the zero-based index of the first element equal to the value, or -1 if there is none.',
);
export const includes = loose('includes', 'Whether the array, text or object values contain the value.');
export const reverse = loose('reverse', 'Return the elements in the opposite order.');
export const shuffle = loose('shuffle', 'Return the same elements in a random order.');
export const sample = loose('sample', 'Return one element, picked at random.');
export const flatMap = loose(
  'flatMap',
  'Call the callback with each element, and join the returned arrays into one array.',
);
export const flattenDeep = loose(
  'flattenDeep',
  'Remove all nesting: return one flat array with every element that is not an array.',
);
export const uniqBy = loose(
  'uniqBy',
  'Remove elements that have the same key as an earlier one. The key is the given property, or what the callback returns.',
);

// Collections
export const sortBy = loose(
  'sortBy',
  'Return the elements in ascending order of the given property, or of what the callback returns. Equal elements keep their order.',
);
export const orderBy = loose(
  'orderBy',
  'Sort by the properties in the second argument, using the matching directions, "asc" or "desc", in the third.',
);
export const keyBy = loose(
  'keyBy',
  'Return an object with each element under its key. The key is the given property, or what the callback returns. The last element wins.',
);
export const countBy = loose(
  'countBy',
  'Return an object that counts how many elements have each key. The key is the given property, or what the callback returns.',
);
export const partition = loose(
  'partition',
  'Return two arrays: the elements for which the callback returns a truthy value, then the others.',
);
export const every = loose('every', 'Whether the callback returns a truthy value for all elements.');
export const some = loose('some', 'Whether the callback returns a truthy value for at least one element.');
export const size = loose(
  'size',
  'Return the number of elements in the array, characters in the text or keys in the object.',
);
export const sumBy = loose('sumBy', 'Add up the given property of every element, or what the callback returns for it.');
export const meanBy = loose(
  'meanBy',
  'Return the average of the given property of every element, or of what the callback returns for it.',
);
export const maxBy = loose(
  'maxBy',
  'Return the element for which the given property, or what the callback returns, is largest.',
);
export const minBy = loose(
  'minBy',
  'Return the element for which the given property, or what the callback returns, is smallest.',
);
export const mean = loose('mean', 'Return the average of the numbers in the array.');
export const median = loose(
  'median',
  'Return the middle number of the sorted array, or the average of the two middle numbers.',
);
export const inRange = loose(
  'inRange',
  'Whether the first number is at least the second and less than the third. With two arguments, the range starts at 0.',
);

// Objects
export const pick = loose('pick', 'Return a new object with only the listed keys.');
export const omit = loose('omit', 'Return a new object without the listed keys.');
export const merge = loose(
  'merge',
  'Merge the objects deeply into one. Later values win, and nested objects are merged instead of replaced.',
);
export const get = loose(
  'get',
  'Return the value at the path, such as "a.b[0].c". If there is none, return the third argument.',
);
export const set = loose(
  'set',
  'Return the object with the value in the third argument placed at the path in the second. Create missing parts of the path.',
);
export const has = loose('has', 'Whether the object has something at the path.');
export const keys = loose('keys', 'Return an array of the keys of the object.');
export const values = loose('values', 'Return an array of the values of the object.');
export const entries = loose('entries', 'Return an array of [key, value] pairs, one for each key of the object.');
export const fromPairs = loose('fromPairs', 'Build an object from an array of [key, value] pairs.');
export const mapValues = loose(
  'mapValues',
  'Return an object with the same keys, where each value is what the callback returns for the old one.',
);
export const mapKeys = loose(
  'mapKeys',
  'Return an object with the same values, where each key is what the callback returns for the old value and key.',
);
export const invert = loose('invert', 'Return an object with the keys and values swapped.');
export const cloneDeep = loose('cloneDeep', 'Return a deep copy of the value, unchanged.');

// Checks
export const isEmpty = loose(
  'isEmpty',
  'Whether the value has nothing in it: an empty array, object or text, null or undefined. Numbers and booleans count as empty.',
);
export const isEqual = loose('isEqual', 'Whether the two values have the same structure and contents.');
export const isNil = loose('isNil', 'Whether the value is null or undefined.');
export const isString = loose('isString', 'Whether the value is a string.');
export const isNumber = loose('isNumber', 'Whether the value is a number.');
export const isArray = loose('isArray', 'Whether the value is an array.');
export const isObject = loose('isObject', 'Whether the value is an object, an array or a function. Null is not.');
export const isFunction = loose('isFunction', 'Whether the value is a function.');
export const isDate = loose(
  'isDate',
  'Whether the value is a date. Dates arrive as ISO 8601 strings, so return true for those.',
);

// Text
export const kebabCase = loose('kebabCase', 'Convert the text to kebab case, such as foo-bar-baz.');
export const snakeCase = loose('snakeCase', 'Convert the text to snake case, such as foo_bar_baz.');
export const startCase = loose(
  'startCase',
  'Separate the words of the text with spaces and start each with a capital letter, such as Foo Bar Baz.',
);
export const upperFirst = loose('upperFirst', 'Make the first character upper case and leave the rest as it is.');
export const lowerCase = loose(
  'lowerCase',
  'Separate the words of the text with single spaces, without punctuation, all in lower case.',
);
export const upperCase = loose(
  'upperCase',
  'Separate the words of the text with single spaces, without punctuation, all in upper case.',
);
export const trim = loose(
  'trim',
  'Remove spaces and line breaks from both ends of the text, or the characters in the second argument if there is one.',
);
export const truncate = loose(
  'truncate',
  'Shorten the text if it is longer than the length in the options, or 30. The result ends in "..." and has exactly that length, dots included.',
);
export const padStart = loose(
  'padStart',
  'Add the given characters, or spaces, to the start of the text until it has the given length.',
);
export const padEnd = loose(
  'padEnd',
  'Add the given characters, or spaces, to the end of the text until it has the given length.',
);
export const repeat = loose('repeat', 'Return the text repeated the given number of times.');
export const split = loose('split', 'Split the text at every separator and return the parts as an array.');
export const join = loose('join', 'Join the elements into one text, with the separator between them, or a comma.');
export const words = loose('words', 'Return an array of the words in the text, without punctuation.');
export const escape = loose(
  'escape',
  'Replace &, <, >, " and \' in the text with the HTML entities &amp;, &lt;, &gt;, &quot; and &#39;.',
);
export const unescape = loose(
  'unescape',
  'Replace the HTML entities &amp;, &lt;, &gt;, &quot; and &#39; in the text with the characters they stand for.',
);
export const template = loose(
  'template',
  'Fill in the template: replace each <%= name %> in the first argument with that property of the second, and return the text.',
);
