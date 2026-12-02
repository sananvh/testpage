/**
 * URL query parameters as Next.js hands them to a page: a repeated key (?q=a&q=b) arrives as an
 * array, a missing one as undefined. Every page reads its parameters through firstParam, so code
 * that expects a string never receives an array.
 */
export type SearchParams = Record<string, string | string[] | undefined>;

/** First value of a query parameter as a string ("" when missing), cut to `max` characters. */
export function firstParam(v: string | string[] | undefined, max = 500): string {
  const s = Array.isArray(v) ? v[0] : v;
  return typeof s === "string" ? s.slice(0, max) : "";
}
