"use client";

interface Props {
  selected: readonly number[];
  onToggle: (month: number) => void;
}

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

export default function MonthToggle({ selected, onToggle }: Props) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {MONTHS.map((month) => {
        const on = selected.includes(month);
        return (
          <button
            key={month}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(month)}
            className={`num rounded-control border py-3 text-sm font-medium transition-colors ${
              on
                ? "border-accent bg-accent text-white"
                : "border-gray-300 bg-white text-ink hover:border-gray-400"
            }`}
          >
            {month}월
          </button>
        );
      })}
    </div>
  );
}
