// Counts events for a while, to slow down guessing and heavy use.
// The counts live in the server's memory: they reset when the server restarts,
// and a host that runs several copies of the server counts in each separately.

const counters = new Map<string, { count: number; resetAt: number }>();

export function isOverLimit(name: string, max: number) {
  const counter = counters.get(name);
  return counter !== undefined && Date.now() < counter.resetAt && counter.count >= max;
}

export function countOne(name: string, windowMs: number) {
  const now = Date.now();
  // Throw away finished counters, so the list does not keep growing.
  for (const [key, counter] of counters) {
    if (now >= counter.resetAt) counters.delete(key);
  }
  const counter = counters.get(name);
  if (counter) counter.count += 1;
  else counters.set(name, { count: 1, resetAt: now + windowMs });
}
