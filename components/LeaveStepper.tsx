"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  label?: string;
  /** 세는 단위 이름. 연차는 "블록", 반차는 "반차" */
  noun?: string;
  /** 반차 모양(반만 색칠한 블록)으로 그린다 */
  half?: boolean;
}

const COLS = 5;

/** 연차 한 개 = 블록 한 칸. 채운 칸은 흰 블록, 남는 칸은 점선 */
export default function LeaveStepper({ value, onChange, min = 0, max = 25, label = "내 연차 블록", noun = "블록", half = false }: Props) {
  // 키보드로 입력하는 동안에는 지우고 다시 쓸 수 있게 입력 중인 글자를 따로 들고 있는다
  const [draft, setDraft] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const shown = draft ?? String(value).padStart(2, "0");
  const slots = Math.min(max, Math.max(10, Math.ceil((value + 1) / COLS) * COLS));
  return (
    <div className="space-y-5 rounded-panel bg-board p-5 text-white">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-sm text-white/60">{label}</p>
          <p className="text-lg font-bold leading-snug" aria-live="polite">
            {noun} <span className="num">{value}</span>개 준비 완료
          </p>
        </div>
        {/* ch 단위가 입력 칸과 같은 글자 크기·굵기로 계산되게 감싸는 칸에도 같은 글자 스타일을 준다 */}
        <span className="num relative inline-block text-[56px] font-black leading-none">
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label={`남은 ${noun === "블록" ? "연차" : noun} 개수 (${min}~${max})`}
          value={shown}
          onFocus={(e) => {
            setFocused(true);
            e.currentTarget.select();
          }}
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
          onBlur={() => {
            setFocused(false);
            setDraft(null);
          }}
          className="num block h-[1.5em] w-[3ch] rounded-control pb-[0.12em] bg-transparent text-center text-[56px] font-black leading-none text-pink caret-transparent outline-none focus-visible:bg-white/10"
        />
        {/* 기본 커서는 글자 크기만큼 길어서, 숫자 높이(위 0.37em ~ 높이 0.75em)에 맞춘 짧은 커서를 직접 그린다. 글자를 쓰기 시작한 뒤에만 보인다 */}
        {focused && draft !== null && (
          <span
            aria-hidden
            className="caret-blink pointer-events-none absolute top-[0.37em] h-[0.75em] w-[3px] rounded-full bg-pink"
            style={{ left: `calc(50% + ${shown.length / 2}ch + 2px)` }}
          />
        )}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-x-2 gap-y-3" aria-hidden>
        {Array.from({ length: slots }, (_, i) => (
          <span key={i} className={i < value ? `tile h-11 ${half ? "tile-pink !bg-[linear-gradient(90deg,var(--color-pink-soft)_50%,#ffffff_50%)]" : "tile-white"}` : "slot !h-[calc(44px+var(--tile-lift))]"} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="blockGhost" size="board" aria-label={`${noun === "블록" ? "연차 블록" : noun} 빼기`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          − {noun} 빼기
        </Button>
        <Button type="button" variant="blockWhite" size="board" aria-label={`${noun === "블록" ? "연차 블록" : noun} 넣기`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          + {noun} 넣기
        </Button>
      </div>
    </div>
  );
}
