import { useRef, useState, type ReactNode } from 'react';
import { animationByName, lessonById, levelOfLesson } from '../content/index.ts';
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
import { sceneOf } from '../worlds/index.ts';
import { AnimationPlayer } from './AnimationPlayer.tsx';
import { PlayerPlace } from './bottom-bar.tsx';
import { Diagram } from './Diagram.tsx';
import { GuessAnswer, GuessOptions } from './Guess.tsx';
import { Part } from './Part.tsx';
import { ScreenBar } from './ScreenBar.tsx';
import { SceneStage } from './scene/SceneStage.tsx';
import { classes } from './style.ts';
import { VoiceBox } from './VoiceBox.tsx';

/** Under the title: which lesson this is, and what it adds to the world of the path. */
function Place({ lesson, hasName }: { lesson: Lesson; hasName?: boolean }) {
  const level = levelOfLesson(lesson.id);
  const place = level.lessons.findIndex(({ id }) => id === lesson.id);
  return (
    <p className="lesson-place">
      Level {level.number}, lesson {place + 1} of {level.lessons.length}
      {hasName && `: ${lesson.name}`}
    </p>
  );
}

/** The first step of the lesson's own scene, standing still. A lesson without a scene has no picture. */
function LessonPicture({ lesson }: { lesson: Lesson }) {
  const root = useRef<HTMLDivElement>(null);
  const animation = lesson.animation ? animationByName(lesson.animation) : undefined;
  const scene = animation && sceneOf(animation);
  if (!scene) return null;
  return (
    <div className="lesson-picture" aria-hidden="true">
      <SceneStage animation={animation} scene={scene} frame={0} isSettled root={root} />
    </div>
  );
}

interface PageProps {
  lesson: Lesson;
  title: ReactNode;
  /** The title isn't the name of the lesson, so that stands below it. */
  hasName?: boolean;
  children: ReactNode;
}
/** A page of text. If the lesson has a picture, that stands beside it, or above it on a phone. */
const Page = ({ lesson, title, hasName, children }: PageProps) => (
  <div className="lesson-page">
    <LessonPicture lesson={lesson} />
    <div className="lesson-title">
      {title}
      <Place lesson={lesson} hasName={hasName} />
    </div>
    <div className="lesson-text">{children}</div>
  </div>
);

const Title = ({ text }: { text: string }) => <h2 ref={speaks(text)}>{text}</h2>;

function OpeningQuestion({ lesson, opening }: { lesson: Lesson; opening: Guess }) {
  return (
    <Page lesson={lesson} title={<Title text={lesson.name} />}>
      <Part title="Take a guess" text={opening.question} />
      <GuessOptions guess={opening} onAnswer={(answer) => answerGuess(openingKey(lesson.id), opening, answer)} />
    </Page>
  );
}

function InShort({ lesson }: { lesson: Lesson }) {
  const isAsked = useSession((session) => isOpeningAsked(session));
  const answer = useSession(({ guesses }) => guesses[openingKey(lesson.id)]);
  const { name, opening, summary, example } = lesson;
  if (opening && isAsked) return <OpeningQuestion lesson={lesson} opening={opening} />;
  const isAnswered = opening !== undefined && answer !== undefined;
  // The voice said the name with the question
  const title = <h2 ref={isAnswered ? undefined : speaks(name)}>{name}</h2>;
  return (
    <Page lesson={lesson} title={title}>
      {isAnswered && (
        <>
          <p className="text">{opening.question}</p>
          <GuessAnswer guess={opening} answer={answer} />
        </>
      )}
      <Part title="In short" text={summary} />
      <Part title="An everyday example" text={example} />
    </Page>
  );
}

const HowItWorks = ({ lesson }: { lesson: Lesson }) => (
  <div className="lesson-how">
    <div className="lesson-title">
      <h2>{lesson.name}</h2>
      <Place lesson={lesson} />
    </div>
    <h3 className="steps-title" ref={speaks('How it works')}>
      How it works
    </h3>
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
  </div>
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
    <Page lesson={lesson} title={<Title text={headings.title} />} hasName>
      <Part title={headings.good} text={lesson.useWhen} />
      <Part title={headings.bad} text={lesson.avoidWhen} />
      <Part title={headings.cost} text={lesson.cost} />
    </Page>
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

const ABOUT_LEVEL_QUIZ = 'The quiz has 10 questions on the five lessons you just read. It takes about 5 minutes.';

function TheEnd({ lesson }: { lesson: Lesson }) {
  const progress = useProgress();
  const level = levelOfLesson(lesson.id);
  const unread = unreadLessons(progress, level);
  const next = `Next: ${lessonById(lessonAfter(lesson.id)).name}`;
  const ending = `You’ve reached the end of level ${level.number}`;
  const { whyItMatters, interviewLine } = lesson;
  return (
    <Page lesson={lesson} title={<Title text={whyItMatters ? 'Why it matters' : 'Say it in the interview'} />} hasName>
      <p className="interview-line" ref={speaks(whyItMatters ?? interviewLine ?? '')}>
        {whyItMatters ?? `“${interviewLine}”`}
      </p>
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
    </Page>
  );
}

const SCREENS: (({ lesson }: { lesson: Lesson }) => ReactNode)[] = [InShort, HowItWorks, WhenToUseIt, TheEnd];

function PageNumber({ page }: { page: number }) {
  return (
    <span className="page-number">
      <button
        className={classes('page-back', page === 1 && 'is-first')}
        type="button"
        aria-label="Back"
        onClick={() => moveInLesson(-1)}
        {...shortcut('ArrowLeft')}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      Page {page} of {SCREENS.length}
    </span>
  );
}

export function LessonScreen({ place }: { place: LessonPlace }) {
  const lesson = lessonById(place.lesson);
  const level = levelOfLesson(place.lesson);
  const isLast = place.screen === LAST_LESSON_SCREEN;
  const Screen = SCREENS[place.screen];
  const isAsked = useSession((session) => isOpeningAsked(session));
  const [playerPlace, setPlayerPlace] = useState<HTMLElement | null>(null);
  const nextLabel = !isLast
    ? isAsked
      ? 'Skip the question'
      : 'Next'
    : isEndOfLevel(level, lesson.id)
      ? `Take the level ${level.number} quiz`
      : 'Next lesson';
  return (
    <>
      <ScreenBar hasVoice={false}>
        <PageNumber page={place.screen + 1} />
      </ScreenBar>
      <div className="lesson">
        <PlayerPlace value={playerPlace}>
          <Screen lesson={lesson} />
        </PlayerPlace>
      </div>
      <div className="action-bar is-lesson">
        <VoiceBox />
        <div className="player-place" ref={setPlayerPlace} />
        <div className="next-buttons">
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
