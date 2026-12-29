# studyscroll

A mobile-first study app: swipe up through full-screen cards about operating systems.
Cards are explanations or multiple-choice quizzes. You can bookmark cards, and your
progress is saved in your browser.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000 in your browser.

## Make your own cards with AI

The sample cards need no setup. To generate cards, the server needs three **environment
variables** (settings kept outside the code). Copy the example file:

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in:

- `GEMINI_API_KEY`: a key from [Google AI Studio](https://aistudio.google.com/apikey).
- `GEMINI_MODEL`: the name of a Gemini model your key can use (AI Studio lists them).
- `APP_PASSCODE`: a long password you make up. People need it to generate cards.

Git ignores `.env.local`, so it is not uploaded. Stop `npm run dev` (Ctrl+C) and start it
again after editing it. If you put the app online, set the same three variables in your
hosting service's settings.

Then tap **+ Create**, paste notes or pick a PDF, type the passcode and tap **Generate cards**.

Good to know:

- Your notes are sent to Google. Check Google's terms and don't paste private information.
- AI cards can be wrong. Check them against your notes.
- Cards are saved only in the browser you made them in. Clearing site data deletes them.
- Guessing is slowed down: 5 wrong passcodes from one address (or 50 from everyone) block
  further tries for 15 minutes, which can also block you. Card making stops at 20 per hour.
- Those limits are kept in the server's memory, so they are weaker online: hosts such as
  Vercel restart the server and may run several copies, each counting separately. Use a long
  random passcode, set a spending limit with Google, and consider a rate limit rule in your
  host's firewall settings.
- A PDF is added after anything you already typed.
- Limits: 12,000 characters, PDFs up to 10 MB and 50 pages, up to 8 cards per batch.
- Scanned PDFs (pictures of pages) have no text to read.

## Change the cards

Edit `src/data/cards.ts`. Give every card a different `id`. For a quiz,
`correctIndex` is the position of the right answer, counting from 0.

## Check for mistakes

```bash
npm run lint
```

```bash
npm run build
```


TEST 123
