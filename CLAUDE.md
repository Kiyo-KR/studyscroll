# StudyScroll project rules

StudyScroll is a mobile-first study app: you swipe vertically through full-screen cards.
The owner is new to coding.

## Rules
1. Explain every change in plain English, and define new terms.
2. Never put secret keys, passwords or tokens in code, and never commit them.
3. Mobile-first: design for a phone screen first.
4. Version 1 has no AI, accounts or database. Ask before adding them.
5. Ask before adding a new library or making a big change.
6. Keep code simple and readable.
7. Run `npm run lint` and `npm run build` before saying something works.

## Where things are
- `src/data/cards.ts`: the text of the study cards
- `src/components/`: what you see on screen
- `src/lib/useStudyState.ts`: bookmarks and progress, saved in the browser (localStorage)

## Next.js notes
@AGENTS.md
