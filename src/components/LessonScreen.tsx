import { useState, type ReactNode } from 'react';
import { animationByName, lessonById, levelOfLesson } from '../content/index.ts';
import type { Animation, Lesson } from '../content/types.ts';
import { LAST_LESSON_SCREEN } from '../lesson-screens.ts';
import { useProgress } from '../progress/progress.ts';
import { unreadLessons } from '../progress/status.ts';
import {
  isEndOfLevel,
  lessonAfter,
  moveInLesson,
  openLesson,
  openLessonPage,
  resumeQuiz,
  type LessonPlace,
} from '../session.ts';
import { shortcut, silentShortcut } from '../shortcuts.ts';
import { speaks } from '../voice/lines.ts';
import { AnimationPlayer } from './AnimationPlayer.tsx';
import { PlayerPlace } from './bottom-bar.tsx';
import { Diagram } from './Diagram.tsx';
import { Part } from './Part.tsx';
import { ProgressPages } from './ProgressPieces.tsx';
import { ScreenBar } from './ScreenBar.tsx';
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

interface PageProps {
  lesson: Lesson;
  title: string;
  children: ReactNode;
}
/** A page of text. Its title isn't the name of the lesson, so that stands below it. */
const Page = ({ lesson, title, children }: PageProps) => (
  <div className="lesson-page">
    <div className="lesson-title">
      <Title text={title} />
      <Place lesson={lesson} hasName />
    </div>
    <div className="lesson-text">{children}</div>
  </div>
);

const Title = ({ text }: { text: string }) => <h2 ref={speaks(text)}>{text}</h2>;

/** Page 1, on top. */
const NameAndPlace = ({ lesson }: { lesson: Lesson }) => (
  <div className="lesson-title">
    <Title text={lesson.name} />
    <Place lesson={lesson} />
  </div>
);

const HowItWorks = () => (
  <h3 className="steps-title">
    <span ref={speaks('How it works')}>How it works</span>
  </h3>
);

const Steps = ({ lesson }: { lesson: Lesson }) => (
  <ol className="steps">
    {lesson.steps.map((step) => (
      <li key={step} ref={speaks(step)}>
        {step}
      </li>
    ))}
  </ol>
);

const LessonAnimation = ({ animation }: { animation: Animation }) =>
  isStory(animation) ? <StoryPlayer animation={animation} /> : <AnimationPlayer animation={animation} />;

/** Page 1 with an animation: the only page with the drawing, and what it tells. */
const Told = ({ lesson, animation }: { lesson: Lesson; animation: string }) => (
  <div className="lesson-how is-told">
    <NameAndPlace lesson={lesson} />
    <div className="lesson-summary">
      <Part title="In short" text={lesson.summary} />
    </div>
    <HowItWorks />
    <LessonAnimation animation={animationByName(animation)} />
  </div>
);

/** Page 2 after an animation. */
const ExampleAndDetails = ({ lesson }: { lesson: Lesson }) => (
  <div className="lesson-page is-details">
    <div className="lesson-title">
      <h2>{lesson.name}</h2>
    </div>
    <div className="lesson-text">
      <Part title="An everyday example" text={lesson.example} />
      <h3 ref={speaks('In more detail')}>In more detail</h3>
      <Steps lesson={lesson} />
    </div>
  </div>
);

const SummaryAndExample = ({ lesson }: { lesson: Lesson }) => (
  <div className="lesson-page">
    <NameAndPlace lesson={lesson} />
    <div className="lesson-text">
      <Part title="In short" text={lesson.summary} />
      <Part title="An everyday example" text={lesson.example} />
    </div>
  </div>
);

const DiagramAndSteps = ({ lesson }: { lesson: Lesson }) => (
  <div className="lesson-how">
    <div className="lesson-title">
      <h2>{lesson.name}</h2>
      <Place lesson={lesson} />
    </div>
    <HowItWorks />
    <Diagram text={lesson.diagram} />
    <Steps lesson={lesson} />
  </div>
);

const FirstPage = ({ lesson }: { lesson: Lesson }) =>
  lesson.animation ? <Told lesson={lesson} animation={lesson.animation} /> : <SummaryAndExample lesson={lesson} />;
/** A diagram is small. With it, the first page would have too much and this one nearly nothing. */
const SecondPage = ({ lesson }: { lesson: Lesson }) =>
  lesson.animation ? <ExampleAndDetails lesson={lesson} /> : <DiagramAndSteps lesson={lesson} />;

const WhenToUseIt = ({ lesson }: { lesson: Lesson }) => (
  <Page lesson={lesson} title="When to use it">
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
    <Page lesson={lesson} title="Remember">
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

const SCREENS: (({ lesson }: { lesson: Lesson }) => ReactNode)[] = [FirstPage, SecondPage, WhenToUseIt, TheEnd];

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
