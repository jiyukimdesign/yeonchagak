"use client";

interface Props {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
}

export default function CompactStepper({ value, onChange, min = 0, max = 25 }: Props) {
  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        aria-label="연차 줄이기"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-xl font-bold disabled:opacity-30"
      >
        −
      </button>
      <div aria-live="polite">
        <span className="text-4xl font-bold tabular-nums text-accent">{value}</span>
        <span className="ml-0.5 text-base font-bold">개</span>
      </div>
      <button
        type="button"
        aria-label="연차 늘리기"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-xl font-bold text-white disabled:opacity-30"
      >
        +
      </button>
    </div>
  );
}
