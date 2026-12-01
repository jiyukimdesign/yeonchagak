"use client";
import { Button } from "@/components/ui/button";


interface Props {
  selected: readonly number[];
  onToggle: (month: number) => void;
}

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

export default function MonthToggle({ selected, onToggle }: Props) {
  return (
    <div className="grid grid-cols-4 gap-x-2 gap-y-3">
      {MONTHS.map((month) => {
        const on = selected.includes(month);
        return (
          <Button
            key={month}
            type="button"
            variant="month"
            size="month"
            aria-pressed={on}
            onClick={() => onToggle(month)}
            className="num"
          >
            {month}월
          </Button>
        );
      })}
    </div>
  );
}
