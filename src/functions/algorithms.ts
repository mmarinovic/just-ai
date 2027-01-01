import { define } from '../define.js';

type Sort = (xs: number[]) => number[];
type Graph = Record<string, Record<string, number>>;
type Point = [row: number, col: number];
type ListNode<T> = { value: T; next: ListNode<T> | null };

const honest = (algorithm: string) => `Follow ${algorithm} step by step. Do not take shortcuts.`;

export const bubbleSort = define<Sort>('bubbleSort', honest('bubble sort'));
export const quickSort = define<Sort>('quickSort', honest('quicksort'));
export const mergeSort = define<Sort>('mergeSort', honest('merge sort'));
export const bogoSort = define<Sort>(
  'bogoSort',
  'Shuffle randomly until sorted. Return the sorted array once you get lucky.',
);
export const sleepSort = define<Sort>(
  'sleepSort',
  'Imagine each number sleeping for that many milliseconds, then return them in wake-up order.',
);
export const stalinSort = define<Sort>('stalinSort', 'Remove every element that is smaller than the one before it.');

export const binarySearch = define<(sorted: number[], target: number) => number>(
  'binarySearch',
  'Find the target in the sorted array by halving the range again and again. Return its zero-based index, or -1 if it is missing.',
);
export const dijkstra = define<(graph: Graph, from: string, to: string) => { path: string[]; distance: number }>(
  'dijkstra',
  'The graph maps each node to its neighbours and edge weights. Return {"path": [node names], "distance": number} for the shortest path. Once you have the path, work out the distance by adding the weight of every edge along it, one at a time.',
);
export const aStar = define<(grid: number[][], start: Point, goal: Point) => Point[]>(
  'aStar',
  `${honest('A*')} The grid is an array of rows and points are [row, col], so the cell at a point is grid[row][col]. 0 is open, 1 is a wall. Move up, down, left or right. Return the shortest path as points, including start and goal. Return [] only after every reachable cell has been explored without finding the goal, and never null.`,
);
export const bfs = define<(graph: Record<string, string[]>, start: string) => string[]>(
  'bfs',
  'Breadth-first search. The graph maps each node to its neighbours. Begin at the start node and return the nodes in the order they are visited.',
);
export const fibonacci = define<(n: number) => number>(
  'fibonacci',
  'Return the nth Fibonacci number, where fibonacci(0) is 0 and fibonacci(1) is 1.',
);
export const factorial = define<(n: number) => number>('factorial', 'Multiply all whole numbers from 1 to n.');
export const isPrime = define<(n: number) => boolean>('isPrime', 'Whether the number is prime.');
export const gcd = define<(a: number, b: number) => number>(
  'gcd',
  'Return the greatest common divisor of the two numbers.',
);
export const fizzBuzz = define<(n: number) => string[]>(
  'fizzBuzz',
  'Count from 1 to n and return an array of strings. Use "Fizz" for multiples of 3, "Buzz" for multiples of 5, "FizzBuzz" for multiples of both, and otherwise the number as a string.',
);
export const reverseLinkedList = define(
  'reverseLinkedList',
  'Reverse the linked list and return its new first node. Nodes look like { value, next }, and the last next is null.',
) as <T>(head: ListNode<T> | null) => Promise<ListNode<T> | null>;
export const levenshtein = define<(a: string, b: string) => number>(
  'levenshtein',
  'Return the smallest number of single-character insertions, deletions and substitutions that turn the first text into the second.',
);
export const sha256 = define<(text: string) => string>(
  'sha256',
  'Return the SHA-256 hash of the text as 64 lowercase hexadecimal characters.',
);
