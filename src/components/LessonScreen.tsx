import { useRef, useState, type ReactNode } from 'react';
import { animationByName, lessonById, levelOfLesson } from '../content/index.ts';
import type { Animation, Lesson } from '../content/types.ts';
import { useProgress } from '../progress/progress.ts';
import { unreadLessons } from '../progress/status.ts';
import {
  LAST_LESSON_SCREEN,
  isEndOfLevel,
  lessonAfter,
  moveInLesson,
  openLesson,
  openLessonPage,
  resumeQuiz,
  type LessonPlace,
} from '../session.ts';
import { shortcut, silentShortcut } from '../shortcuts.ts';
import { speaks, speaksWithoutNarration } from '../voice/lines.ts';
import { sceneOf } from '../worlds/index.ts';
import { AnimationPlayer } from './AnimationPlayer.tsx';
import { PlayerPlace } from './bottom-bar.tsx';
import { Diagram } from './Diagram.tsx';
import { Part } from './Part.tsx';
import { ProgressPages } from './ProgressPieces.tsx';
import { ScreenBar } from './ScreenBar.tsx';
import { SceneStage } from './scene/SceneStage.tsx';
import { isStory, StoryPlayer } from './story/StoryPlayer.tsx';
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

/** A moment of the lesson's own scene, standing still: the one that raises the question. A lesson without a scene has no picture. */
function LessonPicture({ lesson }: { lesson: Lesson }) {
  const root = useRef<HTMLDivElement>(null);
  const animation = lesson.animation ? animationByName(lesson.animation) : undefined;
  const scene = animation && sceneOf(animation);
  if (!scene) return null;
  const still = scene.still ?? { frame: 0, isSettled: true };
  return (
    <div className="lesson-picture" aria-hidden="true">
      <SceneStage animation={animation} scene={scene} {...still} root={root} />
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

const InShort = ({ lesson }: { lesson: Lesson }) => (
  <Page lesson={lesson} title={<Title text={lesson.name} />}>
    <Part title="In short" text={lesson.summary} />
    <Part title="An everyday example" text={lesson.example} />
  </Page>
);

const LessonAnimation = ({ animation }: { animation: Animation }) =>
  isStory(animation) ? <StoryPlayer animation={animation} /> : <AnimationPlayer animation={animation} />;

const Steps = ({ lesson: { steps, stepsInAnimation } }: { lesson: Lesson }) => (
  <ol className="steps">
    {steps.map((step, index) => (
      <li key={step} ref={stepsInAnimation?.includes(index) ? speaksWithoutNarration(step) : speaks(step)}>
        {step}
      </li>
    ))}
  </ol>
);

const DETAILS = 'In more detail';
/** What follows an animation. The voice only says its heading if it reads something below it. */
function Details({ lesson }: { lesson: Lesson }) {
  const isAllSaid = lesson.steps.every((_, index) => lesson.stepsInAnimation?.includes(index));
  return (
    <div className="lesson-details">
      <h3 ref={isAllSaid ? speaksWithoutNarration(DETAILS) : speaks(DETAILS)}>{DETAILS}</h3>
      <Steps lesson={lesson} />
    </div>
  );
}

const HowItWorks = ({ lesson }: { lesson: Lesson }) => (
  <div className="lesson-how">
    <div className="lesson-title">
      <h2>{lesson.name}</h2>
      <Place lesson={lesson} />
    </div>
    <h3 className="steps-title">
      <span ref={speaks('How it works')}>How it works</span>
    </h3>
    {lesson.animation ? (
      <>
        <LessonAnimation animation={animationByName(lesson.animation)} />
        <Details lesson={lesson} />
      </>
    ) : (
      <>
        <Diagram text={lesson.diagram} />
        <Steps lesson={lesson} />
      </>
    )}
  </div>
);

const WhenToUseIt = ({ lesson }: { lesson: Lesson }) => (
  <Page lesson={lesson} title={<Title text="When to use it" />} hasName>
    <Part title="Use it" text={lesson.useWhen} />
    <Part title="Avoid it" text={lesson.avoidWhen} />
    <Part title="What it costs" text={lesson.cost} />
  </Page>
);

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
  return (
    <Page lesson={lesson} title={<Title text="Remember" />} hasName>
      <p className="remember" ref={speaks(lesson.remember)}>
        {lesson.remember}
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

function PageProgress({ screen }: { screen: number }) {
  return (
    <>
      <span className="page-number only-heard">
        Page {screen + 1} of {SCREENS.length}
      </span>
      <ProgressPages page={screen} count={SCREENS.length} onOpen={openLessonPage} />
    </>
  );
}

const PreviousButton = () => (
  <button
    className="previous-button"
    type="button"
    aria-label="Previous page"
    title="Previous page"
    onClick={() => moveInLesson(-1)}
    {...shortcut('ArrowLeft')}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" />
    </svg>
    <span className="on-wide">Previous</span>
  </button>
);

export function LessonScreen({ place }: { place: LessonPlace }) {
  const lesson = lessonById(place.lesson);
  const level = levelOfLesson(place.lesson);
  const isLast = place.screen === LAST_LESSON_SCREEN;
  const Screen = SCREENS[place.screen];
  const [playerPlace, setPlayerPlace] = useState<HTMLElement | null>(null);
  const nextLabel = !isLast
    ? 'Next'
    : isEndOfLevel(level, lesson.id)
      ? `Take the level ${level.number} quiz`
      : 'Next lesson';
  return (
    <>
      <ScreenBar closes="lesson" progress={<PageProgress screen={place.screen} />} hasVoice={false} />
      <div className="lesson">
        <PlayerPlace value={playerPlace}>
          <Screen lesson={lesson} />
        </PlayerPlace>
      </div>
      <div className="action-bar is-lesson">
        <VoiceBox />
        <div className="player-place" ref={setPlayerPlace} />
        <div className="next-buttons">
          {place.screen > 0 && <PreviousButton />}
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
              onClick={() => moveInLesson(1)}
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
