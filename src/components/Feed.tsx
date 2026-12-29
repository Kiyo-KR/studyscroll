"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import ExplanationCard from "@/components/ExplanationCard";
import QuizCard from "@/components/QuizCard";
import { cards } from "@/data/cards";
import {
  answerQuiz,
  resetStudyState,
  toggleBookmark,
  useStudyState,
  visitCard,
} from "@/lib/useStudyState";

export default function Feed() {
  const study = useStudyState();
  const [savedOnly, setSavedOnly] = useState(false);
  const [resetCount, setResetCount] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);

  const ready = study !== null;
  const visibleCards = savedOnly
    ? cards.filter((card) => study?.bookmarks.includes(card.id))
    : cards;
  const visibleIds = visibleCards.map((card) => card.id).join();

  // Jump to the right place when the app opens or you switch views.
  // (It deliberately does not run again each time your position changes.)
  const currentId = useRef("");
  useLayoutEffect(() => {
    currentId.current = study?.currentId ?? "";
  });
  useLayoutEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const target = savedOnly
      ? null
      : box.querySelector<HTMLElement>(`[data-id="${CSS.escape(currentId.current)}"]`);
    box.scrollTop = target?.offsetTop ?? 0;
  }, [ready, savedOnly, resetCount]);

  // Watch which card is on screen, to track progress.
  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.id;
          if (entry.isIntersecting && id) visitCard(id, !savedOnly);
        }
      },
      { root: box, threshold: 0.6 },
    );
    box.querySelectorAll("[data-id]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ready, savedOnly, visibleIds, resetCount]);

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

  return (
    <main className="mx-auto flex h-dvh max-w-md flex-col">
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
        <progress
          aria-label="Cards seen"
          value={seenCount}
          max={cards.length}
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
            No saved cards yet. Tap “Saved ({study.bookmarks.length})” to go back, then bookmark a
            card.
          </p>
        )}
        {visibleCards.map((card) => {
          const saved = study.bookmarks.includes(card.id);
          return (
            <section key={card.id} data-id={card.id} className="h-full snap-start snap-always p-3">
              <article className="flex h-full flex-col overflow-y-auto rounded-3xl bg-slate-800 p-5">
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
    </main>
  );
}
