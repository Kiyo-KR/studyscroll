import type { ExplanationCardData } from "@/data/cards";

export default function ExplanationCard({ card }: { card: ExplanationCardData }) {
  return (
    <>
      <h2 className="text-3xl font-bold leading-tight">{card.title}</h2>
      <p className="text-lg leading-relaxed text-slate-200">{card.body}</p>
      <p className="rounded-xl bg-white/10 p-4 text-base leading-relaxed">
        <span className="font-semibold text-sky-300">Example: </span>
        {card.example}
      </p>
    </>
  );
}
