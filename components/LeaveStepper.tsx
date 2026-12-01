"use client";
import { useState } from "react";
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
  // 키보드로 입력하는 동안에는 지우고 다시 쓸 수 있게 입력 중인 글자를 따로 들고 있는다
  const [draft, setDraft] = useState<string | null>(null);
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
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label={`남은 연차 개수 (${min}~${max})`}
          value={draft ?? String(value).padStart(2, "0")}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(-2);
            if (digits === "") {
              setDraft("");
              return;
            }
            const next = Math.min(max, Math.max(min, Number(digits)));
            onChange(next);
            setDraft(Number(digits) > max ? String(next) : digits);
          }}
          onBlur={() => setDraft(null)}
          className="num w-[2.4ch] rounded-control bg-transparent text-center text-[56px] font-black leading-none text-pink outline-none focus-visible:bg-white/10"
        />
      </div>
      <div className="grid grid-cols-5 gap-x-2 gap-y-3" aria-hidden>
        {Array.from({ length: slots }, (_, i) => (
          <span key={i} className={i < value ? "tile tile-white h-11" : "slot !h-[calc(44px+var(--tile-lift))]"} />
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
