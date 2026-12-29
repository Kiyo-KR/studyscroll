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
const BACKUP_KEY = "studyscroll-ai-v1-damaged";
const noBatches: Batch[] = [];

let batches: Batch[] | null = null; // what is on screen
let unsaved: Batch[] = []; // new batches the browser could not save
let damaged = false; // true once saved data could not be fully read
const listeners = new Set<() => void>();

// Turns saved text into batches. `complete` is false if anything had to be left out.
function parse(raw: string | null) {
  let complete = true;
  let saved: unknown;
  try {
    saved = JSON.parse(raw ?? "[]");
  } catch {
    return { list: noBatches, complete: false };
  }
  if (!Array.isArray(saved)) return { list: noBatches, complete: false };

  const list = saved.flatMap((batch) => {
    if (!isObject(batch) || typeof batch.id !== "string" || !Array.isArray(batch.cards)) {
      complete = false;
      return [];
    }
    const cards = batch.cards
      .map((card) => (isObject(card) && typeof card.id === "string" ? toCard(card, card.id) : null))
      .filter((card) => card !== null);
    if (cards.length !== batch.cards.length) complete = false;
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
  return { list, complete };
}

// Always reads storage afresh, because another tab may have changed it.
function readStored() {
  try {
    const { list, complete } = parse(localStorage.getItem(STORAGE_KEY));
    if (!complete) damaged = true;
    return list;
  } catch {
    return noBatches; // storage is blocked
  }
}

// Returns false if the browser could not save (storage full or blocked).
function write(next: Batch[]) {
  try {
    const old = localStorage.getItem(STORAGE_KEY);
    // Never replace data we could not read without keeping a copy of it first.
    if (old !== null && !parse(old).complete) {
      const taken = localStorage.getItem(BACKUP_KEY);
      const key = taken === null || taken === old ? BACKUP_KEY : `${BACKUP_KEY}-${Date.now()}`;
      localStorage.setItem(key, old);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

function show(next: Batch[]) {
  batches = next;
  listeners.forEach((listener) => listener());
}

// Applies a change to the newest saved list. Returns false if it could not be saved.
function save(change: (list: Batch[]) => Batch[]) {
  const stored = readStored();
  const everything = change([...stored, ...unsaved]);
  if (write(everything)) {
    unsaved = [];
    show(everything);
    return true;
  }
  // Perhaps only the unsaved batches do not fit. Try without them.
  const smaller = change(stored);
  if (write(smaller)) {
    unsaved = change(unsaved);
    show([...smaller, ...unsaved]);
    return true;
  }
  return false;
}

function getSnapshot() {
  batches ??= readStored();
  return batches;
}

function getServerSnapshot() {
  return noBatches;
}

function getDamaged() {
  getSnapshot(); // make sure storage has been read
  return damaged;
}

// The browser sends this when a different tab saves something.
function onOtherTab(event: StorageEvent) {
  if (event.key === STORAGE_KEY || event.key === null) show([...readStored(), ...unsaved]);
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onOtherTab);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onOtherTab);
  };
}

export function addBatch(name: string, newCards: Card[]) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const cards = newCards.map((card, index) => ({ ...card, id: `ai-${id}-${index}` }));
  const batch: Batch = { id, name, createdAt: Date.now(), enabled: true, cards };
  const saved = save((list) => [...list, batch]);
  if (!saved) {
    unsaved = [...unsaved, batch];
    show([...readStored(), ...unsaved]); // usable until the page is reloaded
  }
  return { batch, saved };
}

export function setBatchEnabled(id: string, enabled: boolean) {
  return save((list) => list.map((b) => (b.id === id ? { ...b, enabled } : b)));
}

export function deleteBatch(id: string) {
  const without = (list: Batch[]) => list.filter((b) => b.id !== id);
  const neverSaved = unsaved.some((b) => b.id === id);
  if (save(without)) return true;
  if (!neverSaved) return false; // keep it: it would come back on reload anyway
  unsaved = without(unsaved);
  show([...readStored(), ...unsaved]);
  return true;
}

export function useAiBatches() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useDamagedBatches() {
  return useSyncExternalStore(subscribe, getDamaged, () => false);
}
