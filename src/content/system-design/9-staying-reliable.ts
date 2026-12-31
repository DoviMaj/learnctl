import type { Level } from '../types.ts';

export const level: Level = {
  id: 18,
  name: 'Staying reliable',
  lessons: [
    {
      id: 110,
      name: 'Safe releases',
      summary:
        'Every release can break something. So show the new version to a few people first, or keep the old one ready, so you can go back quickly.',
      example:
        'A cook changes a recipe and lets one table try it first. If they like it, everyone gets it. If not, only one table had a bad dinner.',
      diagram: 'load balancer > old version, 95% · load balancer > new version, 5%*',
      steps: [
        'Canary: a small part of the traffic, for example 5%, goes to the new version. You compare its errors with the old version, and then give it more.',
        'Blue-green: two complete copies stand side by side. You switch all the traffic at once, and switch back if something is wrong.',
        'Feature flag: the new code is already there, but it’s switched off. You turn it on for some users, or off again, without a new release.',
        'Change the database in small steps. Add the new column, copy the data, switch the code to it, and remove the old column last.',
        'Decide before the release what makes you go back, such as twice as many errors.',
      ],
      useWhen:
        'Use a canary when you have enough traffic to compare. Use blue-green when you want to switch back at once. Use a flag when you want to control one single feature.',
      avoidWhen:
        'Don’t remove a column in the same release as the code that stops using it. The old version still runs for a while, and it would break.',
      cost: 'Blue-green needs twice the machines for some time. With a canary, a few users still meet the bug. Old feature flags make the code confusing, so remove them when you’re done.',
      interviewLine:
        'I’d send 5% of the traffic to the new version, compare errors and p95, and go back automatically if they get worse.',
      animation: 'canary-release',
      questions: [
        {
          id: '17-40',
          type: 'match',
          question: 'Match each way to release with how it works.',
          pairs: [
            ['Canary', 'A few users get it first'],
            ['Blue-green', 'Switch between two full copies'],
            ['Feature flag', 'Turn on code that’s already there'],
          ],
          setup: 'Three ways to make a release less dangerous.',
          why: 'A canary limits the damage, blue-green makes going back quick, and a flag controls one feature.',
          deeper: [
            'The name **canary** comes from the birds that miners took with them. If the bird got sick from the gas, the people knew that they had to leave.',
            'In **blue-green**, the colors are only names for the two copies. One serves everybody. The other gets the next version and is tested. Then they swap roles, and can swap back.',
            'They work well together. You can release code with a canary, with the feature still switched off, and turn the feature on days later with a **flag**. Then a release and a new feature are two separate, smaller risks.',
          ],
        },
        {
          id: '17-41',
          type: 'order',
          question: 'You want to rename a database column while the app is running. Put the steps in order.',
          steps: [
            'Add the new column',
            'Copy the data into it',
            'Switch the code to the new column',
            'Remove the old column',
          ],
          setup: 'During a release, the old and the new version of your app run at the same time.',
          why: 'At every moment, both versions find the column they need.',
          deeper: [
            'If you rename it in one step, the old version asks for a column that doesn’t exist anymore, and its requests fail until the release is done.',
            'New rows keep arriving while you copy. So before you copy, release code that writes to **both** columns. Then nothing gets lost in between.',
            'This is called **expand and contract**: first add, then move, then remove. It takes a few small releases, and until you remove the old column, you can go back.',
          ],
        },
        {
          id: '17-42',
          type: 'choice',
          question: 'A new button causes errors, and you want it gone right now, without a new release. What helps?',
          right: 'A feature flag',
          wrong: ['A bigger server', 'A read replica'],
          setup: 'The rest of the release works well, and you want to keep it.',
          why: 'You switch the button off, and everything else stays as it is.',
          deeper: [
            'A flag is only an `if` in the code: if “new button” is on, show it. The value comes from a setting that you can change while the app is running.',
            'Going back to the old version would work too, but you’d lose all the other changes in the release.',
            'Flags have a price. Ten flags mean about a thousand combinations, and nobody tests them all. So when a feature is on for everyone, delete its flag.',
          ],
        },
        {
          id: '17-43',
          type: 'true-false',
          question: 'With a canary release, no user ever meets a bug.',
          isTrue: false,
          setup: 'The new version gets 5% of the traffic at first.',
          why: 'A few users still meet it. The point is that it’s a few and not all.',
          deeper: [
            'If the new version fails for 1 request in 5 and gets 5% of the traffic, only 1% of all requests fail. Without the canary, it would be 20%.',
            'Give the canary enough time and traffic. With 50 requests an hour, you won’t notice a bug that hits 1 in 100.',
            'And compare it with the old version **at the same moment**, not with yesterday. Otherwise a busy afternoon looks like a bug.',
          ],
          animation: 'canary-release',
        },
      ],
    },
    {
      id: 111,
      name: 'SLOs and error budgets',
      summary:
        'An SLO is a goal for how reliable your service is, such as “99.9% of requests work”. The rest, 0.1%, is your error budget. That much may go wrong.',
      example:
        'You plan to train every day but allow yourself two missed days a month. If both are gone in the first week, you’re careful for the rest of the month. If both are left, you can skip a day and relax.',
      diagram: '1 million requests > goal: 99.9% work* > 1,000 may fail*',
      steps: [
        'Choose what to measure, from the user’s side, such as the share of checkouts that work. This is the SLI, the indicator.',
        'Set a goal for it, such as 99.9% over 30 days. This is the SLO, the objective.',
        'Work out the budget. With 1 million requests, a goal of 99.9% means that 1,000 may fail.',
        'While there’s budget left, you can release new features.',
        'When it’s used up, stop risky releases and make the service reliable again first.',
        'An SLA is something else: a contract that promises customers a number, and says what happens if you miss it.',
      ],
      useWhen: 'Use it to decide between new features and reliability with a number, and not with opinions.',
      avoidWhen:
        'Don’t set the goal at 100%. You can’t reach it, every step closer costs more, and users hardly notice the difference.',
      cost: 'You need good measurements. And everyone has to agree, before anything breaks, that releases stop when the budget is gone.',
      interviewLine:
        'My goal is that 99.9% of checkouts work over 30 days. If the error budget is used up, we pause features and fix reliability.',
      questions: [
        {
          id: '17-44',
          type: 'match',
          question: 'Match each term with its meaning.',
          pairs: [
            ['SLI', 'What you measure'],
            ['SLO', 'The goal you set'],
            ['SLA', 'The contract with customers'],
            ['Error budget', 'How much may go wrong'],
          ],
          setup: 'These terms sound alike, and people often mix them up.',
          why: 'I for indicator, O for objective, and A for agreement.',
          deeper: [
            'Read them in one sentence: “We **measure** the share of checkouts that work (SLI). Our **goal** is 99.9% (SLO). We **promise** customers 99.5% (SLA).”',
            'The promise is lower than the goal on purpose. If you miss your goal, you get nervous, but you don’t owe anyone money yet.',
            'A quick test: what happens if the number is missed? If the answer is “we pay something back”, it’s an SLA.',
          ],
        },
        {
          id: '17-45',
          type: 'choice',
          question: 'You get 2 million requests in 30 days, and your goal is 99.9%. How many may fail?',
          right: '2,000',
          wrong: ['200', '20,000'],
          setup: 'The part that may fail is your error budget.',
          why: '0.1% of 2 million is 2,000.',
          deeper: [
            '0.1% is 1 in 1,000. So divide by a thousand: 2,000,000 ÷ 1,000 = 2,000.',
            'Now you can put a size on each problem. A bad release that caused 1,000 errors used **half** of the budget. A small hiccup with 20 errors used 1%.',
            'This changes how a team talks. The question isn’t “was that bad?” but “how much of the budget did it cost?”',
          ],
        },
        {
          id: '17-46',
          type: 'choice',
          question: 'The error budget for the month is used up after ten days. What do you do?',
          right: 'Pause risky releases and fix reliability',
          wrong: ['Raise the goal to 100%', 'Release more often to make up for it'],
          setup: 'The team had planned three more features for this month.',
          why: 'Every release is a risk, so stop adding risk until the service is stable.',
          deeper: [
            'Security fixes and repairs still go out. Only the things that can wait do wait.',
            'Then look at where the budget went. One big outage needs a different fix than a hundred small errors every day.',
            'It works in the other direction too. If there’s always a lot of budget left, the team is probably **too careful**. It could release faster or try something bolder.',
          ],
        },
        {
          id: '17-47',
          type: 'true-false',
          question: 'The best goal for a service is that 100% of requests work.',
          isTrue: false,
          setup: 'Your team is choosing its goal for the next year.',
          why: 'Nobody can reach it, it costs more and more, and users hardly notice the difference.',
          deeper: [
            'A user’s own wifi and phone usually fail more often than a very reliable service does. They can’t tell if a failed request was your fault or their elevator.',
            'With a goal of 100%, the error budget is zero. Then every release is too risky, and the product never changes.',
            'So choose the lowest number that keeps users happy, and spend the rest of your effort on what they really want.',
          ],
        },
      ],
    },
    {
      id: 112,
      name: 'Delivering chat messages',
      summary:
        'A chat message must arrive, show up only once and stand in the right order, even when a phone loses its connection.',
      example:
        'You send numbered letters to a friend. If your friend has 4 and 6, they know that 5 is missing and ask for it. If 5 comes twice, they throw one away.',
      diagram: 'Ana > server saves it as number 58* > Ben > “got it”*',
      steps: [
        'Ana’s phone gives the message an ID of its own and sends it again until the server says “saved”.',
        'If the server already knows that ID, it ignores the repeat. If not, it saves the message and gives it the next number in this chat.',
        'It sends the message to Ben’s phone over an open connection.',
        'Ben’s phone answers “got it”. That’s called an acknowledgment, and now the server knows that the message arrived.',
        'After a break in the connection, Ben’s phone says “my last one is 57”, and the server sends everything after that.',
        'If the app is closed, the server sends a push notification. When Ben opens the app, his phone still asks for what it missed.',
      ],
      useWhen: 'Use it for chats, and for every other case where each message counts.',
      avoidWhen:
        'Don’t sort messages by each phone’s clock, because a phone’s clock can be wrong. And don’t count on a push notification to carry the message. It can come late or not at all.',
      cost: 'The server has to remember for each phone which message came last. And in a group of 500 people, one message means about 500 deliveries and 500 answers.',
      interviewLine:
        'The server saves first and numbers the messages in each chat. Each message has an ID from the phone, so a retry never shows up twice.',
      animation: 'chat-delivery',
      stepsInAnimation: [4],
      questions: [
        {
          id: '17-48',
          type: 'order',
          question: 'Ana sends Ben a message, and both are online. Put the steps in order.',
          steps: [
            'Ana’s phone sends it with an ID',
            'The server saves it and gives it a number',
            'The server sends it to Ben’s phone',
            'Ben’s phone answers “got it”',
          ],
          setup: 'No message may be lost, even if a server crashes in the middle.',
          why: 'Save first, then deliver. If anything fails after that, the message is still there.',
          deeper: [
            'If the server sent the message to Ben **before** saving it, a crash could leave it on Ben’s phone but nowhere else. Later, Ben’s new tablet wouldn’t have it.',
            'Many apps show these steps with small marks: one for “the server has it”, two for “it’s on Ben’s phone”, and another color for “he has read it”. Each mark is just one more answer that travels back.',
            'Delivered isn’t the same as read. The phone can confirm that a message arrived while Ben is asleep.',
          ],
          animation: 'chat-delivery',
        },
        {
          id: '17-49',
          type: 'choice',
          question: 'Ana’s phone gets no answer and sends the message again. How does the server know it’s a repeat?',
          right: 'It has the same message ID',
          wrong: ['It has the same text', 'It comes from the same phone'],
          setup: 'The first try may have been saved, and only the answer got lost.',
          why: 'The phone creates the ID once and uses it for every try.',
          deeper: [
            'The text isn’t enough. People really do write “ok” three times in a row, and all three count.',
            'This is the **idempotency key** again, only with another name. The ID must be created on the phone, **before** the first try. If the server created it, each try would get a new one.',
            'When the server sees a repeat, it doesn’t answer with an error. It says “saved, number 58”, the same as the first time. Then Ana’s phone stops trying.',
          ],
        },
        {
          id: '17-50',
          type: 'choice',
          question: 'Ben was offline for an hour. How does his phone get the messages it missed?',
          right: 'It asks for everything after its last number',
          wrong: ['Ana’s phone sends them all again', 'It takes them from the push notifications'],
          setup: 'Each message has a number, and Ben’s phone remembers the last one it got.',
          why: 'The server has saved them all, so it only needs to know where to start.',
          deeper: [
            'The numbers also show **gaps**. If the phone has 57 and gets 59, it knows that 58 is missing and can ask for it.',
            'Push notifications are only a tap on the shoulder. Apple, for example, stores only one per app for a phone that’s offline, and it doesn’t promise to deliver every one.',
            'If Ben was away for a month, don’t send 10,000 messages at once. Send the newest 50 of each chat, and load older ones when he scrolls up.',
          ],
          animation: 'chat-delivery',
        },
        {
          id: '17-51',
          type: 'true-false',
          question: 'If each phone puts its own time on a message, sorting by that time always gives the right order.',
          isTrue: false,
          setup: 'Ana and Ben write in the same chat, each on their own phone.',
          why: 'The clock of a phone can be wrong. Let the server give each message a number.',
          deeper: [
            'If Ben’s clock is two minutes behind, his answer can stand **above** Ana’s question, and the chat makes no sense.',
            'With one number per chat, given by the server, everyone sees the same order. It doesn’t have to be the exact order of typing. It has to be the **same for everyone**.',
            'You can still show the time next to the message. Just don’t sort by it.',
          ],
        },
      ],
    },
    {
      id: 113,
      name: 'Leader election and split brain',
      summary:
        'In a group of servers with the same data, one is the leader and accepts the changes. If it disappears, the others choose a new one with more than half of the votes.',
      example:
        'Five friends choose a restaurant, and a plan needs three votes. If two of them can’t be reached, the other three can still decide. The two alone can’t. So there are never two plans.',
      diagram: 'connection breaks > group of 3: new leader* · connection breaks > group of 2: no changes*',
      steps: [
        'The leader regularly tells the others that it’s still there. This is called a heartbeat.',
        'If the others don’t hear it for a while, one of them asks for votes.',
        'A server becomes the leader only with more than half of all votes. This is called a majority, or a quorum.',
        'Two groups can’t both have a majority, so there can’t be two winners.',
        'Each election has a higher number than the last one. If an old leader comes back, the others see its low number and refuse it, and it steps down.',
        'Without these rules, two servers could both think they’re the leader and accept different changes. That’s called split brain.',
      ],
      useWhen:
        'You need it wherever exactly one may act: the main database, or a job that only one server may run. Use something ready-made, such as etcd, or a hosted database that does it for you.',
      avoidWhen:
        'Don’t write your own election. And don’t build it with only two servers: if one stops, the other has just one of two votes, and that’s not more than half.',
      cost: 'A change is safe only when more than half of the servers have saved it, and waiting for them takes time. During an election, nobody can save anything for a moment. Three servers survive the loss of one, and five survive the loss of two.',
      interviewLine:
        'I’d run three servers in three places. If one fails, the other two still have a majority and choose a new leader.',
      animation: 'leader-election',
      stepsInAnimation: [0, 1],
      questions: [
        {
          id: '17-52',
          type: 'choice',
          question:
            'The connection breaks and splits five servers into groups of 3 and 2. Which group can choose a leader?',
          right: 'The group of 3',
          wrong: ['The group of 2', 'Both groups'],
          setup: 'A new leader needs more than half of all five votes.',
          why: 'Three of five is more than half. Two of five isn’t.',
          deeper: [
            'The important word is **all**. The two servers can’t say “we’re two of two”. They count against the full group of five, also when the others are silent.',
            'They can’t know whether the other three are broken or only out of reach. So the safe choice is to stop accepting changes.',
            'This is the choice from CAP in practice: the small group gives up being **available** so that the data stays **correct**.',
          ],
          animation: 'leader-election',
        },
        {
          id: '17-53',
          type: 'type',
          question:
            'Two servers both think they’re the leader and accept different changes. What is this called? (two words)',
          accepted: ['split brain', 'split-brain', 'a split brain', 'splitbrain'],
          setup: 'The connection between them broke, and each one believes that the other is gone.',
          why: 'It’s split brain. Needing more than half of the votes prevents it.',
          deeper: [
            'The damage shows up later. Order 902 exists twice, with different customers, and no program can decide which one is right.',
            'A typical cause is a system with **two** servers and a simple rule: “if I don’t hear the other one, I take over.” When only the connection breaks, both take over.',
            'Some systems add one more safety: before the new leader starts, the old one is cut off, for example by switching off its power. This is called **fencing**.',
          ],
        },
        {
          id: '17-54',
          type: 'choice',
          question: 'A group has 3 servers. How many can fail while the rest can still choose a leader?',
          right: '1',
          wrong: ['2', '0'],
          setup: 'A leader needs more than half of all votes.',
          why: 'Two of three is still more than half. One of three isn’t.',
          deeper: [
            'With 5 servers, 2 can fail. With 7, it’s 3.',
            'What about 4? More than half of 4 is 3, so still only **1** can fail. You pay for one more server and get no more safety. That’s why these groups usually have an odd number: 3, 5 or 7.',
            'More servers aren’t better without end. Each change has to reach more of them, so saving gets slower.',
          ],
        },
        {
          id: '17-55',
          type: 'true-false',
          question: 'With two servers, the second one can safely win an election when the first one is gone.',
          isTrue: false,
          setup: 'A new leader needs more than half of all votes.',
          why: 'It has one of two votes, and that’s exactly half, not more.',
          deeper: [
            'If you allowed it, a broken connection would give you two leaders, because each server would vote for itself.',
            'A common fix is a small **third** server that only votes and stores no data. It’s often called a witness or an arbiter. It makes the difference between “I can’t hear you” and “two of us agree that you’re gone”.',
            'Put the three in different places. If two of them stand in the same building and it loses power, the third is alone.',
          ],
        },
      ],
    },
    {
      id: 114,
      name: 'Two-phase commit and saga coordinators',
      summary:
        'Two ways to finish one action across several databases. Two-phase commit asks everyone first and then saves. A saga saves step by step and undoes the steps if one fails.',
      example:
        'At a wedding, the official first asks both people. Only after two yeses are they married. If one says no, nobody is. That’s two-phase commit.',
      diagram: 'coordinator* > “can you save this?” > all say yes > “commit”*',
      steps: [
        'Two-phase commit, phase 1: a coordinator asks every database, “can you save this?” Each one prepares the change, locks its rows and answers yes or no.',
        'Phase 2: if all say yes, it tells everyone to commit, and the locks are released. If one says no, everyone undoes the change.',
        'The weak spot: if the coordinator crashes after the yes, the databases have to wait for it with locked rows.',
        'A saga doesn’t lock across systems. Each step is saved right away, and if a later step fails, you undo the earlier ones.',
        'A saga coordinator, also called an orchestrator, starts each step, remembers how far it is and starts the undo steps.',
        'Without a coordinator, each service reacts to the events of the others. That’s called choreography.',
      ],
      useWhen:
        'Use two-phase commit between a few databases of your own that support it. Use a saga across services and other companies, and give it a coordinator when it has more than a few steps.',
      avoidWhen:
        'Don’t lock your rows while another company answers. That can take seconds, and everyone who needs those rows waits.',
      cost: 'Two-phase commit is only as fast as the slowest database. With a saga, others can see half-finished work for a moment. And a coordinator is one more part that can fail, so it has to save each step and continue after a restart.',
      interviewLine:
        'Across services I’d use a saga with a coordinator that saves every step, so after a crash it knows what to finish or undo.',
      animation: 'two-phase-commit',
      stepsInAnimation: [2],
      questions: [
        {
          id: '17-56',
          type: 'order',
          question: 'Two databases save one change with two-phase commit. Put the steps in order.',
          steps: [
            'The coordinator asks: “can you save this?”',
            'Both databases lock their rows and say yes',
            'The coordinator tells both to commit',
            'Both save and release their locks',
          ],
          setup: 'One database has the orders, and the other has the stock.',
          why: 'First everyone promises, and only then does everyone save.',
          deeper: [
            'The “yes” is a real promise. The database writes the change to disk first, so it can still keep its word after a crash of its own.',
            'After saying yes, it can’t change its mind. It has to wait for the decision. That’s the strength of this method, and also its weakness.',
            'In Postgres, the two phases are the commands `PREPARE TRANSACTION` and `COMMIT PREPARED`. They’re meant for tools that coordinate transactions, not for normal app code.',
          ],
          animation: 'two-phase-commit',
        },
        {
          id: '17-57',
          type: 'choice',
          question: 'All databases said yes, and then the coordinator crashes. What do the databases do?',
          right: 'They wait with locked rows',
          wrong: ['They all commit by themselves', 'They forget the change right away'],
          setup: 'They haven’t heard the decision yet.',
          why: 'They promised to follow the decision, so they can’t choose on their own.',
          deeper: [
            'Why can’t a database just decide? Perhaps another one said no, or perhaps the coordinator already told someone to commit. A wrong guess would leave the two databases different.',
            'So everything that needs those rows waits too, until the coordinator is back. This is why two-phase commit is called a **blocking** method.',
            'One fix is to make the coordinator itself safe: it runs on a group of servers that choose a new leader if one fails.',
          ],
          animation: 'two-phase-commit',
        },
        {
          id: '17-58',
          type: 'match',
          question: 'Match each term with how it works.',
          pairs: [
            ['Two-phase commit', 'Everyone says yes before anyone saves'],
            ['Orchestrator', 'One part leads the saga'],
            ['Choreography', 'Each service reacts to events'],
          ],
          setup: 'All three keep several systems together, in different ways.',
          why: 'The last two are both sagas: one with a leader and one without.',
          deeper: [
            'The words come from music and dance. In an **orchestra**, everyone follows the conductor. In a **dance**, everyone knows their part and reacts to the others.',
            'Choreography is nice with two or three steps, because there’s no extra part to run. With eight steps, it’s hard to say what happens after “payment failed”, because the answer is spread over eight services.',
            'With an orchestrator, you can read the whole process in one place, and you can look up where order 901 is stuck.',
          ],
        },
        {
          id: '17-59',
          type: 'choice',
          question:
            'An order goes through your stock service, a payment company and a delivery company. What fits best?',
          right: 'A saga with a coordinator',
          wrong: ['Two-phase commit across all three', 'One normal database transaction'],
          setup: 'The payment company can take several seconds to answer.',
          why: 'You can’t keep rows locked while other companies answer. A saga saves each step and can undo it.',
          deeper: [
            'The coordinator writes down each step: stock reserved, card charged, delivery failed. Then it starts the undo steps: refund the card and return the stock.',
            'After a crash, it reads its notes and continues. It may repeat a step, so **each step and each undo needs a key** that makes repeats harmless.',
            'Not everything can be undone. You can’t un-send a package. So put the step that can’t be undone **last**.',
          ],
        },
      ],
    },
  ],
};
