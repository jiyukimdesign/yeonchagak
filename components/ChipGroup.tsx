"use client";
import { Button } from "@/components/ui/button";


interface Props {
  options: readonly string[];
  selected: readonly string[];
  onToggle: (option: string) => void;
  compact?: boolean;
}

export default function ChipGroup({ options, selected, onToggle, compact }: Props) {
  return (
    <div className="flex flex-wrap gap-x-2 gap-y-3">
      {options.map((option) => {
        const on = selected.includes(option);
        return (
          <Button
            key={option}
            type="button"
            variant="chip"
            size={compact ? "chipSm" : "chip"}
            aria-pressed={on}
            onClick={() => onToggle(option)}
          >
            {option}
          </Button>
        );
      })}
    </div>
  );
}
