import type { Level } from '../types.ts';

export const level: Level = {
  id: 15,
  name: 'Advanced LLM systems',
  lessons: [
    {
      id: 85,
      name: 'Better search for RAG',
      summary:
        'RAG is only as good as its search. Three things help: good parts, two kinds of search, and a second look at the results.',
      example:
        'To hire someone, you first collect 50 applications quickly. Then you read those 50 carefully and invite the best five.',
      diagram: 'Question > search by words + by meaning* > rerank > best 5 > LLM',
      steps: [
        'Cut documents where a topic ends, into parts of a few hundred tokens. Add the title and heading to each part, so it makes sense alone.',
        'Search by exact words and by meaning, and merge both lists. This is called hybrid search.',
        'Let a reranker look at the best 50 or so. It’s a model that reads the question and a part together and scores how well they fit.',
        'Send only the best few parts to the LLM.',
      ],
      useWhen: 'Use it when the right page exists but the search doesn’t find it, or puts it too far down the list.',
      avoidWhen:
        'If all your documents fit easily in the context window, try sending them all first. Then you need no search.',
      cost: 'Reranking adds waiting time and a cost to every question. It’s too slow for all your documents, so it only sees the first results.',
      interviewLine:
        'I’d use hybrid search, rerank the top 50, send the best five, and measure how often the right part is among them.',
      animation: 'better-search-for-rag',
      stepsInAnimation: [3],
      questions: [
        {
          id: '16-20',
          type: 'type',
          question:
            'You search by exact words and by meaning, and merge both lists. What is this kind of search called?',
          accepted: ['hybrid search', 'hybrid', 'hybrid retrieval'],
          setup: 'Users ask things like “Why do I see error E-4471 when I pay?”',
          why: 'Hybrid search finds both the exact code and texts about payment problems.',
          deeper: [
            'The search by words finds “E-4471” exactly. The search by meaning finds the page “Problems at checkout”, even if it uses other words.',
            'The two lists have different kinds of scores, so you can’t just add them up. A common way uses only the **position** in each list. It’s called reciprocal rank fusion.',
            'Postgres can do both kinds of search in one database: full-text search is built in, and **pgvector** adds the search by meaning.',
          ],
          animation: 'better-search-for-rag',
        },
        {
          id: '16-21',
          type: 'order',
          question: 'A user asks a question. Put the steps in order.',
          steps: [
            'Search by words and by meaning',
            'Merge the two lists',
            'Rerank the best 50 parts',
            'Send the best five to the LLM',
            'The LLM writes the answer',
          ],
          setup: 'Your documents are already cut into parts and saved.',
          why: 'First fast and rough, then slow and careful.',
          deeper: [
            'The first search may be a bit wrong, but it must not **miss** the right part. What isn’t among the 50 can’t be saved later.',
            'The reranker then puts the best ones on top. So the LLM reads less, which costs less and distracts it less.',
            'Measure both steps with 50 real questions: is the right part among the 50, and is it among the five?',
          ],
        },
        {
          id: '16-22',
          type: 'choice',
          question:
            'One part of a document says only: “It’s 30 days, or 60 for members.” The search never finds it. What helps?',
          right: 'Add the title and heading to it',
          wrong: ['Cut it into even smaller parts', 'Use a larger LLM for the answer'],
          setup: 'The part comes from a page called “Refund rules”, under the heading “How long you have”.',
          why: 'Alone, it doesn’t say what the 30 days are about.',
          deeper: [
            'Before you save a part, put a line like “Refund rules, how long you have” in front of it. Now both kinds of search have something to find.',
            'Some teams let a model write a short sentence of context for each part. That costs more, but you do it only once per part.',
            'Also cut at headings and paragraphs, not in the middle of a sentence. A small **overlap** between the parts helps at the borders.',
          ],
        },
        {
          id: '16-23',
          type: 'choice',
          question: 'Why don’t you let the reranker score all your parts for every question?',
          right: 'It would take far too long',
          wrong: ['It can’t read long questions', 'It only works with exact words'],
          setup: 'You have 2 million parts of documents.',
          why: 'It reads the question with each part, so it only gets the first results.',
          deeper: [
            'For the search by meaning, the numbers of all parts are ready **before** the question comes. The database only compares them, which is fast.',
            'A reranker can’t prepare its scores, because it needs the question. That makes it more exact, but also slower.',
            'So you combine them: the fast search goes from 2 million to 50, and the exact one from 50 to five.',
          ],
        },
      ],
    },
    {
      id: 86,
      name: 'Long chats and agents',
      summary:
        'The context window fills up in long chats and long agent runs. You decide what stays, what gets shorter and what goes.',
      example:
        'On a long project, you don’t keep every email on your desk. You keep a page with the goal, the decisions and the open points.',
      diagram: 'Long history > summary + notes* > model goes on',
      steps: [
        'Watch how full the window is. Old tool results can take up a lot of space.',
        'Remove old tool results that nobody needs anymore.',
        'Before the window is full, replace the old part with a summary. This is called compaction.',
        'Let an agent write important things in a notes file outside the window, so it can read them again later.',
      ],
      useWhen: 'Think of it when chats go on for hours, or when an agent takes dozens of steps.',
      avoidWhen:
        'Don’t wait until the window is full. Models can miss details in a very long text, most of all in the middle.',
      cost: 'A summary always loses something. If it leaves out the goal, a decision or its reason, or an open point, the model can repeat old mistakes.',
      interviewLine:
        'I’d clear old tool results, compact early, and keep the goal, the decisions and the open points in notes.',
      animation: 'long-chats-and-agents',
      stepsInAnimation: [1, 3],
      questions: [
        {
          id: '16-24',
          type: 'type',
          question: 'The old part of a long chat is replaced by a summary, so there’s room again. What is this called?',
          accepted: ['compaction', 'compacting', 'context compaction', 'compact'],
          setup: 'Your agent has worked for three hours, and its window is almost full.',
          why: 'It’s compaction: a long history becomes a short one.',
          deeper: [
            'Several providers offer it as a feature: you set a limit, and the old part gets shorter by itself.',
            'You can also do it yourself with one extra call: “Sum up this work for someone who takes over.”',
            'Keep the last few messages as they are. They often hold the details that the model needs right now.',
          ],
          animation: 'long-chats-and-agents',
        },
        {
          id: '16-25',
          type: 'pick',
          question: 'What must a good summary keep? Pick all that apply.',
          right: ['The goal', 'Decisions and their reasons', 'What’s still open'],
          wrong: ['Every line of the old logs', 'Files that nobody needs anymore'],
          setup: 'An agent is fixing a bug, and its old steps are about to be summed up.',
          why: 'With these three, someone new could go on with the work.',
          deeper: [
            'Think of a colleague who takes over from you. They need to know **what** you want, what you decided and **why**, and what comes next.',
            'Without the reasons, the model may try an idea again that already failed.',
            'Logs and files can be read again if they’re needed. So keep the name of the file, not its content.',
          ],
        },
        {
          id: '16-26',
          type: 'match',
          question: 'Match each problem with the best fix.',
          pairs: [
            ['Old search results fill the window', 'Remove old tool results'],
            ['The agent must remember a decision for days', 'Write it in a notes file'],
            ['The whole history is too long', 'Replace it with a summary'],
          ],
          setup: 'Your agent gets slower and makes more mistakes the longer it works.',
          why: 'Remove what’s useless, save what’s important, and shorten the rest.',
          deeper: [
            'Removing old tool results is a safe first step, because the agent has already used them. If it needs one again, it calls the tool again.',
            'Notes live **outside** the window, in a file or a database. They survive every summary and even a new chat.',
            'There’s one more way: a second agent does a big search in its own window and returns only a short report.',
          ],
        },
        {
          id: '16-27',
          type: 'true-false',
          question: 'As long as the text fits in the window, the model uses every detail equally well.',
          isTrue: false,
          setup: 'An important rule stands in the middle of 300 pages.',
          why: 'In very long texts, details can get lost, most of all in the middle.',
          deeper: [
            'A well-known study from 2023 tested this. Models often did best when the fact stood at the start or the end, and worse when it stood in the middle.',
            'Providers still say that results can get worse as the window fills up. Some call this **context rot**.',
            'So keep the text short, and put important rules where they stand out, for example in the system prompt.',
          ],
        },
      ],
    },
    {
      id: 87,
      name: 'MCP: one plug for all tools',
      summary:
        'MCP is an open standard for connecting AI apps to tools and data. It stands for Model Context Protocol.',
      example: 'Many devices share one kind of plug, USB-C. You don’t need a special cable for each pair of devices.',
      diagram: 'AI app > MCP server* > your calendar, files or database',
      steps: [
        'Someone writes an MCP server. It’s a small program in front of a system, such as a calendar.',
        'The AI app connects to it and asks what it offers.',
        'It can offer tools, which do something, resources, which are data to read, and prompts, which are ready-made templates.',
        'The model picks a tool, the app sends the call, and the server runs it.',
      ],
      useWhen:
        'Use it when several AI apps need the same system. You build one server, and every app that speaks MCP can use it.',
      avoidWhen: 'If one app needs one simple function, a normal tool in your own code is less work.',
      cost: 'You must trust the people who made the server, because it sees what you send it. And many servers mean many tool descriptions, which fill the context window.',
      interviewLine:
        'I’d use MCP to share tools between AI apps, connect only servers I trust, give them few rights, and ask before risky actions.',
      animation: 'mcp-one-plug',
      stepsInAnimation: [1, 3],
      questions: [
        {
          id: '16-28',
          type: 'type',
          question: 'There’s an open standard for connecting AI apps to tools and data. What are its three letters?',
          accepted: ['MCP', 'Model Context Protocol'],
          setup: 'You want your calendar to work in three different AI apps without building it three times.',
          why: 'It’s MCP, the Model Context Protocol.',
          deeper: [
            'Without a standard, every app needs its own connection to every system. With 5 apps and 10 systems, that’s up to 50 connections.',
            'With one standard, each app learns to speak it once and each system gets one server. That’s 15 pieces of work.',
            'The server can run on your own computer or somewhere on the internet. The app talks to both in the same language.',
          ],
          animation: 'mcp-one-plug',
        },
        {
          id: '16-29',
          type: 'match',
          question: 'An MCP server can offer three kinds of things. Match each one with an example.',
          pairs: [
            ['Tool', 'Add a meeting to the calendar'],
            ['Resource', 'The list of this week’s meetings'],
            ['Prompt', 'A template: “Sum up my week”'],
          ],
          setup: 'You build an MCP server for a calendar.',
          why: 'A tool does something, a resource is data to read, and a prompt is a template.',
          deeper: [
            'They also differ in who decides. The **model** picks a tool, the **app** picks which resources to load, and the **user** picks a prompt.',
            'You don’t have to offer all three. Start with a few tools that have one clear job each.',
            'Write good descriptions. The model reads the name and the description to decide if it needs the tool.',
          ],
        },
        {
          id: '16-30',
          type: 'pick',
          question: 'What do you do before you use an MCP server that a stranger wrote? Pick all that apply.',
          right: ['Check who made it', 'Give it only the rights it needs', 'Make the app ask before risky actions'],
          wrong: ['Trust it, because it uses a standard', 'Connect it with your admin account'],
          setup: 'You found a server that reads and sends email.',
          why: 'The standard says how they talk. It doesn’t say that the server is honest.',
          deeper: [
            'A server on your own computer is a **program** that may be able to reach your files. Treat it like any other program from the internet.',
            'What a tool returns, and even its description, is text that the model reads. A bad server can hide orders in it. That’s prompt injection.',
            'The standard says that a person should be able to refuse a tool call, and that apps shouldn’t trust what an unknown server says about its own tools.',
          ],
        },
        {
          id: '16-31',
          type: 'choice',
          question:
            'You connected 20 MCP servers. Now the model is slower and often picks the wrong tool. What do you do first?',
          right: 'Turn off the servers you don’t need',
          wrong: ['Connect one more server', 'Write longer descriptions for all tools'],
          setup: 'Each server brings about ten tools, and your app sends all their descriptions to the model.',
          why: 'All those descriptions fill the context window and distract the model.',
          deeper: [
            'In a simple setup, the app sends **every** description with each call: name, purpose and inputs. With 200 tools, that can be tens of thousands of tokens before you ask anything.',
            'Two tools that sound alike are hard to tell apart. Fewer tools with clear names help more than longer texts.',
            'Some apps load descriptions only when they’re needed: the model searches for a tool first, like in a catalog.',
          ],
        },
      ],
    },
    {
      id: 88,
      name: 'Watching AI in production',
      summary: 'You watch errors, speed and cost, as for any service. But you also check if the answers are good.',
      example:
        'In a restaurant, it’s not enough that every plate leaves the kitchen quickly. Someone must taste the food.',
      diagram: 'Every call > log > quality check on a sample* > alert',
      steps: [
        'Save a few facts for each call: model, prompt version, tokens, cost, errors, and why the answer ended.',
        'Measure the time to the first word and the time to the full answer.',
        'Take a small sample every day, for example 1 in 100 answers, and score it like in your eval.',
        'Send an alert when a number moves far away from normal.',
      ],
      useWhen: 'Start on the first day with real users. Compare the numbers before and after each change.',
      avoidWhen:
        'Don’t rely only on the thumbs up and down of your users. Many people never press them. And keep passwords, keys and personal data out of your logs.',
      cost: 'Scoring a sample costs money and time. And you must decide who can read the saved answers, and when you delete them.',
      interviewLine:
        'I’d track cost, errors and time to the first word for each prompt version, and score a daily sample for quality.',
      questions: [
        {
          id: '16-32',
          type: 'choice',
          question: 'All calls are fast and without errors, but users complain about wrong answers. What was missing?',
          right: 'A quality check on a sample of answers',
          wrong: ['A faster server', 'An alert for failed calls'],
          setup: 'Your dashboard has shown only green for a week.',
          why: 'A wrong answer doesn’t cause an error. Someone has to look at it.',
          deeper: [
            'For a normal service, “no errors” is a good sign. A model can return a perfect status 200 with an **invented** answer.',
            'So take a sample and score it, with code for exact things and a second model for the rest. A person checks a few, too.',
            'Put every bad answer you find into your test cases, without the personal data. That way, the next version can’t make the same mistake without you noticing.',
          ],
        },
        {
          id: '16-33',
          type: 'match',
          question: 'Match each signal with its likely cause.',
          pairs: [
            ['Tokens per call have doubled', 'The prompt got longer'],
            ['The saved reason for many answers: “limit reached”', 'The output limit is too low'],
            ['Scores drop right after a prompt change', 'The new prompt is worse'],
          ],
          setup: 'Three alerts arrive in one week.',
          why: 'Each number you save points to a different problem.',
          deeper: [
            'Many providers return a **reason** why the answer ended, for example “finished” or “limit reached”. Save it, and you see cut-off answers right away.',
            'Tokens can also grow slowly, because chats get longer or the search returns more pages.',
            'You only see the third one if you save the prompt version with each call. Otherwise all answers end up in one mixed number.',
          ],
        },
        {
          id: '16-34',
          type: 'pick',
          question: 'What do you save for each call? Pick all that apply.',
          right: ['The version of the prompt', 'The number of tokens', 'The time to the first word'],
          wrong: ['The user’s password', 'The provider’s secret key'],
          setup: 'You plan the log of a new AI feature.',
          why: 'These help you find problems. Passwords and keys never belong in a log.',
          deeper: [
            'There’s an open standard for such data, **OpenTelemetry**, with agreed names for things like tokens and the time to the first token.',
            'For an agent, save every step with one shared number, so you can follow the whole run.',
            'Whole questions and answers are useful but sensitive. Save them only if you need them, limit who can read them, and delete them after a fixed time.',
          ],
        },
        {
          id: '16-35',
          type: 'true-false',
          question: 'If hardly anyone presses “thumbs down”, the answers are good.',
          isTrue: false,
          setup: 'Your bot has 10,000 chats a day and three thumbs down.',
          why: 'Many people never press a button. They just leave.',
          deeper: [
            'Other signs can tell you more: the user asks the same thing again, asks for a person, or changes the text that the model wrote.',
            'And users often can’t know that an answer is wrong. A false refund rule sounds just as nice as a true one.',
            'Thumbs are still useful. Read every thumbs down, because it shows you a real case.',
          ],
        },
      ],
    },
    {
      id: 89,
      name: 'Releasing a new model or prompt',
      summary:
        'A new model or a new prompt can change every answer. So you test it, give it to a few users first, and can go back.',
      example: 'A bakery with a new recipe first sells ten loaves of it, not a thousand.',
      diagram: 'Test cases > 5% of users* > compare > everyone, or back',
      steps: [
        'Use a fixed version of the model, not a name that always points to the newest one.',
        'Run your test cases on the old and the new version.',
        'Give the new one to about 5% of users and compare the numbers. This is called a canary release.',
        'If it’s good, give it to everyone. If not, switch back right away.',
      ],
      useWhen: 'Do it for every change of the model, the prompt or the effort, even for one sentence.',
      avoidWhen: 'Don’t change the model and the prompt at the same time. If the results change, you won’t know why.',
      cost: 'For a while, you run two versions. And you can’t stay on an old model forever: providers switch old ones off, sometimes with only weeks of notice. After that, calls to it fail.',
      interviewLine:
        'I’d fix the model version, run the eval, release to 5% first, and keep a switch to go back in seconds.',
      animation: 'releasing-a-new-model',
      questions: [
        {
          id: '16-36',
          type: 'type',
          question:
            'A new version goes to a small part of the users first, and you compare. What is this kind of release called?',
          accepted: [
            'canary release',
            'canary',
            'canary deployment',
            'canary rollout',
            'canary launch',
            'canary releasing',
          ],
          setup: 'You give a new prompt to 5% of your users on Monday.',
          why: 'It’s a canary release. If something is wrong, only a few people notice.',
          deeper: [
            'The name comes from coal mines. Miners took a canary with them, because the small bird felt bad gas before people did.',
            'Keep each user on **one** version, for example by their user ID. Otherwise the bot changes its style in the middle of a chat.',
            'Wait until you have enough answers to compare. Twenty chats tell you little about a small difference.',
          ],
          animation: 'releasing-a-new-model',
        },
        {
          id: '16-37',
          type: 'order',
          question: 'You want to move to a newer model. Put the steps in order.',
          steps: [
            'Run the test cases on both models',
            'Give the new one to 5% of users',
            'Compare the numbers from real users',
            'Give it to everyone',
          ],
          setup: 'The provider has announced that your model will be switched off in two months.',
          why: 'Test first, then a few users, then all.',
          deeper: [
            'Newer isn’t always better for **your** task. A prompt that was written for the old model may need changes.',
            'Keep the old one ready for some days after everyone has moved. Some problems show up only with many users.',
            'Put the date when your model is switched off in your calendar. Big providers publish these dates on a page in their documentation.',
          ],
        },
        {
          id: '16-38',
          type: 'choice',
          question: 'Why do you use a fixed model version and not a name that always means “the newest”?',
          right: 'So answers don’t change on a day you didn’t choose',
          wrong: ['Because fixed versions never get switched off', 'Because fixed versions need no test cases'],
          setup: 'The provider offers both kinds of names.',
          why: 'With the moving name, you can get a new model without a test.',
          deeper: [
            'A new version can write longer answers, use another format or cost more. You want to find that out in your **test**, not from your users.',
            'Not every provider has moving names, and you can’t always tell from the name. Look it up in the documentation.',
            'Even a fixed version doesn’t give the same words every time. But its habits stay much more stable.',
          ],
        },
        {
          id: '16-39',
          type: 'choice',
          question:
            'You ignore the emails about your old model. What happens after the date on which it’s switched off?',
          right: 'Calls to it fail',
          wrong: ['It keeps working, but gets slower', 'It keeps working, but costs more'],
          setup: 'Your app has used the same model for a year.',
          why: 'The provider no longer runs it, so your feature stops.',
          deeper: [
            'Notice periods differ. Some providers promise at least 60 days, others six months for normal models. Test versions, often called **preview**, can go after about two weeks.',
            'So keep the model name in one setting, and search your code for old names from time to time. Small scripts are easy to forget.',
            'With test cases ready, you see quickly if the new model is good enough. Without them, you have to read many answers by hand.',
          ],
        },
      ],
    },
  ],
};
