import type { Level } from '../types.ts';

export const level: Level = {
  id: 4,
  name: 'Across many systems',
  lessons: [
    {
      id: 15,
      name: 'Outbox',
      summary:
        'You save your change and a note about what to do next in the same transaction. A worker reads the note and does it, even after a crash.',
      example:
        'You put a letter in the “to send” tray at the same moment you write it in your notebook. If you’re interrupted, the letter is still in the tray, and someone will send it.',
      diagram: 'one transaction: order + note in the outbox* > worker > queue or email',
      steps: [
        'Start a transaction and save the order.',
        'In the same transaction, add a row: “send confirmation for order 901”.',
        'Commit. Now both the order and the note exist, or neither does.',
        'A worker reads the open rows and does the work.',
        'It marks each row as done.',
      ],
      useWhen: 'Use it when a database change must always lead to something outside: a message, an email, a refund.',
      avoidWhen: 'You don’t need it if losing the follow-up is harmless, such as a view count.',
      cost: 'The worker can crash after it sends the email but before it marks the row as done. Then it sends it again. So give each message a key, so the receiver can ignore the repeat.',
      remember: 'Save the message in an outbox, in the same transaction as the change. Then a crash can’t lose it.',
      animation: 'outbox',
      stepsInAnimation: [0, 1],
      questions: [
        {
          id: '12-5',
          type: 'choice',
          question:
            'An order is saved, and then the server crashes before the confirmation email is added to the queue. What makes sure the email still goes out?',
          right: 'An outbox row saved with the order',
          wrong: ['A longer timeout for the email', 'A read replica of the orders'],
          setup: 'Saving the order and adding the email to the queue are two separate steps.',
          why: 'The row and the order are saved in one transaction, so a worker finds it after the crash.',
          deeper: [
            'The database and the queue are different systems, so one transaction can’t cover both. Whichever you do first, a crash in between leaves them different.',
            'The trick is to write both things in the **same database**: the order, and a row that says “send email for order 901”. That’s one transaction, so both exist or neither does.',
            'A worker reads the open rows and puts them in the queue. After a crash, the row is still there, waiting.',
          ],
          animation: 'outbox',
        },
        {
          id: '12-6',
          type: 'true-false',
          question: 'With an outbox, a message may still be sent twice.',
          isTrue: true,
          setup: 'An outbox is a table of things to do, which a worker goes through one by one.',
          why: 'The worker can crash after sending and before marking it as done. So the next step needs a key.',
          deeper: [
            'The outbox promises **at least once**. It never forgets, but it may repeat.',
            'Picture it: the worker sends the message, then crashes **before** it writes “done”. After the restart, the row still looks open, so it sends it again.',
            'That’s why these two always go together. The **outbox** makes sure it happens. The **idempotency key** makes sure a repeat has no effect. So build both, because each one alone leaves a gap.',
          ],
          animation: 'send-once',
          animationNote: 'The same idea with an email',
        },
      ],
    },
    {
      id: 16,
      name: 'Saga',
      summary: 'When one action touches several systems, you do small steps and have a way to undo each one.',
      example:
        'You plan a trip: flight, hotel, car. There’s no car available, so you cancel the hotel and the flight. Nobody can undo all three at once, so you do it one by one.',
      diagram: 'reserve stock > charge card > book delivery (fails)* > refund > return stock',
      steps: [
        'Split the work into steps, each in its own system.',
        'Save after each step how far you are.',
        'If a step fails, run the undo steps in reverse order.',
        'Each step and each undo must be safe to repeat.',
      ],
      useWhen: 'Use it when data lives in different services or companies, so one transaction isn’t possible.',
      avoidWhen: 'If everything is in one database, use a normal transaction. It’s much simpler.',
      cost: 'For a short time, the systems don’t agree: the card is charged, but the delivery isn’t booked yet. You also have to write and test an undo for each step.',
      remember: 'A normal transaction covers only one database. Across services, every step needs its own undo.',
      animation: 'saga',
      questions: [
        {
          id: '12-7',
          type: 'order',
          question: 'A purchase touches three systems, and the last step fails. Put the saga’s steps in order.',
          steps: [
            'Reserve the stock',
            'Charge the card',
            'Booking the delivery fails',
            'Refund the card',
            'Return the stock',
          ],
          setup: 'Stock, payment and delivery are run by three different systems.',
          why: 'The undo steps run in reverse order, starting with the last one that worked.',
          deeper: [
            'Because these are separate systems, no single “undo” covers all of them. Each step needs its own opposite: reserve and return, charge and refund, book and cancel.',
            'You undo in **reverse**, like getting out of clothes: last on, first off.',
            'Save after each step how far you are. If your server crashes in the middle, it can read that and continue. And every step must be safe to run twice, so a retry doesn’t refund the card two times.',
          ],
          animation: 'saga',
        },
        {
          id: '12-8',
          type: 'choice',
          question: 'When do you need a saga and not a normal transaction?',
          right: 'When the data is in several systems',
          wrong: ['When one table has many rows', 'When a query is too slow'],
          setup: 'Both make sure that related changes don’t stay half finished.',
          why: 'A normal transaction only covers one database. A saga goes across services, with an undo for each step.',
          deeper: [
            'Always ask first: **is everything in one database?** If yes, use a transaction. The database does all the work, and the undo is automatic.',
            'If the data is in several databases, or in another company’s system, such as a payment provider, you can’t do that. A saga goes step by step and has an undo for each one.',
            'A saga is much more work, and for a short time things don’t match. That’s a good reason to keep data that belongs together in the same database.',
          ],
        },
      ],
    },
    {
      id: 17,
      name: 'Partitioning and sharding',
      summary:
        'Both split big data into smaller parts. Partitioning does it inside one database. Sharding spreads it over several.',
      example:
        'Partitioning: one library puts its books in rooms by year. Sharding: the city opens several libraries, and each one has some of the books.',
      diagram: 'orders > by month in one database* · orders > stores 1–100 in A, 101–200 in B*',
      steps: [
        'Try indexes, caching and replicas first.',
        'Partition by something you always filter by, often the date.',
        'If one database can’t handle all the writes, shard.',
        'Choose a key that keeps related data together, such as the store.',
        'Check that no single part gets most of the traffic.',
      ],
      useWhen: 'Partition very large tables. Shard only when one machine can’t handle the writes.',
      avoidWhen:
        'Don’t shard early. Searches, reports and transactions all get harder, and it’s very difficult to undo.',
      cost: 'With sharding, a question such as “total sales of all stores” must ask every database and add up the answers. And a normal transaction can’t cover two of them. Some databases can do it, but it’s slower.',
      remember: 'Partition first, for example by month. Shard only when one database can’t handle the writes.',
      animation: 'partitioning-and-sharding',
      questions: [
        {
          id: '12-9',
          type: 'fill',
          sentence:
            '{Partitioning} splits a table inside one database. {Sharding} spreads the data over several databases.',
          extraWords: ['Caching', 'Indexing'],
          setup: 'A table with orders has two billion rows and keeps growing.',
          why: 'Partition first, because it’s much simpler. Shard only when one database can’t handle the writes.',
          deeper: [
            'With **partitioning**, you still have one database, but the table is stored in parts, for example one per month. “Orders from March” reads only the March part. Old months are easy to remove.',
            'With **sharding**, stores 1 to 100 live in database A and 101 to 200 in database B. Each one handles only its share of the writes.',
            'Before either of them, try indexes, a cache and replicas. Keep to that order, because the simple tools are often enough.',
          ],
          animation: 'partitioning-and-sharding',
        },
        {
          id: '12-10',
          type: 'choice',
          question: 'You split the orders by store over several databases. Which question becomes harder to answer?',
          right: 'Total sales of all stores',
          wrong: ['The orders of store 42', 'The newest order of store 42'],
          setup: 'Database A has stores 1 to 100, database B has 101 to 200, and so on.',
          why: 'It has to ask every database and add up the answers. Questions about one store go to one database.',
          deeper: [
            'The value you split by is called the **shard key**, and it decides what’s easy and what’s hard.',
            'Split by store, and everything about one store is in one place. That’s good, because store owners only look at their own data. But “all stores together” now needs an answer from every database.',
            'For those reports, copy the data to a separate database made for analysis. Also watch for one huge store that fills its whole shard: a **hot shard**.',
          ],
          animation: 'partitioning-and-sharding',
        },
      ],
    },
    {
      id: 18,
      name: 'Consistency or availability (CAP)',
      summary:
        'When two parts of your system can’t reach each other, you choose: refuse to answer, or answer with data that may be old.',
      example:
        'Two bank branches lose their phone line. Do they stop giving out money (correct), or keep going and risk giving out more than you have (available)?',
      diagram: 'Region A > connection broken* > Region B: refuse or risk old data?',
      steps: [
        'Normally you have both. You only choose when the connection breaks.',
        'Consistency: refuse some requests, but never be wrong.',
        'Availability: always answer, even if it may be old. Copies that match again soon are called eventually consistent.',
        'Choose for each feature, not for the whole system.',
      ],
      useWhen:
        'Choose consistency for payments, bookings and stock. Choose availability for feeds, likes and product pages.',
      avoidWhen:
        'Don’t count on having both all the time, which is called CA. In a distributed system, connections do break, so you must have a plan.',
      cost: 'If you choose consistency, some users get an error while the connection is broken. If you choose availability, two copies can end up different, and you have to fix that afterwards. The same happens if you run two main databases that both accept writes.',
      remember:
        'For a payment, an error is better than a wrong answer. For a feed, slightly old data is better than an error.',
      animation: 'consistency-or-availability',
      questions: [
        {
          id: '11-6',
          type: 'pick',
          question:
            'The connection between two regions breaks, so data may be old. Which actions should you stop until it’s back? Pick all that apply.',
          right: ['Paying from a wallet', 'Booking the last seat'],
          wrong: ['Showing a like count', 'Showing a profile photo'],
          setup: 'Each region still works, but they can’t talk to each other for a few minutes.',
          why: 'For money and seats, be correct. For the rest, showing something is better than nothing.',
          deeper: [
            'This is the idea behind the **CAP theorem**. When the connection between two parts breaks, you have to choose: refuse some requests and stay **correct**, or answer everything and risk being **wrong**.',
            'You don’t choose once for the whole system. You choose **for each feature**. A wrong balance loses money, so refuse. A like count that’s a bit old harms nobody, so answer.',
            'So write it down for each feature: consistency for payments, availability for the feed.',
          ],
          animation: 'consistency-or-availability',
        },
        {
          id: '5-2',
          type: 'fill',
          sentence:
            'The count is a few seconds behind but correct in the end. This is called {eventual} {consistency}.',
          extraWords: ['strong', 'isolation', 'atomic'],
          setup: 'You save views in groups, so the number on the page is a little late.',
          why: 'It’s fine for views and likes, but not for money.',
          deeper: [
            '**Eventual consistency:** the copies don’t match right now, but they will soon if nothing else changes.',
            '**Strong consistency:** after a change, everyone sees the new value right away. It’s simpler to think about, but it’s slower and harder to scale.',
            'You already use eventual consistency often: read replicas, caches and search indexes are all a little behind. Decide how late it can be, and write it down: “the count may be about 5 seconds behind, and that’s fine for views.”',
          ],
        },
        {
          id: '5-3',
          type: 'pick',
          question: 'Where is slightly old data acceptable? Pick all that apply.',
          right: ['Number of views', 'Number of likes', 'A chart of last week'],
          wrong: ['A wallet balance before paying', 'Seats left at checkout'],
          setup: 'Old data is faster and cheaper to serve, but it isn’t always safe.',
          why: 'Ask what happens if it’s wrong. For money and stock, use the real data.',
          deeper: [
            'For each one, ask: **what’s the worst that can happen if it’s a minute old?**',
            'A like count shows 1,002 and not 1,005. Nobody notices. But if a wallet balance is old, someone spends money they don’t have. If the seats are old, you sell one twice.',
            'A useful pattern is to **show** the fast, slightly old number on the page, and **check** the real one at the moment of paying or booking.',
          ],
        },
        {
          id: '11-5',
          type: 'true-false',
          question: 'Having two main databases that both accept writes is an easy way to go global.',
          isTrue: false,
          setup: 'For example, one main database in the US and another in Europe, and people change data in both.',
          why: 'Both could change the same row at once, and you’d have to solve the conflict. Try a CDN and read replicas first.',
          deeper: [
            'Imagine the same account is open in both places. In the US, someone changes the email to A. At the same second, someone in Europe changes it to B. Which one is right? Neither database knows about the other yet.',
            'You need rules for every such conflict, and they’re easy to get wrong.',
            'Go step by step: first a **CDN**, then **read replicas** near users, with all writes still going to one place. Another good option is to give each user a **home region**, so their data is only changed there.',
          ],
        },
      ],
    },
    {
      id: 26,
      name: 'Feeds and fan-out',
      summary:
        'To show a feed quickly, you prepare it before people open the app. For accounts with millions of followers, you don’t.',
      example:
        'A newspaper is printed and delivered before you wake up. But a famous person’s speech isn’t printed for each fan. Whoever is interested turns on the TV.',
      diagram: 'new post > worker > copies to followers’ feeds* · famous account > added when you open the app*',
      steps: [
        'Someone posts. The photo goes to storage, and then the post is saved once.',
        'A job goes in a queue, and a worker adds the post’s ID to the feed of each follower. That’s fan-out on write.',
        'Opening the app reads a feed that’s already prepared.',
        'Posts from very popular accounts are added at that moment. That’s fan-out on read. Using both, depending on the number of followers, is called a hybrid.',
        'Older posts load with a cursor, not with page numbers.',
      ],
      useWhen: 'Use it for social feeds, activity lists and notifications.',
      avoidWhen: 'Don’t copy a post to 80 million feeds. It takes too long, and most copies are never read.',
      cost: 'You store the same post ID in many feeds, and each new post creates work for the workers. You accept that because people read feeds much more often than they post.',
      remember:
        'Prepare the feeds when someone posts. Only posts from very popular accounts are added when a person opens the app.',
      animation: 'feeds-and-fan-out',
      stepsInAnimation: [2],
      questions: [
        {
          id: '6-0',
          type: 'match',
          question: 'Match each approach with what it does.',
          pairs: [
            ['Fan-out on write', 'Copy the post to followers now'],
            ['Fan-out on read', 'Build the feed when it’s opened'],
            ['Hybrid', 'Depends on the number of followers'],
          ],
          setup: 'The feed is the list of new posts from the people you follow.',
          why: 'Writing ahead makes reading fast. Building on read avoids millions of copies.',
          deeper: [
            '**On write:** when Ana posts, a worker adds her post to the feed of each of her followers. Opening the app is then very fast, because the feed is ready.',
            '**On read:** when Ben opens the app, you find everyone he follows and collect their newest posts. Nothing is prepared, so posting is cheap, but opening is slower.',
            '**Hybrid:** prepare feeds for normal accounts, and add posts from famous accounts at the moment you open the app. It’s a good choice when a few accounts have millions of followers.',
          ],
          animation: 'feeds-and-fan-out',
        },
        {
          id: '6-1',
          type: 'choice',
          question: 'The singer with 80 million followers posts. What goes wrong with fan-out on write?',
          right: 'One post causes 80 million writes',
          wrong: ['Followers can’t see older posts', 'The post is saved without a date'],
          setup: 'In fan-out on write, each new post is copied to the feed of every follower.',
          why: 'That’s why posts from huge accounts are added when the feed is read.',
          deeper: [
            'At 100,000 copies per second, 80 million copies take more than 13 minutes. During that time the workers are busy, and everyone else’s posts are late too.',
            'It’s also wasteful, because many of those 80 million people won’t open the app today.',
            'So famous accounts are treated differently. Their posts are saved **once**, and when you open your feed, the app adds them to it. This is known as the **celebrity problem** or a hot key.',
          ],
          animation: 'feeds-and-fan-out',
        },
        {
          id: '6-2',
          type: 'true-false',
          question: 'For a user with 200 followers, copying a post to 200 feeds is reasonable.',
          isTrue: true,
          setup: 'The other option is to build each follower’s feed when they open the app.',
          why: 'It’s a small job for a worker, and all 200 people get a fast feed.',
          deeper: [
            'Do the math: 200 small writes in the background take a worker a fraction of a second. In return, 200 people get a feed that’s already prepared.',
            'People open their feed far more often than they post, so it makes sense to do the work **when writing** and make reading cheap.',
            'You also don’t need to copy the whole post. Save only its ID in each feed. When the feed opens, get the 20 posts by ID, mostly from the cache.',
          ],
        },
        {
          id: '6-3',
          type: 'choice',
          question: 'People scroll the feed for a long time. How should you load the next posts?',
          right: 'Ask for posts older than the last one',
          wrong: ['Use OFFSET with the page number', 'Load every post at the start'],
          setup: 'New posts arrive all the time while the person is scrolling.',
          why: 'This is a cursor. It stays fast, and new posts don’t cause repeats.',
          deeper: [
            'With page numbers, imagine you’ve read posts 1 to 20. Three new posts arrive at the top. Now “posts 21 to 40” starts with three you’ve **already seen**.',
            'With a **cursor**, you say: “give me 20 posts older than this one.” New posts at the top don’t change that.',
            'It’s also faster, because the database uses the index to jump to the right place. OFFSET has to read all the earlier rows first and throw them away.',
          ],
        },
        {
          id: '6-6',
          type: 'order',
          question: 'A normal user posts a photo. Put the steps in order.',
          steps: [
            'Upload the photo to storage',
            'Save the post in the database',
            'Add a job to a queue',
            'Workers add it to followers’ feeds',
          ],
          setup: 'The person who posts should get an answer quickly. The followers can wait a few seconds.',
          why: 'The user gets an answer after the post is saved. The rest happens in the background.',
          deeper: [
            'Split the work into what must happen **now** and what can happen **soon**.',
            'Now: the photo is stored and the post is saved. After that, the user sees “posted”. If something goes wrong here, they need to know.',
            'Soon: adding it to followers’ feeds, sending notifications, checking the image. These go through a queue. If one fails, it’s retried, and the user never notices. Draw this line in each of your designs: what must be done before the answer, and what can wait?',
          ],
        },
      ],
    },
  ],
};
