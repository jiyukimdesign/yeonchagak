"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/Toast";
import { longRange, planStats } from "@/lib/calendar";
import { type AvoidRange, rangeLabel } from "@/lib/avoid";
import { commonPlans } from "@/lib/common";
import { DEFAULT_LEAVE, MAX_LEAVE } from "@/lib/invite";
import { holidayLine } from "@/lib/text";
import { track } from "@/lib/track";
import type { Plan } from "@/lib/types";
import TossAvoid from "./TossAvoid";
import TossCalendar from "./TossCalendar";
import TossMonths from "./TossMonths";
import TossStepper from "./TossStepper";
import TossSwipe from "./TossSwipe";
import { HINT, PRIMARY, SCREEN, SECONDARY, SUB, TITLE } from "./theme";

interface Props {
  hostLeave: number;
  hostExclude: number[];
  /** 초대한 사람이 피하는 기간 */
  hostAvoid: AvoidRange[];
  invalid: boolean;
}

export default function TossInvite({ hostLeave, hostExclude, hostAvoid, invalid }: Props) {
  const [myLeave, setMyLeave] = useState(DEFAULT_LEAVE);
  const [myExclude, setMyExclude] = useState<number[]>([]);
  // 내가 피하고 싶은 기간(날짜로 정하기). 초대한 친구의 기간과 합쳐서 계산한다
  const [myAvoid, setMyAvoid] = useState<AvoidRange[]>([]);
  const [result, setResult] = useState<Plan[] | null>(null);
  const { toast, show } = useToast();

  // Amplitude: 친구가 초대 링크를 열었다
  useEffect(() => {
    track("invite_funnel", { stage: "opened" });
  }, []);

  useEffect(() => {
    if (invalid) show("초대 링크의 값이 이상해서 기본값으로 바꿨어요");
  }, [invalid, show]);

  const hostAvoidItems = [...hostExclude.map((m) => `${m}월`), ...hostAvoid.map(rangeLabel)];

  // 카드 한 장: 같이 쉬는 연휴와 각자 쓰는 연차
  const renderPlan = (plan: Plan, play: boolean) => {
    const used = plan.leaveDates.length;
    return (
      <>
        <h2 className={TITLE}>
          둘 다 연차 {used}개씩 쓰면{"\n"}
          <span className="text-yg-primary">{planStats(plan).totalDays}일</span> 같이 쉴 수 있어요
        </h2>
        <p className={`${SUB} mt-2`}>{longRange(plan.start, plan.end, " ~ ")}</p>
        <p className={HINT}>{holidayLine(plan, ", ")}</p>
        <div className="mt-3">
          <TossCalendar plan={plan} play={play} withFriend />
        </div>
        <h3 className="mt-4 text-[15px] font-bold">각자 이렇게 써요</h3>
        <p className="mt-0.5 text-[12px] text-yg-text-weak">반반 동그라미 날에 둘 다 연차를 써요</p>
        <ul className="mt-1 divide-y divide-yg-surface">
          {[
            { who: "나", left: myLeave - used, color: "bg-yg-primary" },
            { who: "친구", left: hostLeave - used, color: "bg-yg-friend" },
          ].map((p) => (
            <li key={p.who} className="flex items-center gap-3 py-3">
              <span className={`flex size-[34px] shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white ${p.color}`}>{p.who}</span>
              <span className="min-w-0 flex-1 text-[15px] font-semibold text-yg-text-strong">연차 {used}개 써요</span>
              <span className="num shrink-0 text-[13px] text-yg-text-weak">
                남는 연차 <b className="font-bold text-yg-text-strong">{p.left}개</b>
              </span>
            </li>
          ))}
        </ul>
      </>
    );
  };

  return (
    <div className={SCREEN}>
      {result !== null && result.length > 0 ? (
        <TossSwipe plans={result} renderCard={renderPlan} />
      ) : (
      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]">
        {result === null ? (
          <div className="space-y-7">
            <div>
              <h1 className={TITLE}>
                친구는 연차{"\n"}
                <span className="text-yg-friend">{hostLeave}개</span> 남았어요
              </h1>
              <p className={`${SUB} mt-2`}>
                2027~2028년에 같이 쉴 날을 찾고 있어요
                {hostAvoidItems.length > 0 && <span className="block">{hostAvoidItems.join(", ")}은 피하고 싶대요</span>}
              </p>
            </div>
            <div className="space-y-4">
              <h2 className="text-[17px] font-bold">내 남은 연차는 몇 개예요?</h2>
              <TossStepper boxed value={myLeave} onChange={setMyLeave} max={MAX_LEAVE} />
            </div>
            <div className="space-y-3">
              <div>
                <h2 className="text-[17px] font-bold">피하고 싶은 달이 있나요?</h2>
                <p className={SUB}>없으면 그냥 넘어가도 돼요</p>
              </div>
              <TossMonths selected={myExclude} onToggle={(m) => setMyExclude((p) => (p.includes(m) ? p.filter((x) => x !== m) : [...p, m]))} />
              <TossAvoid months={myExclude} ranges={myAvoid} onMonthsChange={setMyExclude} onRangesChange={setMyAvoid} source="invite" hideMonths />
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col justify-center gap-2 text-center">
            <p className="text-lg font-bold">겹치는 연휴가 없어요</p>
            <p className={SUB}>피하고 싶은 달이나 연차 수를 바꿔 보세요</p>
          </div>
        )}
      </div>
      )}
      <div className="pt-3">
        {result === null ? (
          <button type="button" className={PRIMARY} onClick={() => {
              const plans = commonPlans(hostLeave, hostExclude, myLeave, myExclude, [...hostAvoid, ...myAvoid]);
              setResult(plans);
              // Amplitude: 친구가 같이 쉬는 날을 찾았고, 겹치는 조합이 몇 개 나왔는지
              track("invite_funnel", { stage: "searched", matches: plans.length });
            }}>
            같이 쉬는 날 찾기
          </button>
        ) : (
          <button type="button" className={SECONDARY} onClick={() => setResult(null)}>
            다시 입력하기
          </button>
        )}
      </div>
      {toast}
    </div>
  );
}
