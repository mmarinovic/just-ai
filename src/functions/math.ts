import { define } from '../define.js';

type Binary = (a: number, b: number) => number;
type Unary = (n: number) => number;

export const plus = define<Binary>('plus', 'Add the two numbers.');
export const minus = define<Binary>('minus', 'Subtract the second number from the first.');
export const times = define<Binary>('times', 'Multiply the two numbers.');
export const dividedBy = define<(a: number, b: number) => number | string>(
  'dividedBy',
  'Divide the first number by the second. When dividing by zero, return a one-sentence explanation as a string instead.',
);
export const modulo = define<Binary>(
  'modulo',
  'Return the remainder after dividing the first number by the second, with the sign of the first.',
);
export const power = define<Binary>('power', 'Raise the first number to the power of the second.');
export const sqrt = define<Unary>('sqrt', 'Return the square root of the number.');
export const abs = define<Unary>('abs', 'Return the number without its sign.');
export const round = define<Unary>('round', 'Round to the nearest whole number. Halves round up.');
export const floor = define<Unary>('floor', 'Round down to a whole number.');
export const ceil = define<Unary>('ceil', 'Round up to a whole number.');
export const max = define<(...ns: number[]) => number>('max', 'Return the largest of the arguments.');
export const min = define<(...ns: number[]) => number>('min', 'Return the smallest of the arguments.');
export const average = define<(ns: number[]) => number>('average', 'Return the average of the numbers in the array.');
