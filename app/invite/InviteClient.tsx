"use client";

import { useEffect, useState } from "react";
import LeaveStepper from "@/components/LeaveStepper";
import Legend from "@/components/Legend";
import MonthCalendar from "@/components/MonthCalendar";
import MonthToggle from "@/components/MonthToggle";
import { useToast } from "@/components/Toast";
import { labelDate, planStats } from "@/lib/calendar";
import { commonPlans } from "@/lib/common";
import { DEFAULT_LEAVE } from "@/lib/invite";
import type { Plan } from "@/lib/types";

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

  useEffect(() => {
    if (invalid) show("초대 링크의 값이 이상해서 기본값으로 바꿨어요");
  }, [invalid, show]);

  const toggleMonth = (month: number) =>
    setMyExclude((prev) =>
      prev.includes(month) ? prev.filter((m) => m !== month) : [...prev, month],
    );

  const handleFind = () => setResult(commonPlans(hostLeave, hostExclude, myLeave, myExclude));

  return (
    <>
      <div className="space-y-8 lg:grid lg:grid-cols-[400px_1fr] lg:items-start lg:gap-12 lg:space-y-0">
        <section className="space-y-8 lg:sticky lg:top-8">
          <header className="space-y-3 rounded-2xl bg-tint p-4">
            <p className="text-sm font-bold text-accent">연차각</p>
            <h1 className="text-xl font-bold">친구가 같이 쉬는 날을 찾고 있어요</h1>
            <p className="text-sm text-gray-700">
              친구는 연차 {hostLeave}개
              {hostExclude.length > 0 && ` · ${hostExclude.map((m) => `${m}월`).join(", ")} 제외`}
            </p>
          </header>

          <div className="space-y-3">
            <p className="text-sm font-medium">내 남은 연차</p>
            <LeaveStepper value={myLeave} onChange={setMyLeave} />
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium">피하고 싶은 달</p>
            <MonthToggle selected={myExclude} onToggle={toggleMonth} />
          </div>

          <button
            type="button"
            onClick={handleFind}
            className="w-full rounded-xl bg-accent py-4 text-lg font-bold text-white"
          >
            같이 쉬는 날 찾기
          </button>
        </section>

        <section className="space-y-4">
          {result === null ? (
            <p className="hidden rounded-2xl border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500 lg:block">
              &quot;같이 쉬는 날 찾기&quot;를 누르면
              <br />
              둘 다 쉬는 조합이 여기에 나와요
            </p>
          ) : (
            <>
              <Legend />
              {result.length === 0 ? (
                <p className="rounded-2xl border border-gray-200 bg-white p-6 text-center text-sm">
                  겹치는 연휴가 없어요
                </p>
              ) : (
                result.map((plan) => {
                  const { totalDays, leaveCount } = planStats(plan);
                  return (
                    <article
                      key={plan.id}
                      className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4"
                    >
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-bold">{totalDays}일 연휴</span>
                        <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">
                          연차 {leaveCount}개
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        {labelDate(plan.start)} ~ {labelDate(plan.end)}
                      </p>
                      <div className="grid gap-5 md:grid-cols-2">
                        {["나", "친구"].map((who) => (
                          <div key={who} className="space-y-2">
                            <p className="text-xs font-bold text-gray-500">{who}</p>
                            <MonthCalendar plan={plan} />
                          </div>
                        ))}
                      </div>
                      <p className="text-sm">{plan.why}</p>
                    </article>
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
