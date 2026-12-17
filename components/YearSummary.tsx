import { ChevronRight } from "lucide-react";
import { fmt, shortDate } from "@/lib/calendar";
import { leaveByMonth, type YearSummary as Summary, yearHeadline } from "@/lib/yearSummary";

const THEMES = {
  toss: {
    block: "#3B6CF6",
    onBlock: "#FFFFFF",
    empty: "#F2F4F6",
    label: "text-[#8B95A1]",
    headline: "text-[26px] font-bold leading-[1.35] tracking-tight",
    sub: "text-[15px] text-[#6B7684]",
    month: "text-xs text-[#6B7684]",
    list: "divide-y divide-[#F2F4F6]",
    row: "text-[15px]",
    dim: "text-[#6B7684]",
  },
  tetris: {
    block: "#1FE0B0",
    onBlock: "#2A2D3E",
    empty: "rgba(255,255,255,0.12)",
    label: "text-white/60",
    headline: "text-[22px] font-black leading-tight",
    sub: "text-sm text-white/70",
    month: "text-xs text-white/70",
    list: "divide-y divide-white/10",
    row: "text-sm",
    dim: "text-white/70",
  },
} as const;

interface Props {
  summary: Summary;
  theme: keyof typeof THEMES;
  /** 연휴 줄을 눌렀을 때: 그 연휴 카드(0부터)로 이동 */
  onSelect: (index: number) => void;
}

/** 골고루 쉬기 결과 첫 장: 1년 동안 연차를 어떻게 나눠 쓰는지 한눈에 보여 준다 */
export default function YearSummary({ summary, theme, onSelect }: Props) {
  const t = THEMES[theme];
  const months = leaveByMonth(summary);
  const [line1, line2] = yearHeadline(summary);
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className={`text-sm font-bold ${t.label}`}>{theme === "toss" ? "1년 계획 요약" : "1년 계획 · 요약"}</p>
        <h1 className={`whitespace-pre-line ${t.headline}`}>
          {line1}
          {"\n"}
          {line2}
        </h1>
        {theme === "toss" ? (
          <>
            <p className={t.sub}>총 {fmt(summary.totalDays)}일 쉬어요</p>
            {summary.unused > 0 && <p className="text-[13px] leading-[1.5] text-[#8B95A1]">연차 {summary.unused}개는 남겨뒀어요</p>}
          </>
        ) : (
          <p className={t.sub}>
            총 {fmt(summary.totalDays)}일 쉬어요{summary.unused > 0 && ` · 연차 ${summary.unused}개는 남겨뒀어요`}
          </p>
        )}
      </div>

      <div className="cursor-default space-y-1" role="img" aria-label="월별 연차 사용량">
        <div className="grid grid-cols-12 gap-1">
          {months.map((n, i) => (
            <span
              key={i}
              className="num flex h-9 items-center justify-center rounded-md text-xs font-bold"
              style={n > 0 ? { background: t.block, color: t.onBlock } : { background: t.empty }}
            >
              {n > 0 ? fmt(n) : ""}
            </span>
          ))}
        </div>
        <div className={`grid grid-cols-12 gap-1 text-center ${t.month}`}>
          {months.map((_, i) => (
            <span key={i} className="num">
              {i + 1}
            </span>
          ))}
        </div>
      </div>

      <ul className={t.list}>
        {summary.trips.map((trip, i) => (
          <li key={trip.plan.id}>
            <button type="button" onClick={() => onSelect(i)} className={`flex w-full items-center gap-3 py-3 text-left ${t.row}`}>
              <span className="min-w-0 flex-1">
                <span className="font-bold">{trip.title}</span>
                <span className={`num ${t.dim}`}>
                  {theme === "toss" ? ", " : " · "}
                  {shortDate(trip.plan.start)}~{shortDate(trip.plan.end)}
                </span>
              </span>
              <span className={`num ${t.dim}`}>연차 {fmt(trip.leave)}</span>
              <span className="num font-bold">총 {trip.totalDays}일</span>
              <ChevronRight aria-hidden className="size-4 shrink-0 opacity-50" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
