// Signs that stand upright as solid pieces. The lines are on a square of 24.
interface Sign {
  path: string;
  thickness?: number;
  isFilled?: boolean;
  mark?: string;
}
const CIRCLE = 'M12 21.5A9.5 9.5 0 1 0 12 2.5A9.5 9.5 0 0 0 12 21.5Z';

export const SIGNS = {
  question: { path: 'M7 8C7 1.5 17 1.5 17 8C17 12 12 11.5 12 15.5M12 20.8V21', thickness: 3.6 },
  /** Two of them, for a question that is harder. */
  questions: {
    path: 'M2.5 8C2.5 3 10 3 10 8C10 11.5 6.3 11 6.3 14.5M6.3 19.5V19.7M14 8C14 3 21.5 3 21.5 8C21.5 11.5 17.8 11 17.8 14.5M17.8 19.5V19.7',
    thickness: 3.2,
  },
  check: { path: 'M4 13L10 19.5L20.5 5', thickness: 3.8 },
  cross: { path: 'M5.5 6L18.5 20M18.5 6L5.5 20', thickness: 3.8 },
  repeat: { path: 'M19.5 7.5A9 9 0 1 0 21 13.5M20.5 2V8H14.5', thickness: 2.6 },
  turn: { path: 'M4 21V13Q4 8 9 8H20M14.5 2.5L20 8L14.5 13.5', thickness: 2.8 },
  hash: { path: 'M9 3L7 21M17 3L15 21M3.5 8.5H20.5M3 15.5H20', thickness: 2.4 },
  code: { path: 'M7 6.5L2 12.5L7 18.5M17 6.5L22 12.5L17 18.5M14 4L10 21', thickness: 2.4 },
  download: { path: 'M12 2.5V14.5M6 9L12 15L18 9M3.5 17V21H20.5V17', thickness: 2.8 },
  key: {
    path: 'M7.5 13A5 5 0 1 0 7.5 3A5 5 0 0 0 7.5 13ZM11 11.5L20.5 21M15 15.5L18 12.5M18.5 19L21.5 16',
    thickness: 2.4,
  },
  link: {
    path: 'M10.5 8H7A4.7 4.7 0 0 0 7 17.4H10.5M13.5 8H17A4.7 4.7 0 0 1 17 17.4H13.5M8.5 12.7H15.5',
    thickness: 2.4,
  },
  broken: {
    path: 'M8.5 9H6.5A4.7 4.7 0 0 0 6.5 18.4H8.5M15.5 9H17.5A4.7 4.7 0 0 1 17.5 18.4H15.5M12 7V2.5M7.5 6L5 3M16.5 6L19 3',
    thickness: 2.4,
  },
  split: { path: 'M12 22V14L4.5 5M12 14L19.5 5M3.5 10.5V4H10M14 4H20.5V10.5', thickness: 2.4 },
  wrench: {
    path: 'M21 18.5L12.5 10A5.8 5.8 0 0 0 5.5 3L8.5 6.5L6.5 8.5L3 5.5A5.8 5.8 0 0 0 10 12.5L18.5 21Z',
    thickness: 1.2,
    isFilled: true,
  },
  magnifier: { path: 'M10 17A7 7 0 1 0 10 3A7 7 0 0 0 10 17ZM15 15L21.5 21.5', thickness: 2.8 },
  basket: { path: 'M1.5 3.5H4.5L8 15.5H18L21.5 6.5H5.5M9 20.5V20.6M17 20.5V20.6', thickness: 2.4 },
  pencil: { path: 'M20.5 21L19 15.5L7 3.5L3.5 7L15.5 19Z', thickness: 1.4, isFilled: true, mark: 'M10 6.5L6.5 10' },
  shield: {
    path: 'M12 2.5L20.5 5.5V12C20.5 17 17 20.5 12 22.5C7 20.5 3.5 17 3.5 12V5.5Z',
    thickness: 1.4,
    isFilled: true,
    mark: 'M8 12L11 15L16.5 9',
  },
  warning: { path: 'M12 3L22 21.5H2Z', thickness: 1.8, isFilled: true, mark: 'M12 9.5V14.5M12 18V18.1' },
  star: {
    path: 'M12 2.5L15 9L22 9.7L16.8 14.5L18.3 21.5L12 17.8L5.7 21.5L7.2 14.5L2 9.7L9 9Z',
    thickness: 1.4,
    isFilled: true,
  },
  chat: {
    path: 'M2.5 4H21.5V17H12L6.5 22V17H2.5Z',
    thickness: 1.6,
    isFilled: true,
    mark: 'M7 8.5H17M7 12.5H13',
  },
  bug: {
    path: 'M12 8A5 6 0 1 0 12 20A5 6 0 0 0 12 8ZM9 5A3 3 0 0 1 15 5L14.5 8H9.5ZM7 11L2.5 8M17 11L21.5 8M7 14.5H1.5M17 14.5H22.5M8 18L3.5 21.5M16 18L20.5 21.5',
    thickness: 1.5,
    isFilled: true,
    mark: 'M12 10V18.5',
  },
  bell: {
    path: 'M12 3C7 3 6 8 6 11.5C6 15 4 16.5 3.5 18H20.5C20 16.5 18 15 18 11.5C18 8 17 3 12 3ZM12 21.5V21.6',
    thickness: 2,
    isFilled: true,
  },
  target: {
    path: CIRCLE,
    thickness: 1.5,
    isFilled: true,
    mark: 'M12 17A5 5 0 1 0 12 7A5 5 0 0 0 12 17ZM12 12V12.1',
  },
  clock: { path: CIRCLE, thickness: 1.5, isFilled: true, mark: 'M12 6.5V12L16 14.5' },
  lock: {
    path: 'M5.5 11V8.5A6.5 6.5 0 0 1 18.5 8.5V11H15.3V8.5A3.3 3.3 0 0 0 8.7 8.5V11ZM4 11H20V21.5H4Z',
    thickness: 1.2,
    isFilled: true,
    mark: 'M12 15V18',
  },
  gear: {
    path: 'M12 18.5A6.5 6.5 0 1 0 12 5.5A6.5 6.5 0 0 0 12 18.5ZM12 5V2M12 22V19M5 12H2M22 12H19M7 7L5 5M19 19L17 17M17 7L19 5M5 19L7 17',
    thickness: 2.8,
    isFilled: true,
    mark: 'M12 14.5A2.5 2.5 0 1 0 12 9.5A2.5 2.5 0 0 0 12 14.5Z',
  },
  plug: { path: 'M8.5 9V2.5M15.5 9V2.5M5 9H19V11.5A7 7 0 0 1 5 11.5ZM12 18.5V22.5', thickness: 2, isFilled: true },
} satisfies Record<string, Sign>;
