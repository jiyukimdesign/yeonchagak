"use client";

interface Props {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
}

const buttonClass =
  "flex h-12 w-12 items-center justify-center rounded-full border border-gray-300 bg-white text-2xl font-medium disabled:opacity-30";

export default function LeaveStepper({ value, onChange, min = 0, max = 25 }: Props) {
  return (
    <div className="flex items-center justify-center gap-8">
      <button
        type="button"
        aria-label="연차 줄이기"
        className={buttonClass}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <div className="min-w-[96px] text-center" aria-live="polite">
        <span className="text-6xl font-bold tabular-nums">{value}</span>
        <span className="ml-1 text-xl font-medium">개</span>
      </div>
      <button
        type="button"
        aria-label="연차 늘리기"
        className={buttonClass}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
