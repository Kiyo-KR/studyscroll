import { useSyncExternalStore } from "react";

export type StudyState = {
  bookmarks: string[]; // ids of saved cards
  seen: string[]; // ids of cards you have viewed
  answers: Record<string, number>; // quiz card id -> the option you picked
  currentId: string; // where you were, so we can take you back
};

const STORAGE_KEY = "studyscroll-v1";
const emptyState: StudyState = { bookmarks: [], seen: [], answers: {}, currentId: "" };

let state: StudyState | null = null;
const listeners = new Set<() => void>();

function load(): StudyState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return {
      bookmarks: Array.isArray(saved.bookmarks) ? saved.bookmarks : [],
      seen: Array.isArray(saved.seen) ? saved.seen : [],
      answers: typeof saved.answers === "object" && saved.answers ? saved.answers : {},
      currentId: typeof saved.currentId === "string" ? saved.currentId : "",
    };
  } catch {
    // Storage is blocked or the saved text is damaged: start fresh.
    return emptyState;
  }
}

function getSnapshot() {
  state ??= load();
  return state;
}

// The server has no browser storage, so it has no state to show.
function getServerSnapshot() {
  return null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function update(change: (old: StudyState) => StudyState) {
  const old = getSnapshot();
  const next = change(old);
  if (next === old) return;
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Saving failed (for example, storage is full). The app still works.
  }
  listeners.forEach((listener) => listener());
}

export function toggleBookmark(id: string) {
  update((s) => ({
    ...s,
    bookmarks: s.bookmarks.includes(id)
      ? s.bookmarks.filter((b) => b !== id)
      : [...s.bookmarks, id],
  }));
}

export function visitCard(id: string, rememberPosition: boolean) {
  update((s) => {
    const isNew = !s.seen.includes(id);
    const moved = rememberPosition && s.currentId !== id;
    if (!isNew && !moved) return s;
    return {
      ...s,
      seen: isNew ? [...s.seen, id] : s.seen,
      currentId: moved ? id : s.currentId,
    };
  });
}

export function answerQuiz(id: string, choice: number) {
  // Only the first answer counts.
  update((s) => (id in s.answers ? s : { ...s, answers: { ...s.answers, [id]: choice } }));
}

export function resetStudyState() {
  update(() => emptyState);
}

export function useStudyState() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
