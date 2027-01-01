import type { Level } from '../types.ts';

export const level: Level = {
  id: 45,
  name: 'Local AI',
  lessons: [
    {
      id: 94,
      name: 'A model on your own computer',
      summary:
        'Some models can be downloaded and run on your own computer. The main question is if they fit in its memory.',
      example:
        'It’s like cooking at home. Nobody sees your recipe and each meal is cheap, but your kitchen is smaller than a restaurant’s.',
      diagram: 'Download > smaller weights* > fits in memory > runs without internet',
      steps: [
        'A model is a big file of numbers, called weights. All of them should fit in memory at once.',
        'Often each weight takes 2 bytes. So a model with 8 billion weights needs about 16 gigabytes.',
        'You can store each weight with fewer bits. This is called quantization. With 4 bits, the same model needs only about 5 gigabytes.',
        'Leave some memory free. The context window needs space, too, and more for longer text.',
      ],
      useWhen:
        'It’s worth it when the text must not leave your computer, when it must work without internet, or to learn and try things for free.',
      avoidWhen:
        'Don’t do it if you need the strongest model. Models that fit on a laptop are much smaller and make more mistakes.',
      cost: 'You pay with a good computer, power and your own time: you handle updates, speed and failures yourself. And fewer bits make a model a little worse, so run your test cases again. Check the license, too.',
      remember:
        'Run a model locally when the text must not leave your computer. Test first whether the smaller weights are good enough.',
      animation: 'fitting-in-memory',
      questions: [
        {
          id: '18-16',
          type: 'choice',
          question: 'A model has 8 billion weights with 2 bytes each. How much memory do the weights need?',
          right: 'About 16 gigabytes',
          wrong: ['About 4 gigabytes', 'About 160 gigabytes'],
          setup: 'You want to know if it fits on your laptop.',
          why: '8 billion times 2 bytes is 16 billion bytes.',
          deeper: [
            'A handy rule: with 2 bytes, take the billions of weights **times two**. With 4 bits, take them **times a half** and add a bit.',
            'A laptop with 16 gigabytes can’t give all of it to the model. The system and your other programs need some, too.',
            'If a model is a little too big, some programs split it between the graphics card and the normal memory. It runs, but much more slowly.',
          ],
        },
        {
          id: '18-17',
          type: 'type',
          question: 'You store the weights of a model with fewer bits, so it needs less memory. What is this called?',
          accepted: ['quantization', 'quantisation', 'quantizing', 'quantize'],
          setup: 'A model needs 16 gigabytes, and your laptop has only 8 free.',
          why: 'It’s quantization. With 4 bits instead of 16, it needs about 5 gigabytes.',
          deeper: [
            'It’s like rounding prices: 3.14159 becomes 3.1. Each number is a bit wrong, but the total is still close.',
            'You rarely do it yourself. Download pages often offer the same model in several sizes, with names that contain `Q4` or `Q8` for the number of bits.',
            'Smaller files can also run faster, because the computer has less to read for each token.',
          ],
        },
        {
          id: '18-18',
          type: 'pick',
          question: 'When is a model on your own computer worth it? Pick all that apply.',
          right: ['The text must not leave the computer', 'It must work without internet'],
          wrong: ['You need the strongest model', 'You want no work with updates'],
          setup: 'Your team thinks about moving away from an API.',
          why: 'Privacy and working offline are good reasons. Top quality and no work aren’t.',
          deeper: [
            'Local isn’t safe by itself. Some programs also offer models in the cloud next to the local ones, so check **which one** you started.',
            'For a few thousand calls a month, an API can be cheaper than a computer with a strong graphics card. Do the math with your own numbers.',
            'There’s a middle way: rent a server and run an open model there. You choose the place, but you still handle the updates.',
          ],
        },
        {
          id: '18-19',
          type: 'true-false',
          question: 'With 4 bits instead of 16, a model always answers exactly as well as before.',
          isTrue: false,
          setup: 'The smaller file fits on your laptop. A teammate wants to use it without new tests.',
          why: 'The numbers are less exact, so answers can get a little worse.',
          deeper: [
            'With 8 bits, the difference is usually very small. With 4, it’s often still fine. Below that, it grows.',
            'It doesn’t hit every task in the same way. Sorting messages may stay the same, while long code gets worse.',
            'So compare on your own test cases. A bigger model with 4 bits can also be better than a smaller one with 16 bits that needs the same memory. Test both.',
          ],
        },
      ],
    },
    {
      id: 430,
      name: 'Read the label first',
      summary:
        'A model’s page tells you four things before you download it: its size, what it’s made for, who made it, and what you may do.',
      example:
        'At a flea market, you find a cheap lamp. Before you buy it, you check the plug and the size, and you ask where it comes from.',
      diagram: 'Model’s page > size > license > publisher* > download',
      steps: [
        'Read the name. 8B means 8 billion weights. “Instruct” or “chat” models have learned to answer. A “base” model only continues a text.',
        'Look at the size of the file. Does it fit in your memory, with some space left?',
        'Read the license. Some allow almost everything. Others have conditions, for example for companies or for certain uses.',
        'Look at who published the file. Take it from the maker, or from somebody the maker links to.',
      ],
      useWhen:
        'Do it each time you choose a model, and again for a new version. Its license can differ from the old one.',
      avoidWhen:
        'Don’t use the label to decide if the model is good. Names follow no fixed rules, and only your own test cases show the quality.',
      cost: 'It takes a few minutes. Without it, you may load a file that doesn’t fit, build a product you’re not allowed to sell, or run a file that a stranger has changed.',
      remember:
        'Check size, kind, license and publisher before you download. Your own test then shows if the model is good.',
      animation: 'choosing-a-model-file',
      questions: [
        {
          id: '45-0',
          type: 'choice',
          question: 'You want to chat with a model on a laptop with 8 GB of free memory. Which file do you try first?',
          right: '8B, instruct, 5 GB',
          wrong: ['8B, base, 5 GB', '70B, instruct, 43 GB'],
          setup: 'The maker’s page offers three files, each with its size.',
          why: 'It fits and has learned to answer. The base model hasn’t, and 70B is too big.',
          deeper: [
            'A base model isn’t broken. It’s the state after the first training, and people use it to train their own models.',
            'Some makers write `it` for “instruction-tuned” instead of “instruct”. If the name isn’t clear, the page usually explains it.',
            'The file isn’t all that needs memory. The text of your chat needs some, too, so keep one or two gigabytes free.',
          ],
        },
        {
          id: '45-1',
          type: 'match',
          question: 'What does each part of the label tell you?',
          pairs: [
            ['8B', 'It has 8 billion weights'],
            ['Instruct', 'It has learned to answer'],
            ['Base', 'It only continues a text'],
            ['5 GB', 'It needs at least this much memory'],
          ],
          setup: 'You compare model pages and want to read the names quickly.',
          why: 'The name tells you the number of weights and the kind, the file its size.',
          deeper: [
            'The number of weights and the size of the file are two different things. The same 8B model comes in several sizes, depending on the bits for each weight.',
            'More weights often mean better answers, but not always. A newer small model can beat an older big one at your task.',
            'Names can also carry a version, a language or a purpose, such as `coder`. No rule says how they must look, so read the text below the name, too.',
          ],
        },
        {
          id: '45-2',
          type: 'choice',
          question:
            'You find the same model twice. The second one comes from an account you don’t know. What do you do?',
          right: 'Take the file from the maker’s page',
          wrong: ['Take the file with more downloads', 'Load the second one and test its answers'],
          setup: 'The second file is half a gigabyte bigger, and its page doesn’t say why.',
          why: 'You can’t see what a stranger has changed, not even from good answers.',
          deeper: [
            'Some file types can run **program code** while they load. So opening the file can already be the attack.',
            'Newer types hold only weights and settings. That’s safer, but the settings can contain hidden instructions for the model.',
            'Many good smaller versions come from other people, not from the maker. Look for one that the maker links to, or make it yourself.',
          ],
        },
        {
          id: '45-3',
          type: 'true-false',
          question: 'If everybody can download a model for free, you may use it in a product that you sell.',
          isTrue: false,
          setup: 'You want to build a paid app with a model from the web.',
          why: 'Free to download doesn’t mean free for every use. The license decides.',
          deeper: [
            'People use the word **open** for two things. Sometimes you can only load the weights. Sometimes you may also use, study and change everything.',
            'Typical conditions are a limit on the number of users, a visible note with the model’s name, or a list of uses that aren’t allowed.',
            'Save the license together with the file. If you’re not sure what a sentence means for your product, ask somebody who knows the law.',
          ],
        },
      ],
    },
    {
      id: 431,
      name: 'Now you’re the provider',
      summary:
        'A program loads the model and waits at an address on your own computer. Your app asks there, almost as it would ask a provider.',
      example:
        'You stop ordering pizza and bake it yourself. The recipe is the same, but now you heat the oven, and only two fit in at once.',
      diagram: 'Your app > address on your computer* > local program > model',
      steps: [
        'A program on your computer loads the model and opens an address. At first, usually only your own computer can reach it.',
        'Your app sends its question to this address, not to a provider. Often you change only the address and the model’s name.',
        'The first answer takes longer, because the model must be loaded from the disk into memory.',
        'You set how much text fits in, the context window. It can be small at the start, and some programs drop what doesn’t fit.',
      ],
      useWhen:
        'It’s useful when you develop and test without paying for each call, or when the finished app should run on one computer or in one office.',
      avoidWhen:
        'Think twice if many people use it at the same time. A provider has many machines, but you have one, and it may answer only one request at a time.',
      cost: 'You do the provider’s work: start it, update it and watch the memory. A bigger window needs more memory. And some functions of an API may be missing, so test structured answers and tools.',
      remember:
        'Changing the address is quick. Then test a long text, the first start, and two requests at the same time.',
      animation: 'changing-the-address',
      stepsInAnimation: [2],
      questions: [
        {
          id: '45-4',
          type: 'choice',
          question:
            'With a local model, your app answers well about short texts. With long ones, it ignores the beginning. What do you check first?',
          right: 'How much text the local program lets in',
          wrong: ['How many bits each weight of the model has', 'How long the model’s answer may be'],
          setup: 'It worked well with a provider’s model. You changed only the address and the name.',
          why: 'The window is often small at the start, and some programs drop what doesn’t fit.',
          deeper: [
            'You may not get an error message. The model answers as if the missing part had never been there.',
            'A simple test: put a word such as “blue lamp” at the very beginning of a long text and ask for it.',
            'Programs differ here. Some cut the text, others refuse it. So try a text that’s clearly too long before you rely on the answers.',
          ],
          animation: 'changing-the-address',
        },
        {
          id: '45-5',
          type: 'match',
          question: 'What’s the most likely cause of each problem?',
          pairs: [
            ['Only the first answer is slow', 'The model is still loading'],
            ['The second user waits', 'One request runs at a time'],
            ['It doesn’t know page one', 'The window is too small'],
            ['After a bigger window, it won’t load', 'There isn’t enough memory'],
          ],
          setup: 'Your app now uses a model on your own computer.',
          why: 'Loading, waiting, window and memory are now your job, not the provider’s.',
          deeper: [
            'Many programs remove the model from memory after some minutes without a question. Then the next answer is slow again. You can often change this time.',
            'You can allow several requests at once. Each one needs its own space for text, so the memory fills up faster.',
            'Write down the time, the length of the text and the error for each call. Then you’ll see quickly which of the four it is.',
          ],
        },
        {
          id: '45-6',
          type: 'pick',
          question: 'What do you have to do yourself with a local model? Pick all that apply.',
          right: ['Install updates', 'Choose the size of the window', 'Watch the memory'],
          wrong: ['Train the model before its first use', 'Pay for each token'],
          setup: 'Until now, your app used a model from a provider.',
          why: 'You run the program now. The model is already trained, and calls cost no fee.',
          deeper: [
            'Updates can change answers, so run your test cases again after each one. Keep the old version until the new one passes.',
            'Calls aren’t completely free. You pay for power and for the computer, but not for each token.',
            'Some phones and browsers bring a small model with them. Then the system looks after updates and memory, but you can’t choose the model.',
          ],
        },
        {
          id: '45-7',
          type: 'order',
          question: 'You just started your computer, and your app asks the local model. What happens? Put it in order.',
          steps: [
            'The app sends the question to the address',
            'The program loads the weights into memory',
            'The model reads the question',
            'The model writes the answer',
          ],
          setup: 'The local program is running, but the model isn’t loaded yet.',
          why: 'Without its weights in memory, the model can’t read or write anything.',
          deeper: [
            'Loading can take seconds or minutes. It depends on the size of the file and the speed of the disk.',
            'So set a longer timeout for the first call. A short one may stop the app before the model is ready.',
            'You can also send a short question when your app starts. Then the model is loaded before a person needs it.',
          ],
        },
      ],
    },
    {
      id: 432,
      name: 'Two kinds of waiting',
      summary:
        'A slow answer has two parts: the wait before the first word, and the speed after it. Different things slow them down.',
      example:
        'In a kitchen, reading the order and cooking are two jobs. A longer order takes longer to read, but it doesn’t make the stove slower.',
      diagram: 'Your text > reading* > first word > writing',
      steps: [
        'Reading: the model goes through your whole text before the first word appears. A long text means a long wait.',
        'This part needs computing power. A graphics chip is usually much faster here than the main processor.',
        'Writing: for every token, most models read almost all their weights from memory. So a big file or slow memory slows them down.',
        'An estimate for these models: memory speed divided by file size. 100 GB per second and 5 GB make at most 20 tokens per second.',
        'Measure both parts: the time to the first word, and the tokens per second after it.',
        'If you ask again about the same text, many programs keep what they’ve read. Then the first word comes sooner.',
      ],
      useWhen:
        'Measure before you buy a faster computer or change the model. The two numbers show which change is worth it.',
      avoidWhen:
        'Don’t rely on a single number from the internet. It often comes from a short text on another computer. Test with a text of your usual length.',
      cost: 'Both changes have a price. With less text, a fact may be missing. A smaller model makes more mistakes. So run your test cases again after each change.',
      remember:
        'If the first word comes late, send less text. If the words after it come slowly, take a smaller model file.',
      animation: 'two-kinds-of-waiting',
      questions: [
        {
          id: '45-8',
          type: 'choice',
          question: 'You wait 40 seconds, and then the answer appears quickly. What helps most?',
          right: 'Send only the pages that matter',
          wrong: ['Ask for a much shorter answer', 'Show each word as soon as it’s written'],
          setup: 'A local model answers a question about a contract of 60 pages.',
          why: 'The time goes into reading the pages. Less text is read faster.',
          deeper: [
            'A shorter answer saves time only after the first word. Here, that part is already quick.',
            'Showing each word at once is still a good idea. But it can’t show anything while the model is reading.',
            'To find the right pages, you can search first and send only the best matches. That’s the idea behind RAG.',
          ],
          animation: 'two-kinds-of-waiting',
        },
        {
          id: '45-9',
          type: 'match',
          question: 'What does each change do?',
          pairs: [
            ['Send fewer pages', 'The first word comes earlier'],
            ['Take a smaller model file', 'Each token is written faster'],
            ['Ask for a shorter answer', 'There are fewer tokens to write'],
            ['Ask again about the same text', 'Most of the reading is skipped'],
          ],
          setup: 'You try four changes and measure the time after each one.',
          why: 'Two of them save time for reading, and two for writing.',
          deeper: [
            'Change one thing at a time. If you change the text and the model together, you don’t know which one helped.',
            'Reading is only skipped if the text starts in exactly the same way. So put the long document first and the new question last.',
            'Some big models use only a part of their weights for each token. They need memory for all of them, but write faster than their size suggests.',
          ],
        },
        {
          id: '45-10',
          type: 'type',
          question:
            'Your memory delivers 100 GB per second, and the model file has 10 GB. How many tokens per second are possible at most?',
          accepted: [
            '10',
            'ten',
            '10 tokens',
            'ten tokens',
            '10 tokens per second',
            'about 10',
            '10 per second',
            '10/s',
          ],
          setup: 'For every token, this model reads almost the whole file from memory.',
          why: '100 divided by 10 is 10. In practice, it’s less.',
          deeper: [
            'The estimate shows what you can’t expect. If you need 30 tokens per second, this file is probably too big for this memory.',
            'With half the bits, the file is about half as big. Then the same computer can write almost twice as fast.',
            'You can find the memory’s speed in the data sheet, often under **memory bandwidth**. A graphics card has its own memory with its own speed.',
          ],
        },
        {
          id: '45-11',
          type: 'choice',
          question:
            'On your colleague’s computer, the first word comes as fast as on yours. But the rest is written at half the speed. What’s the most likely reason?',
          right: 'Its memory is slower',
          wrong: ['Its disk is slower', 'Its internet is slower'],
          setup: 'You both use the same model file and send the same text.',
          why: 'Writing depends on how fast the weights come out of memory.',
          deeper: [
            'The disk matters only while the model loads. After that, the weights are in memory.',
            'A local model doesn’t need the internet to write. If the speed changes with your connection, check where the model really runs.',
            'Look up the memory’s speed for both computers. If one is twice as fast, it can write almost twice as many tokens per second.',
          ],
        },
      ],
    },
    {
      id: 433,
      name: 'What really stays at home?',
      summary:
        'A local model keeps your text on your computer only if everything around it does, too. So look for ways out and for open doors.',
      example:
        'You write your diary at home. That doesn’t help much if you read it to someone on the phone, or leave the front door open at night.',
      diagram: 'Cloud model · plan B* · open door · web search',
      steps: [
        'Check the model’s name and the settings. The same program can also offer models that run at a company.',
        'Look at your plan B. If the local model fails, your app may ask a provider without telling you.',
        'Look at the tools. A web search or an add-on can send parts of your text out.',
        'Keep the address closed to others. It often has no password, so everybody who reaches it can use your model.',
        'Turn off the internet and try it. Then check in the settings what the program sends when the internet is on.',
      ],
      useWhen:
        'Do it before the first real letter, contract or health record goes in, and again after each update of the program.',
      avoidWhen:
        'Don’t rely on the word “local” on a web page. And don’t open the address to the internet to use it from your phone. Your own network and a password are safer.',
      cost: 'It’s less comfortable: no silent plan B, no quick access from outside, and sometimes no answer at all. And logs on your own computer still need protection.',
      remember:
        'Local only says where the model runs. Turn off the internet, and see what still works before you use private text.',
      animation: 'ways-out-of-the-house',
      questions: [
        {
          id: '45-12',
          type: 'choice',
          question: 'You turn off the internet, and your “local” app stops answering. What does this tell you?',
          right: 'Some part of it needs the internet',
          wrong: ['The model is too big for the memory', 'The model file is damaged'],
          setup: 'You want to use the app for letters from customers.',
          why: 'Find out which part it is before private text goes in.',
          deeper: [
            'It may be a cloud model that looks like a local one in the list. Its name often has an addition, such as `cloud`.',
            'It can also be something harmless, such as a check for updates. But you should know that, not guess it.',
            'Some programs have a setting that turns off all cloud models. After that, a wrong name gives you an error, not a leak.',
          ],
        },
        {
          id: '45-13',
          type: 'pick',
          question: 'What can send text out of your computer? Pick all that apply.',
          right: ['A plan B that asks a provider', 'A tool that searches the web', 'A cloud model in the same program'],
          wrong: ['A bigger window for text', 'Fewer bits for each weight'],
          setup: 'The main model of your app runs on your own computer.',
          why: 'Three of them ask another computer. The other two only change memory and quality.',
          deeper: [
            'A plan B isn’t bad. Let the app ask you first, or let it use the provider only for text that isn’t private.',
            'A web search sends out the words it looks for. If the model puts a customer’s name into the search, the name has left your computer.',
            'You can also block the connection for the local program in a **firewall**. Then it can’t send anything, even by mistake.',
          ],
          animation: 'ways-out-of-the-house',
        },
        {
          id: '45-14',
          type: 'choice',
          question: 'You want to use the model on your computer from a tablet in the next room. What’s the safest way?',
          right: 'Open it only in your home network, with a password',
          wrong: [
            'Open it to the internet, with an address that’s hard to guess',
            'Open it to your home network, without a password',
          ],
          setup: 'At first, only the computer itself can reach the address.',
          why: 'Only devices in your network can reach it, and only with the password.',
          deeper: [
            'Programs search the whole internet for open addresses, day and night. An address that’s hard to guess is found sooner or later.',
            'Many local programs have no password of their own. Then you put a small server in front of them that asks for one.',
            'If you’re away from home, a **VPN** can connect your phone to your home network. The address stays closed for everybody else.',
          ],
        },
        {
          id: '45-15',
          type: 'true-false',
          question: 'If an app works without internet, it never sends your text anywhere.',
          isTrue: false,
          setup: 'You turned off the internet, and the app still answered.',
          why: 'It may send something as soon as the internet is back.',
          deeper: [
            'The test shows that the app doesn’t **need** the internet. It doesn’t show what the app does when it has a connection.',
            'So look for settings with names such as usage data, crash reports or sync, and read what the maker says about them.',
            'You can also watch the connections. Many systems can show which program talks to which address while you use it.',
          ],
        },
      ],
    },
  ],
};
