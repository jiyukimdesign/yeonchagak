import { WEEKDAYS, addDays, classifyDay, holidayName, monthsBetween, monthsTitle, weekday } from "@/lib/calendar";
import type { Plan } from "@/lib/types";

// 연차 동그라미가 먼저 뿅뿅 나오고, 이어서 연파랑 띠가 첫날부터 끝날까지 채워진다
const KEYFRAMES = `
@keyframes toss-leave-pop{0%{transform:scale(0);opacity:0}70%{transform:scale(1.2);opacity:1}100%{transform:none}}
@keyframes toss-band{from{transform:scaleX(0)}to{transform:none}}
`;
const POP_GAP = 90;
const BAND_STEP = 90;

type Props = {
  plan: Pick<Plan, "start" | "end" | "leaveDates" | "halfDates">;
  /** false면 애니메이션을 시작 전 상태로 멈춰 둔다(아직 안 보이는 카드) */
  play?: boolean;
  /** 초대 화면: 연차 동그라미를 왼쪽 파랑(나) · 오른쪽 주황(친구)으로 반반 나눈다 */
  withFriend?: boolean;
  /** 작은 달력: 날짜 아래 라벨(연차·주말·공휴일 이름)을 빼고 동그라미와 띠만 보인다. B 첫 화면의 예시 카드용 */
  mini?: boolean;
  /** true면 애니메이션 없이 끝난 모습으로 바로 보인다 */
  still?: boolean;
};

/** 연휴 구간은 주 단위 연파랑 띠, 연차는 파란 원 */
export default function TossCalendar({ plan, play = true, withFriend = false, mini = false, still = false }: Props) {
  const playState = play ? "running" : "paused";
  const leave = new Set(plan.leaveDates);
  const halfDates = plan.halfDates ?? [];
  const halfSet = new Set(halfDates);
  const rangeStart = halfDates.reduce((m, d) => (d < m ? d : m), plan.start);
  const rangeEnd = halfDates.reduce((m, d) => (d > m ? d : m), plan.end);
  const dates: string[] = [];
  const last = addDays(rangeEnd, 6 - weekday(rangeEnd));
  for (let d = addDays(rangeStart, -weekday(rangeStart)); d <= last; d = addDays(d, 1)) dates.push(d);
  const months = monthsBetween(rangeStart, rangeEnd);
  // "2027년 2~3월", 해가 바뀌면 "2027년 12월 ~ 2028년 1월"
  const title = monthsTitle(months);
  const inBand = (d: string) => d >= rangeStart && d <= rangeEnd;
  const popOrder = dates.filter((d) => halfSet.has(d) || (leave.has(d) && inBand(d)));
  const bandDates = dates.filter(inBand);
  const bandStart = popOrder.length * POP_GAP + 250;

  return (
    <section>
      <style>{KEYFRAMES}</style>
      <h3 className={`py-6 text-center text-sm font-bold text-yg-text-default`}>{title}</h3>
      <div className={`grid grid-cols-7 gap-y-4 text-center`}>
        {WEEKDAYS.map((w, i) => (
          <span key={w} className={`pb-1 text-xs ${i === 0 || i === 6 ? "text-yg-holiday" : "text-yg-text-weak"}`}>
            {w}
          </span>
        ))}
        {dates.map((date) => {
          const col = weekday(date);
          const band = inBand(date);
          const day = classifyDay(date, leave, date >= plan.start && date <= plan.end, halfSet);
          // 주말과 법정·대체 공휴일은 같은 빨강. 연휴 밖 날짜도 공휴일이면 빨강(흐리게)이다
          const red = col === 0 || col === 6 || holidayName(date) !== undefined;
          const dayNum = Number(date.slice(8));
          const numText = dayNum === 1 && date !== plan.start ? `${Number(date.slice(5, 7))}/1` : dayNum;
          const numClass =
            day.kind === "leave"
              ? `${withFriend ? "bg-[linear-gradient(90deg,var(--color-yg-primary)_50%,var(--color-yg-friend)_50%)]" : "bg-yg-primary"} font-bold text-white`
              : day.kind === "half"
                ? // 연휴 앞 반차는 오후라 오른쪽, 뒤 반차는 오전이라 왼쪽이 진하다
                  `${date < plan.start ? "bg-[linear-gradient(90deg,var(--color-yg-half)_50%,var(--color-yg-primary)_50%)]" : "bg-[linear-gradient(90deg,var(--color-yg-primary)_50%,var(--color-yg-half)_50%)]"} font-bold text-white`
                : red
                  ? band ? "text-yg-holiday" : "text-yg-holiday/40"
                  : band ? "text-yg-text-default" : "text-yg-text-disabled";
          const label =
            day.kind === "leave" ? "연차" : day.kind === "half" ? "반차" : day.kind === "holiday" ? day.name : day.kind === "weekend" ? "주말" : "";
          const labelClass =
            day.kind === "leave" || day.kind === "half" ? "font-bold text-yg-primary" : day.kind === "weekend" || day.kind === "holiday" ? "text-yg-holiday" : "text-yg-text-weak";
          return (
            <span key={date} className="min-w-0">
              <span className={`relative flex h-9 items-center justify-center`}>
                {band && (
                  <span
                    aria-hidden
                    style={still ? undefined : { animation: `toss-band ${BAND_STEP}ms ${bandStart + bandDates.indexOf(date) * BAND_STEP}ms linear both`, animationPlayState: playState }}
                    // 칸 사이에 흰 실금이 보이지 않게 오른쪽으로 1px 겹친다
                    className={`absolute inset-y-0 left-0 -right-px origin-left bg-yg-primary-weak motion-reduce:!animate-none ${
                      col === 0 || !inBand(addDays(date, -1)) ? "rounded-l-full" : ""
                    } ${col === 6 || !inBand(addDays(date, 1)) ? "!right-0 rounded-r-full" : ""}`}
                  />
                )}
                <span
                  style={!still && popOrder.includes(date) ? { animation: `toss-leave-pop 320ms ${popOrder.indexOf(date) * POP_GAP}ms ease-out both`, animationPlayState: playState } : undefined}
                  className={`num relative flex size-10 text-[16px] shrink-0 items-center justify-center rounded-full motion-reduce:!animate-none ${numClass}`}
                >
                  {numText}
                </span>
              </span>
              {!mini && <span className={`mt-1 block h-3.5 truncate text-[10px] leading-[14px] ${labelClass}`}>{label}</span>}
            </span>
          );
        })}
      </div>
    </section>
  );
}
