import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isRightGuess, optionsOf, SKIPPED, spokenGuess } from '../../src/quiz/guess.ts';

const guess = { question: 'What next?', right: 'This', wrong: ['That', 'Something else'], why: 'Because.' };

test('a guess has its options in the same order each time, and one of them is right', () => {
  assert.deepEqual(optionsOf(guess), optionsOf({ ...guess, wrong: guess.wrong.toReversed() }));
  assert.deepEqual(
    optionsOf(guess).filter((_, option) => isRightGuess(guess, option)),
    ['This'],
  );
  assert.equal(isRightGuess(guess, SKIPPED), false);
});

test('the voice says the question and names each option by its number', () => {
  const [first, second, third] = optionsOf(guess);
  assert.deepEqual(spokenGuess(guess), ['What next?', 'Option 1:', first, 'Option 2:', second, 'Option 3:', third]);
});
