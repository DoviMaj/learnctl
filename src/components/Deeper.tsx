import type { RichText as Text } from '../content/types.ts';
import { plainText } from '../content/plain-text.ts';
import { speaks } from '../voice/lines.ts';
import { RichText } from './RichText.tsx';

export function Deeper({ paragraphs, isSpoken = false }: { paragraphs: Text[]; isSpoken?: boolean }) {
  return (
    <section className="deeper">
      <h3 ref={isSpoken ? speaks('Go deeper') : undefined}>Go deeper</h3>
      {paragraphs.map((paragraph) => (
        <p key={paragraph} ref={isSpoken ? speaks(plainText(paragraph)) : undefined}>
          <RichText text={paragraph} />
        </p>
      ))}
    </section>
  );
}
