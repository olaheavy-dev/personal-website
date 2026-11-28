// Built from char codes so this file holds no dash characters itself.
const DASHES = new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`, "g");

export type CaptionChunk = { text: string; from: number; to: number };

/**
 * Splits a spoken line into short caption chunks that together cover 0 to `seconds` with no gaps.
 * Time is shared out by character count. Dashes are replaced so none reach the screen (decision 0014).
 */
export function captionChunks(text: string, seconds: number, maxChars = 42): CaptionChunk[] {
  const words = text.replace(DASHES, " ").split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (current && current.length + 1 + word.length > maxChars) {
      lines.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  if (current) lines.push(current);

  const total = lines.reduce((sum, l) => sum + l.length, 0);
  let used = 0;
  return lines.map((line, i) => {
    const from = i === 0 ? 0 : (used / total) * seconds;
    used += line.length;
    const to = i === lines.length - 1 ? seconds : (used / total) * seconds;
    return { text: line, from, to };
  });
}
