import { speaks } from '../voice/lines.ts';

/** A small heading with its paragraph. */
export function Part({ title, text }: { title: string; text: string }) {
  return (
    <>
      <h3 ref={speaks(title)}>{title}</h3>
      <p className="text" ref={speaks(text)}>
        {text}
      </p>
    </>
  );
}
