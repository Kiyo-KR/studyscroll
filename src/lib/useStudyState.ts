import { useSyncExternalStore } from "react";

export type StudyState = {
  bookmarks: string[]; // ids of saved cards
  seen: string[]; // ids of cards you have viewed
  answers: Record<string, number>; // quiz card id -> the option you picked
  currentId: string; // where you were in the sample deck, so we can take you back
  myCurrentId: string; // the same, for your AI cards
};

const STORAGE_KEY = "studyscroll-v1";
const emptyState: StudyState = { bookmarks: [], seen: [], answers: {}, currentId: "", myCurrentId: "" };

let state: StudyState | null = null;
let unsaved = false; // true if the browser refused the last save
const listeners = new Set<() => void>();

function load(): StudyState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return {
      bookmarks: Array.isArray(saved.bookmarks) ? saved.bookmarks : [],
      seen: Array.isArray(saved.seen) ? saved.seen : [],
      answers: typeof saved.answers === "object" && saved.answers ? saved.answers : {},
      currentId: typeof saved.currentId === "string" ? saved.currentId : "",
      myCurrentId: typeof saved.myCurrentId === "string" ? saved.myCurrentId : "",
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

// The browser sends this when a different tab saves something.
function onOtherTab(event: StorageEvent) {
  if (unsaved || (event.key !== STORAGE_KEY && event.key !== null)) return;
  state = load();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onOtherTab);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onOtherTab);
  };
}

function update(change: (old: StudyState) => StudyState) {
  // Start from what is saved now, so another tab's changes are not overwritten.
  const old = unsaved ? getSnapshot() : load();
  const next = change(old);
  if (next === old) return;
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    unsaved = false;
  } catch {
    unsaved = true;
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

// `place` says which deck's position to remember (none while viewing saved cards).
export function visitCard(id: string, place: "currentId" | "myCurrentId" | null) {
  update((s) => {
    const isNew = !s.seen.includes(id);
    const moved = place !== null && s[place] !== id;
    if (!isNew && !moved) return s;
    const next = { ...s, seen: isNew ? [...s.seen, id] : s.seen };
    if (moved) next[place] = id;
    return next;
  });
}

// Forget bookmarks and progress for cards that have been deleted.
export function removeCards(ids: string[]) {
  update((s) => ({
    ...s,
    bookmarks: s.bookmarks.filter((id) => !ids.includes(id)),
    seen: s.seen.filter((id) => !ids.includes(id)),
    answers: Object.fromEntries(Object.entries(s.answers).filter(([id]) => !ids.includes(id))),
  }));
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
