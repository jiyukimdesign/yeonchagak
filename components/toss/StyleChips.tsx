import { chipMotion } from "@/components/chipMotion";
import type { CHIP_OPTIONS } from "@/lib/api";

export type StyleChip = (typeof CHIP_OPTIONS)[number];

export const CHIP_DESC: Record<StyleChip, string> = {
  "최대한 길게": "연차를 몰아서 멀리 다녀와요",
  "연차 아끼기": "적게 쓰고 효율 좋은 연휴만",
  "골고루 쉬기": "한 달에 짧은 연휴 하나씩",
  "주말 붙이기": "주말에 이어서 쉬어요",
};

/** 선택지 앞 그림의 작은 블록 3개: 진함(1), 연함(0), 빈칸(x) */
const CHIP_BLOCKS: Record<StyleChip, ("1" | "0" | "x")[]> = {
  // 5칸이라 양 끝은 아이콘 상자에 잘린다
  "최대한 길게": ["1", "1", "1", "1", "1"],
  // 진한 칸이 가운데에서 시작하고 앞은 비운다
  "연차 아끼기": ["x", "x", "1", "0", "0"],
  "골고루 쉬기": ["1", "0", "1"],
  "주말 붙이기": ["1", "0", "0"],
};


/** animate=false면 고른 칸의 움직임을 재생하지 않고 끝난 모양으로 둔다(시트를 열 때 이미 골라 둔 칸) */
export function ChipIcon({ chip, on, animate = true }: { chip: StyleChip; on: boolean; animate?: boolean }) {
  const strong = on ? "bg-yg-primary" : "bg-yg-text-weak";
  const weak = on ? "bg-yg-half" : "bg-yg-text-disabled";
  return (
    <span aria-hidden className={`flex size-12 shrink-0 items-center justify-center gap-0.5 overflow-hidden rounded-xl ${on ? "bg-yg-primary-weak" : "bg-yg-surface"}`}>
      {CHIP_BLOCKS[chip].map((b, i) => (
        <span
          key={i}
          style={on && animate ? chipMotion(chip, i) : undefined}
          className={`h-2.5 shrink-0 motion-reduce:!animate-none rounded-[3px] w-2.5 ${b === "1" ? strong : b === "0" ? weak : ""}`} />
      ))}
    </span>
  );
}

