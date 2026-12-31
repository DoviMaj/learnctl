# learnctl

**Learn system design, security and LLMs in five minutes at a time. Read it, watch it move, or listen to it.**

[Open learnctl](https://learnctl.vercel.app): free, and no account needed.

![A lesson about caches, with an animation of a request that checks Redis first](docs/lesson.png)

## What's in it

- **100 short lessons** on system design, cybersecurity and LLMs. Each one has a plain summary, an everyday example, how
  it works, what it costs, and when to use it.
- **362 questions** with an explanation for every answer. The ones you miss come back until you know them.
- **20 projects to build**, one for each level, with steps and a way to know that it works. Only if you like.
- **Animations** that show a request move through a real system, one step at a time.
- **Natural voices** that read lessons aloud, in step with the animation, and go on to the next screen by themselves.
- **A key for everything.** Press `?` to see them all.
- **Your progress on every device**, if you sign in. Without an account, it stays in your browser.

![The start page with the paths and the levels](docs/start.png)

## Run it

You need [Node](https://nodejs.org) 22.18 or newer.

```sh
git clone https://github.com/DoviMaj/learnctl.git
cd learnctl
npm install
npm start        # then open http://localhost:5180
```

That's the whole app, without sign-in. Until you record the voices below, your device's own voice reads.

## The voices

They are made beforehand with [Kokoro](https://github.com/hexgrad/kokoro), a free voice model that runs on your computer.
The recordings aren't in this repo, because each voice is about 60 MB.

```sh
brew install lame uv
uv venv --python 3.12 .venv
uv pip install --python .venv/bin/python -r tools/requirements.txt
.venv/bin/python tools/record.py af_heart   # one voice; without a name, all six
```

- Only new or changed sentences are recorded again.
- **Another voice:** add it to `voices/voices.json` ([all of Kokoro's](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md)).
- **A word sounds wrong:** add it to `SAID` in `tools/record.py`.

## Put your own copy online

It runs on free plans: [Vercel](https://vercel.com) for the page and the API, [Neon](https://neon.com) for the database and
[WorkOS](https://workos.com) for sign-in.

```sh
npx vercel link                   # a new project
npx vercel install neon           # sets DATABASE_URL
npx vercel env add WORKOS_API_KEY # and WORKOS_CLIENT_ID, both from the WorkOS dashboard
npx vercel env pull .env.local
npm run migrate                   # creates the tables
npx vercel deploy --prod
```

In WorkOS, add `https://<your address>/api/callback` as a redirect URI. `npm run online` runs it all on your computer, at
http://localhost:5181, with a database in memory. It needs the two WorkOS values in `.env.local`.

## How it's built

React, TypeScript and Vite. The only other library in the page is zustand, for state.

|                   |                                                                                                |
| ----------------- | ---------------------------------------------------------------------------------------------- |
| `src/content/`    | The lessons, questions, animations and projects. Plain data, one folder for each path.         |
| `src/quiz/`       | How questions are chosen, answered and counted. No screens in here.                            |
| `src/progress/`   | What is remembered, and how the progress of two devices is put together.                       |
| `src/voice/`      | Reads the screen aloud and leads the animations.                                               |
| `src/components/` | The screens. `src/styles/` is how they look: `base.css` has the colours, `icons.ts` the icons. |
| `server/`         | Sign-in and saved progress. `api/index.ts` connects it to Vercel.                              |
| `tools/`          | Records the voices, and runs the app with sign-in on your computer.                            |

When two devices changed something at the same time, the page puts both together, so nothing you did is lost.

### Check a change

```sh
npm run check          # formatting, lint and types
npm test               # content, quizzes, progress and speech
npm run test:browser   # the app and sign-in, in your Chrome without a window
npm run test:voices    # that every sentence is recorded
npm run check:wording  # that no lesson copies its sources, after every change to a text
```

To look at new animations before their lessons exist, add them to `tools/animation-preview/preview.tsx` and run
`npx vite --config tools/animation-preview/vite.config.ts`. Then open
http://localhost:5191/tools/animation-preview/.

### Add a lesson or a path

- **A lesson or a level:** write it like the others in `src/content/<path>/`, and name a new level in that folder's
  `path.ts`. Ids are never changed or used again, because people's progress points to them.
- **A path:** make a folder with its own `path.ts` and add it at the end of `PATHS` in `src/content/index.ts`.

Read [AGENTS.md](AGENTS.md) first: lessons take ideas from their sources, never the wording. The addresses of the sources are
in `docs/sources.json`, by the id of the level, and `npm run check:wording` compares the lessons with those pages. Older levels
whose sources nobody has listed yet are under `notCheckedYet`. The check can't find close paraphrases, so read for those
yourself.

`npm test` finds what's missing: an id used twice, an animation that doesn't exist, a level without a project, or a
new one without sources.

## Help out

Found a mistake in a lesson, or miss a topic? [Open an issue](https://github.com/DoviMaj/learnctl/issues). A link to a source
helps a lot.

## Licence

[MIT](LICENSE): use it, change it and share it, as long as you keep the licence and the name in it.
