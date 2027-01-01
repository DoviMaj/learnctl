import type { Project } from '../types.ts';

/** One project for each level of this path, by level id. */
export const projects: Record<number, Project> = {
  6: {
    title: 'A login you built yourself',
    goal: 'Build a small notes app with signup, login and a button that logs you out everywhere.',
    needs:
      'You can already build a simple web page with a server and a database. Node and SQLite are free and run on your computer. Use Chrome or Firefox, because they accept Secure cookies there without HTTPS.',
    hours: 4,
    steps: [
      'Write down what someone would want to steal from your notes app, and which risk is the biggest.',
      'Build the signup. Use a free Argon2id library, and save only the salt and the hash.',
      'Sign up two users with the same password. Look in the database and check that their hashes are different.',
      'Build the login. Make a random session ID, save the session on the server, and set the cookie to HttpOnly, Secure and SameSite.',
      'Show the notes only if the session exists. If it doesn’t, show the login page.',
      'Add the button “Log out everywhere”. It deletes all the sessions of this user on the server.',
    ],
    doneWhen:
      'Log in as the same user in a normal window and in a private window. Press the button in one and reload the other. Does the other one show the login page?',
  },
  7: {
    title: 'Break your own app, then fix it',
    goal: 'Build a tiny app with four holes on purpose, attack it yourself, and close them one by one.',
    needs:
      'A small app with a login and a database, such as the one from the first project. Use a copy that runs only on your own computer, with made-up data. Never try these attacks on anyone else’s site.',
    hours: 6,
    steps: [
      'Add a search that joins the text into the SQL, and comments that are shown as raw HTML. Also open notes by their number without checking the owner, and add a form that changes the email without a token.',
      'Attack your copy in all four places. Write down what you typed and what happened.',
      'Fix the search with parameters, and show the comments as plain text.',
      'Check the owner in the query, so another user’s note gives a 404. Then add a secret token to the form.',
      'Turn each of the four attacks into an automatic test that passes only if the attack fails.',
    ],
    doneWhen:
      'Run the four tests on the fixed app, and then on the copy with the holes. Do all four pass on the first and fail on the second?',
  },
  8: {
    title: 'Two services that don’t trust each other',
    goal: 'Build a store and a report service, give each one only the rights it needs, and practice for a leaked key.',
    needs:
      'You can write a small server and a few SQL queries. Postgres is free, and you can install it on your computer. Use made-up orders.',
    hours: 6,
    steps: [
      'Build two small programs: a store that saves orders, and a report service that adds them up.',
      'Give each one its own database user. The report service may only read the orders table.',
      'Let the store ask the report service for a report. The report service answers only if the store sends the right key. Keep the keys and passwords out of the code and out of your repository.',
      'Lock the versions of your packages, and scan them for known problems with npm audit.',
      'Log every refused call, but never the key itself. Show an alert after five refused calls in one minute.',
      'Pretend that the store’s key has leaked. Replace it, check the log for misuse, and write down what you’d do faster next time.',
    ],
    doneWhen:
      'Connect to the database as the user of the report service. Read the orders, and then try to delete one. Does reading work, and does the database refuse the delete?',
  },
  12: {
    title: 'A login that slows attackers down',
    goal: 'Take a simple login and add what a real one needs: a rate limit, a safe reset and sessions that end.',
    needs:
      'A small app of your own with a login, such as the one from the first project. You don’t need an email service: print the reset link in your terminal. Try all of this only on your own computer.',
    hours: 6,
    steps: [
      'Check every form on the server. Set a type and a maximum length for each value, and refuse what doesn’t fit.',
      'Count the wrong passwords for each account. After five in a row, refuse every try for 30 seconds, even with the right password. After more wrong tries, double the wait.',
      'Make a new session ID at login. End the session after 30 minutes without use, and 8 hours after login at the latest.',
      'Build the password reset. The link has a random token that works once and for one hour. Save only its hash, and end all old sessions after the change.',
      'Go through your settings. Remove test accounts, change default passwords, and turn off debug mode.',
    ],
    doneWhen:
      'Type a wrong password ten times, as fast as you can, and then the right one. Is the right one refused at first, and does it work after the wait?',
  },
  13: {
    title: 'A store that checks every message',
    goal: 'Build the server of a small store that accepts real payment messages and refuses fake, old and repeated ones.',
    needs:
      'You can write a small server with a database. You don’t need a payment company or an AI model: two short scripts of your own play them, for free. Send the fake messages only to your own server on your own computer.',
    hours: 7,
    steps: [
      'Give each user a role, customer or admin. For each update, write a list of the fields that this role may change.',
      'Write a script that plays the payment company. It signs the exact text and the time with a secret key, and sends both with the signature. Your server has the same key.',
      'Let your server check the signature and the time before it does anything else. It refuses messages older than 5 minutes, and saves each ID so that nothing counts twice.',
      'Make the check fail closed. If it crashes, the answer is no, and the details go only to your log.',
      'Write a second script that plays a tricked AI model. It asks your code to refund someone else’s order. Your code checks the rights of the user and refuses.',
      'Let the first script send five messages for three orders: a real one for the first order, the same one again, a fake one and a changed one for the second, and one that’s 10 minutes old for the third.',
    ],
    doneWhen:
      'Start with an empty list of payments and run the script with the five messages. Is there exactly one payment in the list, the one for the first order?',
  },
};
