import type { Level } from '../types.ts';

export const level: Level = {
  id: 44,
  name: 'Building agents',
  lessons: [
    {
      id: 420,
      name: 'What the model really reads',
      summary:
        'Your code puts rules, tool descriptions, messages and results into one text. That text is all the model knows about your task.',
      example:
        'A teacher takes over a class for one day and gets a folder. If it doesn’t say that Tom has to leave at noon, Tom stays until three.',
      diagram: 'Rules + tools + messages > one long text* > model > tool call > result > again',
      steps: [
        'Your code collects the parts: the rules, what the user wrote, and the name, description and inputs of each tool. The code of the tools isn’t in it.',
        'It marks who each part comes from: you, the user, the model or a tool. These marks are called roles.',
        'The model reads everything as one long text and writes the next part, for example a tool call.',
        'Your code runs the tool and adds the result at the end. Then the model gets the whole text again.',
      ],
      useWhen:
        'Look at this text first when an agent does something strange. Maybe a fact is missing or old, or it stands between a hundred things that don’t matter.',
      avoidWhen:
        'If a fact is missing, don’t put in everything you have. Add what this job needs. And when you save these texts to look at them, leave out passwords and private data.',
      cost: 'Every tool description takes up space at every step, even if nobody uses the tool. Many providers charge less for a part that they’ve just read, but it still fills the context window.',
      remember: 'When an agent gets it wrong, first read exactly what it read. Only then change something.',
      animation: 'what-the-model-really-reads',
      questions: [
        {
          id: '44-0',
          type: 'choice',
          question: 'A hotel bot tells a guest the old breakfast time. What do you do first?',
          right: 'Read the text that the model got',
          wrong: ['Switch to a model that knows more', 'Add the rule “Always be exact”'],
          setup: 'Since Monday, breakfast ends at 9 and not at 10. The new time is on a page that your team uses.',
          why: 'If the new time isn’t in that text, no model can know it, and no rule helps.',
          deeper: [
            'Look for both times. If only the old one is there, your code reads the wrong page. If both are there, the model has to guess which one counts.',
            'To see the text, let your code save each request just before it sends it.',
            'Many teams use a **framework**, a library that builds this text for them. That saves work. But find out how to print what it sends. Otherwise you can’t see why an answer is wrong.',
          ],
          animation: 'what-the-model-really-reads',
        },
        {
          id: '44-1',
          type: 'true-false',
          question: 'The model reads the code of your tools to find out what they do.',
          isTrue: false,
          setup: 'You gave your agent a tool that looks up a repair.',
          why: 'It gets only the name, the description and the inputs.',
          deeper: [
            'So a comment in the code helps your team, but not the model. If the tool finds only repairs from this year, say that in its description.',
            'The model doesn’t need the code, because it never runs the tool. It asks for it, and your code does the rest. The lesson “Tool use” shows how.',
            'A coding agent can open files, so it may read the code of a tool, too. But then the code comes into the text as the **result** of a step.',
          ],
        },
        {
          id: '44-2',
          type: 'pick',
          question: 'Which of these does the model get again at step 8? Pick all that apply.',
          right: ['The rules', 'Descriptions of tools that nobody used', 'The results of earlier steps'],
          wrong: ['The code inside the tools', 'Files that the agent hasn’t opened'],
          setup: 'Your agent has ten tools and a folder with files. Nothing has been removed from its text.',
          why: 'What’s in the text goes along at every step. The other two were never in it.',
          deeper: [
            'Count the tokens of each part. Maybe the largest one is a long result from step 2 that nobody needs anymore.',
            'You can remove old results or write a summary. The lesson “Long chats and agents” shows when to do that.',
            'With dozens of tools, some systems give the model only a way to search for them. The full description comes in when it’s needed.',
          ],
        },
        {
          id: '44-3',
          type: 'match',
          question: 'Match each part of the text with who it comes from.',
          pairs: [
            ['“Answer in two sentences.”', 'You, in the rules'],
            ['“Is my bike ready?”', 'The user'],
            ['find_repair(58)', 'The model'],
            ['“Repair 58: ready”', 'A tool'],
          ],
          setup: 'You print the text that the agent of a bike shop gets.',
          why: 'The rules are yours, the question is the user’s, the call is the model’s, and the result is the tool’s.',
          deeper: [
            'What this lesson calls rules has other names, too, such as **system prompt** or **instructions**.',
            'Models are trained to follow your rules before the text of a user or a tool. That helps, but it’s no guarantee. The lesson “Prompt injection and safety” shows why.',
            'With some providers, your code sends only the new part, because they store the rest. The model still gets all of it. Some also add short texts of their own that you can’t see.',
          ],
        },
      ],
    },
    {
      id: 421,
      name: 'Tools an agent uses well',
      summary:
        'An agent chooses a tool by its text. A clear name, few inputs and helpful errors save it from many wrong calls.',
      example:
        'One ticket machine says “Error 7”, and you have to call somebody. Another says “This train is full. The next one leaves at 9:40.” You buy your ticket and go.',
      diagram:
        'AI agent > unclear tool > “Error 7” > same call again · AI agent > tool “find room”* > “Write 2027-05-03” > right call',
      steps: [
        'Give each tool one job that a user would recognize, such as “find a free room”. Its name should say what it does.',
        'Say in the description which requests the tool is for, and which ones belong to another tool.',
        'Keep the inputs few. Leave out what your code can find out by itself, such as who is logged in. If only a few values are possible, offer a fixed list.',
        'Write each error as help for the next try: “No room is called Blue. There are Red, Green and Yellow.” And keep the results short.',
      ],
      useWhen:
        'Work on the tools when an agent takes the wrong one, sends values that can’t work, or makes the same call again and again.',
      avoidWhen:
        'Your API may have 60 addresses, but the agent doesn’t need 60 tools. One tool that can do everything is no better: it’s hard to describe, and hard to limit.',
      cost: 'The model reads all the descriptions at every step, so each tool must be worth its space. And new words can change which tool the agent takes, so you have to test again.',
      remember: 'An agent knows your tools only by their words. So write errors that say how to fix the call.',
      animation: 'tools-an-agent-uses-well',
      questions: [
        {
          id: '44-4',
          type: 'choice',
          question: 'An agent sends the same wrong date to your tool five times. What helps most?',
          right: 'Say in the error how to write a date',
          wrong: ['Allow it more steps before it stops', 'Add the rule “Read errors carefully”'],
          setup: 'The tool needs dates like 2027-05-03. For anything else, it answers “Error 400”.',
          why: '“Error 400” says only that something is wrong. Now the agent knows what to change.',
          deeper: [
            'Put the format into the description of the input, too. Then the first call can already be right.',
            'Your code could also accept “May 3”. But what about 3/5? In some countries that’s in March, in others in May. Then an error is safer than a guess.',
            'An agent can still get stuck, so keep a limit for the number of steps. The lesson “Agents” has more on limits.',
          ],
          animation: 'tools-an-agent-uses-well',
        },
        {
          id: '44-5',
          type: 'match',
          question: 'Match each problem with its fix.',
          pairs: [
            ['It mixes up two similar tools', 'Make one tool out of them'],
            ['It invents a type of room', 'Offer a fixed list of types'],
            ['It gets 5,000 rooms back', 'Return only the ten that fit best'],
            ['It repeats a call that failed', 'Say in the error what would work'],
          ],
          setup: 'You read what an agent did in your booking system.',
          why: 'Each fix is in another place: the tool itself, its inputs, its result or its error.',
          deeper: [
            'Keep two tools apart if one only reads and the other changes something. Then you can let the first one run freely, and ask a person before the second one.',
            'With a fixed list, some providers make sure that the model can’t send anything else. The lesson “Structured output” is about such fixed formats.',
            'If you leave rooms out, say so: “10 of 5,000. Name a floor to see others.” Otherwise the agent believes that there are only ten.',
          ],
        },
        {
          id: '44-6',
          type: 'pick',
          question: 'Which inputs should the model fill in for the tool book_room? Pick all that apply.',
          right: ['The day', 'The number of people'],
          wrong: ['Who is logged in', 'What time it is now'],
          setup: 'Someone writes to your office bot: “We need a room on Tuesday, for six people.”',
          why: 'These two are in the message. Your code already knows the other two.',
          deeper: [
            'Every input is a chance for a mistake. What the model doesn’t fill in, it can’t get wrong.',
            'It’s safer, too. If the model says who is logged in, a trick question can turn it into somebody else. The lesson “Tool use” has an example.',
            'To turn “Tuesday” into a date, the model must know what day it is today. It has no clock, so let your code write the date into the text.',
          ],
        },
        {
          id: '44-7',
          type: 'choice',
          question: 'Which description helps the agent most?',
          right: '“Finds free rooms for one day. For desks, use find_desk.”',
          wrong: [
            '“Useful tool for many questions about the office.”',
            '“Calls /v2/rooms and returns the answer as JSON.”',
          ],
          setup: 'Your agent has one tool for rooms and one for desks.',
          why: 'It says what you get, and when another tool is the right one.',
          deeper: [
            'The sentence about /v2/rooms is true, but it describes how the tool works inside. The agent needs to know what the tool is good for.',
            'Here’s a quick test: show a colleague only the names and descriptions, and read out five requests. Do they choose the same tools as you?',
            'New words can help with one request and harm another. So try all your requests again. The lesson “Did the job really get done?” shows how to test an agent.',
          ],
        },
      ],
    },
    {
      id: 422,
      name: 'Did the job really get done?',
      summary:
        'Let the agent do the same job several times from the same start. Then check what has really changed, not what it says.',
      example:
        'A new dishwasher shows “finished”, but you still look at the plates. And one clean load doesn’t tell you if the next one will be clean, too.',
      diagram: 'Same start > 3 runs > check the result* > 2 of 3 · Failed run > first wrong step > fix > test again',
      steps: [
        'Prepare the same start for each run, for example a fresh copy of made-up data.',
        'Let the agent do the whole job several times. Even with the same task, it doesn’t always take the same steps.',
        'After each run, let code compare the data with what should be there. Is the change right, and is everything else as before?',
        'If a run fails, read its steps from the beginning. Fix the first one that went wrong, because later mistakes often come from it.',
      ],
      useWhen:
        'Do it before real users get the agent, and again after every change to its rules, its tools or its model.',
      avoidWhen:
        'Don’t demand one fixed order of steps, because more than one way can be good. Check a step only if it’s a rule, such as asking a person before it deletes something.',
      cost: 'Ten runs cost about ten times as much as one, and you need test data that never reaches real people. Few runs are cheap, but they can be luck: an agent that fails half the time still gets three out of three right in one of eight tries.',
      remember: 'An agent’s word isn’t a result. Check what has really changed, and let it do the job more than once.',
      animation: 'did-the-job-really-get-done',
      questions: [
        {
          id: '44-8',
          type: 'choice',
          question: 'Your agent takes people off a newsletter list. What should its test check?',
          right: 'That Leo is gone and all others are still there',
          wrong: ['That its last message says Leo was removed', 'That it searched for Leo first and then deleted'],
          setup: 'In the test, the agent gets the message: “Please take Leo off the list.”',
          why: 'Only the list shows if the job is done, and if nothing else has changed.',
          deeper: [
            'The agent writes its last message from what it has read. If a failed step looked fine to it, the message is wrong, too.',
            'The part about the others matters. An agent that empties the whole list has removed Leo, too.',
            'Some jobs end with a text and not with changed data. Then score the text, as in the lesson “Evals: testing AI features”.',
          ],
          animation: 'did-the-job-really-get-done',
        },
        {
          id: '44-9',
          type: 'true-false',
          question: 'An agent that fails half the time can still get three runs out of three right.',
          isTrue: true,
          setup: 'Your agent got its first three runs right, and a teammate wants to give it to all users today.',
          why: 'It happens in one of eight tries. So three good runs are a start, not a proof.',
          deeper: [
            'The math: a half times a half times a half is one eighth. The same agent gets twenty good runs in a row in less than one of a million tries.',
            'How many runs are enough depends on the damage. A wrong line in your own notes is annoying. A wrong payment is much worse.',
            'It’s the same when you compare two versions. With 4 of 5 for one and 3 of 5 for the other, you don’t know yet which is better.',
          ],
        },
        {
          id: '44-10',
          type: 'order',
          question: 'A run failed. Put the steps in order.',
          steps: [
            'Read the run from its first step',
            'Find the first step that went wrong',
            'Fix what caused it',
            'Start all runs again with fresh data',
            'Compare the new score with the old one',
          ],
          setup: 'Your agent moves appointments. In one of five runs, the wrong day was in the calendar.',
          why: 'First find the cause, then fix it, and then let new runs show if it helped.',
          deeper: [
            'Say the agent looks at the wrong week in step 2. Steps 3 to 6 are fine, but for the wrong week. A fix in step 6 would change nothing.',
            'You can do this only if every step is saved, together with the full answer of each tool.',
            'Sometimes the agent is right and the test is wrong. Then fix the test, and run everything again as well.',
          ],
        },
        {
          id: '44-11',
          type: 'pick',
          question: 'What makes this a fair test? Pick all that apply.',
          right: [
            'Each run gets a fresh copy of the data',
            'Code compares the data at the end',
            'You count all the runs, also the bad ones',
          ],
          wrong: ['The agent grades its own work', 'You stop after the first good run'],
          setup: 'You want to know how often your agent gets a job right.',
          why: 'Same start, a check that doesn’t rely on the agent, and an honest count.',
          deeper: [
            'Without a fresh copy, the second run finds a calendar where the appointment has already moved. It has nothing left to do, and still passes.',
            'Later, add more jobs: an appointment that doesn’t exist, two with the same name, or a day that’s full.',
            'If code can’t check something, such as a friendly tone, another model can. Test it first: the lesson “Checking an AI judge” shows how.',
          ],
        },
      ],
    },
    {
      id: 423,
      name: 'One program, not forty calls',
      summary:
        'If one simple rule fits many items, the agent can write a short program that calls your tool for each of them. The model then reads only the result.',
      example:
        'Somebody checks the 40 lamps in your building. You don’t want 40 phone calls. You want one note: “Numbers 12 and 26 are broken.”',
      diagram: 'Model > tool call > result > again, 40 times · Model > program > sandbox: 40 calls* > 2 results',
      steps: [
        'You decide which tools a program may use. And you prepare a sandbox: a closed area where the program can reach only these tools.',
        'The model writes a short program: call the tool for each item, and keep only what fits the rule.',
        'The program runs in the sandbox. The single results stay in there.',
        'Only the short answer goes into the text that the model reads.',
      ],
      useWhen: 'Use it for many similar calls, or when a long result has to be filtered, sorted or added up.',
      avoidWhen:
        'Don’t use it for one or two calls, or where no simple rule can decide, such as “Does this customer sound angry?” And keep actions that need a person’s yes out of the program.',
      cost: 'You run code that nobody has read. So the sandbox needs limits for time and memory, and it must not contain any secrets. For a short job, the program can cost more than it saves.',
      remember:
        'If one simple rule fits many items, let the agent write a program for it. Run that program in a sandbox.',
      animation: 'one-program-not-forty-calls',
      questions: [
        {
          id: '44-12',
          type: 'choice',
          question: 'An agent must find the late ones among 200 parcels. What fits best?',
          right: 'A short program that checks every date',
          wrong: ['200 calls, and the model reads every date', 'A second agent that makes the 200 calls'],
          setup: 'You have a tool that returns the delivery date of one parcel.',
          why: '“Late” is a simple rule, so code can decide it. The model needs only the short list.',
          deeper: [
            'A second agent would keep the dates out of the first one’s text. But then a model still reads all 200, and you pay for that.',
            'Code compares each date in the same way. A model that reads 200 dates can miss one.',
            'If you can change the tool, there’s an even simpler way: one that returns all late parcels at once. Then you need one call and no program.',
          ],
          animation: 'one-program-not-forty-calls',
        },
        {
          id: '44-13',
          type: 'match',
          question: 'Match each job with the way that fits.',
          pairs: [
            ['Find the unpaid ones among 300 invoices', 'A program that calls the tool'],
            ['Look up the date of one invoice', 'One normal tool call'],
            ['Find the angriest of five letters', 'The model reads them all'],
            ['Delete a customer’s account', 'A call that a person confirms'],
          ],
          setup: 'Your agent helps in the office of a small company.',
          why: 'A program fits many items with one simple rule. The other jobs are a single call, need judgment, or can’t be undone.',
          deeper: [
            'You can mix the ways. A program picks this week’s 12 letters out of 900, and then the model reads those 12.',
            'A person can look at one account and say yes. If a program deletes 50 in a second, there’s no time to look.',
            'Even without a program, a model can often ask for several tools at once. That saves time, but it still reads every result.',
          ],
        },
        {
          id: '44-14',
          type: 'pick',
          question: 'How do you set up the sandbox? Pick all that apply.',
          right: ['With a limit for time and memory', 'With only the tools for this job', 'Without any secrets in it'],
          wrong: [
            'With your database password, so that it can log in',
            'With open internet, so that it can load packages',
          ],
          setup: 'From now on, your agent may write programs and run them.',
          why: 'Nobody has read the program before it starts. So make sure that it can’t do much harm.',
          deeper: [
            'How can the program use your tools if it’s locked in? The sandbox passes each call to your code. Your code checks it, runs the tool and sends back the result.',
            'The time limit ends a program that would run forever, for example because of a mistake in a loop.',
            'No sandbox is completely safe, so don’t rely on it alone. The lesson “Inside a coding agent” has more about them.',
          ],
        },
        {
          id: '44-15',
          type: 'choice',
          question: 'A bot looks up one order per question. What’s most likely if it writes a program for each lookup?',
          right: 'It costs more, because programs are longer',
          wrong: ['It costs less, because code is cheap', 'It costs the same, with the same tool'],
          setup: 'Each question needs one call, and the result is only two lines long.',
          why: 'There’s nothing to filter, but the model has to write a whole program and not one short call.',
          deeper: [
            'A program saves tokens when there are many results or long ones, and the answer is short.',
            'You can find out for your own bot: let it answer twenty typical questions in both ways, and compare the cost and the number of right answers.',
            'Some providers offer all this ready-made, often under the name **programmatic tool calling**. You then choose for each tool if a program may call it.',
          ],
        },
      ],
    },
    {
      id: 424,
      name: 'One agent or helpers?',
      summary:
        'A helper is a second agent with its own context window. It can read a lot for the main agent, but it usually knows only what its task says.',
      example:
        'You ask a friend to buy a cake, but you forget to say that one guest can’t eat nuts. Your friend does everything right, and it’s still the wrong cake.',
      diagram: 'Main agent > task + limits* > helper reads 30 pages > short report > main agent',
      steps: [
        'Start with one agent, and test how often it gets the job right.',
        'Look for a part with a lot to read and a short answer, such as: “Which of these 30 contracts end this year?”',
        'Give this part to a helper. Write down the goal, the limits, what you already know, and what the report must say.',
        'The helper works in its own context window. The main agent gets only the report, checks it, and decides.',
      ],
      useWhen:
        'Use helpers for separate searches that can run at the same time, or for a second look by an agent that hasn’t seen the work.',
      avoidWhen:
        'Don’t split up steps that build on each other. And don’t let several agents change the same thing, because one can undo what another has just done.',
      cost: 'Several agents often use many more tokens than one. And details can get lost twice: on the way into the task, and on the way into the report.',
      remember: 'A helper knows only what you hand over. So write down every limit, even the ones that seem obvious.',
      animation: 'one-agent-or-helpers',
      questions: [
        {
          id: '44-16',
          type: 'choice',
          question:
            'A helper’s report is well written, but every hotel in it is too expensive. What’s the likely cause?',
          right: 'The budget wasn’t in its task',
          wrong: ['It forgot the budget while reading', 'It didn’t look at enough hotels'],
          setup: 'You told the main agent your budget an hour ago.',
          why: 'You told the main agent, not the helper. A helper usually can’t see your chat, only its task.',
          deeper: [
            'It can’t forget what it never got. And it doesn’t know that something is missing, so it won’t ask.',
            'Let it write into the report what it assumed, for example: “No budget was given, so I took all prices.” Then the main agent notices the gap.',
            'Some systems can give a helper a copy of the whole chat. Then nothing is missing, but its window is already partly full when it starts.',
          ],
          animation: 'one-agent-or-helpers',
        },
        {
          id: '44-17',
          type: 'choice',
          question: 'Which job can you split up best between helpers?',
          right: 'Compare the prices of five suppliers',
          wrong: ['Book a flight, then a hotel for those days', 'Write one letter, one paragraph each'],
          setup: 'Every helper would get one part and work alone.',
          why: 'You can look up each supplier alone. In the other jobs, each part depends on the one before.',
          deeper: [
            'The five can work at the same time, so you wait only for the slowest one.',
            'Give all of them the same questions: price, delivery time, smallest order. Otherwise you can’t compare the five reports.',
            'Studies found both: with several agents, some jobs went much better than with one, and some much worse. Jobs with separate parts got better, and jobs where each step needs the one before got worse. So test it with your own job.',
          ],
        },
        {
          id: '44-18',
          type: 'pick',
          question: 'What do you write into the task for a helper? Pick all that apply.',
          right: ['The budget and other limits', 'What you already know', 'What the report must say'],
          wrong: ['Your complete chat, to be safe', 'That it should do its best'],
          setup: 'The helper will look for a place where your team can meet.',
          why: 'With a goal and these three, it can work alone. The other two don’t make the task any clearer.',
          deeper: [
            'Here’s a complete task: “Find three places in Porto for 20 people on 3 May, for up to 400 euros. The Rio is full. For each place, I need the price, the address and a link.”',
            'The sentence about the Rio saves the helper a search. Without it, it might suggest the Rio first.',
            'If the chat is full of old ideas, the helper has to find out which ones still count. A few clear sentences are easier to follow.',
          ],
        },
        {
          id: '44-19',
          type: 'choice',
          question: 'A helper reports: “All five suppliers deliver on Sundays.” What should the main agent do?',
          right: 'Check one or two of them at the source',
          wrong: ['Rely on it, because the helper read it all', 'Read all the pages again to be sure'],
          setup: 'Your shop opens on a Sunday, and without goods it can’t sell anything.',
          why: 'A report can leave something out. A few checks show that, without doing all the work twice.',
          deeper: [
            'Maybe one page says “on Sundays, but only in summer”. If the report leaves that out, the main agent can’t know it.',
            'Ask for a link to each fact. Then a check takes one step and not a new search.',
            'When you test the whole system, check the end result, too, not only the reports.',
          ],
        },
      ],
    },
  ],
};
