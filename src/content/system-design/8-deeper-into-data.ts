import type { Level } from '../types.ts';

export const level: Level = {
  id: 17,
  name: 'Deeper into data',
  lessons: [
    {
      id: 105,
      name: 'Connection pooling',
      summary:
        'Opening a database connection takes time, and a database allows only a limited number. A pool keeps a few open and lends them out.',
      example:
        'A hotel doesn’t buy a new taxi for each guest. A few taxis wait at the door. You take one, and when your ride is over, it comes back for the next guest.',
      diagram: 'many requests > pool of 10 connections* > Postgres',
      steps: [
        'Each Node process keeps a few connections open, for example up to 10.',
        'A request borrows one, runs its query and gives it back.',
        'If all of them are in use, the request waits for a moment.',
        'Now add up all your servers. 20 Node processes with 10 connections each can open 200.',
        'Compare that with the limit. In Postgres it’s usually 100, unless you change it. Above the limit, new connections are refused.',
        'If you’d go over it, put a shared pooler, such as PgBouncer, between the servers and the database.',
      ],
      useWhen:
        'Use a pool in every server that talks to a database. Add a shared pooler when you have many servers, or small functions that start and stop all the time.',
      avoidWhen:
        'Don’t keep a connection while you wait for something else, such as a payment provider. Other requests need it.',
      cost: 'If the pool is too small, requests wait although the database has time. If it’s too large, the database gets slower, because in Postgres every connection is a separate process that needs memory.',
      interviewLine:
        '20 processes with 10 connections each is 200, and Postgres allows 100 by default, so I’d put a pooler in between.',
      animation: 'connection-pooling',
      stepsInAnimation: [1, 2],
      questions: [
        {
          id: '17-20',
          type: 'choice',
          question:
            '15 Node processes can each open 10 connections, and Postgres allows 100. What can happen in a busy hour?',
          right: 'Some new connections are refused',
          wrong: ['Postgres opens 50 more by itself', 'The extra queries run without a connection'],
          setup: 'Each process has its own pool, and they don’t know about each other.',
          why: '15 times 10 is 150, and that’s above the limit of 100.',
          deeper: [
            'This often appears right after you **add servers** to handle more traffic. Each new server brings its own pool, and suddenly the database says “too many clients”.',
            'Three ways out: make each pool smaller, for example 5 connections, raise the limit a little, or put a shared pooler such as **PgBouncer** in between.',
            'Raising the limit far isn’t a good fix. Every connection in Postgres is its own process, and hundreds of active ones fight for the same processor cores.',
          ],
        },
        {
          id: '17-21',
          type: 'order',
          question: 'A request needs data from the database. Put the steps in order.',
          steps: [
            'It borrows a connection from the pool',
            'It runs its query',
            'It gives the connection back',
            'Another request uses the same connection',
          ],
          setup: 'Your server uses a pool with a few open connections.',
          why: 'The connection stays open the whole time. Only the borrower changes.',
          deeper: [
            'Opening a connection takes several steps: a network connection, often encryption, a login, and a new process in Postgres. For a very short query, that can cost more than the query itself.',
            'With a pool, you pay that once and use the connection thousands of times.',
            'A classic bug is to **forget to give it back**, for example when an error happens in the middle. After ten such errors the pool is empty, and every request waits. So always give it back in a `finally` block.',
          ],
          animation: 'connection-pooling',
        },
        {
          id: '17-22',
          type: 'choice',
          question: 'Where does a shared pooler, such as PgBouncer, stand?',
          right: 'Between the servers and the database',
          wrong: ['Between the browser and the servers', 'Between the main database and its replica'],
          setup: 'You have so many servers that their own pools together open too many connections.',
          why: 'All servers connect to the pooler, and it uses only a few connections to the database.',
          deeper: [
            'PgBouncer can accept many connections from your servers and share a few real ones between them. It works because most connections do nothing most of the time.',
            'It has different modes. In **transaction mode**, you get a real connection only while your transaction runs. That shares best, but a few Postgres features that need the same connection for longer stop working.',
            'Many hosted databases offer such a pooler ready-made, so look there before you run your own.',
          ],
        },
        {
          id: '17-23',
          type: 'true-false',
          question: 'The more connections a pool opens, the faster the database gets.',
          isTrue: false,
          setup: 'Your queries feel slow, and someone wants to raise the pool from 10 to 500.',
          why: 'Each connection needs memory, and too many active ones make the database slower.',
          deeper: [
            'A database machine with 8 cores can really work on only a few queries at the same time. The rest take turns, and switching between them costs time too.',
            'So a short line in front of the pool is often **faster** than letting everyone in. It’s like a kitchen: twenty cooks at one stove don’t cook faster than four.',
            'First find out why the queries are slow. Often it’s a missing index, and no pool size fixes that.',
          ],
        },
      ],
    },
    {
      id: 106,
      name: 'Kinds of NoSQL and search engines',
      summary:
        'NoSQL isn’t one thing. Each kind stores data in its own shape and is good at one type of question. A search engine is a helper that finds words in text.',
      example:
        'A kitchen has a fridge, a drawer and a spice rack. None of them is the best place for everything. You decide by what you want to find quickly.',
      diagram: 'Postgres (original) > a worker copies changes > search engine*',
      steps: [
        'Key-value: you give a key and get its value, such as a login by its session ID. Redis works this way.',
        'Document: one document holds everything about one thing, such as a product with all its details. MongoDB works this way.',
        'Wide-column: huge tables spread over many machines, where you always ask by the same key. It fits sensor data. Cassandra works this way.',
        'Graph: things and the connections between them, such as friends of friends. Neo4j works this way.',
        'A search engine, such as Elasticsearch, keeps a list for each word with all the documents that contain it. That’s called an inverted index. It can also find words with small typing mistakes.',
      ],
      useWhen:
        'Start with the question you ask most often, and choose the kind that answers it directly. Add a search engine when people type words into a search box.',
      avoidWhen:
        'Don’t make a search engine the only place for your data. Keep the original in your main database and copy each change to the search engine. Then you can always build it again.',
      cost: 'Each extra store is one more system to run and to keep up to date. A search engine is also a little behind. In Elasticsearch, a change usually shows up after about a second.',
      interviewLine:
        'Products stay in Postgres, and a worker copies each change to a search engine, because finding words is what it’s made for.',
      questions: [
        {
          id: '17-24',
          type: 'match',
          question: 'Which kind of database fits each question?',
          pairs: [
            ['Get a login by its session ID', 'Key-value'],
            ['Show a product with all its details', 'Document'],
            ['Find friends of friends', 'Graph'],
            ['Save sensor data on many machines', 'Wide-column'],
          ],
          setup: 'Four kinds of NoSQL, and each is good at one type of question.',
          why: 'Choose by the question you ask most often, not by the name.',
          deeper: [
            '**Key-value** is the simplest: you know the key, and you get the value. You can’t easily ask “which logins are older than a week?”',
            'A **graph** database follows connections. “Who do my friends’ friends know?” needs many JOINs in SQL, and here it’s a short walk.',
            '**Wide-column** stores spread a huge number of writes over many machines. The price: you design the table for one question, such as “the values of sensor 12 today”, and other questions are hard.',
            'And don’t forget that Postgres can do a bit of all of this. For a small product, that’s often enough.',
          ],
        },
        {
          id: '17-25',
          type: 'type',
          question:
            'A search engine keeps a list for each word with the documents that contain it. What is this called? (two words)',
          accepted: ['inverted index', 'an inverted index', 'inverted indexes', 'inverted indices'],
          setup: 'This is why a search engine finds a word in millions of texts so quickly.',
          why: 'It’s an inverted index: from the word to the documents, and not from the document to its words.',
          deeper: [
            'You know it from the back of a book: “caching: pages 12, 88, 142”. You go from the **word** to the pages.',
            'When you search for “red shoes”, the engine takes the list for “red” and the list for “shoes” and looks for documents that are in both. It never reads the texts themselves.',
            'Before it builds the lists, it cleans up the words: small letters, and often the basic form, so “shoe” also finds “shoes”. A normal `LIKE` search in SQL doesn’t do that.',
          ],
        },
        {
          id: '17-26',
          type: 'choice',
          question: 'You rename a product, and for a moment the search still shows the old name. Why?',
          right: 'The search engine is a little behind',
          wrong: ['The database lost the change', 'Search engines can’t change a document'],
          setup: 'The product is saved in Postgres, and a worker copies changes to Elasticsearch.',
          why: 'The change has to be copied first, and then it takes about a second to show up in search.',
          deeper: [
            'Two delays add up. The worker needs a moment to copy the change. Then Elasticsearch makes new data visible in rounds, by default once per second.',
            'For a search box, that’s fine. Just don’t use the search result for the **final check** of price or stock. Read those from the main database.',
            'A small trick for the person who edits: after saving, show them the product from Postgres, not from the search. Then they see their change right away.',
          ],
        },
        {
          id: '17-27',
          type: 'true-false',
          question: 'If the search engine loses all its data, you can build it again.',
          isTrue: true,
          setup: 'The original products are in Postgres. The search engine only gets copies.',
          why: 'The originals are safe in the main database, so you copy them again.',
          deeper: [
            'This is the same idea as with a cache: one place is the **source of truth**, and everything else is a copy.',
            'You’ll need to rebuild it from time to time, for example when you change how words are cleaned up. So write a job that reads all products and fills the search engine, and test it.',
            'While it runs, keep the old copy and switch when the new one is complete. Then nobody sees an empty search page.',
          ],
        },
      ],
    },
    {
      id: 107,
      name: 'Locks, isolation and deadlocks',
      summary:
        'When two transactions use the same data at the same time, the database can make one wait. Isolation levels say how much a transaction sees of what the others do.',
      example:
        'Ana holds the pen and waits for the paper. Ben holds the paper and waits for the pen. Nobody can write until one of them lets go. That’s a deadlock.',
      diagram: 'A holds row 1 > waits for row 2* · B holds row 2 > waits for row 1*',
      steps: [
        'A change locks its row until the transaction ends. Others who want to change that row wait. In Postgres, they can still read it.',
        'If you read a row and then change it based on what you saw, lock it while reading, with SELECT FOR UPDATE.',
        'Read committed is the normal level in Postgres. You only see finished changes, but the same query can give another result a moment later.',
        'Repeatable read: your whole transaction sees one fixed picture of the data.',
        'Serializable is the strictest: the result is as if the transactions ran one after another.',
        'If two transactions wait for each other, that’s a deadlock. The database notices it and cancels one of them.',
        'So always lock rows in the same order, for example by ID. And if your transaction is canceled, run all of it again.',
      ],
      useWhen:
        'The normal level with an atomic update is enough for most work. Use a lock or a stricter level when you read something and decide based on it, such as “at least one doctor must stay on duty”.',
      avoidWhen:
        'Don’t keep a transaction open while you wait for a person or another service. Everyone who wants to change its rows waits too.',
      cost: 'With stricter levels, the database cancels more transactions, and your code must be ready to run them again.',
      interviewLine:
        'I lock both accounts in the order of their IDs, so two transfers can’t block each other, and I retry if the database cancels one.',
      animation: 'deadlock',
      stepsInAnimation: [5],
      questions: [
        {
          id: '17-28',
          type: 'type',
          question:
            'Two transactions each hold a row that the other one needs, so both wait. What is this called? (one word)',
          accepted: ['deadlock', 'a deadlock', 'deadlocks', 'dead lock'],
          setup: 'One transfer goes from Ana to Ben, and at the same moment another goes from Ben to Ana.',
          why: 'It’s a deadlock. The database cancels one of them, and the other can finish.',
          deeper: [
            'Neither transaction did anything wrong. Each one waits politely, and without help, they’d wait forever.',
            'Postgres checks for this when something has waited for a second. It finds the circle, cancels one transaction with an error, and the other one goes on. Don’t count on which one it cancels.',
            'A normal wait is different: B waits for A, and A will finish. A deadlock needs a **circle**.',
          ],
          animation: 'deadlock',
        },
        {
          id: '17-29',
          type: 'choice',
          question: 'Transfers between accounts sometimes end in a deadlock. How do you prevent it?',
          right: 'Always lock the rows in the same order',
          wrong: ['Keep the transactions open for longer', 'Lock the account that sends the money first'],
          setup: 'Each transfer changes two rows: the one that sends and the one that gets the money.',
          why: 'If everyone starts with the lower ID, nobody can hold the second row and wait for the first.',
          deeper: [
            '“The sender first” sounds like an order, but it isn’t the **same** order. For Ana to Ben, it’s Ana first. For Ben to Ana, it’s Ben first. That’s exactly how the circle starts.',
            'By ID, both transfers begin with the same row. The second one waits there, holding nothing the first one needs.',
            'Also keep transactions short. The less time a lock is held, the smaller the chance that two of them meet.',
          ],
          animation: 'deadlock',
        },
        {
          id: '17-30',
          type: 'match',
          question: 'Match each isolation level with what you see.',
          pairs: [
            ['Read committed', 'Finished changes, even new ones'],
            ['Repeatable read', 'One fixed picture of the data'],
            ['Serializable', 'As if they ran one after another'],
          ],
          setup: 'Your transaction runs while other transactions change the same data.',
          why: 'From the first to the last, you’re better protected, but more transactions can be canceled.',
          deeper: [
            'Imagine a report that reads the orders twice. With **read committed**, an order can appear between the two reads, and the numbers don’t match. With **repeatable read** in Postgres, both reads see the same picture.',
            '**Serializable** also catches a harder case. Two doctors are on duty, and each one checks “is someone else here?” and then signs off. Both see the other one, and in the end nobody is on duty. This level cancels one of them.',
            'The normal level depends on the database: read committed in Postgres, and repeatable read in MySQL. So check it before you count on it.',
          ],
        },
        {
          id: '17-31',
          type: 'choice',
          question: 'The database cancels your transaction because of a deadlock. What should your code do?',
          right: 'Run the whole transaction again',
          wrong: ['Go on with the next step of it', 'Assume that the changes were saved'],
          setup: 'The database sent an error, and the other transaction finished normally.',
          why: 'Canceled means that nothing was saved, so start again from the beginning.',
          deeper: [
            'Everything in the canceled transaction was undone, also the steps that had worked. So you can’t continue in the middle.',
            'Read the data **again** too. The other transaction has finished in the meantime, and the balance may be different now.',
            'Try a few times with a short, slightly random wait, and then give up with a clear error. This is one more reason not to send emails inside a transaction: it may run more than once.',
          ],
        },
      ],
    },
    {
      id: 108,
      name: 'Event streams',
      summary:
        'An event stream is a list of things that happened, in order. Reading an event doesn’t remove it, so several systems can read the same list, each at its own pace.',
      example:
        'A newspaper keeps every issue in an archive. One reader is at Monday, and another is already at Friday. Reading doesn’t use up the paper, and a new reader can start at the beginning.',
      diagram: 'Orders service > event stream* > email, search, reports',
      steps: [
        'A service adds each event at the end, such as “order 901 was paid”. A well-known tool for this is Kafka.',
        'Each reader remembers how far it has read. This position is called the offset.',
        'To handle more events, the stream is split into partitions. Events with the same key, such as the order ID, go to the same partition.',
        'The order is only kept inside one partition.',
        'Several copies of one service form a group and share the partitions. Inside a group, each partition has only one reader at a time.',
        'Old events are deleted after a set time. In Kafka it’s seven days, unless you change it.',
      ],
      useWhen:
        'Use it when several systems need the same events, or when you may want to read old events again, for example after you fixed a bug.',
      avoidWhen: 'Don’t use it just to send a few emails in the background. A simple queue is easier to run.',
      cost: 'It’s a big system to look after. After a crash, a reader can get the same event twice, so handling it again must do no harm. And if a group has more readers than partitions, the extra ones have nothing to do.',
      interviewLine:
        'I’d write “order paid” once, with the order ID as the key, and let email, search and reports read it, each at its own pace.',
      animation: 'event-streams',
      questions: [
        {
          id: '17-32',
          type: 'choice',
          question: 'The email service has read an event. What happens to that event?',
          right: 'It stays for the other readers',
          wrong: ['It’s deleted right away', 'It moves to the end of the stream'],
          setup: 'Email, search and reports all read the same event stream.',
          why: 'Reading doesn’t remove anything. Events are deleted only after a set time.',
          deeper: [
            'This is the big difference from a **queue**. In a queue, a job is for one worker, and it’s gone when it’s done. In a stream, an event is a note about something that happened, and anyone may read it.',
            'So you can add a fourth reader next month, and the orders service doesn’t need to change. It doesn’t even know who’s reading.',
            'And if the report had a bug, you fix it, set its position back by three days, and it reads those events again.',
          ],
          animation: 'event-streams',
        },
        {
          id: '17-33',
          type: 'fill',
          sentence: 'Events with the same {key} go to the same {partition}, so they stay in order.',
          extraWords: ['password', 'reader', 'date'],
          setup: 'Order 901 is created, paid and shipped. These three events must be read in this order.',
          why: 'The order is only kept inside one partition, so use the order ID as the key.',
          deeper: [
            'If “shipped” were in another partition than “paid”, two readers could handle them at the same time, and the email “your order is on its way” might come first.',
            'So ask: **which events must stay in order?** All events of one order, or of one customer? That’s your key.',
            'Don’t use one single key for everything. Then all events go to one partition, and only one reader can work.',
          ],
        },
        {
          id: '17-34',
          type: 'type',
          question: 'Each reader remembers how far it has read in the stream. What is this position called?',
          accepted: ['offset', 'the offset', 'offsets', 'an offset', 'consumer offset'],
          setup: 'After a restart, the reader continues from there.',
          why: 'It’s the offset. It says which event comes next.',
          deeper: [
            'Think of it as a bookmark. Each group of readers has its own, for each partition.',
            'When do you move the bookmark? If you move it **after** the work, a crash in between means that you do the work again. If you move it **before**, a crash means that the work is never done. For most jobs, doing it twice is the smaller problem.',
            'That’s why events can arrive twice, and why the work must be safe to repeat. The distance between your bookmark and the end of the stream is called **lag**, and it’s a good number to watch.',
          ],
        },
        {
          id: '17-35',
          type: 'choice',
          question:
            'A stream has 4 partitions. You run 6 copies of one service as a group. How many of them have work?',
          right: '4',
          wrong: ['6', '2'],
          setup: 'The reports service is behind, so you started more copies of it.',
          why: 'Inside a group, each partition has one reader. So 2 copies have nothing to do.',
          deeper: [
            'The number of partitions is the limit for how many copies can work at once. If you need more, you need more partitions.',
            'Choose a few more than you need today. Adding partitions later isn’t harmless: new events of the same key can then land in a **different** partition than the old ones.',
            'The two extra copies aren’t useless. If one of the four stops, one of them takes over its partition.',
          ],
        },
      ],
    },
    {
      id: 109,
      name: 'Shard keys and consistent hashing',
      summary:
        'The shard key decides which machine a row lives on. Consistent hashing makes sure that a new machine moves only a small part of the data.',
      example:
        'An exam has ten rooms. If you split people by the first letter of their name, one room is full and another is almost empty. If you split them by the last digit of their number, all rooms fill up evenly.',
      diagram: 'customer 42 > hash* > place on the ring* > server B',
      steps: [
        'A good shard key has many different values, spreads the traffic evenly and is part of most of your queries. The customer ID is often a good one.',
        'If you split by date, all of today’s writes go to the same machine.',
        'To mix keys evenly, use a hash. That’s a function that turns any key into a number that looks random.',
        'The simple way: divide the hash by the number of servers, and the remainder picks the server. But if you go from four servers to five, about 80% of the keys move.',
        'With consistent hashing, servers and keys have places on a ring. Each key belongs to the next server on the ring.',
        'A new server then takes over only the keys just before it. With a fifth server, that’s about 20%.',
        'In practice, each server gets many places on the ring, called virtual nodes. That spreads the load evenly.',
      ],
      useWhen: 'Use consistent hashing for caches and databases where servers come and go.',
      avoidWhen:
        'Don’t hash the key if you often read a range, such as “all orders from March”. Hashing spreads neighbors over all machines.',
      cost: 'One very popular key still lives on one machine, and no hash can change that. And if you change the shard key later, you have to move a lot of data.',
      interviewLine:
        'I’d shard by customer ID, because almost every query has it, and use consistent hashing, so a new machine moves only a small part of the data.',
      animation: 'consistent-hashing',
      questions: [
        {
          id: '17-36',
          type: 'pick',
          question: 'What makes a good shard key? Pick all that apply.',
          right: ['It has many different values', 'Most queries include it', 'It spreads the traffic evenly'],
          wrong: ['Most rows have the same value', 'It’s the date of today'],
          setup: 'You split the orders over several databases and choose the column that decides where each row goes.',
          why: 'Many values and even traffic use all machines. And if the query has the key, it goes to only one.',
          deeper: [
            'Test your key with three questions. **Are there enough values?** With “continent”, you could never use more than seven machines. **Is one value much bigger?** If half of the orders belong to one store, half of the load is on one machine. **Do my queries know it?** If not, every query has to ask all machines.',
            'For a shop, the customer ID usually passes all three. The country often fails the first two.',
            'There’s rarely a perfect key. Say which question matters most, and choose the key for that one.',
          ],
        },
        {
          id: '17-37',
          type: 'choice',
          question:
            'You have four cache servers, and the remainder of the hash picks one. You add a fifth. What happens?',
          right: 'Most keys move to another server',
          wrong: ['Only keys saved from now on move', 'No keys move'],
          setup:
            'The server is chosen like this: divide the hash of the key by the number of servers, and take the remainder.',
          why: 'The remainder changes for about 80% of the keys, so most copies can’t be found anymore.',
          deeper: [
            'Try it with 13. Divided by 4, the remainder is 1. Divided by 5, it’s 3. So the key moves, although nothing is wrong with its server.',
            'For a cache, this is dangerous. Suddenly about 8 of 10 requests find nothing and go to the database **at the same moment**.',
            'With consistent hashing, only about 2 of 10 keys move, and all of them move to the new server. The other four keep the rest of what they have.',
          ],
          animation: 'consistent-hashing',
          animationNote: 'How consistent hashing avoids this',
        },
        {
          id: '17-38',
          type: 'fill',
          sentence:
            'With consistent {hashing}, servers and keys stand on a {ring}. Each key belongs to the next server.',
          extraWords: ['caching', 'table', 'queue'],
          setup: 'This is a way to spread keys over servers when servers come and go.',
          why: 'If a server joins or leaves, only the keys next to it on the ring move.',
          deeper: [
            'Picture a clock. Each server stands at one place, for example at 12, 4 and 8. A key is hashed to a time, such as 5, and walks forward to the next server: 8.',
            'Now a server joins at 6. Only the keys between 4 and 6 change their server. Everything else stays.',
            'With only a few servers, the parts between them can be very different in size. So each server stands at **many** places on the clock. These are the virtual nodes. If a server leaves, its keys also spread over the others, and not onto one neighbor.',
          ],
          animation: 'consistent-hashing',
        },
        {
          id: '17-39',
          type: 'true-false',
          question: 'A good hash also solves the problem of one very popular key.',
          isTrue: false,
          setup: 'A famous singer’s profile gets a million requests per minute.',
          why: 'One key always lives on one machine, however well the others are spread.',
          deeper: [
            'A hash spreads **different** keys. The same key always gives the same number, and that’s the whole point: you need to find it again.',
            'So one famous profile puts all its load on one machine. This is called a **hot key**.',
            'Fixes: keep copies of that key on several machines, let each server keep it in its own memory for a second, or split a counter into 100 parts and add them up when you read.',
          ],
        },
      ],
    },
  ],
};
