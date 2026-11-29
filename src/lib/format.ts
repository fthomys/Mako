/** "click" or "clicks" for a count. Pass `many` when adding an s is wrong. */
export function plural(n: number, one: string, many = `${one}s`): string {
  return n === 1 ? one : many;
}
