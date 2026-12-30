import type { Level } from '../types.ts';

export const level: Level = {
  id: 12,
  name: 'Logins and safe input',
  lessons: [
    {
      id: 60,
      name: 'Misconfiguration',
      summary:
        'The code is fine, but a setting leaves a door open: a default password, a public folder or a debug page.',
      example: 'You buy a safe and keep the code from the factory. It’s 0000, and that’s printed in the manual.',
      diagram: 'Default settings > check* > only what you need',
      steps: [
        'Change every default password before anything goes online.',
        'Turn off what you don’t use, such as sample pages and test accounts.',
        'Keep storage private, and open only the files that must be public.',
        'Keep the settings in code, so every server gets the same ones, and check them automatically.',
      ],
      useWhen:
        'Go through it for each new server, database, storage folder and cloud service, and after every big update.',
      avoidWhen:
        'Don’t run debug mode for real users. Its error pages can show file names, versions and database queries, which help an attacker.',
      cost: 'Strict settings sometimes block something you need. Then someone has to find the right one and open only that.',
      interviewLine: 'Our settings live in code and get reviewed, so nobody opens a storage folder by hand.',
      questions: [
        {
          id: '15-0',
          type: 'pick',
          question: 'Which of these are misconfigurations? Pick all that apply.',
          right: ['Debug mode is on for real users', 'A folder with invoices is public'],
          wrong: ['The logo is public', 'The settings are kept in code'],
          setup: 'You check the settings of your store before the launch.',
          why: 'Both leave a door open, although no line of code is wrong.',
          deeper: [
            'This is a very common problem. In the OWASP Top 10 of 2025, a well-known list of risks for web apps, it’s **in second place**.',
            'A logo is meant for everyone, so a public file isn’t a mistake by itself. The question is always: **who needs this?**',
            'Some tools have safe defaults. New storage folders on Amazon S3, for example, are private. But one changed setting can open them, so check it again and again.',
          ],
        },
        {
          id: '15-1',
          type: 'choice',
          question: 'One of your 12 servers still shows a sample page. What prevents this best?',
          right: 'Settings in code, the same for every server',
          wrong: ['A note for the person who sets up the next one', 'A bigger server that replaces all twelve'],
          setup: 'Each server was set up by hand, by different people.',
          why: 'Then no server can be different by accident.',
          deeper: [
            'When people set up servers by hand, each one ends up a little different. Nobody knows which one has the hole.',
            'With settings in code, you can **review** a change, repeat it exactly and undo it.',
            'Add an automatic check that compares the real servers with the code. Sometimes a person changes a setting in a hurry and forgets to change it back.',
          ],
        },
        {
          id: '15-2',
          type: 'true-false',
          question: 'An old test account is harmless if nobody uses it anymore.',
          isTrue: false,
          setup: 'The account “test” was made two years ago and still works.',
          why: 'Nobody uses it, but anybody can try it.',
          deeper: [
            'Attackers don’t need to know about it. A program can simply try common names, such as test, admin and demo.',
            'And because nobody uses the account, nobody notices when a stranger does.',
            'What’s turned off **can’t be attacked** and needs no updates. So remove unused accounts, pages and services.',
          ],
        },
      ],
    },
    {
      id: 61,
      name: 'Protecting the login',
      summary:
        'Attackers don’t type passwords by hand. Their programs try thousands, so your login must slow them down.',
      example:
        'A bike lock with three numbers opens if you have all day. It’s much harder if you must wait after every few tries.',
      diagram: 'Many tries > rate limit* > login',
      steps: [
        'Guessing means that a program tries many passwords on one account.',
        'Credential stuffing means that it tries emails and passwords that leaked from another site.',
        'A rate limit counts the failed tries for each account and makes the next one wait.',
        'Refuse passwords from known leaks, and offer a second proof or a passkey.',
      ],
      useWhen:
        'Protect every place that takes a password or a code: the login, the password reset and the API for your phone app.',
      avoidWhen:
        'Don’t count only by IP address, the network address a request comes from. Attackers can use thousands of them. And don’t say if the email or the password was wrong. Say “Email or password is wrong”, or they learn who has an account.',
      cost: 'If a few failed tries lock an account for good, an attacker can lock out your real users. So let people wait a little longer each time: one second, then two, then four.',
      interviewLine:
        'I’d limit failed logins for each account, not only for each IP address, and refuse leaked passwords.',
      animation: 'protecting-the-login',
      stepsInAnimation: [2],
      questions: [
        {
          id: '15-3',
          type: 'match',
          question: 'Match each term with its meaning.',
          pairs: [
            ['Guessing', 'Many passwords on one account'],
            ['Credential stuffing', 'Passwords leaked from another site'],
            ['Rate limit', 'Makes the next try wait'],
          ],
          setup: 'Your login page gets 40,000 tries in one night.',
          why: 'The first two are attacks. The third one slows both down.',
          deeper: [
            '**Stuffing** works because many people use the same password everywhere. A long password doesn’t help if another site already lost it.',
            'Against **guessing**, length helps. NIST, which writes rules for the US government, and OWASP both ask for at least 15 characters when the password is the only proof.',
            'There’s a third kind, called password spraying: one common password, tried on many accounts. So refuse common passwords at signup.',
          ],
        },
        {
          id: '15-4',
          type: 'choice',
          question:
            'An attacker uses 5,000 IP addresses and tries Ana’s account once from each. Which limit notices it?',
          right: 'A limit for each account',
          wrong: ['A limit for each IP address', 'A limit on the length of the password'],
          setup: 'So far, your login only blocks an IP address after 10 failed tries.',
          why: 'Each address looks harmless, but Ana’s account sees 5,000 failed tries.',
          deeper: [
            'Renting many addresses is easy, so a limit by address alone misses this.',
            'Keep it as a second limit, though. It notices one address that tries a single password on **many accounts**.',
            'A second proof is the strongest protection here: even the right password isn’t enough then.',
          ],
          animation: 'protecting-the-login',
        },
        {
          id: '15-5',
          type: 'true-false',
          question: 'Locking an account for good after three wrong passwords has no downside.',
          isTrue: false,
          setup: 'A teammate wants the login to be as strict as possible.',
          why: 'An attacker could lock out all your users on purpose.',
          deeper: [
            'They only need a list of emails and three wrong passwords for each one. Then your support team has a very bad day.',
            'Waiting times that **grow** stop programs too. One second is nothing for a person, but thousands of tries become very slow.',
            'Also let people reset their password while the account waits, so that nobody is stuck.',
          ],
        },
        {
          id: '15-6',
          type: 'choice',
          question: 'Someone types a wrong password. Which message is best?',
          right: 'Email or password is wrong',
          wrong: ['There’s an account, but the password is wrong', 'The password for this email starts differently'],
          setup: 'You write the texts for the login page.',
          why: 'It doesn’t tell a stranger who has an account.',
          deeper: [
            'With an exact message, a program can go through a million emails and note which ones have an account. For a health app, that alone is private.',
            'The **time** can give it away too. If you only check the password when the account exists, that answer takes longer. So do the same work in both cases.',
            'Check the signup page and the password reset as well. They often say what the login page hides.',
          ],
        },
      ],
    },
    {
      id: 62,
      name: 'The life of a session',
      summary: 'A session starts at login and ends at sign-out. It should also end by itself after a while.',
      example: 'A hotel makes a new key card when you check in. After check-out it opens nothing, even if you kept it.',
      diagram: 'Login > new session ID* > time limits > sign-out',
      steps: [
        'At login, the server makes a new random session ID and throws the old one away.',
        'The session ends after a time without use, for example 30 minutes. That’s the idle limit.',
        'It also ends at a fixed time, for example 8 hours after login, even if someone is still working.',
        'At sign-out, the server deletes the session. Deleting only the cookie isn’t enough, because a copy of the ID would still work.',
      ],
      useWhen:
        'Do it in every app with a login. A bank needs shorter limits than a recipe app. Make a new ID also when someone gets more rights.',
      avoidWhen:
        'Never keep the session ID from before the login. An attacker could have planted it in the browser, and would then be logged in too. This is called session fixation.',
      cost: 'Short limits mean that people log in more often, and they can lose a form they were filling in.',
      interviewLine:
        'The session ID changes at login, there’s an idle and a fixed limit, and sign-out deletes it on the server.',
      animation: 'life-of-a-session',
      stepsInAnimation: [0],
      questions: [
        {
          id: '15-7',
          type: 'order',
          question: 'Put the life of a session in order.',
          steps: [
            'Ana logs in',
            'The server makes a new session ID',
            'Each request sends the ID',
            'Ana signs out',
            'The server deletes the session',
          ],
          setup: 'Ana works in your app for an hour and then goes home.',
          why: 'The ID is new at login and worthless after sign-out.',
          deeper: [
            'The cookie in the browser is only a copy of the ID. The real session lives **on the server**, so that’s where it must end.',
            'Most login libraries do all of this. Check two things yourself: does the ID change at login, and does the old one stop working after sign-out?',
            'Give people a sign-out button they can find on every page, and one that ends the sessions on all their devices.',
          ],
        },
        {
          id: '15-8',
          type: 'type',
          question:
            'An attacker plants a session ID before you log in and uses it afterwards. What’s this called? (two words)',
          accepted: ['session fixation', 'session fixation attack', 'fixation'],
          setup: 'The app keeps the same session ID before and after the login.',
          why: 'It’s session fixation. A new ID at login stops it.',
          deeper: [
            'The attacker doesn’t steal anything. They **choose** the ID first and wait until someone logs in with it.',
            'That’s why the change must happen exactly at login. Many frameworks have one function for it, often called regenerate.',
            'Your server should also refuse session IDs that it didn’t make itself.',
          ],
          animation: 'life-of-a-session',
        },
        {
          id: '15-9',
          type: 'choice',
          question: 'Your sign-out button only deletes the cookie in the browser. What’s the problem?',
          right: 'A copied session ID still works',
          wrong: ['The next login takes longer', 'The password becomes visible'],
          setup: 'Someone copied Ana’s cookie yesterday. Today she signs out.',
          why: 'The server still knows the session, so it still lets it in.',
          deeper: [
            'Ana sees the login page and thinks everything is closed. But the session on the server is **still open**.',
            'Delete it there first, and then the cookie.',
            'The time limits help too: even a copy that nobody noticed stops working after a few hours.',
          ],
        },
        {
          id: '15-10',
          type: 'true-false',
          question: 'If your only limit is 30 minutes without use, a session can stay open for weeks.',
          isTrue: true,
          setup: 'An attacker has a copy of a session ID and a small program.',
          why: 'Each request starts the 30 minutes again. Only a fixed limit ends it for sure.',
          deeper: [
            'The program sends one request every 20 minutes, and the session never goes to sleep.',
            'That’s why you need **both** limits. The idle limit protects an open laptop in a café. The fixed limit protects against a stolen copy.',
            'For an office app, OWASP gives 4 to 8 hours as an example, about one working day.',
          ],
        },
      ],
    },
    {
      id: 63,
      name: 'Resetting a password',
      summary: 'A reset link is a key to the account. It must be impossible to guess, work only once and expire soon.',
      example: 'The best lock is useless if the locksmith opens your door for anyone who asks nicely.',
      diagram: 'Forgot password > link by email* > new password',
      steps: [
        'Show the same message for every email: “If there’s an account, we’ve sent a link.”',
        'Send a link with a long random code, called a token, to the saved email address.',
        'Let the token work once, and only for a short time, such as one hour.',
        'After the change, end the old sessions and tell the user by email.',
      ],
      useWhen:
        'You need it in every app with its own passwords. Be just as careful when someone changes their email address, because that’s where the link goes.',
      avoidWhen:
        'Don’t use secret questions, such as the name of your first pet. Others can find or guess the answers. And don’t take your site’s address for the link from the request, because an attacker can change it. Take it from your own settings.',
      cost: 'Whoever can read the email can take the account. So for admins, ask for a second proof too.',
      interviewLine: 'The reset token is random, works once and expires after an hour, and we save only its hash.',
      animation: 'resetting-a-password',
      questions: [
        {
          id: '15-11',
          type: 'pick',
          question: 'What makes a reset link safe? Pick all that apply.',
          right: ['It works only once', 'It expires after a short time'],
          wrong: ['It contains the date of the request', 'It’s the same for every user'],
          setup: 'The link stays in Ana’s mailbox long after she used it.',
          why: 'Then an old link in a mailbox opens nothing.',
          deeper: [
            'An email can lie around for years, or be forwarded. A **used or old** link must be worthless.',
            'One hour is a common limit. NIST allows at most 24 hours for a code sent by email.',
            'The token must be random as well. If it’s made from the date or a number that goes up, someone can work out the next one.',
          ],
          animation: 'resetting-a-password',
        },
        {
          id: '15-12',
          type: 'choice',
          question: 'A stranger was in Ana’s account, so she resets her password. What must your app do next?',
          right: 'End all the old sessions',
          wrong: ['Nothing, because the new password is enough', 'Send her new password by email'],
          setup: 'The stranger is still logged in on another computer.',
          why: 'An open session doesn’t ask for the password again.',
          deeper: [
            'A session is a proof of its own. The stranger logged in last week, so the new password **doesn’t stop them**.',
            'End the sessions, and let Ana log in with the new password.',
            'Never send a password by email. But do send a message that it was changed: if it wasn’t Ana, she finds out right away.',
          ],
        },
        {
          id: '15-13',
          type: 'fill',
          sentence:
            'Save only the {hash} of the token, and take your site’s address for the link from your own {settings}.',
          extraWords: ['date', 'request'],
          setup: 'You write the code that makes the reset link.',
          why: 'A leaked table then has no working links, and nobody can change where the link leads.',
          deeper: [
            'While it’s valid, a token is as good as a password. So treat it like one: if someone copies your database, a **hash** can’t be used as a link.',
            'The address is less obvious. Each request names the site it wants, in the **Host header**, and the sender can write anything there.',
            'If you build the link from it, Ana gets a real email from you with a link to the attacker’s site. One click, and they have her token.',
          ],
        },
        {
          id: '15-14',
          type: 'true-false',
          question: 'The name of your first pet is a good way to prove who you are.',
          isTrue: false,
          setup: 'An older app resets the password if you answer a secret question.',
          why: 'Friends know the answer, and others can find or guess it.',
          deeper: [
            'The answer may be in an old photo with a caption. Many people also pick the same few names.',
            'And unlike a password, you **can’t change** the name of your first pet after a leak.',
            'Both NIST and OWASP advise against such questions. A link to a saved email address is better, and a passkey is better still.',
          ],
        },
      ],
    },
    {
      id: 64,
      name: 'Input validation',
      summary: 'Your server checks every value that comes in and refuses what doesn’t fit.',
      example: 'The post office weighs your parcel itself. It doesn’t trust the number you wrote on the box.',
      diagram: 'Browser > server checks* > your code',
      steps: [
        'Write down what you expect: the type, the length, the range and the allowed values.',
        'Check it on the server, before your code uses it.',
        'Then check if it makes sense. An end date, for example, must come after the start date.',
        'If something doesn’t fit, refuse it and say what’s wrong.',
      ],
      useWhen:
        'Check everything from outside: forms, web addresses, files and answers from other companies. A library such as Zod does it with a schema, a description of the data you expect.',
      avoidWhen:
        'Don’t trust checks in the browser, because anyone can send a request without your page. TypeScript types don’t help either: they’re gone when the program runs. And don’t list what’s forbidden. List what’s allowed.',
      cost: 'Rules that are too strict annoy people: O’Brien is a real name. Because of the quote in it, validation also can’t replace SQL parameters or escaping.',
      interviewLine: 'Every request is checked against a schema on the server before any other code sees it.',
      animation: 'input-validation',
      stepsInAnimation: [1],
      questions: [
        {
          id: '15-15',
          type: 'choice',
          question:
            'An order arrives with the quantity minus 3, but the form only allows 1 to 10. How is that possible?',
          right: 'It was sent without the form',
          wrong: ['The database changed the number', 'The connection wasn’t encrypted'],
          setup: 'The check runs in the browser, and it works there.',
          why: 'Anyone can send a request to your server directly.',
          deeper: [
            'The browser is on the user’s side. They can change the page, or use a tool such as curl and skip it.',
            'So checks in the browser are for **comfort**: people see a mistake right away. Checks on the server are for **safety**.',
            'With a schema library, you can write the rules once and use them in both places.',
          ],
          animation: 'input-validation',
        },
        {
          id: '15-16',
          type: 'match',
          question: 'Which check catches which value?',
          pairs: [
            ['Type', 'An age of “abc”'],
            ['Range', 'A quantity of minus 3'],
            ['Length', 'A name with a million letters'],
            ['Does it make sense?', 'A trip that ends before it starts'],
          ],
          setup: 'Four strange values arrive at your server.',
          why: 'Each check catches something the others let through.',
          deeper: [
            'The first three look at **one value** and are easy to describe in a schema.',
            'The last one needs **your knowledge** of the business. Both dates are fine, but not together.',
            'Don’t forget the length. Without a limit, one huge value can keep your server busy or fill your database.',
          ],
        },
        {
          id: '15-17',
          type: 'true-false',
          question: 'If you validate every name, you no longer need SQL parameters.',
          isTrue: false,
          setup: 'Your form accepts only letters, spaces, hyphens and apostrophes.',
          why: 'O’Brien passes the check and still has a quote in it.',
          deeper: [
            'Validation asks: **is this a good value?** Parameters and escaping make sure that a value stays a value and never becomes a command.',
            'A valid value can still be dangerous in the wrong place. A quote is normal in a name and special in SQL.',
            'So you need both. Validation keeps bad data out, and parameters keep all data harmless.',
          ],
        },
        {
          id: '15-18',
          type: 'choice',
          question: 'Your TypeScript type says that quantity is a number. A request sends “abc”. What stops it?',
          right: 'A check that runs on the server',
          wrong: ['The type, because it says number', 'The TypeScript version of your editor'],
          setup: 'The code reads the request and tells TypeScript which type it has.',
          why: 'Types help while you write the code. They’re gone when it runs.',
          deeper: [
            'TypeScript is turned into JavaScript, and the types are **erased**. At that moment, nobody checks what a request really contains.',
            'If you write `as Order`, you make a promise to TypeScript. It believes you, even if it’s wrong.',
            'A library such as Zod really looks at the data. It also gives you the type, so you write it only once.',
          ],
        },
      ],
    },
  ],
};
