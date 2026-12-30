import type { ReactNode } from 'react';
import { lessonById, levelOfLesson } from '../content/index.ts';
import type { Lesson } from '../content/types.ts';
import { useProgress } from '../progress/progress.ts';
import { unreadLessons } from '../progress/status.ts';
import {
  LAST_LESSON_SCREEN,
  isEndOfLevel,
  lessonAfter,
  moveInLesson,
  openLesson,
  resumeQuiz,
  type LessonPlace,
} from '../session.ts';
import { shortcut, silentShortcut } from '../shortcuts.ts';
import { speaks } from '../voice/lines.ts';
import { AnimationPlayer } from './AnimationPlayer.tsx';
import { Diagram } from './Diagram.tsx';
import { ScreenBar } from './ScreenBar.tsx';

const Title = ({ text }: { text: string }) => <h2 ref={speaks(text)}>{text}</h2>;

function Part({ title, text }: { title: string; text: string }) {
  return (
    <>
      <h3 ref={speaks(title)}>{title}</h3>
      <p className="text" ref={speaks(text)}>
        {text}
      </p>
    </>
  );
}

const InShort = ({ lesson }: { lesson: Lesson }) => (
  <>
    <Title text={lesson.name} />
    <Part title="In short" text={lesson.summary} />
    <Part title="An everyday example" text={lesson.example} />
  </>
);

const HowItWorks = ({ lesson }: { lesson: Lesson }) => (
  <>
    <Title text="How it works" />
    {lesson.animation ? <AnimationPlayer name={lesson.animation} /> : <Diagram text={lesson.diagram} />}
    <ol className="steps">
      {lesson.steps.map((step) => (
        <li key={step} ref={speaks(step)}>
          {step}
        </li>
      ))}
    </ol>
  </>
);

const WhenToUseIt = ({ lesson }: { lesson: Lesson }) => (
  <>
    <Title text="When to use it" />
    <Part title="Use it" text={lesson.useWhen} />
    <Part title="Avoid it" text={lesson.avoidWhen} />
    <Part title="What it costs" text={lesson.cost} />
  </>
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

function SayIt({ lesson }: { lesson: Lesson }) {
  const progress = useProgress();
  const level = levelOfLesson(lesson.id);
  const unread = unreadLessons(progress, level);
  const next = `Next: ${lessonById(lessonAfter(lesson.id)).name}`;
  const ending = `You’ve reached the end of level ${level.number}`;
  return (
    <>
      <Title text="Say it in the interview" />
      <div className="interview-line" ref={speaks(lesson.interviewLine)}>
        <small>{lesson.name}</small>“{lesson.interviewLine}”
      </div>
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
    </>
  );
}

const SCREENS: (({ lesson }: { lesson: Lesson }) => ReactNode)[] = [InShort, HowItWorks, WhenToUseIt, SayIt];

export function LessonScreen({ place }: { place: LessonPlace }) {
  const lesson = lessonById(place.lesson);
  const level = levelOfLesson(place.lesson);
  const number = level.lessons.findIndex(({ id }) => id === lesson.id) + 1;
  const isLast = place.screen === LAST_LESSON_SCREEN;
  const Screen = SCREENS[place.screen];
  const nextLabel = !isLast
    ? 'Next'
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
