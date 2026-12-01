"use client";
import { Button } from "@/components/ui/button";


interface Props {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
}

export default function CompactStepper({ value, onChange, min = 0, max = 25 }: Props) {
  return (
    <div className="flex items-center justify-between">
      <Button
        type="button"
        variant="stepperSoft"
        size="stepperSm"
        aria-label="연차 줄이기"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </Button>
      <div aria-live="polite">
        <span className="num text-[44px] font-bold leading-none text-brand">{value}</span>
        <span className="ml-0.5 text-base font-bold">개</span>
      </div>
      <Button
        type="button"
        variant="stepperAlt"
        size="stepperSm"
        aria-label="연차 늘리기"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </Button>
    </div>
  );
}
