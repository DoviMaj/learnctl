import type { RichText } from './types.ts';

/** Without the marks for bold and code, as it is read aloud. */
export const plainText = (text: RichText) => text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`(.+?)`/g, '$1');

/** With a full stop, unless it already ends with a mark, such as the name of a lesson that is a question. */
export const asSentence = (text: string) => (/[.?!]$/.test(text) ? text : `${text}.`);
