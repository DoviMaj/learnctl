import { Fragment, useEffect, useLayoutEffect, useRef } from 'react';
import { lessonOfQuestion } from '../content/index.ts';
import { asSentence } from '../content/plain-text.ts';
import type { Question } from '../content/types.ts';
import { animate } from '../motion/motion.ts';
import {
  TYPE_NAMES,
  answersAtOnce,
  blanksOf,
  canCheck,
  headingOf,
  textAroundBlanks,
  type OpenQuestion,
} from '../quiz/question.ts';
import { isRepeat, type Quiz } from '../quiz/quiz.ts';
import { checkAnswer, pick, typeAnswer, unpick } from '../session.ts';
import { shortcut, silentShortcut } from '../shortcuts.ts';
import { speaks } from '../voice/lines.ts';
import { QuizFrame } from './QuizScreen.tsx';
import { classes } from './style.ts';
import { useSecondTap } from './useSecondTap.ts';

const KEY_NOTES: Record<Question['type'], string> = {
  choice: 'Press 1, 2 or 3',
  'true-false': 'Press 1 or 2',
  pick: 'Press the numbers, then Enter',
  fill: 'Press the numbers. Backspace removes one',
  order: 'Press the numbers. Backspace removes one',
  type: 'Type it, then press Enter',
  match: 'Tap one on each side',
};

/** The tenth option has the key 0. */
const keyOfOption = (position: number) => String((position + 1) % 10);

function Choices({ open }: { open: OpenQuestion }) {
  const isTrueFalse = open.question.type === 'true-false';
  const isAtOnce = answersAtOnce(open.question);
  return (
    <div className="options">
      {open.options.map(({ text }, position) => {
        const isPicked = open.picked.includes(position);
        return (
          <button
            key={text}
            ref={isTrueFalse ? speaks(text) : speaks(`Option ${position + 1}:`, text)}
            className={classes('option', isPicked && 'is-selected')}
            type="button"
            aria-pressed={isAtOnce ? undefined : isPicked}
            data-option={position}
            data-answers={isAtOnce || undefined}
            onClick={() => pick(position)}
            {...silentShortcut(keyOfOption(position))}
          >
            <kbd>{position + 1}</kbd>
            <span>{text}</span>
          </button>
        );
      })}
    </div>
  );
}

function Pairs({ open }: { open: OpenQuestion }) {
  const { options, picked, matched, mismatch } = open;
  const textsOn = (side: 'left' | 'right') => options.filter((option) => option.side === side).map(({ text }) => text);
  return (
    <div
      className="options pairs"
      ref={speaks('On the left:', ...textsOn('left'), 'On the right:', ...textsOn('right'))}
    >
      {options.map(({ text, side, pair }, position) => (
        <button
          key={`${side} ${pair}`}
          className={classes(
            'option',
            picked.includes(position) && 'is-selected',
            matched.includes(position) && 'is-right is-matched',
            mismatch.includes(position) && 'is-wrong shake',
          )}
          type="button"
          aria-pressed={picked.includes(position)}
          disabled={matched.includes(position)}
          data-option={position}
          onClick={() => pick(position)}
          {...shortcut(keyOfOption(position))}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/** Lets a word fly from where it was to its new place after the next render. */
function useFlight() {
  const root = useRef<HTMLDivElement>(null);
  const flight = useRef<{ from: DOMRect; to: string } | null>(null);
  useLayoutEffect(() => {
    if (!flight.current) return;
    const { from, to } = flight.current;
    flight.current = null;
    const element = root.current?.querySelector(to);
    if (!element) return;
    const { left, top } = element.getBoundingClientRect();
    const start = { transform: `translate(${from.left - left}px, ${from.top - top}px)`, opacity: 0.9 };
    animate(element, [start, { transform: 'none', opacity: 1 }], 460);
  });
  const fly = (from: Element, to: string) => {
    flight.current = { from: from.getBoundingClientRect(), to };
  };
  return { root, fly };
}

function WordBank({ open, onPick }: { open: OpenQuestion; onPick: (position: number, button: Element) => void }) {
  const isOrder = open.question.type === 'order';
  const isAtOnce = answersAtOnce(open.question);
  const texts = open.options.map(({ text }) => text);
  return (
    <div className="word-bank" ref={speaks(isOrder ? 'The steps are:' : 'Your words are:', ...texts)}>
      {texts.map((text, position) => {
        const isUsed = open.picked.includes(position);
        return (
          <button
            key={text}
            className={classes('word', isUsed && 'is-used')}
            type="button"
            hidden={isOrder && isUsed}
            data-option={position}
            data-answers={isAtOnce || undefined}
            onClick={({ currentTarget }) => {
              if (!isUsed) onPick(position, currentTarget);
            }}
            {...shortcut(keyOfOption(position))}
          >
            {text}
          </button>
        );
      })}
    </div>
  );
}

const lastPlace = (open: OpenQuestion) => open.picked.findLastIndex((position) => position != null);
const placeSelector = (place: number) => `[data-place="${place}"]`;
const wordSelector = (position: number | null) => `.word-bank [data-option="${position}"]`;

function Sentence({ open, sentence }: { open: OpenQuestion; sentence: string }) {
  const { root, fly } = useFlight();
  const blanks = blanksOf(sentence);
  const pieces = textAroundBlanks(sentence);
  const last = lastPlace(open);
  return (
    <div ref={root}>
      <p className="sentence" ref={speaks(pieces.join(' blank '))}>
        {pieces.map((piece, place) => {
          const position = open.picked[place] ?? null;
          return (
            <Fragment key={place}>
              {piece}
              {place < blanks.length && (
                <button
                  className="blank"
                  type="button"
                  data-place={place}
                  aria-label={
                    position == null ? `Blank ${place + 1}` : `Blank ${place + 1}: ${open.options[position].text}`
                  }
                  onClick={({ currentTarget }) => {
                    fly(currentTarget, wordSelector(position));
                    unpick(place);
                  }}
                  {...(place === last ? silentShortcut('Backspace') : {})}
                >
                  {position != null && open.options[position].text}
                </button>
              )}
            </Fragment>
          );
        })}
      </p>
      <WordBank
        open={open}
        onPick={(position, button) => {
          const place = blanks.findIndex((_, index) => open.picked[index] == null);
          fly(button, placeSelector(place));
          pick(position);
        }}
      />
    </div>
  );
}

function Steps({ open }: { open: OpenQuestion }) {
  const { root, fly } = useFlight();
  const last = lastPlace(open);
  return (
    <div ref={root}>
      <ol className="order-slots">
        {open.options.map((_, place) => {
          const position = open.picked[place];
          return (
            <li key={place}>
              <span>{place + 1}</span>
              {position == null ? (
                <i />
              ) : (
                <button
                  type="button"
                  data-place={place}
                  onClick={({ currentTarget }) => {
                    fly(currentTarget, wordSelector(position));
                    unpick(place);
                  }}
                  {...(place === last ? silentShortcut('Backspace') : {})}
                >
                  {open.options[position].text}
                </button>
              )}
            </li>
          );
        })}
      </ol>
      <WordBank
        open={open}
        onPick={(position, button) => {
          fly(button, placeSelector(open.picked.length));
          pick(position);
        }}
      />
    </div>
  );
}

// On a phone the keyboard would cover the question
const hasKeyboard = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

function TypedAnswer({ open }: { open: OpenQuestion }) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (hasKeyboard()) input.current?.focus({ preventScroll: true });
  }, []);
  return (
    <input
      ref={input}
      id="answer"
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      aria-label="Your answer"
      placeholder="Type the term"
      value={open.typed}
      onChange={({ target }) => typeAnswer(target.value)}
    />
  );
}

function AnswerForm({ open }: { open: OpenQuestion }) {
  const { question } = open;
  if (question.type === 'fill') return <Sentence open={open} sentence={question.sentence} />;
  if (question.type === 'order') return <Steps open={open} />;
  if (question.type === 'match') return <Pairs open={open} />;
  if (question.type === 'type') return <TypedAnswer open={open} />;
  return <Choices open={open} />;
}

export function QuestionForm({ quiz, open }: { quiz: Quiz; open: OpenQuestion }) {
  const { question } = open;
  const lesson = lessonOfQuestion(question.id).name;
  const again = isRepeat(quiz) ? 'Try this one again' : '';
  const typeName = TYPE_NAMES[question.type];
  const heading = headingOf(question);
  const isAtOnce = answersAtOnce(question);
  const isSecondTap = useSecondTap();
  return (
    <QuizFrame
      quiz={quiz}
      keyNote={isAtOnce && question.type === 'fill' ? 'Press a number' : KEY_NOTES[question.type]}
      mainLabel={isAtOnce ? undefined : 'Check'}
      isMainDisabled={!canCheck(open)}
      onMain={checkAnswer}
    >
      <p className="kicker" ref={speaks(lesson, again, typeName)}>
        {asSentence(lesson)} {again && `${again}. `}
        {typeName}
      </p>
      <h2 ref={speaks(heading)}>{heading}</h2>
      <p className="text" ref={speaks(question.setup)}>
        {question.setup}
      </p>
      <div
        onClickCapture={(event) => {
          if (isSecondTap()) event.stopPropagation();
        }}
      >
        <AnswerForm open={open} />
      </div>
    </QuizFrame>
  );
}
