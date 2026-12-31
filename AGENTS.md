# Rules for writing learnctl

For every person and coding agent who adds or changes lessons, questions, animations or projects.

## Our own words

- Take ideas and facts from sources, never their wording. A close paraphrase, with the same sentence in other words, counts
  as copying too.
- Write from your understanding, with your own examples. Don't write with the source open beside the text.
- Before you show new text, compare it with every page you used. No six words in a row may be the same, apart from fixed
  terms, names and commands. Then read it once more for close paraphrases: a comparison of words can't find those.
- `npm run check:wording` makes that comparison. List the address of every page you used in `docs/sources.json`, under the
  id of the level: only the address, never text. Run it before you show new or changed text, and again before you
  commit. `npm test` doesn't run it, because it loads the pages.
- If it can't read a page, it fails. Don't take the page out of the list: it says where to save the text by hand.
- Don't put a list of sources in a lesson. Name the pages you used in the pull request.

## True and taught

- Check each fact on the original page, not in a summary of it. Try commands before you write them down.
- If sources disagree, or a fact depends on the tool or its version, say so.
- A question asks only about what its lesson teaches.

## The same format in every path

Every lesson has the same four pages, whatever it is about. The numbers of words are what most lessons have.

1. The drawing, with everything it tells: "In short" (`summary`, 15 to 28 words), then "How it works", the sentences of an
   `animation` with 4 to 6 frames.
2. "An everyday example" (`example`, 15 to 34) and "In more detail": 4 to 6 `steps` (7 to 24 words each). They add something new
   and don't tell page 1 again.
3. "When to use it": `useWhen` (12 to 33), `avoidWhen` (13 to 38) and `cost` (17 to 42) stand under "Use it", "Avoid it" and
   "What it costs".
4. "Remember": `remember` (12 to 24), the one thing to take away, said to the reader in one or two short sentences. No quotation
   marks, no “I”, and not the summary again.

A lesson without an animation has "In short" and the everyday example on page 1. "How it works" is its page 2: the row of pieces
from its `diagram`, with the `steps` below it.

- A drawing appears on one page only, and all text of page 1 can be read without pressing anything. On a laptop it needs no
  scrolling.
- No questions inside a lesson. A level has five lessons, and its quiz at the end takes from four questions for each.
- A question has a `setup` (8 to 16), a `why` (8 to 16) and three paragraphs of `deeper` (15 to 33 each).
- Each level ends with one project: 5 or 6 `steps` (13 to 25 words each), 3 to 8 hours, and a `doneWhen` that people can check.
- Lessons are for work, not for an interview: don't tell people what to say to impress somebody.

## Drawings

- Everybody can name a thing in a drawing without reading. It looks alike by day and at night, and in every lesson.
- Nothing covers a text at any step, also not while something moves.
- Text that people have to read stands straight and faces them: rows of a table, numbers, values and signs on things. Use
  `UprightText` and `Board` in `src/drawing/upright.tsx`, never the angle of the floor or of a wall. At 393 px, letters are at
  least 12 px.
- Only the title of a piece of land lies on the ground, such as "SQL" or "Madrid": `GroundSign`.
- Draw no detail that the lesson doesn't tell.
- `npm run test:browser` finds slanted and covered text in scenes. Look at every step yourself too, at 393 and 1280 px, by day and
  at night.

## Never in this repository

- Passwords, keys or other secrets.
- Text about an employer or a private person.
- Text copied from the pages you used, also not in notes or tests.
