"use client";

interface Props {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
}

const buttonClass =
  "flex h-14 w-14 items-center justify-center rounded-full border text-2xl font-medium transition-colors active:translate-y-px disabled:opacity-30";

export default function LeaveStepper({ value, onChange, min = 0, max = 25 }: Props) {
  return (
    <div className="flex items-center justify-between rounded-panel bg-white px-5 py-6">
      <button
        type="button"
        aria-label="연차 줄이기"
        className={`${buttonClass} border-gray-300 bg-white hover:bg-gray-50`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <div className="text-center" aria-live="polite">
        <span className="num text-[72px] font-bold leading-none text-accent">{value}</span>
        <span className="ml-1 text-xl font-bold">개</span>
      </div>
      <button
        type="button"
        aria-label="연차 늘리기"
        className={`${buttonClass} border-ink bg-ink text-white hover:bg-gray-800`}        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
