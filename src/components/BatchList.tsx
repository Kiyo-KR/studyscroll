import type { Batch } from "@/lib/useAiBatches";

type Props = {
  batches: Batch[];
  notice: string; // a problem to show, or ""
  onToggle: (batch: Batch) => void;
  onDelete: (batch: Batch) => void;
  onClose: () => void;
};

export default function BatchList({ batches, notice, onToggle, onDelete, onClose }: Props) {
  return (
    <section
      aria-label="Your batches"
      className="absolute inset-0 overflow-y-auto bg-slate-900 px-4 pb-6 pt-[max(0.75rem,env(safe-area-inset-top))]"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Your batches</h2>
        <button type="button" onClick={onClose} className="min-h-11 px-2 text-slate-300">
          Close
        </button>
      </div>
      <p className="mb-4 text-sm text-slate-400">
        Turn a batch off to hide it from My cards, or delete it for good.
      </p>

      {notice && (
        <p role="alert" className="mb-3 rounded-xl bg-red-500/20 p-3">
          {notice}
        </p>
      )}

      {batches.length === 0 && <p>No batches yet. Tap “Close”, then “Create”.</p>}
      <ul className="space-y-3">
        {/* Newest first */}
        {[...batches].reverse().map((batch) => (
          <li key={batch.id} className="rounded-2xl bg-slate-800 p-4">
            <p className="break-words font-semibold">{batch.name}</p>
            <p className="text-sm text-slate-400">
              {new Date(batch.createdAt).toLocaleString()} · {batch.cards.length} cards
            </p>
            <div className="mt-2 flex items-center justify-between">
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  checked={batch.enabled}
                  onChange={() => onToggle(batch)}
                  className="size-5"
                />
                Show in feed
              </label>
              <button
                type="button"
                onClick={() => onDelete(batch)}
                className="min-h-11 px-2 font-semibold text-red-300"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
