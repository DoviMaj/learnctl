import { Fragment } from 'react';
import { animationByName } from '../content/index.ts';
import type { Question } from '../content/types.ts';
import { answerGiven, filledSentence, headingOf, type OpenQuestion } from '../quiz/question.ts';
import type { Quiz } from '../quiz/quiz.ts';
import { continueQuiz } from '../session.ts';
import { speaks } from '../voice/lines.ts';
import { AnimationPlayer } from './AnimationPlayer.tsx';
import { Deeper } from './Deeper.tsx';
import { QuizFrame } from './QuizScreen.tsx';
import { classes } from './style.ts';
import { useSecondTap } from './useSecondTap.ts';

const CHECK = 'M8 12.3l2.8 2.8L16 9.5';
const EXCLAMATION = 'M12 7.5v5.5M12 16.2v.1';

function Verdict({ open }: { open: OpenQuestion }) {
  const { isRight, question } = open;
  const title = isRight ? 'Correct' : 'Not quite';
  const wrongNote =
    question.type === 'match' ? 'Some pairs didn’t match at first.' : 'You’ll see it again at the end of the quiz.';
  const note = isRight ? 'Here’s why.' : wrongNote;
  return (
    <div className={classes('result', !isRight && 'is-missed')} ref={speaks(title, note)}>
      <div>
        <svg className="result-mark" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" />
          <path d={isRight ? CHECK : EXCLAMATION} />
        </svg>
        <b>{title}</b>
        <span>{note}</span>
      </div>
    </div>
  );
}

/** Text of an answer that the voice reads, or not where the answer is only shown again. */
type Speaks = (text: string) => ReturnType<typeof speaks> | undefined;

const OnlyAnswer = ({ text, says }: { text: string; says: Speaks }) => (
  <p ref={says(text)}>
    <b>{text}</b>
  </p>
);

/** The sentence with its words filled in. */
const FilledSentence = ({ sentence, says }: { sentence: string; says: Speaks }) => (
  <p ref={says(filledSentence(sentence))}>
    {sentence.split(/\{(.+?)\}/).map((piece, index) => (
      // Every second piece is a word that was missing
      <Fragment key={index}>{index % 2 ? <b>{piece}</b> : piece}</Fragment>
    ))}
  </p>
);

export function RightAnswer({ question, isSpoken = false }: { question: Question; isSpoken?: boolean }) {
  const says: Speaks = (text) => (isSpoken ? speaks(text) : undefined);
  switch (question.type) {
    case 'choice':
      return <OnlyAnswer text={question.right} says={says} />;
    case 'true-false':
      return <OnlyAnswer text={question.isTrue ? 'True' : 'False'} says={says} />;
    case 'type':
      return <OnlyAnswer text={question.accepted[0]} says={says} />;
    case 'fill':
      return <FilledSentence sentence={question.sentence} says={says} />;
    case 'order':
      return (
        <ol>
          {question.steps.map((step) => (
            <li key={step} ref={says(step)}>
              {step}
            </li>
          ))}
        </ol>
      );
    case 'match':
      return (
        <ul>
          {question.pairs.map(([left, right]) => (
            <li key={left} ref={says(`${left}: ${right}`)}>
              {left}: <b>{right}</b>
            </li>
          ))}
        </ul>
      );
    case 'pick':
      return (
        <ul>
          {question.right.map((answer) => (
            <li key={answer} ref={says(answer)}>
              <b>{answer}</b>
            </li>
          ))}
        </ul>
      );
  }
}

function YourAnswer({ open }: { open: OpenQuestion }) {
  const answers = answerGiven(open);
  if (open.isRight || answers.length === 0) return null;
  // What someone typed has no recording
  const recorded = open.question.type === 'type' ? [] : answers;
  if (open.question.type === 'order') {
    return (
      <div className="your-answer" ref={speaks('You answered:', ...recorded)}>
        You answered:
        <ol>
          {answers.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    );
  }
  return (
    <p className="your-answer" ref={speaks('You answered:', ...recorded)}>
      You answered: {answers.join(', ')}
    </p>
  );
}

export function Explanation({ quiz, open }: { quiz: Quiz; open: OpenQuestion }) {
  const { question } = open;
  const isSecondTap = useSecondTap();
  return (
    <QuizFrame
      quiz={quiz}
      className="explanation"
      keyNote="Press Enter to continue"
      mainLabel="Continue"
      onMain={() => {
        if (!isSecondTap()) continueQuiz();
      }}
    >
      <Verdict open={open} />
      <h2>{headingOf(question)}</h2>
      <p className="text">{question.setup}</p>
      <YourAnswer open={open} />
      <div className="short-answer">
        <h3 ref={speaks('Short answer')}>Short answer</h3>
        <RightAnswer question={question} isSpoken />
        <p ref={speaks(question.why)}>{question.why}</p>
      </div>
      {question.animation && (
        <div className="watch">
          <h3>Watch it</h3>
          {question.animationNote && <p>{question.animationNote}</p>}
          <AnimationPlayer animation={animationByName(question.animation)} />
        </div>
      )}
      <Deeper paragraphs={question.deeper} isSpoken />
    </QuizFrame>
  );
}
