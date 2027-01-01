import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { mediaAddress, ONLINE_MEDIA } from '../../src/voice/media.ts';

test('recordings come from this computer on localhost, and else from learnctl-media', () => {
  assert.equal(mediaAddress('voices.json', 'localhost'), '/voices/voices.json');
  assert.equal(mediaAddress('voices.json', 'learnctl.vercel.app'), `${ONLINE_MEDIA}/voices.json`);
});

test('the page online may load recordings from exactly the address it asks', () => {
  const { headers } = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
  const policy: string = headers[0].headers[0].value;
  for (const kind of ['media-src', 'connect-src']) {
    const rule = policy.split('; ').find((part) => part.startsWith(kind)) ?? '';
    assert.deepEqual(
      rule.split(' ').filter((part) => part.startsWith('http')),
      [`${ONLINE_MEDIA}/`],
    );
  }
});
