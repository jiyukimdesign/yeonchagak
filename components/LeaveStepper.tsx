"use client";
import { Button } from "@/components/ui/button";

interface Props {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  label?: string;
}

const COLS = 5;

/** 연차 한 개 = 블록 한 칸. 채운 칸은 흰 블록, 남는 칸은 점선 */
export default function LeaveStepper({ value, onChange, min = 0, max = 25, label = "내 연차 블록" }: Props) {
  const slots = Math.min(max, Math.max(10, Math.ceil((value + 1) / COLS) * COLS));
  return (
    <div className="space-y-5 rounded-panel bg-board p-5 text-white">
      <div className="flex items-end justify-between">
        <div className="space-y-1">
          <p className="text-xs text-white/60">{label}</p>
          <p className="text-sm font-medium" aria-live="polite">
            블록 <span className="num">{value}</span>개 준비 완료
          </p>
        </div>
        <span className="num text-[56px] font-black leading-none text-pink" aria-hidden>
          {String(value).padStart(2, "0")}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-2" aria-hidden>
        {Array.from({ length: slots }, (_, i) => (
          <span
            key={i}
            className={`h-11 ${i < value ? "tile tile-white" : "slot"}`}
          />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="blockGhost" size="board" aria-label="연차 블록 빼기" disabled={value <= min} onClick={() => onChange(value - 1)}>
          − 블록 빼기
        </Button>
        <Button type="button" variant="blockWhite" size="board" aria-label="연차 블록 넣기" disabled={value >= max} onClick={() => onChange(value + 1)}>
          + 블록 넣기
        </Button>
      </div>
    </div>
  );
}
