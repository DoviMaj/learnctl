// Runs in the page of app.test.ts and gives it the app's own functions. The real app never loads this file.
import * as content from '../../src/content/index.ts';
import type { OpenQuestion } from '../../src/quiz/question.ts';
import type { QuizKind } from '../../src/quiz/quiz.ts';
import { useSession } from '../../src/session.ts';
import * as session from '../../src/session.ts';
import { linesOnScreen } from '../../src/voice/lines.ts';
import { currentLine, useReader } from '../../src/voice/reader.ts';
import { isPlayingRecording } from '../../src/voice/recording-player.ts';
import { clipOf, useVoices } from '../../src/voice/voices.ts';

const wasDrawn = () => new Promise((resolve) => setTimeout(resolve));

const inside = {
  content,
  session,
  voice: () => useVoices.getState().current?.id,
  isReady: () => useVoices.getState().recordings !== null,
  currentLine,
  isReading: () => useReader.getState().isReading && isPlayingRecording(),
  question: () => useSession.getState().question as OpenQuestion,

  async spokenParts() {
    await wasDrawn();
    return [true, false].flatMap((isNarrated) => linesOnScreen({ isNarrated })).flatMap(({ parts }) => parts);
  },
  hasClip: (part: string) => clipOf(part) !== undefined,

  showLesson: (lesson: number, screen: number) =>
    useSession.setState({ view: 'lesson', place: { lesson, screen, isFromQuiz: false }, waitingQuiz: null }),

  /** A quiz with only this question. */
  ask(id: string) {
    session.startQuiz({ kind: 'mixed' });
    const { quiz } = useSession.getState();
    if (quiz) useSession.setState({ waitingQuiz: { ...quiz, questions: [id], count: 1, position: 0 }, view: 'start' });
    session.resumeQuiz();
  },
  /** Answers the open question, right or wrong. */
  answer(isRight: boolean) {
    const open = inside.question();
    const { question } = open;
    if (question.type === 'type') session.typeAnswer(isRight ? question.accepted[0] : 'something else');
    for (const position of inside.positions(open, isRight)) session.pick(position);
    session.checkAnswer();
  },
  positions({ question, options }: OpenQuestion, isRight: boolean): number[] {
    const placeOf = (text: string) => options.findIndex((option) => option.text === text);
    const all = options.map((_, index) => index);
    if (question.type === 'match') {
      const pairOf = (pair: number) => all.filter((index) => options[index].pair === pair);
      const left = all.filter((index) => options[index].side === 'left');
      const other = all.find(
        (index) => options[index].side === 'right' && options[index].pair !== options[left[0]].pair,
      );
      const mistakes = isRight ? [] : [left[0], other ?? 0, left[0], other ?? 0];
      return [...mistakes, ...question.pairs.flatMap((_, pair) => pairOf(pair))];
    }
    const right: number[] = {
      choice: () => (question.type === 'choice' ? [placeOf(question.right)] : []),
      'true-false': () => (question.type === 'true-false' ? [question.isTrue ? 0 : 1] : []),
      pick: () => (question.type === 'pick' ? question.right.map(placeOf) : []),
      order: () => (question.type === 'order' ? question.steps.map(placeOf) : []),
      fill: () =>
        question.type === 'fill' ? [...question.sentence.matchAll(/\{(.+?)\}/g)].map(([, word]) => placeOf(word)) : [],
      type: () => [],
    }[question.type]();
    if (isRight) return right;
    if (question.type === 'order') return right.toReversed();
    if (question.type === 'fill') return all.filter((index) => index !== right[0]).slice(0, right.length);
    return [all.find((index) => !right.includes(index)) ?? 0];
  },
  /** The result of a quiz with this many mistakes. */
  finish(about: QuizKind, mistakes: number) {
    session.startQuiz(about);
    const { quiz } = useSession.getState();
    if (!quiz) return;
    const missed = quiz.questions.slice(0, mistakes);
    useSession.setState({ quiz: { ...quiz, missed, position: quiz.questions.length } });
    session.continueQuiz();
  },
};

declare global {
  interface Window {
    inside: typeof inside;
  }
}
window.inside = inside;
