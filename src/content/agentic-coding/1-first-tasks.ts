import type { Level } from '../types.ts';

export const level: Level = {
  id: 40,
  name: 'First tasks',
  lessons: [
    {
      id: 400,
      name: 'What to hand over',
      opening: {
        question:
          'You ask an agent for two things: sort the notes by date, and make the page nicer. Which one takes more of your time?',
        right: 'Making the page nicer',
        wrong: ['Sorting the notes', 'Both take the same time'],
        why: 'You can check a sorted list in seconds. But nothing can tell you that a page is “nicer”, so you go back and forth.',
      },
      summary:
        'Hand over work that you can check quickly. Choose by how easy the result is to check, not by how hard the work looks.',
      example:
        'You ask a new kitchen helper to set the table first. One look tells you if a fork is missing. The wedding cake can wait.',
      diagram: 'Small task > AI agent > quick check* > done',
      steps: [
        'Before you hand over a task, finish this sentence: “I’ll know it’s right when …”',
        'Can you finish it with something that you can see or run? Then it’s a good first task, for example a small bug that you can repeat.',
        'If only your taste can decide, make the task smaller until a part of it can be checked.',
        'Think about the damage, too. Don’t start where a mistake is expensive, such as payments or logins.',
      ],
      useWhen:
        'Words such as “nicer”, “cleaner” or “faster” in your task are a warning. Each one needs a number or an example before anyone can aim at it.',
      avoidWhen:
        'When you only want ideas, nothing has to be right. Let the agent try three designs, look at them, and throw the code away.',
      cost: 'It’s tempting to give away the biggest job first. Then you get hundreds of changed lines back, and you can’t tell if they’re right.',
      whyItMatters:
        'An agent can write code faster than you can check it. So checking is the slow part, and you decide how slow when you choose the task. Agentic coding means that an agent plans and does the coding work towards your goal. Many say “vibe coding” when nobody really reviews that code, and “agentic engineering” when a person owns the design, the tests and the quality.',
      related: [92],
      animation: 'what-to-hand-over',
      whatNext: {
        frame: 3,
        question: 'The agent makes the page “nicer” and sends it back. What happens next?',
        right: 'You ask for one change after another',
        wrong: ['A test says that it’s nicer now', 'The agent sees by itself what you like'],
        why: 'Only your taste can decide here, and the agent doesn’t know your taste.',
      },
      stepsInAnimation: [2],
      questions: [
        {
          id: '40-0',
          type: 'choice',
          question: 'Which job do you give an agent first?',
          right: 'A small bug, because you can repeat it',
          wrong: ['The payment code, because it’s the most work', 'A new design, because no test can fail'],
          setup: 'You try a coding agent for the first time, in a project that matters to you.',
          why: 'You see at once if the bug is gone.',
          deeper: [
            'Do the same steps that caused the bug again. If it’s gone, this part is done, and you didn’t have to trust anybody.',
            'Payment code can be a fine job for later. It needs good tests first, because a mistake there costs real money.',
            'A design without a test isn’t a safe choice. It only means that **nothing can tell you** if it’s right.',
          ],
          animation: 'what-to-hand-over',
        },
        {
          id: '40-1',
          type: 'pick',
          question: 'Which tasks have a quick check? Pick all that apply.',
          right: [
            'Show the newest note first',
            'Fix the crash when a title is empty',
            'Show the number of notes above the list',
          ],
          wrong: ['Make the code cleaner', 'Make the program feel faster'],
          setup: 'This is your list of ideas for a small notes program.',
          why: 'You can run these three and see if they’re right. “Cleaner” and “feel faster” don’t say when they’re done.',
          deeper: [
            '“Feel faster” gets a check when you add a number: “With 1,000 notes, the list opens in less than a second.”',
            '“Cleaner” gets one when you name a single thing: “The same date code is in three files. Keep it in one, and all tests still pass.”',
            'Some work never gets a quick check, such as the text for your home page. An agent can still help. Just plan the time to read it yourself.',
          ],
        },
        {
          id: '40-2',
          type: 'true-false',
          question: 'The harder a task looks, the less you should give it to an agent.',
          isTrue: false,
          setup: 'A teammate gives the agent only tiny jobs, because “big ones are too hard for it”.',
          why: 'What counts is how well you can check the result.',
          deeper: [
            'Giving a function a new name in 80 files is a lot of work by hand. But the tests and the type check quickly show if something is broken.',
            'Changing one number in a price rule looks easy. If no test covers it and nobody remembers why it’s there, it’s a bad first task.',
            'What agents can do changes all the time. The question “How will I check it?” stays the same.',
          ],
        },
        {
          id: '40-3',
          type: 'choice',
          question: 'You finish the sentence “I’ll know it’s right when …”. Which ending shows that the task is ready?',
          right: 'The total under the list shows 3 again',
          wrong: ['The agent says that it’s finished', 'The new code looks professional to me'],
          setup: 'The total under your list of notes shows 4, but there are only 3 notes.',
          why: 'Everybody who looks gets the same answer: it shows 3, or it doesn’t.',
          deeper: [
            '“Finished” is what the agent **says**. The total is something that you can **see**.',
            'Code can look professional and still count wrong. Looks tell you little about whether it works.',
            'A check helps the agent, too. If it can run the check itself, it notices its own mistake and tries again. The lesson “Inside a coding agent” in the LLM path shows how.',
          ],
        },
      ],
    },
    {
      id: 401,
      name: 'A safe place to start',
      opening: {
        question: 'An agent deletes the wrong folder in your project. What decides how bad that is?',
        right: 'If you saved everything before it started',
        wrong: ['How good its model is', 'How politely you asked it to be careful'],
        why: 'With a saved version, you get the folder back in seconds. Without one, a better model doesn’t bring it back, and neither does a polite request.',
      },
      summary:
        'Before an agent runs for the first time, make its mistakes cheap. Save the project in Git, and keep secrets and real data out of its reach.',
      example:
        'Before children paint, you put an old cloth on the table and take the good plates away. Then spilled paint is no problem.',
      diagram: 'Save in Git > hide secrets > set limits* > start the agent',
      steps: [
        'Save everything in Git and start a new branch. That’s a separate line of work, so your main version stays as it is.',
        'Look for secrets in the folder: passwords, keys, data of real people. Move them away, and use made-up ones for practice.',
        'Look up what your agent may do without asking you. Tools differ a lot here.',
        'Set it so that it has to ask before it reaches outside the project, for example to send something or to use a real database.',
      ],
      useWhen:
        'Some things Git can’t bring back: a sent email, a deleted row in a database, a file outside the project, or a file that you never saved in Git.',
      avoidWhen:
        'Files in your project that are saved in Git can break without harm. So you can let the agent try things there.',
      cost: 'A new branch feels like a wall, but it isn’t one. An agent’s commands often run with your own rights. Then they can reach your other folders, your keys and the internet.',
      whyItMatters:
        'Every agent makes a wrong move at some point. If you can undo it in a minute, you can let it work. If you can’t, you have to watch every step.',
      related: [40, 92],
      animation: 'a-safe-place-to-start',
      whatNext: {
        frame: 4,
        question: 'Now the agent sends an email to a customer by mistake. What can Git do about it?',
        right: 'Nothing, because the email is gone',
        wrong: ['Bring it back, like the deleted file', 'Stop it, because you work on a branch'],
        why: 'Git knows only the files that you saved in it.',
      },
      questions: [
        {
          id: '40-4',
          type: 'choice',
          question: 'An agent made a mess. Which part can Git not bring back?',
          right: 'Rows that it deleted in a real database',
          wrong: ['A file that it deleted in the project', 'Ten project files that it changed at once'],
          setup: 'You work on a new branch. All project files were saved in Git before the agent started.',
          why: 'Git knows only the files that were saved in it.',
          deeper: [
            'Changed and deleted files are easy. In the main folder of your project, `git restore --staged --worktree .` brings back your last saved version. It also removes your own unsaved changes, so look at them first.',
            'New files are different. If one was already added with `git add`, this command deletes it. All the others stay: `git status` lists them, and you delete the ones you don’t want.',
            'For a database, you need a **backup**. Even better is a copy with made-up data, so that the agent never touches the real one.',
          ],
          animation: 'a-safe-place-to-start',
        },
        {
          id: '40-5',
          type: 'true-false',
          question: 'On a new branch, an agent can’t reach anything outside your project.',
          isTrue: false,
          setup: 'A teammate says: “I made a branch, so nothing can happen.”',
          why: 'A branch keeps versions apart. It isn’t a wall.',
          deeper: [
            'If a command runs with your rights, it can open what you can open: your photos, your other projects, your keys.',
            'A real wall comes from the computer, not from Git. It’s called a **sandbox**: a closed area that contains only what the agent needs. The lesson “Inside a coding agent” in the LLM path explains it.',
            'Some agents start in a sandbox, others don’t, and an update can change it. So read the page about permissions in the documentation of yours.',
          ],
        },
        {
          id: '40-6',
          type: 'pick',
          question: 'What do you do before the first run? Pick all that apply.',
          right: [
            'Save all files in Git',
            'Move real passwords out of the folder',
            'Look up what it may do without asking',
          ],
          wrong: ['Write “never delete anything” and rely on it', 'Log in as admin, so that nothing blocks it'],
          setup: 'You want to use an agent on a program that you’ve worked on for months.',
          why: 'These three help even if the agent makes a mistake. A sentence is only a request.',
          deeper: [
            'You can still write “never delete anything”. It makes the mistake less likely, but it doesn’t stop it.',
            'If the model runs at a provider, the files that the agent reads are usually sent there. So a password can leave your computer without anyone doing anything wrong.',
            'Was a password ever saved in Git? Then it’s still in the old versions, even if you delete it now. Change it. The lesson “Least privilege and secrets” in the Cybersecurity path has more on this.',
          ],
        },
        {
          id: '40-7',
          type: 'order',
          question: 'The agent changed ten files, and now your program doesn’t start. Put the steps in order.',
          steps: [
            'Stop the agent',
            'Look at what has changed',
            'Go back to the last saved version',
            'Run the program again',
          ],
          setup: 'You saved everything in Git an hour ago, when it worked.',
          why: 'First stop, then look, then go back, and then check that it works.',
          deeper: [
            'If the agent is still running while you go back, it can write into the files again.',
            'Look before you go back. Maybe you changed something yourself in that hour, and going back would remove it, too.',
            'Running the program at the end shows that the saved version really works. That’s also why you save only what works.',
          ],
        },
      ],
    },
    {
      id: 402,
      name: 'A task with a finish line',
      opening: {
        question: 'You send the same short task to three agents: “Add a search.” What do you get?',
        right: 'Probably three different searches',
        wrong: ['The same search three times', 'Nothing, because the task is too short'],
        why: 'Many results fit these three words. Where you say nothing, each agent has to guess.',
      },
      summary:
        'A good task says three things: what must be true at the end, what must stay the same, and where to look.',
      example:
        '“Get something for dinner” can end with anything. “Bread and six eggs from the shop on the corner” ends with what you wanted.',
      diagram: 'Task > example + limits* > AI agent > the result you meant',
      steps: [
        'Say what must be true at the end, as an example with a result: “Searching for tea shows 2 of these 5 notes.”',
        'Add an example where nothing fits. What should people see then?',
        'Say what must stay the same, such as the format of the saved file, and what you don’t want, such as new packages.',
        'If you know where to look, say it: the file, the command that starts the program, or a similar part that already works.',
      ],
      useWhen:
        'Small words such as “recent”, “all” or “simple” can mean many things. Would a stranger understand the same as you?',
      avoidWhen:
        'You don’t have to list every line to change. Say what you want, and leave the way to the agent, unless the way matters to you.',
      cost: 'Without a finish line, the agent finishes anyway. It fills the gaps with guesses, and you may find them only weeks later.',
      whyItMatters:
        'The examples in your task are also your test. You write them once, the agent aims at them, and you use them to check the result.',
      related: [49],
      animation: 'a-task-with-a-finish-line',
      whatNext: {
        frame: 2,
        question:
          'You add an example: searching for “tea” must show 2 notes. In one of them, “tea” is only in the text. Which result no longer fits?',
        right: 'The search in the titles',
        wrong: ['The search in titles and text', 'All three of them'],
        why: 'It looks only at the titles, so it misses one of the two notes.',
      },
      questions: [
        {
          id: '40-8',
          type: 'choice',
          question: 'Your task says only: “Add a search.” Which sentence improves it most?',
          right: '“Searching for tea shows 2 of these 5 notes.”',
          wrong: ['“Work carefully, and think hard about it.”', '“Change lines 12, 30 and 41 in this way.”'],
          setup: 'Your notes program has five notes to try things out.',
          why: 'You and the agent can both check an example with a result.',
          deeper: [
            '“Think hard” doesn’t say what you want. The agent can think for a long time and still guess wrong.',
            'A list of lines does the agent’s work for it. And if line 30 is the wrong place, it may change it anyway.',
            'Write the result down **before** you see the code. Afterwards, it’s tempting to accept whatever the program shows.',
          ],
          animation: 'a-task-with-a-finish-line',
        },
        {
          id: '40-9',
          type: 'match',
          question: 'Match each sentence with the part of the task it belongs to.',
          pairs: [
            ['If nothing fits, it says “No notes found”', 'What must be true at the end'],
            ['The saved file keeps its format', 'What must stay the same'],
            ['The list is made in the file “notes”', 'Where to look'],
          ],
          setup: 'You write a task for a search in your notes program.',
          why: 'The end, the limits and the place: these three make a task clear.',
          deeper: [
            'The case where nothing fits is easy to forget. Without it, the program may show an empty screen, and people think that it’s broken.',
            '“Where to look” saves time in a big project. If you don’t know the place, leave it out. A wrong hint can send the agent to the wrong file.',
            'These parts are for code. The lesson “Clear prompts” in the LLM path shows what makes any request clear.',
          ],
        },
        {
          id: '40-10',
          type: 'fill',
          sentence: 'A good task says what must be {true} at the end, what must stay the {same}, and {where} to look.',
          extraWords: ['fast', 'why'],
          setup: 'You want to remember the three parts of a task.',
          why: 'With these three, the agent has much less to guess.',
          deeper: [
            'For a small task, a few sentences are enough. You don’t need a long document.',
            'Put them in a file next to your code. Then you can give the same task to a new chat without typing it again.',
            'Not sure what’s missing? Ask the agent: “What is unclear in this task?” Its questions show you the gaps.',
          ],
        },
        {
          id: '40-11',
          type: 'choice',
          question:
            'The search works, but the agent also changed all the colors. Which sentence was missing in the task?',
          right: '“Change only what the search needs.”',
          wrong: ['“Don’t make any mistakes, please.”', '“The search has to work really well.”'],
          setup: 'You asked for a search and gave two good examples.',
          why: 'This sentence says where the task ends.',
          deeper: [
            'Every extra change is something more to check, and nobody asked for it.',
            'The sentence helps, but it’s no guarantee. Look at the list of changed files at the end.',
            'Do you like the new colors? Make them a task of their own. Then you can check them alone, and undo them alone.',
          ],
        },
      ],
    },
    {
      id: 403,
      name: 'Look first, then plan',
      opening: {
        question: 'An agent has misunderstood something about your project. When is that easiest to fix?',
        right: 'While it’s only a sentence in a plan',
        wrong: ['After the first changed file', 'At the end, when you can see everything'],
        why: 'In a plan, you correct one sentence. Later, you correct all the code that was built on it.',
      },
      summary:
        'Let the agent read the project and write a plan before it changes anything. Then you correct a sentence, not code.',
      example:
        'Before builders open a wall, you look at the drawing together. On paper, you can move a door with a pencil.',
      diagram: 'Read the project > plan > you correct it* > code',
      steps: [
        'Ask for a plan only: “Read the project. What would you change, and in which files? Don’t change anything yet.”',
        'Read what it says about your project. Is anything wrong or missing?',
        'Compare the plan with your task. Is every example in it? Does every step belong to the task?',
        'Correct it in a sentence or two. Then let the agent build the first step.',
      ],
      useWhen:
        'Three things in a plan should make you stop: something untrue about your project, a new package, and a file that has nothing to do with the task.',
      avoidWhen:
        'A small change needs no plan. If a misunderstanding would be easy to see and quick to undo, just ask for the change.',
      cost: 'A plan can sound good and still be wrong. If you say yes without reading it, it only costs time.',
      whyItMatters:
        'You know things about your project that the agent can’t see. While it’s still planning, you can tell it with one sentence.',
      related: [92],
      animation: 'look-first-then-plan',
      whatNext: {
        frame: 3,
        question: 'Now the same task without a plan. Where does the wrong idea end up?',
        right: 'In every file that uses the notes',
        wrong: ['Only in the first file', 'Nowhere, because the code is new'],
        why: 'Nobody has seen the wrong idea, so all the code is built on it.',
      },
      questions: [
        {
          id: '40-12',
          type: 'choice',
          question: 'The plan adds a second date library, but your project already has one. What do you do?',
          right: 'Correct the plan before it writes any code',
          wrong: ['Let it finish, then ask it to clean up', 'Accept it, because it has read the project'],
          setup: 'You asked for a list of the notes from the last seven days.',
          why: 'Now it’s one sentence. Later it’s in many files.',
          deeper: [
            'Say it with the place: “We already have a date library. Use it in the same way as the list of notes does.”',
            'Not sure who’s right? Ask: “Why a second one?” Maybe it overlooked the first one, or maybe it has a good reason.',
            'An agent doesn’t always read every file. So “it has read the project” doesn’t mean that it has seen everything.',
          ],
          animation: 'look-first-then-plan',
        },
        {
          id: '40-13',
          type: 'order',
          question: 'A new feature will change several files. Put the steps in order.',
          steps: [
            'The agent reads the project',
            'The agent writes a plan',
            'You correct the plan',
            'The agent builds the first step',
            'You try out the first step',
          ],
          setup: 'You’ve written a clear task with two examples.',
          why: 'First read, then plan, then correct, and only then write code.',
          deeper: [
            'Many agents have a **plan mode** for this. The agent then normally can’t edit your files. But it may still run commands to look around, and a command can write files, too.',
            'If yours has no such mode, write “Don’t change anything yet.” An agent can overlook that. So look at `git status` after every plan: it should show nothing new.',
            'Ask for steps that you can try out one by one. “Write a helper function” shows you nothing. “The search finds notes” does.',
          ],
        },
        {
          id: '40-14',
          type: 'choice',
          question: 'Which of these changes needs no plan?',
          right: 'Correct a spelling mistake in one message',
          wrong: ['Save all the notes in a new file format', 'Let two people work on the same notes'],
          setup: 'All three are on your list for today.',
          why: 'If the agent gets it wrong, you see it at once and undo it in seconds.',
          deeper: [
            'A plan costs time, too: the agent writes it, and you read it. For a tiny change, that’s more work than the change.',
            'A new format sounds small. But what happens to the notes that people have already saved? A plan brings up such questions early.',
            'In between, ask yourself: could the agent misunderstand something here that would be annoying to undo? If yes, ask for a plan.',
          ],
        },
        {
          id: '40-15',
          type: 'pick',
          question: 'What do you correct when you read a plan? Pick all that apply.',
          right: [
            'It says something untrue about your project',
            'It changes the login, but you asked for a search',
            'One of your examples is missing',
          ],
          wrong: ['It’s only five lines long', 'It uses the code that you already have'],
          setup: 'The agent has read your project and shows you its plan.',
          why: 'Something wrong, something extra or something missing: you correct all three.',
          deeper: [
            'A short plan is fine. A long one is harder to read, and that makes mistakes easier to miss.',
            'Using code that already exists is a good sign. It means less new code to check.',
            'If you find nothing wrong, say **why** it’s right, in one sentence. If you can’t, read it again.',
          ],
        },
      ],
    },
    {
      id: 404,
      name: 'Small steps and starting over',
      opening: {
        question: 'An agent has failed at a problem several times in a long chat. Why can a new chat still solve it?',
        right: 'It doesn’t read the failed tries again',
        wrong: ['It gets a better model', 'It has read the whole old chat'],
        why: 'The old conversation isn’t in the new chat. So tell it the one thing you learned.',
      },
      summary:
        'Save every small step that works. If two corrections don’t help, go back to the last good step and start a new chat.',
      example:
        'On a hike, you don’t walk further and further down the wrong path. You go back to the last sign, and now you know which way is wrong.',
      diagram: 'Small step > does it work?* > save > next step · Two corrections failed > go back + new chat',
      steps: [
        'Let the agent build one small step. Then run the program yourself.',
        'If it works, save it in Git. Such a saved version is called a commit, and you can go back to it later.',
        'If it doesn’t work, say what you did, what you saw and what you expected.',
        'If two corrections don’t help, go back to the last commit. Open a new chat, and give it the task and what you learned.',
      ],
      useWhen:
        'You’re stuck when the same mistake comes back, the agent says “fixed” again and it isn’t, or each fix breaks something else.',
      avoidWhen:
        'Two is a rule of thumb, not a law. If the last try was almost right and you know exactly what’s missing, say it once more.',
      cost: '“It’s nearly there” is the trap. An hour later, the code is full of half fixes, and nobody knows which ones matter.',
      whyItMatters:
        'Going back feels like losing work. But if you save small steps, you lose only a little, and you keep what you learned.',
      related: [86],
      animation: 'small-steps-and-starting-over',
      whatNext: {
        frame: 2,
        question: 'You write one more correction in the same chat. What does the agent read now?',
        right: 'The whole chat, with all three tries',
        wrong: ['Only your new correction', 'Only its last try'],
        why: 'A model doesn’t remember your last message by itself. So it gets the whole chat each time, wrong tries included.',
      },
      questions: [
        {
          id: '40-16',
          type: 'choice',
          question: 'Your second correction didn’t help either. What do you do now?',
          right: 'Go back to the last good step and open a new chat',
          wrong: [
            'Explain it a third time, but much more clearly',
            'Let it go on for a while, because it’s nearly there',
          ],
          setup: 'The agent builds a search. Notes without a title still crash it.',
          why: 'In the old chat, every new message brings the wrong ideas along. In a new one, you decide what the agent starts with.',
          deeper: [
            'Take the clearer explanation with you. In the new chat, it’s the first thing the agent reads, and no failed try stands next to it.',
            '“Two” is only a rule of thumb. Ask yourself if the last try taught you something new. If it didn’t, stop there.',
            'Going back changes your **files**, and a new chat changes what the agent **reads**. You need both. Otherwise the new chat starts with the half fixes in your code.',
          ],
          animation: 'small-steps-and-starting-over',
        },
        {
          id: '40-17',
          type: 'choice',
          question: 'When do you save a step in Git?',
          right: 'When you’ve run it and it works',
          wrong: ['When the agent says it’s done', 'When the whole feature is ready'],
          setup: 'The agent builds a feature in four small steps.',
          why: 'A saved step is only useful if you know that it works.',
          deeper: [
            '“Done” is what the agent says. Run the program and look for yourself, with the examples from your task.',
            'If you save only at the end, one bad step can cost you all four.',
            'Look at the list of changed files before you save. Then write what works now, for example: “Search finds words in titles.”',
          ],
        },
        {
          id: '40-18',
          type: 'pick',
          question: 'What do you write in the first message of the new chat? Pick all that apply.',
          right: ['The task with its examples', 'What you learned from the failed tries', 'What already works'],
          wrong: ['The whole text of the old chat', '“This is your last chance”'],
          setup: 'You went back to the last commit, because step 4 failed again and again.',
          why: 'The new chat can’t see the old conversation. Give it what helps, and only that.',
          deeper: [
            'What you learned can be one sentence: “Notes without a title crash the search, so test one of those first.”',
            'If you paste the whole old chat, all the failed tries are back.',
            'Some agents keep notes between chats. So a new chat may already know a little, but don’t rely on it.',
            'Long chats have other problems, too. The lesson “Long chats and agents” in the LLM path shows what gets lost in them.',
          ],
        },
        {
          id: '40-19',
          type: 'match',
          question: 'Match what you see with what you do.',
          pairs: [
            ['The step works', 'Save it in Git'],
            ['It’s wrong for the first time', 'Say what you saw and expected'],
            ['Two corrections didn’t help', 'Go back and open a new chat'],
          ],
          setup: 'You build a feature with an agent, step by step.',
          why: 'Save what works, correct what’s wrong, and start over when you’re stuck.',
          deeper: [
            '“It doesn’t work” helps nobody. Better: “I searched for tea. I expected 2 notes, but I saw all 5.”',
            'Copy error messages exactly as they are. The agent can search for them in your code.',
            'If the step fails in the new chat, too, it’s probably too big or unclear. Cut it in two, or look at the task again.',
          ],
        },
      ],
    },
  ],
};
