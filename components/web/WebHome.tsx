"use client";

import { useState } from "react";
import ChipGroup from "@/components/ChipGroup";
import ConditionSuggestions from "@/components/ConditionSuggestions";
import Legend from "@/components/Legend";
import MonthCalendar from "@/components/MonthCalendar";
import { useToast } from "@/components/Toast";
import { usePlanActions } from "@/components/usePlanActions";
import { usePlanner } from "@/components/usePlanner";
import { CHIP_OPTIONS, MAX_CONDITION } from "@/lib/api";
import { labelDate, planStats } from "@/lib/calendar";
import { DEFAULT_LEAVE } from "@/lib/invite";
import { efficiency, planTitle } from "@/lib/text";
import CompactStepper from "./CompactStepper";
import YearOverview from "./YearOverview";

const OVERVIEW_LEGEND = [
  { label: "연차", className: "bg-ink" },
  { label: "공휴일", className: "border border-accent bg-tint" },
  { label: "주말", className: "bg-gray-200" },
];

export default function WebHome() {
  const [leave, setLeave] = useState(DEFAULT_LEAVE);
  const [chips, setChips] = useState<string[]>(["최대한 길게"]);
  const [condition, setCondition] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { toast, show } = useToast();
  const planner = usePlanner(show);
  const { addCalendar, copyInvite } = usePlanActions(show);

  const result = planner.result;
  const plans = result?.plans ?? [];
  const selected = plans.find((p) => p.id === selectedId) ?? plans[0] ?? null;
  const top = plans[0] ? planStats(plans[0]) : null;

  const toggleChip = (chip: string) =>
    setChips((prev) => (prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]));

  const handleRecalc = async () => {
    const text = condition.trim();
    setSubmitted(text);
    const next = await planner.run({ leave, chips, condition: text });
    setSelectedId(next.plans[0]?.id ?? null);
  };

  return (
    <div>
      <header className="flex items-center justify-between pb-8">
        <div className="flex items-center gap-2">
          <span className="flex items-end gap-0.5" aria-hidden>
            <span className="h-2 w-2 rounded-sm bg-ink" />
            <span className="h-3 w-2 rounded-sm bg-ink" />
            <span className="h-4 w-2 rounded-sm bg-accent" />
          </span>
          <span className="text-xl font-bold">연차각</span>
        </div>
        <span className="text-sm font-bold">2027 연차각</span>
      </header>

      <div className="grid grid-cols-[280px_1fr] items-start gap-6">
        <aside className="sticky top-8 space-y-4">
          <section className="space-y-4 rounded-2xl bg-white p-5">
            <p className="text-sm font-bold">남은 연차</p>
            <CompactStepper value={leave} onChange={setLeave} />
            <ChipGroup options={CHIP_OPTIONS} selected={chips} onToggle={toggleChip} />
          </section>

          <section className="space-y-3 rounded-2xl bg-white p-5">
            <p className="text-sm font-bold">AI에게 더 말해주세요</p>
            {submitted && (
              <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-tr-md bg-ink px-3 py-2 text-sm text-white">
                {submitted}
              </p>
            )}
            {result?.note && (
              <p className="mr-auto w-fit max-w-[90%] rounded-2xl rounded-tl-md bg-gray-100 px-3 py-2 text-sm">
                {result.note}
              </p>
            )}
            <label htmlFor="web-condition" className="block text-xs text-gray-500">
              조건 추가
            </label>
            <textarea
              id="web-condition"
              rows={3}
              maxLength={MAX_CONDITION}
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              placeholder="예: 6월은 빼줘"
              className="w-full resize-none rounded-xl border border-gray-200 bg-paper p-3 text-sm outline-none focus:border-ink"
            />
            <ConditionSuggestions condition={condition} max={MAX_CONDITION} onChange={setCondition} />
            <p className="text-right text-xs text-gray-500">
              {condition.length}/{MAX_CONDITION}
            </p>
            <button
              type="button"
              onClick={handleRecalc}
              disabled={planner.loading}
              className="w-full rounded-xl bg-accent py-3 font-bold text-white disabled:opacity-60"
            >
              {planner.loading ? "연차각 재보는 중…" : "연차각 재보기"}
            </button>
          </section>
        </aside>

        <div className="space-y-6">
          <div className="flex items-end justify-between gap-6">
            {top ? (
              <h1 className="text-[44px] font-bold leading-[1.15] tracking-tight">
                연차 <span className="text-accent">{top.leaveCount}개</span>로{" "}
                <span className="text-accent">{top.totalDays}일</span>,
                <br />
                2027 연차각 나왔습니다
              </h1>
            ) : result ? (
              <h1 className="text-[44px] font-bold leading-[1.15] tracking-tight">
                조건에 맞는 연휴가
                <br />
                <span className="text-accent">없어요</span>
              </h1>
            ) : (
              <h1 className="text-[44px] font-bold leading-[1.15] tracking-tight">
                남은 연차로 가장 길게 쉬는
                <br />
                <span className="text-accent">2027년 연휴</span>를 찾아드려요
              </h1>
            )}
            <p className="flex shrink-0 items-center gap-3 pb-2 text-xs text-gray-600">
              {OVERVIEW_LEGEND.map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1.5">
                  <span className={`inline-block h-3 w-3 rounded-sm ${item.className}`} />
                  {item.label}
                </span>
              ))}
            </p>
          </div>

          {result && plans.length === 0 && (
            <p className="rounded-2xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
              칩이나 추가 조건을 바꿔서 다시 재보세요.
            </p>
          )}

          {selected && (
            <>
              <div className="grid grid-cols-3 gap-3">
                {plans.map((plan) => {
                  const { totalDays, leaveCount } = planStats(plan);
                  const active = plan.id === selected.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedId(plan.id)}
                      className={`space-y-1.5 rounded-2xl bg-white p-4 text-left ${
                        active ? "ring-2 ring-ink" : "ring-1 ring-transparent hover:ring-gray-300"
                      }`}
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-base font-bold break-keep">{planTitle(plan)}</span>
                        <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-bold">
                          연차 {leaveCount}개
                        </span>
                      </span>
                      <span className="block text-xs text-gray-600">
                        {labelDate(plan.start)} ~ {labelDate(plan.end)} · {totalDays}일
                      </span>
                      <span className="block text-xs font-bold">
                        {efficiency(plan)}
                        {plan.notPreferred && (
                          <span className="ml-1.5 font-normal text-gray-500">· 선호 달 아님</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <section className="grid grid-cols-[1fr_1.2fr] gap-6 rounded-2xl bg-white p-6">
                <div className="space-y-3">
                  <h2 className="text-2xl font-bold">
                    {planTitle(selected)} {planStats(selected).totalDays}일
                  </h2>
                  <p className="text-sm text-gray-600">
                    {labelDate(selected.start)} ~ {labelDate(selected.end)}
                  </p>
                  <div className="space-y-1 rounded-xl bg-paper p-4">
                    <p className="text-xs font-bold">왜 이 조합이에요?</p>
                    <p className="text-sm">{selected.why}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <MonthCalendar plan={selected} />
                  <Legend />
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => addCalendar(selected)}
                      className="rounded-xl bg-ink py-3 font-bold text-white"
                    >
                      캘린더에 담기
                    </button>
                    <button
                      type="button"
                      onClick={() => result && copyInvite(result.leave, result.excludeMonths)}
                      className="rounded-xl bg-accent py-3 font-bold text-white"
                    >
                      친구랑 맞춰보기
                    </button>
                  </div>
                </div>
              </section>
            </>
          )}

          <section className="space-y-3">
            <h2 className="text-lg font-bold">2027 한눈에 보기</h2>
            <YearOverview selected={selected} />
            <p className="text-xs text-gray-500">
              공휴일은 2027년 월력요항 기준이에요. 테두리는 선택한 연휴가 걸친 달이에요.
            </p>
          </section>
        </div>
      </div>
      {toast}
    </div>
  );
}
