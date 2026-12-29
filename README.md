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
