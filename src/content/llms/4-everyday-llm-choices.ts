import type { Level } from '../types.ts';

export const level: Level = {
  id: 14,
  name: 'Everyday LLM choices',
  lessons: [
    {
      id: 80,
      name: 'Choosing a model',
      summary: 'You compare a few models on your own task and take the cheapest one that’s good enough.',
      example:
        'You don’t buy a car because it won a race. You check if it fits your family, your road and your budget.',
      diagram: 'Must-haves > your test cases > compare* > cheapest good one',
      steps: [
        'Write down the must-haves, such as reading images, a large context window, or rules about your data.',
        'Leave out every model that misses one.',
        'Run the others on the same test cases from your own app.',
        'Compare quality, speed and cost, and take the cheapest one that’s good enough.',
      ],
      useWhen:
        'For simple work in large amounts, start with a small model and move up if it fails. For hard work, start with the strongest and then try smaller ones.',
      avoidWhen:
        'Don’t decide by a public ranking alone. It measures other people’s tasks, not yours. It’s good for finding a few models to try.',
      cost: 'Testing takes time, and new models come out often. So keep your test cases, and keep the model name in one place in your code.',
      interviewLine:
        'I’d set the must-haves, compare two or three models on our own test cases, and take the cheapest one that passes.',
      questions: [
        {
          id: '16-0',
          type: 'choice',
          question:
            'Model A is first in a public ranking. Model B does better on your own test cases. Which one do you take?',
          right: 'Model B',
          wrong: ['Model A', 'Neither, because the results don’t match'],
          setup: 'You build a feature that sorts support emails. Both models cost the same.',
          why: 'Your own test cases look like your real work. The ranking doesn’t.',
          deeper: [
            'A public ranking, often called a **benchmark**, uses fixed tasks such as math problems or coding puzzles. They can be far away from your emails.',
            'It’s still useful for a first list. Take two or three models from it and test those yourself.',
            'About 50 real cases are enough for a first comparison. Add more when two models are close to each other.',
          ],
        },
        {
          id: '16-1',
          type: 'choice',
          question:
            'You need 90 of 100 test cases right. Model A gets 93 for $30 a day. Model B gets 95 for $300. Which one fits?',
          right: 'A, because it’s good enough',
          wrong: ['B, because it has the higher score', 'Neither, because both make mistakes'],
          setup: 'You tested two models on the same 100 cases.',
          why: 'Both pass, so the cheaper one wins.',
          deeper: [
            'Decide what’s good enough **before** you look at the results. Otherwise the highest score always looks best.',
            'The two extra right answers cost $270 a day here. For movie tips that’s a waste. For contracts it may be worth it.',
            'With only 100 cases, a difference of two can also be luck. Look at **which** cases failed, not only at the number.',
          ],
        },
        {
          id: '16-2',
          type: 'match',
          question: 'Where do you start with each job?',
          pairs: [
            ['Sort a million short messages by topic', 'With a small model'],
            ['Plan a difficult change in a large program', 'With the strongest model'],
          ],
          setup: 'You have two new jobs and no test results yet.',
          why: 'Simple and many: start small. Hard: start strong, then try to save.',
          deeper: [
            'With a million calls, a small difference in price becomes a large bill. And sorting by topic is something small models often do well.',
            'With a hard job, first find out if **any** model can do it. If the strongest one fails, a smaller one won’t save you.',
            'Many apps use both: a small model for most requests and a strong one for the few hard ones.',
          ],
        },
        {
          id: '16-3',
          type: 'pick',
          question: 'What rules out a model before you even test it? Pick all that apply.',
          right: ['It can’t read images, and you need that', 'Your data may not go to its provider'],
          wrong: ['It’s only third in a public ranking', 'It’s the smallest model on your list'],
          setup: 'Your app reads photos of forms with personal data. You have a list of six models.',
          why: 'Those are must-haves. Rank and size say nothing about your task yet.',
          deeper: [
            'Must-haves are quick to check and save you work. A feature list and the data rules of the provider are enough.',
            'Check **where** you can get the model, too. The same model is sometimes offered by several cloud companies, each with its own rules and regions.',
            'Never rule out a small model by its size. It’s the first one you want to pass, because it’s often the cheapest and the fastest.',
          ],
        },
      ],
    },
    {
      id: 81,
      name: 'Reasoning models and effort',
      summary:
        'A reasoning model thinks before it answers. Effort is the setting for how much it thinks. Some providers call it the thinking level.',
      example:
        'For 2 plus 2, you answer right away. For a tax question, you take a piece of paper and work it out first.',
      diagram: 'Question > thinking* > answer',
      steps: [
        'The model first writes thinking tokens, where it tries out ideas and checks itself.',
        'Then it writes the answer that the user sees.',
        'You pay for the thinking like for the answer, even if you can’t see all of it.',
        'Thinking also counts toward the output limit, the most tokens that you allow for one reply.',
      ],
      useWhen: 'Use more effort for work with many steps: difficult bugs, planning, math, comparing long contracts.',
      avoidWhen:
        'Don’t use high effort for simple jobs, such as sorting an email. It’s slower and rarely better there.',
      cost: 'One hard question can use thousands of thinking tokens. If the output limit is too low, the thinking uses it all up, and you pay for a reply without an answer.',
      interviewLine:
        'I’d test a few effort levels on our own cases, take the lowest one that passes, and leave room for the thinking.',
      animation: 'thinking-before-answering',
      stepsInAnimation: [1],
      questions: [
        {
          id: '16-4',
          type: 'type',
          question: 'What is the setting called that controls how much a reasoning model thinks?',
          accepted: [
            'effort',
            'reasoning effort',
            'thinking level',
            'effort level',
            'thinking effort',
            'reasoning level',
          ],
          setup: 'The same model should think less for a simple job and more for a hard one.',
          why: 'It’s effort. Some providers call it the thinking level.',
          deeper: [
            'The usual values are words such as `low`, `medium` and `high`. What each one means differs from model to model, so test again when you change the model.',
            'It isn’t an exact budget. On `low`, a model may still think for a while about a hard question.',
            'Temperature is something else: it changes how much **chance** there is in the next word, not how much the model thinks.',
          ],
          animation: 'thinking-before-answering',
        },
        {
          id: '16-5',
          type: 'choice',
          question:
            'You set a limit of 1,000 output tokens. The reply comes back empty, but you still pay. What happened?',
          right: 'The thinking used up the limit',
          wrong: ['The model refused to answer', 'The question was too long to read'],
          setup: 'You ask a reasoning model a hard question.',
          why: 'Thinking counts toward the limit, so nothing was left for the answer.',
          deeper: [
            'The reply also says **why** the model stopped. If the reason is the token limit, your code should notice it and not show an empty answer.',
            'Set the limit much higher than the answer alone needs. A hard question can take thousands of thinking tokens, sometimes tens of thousands.',
            'If you want to spend less, lower the effort. A low limit doesn’t make the model think less. It only cuts it off.',
          ],
        },
        {
          id: '16-6',
          type: 'match',
          question: 'Match each job with a good first setting.',
          pairs: [
            ['Sort emails into five topics', 'Low effort'],
            ['Find a bug that touches ten files', 'High effort'],
          ],
          setup: 'You use one reasoning model for two features.',
          why: 'Thinking pays off when a job has many steps.',
          deeper: [
            'Sorting an email takes one look. More thinking makes the user wait longer and rarely changes the topic.',
            'With the bug, the model has to follow the data from file to file, have an idea, and reject it if it doesn’t fit. That’s what thinking is good for.',
            'These are only first guesses. Your test cases decide.',
          ],
        },
        {
          id: '16-7',
          type: 'true-false',
          question: 'The highest effort is always the best choice if you want good answers.',
          isTrue: false,
          setup: 'A teammate wants to set every feature to the highest level.',
          why: 'Simple jobs get slower and more expensive, but rarely better.',
          deeper: [
            'Several providers warn that a model can **overthink** a simple task at the highest levels.',
            'Users feel it, too: they wait before the first word appears.',
            'Run your test cases at two or three levels. If `medium` passes as many as `high`, take `medium`.',
          ],
        },
      ],
    },
    {
      id: 82,
      name: 'Images and PDFs',
      summary: 'Many models can also read pictures and documents. They turn them into tokens, just like text.',
      example:
        'A colleague looks at a photo for a second. They can tell you what it shows, but not that there are exactly 83 screws in it.',
      diagram: 'Photo or PDF > tokens > LLM* > text or JSON',
      steps: [
        'Your app sends the picture together with the question.',
        'The model turns the picture into tokens. More detail usually means more tokens.',
        'It reads text, tables and charts in it and answers in words.',
        'For a PDF page, some providers give the model both the text and a picture of the page.',
      ],
      useWhen: 'Use it for receipts, forms, screenshots, charts, and scans that have no text you can copy.',
      avoidWhen:
        'Don’t send pictures of pages if you only need the words. If you can copy the text out of the file, send only the text.',
      cost: 'One picture can cost a thousand tokens or more. Models make mistakes with small, blurry or rotated pictures, exact positions, and counting many things.',
      interviewLine:
        'I’d send a sharp, upright picture, ask for JSON, and check the values in code, because models misread small text.',
      questions: [
        {
          id: '16-8',
          type: 'choice',
          question:
            'The model reads the wrong total from a receipt. The photo is small and lies on its side. What do you try first?',
          right: 'Send it upright and sharper',
          wrong: ['Ask the model to look harder', 'Send the same photo three times'],
          setup: 'Your app reads receipts that people photograph with their phone.',
          why: 'Models make more mistakes with small or rotated pictures.',
          deeper: [
            'Look at the picture that your server **really sends**. Apps often make photos smaller to save data, and then nobody can read the small print.',
            'Very large pictures are often made smaller by the provider, too. If only one part matters, cut that part out and send it.',
            'Then check the result in code: do the lines on the receipt add up to the total? If they don’t, ask the user.',
          ],
        },
        {
          id: '16-9',
          type: 'pick',
          question: 'Which answers about a picture should you double-check most? Pick all that apply.',
          right: ['There are 83 screws in the box', 'The tiny, blurry number is 4471'],
          wrong: ['The photo shows a bicycle', 'The large sign says “Exit”'],
          setup: 'A model describes sharp and blurry photos from a warehouse.',
          why: 'Counting many things and reading tiny text are weak spots.',
          deeper: [
            'The official guides of two large providers list the same weak spots: small text, rotated pictures, exact positions, and counting.',
            'For counting, a scale or a barcode scanner is more reliable. A model is good at the question “**what** is this?”.',
            'Both also warn against using it to read medical scans. For high risk, a person must look.',
          ],
        },
        {
          id: '16-10',
          type: 'true-false',
          question: 'Pictures are free, because only words count as tokens.',
          isTrue: false,
          setup: 'You estimate the cost of a chat where people can upload photos.',
          why: 'Pictures become tokens, too. One can cost a thousand or more.',
          deeper: [
            'The model cuts the picture into small squares, and each square counts. A larger picture has more squares, up to a maximum.',
            'In a chat, your app sends the earlier messages again each time, **with their pictures**. Ten photos can make every new message expensive.',
            'If you don’t need fine detail, make the picture smaller before you send it. Many providers also have a setting for the level of detail.',
          ],
        },
        {
          id: '16-11',
          type: 'choice',
          question: 'A PDF has 200 pages of plain text that you can copy. You need only the words. What do you send?',
          right: 'The text that you took out of the file',
          wrong: ['A picture of every page', 'The whole PDF with every question'],
          setup: 'Users ask questions about a long contract.',
          why: 'You don’t need the layout, so pictures of the pages only cost more.',
          deeper: [
            'If you upload the PDF as it is, some providers use the text **and** a picture of each page. For 200 pages, that adds up.',
            'With the text alone, you can also search it first and send only the pages that matter.',
            'It’s different for a scan, a form with boxes or a page with charts. There, the picture holds information that the plain text loses.',
          ],
        },
      ],
    },
    {
      id: 83,
      name: 'When an AI call fails',
      summary:
        'The model runs at another company, and many people use it at once. So calls sometimes fail. You wait, try again, and have a plan B.',
      example: 'If a phone line is busy, you don’t press redial every second. You wait a little longer each time.',
      diagram: 'Your code > model is busy* > wait > try again > plan B',
      steps: [
        'Error 429 usually means that you reached your rate limit: too many requests or too many tokens per minute.',
        'Errors from 500 up mean trouble at the provider, for example too many users at once.',
        'Wait as long as the reply says. If it says nothing, wait 1 second, then 2, then 4, plus a small random time.',
        'After a few tries, stop. Use another model or tell the user.',
      ],
      useWhen:
        'Try again after a timeout, a 429 or an error from 500 up. The random time keeps all your servers from trying again at the same moment.',
      avoidWhen:
        'Don’t repeat a request that’s wrong, such as error 400 or a wrong key. It fails every time. The same goes for a 429 because your credit is used up.',
      cost: 'Each new try makes the user wait longer. A long answer can take minutes, so a short timeout stops good answers. And a streamed answer can still break off in the middle.',
      interviewLine:
        'I’d set a timeout, retry a few times with longer and random waits, and then switch to a second model or a clear message.',
      animation: 'when-an-ai-call-fails',
      questions: [
        {
          id: '16-12',
          type: 'match',
          question: 'Match each error with the right reaction.',
          pairs: [
            ['429: too many requests this minute', 'Wait, then try again'],
            ['400: something in the request is wrong', 'Fix the request'],
            ['429: your credit is used up', 'Pay or raise the limit'],
          ],
          setup: 'Your log shows three failed calls to a model.',
          why: 'Waiting helps only if the problem goes away by itself.',
          deeper: [
            'The number alone isn’t always enough. Several providers use **429** both for “too fast” and for “no money left”, so your code should also read the error code or message in the reply.',
            'The official libraries of the big providers already try again a few times by themselves. Check that before you add your own loop, or you try far too often.',
            'With some providers, failed tries count toward your limit, too. So trying again without waiting makes it worse.',
          ],
          animation: 'when-an-ai-call-fails',
        },
        {
          id: '16-13',
          type: 'order',
          question: 'The model is busy, and the reply doesn’t say how long to wait. Put the steps in order.',
          steps: [
            'Wait about 1 second',
            'Try a second time',
            'Wait about 2 seconds',
            'Try a third and last time',
            'Switch to another model',
          ],
          setup: 'Your code allows three tries for each call.',
          why: 'The waits get longer, and there’s an end.',
          deeper: [
            'Waiting longer each time is called **exponential backoff**. The small random part is called **jitter**.',
            'If the reply has a `retry-after` header, use that time. The provider knows better than you when it’s ready again.',
            'A second model needs its own test cases. The same prompt can give different answers there, so try it before you need it.',
          ],
        },
        {
          id: '16-14',
          type: 'choice',
          question: 'Why do you add a small random time to each wait?',
          right: 'So your servers don’t all try again at once',
          wrong: ['So the provider can’t recognize you', 'So the answers get more creative'],
          setup: 'At 9:00, 500 calls fail in the same second.',
          why: 'Without it, all 500 come back together, and the model is busy again.',
          deeper: [
            'If everyone waits exactly 1 second, the same crowd is back 1 second later. A random part spreads it out.',
            'It also helps to send fewer requests from the start: put work that isn’t urgent in a **queue** and take only a few at a time.',
            'Remember that many limits also count tokens per minute. Ten requests with long documents can hit the limit when a hundred short ones don’t.',
          ],
        },
        {
          id: '16-15',
          type: 'true-false',
          question: 'Once the first words of a streamed answer appear, the call can’t fail anymore.',
          isTrue: false,
          setup: 'You show the answer word by word. Your code checks for errors only at the start.',
          why: 'The stream can still break off in the middle.',
          deeper: [
            'The reply starts with status 200, which means “OK”. If something goes wrong later, the error arrives **inside the stream**, or the connection just ends.',
            'So wait for the message that says the answer is complete. If it never comes, tell the user that the answer isn’t finished.',
            'Don’t save half an answer as if it were whole. Offer a “try again” button.',
          ],
        },
      ],
    },
    {
      id: 84,
      name: 'Personal data and privacy',
      summary: 'Personal data is anything that points to a person. Send the model only what the task really needs.',
      example: 'If you ask a colleague to check a letter for mistakes, you can cover the name and the address first.',
      diagram: 'Email with names > your code hides them* > LLM > your code puts them back',
      steps: [
        'Find out which personal data is in your text: names, addresses, order numbers, health details.',
        'Remove what the task doesn’t need, or replace it with a label such as “Person 1”.',
        'Check what the provider does with your text: does it train models on it, how long does it keep it, and in which country?',
        'Keep your own logs short, and delete them after a fixed time.',
      ],
      useWhen:
        'Think of it in every feature that reads messages, documents or customer data, and also for test data and logs.',
      avoidWhen:
        'Don’t put real customer data in a free test account. With some free plans, the provider may use your text to improve its products. Use invented data.',
      cost: 'Automatic tools miss some names. And a label doesn’t make a text anonymous, because the rest can still show who it is. So you still protect the text.',
      interviewLine:
        'I’d send only what the task needs, replace names with labels, check the provider’s data terms, and delete logs after a fixed time.',
      animation: 'hiding-personal-data',
      questions: [
        {
          id: '16-16',
          type: 'choice',
          question: 'A model should find out if an email is angry or friendly. What do you send?',
          right: 'The text, with labels instead of names',
          wrong: ['The email and the full customer record', 'The email and the last ten orders'],
          setup: 'The email contains a name, a phone number and a complaint.',
          why: 'The mood is in the words. The name isn’t needed.',
          deeper: [
            'Privacy laws such as the GDPR in Europe call this **data minimization**: use only the data that the purpose needs.',
            'It also limits the damage. What you never sent can’t leak from the provider, from a log or from an answer.',
            'If you need the name in the final text, your code puts it back afterwards. It keeps a list such as “Person 1 is Ana” on your own server.',
          ],
          animation: 'hiding-personal-data',
        },
        {
          id: '16-17',
          type: 'true-false',
          question: 'After you replace the name with “Person 1”, a text is always anonymous.',
          isTrue: false,
          setup: 'The text says: “Person 1 is the mayor of our town and had surgery on May 4.”',
          why: 'You can still tell who it is from the rest.',
          deeper: [
            'A job, a date or a place can point to one person, even without a name.',
            'Under the GDPR, data with labels is called **pseudonymized**. As long as someone can link it back to the person, it’s still personal data, and the rules still apply.',
            'So labels lower the risk, but access rights, short storage and a contract with the provider are still needed.',
          ],
        },
        {
          id: '16-18',
          type: 'pick',
          question: 'What do you check in the provider’s data terms? Pick all that apply.',
          right: [
            'If it trains models on your text',
            'How long it keeps your text',
            'In which country it handles your text',
          ],
          wrong: ['How many people use its chat app'],
          setup: 'Your company wants to send customer messages to a model.',
          why: 'You must know what happens to the text after the answer.',
          deeper: [
            'Read the terms for the **API and your plan**. The free plan or the chat app of the same company can have different rules.',
            'Several providers don’t train on paid API data unless you agree. Many still keep it for some time to detect misuse, for example for 30 days. Some offer a contract without that storage.',
            'In Europe, you also need a contract about how the provider handles personal data for you. Ask your legal team, because rules differ by country.',
          ],
        },
        {
          id: '16-19',
          type: 'choice',
          question: 'You want to try a new model on its free plan. Which data do you use?',
          right: 'Invented customer messages',
          wrong: ['Last week’s real customer messages', 'Real messages, but only ten of them'],
          setup: 'You have an hour to see if the model is good at support emails.',
          why: 'With some free plans, the provider may use what you send.',
          deeper: [
            'On some free plans, people at the provider may even **read** your text to improve the product. The terms then tell you not to send personal data.',
            'Ten real messages are still ten real people. The number doesn’t change the rule.',
            'Good invented messages have typing mistakes, two questions in one, and missing details, just like real ones.',
          ],
        },
      ],
    },
  ],
};
