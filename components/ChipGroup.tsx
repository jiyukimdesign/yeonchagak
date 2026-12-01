"use client";

interface Props {
  options: readonly string[];
  selected: readonly string[];
  onToggle: (option: string) => void;
}

export default function ChipGroup({ options, selected, onToggle }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const on = selected.includes(option);
        return (
          <button
            key={option}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(option)}
            className={`rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${
              on
                ? "border-ink bg-ink text-white"
                : "border-gray-300 bg-white text-ink hover:border-gray-400"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
