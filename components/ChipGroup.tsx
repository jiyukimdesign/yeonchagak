"use client";
import { Button } from "@/components/ui/button";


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
          <Button
            key={option}
            type="button"
            variant="chip"
            size="chip"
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
