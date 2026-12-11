import { Clock3, X } from "lucide-react";

export default function RecentSearches({ searches, onSelect, onClear }) {
  if (!searches.length) return null;

  return (
    <section className="card mt-6 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Clock3 size={17} />
          </span>
          <div>
            <h2 className="font-black">Recent searches</h2>
            <p className="text-xs text-slate-500">Only searches you intentionally submitted are saved.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <X size={14} /> Clear
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2.5">
        {searches.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onSelect(item)}
            className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-green-200 hover:bg-green-50 hover:text-green-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-green-800 dark:hover:bg-green-950/50 dark:hover:text-green-300"
          >
            {item}
          </button>
        ))}
      </div>
    </section>
  );
}
