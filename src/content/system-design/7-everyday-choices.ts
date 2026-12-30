import type { Level } from '../types.ts';

export const level: Level = {
  id: 16,
  name: 'Everyday choices',
  lessons: [
    {
      id: 100,
      name: 'HTTP methods and API design',
      summary:
        'An API call says two things: what to do, called the method, and what to do it to, the address. Clear rules make an API easy to use and safer to repeat.',
      example:
        'At a library desk, you name the book, and you say what you want: read it, add a new one, correct its card or remove it. The book stays the same. Only the verb changes.',
      diagram: 'GET /orders/901 > method + address* > 200 OK',
      steps: [
        'Name things in the address, not actions: /orders/901, not /getOrder. The method is already the verb.',
        'GET reads. POST creates. PUT replaces the whole thing. PATCH changes some fields. DELETE removes it.',
        'GET must never change data, because browsers and search engines may call it at any time.',
        'Sending the same GET, PUT or DELETE twice leaves the same result as once. POST and PATCH don’t promise that.',
        'Answer with a clear code: 200 for OK, 201 for created, 404 for not found.',
        'Return long lists in pages, for example 50 at a time.',
      ],
      useWhen: 'Use these rules for every API that a web page, a phone app or another company calls.',
      avoidWhen:
        'Don’t rename or remove a field that others already use. Adding a new field is usually safe. If you must break something, offer a new version, such as /v2/orders, and keep the old one running for a while.',
      cost: 'A page that shows an order, its customer and its products may need three calls. And once other people use your API, you can’t change it freely.',
      interviewLine:
        'I’d have POST /orders to create an order and GET /orders/901 to read it, with long lists in pages and an idempotency key on the POST.',
      questions: [
        {
          id: '17-0',
          type: 'match',
          question: 'Match each method with what it does.',
          pairs: [
            ['GET', 'Read an order'],
            ['POST', 'Create an order'],
            ['PATCH', 'Change one field of an order'],
            ['DELETE', 'Remove an order'],
          ],
          setup: 'Your API manages the orders of a shop.',
          why: 'The method says what to do, and the address says which order.',
          deeper: [
            'Because the method is the verb, one address is enough: `/orders/901`. You read it, change it and remove it at the same place.',
            '**PUT and PATCH** are the pair people mix up. PUT sends the whole order and replaces the old one, so a field you forget is gone. PATCH sends only what changes.',
            'You create with a POST to the list, `/orders`, because the new order has no number yet. The server chooses it and answers `201 Created`.',
          ],
        },
        {
          id: '17-1',
          type: 'choice',
          question: 'What’s the best way to ask an API for order 901?',
          right: 'GET /orders/901',
          wrong: ['GET /getOrder/901', 'POST /orders/901/read'],
          setup: 'You’re choosing the addresses for a new API.',
          why: 'The address names the thing, and the method already says that you’re reading.',
          deeper: [
            'With `/getOrder`, `/createOrder` and `/deleteOrder`, every action needs its own name, and the people who use your API have to learn them all.',
            'With `/orders` and `/orders/901`, they can guess. If they know how to read an order, they can also guess how to read a customer: `GET /customers/7`.',
            'Plural names are the usual choice: `/orders` is the list, and `/orders/901` is one item in it.',
          ],
        },
        {
          id: '17-2',
          type: 'pick',
          question:
            'No answer came back. Which requests leave the same result if you send them again? Pick all that apply.',
          right: ['GET /orders/901', 'PUT /orders/901 with the whole order', 'DELETE /orders/901'],
          wrong: ['POST /orders with a new order', 'PATCH /orders/901 that adds 1 to the amount'],
          setup: 'The network dropped, and you don’t know if the server got the first request.',
          why: 'GET, PUT and DELETE leave the same result. A second POST could create a second order.',
          deeper: [
            'This property is called **idempotent**. Replacing an order with the same content twice changes nothing. Deleting it twice leaves it deleted, even if the second answer is 404.',
            'A PATCH can go either way. “Set the amount to 3” is fine to repeat. “Add 1” is not. That’s why the rules don’t promise it.',
            'For a POST, send an **idempotency key**, so the server can recognize the repeat and return the first result.',
          ],
        },
        {
          id: '17-3',
          type: 'true-false',
          question: 'It’s fine if opening a link with GET deletes an order, as long as only admins see the link.',
          isTrue: false,
          setup: 'An admin page has a link for each order, and a click on it sends a GET request.',
          why: 'Browsers and other tools may call a GET by themselves. Deleting needs DELETE or POST.',
          deeper: [
            'GET is defined as **safe**, which means that it only reads. Many programs count on that.',
            'A browser may load a link before you click it, to make the page feel faster. A search engine follows links by itself. If a GET deletes something, those programs delete it, and nobody clicked.',
            'So use a button that sends a DELETE or a POST, and check on the server that this person may do it.',
          ],
        },
      ],
    },
    {
      id: 101,
      name: '301 and 302 redirects',
      summary: 'A redirect sends the browser to another address. 301 means forever, and 302 means only for now.',
      example:
        'You move to a new house and tell everyone: from now on, write to the new address. That’s a 301. If you only stay with a friend for two weeks, people keep your old address. That’s a 302.',
      diagram: 'Browser > old address > 301 or 302 with the new address* > new page',
      steps: [
        'The browser asks for the old address.',
        'The server answers with a code, and it puts the new address in a header called Location.',
        'The browser goes to the new address by itself.',
        'After a 301, it may remember the answer. Then it goes straight to the new address next time, and your server doesn’t see the click.',
        'After a 302, it normally asks your server again each time.',
        'With both, a POST may turn into a GET on the way. If the method must stay the same, use 308 for forever and 307 for now.',
      ],
      useWhen:
        'Use a 301 when a page or a whole site has moved for good. Search engines then show the new address. Use a 302 when the target can change, or when you want to see every click.',
      avoidWhen:
        'Don’t use a 301 if you may change your mind. A browser that remembers it can keep going to the wrong place, and you can’t reach into that browser to fix it.',
      cost: 'Each redirect is one more trip to a server before the page loads. With a 302, your server also has to answer every click.',
      interviewLine:
        'For short links I’d answer with a 302, so every click comes through us and we can count it. The price is more traffic.',
      animation: 'redirects-301-and-302',
      stepsInAnimation: [0, 2, 3, 4],
      questions: [
        {
          id: '17-4',
          type: 'choice',
          question: 'You want to count every click on a short link. Which code fits best?',
          right: '302',
          wrong: ['301', '404'],
          setup: 'Your tool sends people from go.co/x7Kp2 to a long link.',
          why: 'After a 302, the browser normally asks you again each time. After a 301, it may skip your server.',
          deeper: [
            'With a **301**, the browser may keep the answer. The second click then goes straight to the long link, and your counter doesn’t move.',
            'With a **302**, each click comes to you first. You also stay free to change the long link later, for example to fix a typing mistake.',
            'It isn’t free: your servers answer every click. For a very popular link you may care more about that than about exact counts. Say this trade-off out loud.',
          ],
          animation: 'redirects-301-and-302',
        },
        {
          id: '17-5',
          type: 'choice',
          question: 'Your shop moves to a new domain and will never go back. What should the old one answer?',
          right: 'A 301 to the new address',
          wrong: ['A 302 to the new address', 'A 404 on every page'],
          setup: 'Many people and search engines still have links to the old domain.',
          why: '301 means that it moved forever, so search engines show the new address.',
          deeper: [
            'A permanent redirect tells search engines that the **new** address is the real one. With a temporary one, they may keep showing the old address.',
            'Redirect each old page to its matching new page, not everything to the home page. Someone who clicked on a pair of shoes wants to see those shoes.',
            'Keep the old domain and its redirects for a long time, because old links in emails and on other sites don’t disappear.',
          ],
        },
        {
          id: '17-6',
          type: 'true-false',
          question: 'After a 301, every later click on the old address still reaches your server.',
          isTrue: false,
          setup: 'A browser opened the old address once and got a 301.',
          why: 'The browser may remember a 301 and go straight to the new address.',
          deeper: [
            'The rules of HTTP let browsers keep a 301 even if you didn’t say anything about caching. A 302 is only kept if you ask for it.',
            'That makes a wrong 301 hard to take back. Some browsers still follow it days later, and you can’t delete it for them.',
            'A careful way: start with a 302, check that everything works, and then change it to a 301.',
          ],
          animation: 'redirects-301-and-302',
        },
        {
          id: '17-7',
          type: 'type',
          question: 'In which header does the server send the new address? (one word)',
          accepted: ['Location', 'location header', 'the location header'],
          setup: 'A server answers with a redirect, and the browser needs to know where to go.',
          why: 'The code says that it moved, and the Location header says where.',
          deeper: [
            'The whole answer is tiny: a line such as `302 Found`, and a header such as `Location: https://example.com/shoes`. The browser reads it and asks for that address.',
            'If that address answers with another redirect, the browser follows it too. Long chains make the page slow, so always point to the final address.',
            'Never take this address from the browser without checking it. Otherwise someone can use your domain to send people to a fake page.',
          ],
        },
      ],
    },
    {
      id: 102,
      name: 'Scaling up and scaling out',
      summary:
        'Scaling up means a bigger machine. Scaling out means more machines. Up is simpler, and out can go further.',
      example:
        'A bakery has too many customers. It can buy a bigger oven, and that’s easy, until it owns the biggest oven there is. Or it can add a second and a third oven. Then someone has to share out the bread, but one broken oven doesn’t close the shop.',
      diagram: 'one bigger server* · load balancer > server 1, server 2, server 3*',
      steps: [
        'Measure first what’s full: the processor, the memory or the disk.',
        'Scaling up is the easy first step, because your code stays the same.',
        'Moving to a bigger machine often needs a short stop, so plan it for a quiet hour.',
        'Scale out when the biggest machine isn’t enough, or when the system must survive losing one.',
        'You can also let rules add servers when it’s busy and remove them when it’s quiet. That’s called autoscaling.',
      ],
      useWhen:
        'Scale out servers that keep nothing important themselves, such as your API. For the main database, scale up first, because splitting its data over several machines is much harder.',
      avoidWhen:
        'Don’t put everything on one huge machine if the system must always be up. When that machine stops, everything stops.',
      cost: 'Scaling up ends at the biggest machine you can get. Scaling out needs a load balancer, and logins and files have to live outside the servers. New servers also need some time to start, so they may come too late for a sudden jump.',
      interviewLine:
        'I’d scale the Node servers out behind a load balancer, and scale the database up first, because that’s the simplest step.',
      animation: 'scaling-up-and-out',
      questions: [
        {
          id: '17-8',
          type: 'fill',
          sentence: 'Scaling {up} means a bigger machine. Scaling {out} means more machines.',
          extraWords: ['down', 'back', 'in'],
          setup: 'Two ways to give your system more power.',
          why: 'Up is one bigger machine. Out is several machines next to each other.',
          deeper: [
            'You’ll also hear **vertical** scaling for up and **horizontal** scaling for out. They mean the same.',
            'The opposite words exist too: scaling **down** means a smaller machine, and scaling **in** means fewer machines. That saves money at night.',
            'In an interview, don’t stop at the word. Say which part you scale and why: “the API is stateless, so I scale it out.”',
          ],
          animation: 'scaling-up-and-out',
        },
        {
          id: '17-9',
          type: 'pick',
          question: 'What are good reasons to scale out and not up? Pick all that apply.',
          right: ['The system must survive losing a machine', 'The biggest machine isn’t enough anymore'],
          wrong: ['You don’t want a load balancer', 'Each server keeps its own logins'],
          setup: 'Your API needs more power, and you can choose between one bigger server and several.',
          why: 'Several machines can go further, and one can stop without stopping everything.',
          deeper: [
            'The wrong answers are both reasons **against** scaling out. It needs a load balancer, and it needs servers that keep nothing themselves.',
            'Many teams run at least two servers even when one is strong enough. The reason isn’t speed. It’s that one can break, or be updated, while the other works.',
            'So ask two separate questions: do I need more power, and do I need a spare?',
          ],
          animation: 'scaling-up-and-out',
        },
        {
          id: '17-10',
          type: 'true-false',
          question: 'Moving a server to a bigger machine often needs a short stop.',
          isTrue: true,
          setup: 'You rent a server from a cloud company and want to give it more memory.',
          why: 'The machine usually has to stop before its size can change. Plan it for a quiet hour.',
          deeper: [
            'At Amazon, for example, you must stop a server before you can change its type, and the documentation tells you to plan for a few minutes.',
            'If you have several servers behind a load balancer, you can do it without anyone noticing: take one out, make it bigger, put it back, and continue with the next.',
            'For a database with a replica, you can make the replica bigger first and then switch to it. The switch is short, but not zero.',
          ],
        },
        {
          id: '17-11',
          type: 'choice',
          question: 'Your main database is too busy, and its processor is always full. What do you try first?',
          right: 'A bigger machine for it',
          wrong: ['Splitting its data over ten machines', 'A load balancer in front of it'],
          setup: 'You’ve already added the missing indexes and a cache. A bigger machine is available.',
          why: 'It’s the simplest step. Splitting the data makes everything harder.',
          deeper: [
            'A bigger machine changes nothing in your code. Splitting the data changes your queries, your reports and your transactions, and it’s hard to undo.',
            'A load balancer helps with servers that are all the same. One database behind it is still one database.',
            'The usual order is: fix slow queries, add a cache, scale up, add replicas for reading, and only then split the data.',
          ],
        },
      ],
    },
    {
      id: 103,
      name: 'Storage and uptime numbers',
      summary:
        'Two quick calculations help in every design: how much space your data needs, and how long you may be down.',
      example:
        'Before you move house, you count: 4 rooms, 20 boxes each, 80 boxes. Now you know which truck to rent. You don’t weigh every box.',
      diagram: '1 million × 1 KB > 1 GB per day* > × 365 days > 365 GB per year',
      steps: [
        'A kilobyte is about a thousand bytes, a megabyte a million, a gigabyte a billion, and a terabyte a thousand gigabytes.',
        'Multiply the number of items by the size of one. A million rows of 1 kilobyte are 1 gigabyte.',
        'Multiply by the days you keep them, and by the number of copies.',
        'Uptime is the share of time your system works. 99.9% allows about 43 minutes of downtime in 30 days, or almost 9 hours in a year.',
        'Each extra nine allows ten times less. 99.99% allows about 4 minutes in 30 days.',
        'If a request needs two parts, multiply their uptimes. Two parts with 99.9% give only about 99.8%.',
      ],
      useWhen: 'Use it at the start of a design, to see if one database is enough and if you need spare machines.',
      avoidWhen:
        'Don’t promise 99.99% if every request needs a service that only offers 99.9%. You can’t be better than a part you can’t do without.',
      cost: 'Each extra nine costs more, because you need spare machines, automatic switching and someone who can react at night. Copies cost too: three copies of 1 terabyte fill 3 terabytes.',
      interviewLine:
        'A million orders a day at 1 kilobyte each is 1 gigabyte a day. That’s about 365 gigabytes a year, or about 1 terabyte with three copies.',
      questions: [
        {
          id: '17-12',
          type: 'choice',
          question: '10 million messages a day, 1 kilobyte each. How much new data is that per day?',
          right: 'About 10 gigabytes',
          wrong: ['About 10 megabytes', 'About 10 terabytes'],
          setup: 'You’re planning a chat app and want to know how much space it needs.',
          why: 'A million times 1 kilobyte is 1 gigabyte, so 10 million is 10.',
          deeper: [
            'Learn one line: **a million kilobytes is a gigabyte**. Everything else is counting up from there.',
            'Now say what it means. 10 gigabytes a day is about 3.7 terabytes a year, before copies. That’s a lot for one database table, so you’d plan early where old messages go.',
            'Photos change the picture. If 1 message in 100 has a photo of 1 megabyte, that adds 100 gigabytes a day, ten times more than all the text. So photos go to object storage.',
          ],
        },
        {
          id: '17-13',
          type: 'match',
          question: 'How much downtime does each uptime allow in 30 days?',
          pairs: [
            ['99%', 'About 7 hours'],
            ['99.9%', 'About 43 minutes'],
            ['99.99%', 'About 4 minutes'],
          ],
          setup: 'Each extra nine allows ten times less downtime.',
          why: 'Remember 43 minutes for 99.9%, and multiply or divide by ten.',
          deeper: [
            'The calculation: 30 days have 43,200 minutes. 0.1% of that is 43.2 minutes. For 99% it’s 432 minutes, a bit more than 7 hours, and for 99.99% it’s 4.3 minutes.',
            'Look at what the last one means. In 4 minutes, a person can hardly wake up and open a laptop. So with **four nines**, the system has to repair itself.',
            'That’s why each nine costs so much more than the one before.',
          ],
        },
        {
          id: '17-14',
          type: 'choice',
          question:
            'Checkout needs your API and a payment service. Each works 99.9% of the time. How often do both work?',
          right: 'About 99.8%',
          wrong: ['About 99.9%', 'About 99.99%'],
          setup: 'If one of the two is down, nobody can pay. They fail at different times.',
          why: 'Multiply: 0.999 times 0.999 is about 0.998.',
          deeper: [
            'Every part that a request **must** have makes the total worse. With ten such parts at 99.9%, you’re at about 99%, and that’s 7 hours of downtime in 30 days.',
            'It also works the other way. If you have two servers and need only **one** of them, both must fail at the same time. Two servers at 99.9% then give about 99.9999%, if they really fail independently.',
            'So keep the list of things a request needs short, and have a spare for each of them.',
          ],
        },
        {
          id: '17-15',
          type: 'true-false',
          question: 'Your checkout can reach 99.99% even if the only payment service offers 99.9%.',
          isTrue: false,
          setup: 'Every checkout has to call that payment service.',
          why: 'You can’t be better than a part you can’t do without.',
          deeper: [
            'If the payment service is down for 43 minutes in a month, your checkout is down for those 43 minutes too. 99.99% would allow you only 4.',
            'What helps? A **second payment service** that you can switch to. Or you accept the order now, tell the customer that the payment is still open, and charge the card later.',
            'Asking “what do we depend on, and what does it promise?” is a good question in any interview about uptime.',
          ],
        },
      ],
    },
    {
      id: 104,
      name: 'Cache eviction',
      summary:
        'A cache has limited space. When it’s full, something has to go to make room for new data. That’s called eviction, and a rule decides what goes.',
      example:
        'Your desk has room for ten books. To put down a new one, you take one back to the shelf. You pick the one you haven’t opened for the longest time.',
      diagram: 'new item > cache is full* > remove the item unused for longest* > save',
      steps: [
        'Set a memory limit for the cache.',
        'Choose the rule for what goes when it’s full.',
        'LRU removes what hasn’t been used for the longest time. It stands for least recently used, and it’s a good first choice.',
        'LFU removes what’s used least often. It stands for least frequently used.',
        'An expiry time, or TTL, is something else: the copy ends after a set time, even if there’s plenty of space. When the cache is full, a copy can go before that.',
        'Watch the hit rate: the share of requests that the cache can answer.',
      ],
      useWhen:
        'Choose LRU when things that were just used will probably be used again. Choose LFU when a few items stay popular for a long time.',
      avoidWhen:
        'Don’t let a cache evict data that exists nowhere else, such as logins. Keep it in a separate store that never throws anything out by itself.',
      cost: 'If the cache is too small, it throws out things that are needed again a moment later, and the database gets those requests anyway. More memory costs money, so look at the hit rate before you pay.',
      interviewLine: 'I’d limit the cache’s memory, evict with LRU and watch the hit rate to see if it’s big enough.',
      animation: 'cache-eviction',
      questions: [
        {
          id: '17-16',
          type: 'choice',
          question: 'The cache is full and uses LRU. Which item goes first?',
          right: 'The one unused for the longest time',
          wrong: ['The one that takes the most space', 'The one that was used least often'],
          setup: 'A new product has to go into the cache, and there’s no space left.',
          why: 'LRU stands for least recently used. Least often would be LFU.',
          deeper: [
            'LRU makes a simple guess: what was used a moment ago will probably be used again soon. For most websites, that’s right.',
            'It has one weakness. If a job reads through **all** products once, each of them counts as just used, and the popular ones get pushed out. LFU handles that better, because it counts how often something is used.',
            'Redis doesn’t keep a perfect order, because that would cost extra memory. It looks at a few random items and removes the oldest of them. In practice, that’s almost as good.',
          ],
          animation: 'cache-eviction',
        },
        {
          id: '17-17',
          type: 'match',
          question: 'Match each short name with its meaning.',
          pairs: [
            ['LRU', 'Unused for the longest time goes'],
            ['LFU', 'Used least often goes'],
            ['TTL', 'Ends after a set time'],
          ],
          setup: 'All three decide when something leaves a cache.',
          why: 'LRU and LFU are about space. TTL is about time.',
          deeper: [
            'The letters help. The R in LR**U** stands for **recently**: when was it last used? The F in LFU stands for **frequently**: how often is it used?',
            '**TTL** means time to live. It’s there because a copy gets old: after 60 seconds you want a fresh one, even if there’s space.',
            'You usually use both together: a TTL so data doesn’t get too old, and LRU for the moment when the memory is full.',
          ],
        },
        {
          id: '17-18',
          type: 'type',
          question: 'The share of requests that the cache can answer is called the hit ___. Which word is missing?',
          accepted: ['rate', 'hit rate', 'ratio', 'hit ratio'],
          setup: 'You want one number that tells you if your cache is big enough.',
          why: 'It’s the hit rate. If it’s low, the database does most of the work anyway.',
          deeper: [
            'If 90 of 100 requests are answered by the cache, the hit rate is 90%. The other 10 go to the database.',
            'Small changes matter more than they seem. From 90% to 95%, the database gets **half** as many requests: 5 and not 10.',
            'If the rate is low, ask why. Is the cache too small? Do copies expire too soon? Or does everyone ask for something different, so that a cache can’t help much?',
          ],
        },
        {
          id: '17-19',
          type: 'true-false',
          question: 'A copy can disappear from the cache before its expiry time.',
          isTrue: true,
          setup: 'You saved a product in the cache with an expiry time of one hour.',
          why: 'If the cache is full, the copy can be removed earlier to make room.',
          deeper: [
            'The expiry time says how long a copy may stay **at most**. It’s not a promise that it stays that long.',
            'So your code must always be ready for a miss: look in the cache, and if it’s not there, read the database. Never write code that needs the copy to be there.',
            'That’s also why logins need care. If a login lives only in a cache that evicts, a busy hour can log people out.',
          ],
          animation: 'cache-eviction',
        },
      ],
    },
  ],
};
