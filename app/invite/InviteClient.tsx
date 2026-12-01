"use client";

import { useEffect, useState, type CSSProperties } from "react";
import LeaveStepper from "@/components/LeaveStepper";
import Legend from "@/components/Legend";
import Logo from "@/components/Logo";
import MonthCalendar from "@/components/MonthCalendar";
import MonthToggle from "@/components/MonthToggle";
import { useToast } from "@/components/Toast";
import { labelDate, planStats } from "@/lib/calendar";
import { commonPlans } from "@/lib/common";
import { track } from "@/lib/track";
import { DEFAULT_LEAVE } from "@/lib/invite";
import type { Plan } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Props {
  hostLeave: number;
  hostExclude: number[];
  invalid: boolean;
}

export default function InviteClient({ hostLeave, hostExclude, invalid }: Props) {
  const [myLeave, setMyLeave] = useState(DEFAULT_LEAVE);
  const [myExclude, setMyExclude] = useState<number[]>([]);
  const [result, setResult] = useState<Plan[] | null>(null);
  const { toast, show } = useToast();

  // Amplitude: 친구가 초대 링크를 열었다
  useEffect(() => {
    track("invite_funnel", { stage: "opened" });
  }, []);

  useEffect(() => {
    if (invalid) show("초대 링크의 값이 이상해서 기본값으로 바꿨어요");
  }, [invalid, show]);

  const toggleMonth = (month: number) =>
    setMyExclude((prev) =>
      prev.includes(month) ? prev.filter((m) => m !== month) : [...prev, month],
    );

  const handleFind = () => {
    const plans = commonPlans(hostLeave, hostExclude, myLeave, myExclude);
    setResult(plans);
    // Amplitude: 친구가 같이 쉬는 날을 찾았고, 겹치는 조합이 몇 개 나왔는지
    track("invite_funnel", { stage: "searched", matches: plans.length });
  };

  return (
    <>
      <div className="space-y-8 lg:grid lg:grid-cols-[400px_1fr] lg:items-start lg:gap-12 lg:space-y-0">
        <section className="space-y-8 lg:sticky lg:top-8">
          <header className="space-y-4 rounded-panel bg-pink-soft p-5">
            <Logo />
            <h1 className="text-[22px] font-bold leading-tight tracking-tight">
              친구가 같이 쉬는 날을 찾고 있어요
            </h1>
            <p className="text-sm text-gray-700">
              친구는 연차 <span className="num">{hostLeave}</span>개
              {hostExclude.length > 0 && ` · ${hostExclude.map((m) => `${m}월`).join(", ")} 제외`}
            </p>
          </header>

          <div className="space-y-3">
            <p className="text-sm font-bold">내 남은 연차</p>
            <LeaveStepper value={myLeave} onChange={setMyLeave} label="내 연차 블록" />
          </div>

          <div className="space-y-3">
            <p className="text-sm font-bold">피하고 싶은 달</p>
            <MonthToggle selected={myExclude} onToggle={toggleMonth} />
          </div>

          <Button type="button" variant="accent" size="cta" onClick={handleFind} className="w-full text-lg">
            같이 쉬는 날 찾기
          </Button>
        </section>

        <section className="space-y-4">
          {result === null ? (
            <p className="hidden rounded-panel border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500 lg:block">
              &quot;같이 쉬는 날 찾기&quot;를 누르면
              <br />
              둘 다 쉬는 조합이 여기에 나와요
            </p>
          ) : (
            <>
              <Legend />
              {result.length === 0 ? (
                <div className="space-y-2 rounded-panel border border-dashed border-gray-300 p-8 text-center">
                  <p className="font-bold">겹치는 연휴가 없어요</p>
                  <p className="text-sm text-gray-600">
                    피하고 싶은 달이나 연차 수를 바꿔서 다시 찾아보세요.
                  </p>
                </div>
              ) : (
                result.map((plan, i) => {
                  const { totalDays } = planStats(plan);
                  return (
                    <Card
                      key={plan.id}
                      className="reveal block space-y-5 rounded-panel bg-board p-5 text-white shadow-none ring-0"
                      style={{ "--d": `${i * 80}ms` } as CSSProperties}
                    >
                      <div className="space-y-2">
                        <div className="flex items-end justify-between gap-3">
                          <p className="flex items-baseline gap-1">
                            <span className="num text-[44px] font-black leading-none">{totalDays}</span>
                            <span className="text-lg font-bold">일 연휴</span>
                          </p>
                        </div>
                        <p className="num text-sm text-white/60">
                          {labelDate(plan.start)} ~ {labelDate(plan.end)}
                        </p>
                      </div>
                      <div className="grid gap-5 md:grid-cols-2">
                        {["나", "친구"].map((who) => (
                          <div key={who} className="space-y-2">
                            <p className="text-xs font-bold text-white/60">{who}</p>
                            <MonthCalendar plan={plan} />
                          </div>
                        ))}
                      </div>
                      <p className="rounded-control bg-board-deep px-4 py-3 text-sm text-white/90">{plan.why}</p>
                    </Card>
                  );
                })
              )}
            </>
          )}
        </section>
      </div>
      {toast}
    </>
  );
}
