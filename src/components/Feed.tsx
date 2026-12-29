"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import BatchList from "@/components/BatchList";
import ExplanationCard from "@/components/ExplanationCard";
import GeneratePanel from "@/components/GeneratePanel";
import QuizCard from "@/components/QuizCard";
import { cards as sampleCards, type Card } from "@/data/cards";
import {
  addBatch,
  deleteBatch,
  setBatchEnabled,
  useAiBatches,
  useDamagedBatches,
  type Batch,
} from "@/lib/useAiBatches";
import {
  answerQuiz,
  removeCards,
  resetStudyState,
  toggleBookmark,
  useStudyState,
  visitCard,
} from "@/lib/useStudyState";

export default function Feed() {
  const study = useStudyState();
  const batches = useAiBatches();
  const damaged = useDamagedBatches();
  const [deck, setDeck] = useState<"sample" | "mine">("sample");
  const [panel, setPanel] = useState<"create" | "batches" | null>(null);
  const [notice, setNotice] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [resetCount, setResetCount] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const jumpTo = useRef(""); // a card to show next, such as the first of a new batch

  const ready = study !== null;
  const mine = deck === "mine";
  const cards: Card[] = mine
    ? batches.filter((batch) => batch.enabled).flatMap((batch) => batch.cards)
    : sampleCards;
  const visibleCards = savedOnly
    ? cards.filter((card) => study?.bookmarks.includes(card.id))
    : cards;
  const visibleIds = visibleCards.map((card) => card.id).join();
  const place = mine ? "myCurrentId" : "currentId";

  // Jump to the right place when the app opens or you switch views.
  // (It deliberately does not run again each time your position changes.)
  const currentId = useRef("");
  useLayoutEffect(() => {
    currentId.current = study?.[place] ?? "";
  });
  useLayoutEffect(() => {
    const box = scroller.current;
    if (!box || panel) return;
    const id = jumpTo.current || (savedOnly ? "" : currentId.current);
    jumpTo.current = "";
    const target = box.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`);
    box.scrollTop = target?.offsetTop ?? 0;
  }, [ready, deck, savedOnly, resetCount, panel]);

  // Watch which card is on screen, to track progress.
  useEffect(() => {
    const box = scroller.current;
    if (!box || panel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.id;
          if (entry.isIntersecting && id) visitCard(id, savedOnly ? null : place);
        }
      },
      { root: box, threshold: 0.6 },
    );
    box.querySelectorAll("[data-id]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ready, place, savedOnly, visibleIds, resetCount, panel]);

  if (!study) {
    return <p className="flex h-dvh items-center justify-center">Loading…</p>;
  }

  const seenCount = cards.filter((card) => study.seen.includes(card.id)).length;
  const answeredQuizzes = cards.filter(
    (card) => card.type === "quiz" && card.id in study.answers,
  );
  const correctCount = answeredQuizzes.filter(
    (card) => card.type === "quiz" && study.answers[card.id] === card.correctIndex,
  ).length;

  function reset() {
    if (!window.confirm("Erase your progress and bookmarks?")) return;
    resetStudyState();
    setSavedOnly(false);
    setResetCount((n) => n + 1);
  }

  function created(name: string, newCards: Card[]) {
    const { batch, saved } = addBatch(name, newCards);
    setNotice(saved ? "" : "Your browser could not save these cards. They will be lost on reload.");
    jumpTo.current = batch.cards[0].id;
    setSavedOnly(false);
    setDeck("mine");
    setPanel(null);
  }

  function toggle(batch: Batch) {
    const saved = setBatchEnabled(batch.id, !batch.enabled);
    setNotice(saved ? "" : "Your browser could not save that change.");
  }

  function remove(batch: Batch) {
    if (!window.confirm(`Delete “${batch.name}” and its ${batch.cards.length} cards?`)) return;
    if (!deleteBatch(batch.id)) {
      setNotice("Your browser could not delete that batch, so nothing was changed.");
      return;
    }
    removeCards(batch.cards.map((card) => card.id));
    setNotice("");
  }

  return (
    <main className="relative mx-auto flex h-dvh max-w-md flex-col">
      {/* "inert" stops taps and the keyboard reaching the feed while a panel covers it. */}
      <div inert={panel !== null} className="flex min-h-0 flex-1 flex-col">
        <header className="space-y-2 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-lg font-bold">StudyScroll</h1>
            <div className="flex gap-2 text-sm">
              <button
                type="button"
                aria-pressed={savedOnly}
                onClick={() => setSavedOnly(!savedOnly)}
                className={`min-h-11 rounded-full border px-4 ${
                  savedOnly ? "border-amber-300 bg-amber-300 text-slate-900" : "border-white/30"
                }`}
              >
                Saved ({study.bookmarks.length})
              </button>
              <button type="button" onClick={reset} className="min-h-11 px-2 text-slate-400">
                Reset
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-sm">
            <div className="flex rounded-full bg-white/10 p-1">
              {(["sample", "mine"] as const).map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={deck === name}
                  onClick={() => setDeck(name)}
                  className={`min-h-11 whitespace-nowrap rounded-full px-2.5 ${
                    deck === name ? "bg-sky-400 font-semibold text-slate-900" : ""
                  }`}
                >
                  {name === "sample" ? "Sample" : "My cards"}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setPanel("batches")}
                className="min-h-11 whitespace-nowrap rounded-full border border-white/30 px-2.5"
              >
                Batches
              </button>
              <button
                type="button"
                onClick={() => setPanel("create")}
                className="min-h-11 whitespace-nowrap rounded-full border border-sky-400 px-2.5 font-semibold text-sky-300"
              >
                + Create
              </button>
            </div>
          </div>
          {damaged && (
          <p role="alert" className="rounded-xl bg-amber-500/20 p-2 text-sm">
            Some saved AI cards could not be read. The old data will be backed up before anything
            replaces it.
          </p>
        )}
        {notice && (
            <p role="alert" className="rounded-xl bg-red-500/20 p-2 text-sm">
              {notice}
            </p>
          )}
          <progress
            aria-label="Cards seen"
            value={seenCount}
            max={cards.length || 1}
            className="block h-1.5 w-full appearance-none overflow-hidden rounded-full bg-white/10 [&::-moz-progress-bar]:bg-sky-400 [&::-webkit-progress-bar]:bg-white/10 [&::-webkit-progress-value]:bg-sky-400"
          />
          <p className="text-xs text-slate-400">
            Seen {seenCount} of {cards.length} ·{" "}
            {answeredQuizzes.length === 0
              ? "No quizzes answered yet"
              : `Quiz score: ${correctCount} of ${answeredQuizzes.length} correct`}
          </p>
        </header>

        <div
          ref={scroller}
          className="relative min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain"
        >
          {visibleCards.length === 0 && (
            <p className="flex h-full items-center justify-center px-8 text-center text-slate-300">
              {savedOnly
                ? "No saved cards in this deck. Tap “Saved” to go back, then bookmark a card."
                : batches.length === 0
                  ? "No AI cards yet. Tap “+ Create” to turn your notes into cards."
                  : "All your batches are turned off. Tap “Batches” to turn one on."}
            </p>
          )}
          {visibleCards.map((card) => {
            const saved = study.bookmarks.includes(card.id);
            return (
              <section key={card.id} data-id={card.id} className="h-full snap-start snap-always p-3">
                <article className="flex h-full flex-col overflow-y-auto break-words rounded-3xl bg-slate-800 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold uppercase tracking-wide text-sky-300">
                      {card.topic} · {card.type === "quiz" ? "Quiz" : "Learn"}
                    </p>
                    <button
                      type="button"
                      aria-pressed={saved}
                      onClick={() => toggleBookmark(card.id)}
                      className="min-h-11 px-2 text-sm font-semibold text-amber-300"
                    >
                      {saved ? "★ Saved" : "☆ Save"}
                    </button>
                  </div>
                  {mine && (
                    <p className="self-start rounded-full border border-amber-300/60 px-3 py-1 text-xs text-amber-200">
                      AI-made · may be wrong
                    </p>
                  )}
                  <div className="my-auto flex flex-col gap-3 py-2">
                    {card.type === "quiz" ? (
                      <QuizCard
                        card={card}
                        answer={study.answers[card.id]}
                        onAnswer={(choice) => answerQuiz(card.id, choice)}
                      />
                    ) : (
                      <ExplanationCard card={card} />
                    )}
                  </div>
                </article>
              </section>
            );
          })}
        </div>
      </div>

      <GeneratePanel hidden={panel !== "create"} onClose={() => setPanel(null)} onCreated={created} />
      {panel === "batches" && (
        <BatchList
          batches={batches}
          notice={notice}
          onToggle={toggle}
          onDelete={remove}
          onClose={() => setPanel(null)}
        />
      )}
    </main>
  );
}
