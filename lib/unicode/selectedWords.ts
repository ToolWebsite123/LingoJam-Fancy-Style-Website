import { getStyleById } from "@/lib/unicode/registry";

/** Words of the input in order (whitespace collapsed for chip display). */
export function selectedWordTokens(input: string): string[] {
  return input.trim().split(/\s+/).filter(Boolean).slice(0, 24);
}

/**
 * Style only the selected words; unselected words and the original
 * spacing stay exactly as typed.
 */
export function composeSelectedWords(
  input: string,
  selectedIndexes: ReadonlySet<number>,
  styleId: string,
): string {
  const style = getStyleById(styleId);
  if (!style || selectedIndexes.size === 0) return input;
  let wordIndex = -1;
  return input
    .split(/(\s+)/)
    .map((part) => {
      if (!part || /^\s+$/.test(part)) return part;
      wordIndex += 1;
      return selectedIndexes.has(wordIndex) ? style.transform(part) : part;
    })
    .join("");
}
