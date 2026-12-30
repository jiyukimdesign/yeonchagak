"use client";

import { Minus, Plus } from "lucide-react";

interface Props {
  value: number;
  onChange: (value: number) => void;
  max: number;
  /** 이 값 밑으로는 못 내린다. 기본 0 */
  min?: number;
  unit?: string;
  /** 초대 화면처럼 연회색 상자 안에 담는다 */
  boxed?: boolean;
}

/** 큰 숫자 + −/+ . 숫자는 직접 입력할 수도 있다 */
export default function TossStepper({ value, onChange, max, min = 0, unit = "개", boxed }: Props) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const round = "flex size-14 items-center justify-center rounded-full disabled:opacity-40";
  return (
    <div className={`flex items-center justify-between ${boxed ? "rounded-3xl bg-yg-surface px-5 py-4" : ""}`}>
      <button type="button" aria-label="하나 빼기" disabled={value <= min} onClick={() => onChange(clamp(value - 1))} className={`${round} text-yg-text-default ${boxed ? "bg-yg-line" : "bg-yg-surface"}`}>
        <Minus aria-hidden className="size-6" strokeWidth={2.5} />
      </button>
      <label className="relative -top-1 flex items-baseline gap-0.5">
        <input
          inputMode="numeric"
          aria-label="개수"
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => onChange(clamp(Number(e.target.value.replace(/\D/g, "").slice(-2))))}
          style={{ width: `${String(value).length + 0.05}ch` }}
          className="num bg-transparent text-center text-[64px] font-black leading-none outline-none"
        />
        <span className="mr-1.5 text-xl font-bold text-yg-text-default">{unit}</span>
      </label>
      <button type="button" aria-label="하나 더하기" disabled={value >= max} onClick={() => onChange(clamp(value + 1))} className={`${round} bg-yg-primary-weak text-yg-primary-strong`}>
        <Plus aria-hidden className="size-6" strokeWidth={2.5} />
      </button>
    </div>
  );
}
