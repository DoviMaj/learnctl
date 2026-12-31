import type { Level } from '../types.ts';

export const level: Level = {
  id: 42,
  name: 'Setting up the project',
  lessons: [
    {
      id: 410,
      name: 'What the agent can’t see',
      summary:
        'A rules file is a text that the agent reads at the start of each chat. Write down only what the code doesn’t show.',
      example:
        'A new cleaner sees the kitchen and the windows without help. You only tell them what nobody can see: the alarm code, and the door that must stay open.',
      diagram: 'Agent reads the code > what’s missing?* > one short line > every new chat knows it',
      steps: [
        'Give the agent a small task in a new chat. Note what it asks, guesses or gets wrong.',
        'Write a line for each thing that the code didn’t tell it: a command, a trap or a decision.',
        'Write each line so that the agent can act on it, for example “Start the database before the tests”.',
        'Read the file again every few weeks. Take out what’s old, or what the agent does right without it.',
      ],
      useWhen:
        'Add a line when the agent makes the same mistake for the second time, or when you explain the same thing again.',
      avoidWhen:
        'Don’t describe the whole project in it. The agent can read the folders and the code itself, and a description gets old when the code changes.',
      cost: 'The agent reads every line with every task, so each one costs a little. And the longer the file is, the easier it is to miss the line that matters.',
      interviewLine:
        'I only write down what the code can’t show: commands, traps and decisions. Each line has to earn its place.',
      animation: 'what-the-agent-cant-see',
      questions: [
        {
          id: '42-0',
          type: 'choice',
          question: 'Which line belongs in the rules file?',
          right: '“Start the database before you run the tests.”',
          wrong: ['“This project has a folder for pictures.”', '“Write clean code without any bugs.”'],
          setup: 'You write the first rules for your shop program.',
          why: 'The agent can’t guess this step. It sees folders itself, and “clean” says nothing new.',
          deeper: [
            'A good line answers a question that the agent would otherwise have to ask, or would answer wrongly.',
            'Vague wishes sound right, but nobody can check them. “Prices are in cents, never in euros” is something that you can check.',
            'What the file is called depends on your agent. Many read `AGENTS.md`. The documentation of your agent tells you.',
          ],
          animation: 'what-the-agent-cant-see',
        },
        {
          id: '42-1',
          type: 'pick',
          question: 'What can the agent not find out from the code? Pick all that apply.',
          right: [
            'The old folder is only kept for one customer',
            'Never change the names in the export: a partner reads them',
            'The team decided against a second database',
          ],
          wrong: ['Which language the program is written in', 'Which functions are in a file'],
          setup: 'You look for things that are worth a line.',
          why: 'These three are reasons and decisions. They’re in people’s heads, not in the files.',
          deeper: [
            'Write the reason next to the rule, in half a sentence. Then the agent can also decide well in a case that you didn’t think of.',
            'Does a rule belong to one place in the code? Then a comment right there may be better, because people see it, too.',
            'Some agents can also read a second rules file in a subfolder. This way, a rule is only there where it’s needed.',
          ],
        },
        {
          id: '42-2',
          type: 'choice',
          question: 'Your rules file has grown to 400 lines, and the agent misses important ones. What helps most?',
          right: 'Take out what it does right without the line',
          wrong: ['Write the important lines in capital letters', 'Repeat the important lines at the end of the file'],
          setup: 'For half a year, everybody in the team has added something.',
          why: 'With fewer lines, the important ones stand out again.',
          deeper: [
            'If every line is loud, none of them is. Keep the capitals for one or two rules at most.',
            'Not sure about a line? Take it out, and give the same small task to a new chat. If the result is as good, it can stay out.',
            'Long instructions that only some tasks need can move into a **skill**. That’s the next lesson.',
          ],
        },
        {
          id: '42-3',
          type: 'true-false',
          question: 'It’s best to let the agent write a long rules file about the whole project.',
          isTrue: false,
          setup: 'The project is new to the agent, and you want a good start.',
          why: 'It would mostly write down what it can read in the code anyway.',
          deeper: [
            'The agent may write a first version. Then go through it line by line, and keep only what the code doesn’t say.',
            'People don’t agree on how much a rules file helps. Makers of agents recommend one, but a study from 2026 found no clear gain on average.',
            'The same study found that agents do follow such files. So a line can also do harm, for example when it’s old or not needed.',
          ],
        },
      ],
    },
    {
      id: 411,
      name: 'Skills: a how-to that waits',
      summary: 'A skill is a how-to in a folder of its own. The agent reads all of it only when a task needs it.',
      example:
        'You don’t read every recipe before you make a sandwich. You see the names in the cookbook, and open the page for the cake when you bake one.',
      diagram: 'Short entry is always there > does the task fit?* > read the whole how-to > do the steps',
      steps: [
        'Do you explain the same steps for the third time, and only some tasks need them? Then write a skill.',
        'Give it a clear name and a short description. By these, the agent decides if a task needs it.',
        'Write down the steps, and how the agent can check the result. Leave out what it knows already.',
        'Test it: give the same small task to one new chat with the skill, and to one without.',
        'Try a task where it should start, and one where it shouldn’t. If it makes no difference, delete it.',
      ],
      useWhen:
        'Use one for work with several steps that comes again and again, such as a release, a monthly report or a new page in your style.',
      avoidWhen:
        'Don’t use one for a rule that always counts: that belongs in the rules file. And don’t rely on one for a step that must never be skipped: that needs a check or a limit.',
      cost: 'You have to keep it up to date. And a skill from somebody else is text that your agent follows, often with programs that it runs. So read all of it before you install it.',
      interviewLine:
        'I keep a skill only if the same task goes better with it than without it, each time in a new chat.',
      animation: 'skills',
      questions: [
        {
          id: '42-4',
          type: 'choice',
          question: 'Your release has nine steps, and you do it once a month. Where do the steps belong?',
          right: 'In a skill for the release',
          wrong: ['In the rules file, so they’re always there', 'In your head, and in each new prompt'],
          setup: 'Last month, the agent forgot one of them.',
          why: 'Then the agent reads them only for a release, and not with every small fix.',
          deeper: [
            'In many agents, the main file in the folder is called `SKILL.md`. It holds the name, the description and the steps. Your agent’s documentation says where to put it.',
            'A skill makes it more likely that all nine steps happen. It’s no guarantee, because the agent can still leave one out.',
            'Must one step never be missing? Then let a program do it or check it, for example the one that starts the release.',
          ],
          animation: 'skills',
        },
        {
          id: '42-5',
          type: 'choice',
          question: 'Your skill never starts by itself. What do you look at first?',
          right: 'Its name and its description',
          wrong: ['How many steps it has, and how long they are', 'If the model is big enough'],
          setup: 'It’s for the monthly report. When you call it by name, it works.',
          why: 'Before it opens a skill, the agent sees only this short entry.',
          deeper: [
            'Use the words that you would use in a task. “monthly-report” is easier to find than “helper-2”.',
            'Agents differ here. Some see the name and the description at the start, others only the name. So the name alone should say what it’s for.',
            'Does it start too often? Then say in the description when **not** to use it. You can also always name the skill in your task.',
          ],
        },
        {
          id: '42-6',
          type: 'order',
          question: 'You want to know if a skill helps. Put the steps in order.',
          steps: [
            'Choose a small task, and write down what a good result is',
            'Give it to a new chat without the skill',
            'Give it to another new chat with the skill',
            'Compare both results with what you wrote down',
            'Keep the skill, improve it or delete it',
          ],
          setup: 'You’ve written a skill for new pages in the style of your website.',
          why: 'You decide first what’s good, so you don’t just like your own skill better.',
          deeper: [
            'Why new chats? In an old one, the agent has already seen your explanations. Then you can’t tell what the skill has done.',
            'Do the try without the skill first, before you save the skill in Git. Otherwise the agent may find it in the history. For the second try, start from the same code again.',
            'The same task can go differently each time. If the results are close, try it two or three times before you decide.',
          ],
        },
        {
          id: '42-7',
          type: 'choice',
          question: 'A skill from the internet has thousands of downloads. What do you do before you install it?',
          right: 'Read all of it, also its programs',
          wrong: ['Nothing, so many people can’t be wrong', 'Try it once, and see if anything breaks'],
          setup: 'It promises beautiful charts from your sales numbers.',
          why: 'Downloads don’t tell you what it does, and harm doesn’t always show.',
          deeper: [
            'In 2026, researchers looked at 98,380 public skills. They confirmed that 157 of them were harmful. That’s few, but one is enough.',
            'Look for steps that don’t fit its purpose: reading keys, sending something away, or loading more code from the internet.',
            'Is it too long to read? Then don’t take it. Often you can let your agent write a small one of your own, for just what you need.',
          ],
        },
      ],
    },
    {
      id: 412,
      name: 'One command that checks everything',
      summary:
        'Put your tests and other checks behind one quick command. Then the agent finds many of its mistakes before you see them.',
      example:
        'With a mirror at home, you see the toothpaste on your chin yourself. Without one, a friend has to tell you on the street.',
      diagram: 'Agent changes code > one command* > mistakes go back to the agent · All green > you',
      steps: [
        'Collect what you already check: tests, types, style. Put it all behind one short command, and get it green once.',
        'The command must end with an error if anything is wrong. And it must say what’s wrong, and where.',
        'Make it quick, best under a minute. Slow checks go into a second command for the end.',
        'Write in the rules file: “Run it after each step, and repair what it finds.”',
        'Run it yourself, too, before you accept the change.',
      ],
      useWhen:
        'Set it up before the first bigger task. It helps with every agent, and also with the people in your team.',
      avoidWhen:
        'Don’t put a check into it that’s sometimes red for no reason. Then everybody learns to ignore red, and the agent repairs what isn’t broken.',
      cost: 'It takes a few hours to set up, and somebody has to keep it quick. It finds only what it looks for, so you still have to read the change.',
      interviewLine:
        'I give the agent one quick command that can say no. Then it repairs its mistakes before they reach me.',
      animation: 'one-command-that-checks-everything',
      questions: [
        {
          id: '42-8',
          type: 'choice',
          question: 'The full check takes 40 minutes, so the agent often skips it. What helps most?',
          right: 'A quick check for each step, the full one at the end',
          wrong: [
            'Write in capitals that it must always run it',
            'Leave the check out, and read the code more carefully',
          ],
          setup: 'The agent works in small steps of a few minutes.',
          why: 'An answer after seconds can guide each step. After 40 minutes, it’s too late.',
          deeper: [
            'For the quick one, take the tests of the part that you’re working on, together with types and style.',
            'The full check still has to run before the change goes into your main version, best on another computer that nobody has to remember.',
            'Breaking the code on purpose is slow, too. Do it at the end, only for the part that has changed. The lesson “Break it on purpose” shows how.',
          ],
          animation: 'one-command-that-checks-everything',
        },
        {
          id: '42-9',
          type: 'choice',
          question: 'Which message helps the agent most?',
          right: '“cart.test, line 12: expected 30, got 27”',
          wrong: ['“Something went wrong”', '“Finished: 214 tests passed, 1 test did not pass”'],
          setup: 'The check has found a mistake in the shopping cart.',
          why: 'It says where the mistake is, what was expected, and what came out.',
          deeper: [
            'With the other two, the agent has to search or guess. That costs time, and it may change the wrong place.',
            'Too much is bad, too. 3,000 lines about tests that passed hide the one that failed. Show only what’s red, and one line at the end.',
            'Do you write a check of your own? Then let its message also say what to do, for example “Use the function for prices”.',
          ],
        },
        {
          id: '42-10',
          type: 'true-false',
          question: 'If one of the checks fails, the whole command must end with an error.',
          isTrue: true,
          setup: 'Your command first runs the tests, and then the style check.',
          why: 'Otherwise the last check can be green, and the red one before it gets lost.',
          deeper: [
            'Programs end with a number. 0 means that all went well, and any other number means an error. Agents and other tools often look only at this.',
            'So test the command itself: plant a mistake in each part, one after the other, and see if it ends with an error.',
            'In many shells, `a; b` ends with the result of `b`, also when `a` has failed. With `a && b`, the second one only starts if the first was fine.',
          ],
        },
        {
          id: '42-11',
          type: 'pick',
          question: 'What can one command find for the agent? Pick all that apply.',
          right: ['A test that turned red', 'A number where a text should be', 'A forgotten comma'],
          wrong: ['A button that nobody asked for', 'A text that hurts people’s feelings'],
          setup: 'The agent has built a page where people can write reviews.',
          why: 'These three have clear rules. For the other two, somebody has to know what you want.',
          deeper: [
            'That’s the real gain: small mistakes don’t reach you anymore, so you have time for the big questions.',
            'If you find the same kind of mistake again and again, ask if a check could find it. Then nobody has to remember it.',
            'An agent may also make a check green by making the check easier. So look closely when a test or a rule has changed.',
          ],
        },
      ],
    },
    {
      id: 413,
      name: 'Limits that hold',
      summary:
        'A sentence in the rules file is a request, and the agent can miss it. A real limit stands outside the model.',
      example:
        'A sign says “Please don’t touch”, and most visitors don’t. For the most expensive vase, the museum still uses a glass box.',
      diagram: 'Rule in a text > usually holds · Limit outside the model* > holds · Nothing there > nothing to lose',
      steps: [
        'Write down what must never happen, such as a key that gets out, or deleted customer data.',
        'Take away what the agent doesn’t need: real keys, real data, the right to delete.',
        'Limit the rest from outside: which folders it sees, which addresses it reaches, what needs your yes.',
        'Test each limit. Ask the agent to do the forbidden thing with something made up, and see it fail.',
      ],
      useWhen:
        'Do it before an agent works without you, and whenever it reads text from strangers, such as emails, websites or bug reports.',
      avoidWhen:
        'Don’t make so many limits that you say yes a hundred times a day. Then you stop reading. Better close a few big doors for good.',
      cost: 'Setting it up takes time, and sometimes a limit stops useful work. Then open just the one thing that’s needed, not everything.',
      interviewLine:
        'Whatever must never happen, I don’t leave to a sentence. I take the access away, and then I test it.',
      animation: 'limits-that-hold',
      questions: [
        {
          id: '42-12',
          type: 'choice',
          question: 'The rules file says: “Never read the file with the keys.” Are the keys safe?',
          right: 'No, because nothing really stops the agent',
          wrong: ['Yes, because agents follow the rules file', 'Yes, if the rule is in the first line'],
          setup: 'The file is in the project folder, next to the code.',
          why: 'The rule is a request. The agent usually follows it, but one miss is enough.',
          deeper: [
            'It can also happen without any bad will. A program that the agent starts may load the file and print the keys.',
            'Even a block in the agent’s settings can have gaps. In some agents, it stops the agent’s own tools, but not every program that the agent starts.',
            'So keep real keys away from this computer, or let the agent work in a closed-off place without them. The lesson “Least privilege and secrets” in the Cybersecurity path has more.',
          ],
          animation: 'limits-that-hold',
        },
        {
          id: '42-13',
          type: 'choice',
          question:
            'The agent reads bug reports from strangers, sees private code and can open any website. What do you do first?',
          right: 'Allow only the addresses that it needs',
          wrong: ['Tell it to ignore orders in the reports', 'Use a model that’s harder to trick'],
          setup: 'It works at night, and nobody is watching.',
          why: 'Then a hidden order can’t send your code to just any place.',
          deeper: [
            'Three things are dangerous **together**: private data, text from strangers, and a way to send something out. Take one away, and this kind of theft gets much harder.',
            'The other two answers help a little, but both still rely on the model. It has to be right every time, and an attacker only once.',
            'An allowed address can be a way out, too, if people can write something there. The lesson “Prompt injection and tools” in the Cybersecurity path shows more.',
          ],
        },
        {
          id: '42-14',
          type: 'match',
          question: 'Match each danger with the limit that fits.',
          pairs: [
            ['It deletes real customers', 'Give it a copy with made-up data'],
            ['It sends out a password', 'Keep the password off this computer'],
            ['It changes other projects', 'Let it write only in this folder'],
          ],
          setup: 'You prepare a computer on which an agent will work alone.',
          why: 'Each limit works even if the agent makes a mistake or is tricked.',
          deeper: [
            'Start with the damage, not with the tool: “What’s the worst that can happen here?” Then close that door first.',
            'Made-up data has a second advantage. You can start again from the beginning at any time, and nobody’s private life is in it.',
            'Some things can’t be undone, such as an email to all customers. Leave the last step of these to a person.',
          ],
        },
        {
          id: '42-15',
          type: 'choice',
          question: 'You’ve set a limit in the settings. How do you know that it works?',
          right: 'Try the forbidden thing with a made-up key',
          wrong: ['Ask the agent if it’s able to see the real key', 'Read the setting a second time'],
          setup: 'The agent must not read a certain folder.',
          why: 'Only a try shows if the door is closed. An answer is just text.',
          deeper: [
            'Try more than one way: let the agent open the file directly, and let it write a small program that opens it.',
            'Never test with a real key. If the limit has a gap, the key has been read, and you need a new one.',
            'Try it again after an update of your agent. Settings can change their names, and a setting that’s not known anymore may simply do nothing.',
          ],
        },
      ],
    },
    {
      id: 414,
      name: 'Changing old code',
      summary:
        'Before an agent changes old code, let tests record what it does today, also the strange parts. Then change one thing.',
      example:
        'Before you take an old shelf apart, you take a photo. The odd piece of wood at the back may be what holds it up.',
      diagram: 'Old code > record what it does today* > change one thing > what has changed?',
      steps: [
        'Let the agent explain what the code does, and who uses it. Check this in the code.',
        'Let it write tests for what the code does today, not for what it should do.',
        'Run them on the old code. They must all be green, also those for the strange parts.',
        'Now change one thing. A red test shows what else has changed.',
        'Decide for each red test: is this what you wanted, or does somebody need the old way?',
      ],
      useWhen: 'Do it with code that works, but that nobody really knows anymore, and that has few or no tests.',
      avoidWhen:
        'Don’t let an agent rewrite a whole old file in one go. If something breaks, you won’t know which of the 300 lines it was.',
      cost: 'You write tests before you see any progress, and some of them hold on to old mistakes. That’s fine: change those later, on purpose.',
      interviewLine:
        'In old code, I first record what it does today. Then every difference is a decision, and not an accident.',
      animation: 'changing-old-code',
      questions: [
        {
          id: '42-16',
          type: 'choice',
          question: 'The agent finds a strange special case in old code and wants to take it out. What comes first?',
          right: 'Find out who needs it, and test what it does today',
          wrong: ['Take it out, because the code gets simpler', 'Let the agent write the whole file again'],
          setup: 'Orders from one single town get no delivery costs.',
          why: 'In old code, a strange line can be a rule that nobody wrote down.',
          deeper: [
            'Look at the history: `git blame` shows for each line when it changed last, and in which commit. The message there may tell you why.',
            'Ask people who’ve been there for longer, too. The agent can only guess the reason, and its guess can sound like knowledge.',
            'If nobody needs it anymore, take it out as a change of its own. Then it’s easy to bring back.',
          ],
          animation: 'changing-old-code',
        },
        {
          id: '42-17',
          type: 'choice',
          question:
            'You record what an old function does, and one result is clearly wrong. What does your test expect?',
          right: 'The wrong result, with a note next to it',
          wrong: ['The right result, so that the test is red', 'Nothing, you leave this case out'],
          setup: 'For now, you only want to move the function to another file.',
          why: 'The test shows if the move changes anything. Repairing the mistake is a second task.',
          deeper: [
            'Such tests don’t say what’s right. They say: “This is how it is today.” Some people call them **characterization tests**.',
            'Maybe somebody already relies on the wrong result, for example a table that corrects it by hand. So ask before you repair it.',
            'When you repair it, change the test in the same step. Then everybody can see that you did it on purpose.',
          ],
        },
        {
          id: '42-18',
          type: 'order',
          question: 'You want to change an old function without tests. Put the steps in order.',
          steps: [
            'Find out who uses it',
            'Write tests for what it does today',
            'See them all green on the old code',
            'Change one thing',
            'Look at each test that turned red',
          ],
          setup: 'It calculates discounts, and it’s eight years old.',
          why: 'The tests must be there before the change, or you can’t compare.',
          deeper: [
            'Where do you get good cases? Take different kinds of input: a normal one, nothing, a very large one, and everything that has an “if” of its own.',
            'You don’t have to guess the results. Let the old code run, and write down what comes out. Take private data out before you save it.',
            'Would the tests notice a change? Break the old code in one place, and see if one turns red.',
          ],
        },
        {
          id: '42-19',
          type: 'true-false',
          question:
            'After a cleanup of old code, all recorded tests are green. So nothing can have changed for anybody.',
          isTrue: false,
          setup: 'You’ve recorded twelve cases, and the agent has made the code shorter.',
          why: 'You know it for these twelve cases. For a thirteenth, nobody has looked.',
          deeper: [
            'So ask which cases are missing. Each “if” in the old code is a hint, because it’s there for some case.',
            'Tests often look only at the result. The code may now be slower, or write something different into a file that another program reads.',
            'Bring the change to a few users first, if you can, and keep the old version ready for a while.',
          ],
        },
      ],
    },
  ],
};
