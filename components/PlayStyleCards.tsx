"use client";
import { CHIP_KEYFRAMES, chipMotion } from "@/components/chipMotion";
import { Button } from "@/components/ui/button";
import type { CHIP_OPTIONS } from "@/lib/api";

interface Props {
  options: readonly string[];
  selected: readonly string[];
  onToggle: (option: string) => void;
}

/** 방식마다 다른 작은 블록 줄(토스 시안과 같은 모양): 진함(1), 연함(0), 빈칸(x). 5칸짜리는 양 끝이 상자에 잘린다 */
const BLOCKS: Record<string, ("1" | "0" | "x")[]> = {
  "최대한 길게": ["1", "1", "1", "1", "1"],
  "연차 아끼기": ["x", "x", "1", "0", "0"],
  "골고루 쉬기": ["1", "0", "1"],
  "주말 붙이기": ["1", "0", "0"],
};

/** 진한 칸은 민트, 연한 칸은 흐린 회색(선택돼서 배경이 어두워지면 흐린 흰색) */
function Blocks({ option, on }: { option: string; on: boolean }) {
  const blocks = BLOCKS[option] ?? ["1"];
  return (
    <span
      aria-hidden
      className="flex size-10 shrink-0 items-center justify-center gap-0.5 overflow-hidden rounded-[10px] bg-gray-100 group-aria-pressed/button:bg-white/10"
    >
      {blocks.map((b, i) => (
        <span
          key={i}
          style={on ? chipMotion(option as (typeof CHIP_OPTIONS)[number], i) : undefined}
          className={`size-2 shrink-0 rounded-[2.5px] motion-reduce:!animate-none ${
            b === "1" ? "bg-pink" : b === "0" ? "bg-gray-300 group-aria-pressed/button:bg-white/40" : ""
          }`}
        />
      ))}
    </span>
  );
}

export default function PlayStyleCards({ options, selected, onToggle }: Props) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-4">
      <style>{CHIP_KEYFRAMES}</style>
      {options.map((option) => (
        <Button
          key={option}
          type="button"
          variant="play"
          size="cta"
          aria-pressed={selected.includes(option)}
          onClick={() => onToggle(option)}
          className="gap-3 text-sm"
        >
          <Blocks option={option} on={selected.includes(option)} />
          {option}
        </Button>
      ))}
    </div>
  );
}
