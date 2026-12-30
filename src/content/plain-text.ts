import type { RichText } from './types.ts';

/** Without the marks for bold and code, as it is read aloud. */
export const plainText = (text: RichText) => text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`(.+?)`/g, '$1');
