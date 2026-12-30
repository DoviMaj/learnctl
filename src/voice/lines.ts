// What can be read aloud on the screen. A component says it next to the text it shows: <p ref={speaks(text)}>.
export interface Line {
  element: HTMLElement;
  /** Each part has its own recording, such as "Option 1:" and the option itself. */
  parts: string[];
}

const partsOf = new WeakMap<HTMLElement, string[]>();

export const speaks =
  (...parts: string[]) =>
  (element: HTMLElement | null) => {
    if (!element) return;
    partsOf.set(element, parts.filter(Boolean));
    element.dataset.spoken = '';
  };

export function linesOnScreen(): Line[] {
  return [...document.querySelectorAll<HTMLElement>('#app [data-spoken]')]
    .map((element) => ({ element, parts: partsOf.get(element) ?? [] }))
    .filter(({ parts }) => parts.length > 0);
}
