import { fmt, planBreakdown } from "@/lib/calendar";
import type { Plan } from "@/lib/types";

/** 연차 + 반차 + 공휴일 + 주말 (= 총 N일). 결과 카드와 목록 줄이 함께 쓴다. muted면 목록용: 회색 보통 굵기에 연차만 파랑 semibold */
export default function PlanFormula({ plan, withTotal = true, muted = false, className = "text-[15px] leading-relaxed" }: { plan: Plan; withTotal?: boolean; muted?: boolean; className?: string }) {
  const b = planBreakdown(plan);
  const leaveRows = b.leaveByYear.length > 0 ? b.leaveByYear.map((r) => ({ label: `${r.year}년 연차`, n: r.n, blue: true, leave: true })) : [{ label: "연차", n: b.leave, blue: true, leave: true }];
  // 반차는 환산값이 아니라 "몇 번(며칠)"로 쓴다. 반차 하나가 0.5일이다
  const halfCount = plan.halfDates?.length ?? 0;
  const rows: { text: string; n: number; blue?: boolean; leave?: boolean }[] = [
    ...leaveRows.map((r) => ({ text: `${r.label} ${fmt(r.n)}`, n: r.n, blue: r.blue, leave: r.leave })),
    { text: `반차 ${halfCount}번(${fmt(b.half)}일)`, n: b.half, blue: true },
    { text: `공휴일 ${fmt(b.holiday)}`, n: b.holiday },
    { text: `주말 ${fmt(b.weekend)}`, n: b.weekend },
  ].filter((r) => r.n > 0);
  return (
    <p className={`num ${muted ? "font-normal text-yg-text-weak" : "font-bold"} ${className}`}>
      {rows.map((r, i) => (
        <span key={r.text}>
          {i > 0 && " + "}
          <span className={muted ? (r.leave ? "font-semibold text-yg-primary" : "") : r.blue ? "text-yg-primary" : ""}>{r.text}</span>
        </span>
      ))}
      {withTotal && ` = 총 ${fmt(b.total)}일`}
    </p>
  );
}
