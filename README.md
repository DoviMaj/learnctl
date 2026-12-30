# learnctl

**Learn system design, security and LLMs in five minutes at a time. Read it, watch it move, or listen to it.**

[Open learnctl](https://learnctl.vercel.app): free, and no account needed.

![A lesson about caches, with an animation of a request that checks Redis first](docs/lesson.png)

## What's in it
- **60 short lessons** in three paths: system design, cybersecurity and LLMs. Each one has a plain summary, an everyday
  example, how it works, what it costs, and when to use it.
- **203 questions** with an explanation for every answer. The ones you miss come back until you know them.
- **Animations** that show a request move through a real system, one step at a time.
- **Natural voices** that read lessons aloud and go on to the next screen by themselves.
- **A key for everything.** Press `?` to see them all.
- **Your progress on every device**, if you sign in. Without an account, it stays in your browser.

![The start page with the three paths and the levels](docs/start.png)

## Run it
You need [Node](https://nodejs.org) 22 or newer.
```sh
git clone https://github.com/DoviMaj/learnctl.git
cd learnctl
npm start        # then open http://localhost:5180
```
That's the whole app, without sign-in. Until you record the voices below, your device's own voice reads.

## The voices
They are made beforehand with [Kokoro](https://github.com/hexgrad/kokoro), a free voice model that runs on your computer.
The recordings aren't in this repo, because each voice is about 60 MB. Online, the page loads them from
[learnctl-media](https://github.com/DoviMaj/learnctl-media). On your computer it uses the folder `voices`:
```sh
brew install lame uv
uv venv --python 3.12 .venv
uv pip install --python .venv/bin/python -r tools/requirements.txt
.venv/bin/python tools/record.py af_heart   # one voice; without a name, all six
```
- Only new or changed sentences are recorded again.
- **Another voice:** add it to `voices/voices.json` ([all of Kokoro's](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md)).
- **Put a voice online:** `node tools/media.mjs <your copy of learnctl-media> bm_george`, then commit and push that repo.
  It refuses a voice that misses a sentence.
- **A word sounds wrong:** add it to `SAID` in `tools/record.py`.

## Put your own copy online
It runs on free plans: [Vercel](https://vercel.com) for the page and the API, [Neon](https://neon.com) for the database and
[WorkOS](https://workos.com) for sign-in.
```sh
npm install
npx vercel link                   # a new project
npx vercel install neon           # sets DATABASE_URL
npx vercel env add WORKOS_API_KEY # and WORKOS_CLIENT_ID, both from the WorkOS dashboard
npx vercel env pull .env.local
npm run migrate                   # creates the tables
npx vercel deploy --prod
```
In WorkOS, add `https://<your address>/api/callback` as a redirect URI. Your copy uses the recordings of learnctl-media, unless you
change `MEDIA` in `index.html` and the same address in `vercel.json`. `npm run online` runs it all on your computer, at
http://localhost:5181, with a database in memory. It needs the two WorkOS values in `.env.local`.

## How it's built
| | |
|---|---|
| `index.html` | The whole app: lessons, questions, animations and player. No framework and no build step. |
| `server/` | Sign-in and progress, in plain JavaScript. `api/index.js` connects it to Vercel. |
| `tools/` | Records the voices, and collects what goes online. |
| `test/` | `npm install && npm test` runs them in your Chrome, without a window. The voice tests need the recordings. |

When two devices changed something at the same time, the page puts both together, so nothing you did is lost.

## Help out
Found a mistake in a lesson, or miss a topic? [Open an issue](https://github.com/DoviMaj/learnctl/issues). A link to a source
helps a lot.

## Licence
[MIT](LICENSE): use it, change it and share it, as long as you keep the licence and the name in it.
