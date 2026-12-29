import type { Card } from "@/data/cards";

// Never trust data from outside the app. These checks run on what the AI
// sends back, and again on what is loaded from browser storage.

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Returns the trimmed text, or null if it is not text, is empty or is too long.
function text(value: unknown, maxLength: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= maxLength ? trimmed : null;
}

// Returns a clean card, or null if anything about it is wrong.
export function toCard(value: unknown, id: string): Card | null {
  if (!isObject(value)) return null;
  const topic = text(value.topic, 80);
  if (!topic) return null;

  if (value.type === "explanation") {
    const title = text(value.title, 150);
    const body = text(value.body, 1200);
    const example = text(value.example, 800);
    if (!title || !body || !example) return null;
    return { id, type: "explanation", topic, title, body, example };
  }

  if (value.type === "quiz") {
    const question = text(value.question, 400);
    const explanation = text(value.explanation, 900);
    const { options, correctIndex } = value;
    if (!question || !explanation) return null;
    if (!Array.isArray(options) || options.length !== 4) return null;
    const cleanOptions = options.map((option) => text(option, 250)).filter((o) => o !== null);
    // All four must be usable and different from each other.
    if (new Set(cleanOptions.map((o) => o.toLowerCase())).size !== 4) return null;
    if (typeof correctIndex !== "number" || ![0, 1, 2, 3].includes(correctIndex)) return null;
    return { id, type: "quiz", topic, question, options: cleanOptions, correctIndex, explanation };
  }

  return null;
}
