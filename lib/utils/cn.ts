/** Join class names, dropping falsy values. Deliberately not `clsx` + `twMerge`:
 *  no conflicting-utility merging is needed here, and both are dependencies. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
