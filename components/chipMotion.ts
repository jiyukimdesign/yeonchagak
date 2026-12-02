// 쉬는 방식 아이콘의 선택 애니메이션. 초록 시안과 토스 시안이 함께 쓴다
import type { CSSProperties } from "react";
import type { CHIP_OPTIONS } from "@/lib/api";

export const CHIP_KEYFRAMES = `
@keyframes toss-stretch{0%{transform:scaleX(.2);opacity:0}70%{transform:scaleX(1.3);opacity:1}100%{transform:none}}
@keyframes toss-keep{0%,100%{transform:none}40%{transform:scale(1.5)}70%{transform:scale(.9)}}
@keyframes toss-tuck{0%{transform:none}45%,60%{transform:translateX(var(--toss-x));opacity:0}100%{transform:none;opacity:1}}
@keyframes toss-hop{0%,100%{transform:none}50%{transform:translateY(-8px)}}
@keyframes toss-join-left{0%{transform:translateX(-18px);opacity:0}65%{transform:translateX(2px);opacity:1}82%{transform:translateX(-1px)}100%{transform:none}}
@keyframes toss-join-right{0%{transform:translateX(18px);opacity:0}65%{transform:translateX(-2px);opacity:1}82%{transform:translateX(1px)}100%{transform:none}}
`;

/** 선택지의 뜻에 맞춘 움직임. i는 블록 순서 */
export function chipMotion(chip: (typeof CHIP_OPTIONS)[number], i: number): CSSProperties {
  switch (chip) {
    // 가운데에서 양옆으로 길게 늘어난다
    case "최대한 길게":
      return { animation: `toss-stretch 420ms ${Math.abs(i - 2) * 110}ms ease-out both` };
    // 연한 칸은 진한 칸 속으로 넣어 두고, 진한 칸 하나가 도드라진다
    case "연차 아끼기":
      return i === 2
        ? { animation: "toss-keep 600ms 150ms ease-in-out both" }
        : ({ animation: "toss-tuck 800ms ease-in-out both", "--toss-x": `${(2 - i) * 12}px` } as CSSProperties);
    // 진한 칸 두 개가 함께 두 번 통통 뛴다
    case "골고루 쉬기":
      return i === 1 ? {} : { animation: "toss-hop 320ms ease-in-out 2" };
    // 진한 칸은 왼쪽에서, 연한 칸(주말)은 오른쪽에서 날아와 서로 착 붙는다
    case "주말 붙이기":
      return { animation: `${i === 0 ? "toss-join-left" : "toss-join-right"} 480ms ease-in both` };
  }
}
