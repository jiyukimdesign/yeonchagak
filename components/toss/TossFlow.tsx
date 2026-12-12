"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CHIP_KEYFRAMES, chipMotion } from "@/components/chipMotion";
import { useToast } from "@/components/Toast";
import { usePlanActions } from "@/components/usePlanActions";
import { usePlanner } from "@/components/usePlanner";
import { CHIP_OPTIONS, MAX_HALF } from "@/lib/api";
import { CONDITION_LABELS, resolveConditions } from "@/lib/conditions";
import { DEFAULT_LEAVE, MAX_LEAVE } from "@/lib/invite";
import { track } from "@/lib/track";
import type { Plan } from "@/lib/types";
import TossMonths from "./TossMonths";
import TossResult from "./TossResult";
import TossSheet from "./TossSheet";
import TossStepper from "./TossStepper";
import { PRIMARY, SCREEN, SECONDARY, SUB, TITLE } from "./theme";

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

const CHIP_DESC: Record<(typeof CHIP_OPTIONS)[number], string> = {
  "최대한 길게": "연차를 몰아서 멀리 다녀와요",
  "연차 아끼기": "적게 쓰고 효율 좋은 연휴만",
  "골고루 쉬기": "한 달에 짧은 연휴 하나씩",
  "주말 붙이기": "주말에 이어서 쉬어요",
};

/** 선택지 앞 그림의 작은 블록 3개: 진함(1), 연함(0), 빈칸(x) */
const CHIP_BLOCKS: Record<(typeof CHIP_OPTIONS)[number], ("1" | "0" | "x")[]> = {
  // 5칸이라 양 끝은 아이콘 상자에 잘린다
  "최대한 길게": ["1", "1", "1", "1", "1"],
  // 진한 칸이 가운데에서 시작하고 앞은 비운다
  "연차 아끼기": ["x", "x", "1", "0", "0"],
  "골고루 쉬기": ["1", "0", "1"],
  "주말 붙이기": ["1", "0", "0"],
};

const SHAKE_KEYFRAMES = "@keyframes toss-shake{0%,100%{transform:none}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}";

function ChipIcon({ chip, on }: { chip: (typeof CHIP_OPTIONS)[number]; on: boolean }) {
  const strong = on ? "bg-[#3B6CF6]" : "bg-[#8B95A1]";
  const weak = on ? "bg-[#BFD2FC]" : "bg-[#D1D6DB]";
  return (
    <span aria-hidden className={`flex size-12 shrink-0 items-center justify-center gap-0.5 overflow-hidden rounded-xl ${on ? "bg-[#E8F0FE]" : "bg-[#F2F4F6]"}`}>
      {CHIP_BLOCKS[chip].map((b, i) => (
        <span
          key={i}
          style={on ? chipMotion(chip, i) : undefined}
          className={`h-2.5 shrink-0 motion-reduce:!animate-none rounded-[3px] w-2.5 ${b === "1" ? strong : b === "0" ? weak : ""}`} />
      ))}
    </span>
  );
}

const STEPS = 4;

export default function TossFlow() {
  const [view, setView] = useState<"input" | "result">("input");
  const [step, setStep] = useState(0);
  const [sheetPlan, setSheetPlan] = useState<Plan | null>(null);
  const [leave, setLeave] = useState(DEFAULT_LEAVE);
  const [half, setHalf] = useState(0);
  const [chips, setChips] = useState<string[]>([]);
  const [excludeMonths, setExcludeMonths] = useState<number[]>([]);
  const [extras, setExtras] = useState<string[]>([]);
  const { toast, show } = useToast();
  const planner = usePlanner(show);
  const { addCalendar, copyInvite } = usePlanActions(show);
  const result = planner.result;
  // 3단계에서 아무것도 안 고르고 "다음"을 누른 횟수. 늘 때마다 선택지가 다시 흔들린다
  const [shake, setShake] = useState(0);
  const needChip = step === 2 && chips.length === 0;
  const next = () => {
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

  const find = async () => {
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
      used_fallback: next.usedFallback,
    });
    setView("result");
  };

  const titles = [
    "남은 연차가\n몇 개예요?",
    "반차도\n있나요?",
    `연차 ${leave}개로\n어떻게 쉬고 싶어요?`,
    "피하고 싶은 달이\n있어요?",
  ];
  const subs = ["2027~2028년 공휴일 기준으로 계산해요", "없으면 그냥 넘어가도 돼요", "하나만 골라 주세요", "없으면 그냥 넘어가도 돼요"];

  return (
    <div className={SCREEN}>
      <style>{CHIP_KEYFRAMES + SHAKE_KEYFRAMES}</style>
      {view === "result" && result ? (
        <TossResult
          plans={result.plans}
          onCardViewed={(index) => track("plan_card_viewed", { card_index: index + 1, cards_total: result.plans.length, chips })}
          onAddCalendar={setSheetPlan}
          onInvite={() => copyInvite(result.leave, result.excludeMonths)}
          onBack={() => {
            setStep(0);
            setView("input");
          }}
        />
      ) : (
        <>
          <div className="flex h-10 items-center gap-3">
            <span className="h-1 flex-1 overflow-hidden rounded-full bg-[#F2F4F6]" aria-hidden>
              <span className="block h-full rounded-full bg-[#3B6CF6] transition-all" style={{ width: `${((step + 1) / STEPS) * 100}%` }} />
            </span>
            <span className="num text-sm text-[#8B95A1]">
              {step + 1}/{STEPS}
            </span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]">
            <h1 className={`${TITLE} mt-6 pl-1.5`}>{titles[step]}</h1>
            <p role="status" className={`${SUB} mt-2 pl-1.5 ${shake > 0 && needChip ? "!text-[#F04452]" : ""}`}>
              {shake > 0 && needChip ? "하나를 골라 주세요" : subs[step]}
            </p>
            <div className="mt-8">
              {step === 0 && (
                <div className="space-y-8">
                  <TossStepper boxed value={leave} onChange={setLeave} max={MAX_LEAVE} />
                  <div className="space-y-2">
                    <p className="pl-1.5 text-sm text-[#8B95A1]">빠르게 고르기</p>
                    <div className="grid grid-cols-4 gap-2">
                      {[5, 10, 15, 20].map((n) => (
                        <button key={n} type="button" onClick={() => setLeave(n)} className={`h-12 rounded-xl text-[15px] font-bold ${leave === n ? "bg-[#E8F0FE] text-[#3B6CF6]" : "bg-[#F2F4F6] text-[#4E5968]"}`}>
                          {n}개
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {step === 1 && (
                <div className="space-y-6">
                  <TossStepper boxed value={half} onChange={setHalf} max={MAX_HALF} />
                  <p className="rounded-2xl bg-[#F9FAFB] p-4 text-sm leading-relaxed text-[#4E5968]">
                    반차는 연휴 앞뒤에 붙여서 0.5일씩 더 쉬어요.
                  </p>
                </div>
              )}
              {step === 2 && (
                <div
                  key={shake}
                  style={shake > 0 && needChip ? { animation: "toss-shake 400ms ease-in-out" } : undefined}
                  className="space-y-2.5 motion-reduce:!animate-none"
                >
                  {CHIP_OPTIONS.map((c) => {
                    const on = chips.includes(c);
                    return (
                      <button key={c} type="button" aria-pressed={on} onClick={() => setChips([c])} className={`flex w-full items-center gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-left ${on ? "border-[#3B6CF6] bg-[#F3F7FF]" : "border-[#E5E8EB]"}`}>
                        <ChipIcon chip={c} on={on} />
                        <span className="flex-1">
                          <span className="block text-[16px] font-bold">{c}</span>
                          <span className="block text-[13px] text-[#6B7684]">{CHIP_DESC[c]}</span>
                        </span>
                        <span aria-hidden className={`flex size-6 shrink-0 items-center justify-center rounded-full text-white ${on ? "bg-[#3B6CF6]" : "bg-[#E5E8EB]"}`}>
                          <Check className="size-4" strokeWidth={3} />
                        </span>
                      </button>
                    );
                  })}
                  <p className="pl-1.5 pt-3 text-sm text-[#8B95A1]">여러 개 골라도 돼요</p>
                  <div className="flex flex-wrap gap-2">
                    {CONDITION_LABELS.map((label) => (
                      <button key={label} type="button" aria-pressed={extras.includes(label)} onClick={() => setExtras((p) => toggle(p, label))} className={`rounded-full px-3.5 py-2 text-[13px] font-bold ${extras.includes(label) ? "bg-[#E8F0FE] text-[#3B6CF6]" : "bg-[#F2F4F6] text-[#4E5968]"}`}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {step === 3 && <TossMonths selected={excludeMonths} onToggle={(m) => setExcludeMonths((p) => toggle(p, m))} />}
            </div>
          </div>
          <div className="grid grid-cols-[1fr_2fr] gap-2 pt-3">
            <button type="button" className={`${SECONDARY} disabled:opacity-40`} disabled={step === 0} onClick={() => setStep(step - 1)}>
              이전
            </button>
            {step < STEPS - 1 ? (
              // 3단계는 쉬는 방식을 하나는 골라야 넘어간다. 안 고르면 선택지가 흔들린다
              <button type="button" className={`${PRIMARY} ${needChip ? "opacity-50" : ""}`} onClick={next}>
                다음
              </button>
            ) : (
              <button type="button" className={PRIMARY} onClick={find} disabled={planner.loading}>
                {planner.loading ? "재는 중…" : "연휴각 재기"}
              </button>
            )}
          </div>
        </>
      )}
      <TossSheet
        open={sheetPlan !== null}
        onPick={(target) => (sheetPlan ? addCalendar(sheetPlan, target) : undefined)}
        onClose={() => setSheetPlan(null)}
      />
      {toast}
    </div>
  );
}
