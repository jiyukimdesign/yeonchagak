"use client";
import { Button } from "@/components/ui/button";

interface Props {
  options: readonly string[];
  selected: readonly string[];
  onToggle: (option: string) => void;
}

/** 방식마다 다른 테트리스 조각 모양. 1 = 블록, 0 = 빈 칸 */
const SHAPES: Record<string, number[][]> = {
  "최대한 길게": [[0, 1], [1, 1], [0, 1]],
  "연차 아끼기": [[1, 1]],
  해외여행: [[1, 0], [1, 1], [1, 0]],
  "주말 붙이기": [[1, 1], [1, 1]],
};

function Piece({ shape }: { shape: number[][] }) {
  return (
    <span className="inline-grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${shape[0].length}, 9px)` }} aria-hidden>
      {shape.flat().map((on, i) => (
        <span key={i} className={`h-[9px] w-[9px] rounded-[2px] ${on ? "bg-pink-edge" : ""}`} />
      ))}
    </span>
  );
}

export default function PlayStyleCards({ options, selected, onToggle }: Props) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-4">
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
          <span className="flex w-7 justify-center">
            <Piece shape={SHAPES[option] ?? [[1]]} />
          </span>
          {option}
        </Button>
      ))}
    </div>
  );
}
