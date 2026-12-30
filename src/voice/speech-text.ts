// The page and tools/sentences.ts both use these, so a sentence on the screen finds its recording.
// A change here changes the keys: record the voices again afterwards.

/** The sentence as it should be said. */
export function spokenText(text: string) {
  const spoken = text
    .replace(/pub\/sub/gi, 'pub sub')
    .replace(/\bN ?\+ ?1\b/gi, 'N plus one')
    .replace(/_{2,}/g, 'blank')
    .replace(/(\w)_(\w)/g, '$1 $2')
    .replace(/ ÷ /g, ' divided by ')
    .replace(/(\d) ?ms\b/g, '$1 milliseconds')
    .replace(/\b(JOIN|OFFSET|EXPLAIN|ANALYZE|COMMIT|BEGIN|WHERE|UPDATE|SET|LIMIT|AND)\b/g, (word) => word.toLowerCase())
    .replace(/[“”]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return /[.!?:…]$/.test(spoken) ? spoken : `${spoken}.`;
}

/** A short key for a sentence (cyrb53, a 53-bit hash). Not for anything secret. */
export function keyOf(text: string) {
  let high = 0xdeadbeef;
  let low = 0x41c6ce57;
  for (const letter of text) {
    const code = letter.codePointAt(0) ?? 0;
    high = Math.imul(high ^ code, 2654435761);
    low = Math.imul(low ^ code, 1597334677);
  }
  high = Math.imul(high ^ (high >>> 16), 2246822507) ^ Math.imul(low ^ (low >>> 13), 3266489909);
  low = Math.imul(low ^ (low >>> 16), 2246822507) ^ Math.imul(high ^ (high >>> 13), 3266489909);
  return (4294967296 * (2097151 & low) + (high >>> 0)).toString(36);
}
