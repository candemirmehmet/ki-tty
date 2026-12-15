// Pure arithmetic of the story: rows of a length, the stop tick, cards, row lengths.

/** n stones in rows of L: `full` whole rows and `rest` stones left outside. */
export interface Layout {
  readonly L: number;
  readonly full: number;
  readonly rest: number;
}
export const layoutOf = (n: number, L: number): Layout => ({ L, full: Math.floor(n / L), rest: n % L });

/** The stop tick S: the largest L with L x L at most n. */
export const stopOf = (n: number): number => Math.floor(Math.sqrt(n));

/** A card is named by its pair, smaller first. */
export const pairKey = (a: number, b: number): string => `${Math.min(a, b)}x${Math.max(a, b)}`;

export const lengthsOf = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);

/** Every card of n, smaller length first: 12 gives [1, 12], [2, 6], [3, 4]. */
export const cardsOf = (n: number): [number, number][] => lengthsOf(n).filter((d) => d * d <= n).map((d) => [d, n / d]);

export const isPrime = (n: number): boolean => n > 1 && cardsOf(n).length === 1;

/** The smallest factor above 1 (n itself for a prime). */
export const smallestFactor = (n: number): number => lengthsOf(n).find((d) => d > 1) ?? n;

/** The ruler always shows 1 to 12: the long path is the first card, so 12 ticks suffice up to 50. */
export const TICKS: readonly number[] = Array.from({ length: 12 }, (_, i) => i + 1);
