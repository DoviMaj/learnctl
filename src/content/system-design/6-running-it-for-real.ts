import type { Level } from '../types.ts';

export const level: Level = {
  id: 5,
  name: 'Running it for real',
  lessons: [
    {
      id: 28,
      name: 'Batching and prepared totals',
      summary: 'Many small writes become one big one, and expensive totals are worked out ahead of time.',
      example: 'You don’t drive to the post office for each letter. You collect them and go once.',
      diagram: '50,000 views per second > queue > worker adds them up* > one update',
      steps: [
        'If every view changes the same row, the updates wait for each other, because only one can change a row at a time. So put each event in a queue.',
        'A worker collects events for a few seconds.',
        'It saves the total with one update.',
        'For charts, save one total per day.',
        'The chart reads 30 rows, not billions.',
      ],
      useWhen:
        'Use it for views, likes, clicks, sensor data and reports. If only the newest value matters, such as a courier’s position, keep it in Redis and replace it each time.',
      avoidWhen: 'Don’t use it for money or stock, where each change must count right away.',
      cost: 'The numbers are a few seconds behind. And if a worker crashes just after saving, it may add the same events again, so the total can be slightly too high.',
      remember:
        'Collect events in a queue and save them in groups. Let charts read daily totals, not every single event.',
      animation: 'batching-and-prepared-totals',
      stepsInAnimation: [1, 2],
      questions: [
        {
          id: '5-0',
          type: 'choice',
          question: 'Each view runs UPDATE videos SET views = views + 1. Why does it break at 50,000 per second?',
          right: 'All the updates wait for the same row',
          wrong: ['The number gets too large to store', 'Postgres can’t add numbers quickly'],
          setup: 'All the views are for the same video, so they all change the same row in the table.',
          why: 'Only one update can change a row at a time. This is called a hot row.',
          deeper: [
            'When an update changes a row, the database **locks** it until the change is saved. The next update has to wait. Even if each takes only 1 millisecond, that’s at most about 1,000 per second, far below 50,000.',
            'The database isn’t too weak in general. It could update 50,000 **different** rows much more easily. The problem is that everyone wants the same one.',
            'Two fixes: collect views and save them in groups, or split the counter into 100 rows and add them up when you read.',
          ],
          animation: 'batching-and-prepared-totals',
        },
        {
          id: '5-1',
          type: 'order',
          question: 'How do you count 50,000 views per second? Put the steps in order.',
          steps: [
            'The player sends a view event',
            'The API adds it to a queue',
            'A worker collects events for 5 seconds',
            'It saves one total to the database',
          ],
          setup: 'You want to count 50,000 views per second without overloading the database.',
          why: '250,000 updates become one.',
          deeper: [
            'The trick is **batching**: doing many small things as one big one. In 5 seconds there are 250,000 views. The worker adds them up in memory and runs a single update: +250,000.',
            'The queue in the middle protects you. If the worker or the database stops for a minute, the events wait there.',
            'What’s the price? The number is about 5 seconds behind, and if a worker crashes at a bad moment, a few views may be counted twice. For views, that’s fine. For money, it wouldn’t be.',
          ],
          animation: 'batching-and-prepared-totals',
        },
        {
          id: '5-4',
          type: 'choice',
          question: 'The chart of views per day reads billions of rows and takes a minute. What’s the best fix?',
          right: 'Save a total for each day ahead of time',
          wrong: ['Add more Node servers', 'Send the chart with a WebSocket'],
          setup: 'Creators open this chart many times a day. Past days never change.',
          why: 'The chart then reads 30 small rows, not billions of events.',
          deeper: [
            'The views of last Tuesday are the same every time you ask, so work them out **once** and save the result: “video 12, Tuesday, 48,210”.',
            'The chart then reads 30 rows, one per day. Only today’s row still changes.',
            'This is called **pre-aggregation**, a rollup or a summary table. More Node servers don’t help, because the slow part is reading billions of rows in the database. Always ask: which part is actually slow?',
          ],
        },
        {
          id: '7-3',
          type: 'choice',
          question: 'Where would you keep each courier’s latest location?',
          right: 'In Redis, replaced each time',
          wrong: ['In a new Postgres row every 4 seconds only', 'In the customer’s browser only'],
          setup:
            'You read the latest position all the time. The full route is only needed later, for example for a complaint.',
          why: 'You read the latest one constantly. Save the history separately, in groups.',
          deeper: [
            'The latest position is small, changes all the time, and only the newest value matters. That’s perfect for **Redis**: one key per courier, replaced each time.',
            'If Redis restarts and loses them, new ones arrive within 4 seconds, so nothing important is lost.',
            'The history is different. Collect positions for a minute and save them to the database as one group. So you have two kinds of data with two different needs, and two places to keep them.',
          ],
        },
      ],
    },
    {
      id: 27,
      name: 'Failover and backups',
      summary:
        'A second copy keeps you running when a machine breaks. A backup saves you when the data itself is wrong or deleted.',
      example:
        'A spare tire helps when one tire is flat. It doesn’t help if you drove to the wrong city. For that, you need to go back.',
      diagram: 'main database > stops > replica takes over* · data deleted > restore the backup*',
      steps: [
        'Look at each part and ask: what if this one stops? If everything stops with it, it’s a single point of failure.',
        'Keep a replica that’s ready to take over.',
        'Health checks notice the failure, and the app switches to the replica. That’s called failover.',
        'Also save backups from earlier moments.',
        'Test restoring them. An untested backup may not work.',
      ],
      useWhen: 'Plan both for every database with important data.',
      avoidWhen: 'Don’t count a replica as a backup. A mistake is copied to it in less than a second.',
      cost: 'Losing less data means copying it more often. Getting back online faster means keeping spare machines running. Both cost money. The short names are RPO, for how much data you can lose, and RTO, for how long you can be down.',
      remember:
        'A replica can’t bring back deleted data, so keep backups too. Restore one now and then to know that it works.',
      animation: 'failover-and-backups',
      questions: [
        {
          id: '11-0',
          type: 'type',
          question:
            'If one part stops and the whole system goes down, that part is a single point of ___. Which word is missing?',
          accepted: ['failure', 'single point of failure'],
          setup: 'For example, you have ten Node servers but only one database with no copy.',
          why: 'A single point of failure. Look for it in every design, and plan what takes over.',
          deeper: [
            'Go through your design and point at each part: **what happens if this one stops?** If the answer is “everything stops”, you’ve found one.',
            'Common ones: a single database, a single Redis, one load balancer, one region, or one payment provider.',
            'The usual fix is to have **two** and to switch automatically. It costs more, so you choose where it’s worth it. Write down each one with its fix: “the database is a single point of failure here, so we add a replica that can take over.”',
          ],
        },
        {
          id: '11-1',
          type: 'choice',
          question: 'Someone deletes the orders table by mistake. Can you get the data back from the replica?',
          right: 'No, the delete is copied to it',
          wrong: ['Yes, replicas never delete', 'Yes, if it’s in another country'],
          setup: 'The replica is a live copy that follows every change in the main database.',
          why: 'You need backups from before the mistake.',
          deeper: [
            'A replica copies **everything**, including mistakes. The delete reaches it in less than a second, and the data is gone in both places.',
            'A **backup** is a copy from an earlier moment, such as last night. Many databases can also go back to an exact time, like 10:41, one minute before the mistake. That’s called **point-in-time recovery**.',
            'And test it. A backup that nobody has ever restored may not work when you need it.',
          ],
          animation: 'restore-a-backup',
        },
        {
          id: '11-3',
          type: 'fill',
          sentence: 'RPO is how much {data} you can lose. RTO is how much {time} you need to recover.',
          extraWords: ['money', 'traffic', 'memory'],
          setup: 'Companies use these two numbers to decide how much to spend on backups and copies.',
          why: 'Example: lose at most 5 minutes of data and be back within 1 hour.',
          deeper: [
            'The O in both means “objective”, a goal. **RPO** looks back: if we save a copy every hour, we could lose up to an hour of data. **RTO** looks forward: how long until we work again?',
            'Smaller numbers cost more. Zero data loss needs a second copy that confirms every change, and that makes each save slower.',
            'So ask about the business: a bank needs almost zero for both. For an internal tool, losing an hour may be fine. The answer tells you how much money it’s worth.',
          ],
        },
        {
          id: '11-7',
          type: 'order',
          question: 'The main database stops working. Put the steps in order.',
          steps: [
            'Health checks notice it',
            'A replica becomes the new main one',
            'The app connects to the new one',
            'The team investigates the old one',
          ],
          setup: 'You have a replica that’s ready to take over.',
          why: 'First get the system working again, then find the cause.',
          deeper: [
            'This is **failover**. Health checks ask the main database every few seconds: “are you there?” After several misses, a replica takes its place, and the app connects to it.',
            'Why wait for several misses? Because one missed answer may only be a network hiccup, and switching has a cost: changes from the last moment may not have reached the replica.',
            'Many cloud databases do this for you, if you turn on a standby copy. It often takes one or two minutes. During that time, saves fail, so your app should **retry** with growing delays.',
          ],
          animation: 'failover-and-backups',
        },
        {
          id: '11-2',
          type: 'match',
          question: 'Match each term with its meaning.',
          pairs: [
            ['Replica', 'A live copy of the database'],
            ['Backup', 'A saved copy from earlier'],
            ['Failover', 'Switch to the healthy one'],
            ['Health check', 'Notices that a part stopped'],
          ],
          setup: 'Four things that help when something goes wrong.',
          why: 'Replicas help you stay up. Backups help you go back in time.',
          deeper: [
            'A **health check** asks each part every few seconds: “are you there?” After several missed answers, it counts as stopped.',
            'The **replica** is ready with the same data, and **failover** is the moment you switch to it.',
            'The **backup** is for a different problem: the data itself is wrong or deleted. So remember: a replica protects you when a **machine** breaks, and a backup protects you when a **person or a bug** breaks the data.',
          ],
          animation: 'failover-and-backups',
        },
      ],
    },
    {
      id: 20,
      name: 'Logs, metrics and traces',
      summary:
        'Three ways to see what’s happening in production. Metrics are numbers that warn you, a trace times every step of one request, and logs are notes from each step.',
      example:
        'In a car, the dashboard light tells you there’s a problem (metric). The mechanic finds which part (trace) and reads the error details (log).',
      diagram: 'request ID* > API > queue > worker > database',
      steps: [
        'Give each request an ID and pass it along everywhere.',
        'Measure traffic, errors and p95: the time that 95% of requests stay under.',
        'Alert on what users feel, such as failed checkouts.',
        'Open a trace to find the slow step.',
        'Read the logs of that step to find the cause.',
      ],
      useWhen: 'Plan it with every design. Ask your team: “how will we know that it works?”',
      avoidWhen:
        'Don’t rely on the average. If 94 requests take 0.1 seconds and 6 take 10 seconds, the average is only 0.7 seconds. The p95 is 10 seconds, and it shows the problem.',
      cost: 'Storing every log line and trace gets expensive. So keep all errors, but only a small part of the normal requests, for example 1 in 100.',
      remember:
        'Alert on what users feel, such as failed checkouts. Watch errors and p95, and open a trace to find the slow step.',
      animation: 'logs-metrics-and-traces',
      stepsInAnimation: [3, 4],
      questions: [
        {
          id: '12-11',
          type: 'match',
          question: 'What does each one show you?',
          pairs: [
            ['Metrics', 'Numbers over time'],
            ['Traces', 'How long each step took'],
            ['Logs', 'What happened inside a step'],
          ],
          setup: 'Something is slow in production, and you have three kinds of information.',
          why: 'Start with the metric, find the step with a trace, and read the logs of that step.',
          deeper: [
            'Imagine an alert: “checkout takes 4 seconds”. That’s a **metric**, a number over time. It warns you, but it doesn’t name the slow step.',
            'You open a **trace** of one slow checkout. It shows each step with its time: API 0.1, database 0.1, payment 3.7. So you look at the payment.',
            'Then you read the payment step’s **logs**: “timeout, retry 1, retry 2”. So the payment provider didn’t answer in time. To connect all three, every request gets an ID that’s passed along to every service.',
          ],
          animation: 'logs-metrics-and-traces',
        },
        {
          id: '12-12',
          type: 'choice',
          question:
            'Out of 100 requests, 90 take 0.2 seconds and 10 take 8 seconds. Which number shows the problem best?',
          right: 'The p95',
          wrong: ['The fastest request', 'The number of requests'],
          setup: 'You want one number that tells you if people are having a bad time.',
          why: 'The p95 is 8 seconds here. The average, about 1 second, hides that some people wait very long.',
          deeper: [
            'Sort all requests from fast to slow. The **p95** is the time that 95% of them stay under. So 5 out of 100 are slower than that.',
            'The average here is about 1 second (90 × 0.2 plus 10 × 8, divided by 100), and that looks acceptable. But one person in ten waits 8 seconds.',
            'Teams usually watch the p50 (a typical request), the p95 and the p99. Set your alert on the p95, not on the average.',
          ],
        },
      ],
    },
    {
      id: 21,
      name: 'Monolith or microservices',
      summary:
        'A monolith is one app that does everything. Microservices are many small apps that talk to each other over the network.',
      example:
        'A small restaurant has one kitchen. A large hotel has separate kitchens for breakfast, events and room service, but then needs people to coordinate them.',
      diagram: 'one well-organized app > split off one part, for a reason* > video service',
      steps: [
        'Start with one app, with clear parts inside.',
        'Notice which part hurts: it needs other hardware, or teams get in each other’s way.',
        'Split off only that part, with its own data.',
        'Let them talk through an API or a queue.',
      ],
      useWhen:
        'Split when a part must scale differently, such as video processing, or when several teams block each other.',
      avoidWhen: 'Don’t start a new product with ten services.',
      cost: 'A call inside one app almost never fails. A call over the network can. You also lose the single transaction, and to find a bug you may have to look through several services.',
      remember:
        'Start with one app that has clear parts inside. Split off a service only when you can name the problem it solves.',
      questions: [
        {
          id: '12-13',
          type: 'choice',
          question: 'You’re starting a new product with four engineers. How do you begin?',
          right: 'One well-organized app',
          wrong: ['One service for each feature', 'One service for each engineer'],
          setup: 'Nobody knows yet which features people will really use.',
          why: 'One app is faster to build and easier to change. You can split off a part later.',
          deeper: [
            'Microservices solve problems of **large teams**. With four people you don’t have those problems, but you’d get all the costs: many deployments, network failures, and data spread over several databases.',
            'A **modular monolith** is one app with clear parts inside: orders, payments, search. Each part has its own folder and its own tables, and they talk through clear functions.',
            'Later, if payments needs to be separate, the borders are already there, and splitting is much easier.',
          ],
        },
        {
          id: '12-14',
          type: 'pick',
          question: 'Which are good reasons to split off a separate service? Pick all that apply.',
          right: ['Video processing needs different machines', 'Two teams keep blocking each other’s releases'],
          wrong: ['Microservices sound more modern', 'The code has many files'],
          setup: 'Today you have one app that does everything.',
          why: 'Split to solve a real problem. Each new service adds network failures and work.',
          deeper: [
            'Two kinds of reasons are good. **Technical:** one part needs something different, such as machines with strong processors for video, or it must keep running when the rest fails.',
            '**Teams:** many people work on the same code, and each release has to wait for the others.',
            '“It’s more modern” isn’t a reason, and lots of files can be organized inside one app. Name the problem first and then the split: “video processing blocks everything else, so we move it out.”',
          ],
        },
      ],
    },
    {
      id: 29,
      name: 'Six steps for a new design',
      summary:
        'Take the same six steps each time you design something. Then your team can follow how you think and help you early.',
      example:
        'An architect doesn’t start with the roof. They ask who will live there, how many people, and what matters most to them.',
      diagram: 'ask > estimate > API and data > simple design* > scale > failures',
      steps: [
        'Ask who uses it and what must never go wrong.',
        'Estimate the traffic with round numbers.',
        'Name the main API calls and tables.',
        'Walk through one request with a simple design.',
        'Scale the part that breaks first, and say what it costs.',
        'Say what happens when something fails, and sum up.',
      ],
      useWhen:
        'Use it when you design something with your team, and when you explain a design to others. For something small, take the same steps more quickly.',
      avoidWhen:
        'Don’t begin with tools. If you say “let’s use Kafka” before you know the problem, nobody can tell if it’s a good idea.',
      cost: 'It takes a few minutes at the start, but it keeps you from solving the wrong problem.',
      remember: 'Before you design anything, ask who uses it, how much traffic it gets and what must never go wrong.',
      questions: [
        {
          id: '12-15',
          type: 'order',
          question: 'You design a new system with your team. Put the steps in order.',
          steps: [
            'Ask who uses it and what matters',
            'Estimate the traffic',
            'Name the API and the data',
            'Walk through a simple design',
            'Scale the part that breaks first',
            'Say what happens when things fail',
          ],
          setup: 'The task is big: a ticket shop. You meet to make the first plan.',
          why: 'The same order every time. You forget less, and your team can follow you easily.',
          deeper: [
            'Each step prepares the next. The questions tell you what matters. The estimate tells you if the difficulty is volume or correctness. The API and tables give you something concrete.',
            'Then comes the **simple design**. Many people skip it and start with ten boxes. Don’t: it’s easier to improve something small and working.',
            'After that, find what breaks first and fix only that. Finish with failures and a short summary. If the discussion jumps around, ask: “which step are we on?”',
          ],
        },
        {
          id: '12-16',
          type: 'choice',
          question: 'Your team lead says: “Please design a chat app.” What do you do first?',
          right: 'Ask who uses it and what matters most',
          wrong: ['Choose the database and the queue', 'List all the services you’d build'],
          setup: 'That’s the whole task, and the team wants to start next week.',
          why: 'A chat for 50 coworkers and one for 50 million people are different systems.',
          deeper: [
            'Good first questions are: who uses it? How many people at the same time? One-to-one or groups? Must messages never be lost? Is it on phones too?',
            'Ask three or four, not fifteen. If nobody knows the answer yet, write down what you assume: “one million users, and groups of up to 100.” Then others can correct it.',
            'After this, every choice has a reason. “We save each message first, **because** none may ever be lost.” Then your team can check the reason, not only the choice.',
          ],
        },
      ],
    },
  ],
};
