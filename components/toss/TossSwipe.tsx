"use client";

import { useEffect, useLayoutEffect, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import type { Plan } from "@/lib/types";

interface Props {
  plans: Plan[];
  /** play: 이 카드가 한 번이라도 보였는지. 캘린더 애니메이션을 처음 보일 때만 재생하는 데 쓴다 */
  renderCard: (plan: Plan, play: boolean, index: number) => ReactNode;
  /** 처음 보이는 카드를 포함해 카드가 바뀔 때마다 부른다 */
  onIndexChange?: (index: number) => void;
  /** 있으면 맨 앞에 요약 카드를 둔다. 이때 index와 onIndexChange의 번호는 요약 카드가 0이다. go로 카드를 옮긴다 */
  summary?: (go: (index: number) => void) => ReactNode;
  /** 처음 보일 카드 번호(요약이 있으면 요약이 0). 목록에서 고른 카드부터 시작할 때 쓴다 */
  initialIndex?: number;
  /** 바깥 버튼("다음 순위 보기")이 카드를 넘길 수 있게 go를 담아 준다 */
  goRef?: MutableRefObject<((index: number) => void) | null>;
}

/** 조합 카드를 좌우로 넘기고, 아래에 점 표시를 둔다 */
export default function TossSwipe({ plans, renderCard, onIndexChange, summary, initialIndex = 0, goRef }: Props) {
  const offset = summary ? 1 : 0;
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(initialIndex);
  // 한 번 보인 카드. 여기 든 카드는 애니메이션을 다시 시작하지 않는다
  const [seen, setSeen] = useState<ReadonlySet<string>>(() => new Set(plans[initialIndex - offset] ? [plans[initialIndex - offset].id] : []));
  useEffect(() => {
    onIndexChange?.(index);
    // 카드가 바뀔 때만 알리면 되므로 콜백은 의존성에서 뺀다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);
  const go = (i: number) => ref.current?.scrollTo({ left: i * ref.current.clientWidth, behavior: "smooth" });
  if (goRef) goRef.current = go;
  // 고른 카드가 첫 화면부터 보이게 한다(스냅 때문에 처음엔 0번에서 시작한다)
  useLayoutEffect(() => {
    if (ref.current && initialIndex > 0) ref.current.scrollLeft = initialIndex * ref.current.clientWidth;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const show = (i: number) => {
    setIndex(i);
    const id = plans[i - offset]?.id;
    if (id) setSeen((s) => (s.has(id) ? s : new Set(s).add(id)));
  };

  // 손가락·트랙패드는 브라우저가 넘겨 주지만 마우스로 끄는 것은 직접 처리해야 한다
  const drag = useRef<{ x: number; left: number } | null>(null);
  const endDrag = (x: number) => {
    const el = ref.current;
    const start = drag.current;
    if (!el || !start) return;
    drag.current = null;
    const moved = x - start.x;
    const from = Math.round(start.left / el.clientWidth);
    const next = Math.abs(moved) > 50 ? from - Math.sign(moved) : from;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    // 부드럽게 도착한 뒤에 스냅을 되살린다
    setTimeout(() => (el.style.scrollSnapType = ""), 400);
  };

  return (
    <>
      <div
        ref={ref}
        onPointerDown={(e) => {
          // 카드 안 버튼(요약의 연휴 줄)은 끌기로 잡지 않는다. 잡으면 클릭이 버튼에 닿지 않는다
          if (e.pointerType !== "mouse" || (e.target as HTMLElement).closest("button")) return;
          drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
          e.currentTarget.style.scrollSnapType = "none";
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current) e.currentTarget.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
        }}
        onPointerUp={(e) => endDrag(e.clientX)}
        onPointerCancel={(e) => endDrag(e.clientX)}
        onScroll={(e) => show(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="-mx-6 flex min-h-0 flex-1 cursor-grab select-none snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none]"
      >
        {summary && (
          <article aria-label="1년 요약" className="w-full shrink-0 snap-center overflow-y-auto overscroll-y-contain px-6 pb-3 pt-4 [scrollbar-width:none]">
            {summary(go)}
          </article>
        )}
        {plans.map((plan, i) => (
          <article
            key={plan.id}
            aria-label={`조합 ${i + 1}`}
            className="w-full shrink-0 snap-center overflow-y-auto overscroll-y-contain px-6 pb-3 pt-4 [scrollbar-width:none]"
          >
            {renderCard(plan, seen.has(plan.id), i)}
          </article>
        ))}
      </div>
      <div className="flex justify-center gap-1.5 py-3">
        {[...(summary ? [{ id: "summary" }] : []), ...plans].map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-label={summary && i === 0 ? "1년 요약" : `조합 ${i + 1 - offset}`}
            onClick={() => go(i)}
            className={`h-1.5 rounded-full ${i === index ? "w-5 bg-yg-primary" : "w-1.5 bg-yg-text-disabled"}`}
          />
        ))}
      </div>
    </>
  );
}
