# StudyScroll

A mobile-first study app: swipe up through full-screen cards, like a social feed.

## Try it
Live app: https://studyscroll.vercel.app

Demo passcode: `STUDY_SCROLL_$%56`

Free demo with usage limits. Don't paste private information.

## Features

- **Two card types:** *Learn* cards (title, short explanation, example) and *Quiz* cards
  (four options, instant feedback).
- **Sample deck:** 10 built-in cards about operating systems. No passcode needed.
- **AI cards:** paste your notes or pick a PDF and get up to 8 cards, made by Google Gemini.
  This needs the app's passcode.
- **Batches:** each set of AI cards can be hidden or deleted.
- **Saved:** bookmark cards and view only those.
- **Progress:** cards seen, quiz score, and your place in each deck.

## How it works

1. The app runs in your browser. Bookmarks, progress and AI cards are saved there
   (**localStorage**, a small storage space inside one browser). There are no accounts and
   no database.
2. A PDF is read inside your browser. The file is not uploaded; only its text is sent when you
   generate.
3. To make cards, the browser sends your notes and the passcode to the app's own server,
   which asks Gemini. The secret Gemini key stays on the server.
4. The server, and then the browser, drop badly formed cards.

Built with Next.js, React, TypeScript, Tailwind CSS and pdfjs, and set up for hosting on Vercel.
The [Project Guide](PROJECT_GUIDE.md) explains everything in detail.

## Setup

You need [Node.js](https://nodejs.org) 22.13 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000 in your browser. The sample cards need nothing else.

### Turn on AI cards

The server needs three **environment variables** (settings kept outside the code).
Copy the example file:

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in:

- `GEMINI_API_KEY`: a key from [Google AI Studio](https://aistudio.google.com/apikey).
- `GEMINI_MODEL`: the ID of a Gemini model your key can use, such as `gemini-3.5-flash-lite`.
- `APP_PASSCODE`: a long, random password you make up. People need it to generate cards.

Git ignores `.env.local`, so it is not uploaded. Stop `npm run dev` (Ctrl+C) and start it
again after editing it. If you put the app online, set the same three variables in your
hosting service's settings.

Then tap **+ Create**, paste notes or pick a PDF, type the passcode and tap **Generate cards**.

### Change the sample cards

Edit `src/data/cards.ts`. Give every card a different `id`. For a quiz,
`correctIndex` is the position of the right answer, counting from 0.

### Check for mistakes

```bash
npm run lint
```

```bash
npm run build
```

## Limitations

- Your notes are sent to Google. On Gemini's free tier, Google may use that text to improve its
  products, so don't include private information.
- AI cards can be wrong. Check them against your notes.
- Cards and progress stay in one browser on one device. Clearing site data deletes them.
- Notes must be 50 to 12,000 characters. PDFs are limited to 10 MB, and only the first 50 pages
  are read.
- Scanned PDFs (pictures of pages) and password-protected PDFs don't work.
- At most 8 cards per batch, and 20 generations per hour for everyone together.
- 5 wrong passcodes from one address, or 50 from everyone, block card making for 15 minutes.
- Those counts are kept in the server's memory, so they are weak: they reset when the server
  restarts, and each running copy counts separately.
- The demo passcode is public on purpose, so it does not keep anyone out. Anyone who reads this
  page can make cards and use up the shared hourly limit.
- There are no automated tests.

## How I built it

I built StudyScroll with AI agents. Claude Code wrote the code, and a second Claude session
reviewed it.

## License

[MIT](LICENSE)
