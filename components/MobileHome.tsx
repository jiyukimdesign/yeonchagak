"use client";

import { useState } from "react";
import { CHIP_OPTIONS, MAX_CONDITION } from "@/lib/api";
import { planStats } from "@/lib/calendar";
import { DEFAULT_LEAVE } from "@/lib/invite";
import ChipGroup from "./ChipGroup";
import ConditionSuggestions from "./ConditionSuggestions";
import LeaveStepper from "./LeaveStepper";
import Legend from "./Legend";
import Logo from "./Logo";
import PlanCard from "./PlanCard";
import { useToast } from "./Toast";
import { usePlanActions } from "./usePlanActions";
import { usePlanner } from "./usePlanner";

export default function MobileHome() {
  const [view, setView] = useState<"input" | "result">("input");
  const [leave, setLeave] = useState(DEFAULT_LEAVE);
  const [chips, setChips] = useState<string[]>(["최대한 길게"]);
  const [condition, setCondition] = useState("");
  const { toast, show } = useToast();
  const planner = usePlanner(show);
  const { addCalendar, copyInvite } = usePlanActions(show);
  const result = planner.result;

  const toggleChip = (chip: string) =>
    setChips((prev) => (prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]));

  const handleRecalc = async () => {
    await planner.run({ leave, chips, condition: condition.trim() });
    setView("result");
    window.scrollTo(0, 0);
  };

  if (view === "result" && result) {
    const top = result.plans[0] ? planStats(result.plans[0]) : null;
    return (
      <>
        <section className="space-y-5">
          {top ? (
            <>
              <div className="space-y-2">
                <h1 className="text-[28px] font-bold leading-[1.25] tracking-tight">
                  연차 <span className="num text-accent">{top.leaveCount}개</span>로{" "}
                  <span className="num text-accent">{top.totalDays}일</span> 쉬어요
                </h1>
                {result.note && <p className="text-sm text-gray-600">{result.note}</p>}
              </div>
              <Legend />
              <div className="space-y-4">
                {result.plans.map((plan, i) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    index={i}
                    onAddCalendar={() => addCalendar(plan)}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-2 rounded-panel border border-dashed border-gray-300 p-8 text-center">
              <p className="font-bold">조건에 맞는 연휴가 없어요</p>
              <p className="text-sm text-gray-600">칩이나 추가 조건을 바꿔서 다시 재보세요.</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => copyInvite(result.leave, result.excludeMonths)}
              className="btn-accent"
            >
              친구랑 맞춰보기
            </button>
            <button type="button" onClick={() => setView("input")} className="btn-line">
              조건 바꾸기
            </button>
          </div>
        </section>
        {toast}
      </>
    );
  }

  return (
    <>
      <section className="space-y-8">
        <header className="space-y-5">
          <Logo />
          <h1 className="text-[28px] font-bold leading-[1.25] tracking-tight">
            2027년, 남은 연차 몇 개예요?
          </h1>
        </header>

        <LeaveStepper value={leave} onChange={setLeave} />

        <div className="space-y-3">
          <p className="text-sm font-bold">어떻게 쉬고 싶어요? (복수 선택)</p>
          <ChipGroup options={CHIP_OPTIONS} selected={chips} onToggle={toggleChip} />
        </div>

        <div className="space-y-3">
          <label htmlFor="condition" className="text-sm font-bold">
            추가 조건
          </label>
          <textarea
            id="condition"
            rows={2}
            maxLength={MAX_CONDITION}
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            placeholder="예: 6월은 빼줘"
            className="w-full resize-none rounded-control border border-gray-300 bg-white p-3 text-sm outline-none transition-colors focus:border-ink"
          />
          <ConditionSuggestions condition={condition} max={MAX_CONDITION} onChange={setCondition} />
          <p className="num text-right text-xs text-gray-500">
            {condition.length}/{MAX_CONDITION}
          </p>
        </div>

        <button
          type="button"
          onClick={handleRecalc}
          disabled={planner.loading}
          className="btn-accent w-full text-lg"
        >
          {planner.loading ? "연차각 재보는 중…" : "연차각 재보기"}
        </button>
      </section>
      {toast}
    </>
  );
}
