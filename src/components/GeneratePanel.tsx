import { useState } from "react";
import type { Card } from "@/data/cards";
import { MAX_NOTES_CHARS, MAX_PDF_PAGES, MIN_NOTES_CHARS } from "@/lib/limits";
import { PdfError, readPdfText } from "@/lib/pdfText";
import { isObject, toCard } from "@/lib/validateCards";

type Props = {
  hidden: boolean; // kept on the page while hidden, so your typing is not lost
  onClose: () => void;
  onCreated: (name: string, cards: Card[]) => void;
};

const REQUEST_TIMEOUT_MS = 65_000;

// Sends the notes to our own server and returns checked cards.
async function requestCards(notes: string, passcode: string) {
  // Give up eventually, so a bad connection cannot leave you waiting forever.
  // (The server gives up on Gemini first, after 55 seconds.)
  const giveUp = new AbortController();
  const timer = setTimeout(() => giveUp.abort(), REQUEST_TIMEOUT_MS);
  let response: Response;
  let data: unknown;
  try {
    response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes, passcode }),
      signal: giveUp.signal,
    });
    data = await response.json().catch(() => null);
    if (giveUp.signal.aborted) throw new Error("timed out");
  } catch {
    throw new Error(
      giveUp.signal.aborted
        ? "This took too long. Your notes are still here. Check your connection and try again."
        : "Could not reach the server. Check your connection and try again.",
    );
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const message = isObject(data) && typeof data.error === "string" ? data.error : null;
    throw new Error(message ?? "Something went wrong on the server. Please try again.");
  }
  const cards =
    isObject(data) && Array.isArray(data.cards)
      ? data.cards.map((card) => toCard(card, "new")).filter((card) => card !== null)
      : [];
  if (cards.length === 0) throw new Error("No usable cards came back. Please try again.");
  return cards;
}

export default function GeneratePanel({ hidden, onClose, onCreated }: Props) {
  const [notes, setNotes] = useState("");
  const [passcode, setPasscode] = useState(""); // deliberately never saved
  const [pdf, setPdf] = useState({ name: "", text: "" }); // the last PDF added
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"" | "pdf" | "cards">("");

  const length = notes.trim().length;
  const tooLong = length > MAX_NOTES_CHARS;

  async function pickPdf(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ""; // lets you pick the same file again
    if (!file) return;
    setBusy("pdf");
    setError("");
    setInfo("");
    try {
      const result = await readPdfText(file);
      // Add the PDF after anything already typed, never in place of it.
      const typed = notes.trim();
      const before = typed ? `${typed}\n\n` : "";
      const added = result.text.slice(0, Math.max(0, MAX_NOTES_CHARS - before.length));
      if (!added) {
        setError("Your notes are already at the limit. Shorten them to add a PDF.");
      } else {
        setNotes(before + added);
        setPdf({ name: file.name, text: added });
        setInfo(
          result.trimmed || added.length < result.text.length
            ? `Only the first part of the PDF was added (limit: ${MAX_NOTES_CHARS.toLocaleString()} characters, ${MAX_PDF_PAGES} pages). You can edit it below.`
            : "PDF text added below. You can edit it.",
        );
      }
    } catch (problem) {
      setError(problem instanceof PdfError ? problem.message : "Could not read that PDF.");
    }
    setBusy("");
  }

  async function generate(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setInfo("");
    if (length < MIN_NOTES_CHARS) {
      return setError(`Add more notes (at least ${MIN_NOTES_CHARS} characters).`);
    }
    if (tooLong) return setError("Your notes are too long. Please shorten them.");
    if (!passcode) return setError("Enter the passcode.");

    setBusy("cards");
    try {
      const cards = await requestCards(notes, passcode);
      // Use the PDF's name only if its text is still in the notes.
      const fromPdf =
        pdf.text !== "" &&
        (notes.includes(pdf.text.slice(0, 60)) || notes.includes(pdf.text.slice(-60)));
      const name = fromPdf ? pdf.name : notes.trim().replace(/\s+/g, " ").slice(0, 40);
      setNotes("");
      setPdf({ name: "", text: "" });
      onCreated(name, cards);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Something went wrong.");
    }
    setBusy("");
  }

  return (
    <section
      aria-label="Create AI cards"
      hidden={hidden}
      className="absolute inset-0 overflow-y-auto bg-slate-900 px-4 pb-6 pt-[max(0.75rem,env(safe-area-inset-top))]"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Create AI cards</h2>
        <button
          type="button"
          onClick={onClose}
          disabled={busy === "cards"}
          className="min-h-11 px-2 text-slate-300 disabled:opacity-40"
        >
          Close
        </button>
      </div>
      <p className="mb-4 text-sm text-slate-400">
        Your notes are sent to Google’s Gemini AI. On the free tier, Google may use that text to
        improve its products. Don’t include private information. AI cards can be wrong, so check
        them.
      </p>

      <form onSubmit={generate} className="space-y-4">
        <label className="block">
          <span className="text-sm font-semibold">Add a PDF (optional)</span>
          <input
            type="file"
            accept="application/pdf,.pdf"
            disabled={busy !== ""}
            onChange={(event) => pickPdf(event.target)}
            className="mt-1 block w-full text-sm file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:text-slate-100"
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold">Your notes</span>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            readOnly={busy !== ""}
            rows={9}
            placeholder="Paste your notes here"
            className="mt-1 block w-full rounded-xl border border-white/20 bg-white/5 p-3 text-base"
          />
          <span className={`text-xs ${tooLong ? "text-red-300" : "text-slate-400"}`}>
            {length.toLocaleString()} of {MAX_NOTES_CHARS.toLocaleString()} characters
          </span>
        </label>

        <label className="block">
          <span className="text-sm font-semibold">Passcode</span>
          <input
            type="password"
            value={passcode}
            onChange={(event) => setPasscode(event.target.value)}
            autoComplete="off"
            className="mt-1 block min-h-11 w-full rounded-xl border border-white/20 bg-white/5 px-3 text-base"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-xl border border-red-400 bg-red-500/20 p-3">
            {error}
          </p>
        )}
        <p role="status" className="text-sm text-sky-300">
          {busy === "pdf" && "Reading your PDF…"}
          {busy === "cards" && "Making your cards. This can take up to a minute…"}
          {busy === "" && info}
        </p>

        <button
          type="submit"
          disabled={busy !== ""}
          className="min-h-12 w-full rounded-full bg-sky-400 font-semibold text-slate-900 disabled:opacity-50"
        >
          {busy === "cards" ? "Generating…" : "Generate cards"}
        </button>
      </form>
    </section>
  );
}
