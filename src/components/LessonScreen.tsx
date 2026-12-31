import type { ReactNode } from 'react';
import { PATHS, animationByName, lessonById, levelOfLesson } from '../content/index.ts';
import type { Guess, Lesson } from '../content/types.ts';
import { useProgress } from '../progress/progress.ts';
import { unreadLessons } from '../progress/status.ts';
import {
  LAST_LESSON_SCREEN,
  answerGuess,
  isEndOfLevel,
  isOpeningAsked,
  lessonAfter,
  moveInLesson,
  openLesson,
  openingKey,
  resumeQuiz,
  skipOpening,
  useSession,
  type LessonPlace,
} from '../session.ts';
import { shortcut, silentShortcut } from '../shortcuts.ts';
import { speaks, speaksWithoutNarration } from '../voice/lines.ts';
import { AnimationPlayer } from './AnimationPlayer.tsx';
import { Diagram } from './Diagram.tsx';
import { GuessAnswer, GuessOptions } from './Guess.tsx';
import { Part } from './Part.tsx';
import { ScreenBar } from './ScreenBar.tsx';

const Title = ({ text }: { text: string }) => <h2 ref={speaks(text)}>{text}</h2>;

function OpeningQuestion({ lesson, opening }: { lesson: Lesson; opening: Guess }) {
  return (
    <>
      <Title text={lesson.name} />
      <Part title="Take a guess" text={opening.question} />
      <GuessOptions guess={opening} onAnswer={(answer) => answerGuess(openingKey(lesson.id), opening, answer)} />
    </>
  );
}

function InShort({ lesson }: { lesson: Lesson }) {
  const isAsked = useSession((session) => isOpeningAsked(session));
  const answer = useSession(({ guesses }) => guesses[openingKey(lesson.id)]);
  const { name, opening, summary, example } = lesson;
  if (opening && isAsked) return <OpeningQuestion lesson={lesson} opening={opening} />;
  const isAnswered = opening !== undefined && answer !== undefined;
  return (
    <>
      {/* The voice said the name with the question */}
      <h2 ref={isAnswered ? undefined : speaks(name)}>{name}</h2>
      {isAnswered && (
        <>
          <p className="text">{opening.question}</p>
          <GuessAnswer guess={opening} answer={answer} />
        </>
      )}
      <Part title="In short" text={summary} />
      <Part title="An everyday example" text={example} />
    </>
  );
}

const HowItWorks = ({ lesson }: { lesson: Lesson }) => (
  <>
    <Title text="How it works" />
    {lesson.animation ? (
      <AnimationPlayer animation={animationByName(lesson.animation)} lesson={lesson} />
    ) : (
      <Diagram text={lesson.diagram} />
    )}
    <ol className="steps">
      {lesson.steps.map((step, index) => (
        <li key={step} ref={lesson.stepsInAnimation?.includes(index) ? speaksWithoutNarration(step) : speaks(step)}>
          {step}
        </li>
      ))}
    </ol>
  </>
);

const HEADINGS_FOR_A_TOOL = {
  title: 'When to use it',
  good: 'Use it',
  bad: 'Avoid it',
  cost: 'What it costs',
};
/** Nobody chooses to use negative numbers or a stack. */
const HEADINGS_FOR_AN_IDEA = {
  title: 'In your code',
  good: 'Look out for it',
  bad: 'Don’t worry about it',
  cost: 'What goes wrong',
};

function WhenToUseIt({ lesson }: { lesson: Lesson }) {
  const headings = lesson.whyItMatters ? HEADINGS_FOR_AN_IDEA : HEADINGS_FOR_A_TOOL;
  return (
    <>
      <Title text={headings.title} />
      <Part title={headings.good} text={lesson.useWhen} />
      <Part title={headings.bad} text={lesson.avoidWhen} />
      <Part title={headings.cost} text={lesson.cost} />
    </>
  );
}

function LastWords({ lesson: { name, interviewLine, whyItMatters } }: { lesson: Lesson }) {
  return (
    <>
      <Title text={whyItMatters ? 'Why it matters' : 'Say it in the interview'} />
      <div className="interview-line" ref={speaks(whyItMatters ?? interviewLine ?? '')}>
        <small>{name}</small>
        {whyItMatters ?? `“${interviewLine}”`}
      </div>
    </>
  );
}

function UnreadLessons({ lessons }: { lessons: Lesson[] }) {
  const names = lessons.map(({ name }) => name);
  const advice = `You can read ${lessons.length > 1 ? 'them' : 'it'} first or go straight to the quiz.`;
  return (
    <>
      <p className="text" ref={speaks('You haven’t read these lessons yet.', ...names, advice)}>
        You haven’t read {names.join(', ')} yet. {advice}
      </p>
      <div className="lesson-links" ref={speaks(...names)}>
        {lessons.map(({ id, name }, index) => (
          <button
            key={id}
            className="button-side"
            type="button"
            onClick={() => openLesson(id)}
            {...shortcut(String(index + 1))}
          >
            {name}
          </button>
        ))}
      </div>
    </>
  );
}

/** Not read aloud: the texts name these lessons where they matter. */
function RelatedLessons({ lessons }: { lessons: number[] }) {
  return (
    <>
      <h3>Related lessons</h3>
      <div className="lesson-links">
        {lessons.map((id) => (
          <button key={id} className="button-side" type="button" onClick={() => openLesson(id)}>
            {lessonById(id).name} ({PATHS[levelOfLesson(id).path].name})
          </button>
        ))}
      </div>
    </>
  );
}

const ABOUT_LEVEL_QUIZ = 'The quiz has 10 questions on the five lessons you just read. It takes about 5 minutes.';

function TheEnd({ lesson }: { lesson: Lesson }) {
  const progress = useProgress();
  const level = levelOfLesson(lesson.id);
  const unread = unreadLessons(progress, level);
  const next = `Next: ${lessonById(lessonAfter(lesson.id)).name}`;
  const ending = `You’ve reached the end of level ${level.number}`;
  return (
    <>
      <LastWords lesson={lesson} />
      {isEndOfLevel(level, lesson.id) ? (
        <>
          <h3 ref={speaks(ending)}>{ending}</h3>
          {unread.length > 0 ? (
            <UnreadLessons lessons={unread} />
          ) : (
            <p className="text" ref={speaks(ABOUT_LEVEL_QUIZ)}>
              {ABOUT_LEVEL_QUIZ}
            </p>
          )}
        </>
      ) : (
        <p className="text" ref={speaks(next)}>
          {next}
        </p>
      )}
      {lesson.related && <RelatedLessons lessons={lesson.related} />}
    </>
  );
}

const SCREENS: (({ lesson }: { lesson: Lesson }) => ReactNode)[] = [InShort, HowItWorks, WhenToUseIt, TheEnd];

export function LessonScreen({ place }: { place: LessonPlace }) {
  const lesson = lessonById(place.lesson);
  const level = levelOfLesson(place.lesson);
  const number = level.lessons.findIndex(({ id }) => id === lesson.id) + 1;
  const isLast = place.screen === LAST_LESSON_SCREEN;
  const Screen = SCREENS[place.screen];
  const isAsked = useSession((session) => isOpeningAsked(session));
  const nextLabel = !isLast
    ? isAsked
      ? 'Skip the question'
      : 'Next'
    : isEndOfLevel(level, lesson.id)
      ? `Take the level ${level.number} quiz`
      : 'Next lesson';
  const track = {
    label: 'Lesson progress',
    value: place.screen + 1,
    max: SCREENS.length,
    note: `${place.screen + 1} of ${SCREENS.length}`,
  };
  return (
    <>
      <div className="screen lesson">
        <ScreenBar track={track} />
        <p className="kicker">
          Level {level.number}, lesson {number} of {level.lessons.length}
          {place.screen > 0 && `: ${lesson.name}`}
        </p>
        <Screen lesson={lesson} />
      </div>
      <div className="action-bar">
        <div>
          <button className="button-side" type="button" onClick={() => moveInLesson(-1)} {...shortcut('ArrowLeft')}>
            Back
          </button>
          {place.isFromQuiz && !isLast && (
            <button
              className="button-side"
              type="button"
              onClick={() => moveInLesson(1)}
              {...silentShortcut('ArrowRight')}
            >
              Next
            </button>
          )}
          {place.isFromQuiz ? (
            <button className="button-main" type="button" onClick={resumeQuiz} {...shortcut('Enter', 'ArrowRight')}>
              Back to the quiz
            </button>
          ) : (
            <button
              className="button-main"
              type="button"
              onClick={() => (isAsked ? skipOpening() : moveInLesson(1))}
              {...shortcut('Enter', 'ArrowRight')}
            >
              {nextLabel}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
