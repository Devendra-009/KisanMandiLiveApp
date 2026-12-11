import { Flame } from "lucide-react";

const crops = ["Wheat", "Soybean", "Rice", "Cotton", "Onion", "Potato"];

export default function TrendingSearches({ onSelect }) {
  return (
    <section className="card mt-6 p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-green-50 text-green-700 dark:bg-green-950/50 dark:text-green-300">
          <Flame size={17} />
        </span>
        <div>
          <h2 className="font-black">Trending crops</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Quickly search popular crops.</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2.5">
        {crops.map((crop) => (
          <button
            key={crop}
            type="button"
            onClick={() => onSelect(crop)}
            className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-200 dark:bg-green-950/60 dark:text-green-300 dark:hover:bg-green-900/70"
          >
            {crop}
          </button>
        ))}
      </div>
    </section>
  );
}
