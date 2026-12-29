# StudyScroll project rules

StudyScroll is a mobile-first study app: you swipe vertically through full-screen cards.
The owner is new to coding.

## Rules
1. Explain every change in plain English, and define new terms.
2. Never put secret keys, passwords or tokens in code, and never commit them.
   One exception: the demo passcode in `README.md` is public on purpose. Keep it there.
3. Mobile-first: design for a phone screen first.
4. AI card generation (Gemini) is approved. No accounts or database yet. Ask before adding them.
5. Ask before adding a new library or making a big change.
6. Keep code simple and readable.
7. Run `npm run lint` and `npm run build` before saying something works.
8. Read `PROJECT_GUIDE.md` before making changes, and update it afterwards.

## Where things are
- `src/data/cards.ts`: the text of the study cards
- `src/components/`: what you see on screen
- `src/lib/useStudyState.ts`: bookmarks and progress, saved in the browser (localStorage)
- `src/lib/useAiBatches.ts`: AI-made cards, saved in the browser
- `src/app/api/generate/route.ts`: server code that calls Gemini (the only place the key is used)
- `.claude/skills/study-cards/SKILL.md`: rules for writing good study cards
- `PROJECT_GUIDE.md`: how the whole app works and how to change it

## Next.js notes
@AGENTS.md
