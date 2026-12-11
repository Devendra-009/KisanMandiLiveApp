const tabs = [
  ["all", "All"],
  ["farmer", "Farmers"],
  ["crop", "Crops"],
  ["mandi", "Mandis"],
];

export default function SearchTabs({ active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map(([value, label]) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          className={`rounded-full px-4 py-2 text-sm font-bold transition ${
            active === value
              ? "bg-green-600 text-white shadow-sm"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
