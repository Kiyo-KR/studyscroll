// AI-made cards, grouped into batches and saved in the browser (localStorage).
import { useSyncExternalStore } from "react";
import type { Card } from "@/data/cards";
import { isObject, toCard } from "@/lib/validateCards";

export type Batch = {
  id: string;
  name: string;
  createdAt: number; // milliseconds since 1970
  enabled: boolean; // false means "hidden from the feed"
  cards: Card[];
};

const STORAGE_KEY = "studyscroll-ai-v1";
const noBatches: Batch[] = [];

let batches: Batch[] | null = null;
const listeners = new Set<() => void>();

function load(): Batch[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(saved)) return noBatches;
    return saved.flatMap((batch) => {
      if (!isObject(batch) || typeof batch.id !== "string" || !Array.isArray(batch.cards)) {
        return [];
      }
      const cards = batch.cards
        .map((card) => (isObject(card) && typeof card.id === "string" ? toCard(card, card.id) : null))
        .filter((card) => card !== null);
      if (cards.length === 0) return [];
      return [
        {
          id: batch.id,
          name: typeof batch.name === "string" ? batch.name : "Untitled",
          createdAt: typeof batch.createdAt === "number" ? batch.createdAt : 0,
          enabled: batch.enabled !== false,
          cards,
        },
      ];
    });
  } catch {
    return noBatches;
  }
}

function getSnapshot() {
  batches ??= load();
  return batches;
}

function getServerSnapshot() {
  return noBatches;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Returns false if the browser could not save (storage full or blocked).
function store(next: Batch[]) {
  batches = next;
  let saved = true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    saved = false;
  }
  listeners.forEach((listener) => listener());
  return saved;
}

export function addBatch(name: string, newCards: Card[]) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const cards = newCards.map((card, index) => ({ ...card, id: `ai-${id}-${index}` }));
  const batch: Batch = { id, name, createdAt: Date.now(), enabled: true, cards };
  const saved = store([...getSnapshot(), batch]);
  return { batch, saved };
}

export function setBatchEnabled(id: string, enabled: boolean) {
  return store(getSnapshot().map((b) => (b.id === id ? { ...b, enabled } : b)));
}

export function deleteBatch(id: string) {
  return store(getSnapshot().filter((b) => b.id !== id));
}

export function useAiBatches() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
