"use client";

import { useState } from "react";
import ChipGroup from "@/components/ChipGroup";
import ConditionSuggestions from "@/components/ConditionSuggestions";
import Legend from "@/components/Legend";
import Logo from "@/components/Logo";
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
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const OVERVIEW_LEGEND = [
  { label: "연차", className: "bg-ink" },
  { label: "공휴일", className: "border border-brand bg-tint" },
  { label: "주말", className: "bg-gray-200" },
];

const HEADLINE = "text-[44px] font-bold leading-[1.15] tracking-tight";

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
        <Logo />
        <span className="text-sm font-bold">2027 연차각</span>
      </header>

      <div className="grid grid-cols-[280px_1fr] items-start gap-6">
        <aside className="sticky top-8 space-y-4">
          <section className="space-y-4 rounded-panel bg-white p-5">
            <p className="text-sm font-bold">남은 연차</p>
            <CompactStepper value={leave} onChange={setLeave} />
            <ChipGroup options={CHIP_OPTIONS} selected={chips} onToggle={toggleChip} />
          </section>

          <section className="space-y-3 rounded-panel bg-white p-5">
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
            <Textarea
              id="web-condition"
              rows={3}
              maxLength={MAX_CONDITION}
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              placeholder="예: 6월은 빼줘"
              className="resize-none rounded-control border-gray-200 bg-paper p-3 text-sm"
            />
            <ConditionSuggestions condition={condition} max={MAX_CONDITION} onChange={setCondition} />
            <p className="num text-right text-xs text-gray-500">
              {condition.length}/{MAX_CONDITION}
            </p>
            <Button
              type="button"
              variant="accent"
              size="cta"
              onClick={handleRecalc}
              disabled={planner.loading}
              className="w-full"
            >
              {planner.loading ? "연차각 재보는 중…" : "연차각 재보기"}
            </Button>
          </section>
        </aside>

        <div className="space-y-6">
          <div className="flex items-end justify-between gap-6">
            {top ? (
              <h1 className={HEADLINE}>
                연차 <span className="num text-brand">{top.leaveCount}개</span>로{" "}
                <span className="num text-brand">{top.totalDays}일</span>,
                <br />
                2027 연차각 나왔습니다
              </h1>
            ) : result ? (
              <h1 className={HEADLINE}>
                조건에 맞는 연휴가
                <br />
                <span className="text-brand">없어요</span>
              </h1>
            ) : (
              <h1 className={HEADLINE}>
                남은 연차로 가장 길게 쉬는
                <br />
                <span className="text-brand">2027년 연휴</span>를 찾아드려요
              </h1>
            )}
            <p className="flex shrink-0 items-center gap-3 pb-2 text-xs text-gray-600">
              {OVERVIEW_LEGEND.map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1.5">
                  <span className={`inline-block h-3 w-3 rounded-[4px] ${item.className}`} />
                  {item.label}
                </span>
              ))}
            </p>
          </div>

          {result && plans.length === 0 && (
            <p className="rounded-panel border border-dashed border-gray-300 p-8 text-center text-sm text-gray-600">
              칩이나 추가 조건을 바꿔서 다시 재보세요.
            </p>
          )}

          {selected && (
            <>
              <div className="reveal grid grid-cols-3 gap-3">
                {plans.map((plan) => {
                  const { totalDays, leaveCount } = planStats(plan);
                  const active = plan.id === selected.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedId(plan.id)}
                      className={`space-y-2 rounded-panel bg-white p-4 text-left transition-shadow ${
                        active ? "ring-2 ring-ink" : "ring-1 ring-line hover:ring-gray-400"
                      }`}
                    >
                      <span className="flex items-end justify-between gap-2">
                        <span className="flex items-baseline gap-0.5">
                          <span className="num text-[32px] font-bold leading-none">{totalDays}</span>
                          <span className="text-sm font-bold">일</span>
                        </span>
                        <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-bold">
                          연차 <span className="num">{leaveCount}</span>개
                        </span>
                      </span>
                      <span className="block text-sm font-bold">{planTitle(plan)}</span>
                      <span className="num block text-xs text-gray-600">
                        {labelDate(plan.start)} ~ {labelDate(plan.end)}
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

              <section
                className="reveal grid grid-cols-[1fr_1.2fr] gap-6 rounded-panel bg-white p-6"
                style={{ "--d": "100ms" } as React.CSSProperties}
              >
                <div className="space-y-3">
                  <h2 className="text-2xl font-bold">
                    {planTitle(selected)} <span className="num">{planStats(selected).totalDays}</span>일
                  </h2>
                  <p className="num text-sm text-gray-600">
                    {labelDate(selected.start)} ~ {labelDate(selected.end)}
                  </p>
                  <div className="space-y-1 rounded-control bg-paper p-4">
                    <p className="text-xs font-bold">왜 이 조합이에요?</p>
                    <p className="text-sm">{selected.why}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <MonthCalendar plan={selected} />
                  <Legend />
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <Button type="button" variant="ink" size="cta" onClick={() => addCalendar(selected)}>
                      캘린더에 담기
                    </Button>
                    <Button
                      type="button"
                      variant="accent"
                      size="cta"
                      onClick={() => result && copyInvite(result.leave, result.excludeMonths)}
                    >
                      친구랑 맞춰보기
                    </Button>
                  </div>
                </div>
              </section>
            </>
          )}

          <section className="space-y-3">
            <h2 className="text-lg font-bold">
              <span className="num">2027</span> 한눈에 보기
            </h2>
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
