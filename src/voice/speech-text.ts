// The page and tools/sentences.ts both use these, so a sentence on the screen finds its recording.
// A change here changes the keys: record the voices again afterwards.

// Voices say "99.9%", "SLI" and ">=" right by themselves. These are the ones they get wrong or leave out.
const sayPath = (path: string) => path.replaceAll('/', ' ').trim();
const sayAddress = (host: string, path = '') => `${host.replaceAll('.', ' dot ')}${path.replaceAll('/', ' slash ')}`;

const sayCode = (text: string) =>
  text
    .replace(/https?:\/\/([\w-]+(?:\.[\w-]+)+)((?:\/[\w-]+)*)/g, (_, host: string, path: string) =>
      sayAddress(host, path),
    )
    .replace(/\.\.\//g, 'dot dot slash')
    .replace(/(?<![\w./])\/\w+(?:\/\w+)*/g, sayPath)
    .replace(/\b([a-z]+):(\d)/g, '$1 $2')
    // Answers of a server: 404 is "4 oh 4", and 4xx is "4 X X"
    .replace(/(?<![\w.,$/:-])([345])0([1-9])(?![\w%]|[.,]\d)/g, '$1 oh $2')
    .replace(/\b([1-5])xx\b/g, '$1 X X')
    .replace(/\bDESC\b/g, 'descending')
    .replace(/\bASC\b/g, 'ascending')
    .replace(/(^| )<(?= |$)/g, '$1less than');

const sayDigits = (digits: string) => [...digits].join(' ');

// Computer science: bits are read one by one, and O(1) is "O of 1"
const sayMath = (text: string) =>
  text
    .replace(/\b[01]{4}(?: [01]{4})+\b/g, (bits) => sayDigits(bits.replaceAll(' ', '')))
    .replace(/\bO\(([^)]+)\)/g, 'O of $1')
    .replace(/n²/g, 'n squared')
    .replace(/\bU\+([0-9A-F]{4,6})\b/g, (_, number: string) => `U plus ${sayDigits(number)}`);

/** The sentence as it should be said. */
export function spokenText(text: string) {
  const spoken = sayMath(sayCode(text))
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
