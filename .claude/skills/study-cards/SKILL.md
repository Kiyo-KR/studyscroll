---
name: study-cards
description: Rules for writing good study cards in StudyScroll. Use when writing or reviewing sample cards in src/data/cards.ts, or when changing the Gemini instructions in src/app/api/generate/route.ts.
---

# Good study cards

A card fills one phone screen. A student should learn or check one thing with it.

## All cards

- One idea per card.
- Use only facts from the source material. Never add facts from memory.
- Write in the source's language, in simple words. Explain any term the student may not know.
- Cover the most important ideas, spread across the whole source, with no repeats.
- Make fewer cards rather than padding with trivia.
- Each card makes sense on its own. Never write "according to the notes" or "as mentioned above".
- Plain text only, no Markdown.

## Explanation (Learn) cards

- The title names the idea.
- The body says what it is and why it matters, in two or three short sentences.
- The example makes the idea concrete and adds no new facts. The app already prints
  "Example:" in front of it, so don't write that word.

## Quiz cards

- Test understanding (why, how, which case), not copied wording or tiny details.
- Test ideas the explanation cards teach, in the same order. The app shows them in turns:
  Learn, Quiz, Learn, Quiz.
- Exactly 4 different options, with only one that is clearly correct.
- Wrong options are believable mistakes a student might make, not jokes.
- Keep options alike in length and style, so the right one does not stand out.
- No "all of the above", "none of the above" or trick wording.
- Vary which position holds the right answer.
- The explanation says why the answer is right. The app already prints "Correct!" or
  "Not quite." in front of it, so don't start with either.
- Never refer to an option by letter or position.

## Length

| Text | Keep under |
|---|---|
| Topic | 40 characters |
| Title, question | 120 characters |
| Option | 100 characters |
| Body, example, explanation | 400 characters |

`src/lib/validateCards.ts` drops AI cards that are far over these (its limits are higher).

## Where these rules are used

- Sample cards: `src/data/cards.ts`. Give every card a different `id`.
- AI cards: the running app never reads this file. Gemini only sees `INSTRUCTIONS` in
  `src/app/api/generate/route.ts`, so when you change a rule here, change it there too.
