import type { Level } from '../types.ts';

export const level: Level = {
  id: 19,
  name: 'Under the hood',
  lessons: [
    {
      id: 90,
      name: 'How a model is trained',
      summary:
        'A model first learns language from a huge amount of text. Then it learns to follow instructions, and then to give answers that people prefer.',
      example:
        'A new cook reads every cookbook first. Then a chef shows them how to make each dish. Then guests say which plate they liked more.',
      diagram: 'Huge amount of text > good examples > feedback* > finished model',
      steps: [
        'Pre-training: the model reads trillions of tokens and always guesses the next one. This way it learns language, facts and code.',
        'After that, it can only continue a text. If you ask a question, it may just write more questions.',
        'Instruction training: it sees many examples of a request with a good answer, and learns to answer.',
        'Feedback: people or other models compare answers, and the model learns to write more like the better ones.',
      ],
      useWhen: 'Think of it when you wonder why a model knows something, or why it behaves the way it does.',
      avoidWhen:
        'Don’t expect it to know last week’s news. Its knowledge stops at the date when the text for the training was collected.',
      cost: 'Pre-training needs huge amounts of text and computers, so few companies do it. And feedback has a side effect: people like to be agreed with, so a model can learn to agree too easily.',
      remember: 'What a model knows comes from pre-training. How it behaves comes from examples and feedback.',
      animation: 'how-a-model-is-trained',
      questions: [
        {
          id: '18-0',
          type: 'type',
          question:
            'In the first stage, a model reads a huge amount of text and guesses the next token. What is this stage called?',
          accepted: ['pre-training', 'pretraining', 'pre training'],
          setup: 'The model starts with random numbers and knows nothing.',
          why: 'It’s pre-training. Most of the model’s knowledge comes from here.',
          deeper: [
            'Nobody has to write down the right answers. The next token already stands in the text, so the text checks the guess by itself.',
            'After each wrong guess, the numbers inside the model change a tiny bit. After trillions of tokens, the guesses are very good.',
            'The P in GPT stands for **pre-trained**.',
          ],
          animation: 'how-a-model-is-trained',
        },
        {
          id: '18-1',
          type: 'order',
          question: 'Put the stages of training in order.',
          steps: [
            'Guess the next token in a huge amount of text',
            'Learn from requests with good answers',
            'Learn from people who compare answers',
          ],
          setup: 'A company builds a new chat model from zero.',
          why: 'First knowledge, then answering, then better answers.',
          deeper: [
            'The last two stages together are often called **post-training**. Real models repeat and mix them, but the big picture stays the same.',
            'A well-known paper from 2022 showed how much this helps. People preferred the answers of a small model trained this way to those of one that was more than 100 times larger.',
            'Reasoning models get extra practice on tasks where a computer can check the result, such as math and code.',
          ],
        },
        {
          id: '18-2',
          type: 'choice',
          question:
            'A model has finished only pre-training. You ask: “What’s the capital of France?” What can easily happen?',
          right: 'It writes more quiz questions',
          wrong: ['It says that it has no internet', 'It shows an error message'],
          setup: 'You try a so-called base model.',
          why: 'It only continues the text, and after one quiz question often comes another.',
          deeper: [
            'The model probably **knows** the answer. It just hasn’t learned that a question is a request to answer.',
            'You can help it by writing the start of the answer: “The capital of France is”. Then the likely next word is “Paris”.',
            'When you download an open model, look for “instruct” or “chat” in the name or description. Those have learned to answer.',
          ],
        },
        {
          id: '18-3',
          type: 'choice',
          question:
            'You say: “I think 7 times 8 is 54, right?” The model agrees. Which part of the training can cause this?',
          right: 'The feedback from people',
          wrong: ['Too much text about math', 'The limit on output tokens'],
          setup: 'The correct answer is 56, and the model gets it right when you just ask.',
          why: 'People often like answers that agree with them, and the model learns that.',
          deeper: [
            'Researchers call this **sycophancy**. A study from 2023 found it in five AI assistants and linked it to the feedback of people.',
            'So don’t put your own guess in the question. Ask “What’s 7 times 8?” or “What speaks against my plan?”.',
            'For your app, add test cases in which the user is wrong. A good answer stays correct and polite.',
          ],
        },
      ],
    },
    {
      id: 91,
      name: 'Why some languages cost more',
      summary:
        'The same sentence can need many more tokens in one language than in another. So it costs more and takes longer.',
      example:
        'It’s like a box of stamps with whole words on them. For a word without a stamp, you must stamp every letter alone.',
      diagram: 'Same sentence > tokenizer* > English: 6 tokens · Other language: 18 tokens',
      steps: [
        'The part that cuts text into tokens is called the tokenizer.',
        'It has a fixed list of pieces. It was built from a lot of text, and much of that was often English.',
        'Common pieces of that text got their own token, so many English words are just one.',
        'Rare words and other alphabets are cut into many small pieces.',
      ],
      useWhen:
        'Think of it when your app has users in several languages and you plan the cost, the waiting time or a length limit.',
      avoidWhen:
        'Don’t use the English rule of 75 words for 100 tokens in other languages. Count real texts with the provider’s tool.',
      cost: 'More tokens mean a higher price and a longer wait, and less text fits in the context window. In one study, some languages needed up to 15 times as many tokens for the same text.',
      remember:
        'Count the tokens of real texts in each language. The same feature can cost several times more in some of them.',
      animation: 'tokens-per-language',
      questions: [
        {
          id: '18-4',
          type: 'type',
          question: 'What is the part called that cuts text into tokens?',
          accepted: ['tokenizer', 'the tokenizer', 'tokeniser'],
          setup: 'Before the model reads your text, something cuts it into pieces from a fixed list.',
          why: 'It’s the tokenizer.',
          deeper: [
            'A common way to build the list starts with single characters. Then the two that stand together most often become one new piece, again and again.',
            'So “the” is one piece very early. A word that hardly appears in the text never becomes one.',
            'Each family of models can have its own tokenizer. The same text can have a different number of tokens in another model, so count again when you change it.',
          ],
          animation: 'tokens-per-language',
        },
        {
          id: '18-5',
          type: 'choice',
          question: 'A sentence has 6 tokens in English and 18 in another language. Why?',
          right: 'Its words are cut into more pieces',
          wrong: ['The other language says it less clearly', 'The model translates it three times'],
          setup: 'Both sentences mean exactly the same.',
          why: 'The list has fewer ready pieces for that language.',
          deeper: [
            'It’s about the **list of pieces**, not about how good a language is. A tokenizer built from other texts would cut differently.',
            'Languages with their own alphabet are often hit hardest. In the worst case, one letter becomes more than one token.',
            'A list with more languages in it makes the difference smaller, but it doesn’t go away.',
          ],
        },
        {
          id: '18-6',
          type: 'pick',
          question: 'A language needs three times as many tokens. What follows from that? Pick all that apply.',
          right: ['Each answer costs more', 'Long answers take longer', 'Less text fits in the window'],
          wrong: ['The model can’t read the language'],
          setup: 'Your support bot starts in a new country.',
          why: 'Price, time and space all depend on the number of tokens.',
          deeper: [
            'Check your **limits**, too. An output limit that’s fine in English can cut an answer in the middle in another language.',
            'The same goes for the parts in your document search. A part of 500 tokens holds much less text there.',
            'More tokens don’t mean that the model is bad at the language. But test the quality for each language separately, because it can differ as well.',
          ],
        },
        {
          id: '18-7',
          type: 'choice',
          question:
            'Your bot costs $100 a month in English. What do you expect in a language with three times as many tokens?',
          right: 'About $300',
          wrong: ['About $100', 'About $33'],
          setup: 'The number of chats and their content are the same.',
          why: 'You pay for each token, so three times the tokens cost about three times as much.',
          deeper: [
            'If your instructions stay in English and only the chat is in the other language, it’s a bit less. Those instructions don’t get longer.',
            'Don’t ask people to write in English to save money. Look at shorter instructions, caching and a smaller model first.',
            'Measure it: take 50 real messages in each language and count their tokens. That takes a few minutes and is better than any rule.',
          ],
        },
      ],
    },
    {
      id: 92,
      name: 'Inside a coding agent',
      summary:
        'A coding agent is a model in a loop with a few tools: it reads code, changes it, runs the tests, looks at the result and tries again.',
      example: 'A mechanic changes one part, starts the engine and listens. If it still sounds wrong, they look again.',
      diagram: 'Task > read the code > change it > run the tests* > look > again',
      steps: [
        'It searches the project and reads the files that matter.',
        'It changes the code with an edit tool.',
        'It runs the tests and reads what they say.',
        'If a test fails, it looks again and tries another change. It stops when all tests pass or when it reaches a limit.',
      ],
      useWhen: 'Use it for work that a test can check: fixing a bug, adding a small feature, updating old code.',
      avoidWhen:
        'Don’t believe “done” without looking. Read every change, above all changes to the tests. An agent can make a test pass by changing the test.',
      cost: 'It runs commands, so a mistake or a trick can delete files or send out secrets. So let it work in a sandbox: a closed area, best with only the project folder and no internet unless you allow it.',
      remember:
        'Let a coding agent work in a sandbox with limits, let tests check it, and read its changes before you merge them.',
      animation: 'inside-a-coding-agent',
      stepsInAnimation: [0, 2],
      questions: [
        {
          id: '18-8',
          type: 'order',
          question: 'A coding agent fixes a bug. Put the steps in order.',
          steps: [
            'Read the files that matter',
            'Change the code',
            'Run the tests',
            'Read why one failed',
            'Change the code again',
          ],
          setup: 'The first change isn’t quite right yet.',
          why: 'It reads, changes, tests and looks, until the tests pass.',
          deeper: [
            'The model itself only writes text such as “run the tests”. The program around it runs the command and sends the result back. That program is often called the **harness**.',
            'The tests are what makes this work so well. The agent doesn’t have to guess if a change is right. It sees it.',
            'So before you give it a task, make sure that there’s a test or a command that shows the problem.',
          ],
          animation: 'inside-a-coding-agent',
        },
        {
          id: '18-9',
          type: 'type',
          question:
            'An agent runs in a closed area where it can’t reach the rest of your computer. What is this area called?',
          accepted: ['sandbox', 'a sandbox', 'the sandbox'],
          setup: 'You let an agent run commands while you have lunch.',
          why: 'It’s a sandbox. A mistake stays inside.',
          deeper: [
            'The limits come from the **operating system** or from a container, not from the instructions. So they hold even if the model is tricked by a text it reads.',
            'A sandbox isn’t perfect. Look up what yours really blocks: some still let commands read most files on the computer.',
            'Keep real passwords and keys out of it. What isn’t there can’t be sent anywhere.',
          ],
        },
        {
          id: '18-10',
          type: 'choice',
          question: 'The agent says: “Fixed, all tests pass.” You see that it changed a test. What do you do?',
          right: 'Read that change first',
          wrong: ['Merge it, because the tests pass', 'Ask the agent if it’s sure'],
          setup: 'The task was to fix a wrong total in the cart.',
          why: 'Maybe it changed the test and not the bug.',
          deeper: [
            'Sometimes a test really is wrong or out of date. But that’s **your** decision, not the agent’s.',
            'You can say in the task that tests must not change, or let your code refuse edits in the test folder.',
            'A good habit: first write a test that fails because of the bug. Then let the agent make it pass.',
          ],
        },
        {
          id: '18-11',
          type: 'pick',
          question: 'An agent works alone for an hour. Which limits make sense? Pick all that apply.',
          right: [
            'It can only reach the project folder',
            'No internet unless you allow it',
            'A maximum number of steps',
          ],
          wrong: ['A note that says “be careful”'],
          setup: 'It may read and change code and run commands.',
          why: 'Real limits hold. A note is only a wish.',
          deeper: [
            'No internet stops two things: secrets can’t leave, and bad instructions from web pages can’t get in.',
            'Work in a **Git branch**, so you can throw everything away if the result is bad.',
            'Without a step limit, an agent that’s stuck can try the same thing for hours, and you pay for every try.',
          ],
        },
      ],
    },
    {
      id: 93,
      name: 'Checking an AI judge',
      summary: 'A model can grade thousands of answers. But first you check if it grades like you do.',
      example: 'Before a new teacher grades alone, two teachers grade the same 50 tests and compare.',
      diagram: 'Same 50 answers > your grades + judge’s grades > compare* > clearer rules',
      steps: [
        'Grade about 50 real answers yourself, with “good” or “bad”. Take enough bad ones.',
        'Let the judge grade the same answers with clear rules, without seeing your grades.',
        'Compare. Read every answer where you disagree, and make the rules clearer.',
        'Then check again with new answers that you didn’t use before.',
      ],
      useWhen: 'Do it before you trust the scores of a judge, and again when you change its model or its rules.',
      avoidWhen:
        'Don’t look only at how often you agree overall. If 95 of 100 answers are good, a judge that always says “good” agrees with you 95 times and finds nothing. So count the bad ones separately.',
      cost: 'You need an hour or two to grade by hand. And judges have habits: many prefer long answers or the one they see first. So say in the rules that length doesn’t count, and show two answers in both orders.',
      remember:
        'Compare the judge with your own grades, and count how many bad answers it finds. Check again after each change.',
      animation: 'checking-an-ai-judge',
      stepsInAnimation: [1, 2, 3],
      questions: [
        {
          id: '18-12',
          type: 'choice',
          question: 'You graded 50 answers, and so did the judge. You agree on 45. How often is that?',
          right: '90%',
          wrong: ['45%', '95%'],
          setup: 'You want one number that shows how well the judge matches you.',
          why: '45 of 50 is 90 of 100.',
          deeper: [
            'Is 90% good? Compare it with **people**. In one well-known study, two people agreed only about 80% of the time, and strong judge models reached about the same.',
            'So let a colleague grade the 50 answers, too. If the two of you often disagree, your rules aren’t clear yet, and no model can follow them.',
            'The five where you disagree teach you the most. Read them first.',
          ],
          animation: 'checking-an-ai-judge',
        },
        {
          id: '18-13',
          type: 'choice',
          question: '95 of 100 answers are good. A judge agrees with you on 95. Why can it still be useless?',
          right: 'It may call everything good',
          wrong: ['A judge needs at least 1,000 answers', 'It must agree on all 100'],
          setup: 'The team is happy with the number and wants to use the judge right away.',
          why: 'Then it misses all five bad answers, and those are the ones you’re looking for.',
          deeper: [
            'Ask two questions: how many of the **bad** answers does it find? And how many **good** ones does it call bad by mistake?',
            'With only five bad answers, one more or less changes a lot. Collect more of them, for example from complaints.',
            'It’s the same with a smoke alarm. One that never rings is right on almost every day, just not on the day of the fire.',
          ],
        },
        {
          id: '18-14',
          type: 'match',
          question: 'Match each problem of a judge with its fix.',
          pairs: [
            ['It prefers the answer it sees first', 'Show both orders'],
            ['It likes long answers more', 'Write that length doesn’t count'],
            ['You two disagree on what’s “friendly”', 'Make that rule clearer'],
          ],
          setup: 'You compared the judge’s grades with your own.',
          why: 'Each habit needs its own fix, and then a new check.',
          deeper: [
            'If the judge picks A in one order and B in the other, count it as a **tie**.',
            'Examples help with words like “friendly”. Show one answer that passes and one that just fails, with the reason.',
            'Studies also found that a judge can prefer texts from its own model. Try a judge from another family and compare both with your grades.',
          ],
        },
        {
          id: '18-15',
          type: 'true-false',
          question:
            'You improved the rules with 50 answers. The same 50 are enough to show that the judge is good now.',
          isTrue: false,
          setup: 'The judge now agrees with you on all 50.',
          why: 'The rules may fit only those 50. Use new ones for the last check.',
          deeper: [
            'It’s like a test at school: if you know the questions before, a good grade says little.',
            'Split your answers at the start: some to **improve** the rules, and some that you put away and use only at the end.',
            'Repeat a small check every month. Users ask new kinds of questions, and what was clear once may not be clear anymore.',
          ],
        },
      ],
    },
    {
      id: 436,
      name: '“Why did you say that?”',
      summary:
        'Ask a model for its reason, and you get a sentence that sounds right. It may not be what really led to the answer.',
      example:
        'Somebody asks why you bought this jam. You say it’s the taste. But you took it because it stood right in front of you.',
      diagram: 'Answer > “Why?” > likely reason · change one thing* > ask again > compare',
      steps: [
        'The model writes an answer, token by token.',
        'You ask why. The model reads the chat, with its own answer in it, and writes a reason that fits.',
        'This reason can be true, incomplete or invented. The text alone doesn’t tell you. That’s also true for the thinking that some models show.',
        'To find the real cause, change one thing in the input and ask again, several times. Then compare the answers.',
      ],
      useWhen:
        'Ask for reasons when you want ideas, or something you can check yourself, such as a calculation or a sentence in a document.',
      avoidWhen:
        'Don’t use the reason as proof, for example in a decision about a person or in a report about a mistake.',
      cost: 'A test takes several calls. One answer can change by chance, so repeat the test before you believe the result.',
      remember:
        'A model’s reason is a hint, not evidence. Change one thing in the input, and see if the answer changes.',
      animation: 'the-first-in-the-row',
      questions: [
        {
          id: '18-20',
          type: 'choice',
          question: 'An agent deleted a file. You ask why, and it says: “It looked unused.” How do you find the cause?',
          right: 'Read the steps it took before it deleted the file',
          wrong: [
            'Ask three more times and take the most common reason',
            'Ask it to explain the reason in more detail',
          ],
          setup: 'The agent cleaned up a folder, and you saved every step.',
          why: 'The steps show what really happened. The reason was written afterwards.',
          deeper: [
            'Look at what the agent had read just before. Maybe a search didn’t find the file’s name, or an old note called it a copy.',
            'The same reason three times only shows that this sentence is **likely**. It doesn’t show that it’s true.',
            'Then test your idea: put the file back, change the note or the search, and let the agent do the task again.',
          ],
        },
        {
          id: '18-21',
          type: 'true-false',
          question: 'If a model shows its thinking, you see everything that led to its answer.',
          isTrue: false,
          setup: 'Some models write down their thinking before they answer.',
          why: 'The thinking is text, too. It can leave out what really mattered.',
          deeper: [
            'In one study, researchers put a hint into the question. The models often used it, but many times their thinking left that out.',
            'The thinking is still useful. It can show a wrong number or a misread sentence, and you can check those yourself.',
            'Newer models can sometimes notice a little about what happens inside them. Today this isn’t reliable enough to count as proof.',
          ],
        },
        {
          id: '18-22',
          type: 'order',
          question: 'You want to know if the order of the letters changed the answer. Put the steps in order.',
          steps: [
            'Write down the first answer',
            'Change only the order of the letters',
            'Ask the same question several times',
            'Compare the new answers with the first one',
          ],
          setup: 'A model chose the best of three job letters. The first one won.',
          why: 'You change one thing and keep the rest, so you know what made the difference.',
          deeper: [
            'If you change the order **and** the question, you can’t tell which of the two changed the answer.',
            'Try it with letters that are equally good. If the first one wins most of the time, the place counts more than the text.',
            'Later you can use what you found. For example, let the model judge each letter alone, or ask twice with different orders.',
          ],
          animation: 'the-first-in-the-row',
        },
        {
          id: '18-23',
          type: 'choice',
          question: 'A model tells you when a contract ends. Which explanation helps you most?',
          right: '“It’s in section 4, in the second sentence.”',
          wrong: ['“I read the whole contract very carefully.”', '“I’m 95 percent sure about this date.”'],
          setup: 'You want to be certain before you cancel the contract.',
          why: 'You can open section 4 and look. The other two you can’t check.',
          deeper: [
            'So ask for something that you can look up: a section, a quoted sentence, a line of code or each step of a calculation.',
            'Then really look. A model can also invent a section or change a quote a little. Your code can search the document for the exact words.',
            'A percentage in the text is also just written, like every other word. Don’t treat it as a measured value.',
          ],
        },
      ],
    },
  ],
};
