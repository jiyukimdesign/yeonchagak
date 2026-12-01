"use client";

interface Props {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
}

const buttonClass =
  "flex h-10 w-10 items-center justify-center rounded-control text-xl font-bold transition-colors active:translate-y-px disabled:opacity-30";

export default function CompactStepper({ value, onChange, min = 0, max = 25 }: Props) {
  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        aria-label="연차 줄이기"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={`${buttonClass} bg-gray-100 hover:bg-gray-200`}
      >
        −
      </button>
      <div aria-live="polite">
        <span className="num text-[44px] font-bold leading-none text-accent">{value}</span>
        <span className="ml-0.5 text-base font-bold">개</span>
      </div>
      <button
        type="button"
        aria-label="연차 늘리기"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={`${buttonClass} bg-ink text-white hover:bg-gray-800`}
      >
        +
      </button>
    </div>
  );
}
