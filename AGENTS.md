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

Every lesson has the same four screens with the same headings, whatever it is about. The numbers are what most of the first 100
lessons have.

1. `summary` (15 to 28 words) and `example` from everyday life (15 to 34).
2. An animation with 4 to 6 frames, or only the `diagram`. Then 4 to 6 `steps` (7 to 24 words each).
3. `useWhen` (12 to 33), `avoidWhen` (13 to 38) and `cost` (17 to 42). They stand under "Use it", "Avoid it" and "What it costs".
4. `remember` (12 to 24): the one thing to take away, said to the reader in one or two short sentences. No quotation marks, no “I”, and
   not the summary again.

- No questions inside a lesson. A level has five lessons, and its quiz at the end takes from four questions for each.
- A question has a `setup` (8 to 16), a `why` (8 to 16) and three paragraphs of `deeper` (15 to 33 each).
- Each level ends with one project: 5 or 6 `steps` (13 to 25 words each), 3 to 8 hours, and a `doneWhen` that people can check.
- Lessons are for work, not for an interview: don't tell people what to say to impress somebody.

## Never in this repository

- Passwords, keys or other secrets.
- Text about an employer or a private person.
- Text copied from the pages you used, also not in notes or tests.
