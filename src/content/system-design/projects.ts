import type { Project } from '../types.ts';

/** One project at the end of each level, by the id of the level. */
export const projects: Record<number, Project> = {
  0: {
    title: 'A product page with a cache',
    goal: 'Build a tiny shop page that asks the database only when it has to.',
    needs: 'Node, Postgres and Redis on your computer. All three are free. Docker is an easy way to run the last two.',
    hours: 4,
    steps: [
      'Make a table with 20 products in Postgres. Give the product name a unique rule.',
      'Write a small Node API that returns one product by its ID, and a page that shows it.',
      'Look in Redis first. If the product isn’t there, read Postgres and save a copy that expires after one minute.',
      'Count every read from Postgres and show the number in the terminal.',
      'When you change a price, save it in Postgres and delete the copy in Redis.',
    ],
    doneWhen:
      'Load the same product 100 times within one minute, one after the other. Postgres was read exactly once. Then change the price and load it again: the new price is there.',
  },
  1: {
    title: 'Fast pages next to a slow report',
    goal: 'Keep a list of orders fast while a heavy report runs in the background.',
    needs: 'Node, Postgres and Redis on your computer, and a script that can fill a table.',
    hours: 5,
    steps: [
      'Fill a table with one million orders from 1,000 stores, with different dates.',
      'Write an API call that returns the newest 50 orders of one store. Run EXPLAIN on its query and write down what you see.',
      'Add an index on store and date, and run EXPLAIN again.',
      'Add an API call that puts a report job in a queue and answers right away. A list in Redis is enough as a queue.',
      'Write a worker as a separate program. It takes the job and calculates for 20 seconds.',
      'Start two copies of your API on two ports. Keep nothing important in their memory.',
    ],
    doneWhen:
      'While the worker is busy with a report, ask both copies for the newest orders, 20 times each. Every answer comes in less than a tenth of a second.',
  },
  2: {
    title: 'A hundred buyers, one last item',
    goal: 'Sell the last item exactly once, however many people click at the same moment.',
    needs: 'Node and Postgres on your computer.',
    hours: 4,
    steps: [
      'Make a table with one product that has 1 item left, and a table for orders.',
      'Write a buy call. In one transaction, it takes the item only if there’s one left, and it creates the order.',
      'Send a key with each purchase and save it with a unique rule. If the key comes again, return the first result.',
      'Write a script that sends 100 purchases at once, each with its own key.',
      'Now break it on purpose: read the stock first and save it later. Run the script a few times, look at what happens, and put the right version back.',
    ],
    doneWhen:
      '100 purchases at once create exactly one order, and the stock is 0. Send the winner’s request again with the same key: there’s still one order, and the answer is the same.',
  },
  3: {
    title: 'A note that two people can edit',
    goal: 'Build a shared note where nobody loses what they wrote.',
    needs: 'Node, Postgres and a simple React page. Two browser windows play the two people.',
    hours: 6,
    steps: [
      'Save the note in Postgres with a version number.',
      'Build a page that loads the note, and remembers the version it opened.',
      'Save only if the version is still the same. If 0 rows change, answer with a conflict.',
      'When there’s a conflict, show the other person’s text next to your own. Never delete what was typed.',
      'Use server-sent events to tell open pages that there’s a newer version. Show a small message, and don’t touch the text.',
      'When the connection comes back after a break, load the latest version number again.',
    ],
    doneWhen:
      'Open the note in two windows and type something different in each. Save the first, then the second. The second one shows a conflict, and both texts are still on the screen.',
  },
  4: {
    title: 'An order that can undo itself',
    goal: 'Take an order through three separate systems, and clean up when the last one fails.',
    needs: 'Node and Postgres. The payment and the delivery are small fake programs that you write yourself.',
    hours: 8,
    steps: [
      'Write three small programs for stock, payment and delivery. Each one has its own database.',
      'Save each new order together with a note in an outbox, in one transaction.',
      'Write a worker that reads the note and runs the steps: reserve, charge, book. It saves after each step how far it is.',
      'Add an undo for each step, and run the undo steps in reverse order when a step fails.',
      'Give every step and every undo a key, so that a repeat changes nothing.',
      'Add a switch that makes the delivery fail, and one that stops the worker right after the charge.',
    ],
    doneWhen:
      'Turn on both switches and place an order. Start the worker again. The payment list shows exactly one charge and one refund, and the stock is the same as before.',
  },
  5: {
    title: 'A view counter that survives a mistake',
    goal: 'Count thousands of views with a few updates, and get the numbers back after someone deletes them.',
    needs: 'Node, Postgres and Redis on your computer. The backup tool pg_dump comes with Postgres.',
    hours: 5,
    steps: [
      'Write an API call that adds one view event to a queue and answers right away.',
      'Write a worker that collects events for 5 seconds and saves one total per video and day.',
      'Give each request an ID, and write it in the logs of the API and of the worker.',
      'Send 10,000 views with a script. Work out the p95 of the answers, and count the updates in the database.',
      'Save a backup with pg_dump. Then delete the table with the totals, and restore it.',
    ],
    doneWhen:
      'After the restore, the total is exactly 10,000 again, and the worker needed fewer than 100 updates to save it.',
  },
  16: {
    title: 'Your own short links',
    goal: 'Build a small service that shortens links, counts clicks and keeps only the links in use in its cache.',
    needs: 'Node and Postgres on your computer. You write the cache yourself, so you don’t need Redis.',
    hours: 5,
    steps: [
      'Write POST /links to create a short link and answer 201. Write GET /links/ID to read it.',
      'When someone opens the short link, add 1 to its counter and answer 302 with the long address.',
      'Write a small cache in the memory of your program. It has room for 100 links and evicts with LRU.',
      'Count hits and misses, and show the hit rate.',
      'Work out how much space one million links need. Then save 100,000 links, look at the real size of the table, and compare.',
    ],
    doneWhen:
      'A script opens one link 50 times, and the counter says exactly 50. Then it opens 100 other links, one after the other. The cache holds 100 links, and the first one is gone.',
  },
  17: {
    title: 'Transfers that never get stuck',
    goal: 'Move money between accounts, many times at once, without deadlocks and without losing a cent.',
    needs: 'Node and Postgres on your computer.',
    hours: 5,
    steps: [
      'Make 10 accounts with 1,000 dollars each. Use a pool with 10 connections.',
      'Write a transfer that locks the sender’s row first and then the other one, and then moves the money if there’s enough.',
      'Send 1,000 random transfers at once with a script, and count the deadlock errors.',
      'Now lock the two rows in the order of their IDs, and run the script again.',
      'If the database cancels a transaction, run all of it again, at most five times.',
      'In the same transaction, add an event to a table. Write a small reader that remembers its offset and adds up the amounts.',
    ],
    doneWhen:
      '1,000 random transfers at once cause no deadlock error, no account is below zero, and all accounts together still hold exactly 10,000 dollars.',
  },
  18: {
    title: 'A chat that loses nothing',
    goal: 'Build a small chat where every message arrives once and in order, even when the server misbehaves.',
    needs: 'Node, Postgres and two browser windows. It helps to read the lesson about WebSockets again first.',
    hours: 8,
    steps: [
      'Save messages with an ID from the page and a number per chat. Give the ID a unique rule.',
      'Let the page send each message again until the server says “saved”.',
      'Let the page remember its last number. After a reconnect, it asks for everything after that.',
      'Make the server forget to answer one message in five, on purpose.',
      'Put one new feature, such as a “read” mark, behind a flag. Turn it on and off while the chat is running.',
    ],
    doneWhen:
      'Send 100 messages from one window and restart the server twice while they go out. The other window shows the numbers 1 to 100, each exactly once and in order.',
  },
};
