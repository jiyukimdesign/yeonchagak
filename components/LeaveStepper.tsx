"use client";
import { Button } from "@/components/ui/button";


interface Props {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
}

export default function LeaveStepper({ value, onChange, min = 0, max = 25 }: Props) {
  return (
    <div className="flex items-center justify-between rounded-panel bg-white px-5 py-6">
      <Button
        type="button"
        variant="stepper"
        size="stepper"
        aria-label="연차 줄이기"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </Button>
      <div className="text-center" aria-live="polite">
        <span className="num text-[72px] font-bold leading-none text-brand">{value}</span>
        <span className="ml-1 text-xl font-bold">개</span>
      </div>
      <Button
        type="button"
        variant="stepperAlt"
        size="stepper"
        aria-label="연차 늘리기"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </Button>
    </div>
  );
}
