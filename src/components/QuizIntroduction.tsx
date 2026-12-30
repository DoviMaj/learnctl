import { Fragment } from 'react';
import { aboutBigQuiz, levelNumbers, quizTitle } from '../content/course-text.ts';
import { PATHS, bigQuizById, levelById, type BigQuiz, type CourseLevel } from '../content/index.ts';
import { useProgress } from '../progress/progress.ts';
import { isRead } from '../progress/status.ts';
import type { Quiz } from '../quiz/quiz.ts';
import { beginQuiz, openLesson } from '../session.ts';
import { shortcut } from '../shortcuts.ts';
import { speaks } from '../voice/lines.ts';
import { QuizFrame } from './QuizScreen.tsx';

const ABOUT_LEVEL_QUIZ =
  '10 questions, two for each lesson. Every answer is explained. If you miss one, it comes back at the end.';

function AboutLevel({ level }: { level: CourseLevel }) {
  const progress = useProgress();
  const title = `Level ${level.number} quiz: ${level.name}`;
  const unread = level.lessons.filter((lesson) => !isRead(progress, lesson));
  return (
    <>
      <p className="kicker">{level.section}</p>
      <h2 ref={speaks(title)}>{title}</h2>
      <p className="text" ref={speaks(ABOUT_LEVEL_QUIZ)}>
        {ABOUT_LEVEL_QUIZ}
      </p>
      <ul className="quiz-lessons">
        {level.lessons.map((lesson, index) => (
          <li key={lesson.id} ref={speaks(lesson.name)}>
            <b>{index + 1}</b>
            <span>
              {lesson.name}{' '}
              {unread.includes(lesson) && (
                <button
                  className="link-button"
                  type="button"
                  onClick={() => openLesson(lesson.id)}
                  {...shortcut(String(unread.indexOf(lesson) + 1))}
                >
                  Read it first
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function AboutBigQuiz({ quiz }: { quiz: BigQuiz }) {
  const title = quizTitle(quiz);
  const about = aboutBigQuiz(quiz);
  return (
    <>
      <p className="kicker">{quiz.isFinal ? PATHS[quiz.path].title : levelNumbers(quiz)}</p>
      <h2 ref={speaks(title)}>{title}</h2>
      <p className="text" ref={speaks(about)}>
        {about}
      </p>
      {quiz.levels.map((level) => {
        const heading = `Level ${level.number}: ${level.name}`;
        const lessons = level.lessons.map(({ name }) => name).join(', ');
        return (
          <Fragment key={level.id}>
            <h3 className="level-heading" ref={speaks(heading)}>
              {heading}
            </h3>
            <p className="text" ref={speaks(lessons)}>
              {lessons}
            </p>
          </Fragment>
        );
      })}
    </>
  );
}

export function QuizIntroduction({ quiz }: { quiz: Quiz }) {
  const { about } = quiz;
  return (
    <QuizFrame quiz={quiz} keyNote="Press Enter to start" mainLabel="Start the quiz" onMain={beginQuiz}>
      {about.kind === 'level' && <AboutLevel level={levelById(about.id)} />}
      {about.kind === 'big' && <AboutBigQuiz quiz={bigQuizById(about.id)} />}
    </QuizFrame>
  );
}
