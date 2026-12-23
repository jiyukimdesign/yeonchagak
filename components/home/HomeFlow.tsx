"use client";

import { useEffect, useRef, useState } from "react";
import { CHIP_OPTIONS, MAX_HALF } from "@/lib/api";
import { CONDITION_LABELS, resolveConditions } from "@/lib/conditions";
import { DEFAULT_LEAVE } from "@/lib/invite";
import ChipGroup from "@/components/ChipGroup";
import LeaveStepper from "@/components/LeaveStepper";
import MonthToggle from "@/components/MonthToggle";
import PlayStyleCards from "@/components/PlayStyleCards";
import { useToast } from "@/components/Toast";
import { usePlanActions } from "@/components/usePlanActions";
import { usePlanner } from "@/components/usePlanner";
import { Button } from "@/components/ui/button";
import { hasYearSummary } from "@/lib/yearSummary";
import CalendarSheet from "@/components/CalendarSheet";
import { buildHeadline, type HeadlinePart } from "@/lib/headline";
import { track } from "@/lib/track";
import type { Plan } from "@/lib/types";
import ResultPager from "./ResultPager";

const toggle = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

const TITLES = ["남은 연차가\n몇 개예요?", "반차도\n있나요?", "어떻게\n쉬고 싶어요?", "피하고 싶은 달이\n있어요?"];
const LAST_STEP = TITLES.length - 1;

/** 메인: 스크롤 없이 한 화면에 한 가지만 묻는 3단계 입력 → 조합 카드를 한 장씩 넘기는 결과 */
export default function HomeFlow() {
  const [view, setView] = useState<"input" | "result">("input");
  const [step, setStep] = useState(0);
  const [sheetPlan, setSheetPlan] = useState<Plan | null>(null);
  const [headline, setHeadline] = useState<HeadlinePart[]>([]);
  const [leave, setLeave] = useState(DEFAULT_LEAVE);
  // 반차는 건너뛸 수 있게 기본 0개
  const [half, setHalf] = useState(0);
  const [chips, setChips] = useState<string[]>([]);
  const [excludeMonths, setExcludeMonths] = useState<number[]>([]);
  const [extras, setExtras] = useState<string[]>([]);
  const { toast, show } = useToast();
  const planner = usePlanner(show);
  const { addCalendar, addAllCalendar, copyInvite } = usePlanActions(show, { invitePath: "/green/invite" });
  const result = planner.result;
  // 3단계에서 아무것도 안 고르고 "다음"을 누른 횟수. 늘 때마다 선택지가 다시 흔들린다
  const [shake, setShake] = useState(0);
  const needChip = step === 2 && chips.length === 0;
  const shaking = shake > 0 && needChip;
  const goNext = () => {
    if (needChip) setShake((n) => n + 1);
    else {
      setShake(0);
      setStep(step + 1);
    }
  };

  // Amplitude: 입력 단계가 열릴 때마다 보낸다. 앞 단계에서 머문 시간으로 이탈 지점을 본다
  const stepOpenedAt = useRef(Date.now());
  useEffect(() => {
    const now = Date.now();
    track("step_viewed", { step: step + 1, seconds_on_previous: Math.round((now - stepOpenedAt.current) / 1000) });
    stepOpenedAt.current = now;
  }, [step]);

  const handleRecalc = async () => {
    const startedAt = Date.now();
    const next = await planner.run({ leave, half, chips, condition: "", excludeMonths, ...resolveConditions(extras) });
    // Amplitude: 어떤 조건으로 결과가 나왔는지(글로 쓴 값은 보내지 않는다)
    track("plan_generated", {
      leave,
      half,
      chips,
      extras,
      exclude_months_count: excludeMonths.length,
      plans_count: next.plans.length,
      duration_ms: Date.now() - startedAt,
      empty: next.plans.length === 0,
      // 토스 빌드는 서버를 안 불러서 used_fallback 대신 calc: "local"을 보낸다
      ...(next.local ? { calc: "local" } : { used_fallback: next.usedFallback }),
    });
    // 계산할 때 고른 칩과 나온 조합 전체 기준으로 헤드라인 문구를 정한다
    setHeadline(buildHeadline(next.plans, chips));
    setView("result");
  };

  return (
    <div className="fixed inset-0 z-10 mx-auto flex w-full max-w-[480px] flex-col gap-3.5 overflow-hidden bg-paper px-4 pb-5 pt-5">
      {view === "result" && result ? (
        <ResultPager
          plans={result.plans}
          headline={headline}
          note={result.note}
          onAddCalendar={setSheetPlan}
          yearSummary={hasYearSummary(chips, result.plans)}
          leaveTotal={result.leave}
          onSummaryViewed={() => track("plan_card_viewed", { card_index: 0, is_summary: true, cards_total: result.plans.length, chips })}
          onAddAll={addAllCalendar}
          onCardViewed={(index) => track("plan_card_viewed", { card_index: index + 1, cards_total: result.plans.length, chips })}
          onInvite={() => copyInvite(result.leave, result.excludeMonths)}
          onBack={() => {
            setStep(0);
            setView("input");
          }}
        />
      ) : (
        <>
          <p className="num py-2 text-center text-sm font-black tracking-wider text-gray-500">
            STAGE {step + 1} / {TITLES.length}
          </p>
          <div className="flex gap-2" aria-hidden>
            {TITLES.map((_, i) => (
              <span key={i} className={`h-2.5 flex-1 rounded-full ${i <= step ? "bg-board" : "bg-gray-300"}`} />
            ))}
          </div>
          <h1 className={`${step <= 2 ? "pl-1.5" : ""} whitespace-pre-line pt-4 ${step === 2 ? "pb-4" : "pb-0"} font-[family-name:var(--font-jua),var(--font-noto)] text-[34px] font-normal leading-[1.25] tracking-tight`}>
            {TITLES[step]}
          </h1>
          {/* 설명 한 줄은 큰 제목에 바짝 붙이고 아래 블록과는 띄운다 */}
          <div className={`flex-1 space-y-5 ${step === 2 ? "" : "-mt-3"}`}>
            {step === 0 && (
              <div className="space-y-7">
                <p className="pl-1.5 text-sm text-gray-600">2027~2028년 공휴일을 기준으로 계산해요.</p>
                <LeaveStepper value={leave} onChange={setLeave} />
              </div>
            )}
            {step === 1 && (
              <div className="space-y-7">
                <p className="pl-1.5 text-sm text-gray-600">없으면 그냥 넘어가도 돼요.<br />반차는 연휴 앞뒤에 붙여서 0.5일씩 더 쉬어요.</p>
                <LeaveStepper value={half} onChange={setHalf} max={MAX_HALF} label="내 반차 블록" noun="반차" half />
              </div>
            )}
            {step === 2 && (
              <>
                <div
                  key={shake}
                  style={shaking ? { animation: "shake 400ms ease-in-out" } : undefined}
                  className="space-y-2 motion-reduce:!animate-none"
                >
                  <style>{"@keyframes shake{0%,100%{transform:none}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}"}</style>
                  <p className="pl-1.5 text-sm font-bold">
                    플레이 방식{" "}
                    <span role="status" className={`font-normal ${shaking ? "!font-bold text-ink" : "text-gray-500"}`}>
                      {shaking ? "하나 이상 골라 주세요" : "여러 개 골라도 돼요"}
                    </span>
                  </p>
                  <PlayStyleCards options={CHIP_OPTIONS} selected={chips} onToggle={(c) => setChips((p) => toggle(p, c))} />
                </div>
                <div className="space-y-2">
                  <p className="pl-1.5 text-sm font-bold text-gray-500">조건</p>
                  <ChipGroup options={CONDITION_LABELS} selected={extras} onToggle={(e) => setExtras((p) => toggle(p, e))} compact />
                </div>
              </>
            )}
            {step === 3 && (
              <div className="space-y-7">
                <p className="text-sm text-gray-600">없으면 그냥 넘어가도 돼요.</p>
                <MonthToggle selected={excludeMonths} onToggle={(m) => setExcludeMonths((p) => toggle(p, m))} />
              </div>
            )}
          </div>
          <div className="grid grid-cols-[1fr_2fr] gap-3">
            <Button type="button" variant="line" size="cta" disabled={step === 0} onClick={() => setStep(step - 1)}>
              이전
            </Button>
            {step < LAST_STEP ? (
              <Button type="button" variant="accent" size="cta" className={needChip ? "opacity-50" : undefined} onClick={goNext}>
                다음
              </Button>
            ) : (
              <Button type="button" variant="accent" size="cta" onClick={handleRecalc} disabled={planner.loading} className="text-lg font-black">
                {planner.loading ? "재보는 중…" : "연차각 재보기"}
              </Button>
            )}
          </div>
        </>
      )}
      <CalendarSheet
        open={sheetPlan !== null}
        onPick={(target) => (sheetPlan ? addCalendar(sheetPlan, target, result ? result.plans.indexOf(sheetPlan) : 0) : undefined)}
        onClose={() => setSheetPlan(null)}
      />
      {toast}
    </div>
  );
}
