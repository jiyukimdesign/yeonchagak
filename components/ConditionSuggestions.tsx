"use client";

import { CONDITION_SUGGESTIONS, toggleSuggestion } from "@/lib/suggestions";

interface Props {
  condition: string;
  max: number;
  onChange: (next: string) => void;
}

export default function ConditionSuggestions({ condition, max, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {CONDITION_SUGGESTIONS.map((suggestion) => {
        const on = condition.includes(suggestion);
        return (
          <button
            key={suggestion}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(toggleSuggestion(condition, suggestion, max))}
            className={`rounded-full border px-3 py-2 text-xs font-medium transition-colors ${
              on
                ? "border-ink bg-ink text-white"
                : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
            }`}
          >
            {suggestion}
          </button>
        );
      })}
    </div>
  );
}
