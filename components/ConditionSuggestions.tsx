"use client";

import { CONDITION_SUGGESTIONS, toggleSuggestion } from "@/lib/suggestions";
import { Button } from "@/components/ui/button";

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
          <Button
            key={suggestion}
            type="button"
            variant="chip"
            size="chipSm"
            aria-pressed={on}
            onClick={() => onChange(toggleSuggestion(condition, suggestion, max))}
          >
            {suggestion}
          </Button>
        );
      })}
    </div>
  );
}
