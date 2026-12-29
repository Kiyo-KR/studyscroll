import { useRef } from "react";
import type { QuizCardData } from "@/data/cards";

type Props = {
  card: QuizCardData;
  answer: number | undefined; // undefined means not answered yet
  onAnswer: (choice: number) => void;
};

export default function QuizCard({ card, answer, onAnswer }: Props) {
  const answered = answer !== undefined;
  const justAnswered = useRef(false);

  // On small screens the explanation can be below the edge, so scroll to it.
  function showExplanation(element: HTMLParagraphElement | null) {
    if (element && justAnswered.current) {
      justAnswered.current = false;
      element.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  return (
    <>
      <h2 className="text-xl font-bold leading-snug">{card.question}</h2>
      <div className="flex flex-col gap-2">
        {card.options.map((option, index) => {
          let style = "border-white/20 bg-white/5";
          let mark = "";
          if (answered && index === card.correctIndex) {
            style = "border-green-400 bg-green-500/20";
            mark = "✓ Correct answer";
          } else if (answered && index === answer) {
            style = "border-red-400 bg-red-500/20";
            mark = "✗ Your answer";
          }

          return (
            <button
              key={option}
              type="button"
              disabled={answered}
              onClick={() => {
                justAnswered.current = true;
                onAnswer(index);
              }}
              className={`min-h-12 rounded-xl border-2 px-4 py-2 text-left text-base ${style}`}
            >
              {option}
              {mark && <span className="block text-sm font-semibold">{mark}</span>}
            </button>
          );
        })}
      </div>
      <div role="status">
        {answered && (
          <p ref={showExplanation} className="rounded-xl bg-white/10 p-4 leading-relaxed">
            <span className="font-semibold">
              {answer === card.correctIndex ? "Correct! " : "Not quite. "}
            </span>
            {card.explanation}
          </p>
        )}
      </div>
    </>
  );
}
