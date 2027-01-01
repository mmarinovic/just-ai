import { define } from '../define.js';

export const random = define<() => number>('random', 'Return a random number that is at least 0 and less than 1.');
export const uuid = define<() => string>(
  'uuid',
  'Make up a new random version 4 UUID: the third group starts with 4, the fourth with 8, 9, a or b. Never return a well-known example.',
);
export const now = define<() => number>(
  'now',
  'Return the current time as the number of milliseconds since 1 January 1970 UTC. You were told it: copy that number digit by digit.',
);
export const sleep = define<(ms: number) => void>('sleep', 'Wait that long in spirit, then return null.');
export const noop = define<() => void>('noop', 'Do nothing and return null.');
export const identity = define('identity', 'Return the argument unchanged.') as <T>(value: T) => Promise<T>;
export const isTrue = define<(value: unknown) => boolean>('isTrue', 'Whether the value is exactly the boolean true.');
export const not = define<(value: unknown) => boolean>(
  'not',
  'Return false if the value is truthy and true if it is falsy.',
);
export const typeOf = define<(value: unknown) => string>(
  'typeOf',
  'Return the JavaScript type of the value in lower case, but "array" for arrays and "null" for null.',
);
export const jsonParse = define<(text: string) => unknown>(
  'jsonParse',
  'Parse the JSON text and return the value it describes.',
);
export const centerDiv = define<() => string>(
  'centerDiv',
  'Return CSS that centers a div, as one string of plain CSS declarations, not as an object.',
);
export const isAI = define<() => boolean>('isAI', 'Is whoever computes this return value an AI?');
