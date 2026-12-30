import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keyOf, spokenText } from '../../src/voice/speech-text.ts';

function says(cases: Record<string, string>) {
  for (const [written, spoken] of Object.entries(cases)) assert.equal(spokenText(written), spoken);
}

test('paths and addresses are said without their marks', () => {
  says({
    'GET /orders/901.': 'GET orders 901.',
    'Use /orders/901, not /getOrder.': 'Use orders 901, not getOrder.',
    'Such as /v2/orders': 'Such as v2 orders.',
    'Location: https://example.com/shoes.': 'Location: example dot com slash shoes.',
    'With ../ in it': 'With dot dot slash in it.',
    'The channel order:901': 'The channel order 901.',
  });
});

test('answers of a server are said digit by digit, and amounts are not', () => {
  says({
    'A 301 and a 302.': 'A 3 oh 1 and a 3 oh 2.',
    '404: not found': '4 oh 4: not found.',
    'A 4xx is yours, a 5xx is ours.': 'A 4 X X is yours, a 5 X X is ours.',
    '500 articles, 429 and 1,403 rows for $403 or 40.5%': '500 articles, 429 and 1,403 rows for $403 or 40.5%.',
  });
});

test('what voices already say right stays as it is', () => {
  for (const text of ['99.9% of 0.999.', 'An SLI and an LFU cache.', 'At 10:42.', 'stock >= 1.', 'I/O and HTTP/2.']) {
    assert.equal(spokenText(text), text);
  }
});

test('code words become words', () => {
  says({
    '<': 'less than.',
    'created_at < now': 'created at less than now.',
    'ASC and DESC': 'ascending and descending.',
    'N+1 with a JOIN': 'N plus one with a join.',
    '50 ms ÷ 2': '50 milliseconds divided by 2.',
  });
});

test('a key is always the same for a sentence and differs between sentences', () => {
  assert.equal(keyOf('Correct.'), keyOf('Correct.'));
  assert.notEqual(keyOf('Correct.'), keyOf('Not quite.'));
});
