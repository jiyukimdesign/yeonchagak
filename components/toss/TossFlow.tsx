"use client";

import { Check } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CHIP_KEYFRAMES } from "@/components/chipMotion";
import { useToast } from "@/components/Toast";
import { usePlanActions } from "@/components/usePlanActions";
import { type PlanResult, usePlanner } from "@/components/usePlanner";
import { CHIP_OPTIONS, MAX_HALF } from "@/lib/api";
import type { AvoidRange } from "@/lib/avoid";
import { CONDITION_LABELS } from "@/lib/conditions";
import { MAX_LEAVE } from "@/lib/invite";
import { type PlanConditions, changeSummary, changedFields, prevSummary, toRequest } from "@/lib/planConditions";
import { diagnoseEmpty } from "@/lib/emptyReason";
import { feedbackDone } from "@/lib/feedback";
import { type Variant, getVariant } from "@/lib/ab";
import { track } from "@/lib/track";
import type { Plan } from "@/lib/types";
import { CHIP_DESC, ChipIcon } from "./StyleChips";
import TossAvoid from "./TossAvoid";
import TossEdit from "./TossEdit";
import TossExample from "./TossExample";
import TossFeedback from "./TossFeedback";
import TossPlans from "./TossPlans";
import TossResult from "./TossResult";
import TossYear from "./TossYear";
import { hasYearSummary } from "@/lib/yearSummary";
import TossSheet from "./TossSheet";
import TossStepper from "./TossStepper";
import { HINT, PRIMARY, SCREEN, SECONDARY, SUB, TITLE } from "./theme";
import { resetScroll } from "@/lib/scroll";

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

const SHAKE_KEYFRAMES = "@keyframes toss-shake{0%,100%{transform:none}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}";

const STEPS = 3;
const STEP_NAMES = ["leave", "style", "avoid"] as const;
/** 1단계의 시작값이자 "몰라요" 칩을 고르면 채우는 연차 수(1년 이상 일하면 받는 기본 연차) */
const DEFAULT_LEAVE = 15;

type Shown = { result: PlanResult; conditions: PlanConditions; leaveUnknown: boolean };

export default function TossFlow() {
  // 실험 그룹. 저장소를 읽어야 해서 마운트 뒤에 정한다(그 전엔 빈 화면, A가 잠깐 비치지 않게)
  const [variant, setVariant] = useState<Variant | null>(null);
  // B 그룹의 예시 카드 화면. "내 연차로 재 보기"를 누르면 끝난다
  const [intro, setIntro] = useState(false);
  useEffect(() => {
    const v = getVariant();
    setVariant(v);
    setIntro(v === "B");
  }, []);
  const [view, setView] = useState<"input" | "result" | "edit">("input");
  const [step, setStep] = useState(0);
  const [sheetPlan, setSheetPlan] = useState<Plan | null>(null);
  const [leave, setLeave] = useState(DEFAULT_LEAVE);
  const [half, setHalf] = useState(0);
  // 반차 스위치. 꺼져 있으면 개수와 상관없이 0개로 계산한다
  const [halfOn, setHalfOn] = useState(false);
  // "몰라요"로 채운 연차를 아직 안 고쳤는지. plan_generated의 leave_source와 결과 안내에 쓴다
  const [leaveUnknown, setLeaveUnknown] = useState(false);
  const [chips, setChips] = useState<string[]>([]);
  const [excludeMonths, setExcludeMonths] = useState<number[]>([]);
  const [extras, setExtras] = useState<string[]>([]);
  const [avoidRanges, setAvoidRanges] = useState<AvoidRange[]>([]);
  // 결과와 그 결과를 만든 조건. 조건을 바꿔 다시 재면 직전 것을 한 단계만 prev에 둔다
  const [current, setCurrent] = useState<Shown | null>(null);
  const [prev, setPrev] = useState<Shown | null>(null);
  const [changeNote, setChangeNote] = useState<string | null>(null);
  const [showPrev, setShowPrev] = useState(false);
  const conditions: PlanConditions = { leave, half: halfOn ? half : 0, style: chips, extras, avoidMonths: excludeMonths, avoidRanges };
  const { toast, show } = useToast();
  const planner = usePlanner(show);
  const { addCalendar, addAllCalendar, copyInvite, saveIosFile } = usePlanActions(show);
  // 피드백 시트: 캘린더에 담은 뒤 한 번만. 담기 선택창이 닫힌 다음에 띄운다
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const feedbackPending = useRef(false);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastCard = useRef(0);
  const askFeedback = (delayMs: number) => {
    if (feedbackDone()) return;
    clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedbackOpen(true), delayMs);
  };
  useEffect(() => () => clearTimeout(feedbackTimer.current), []);
  const shown = showPrev && prev ? prev : current;
  const result = shown?.result ?? null;
  const resultChips = shown?.conditions.style ?? chips;
  // 추천이 0개일 때 원인 한 줄과 "{조건} 빼고 다시 재기"를 만든다
  const emptyDiagnosis = useMemo(() => (shown && shown.result.plans.length === 0 ? diagnoseEmpty(shown.conditions) : null), [shown]);
  // 0개 결과는 기존 화면, 골고루 쉬기는 연휴 목록(TossYear), 나머지는 순위 목록(TossPlans)으로 "목록 → 상세"를 보여 준다
  const yearMode = !!result && hasYearSummary(resultChips, result.plans);
  const listMode = !!result && result.plans.length > 0 && !yearMode;
  const conditionLine = `${shown?.leaveUnknown ? "기본 " : ""}연차 ${result?.leave ?? leave}개${shown && shown.conditions.half > 0 ? `, 반차 ${shown.conditions.half}개` : ""}, ${resultChips.join(", ")}`;
  const sortNote = `${resultChips.includes("연차 아끼기") ? "연차 1개당 많이 쉬는 순이에요" : "길이순이에요"}. 눌러서 달력을 확인해요`;
  // 2단계에서 아무것도 안 고르고 "다음"을 누른 횟수. 늘 때마다 선택지가 다시 흔들린다
  const [shake, setShake] = useState(0);
  const needChip = step === 1 && chips.length === 0;
  const changeLeave = (n: number) => {
    setLeave(n);
    setLeaveUnknown(false);
  };
  const chooseUnknown = () => {
    track("leave_unknown_clicked");
    setLeave(DEFAULT_LEAVE);
    setLeaveUnknown(true);
  };
  const toggleHalf = () => {
    track("half_toggle", { state: halfOn ? "off" : "on" });
    // 반차는 최소 1개라, 켤 때마다 1에서 시작한다
    if (!halfOn) setHalf(1);
    setHalfOn(!halfOn);
  };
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
    // 예시 카드가 떠 있는 동안은 1단계를 본 것이 아니다
    if (variant === null || intro) return;
    const now = Date.now();
    track("step_viewed", { step: step + 1, step_name: STEP_NAMES[step], seconds_on_previous: Math.round((now - stepOpenedAt.current) / 1000) });
    stepOpenedAt.current = now;
  }, [step, variant, intro]);

  /** 같은 조건 값으로 계산하고 Amplitude에 보낸다. 온보딩(find)과 조건 바꾸기(regenerate)가 함께 쓴다 */
  const generate = async (c: PlanConditions, source: "onboarding" | "edit", unknown: boolean) => {
    const startedAt = Date.now();
    const next = await planner.run(toRequest(c));
    // Amplitude: 어떤 조건으로 결과가 나왔는지(글로 쓴 값은 보내지 않는다)
    track("plan_generated", {
      leave: c.leave,
      half: c.half,
      chips: c.style,
      extras: c.extras,
      exclude_months_count: c.avoidMonths.length,
      avoid_ranges_count: c.avoidRanges.length,
      plans_count: next.plans.length,
      duration_ms: Date.now() - startedAt,
      empty: next.plans.length === 0,
      // 토스 빌드는 서버를 안 불러서 used_fallback 대신 calc: "local"을 보낸다
      ...(next.local ? { calc: "local" } : { used_fallback: next.usedFallback }),
      source,
      leave_source: unknown ? "unknown" : "input",
    });
    // 조건 때문에 추천이 0개면 원인을 함께 보낸다(결과 화면의 안내와 같은 진단)
    if (next.plans.length === 0) track("plan_empty", { reason: diagnoseEmpty(c).reason });
    return next;
  };

  const find = async () => {
    const next = await generate(conditions, "onboarding", leaveUnknown);
    setCurrent({ result: next, conditions, leaveUnknown });
    setPrev(null);
    setChangeNote(null);
    setShowPrev(false);
    setView("result");
  };

  const regenerate = async (draft: PlanConditions) => {
    const before = current?.conditions ?? conditions;
    const unknown = (current?.leaveUnknown ?? leaveUnknown) && draft.leave === before.leave;
    const next = await generate(draft, "edit", unknown);
    track("recommend_regenerate", { changed_fields: changedFields(before, draft), source: "edit" });
    setPrev(current);
    setCurrent({ result: next, conditions: draft, leaveUnknown: unknown });
    setLeaveUnknown(unknown);
    setChangeNote(changeSummary(before, draft));
    setShowPrev(false);
    // 처음부터 다시 입력해도 방금 바꾼 값에서 시작한다
    setLeave(draft.leave);
    setHalf(draft.half);
    setHalfOn(draft.half > 0);
    setChips(draft.style);
    setExtras(draft.extras);
    setExcludeMonths(draft.avoidMonths);
    setAvoidRanges(draft.avoidRanges);
    setView("result");
  };

  const titles = [
    "남은 연차가\n몇 개예요?",
    `연차 ${leave}개로\n어떻게 쉬고 싶어요?`,
    "피하고 싶은 때가\n있어요?",
  ];
  const subs = ["2027~2028년 공휴일 기준으로 계산해요", "하나만 골라 주세요", "없으면 그냥 넘어가도 돼요"];

  // 화면(단계, 결과, 조건 바꾸기)이 바뀔 때마다 맨 위로
  useEffect(() => resetScroll(), [view, step, intro]);

  return (
    <div className={SCREEN}>
      <style>{CHIP_KEYFRAMES + SHAKE_KEYFRAMES}</style>
      {variant === null ? null : intro ? (
        <TossExample
          onStart={() => {
            stepOpenedAt.current = Date.now();
            setIntro(false);
          }}
        />
      ) : view === "edit" && current ? (
        <TossEdit
          applied={current.conditions}
          loading={planner.loading}
          onClose={() => setView("result")}
          onSubmit={regenerate}
          onRestart={() => {
            setStep(0);
            setView("input");
          }}
        />
      ) : view === "result" && result && yearMode ? (
        <TossYear
          key={showPrev ? "prev" : `new-${result.plans.map((p) => p.id).join()}`}
          plans={result.plans}
          leaveTotal={result.leave}
          conditionLine={conditionLine}
          basicLeave={!!shown?.leaveUnknown}
          banner={
            changeNote && prev
              ? {
                  detail: showPrev ? prevSummary(prev.conditions, current?.conditions ?? prev.conditions) : changeNote,
                  showingPrev: showPrev,
                  onToggle: () => {
                    track("prev_result_toggle");
                    setShowPrev(!showPrev);
                  },
                }
              : undefined
          }
          onSummaryViewed={() => {
            lastCard.current = 0;
            track("plan_card_viewed", { card_index: 0, is_summary: true, cards_total: result.plans.length, chips: resultChips });
          }}
          onCardViewed={(index) => {
            lastCard.current = index + 1;
            track("plan_card_viewed", { card_index: index + 1, cards_total: result.plans.length, chips: resultChips });
          }}
          onAddAll={(plans) => {
            addAllCalendar(plans);
            // 파일을 받는 동안 잠깐 기다렸다가 띄운다
            askFeedback(1800);
          }}
          onAddCalendar={setSheetPlan}
          onInvite={() => copyInvite(result.leave, result.excludeMonths, result.avoidRanges)}
          onEdit={() => {
            setShowPrev(false);
            setView("edit");
          }}
        />
      ) : view === "result" && result && listMode ? (
        <TossPlans
          // 결과를 바꿔 보여 줄 때마다 목록 첫 화면으로 되돌린다
          key={showPrev ? "prev" : `new-${result.plans.map((p) => p.id).join()}`}
          plans={result.plans}
          conditionLine={conditionLine}
          sortNote={sortNote}
          basicLeave={!!shown?.leaveUnknown}
          banner={
            changeNote && prev
              ? {
                  detail: showPrev ? prevSummary(prev.conditions, current?.conditions ?? prev.conditions) : changeNote,
                  showingPrev: showPrev,
                  onToggle: () => {
                    track("prev_result_toggle");
                    setShowPrev(!showPrev);
                  },
                }
              : undefined
          }
          onCardViewed={(index) => {
            lastCard.current = index + 1;
            track("plan_card_viewed", { card_index: index + 1, cards_total: result.plans.length, chips: resultChips });
          }}
          onAddCalendar={setSheetPlan}
          onInvite={() => copyInvite(result.leave, result.excludeMonths, result.avoidRanges)}
          onEdit={() => {
            setShowPrev(false);
            setView("edit");
          }}
        />
      ) : view === "result" && result ? (
        <TossResult
          // 결과를 바꿔 보여 줄 때마다 카드 위치를 1번으로 되돌린다
          key={showPrev ? "prev" : `new-${result.plans.map((p) => p.id).join()}`}
          plans={result.plans}
          basicLeave={shown?.leaveUnknown}
          empty={
            emptyDiagnosis
              ? {
                  line: emptyDiagnosis.line,
                  relaxLabel: emptyDiagnosis.relax?.label,
                  onRelax: emptyDiagnosis.relax ? () => regenerate(emptyDiagnosis.relax!.conditions) : undefined,
                  loading: planner.loading,
                }
              : undefined
          }
          onCardViewed={(index) => {
            lastCard.current = index + 1;
            track("plan_card_viewed", { card_index: index + 1, cards_total: result.plans.length, chips: resultChips });
          }}
          yearSummary={hasYearSummary(resultChips, result.plans)}
          leaveTotal={result.leave}
          onSummaryViewed={() => {
            lastCard.current = 0;
            track("plan_card_viewed", { card_index: 0, is_summary: true, cards_total: result.plans.length, chips: resultChips });
          }}
          onAddAll={(plans) => {
            addAllCalendar(plans);
            // 파일을 받는 동안 잠깐 기다렸다가 띄운다
            askFeedback(1800);
          }}
          onAddCalendar={setSheetPlan}
          onInvite={() => copyInvite(result.leave, result.excludeMonths, result.avoidRanges)}
          onEdit={() => {
            // 조건 바꾸기는 항상 새 결과의 조건에서 시작한다
            setShowPrev(false);
            setView("edit");
          }}
          banner={
            changeNote && prev
              ? {
                  detail: showPrev ? prevSummary(prev.conditions, current?.conditions ?? prev.conditions) : changeNote,
                  showingPrev: showPrev,
                  onToggle: () => {
                    track("prev_result_toggle");
                    setShowPrev(!showPrev);
                  },
                }
              : undefined
          }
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
                <div>
                  <div role="group" aria-label="남은 연차" className="space-y-3">
                    <TossStepper boxed value={leave} onChange={changeLeave} max={MAX_LEAVE} />
                    <div className="space-y-2">
                      <p className={`${HINT} pl-1.5`}>빠르게 고르기</p>
                      <div className="grid grid-cols-4 gap-2">
                        {[5, 10, 20].map((n) => (
                          <button key={n} type="button" aria-pressed={!leaveUnknown && leave === n} onClick={() => changeLeave(n)} className={`h-12 rounded-xl text-[15px] font-bold ${!leaveUnknown && leave === n ? "bg-[#E8F0FE] text-[#3B6CF6]" : "bg-[#F2F4F6] text-[#4E5968]"}`}>
                            {n}개
                          </button>
                        ))}
                        <button type="button" aria-pressed={leaveUnknown} onClick={chooseUnknown} className={`h-12 rounded-xl text-[15px] font-bold ${leaveUnknown ? "bg-[#E8F0FE] text-[#3B6CF6]" : "bg-[#F2F4F6] text-[#4E5968]"}`}>
                          몰라요
                        </button>
                      </div>
                      {leaveUnknown && (
                        <p role="status" className={`${HINT} pl-1.5`}>
                          1년 이상 일했다면 기본 연차는 {DEFAULT_LEAVE}개예요. 결과를 보고 언제든 고칠 수 있어요
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-8">
                    <button type="button" role="switch" aria-checked={halfOn} onClick={toggleHalf} className="flex h-10 w-full items-center justify-between text-left">
                      <span className="pl-1.5 text-[15px] font-semibold text-[#4E5968]">반차도 있어요</span>
                      <span aria-hidden className={`flex h-7 w-12 shrink-0 rounded-full p-0.5 transition-colors ${halfOn ? "justify-end bg-[#3B6CF6]" : "bg-[#D1D6DB]"}`}>
                        <span className="size-6 rounded-full bg-white" />
                      </span>
                    </button>
                    {halfOn && (
                      <div role="group" aria-label="반차 개수" className="mt-3">
                        <TossStepper boxed value={half} onChange={setHalf} min={1} max={MAX_HALF} />
                        <p className={`${HINT} mt-2 pl-1.5`}>반차는 연휴 앞뒤에 붙여서 0.5일씩 더 쉬어요</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
              {step === 1 && (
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
              {step === 2 && <TossAvoid months={excludeMonths} ranges={avoidRanges} onMonthsChange={setExcludeMonths} onRangesChange={setAvoidRanges} source="onboarding" />}
            </div>
          </div>
          <div className="grid grid-cols-[1fr_2fr] gap-2 pt-3">
            <button type="button" className={`${SECONDARY} disabled:opacity-40`} disabled={step === 0} onClick={() => setStep(step - 1)}>
              이전
            </button>
            {step < STEPS - 1 ? (
              // 2단계는 쉬는 방식을 하나는 골라야 넘어간다. 안 고르면 선택지가 흔들린다
              <button type="button" className={`${PRIMARY} ${needChip ? "opacity-50" : ""}`} onClick={next}>
                다음
              </button>
            ) : (
              <button type="button" className={PRIMARY} onClick={find} disabled={planner.loading}>
                {planner.loading ? "재는 중…" : "연차각 재기"}
              </button>
            )}
          </div>
        </>
      )}
      <TossSheet
        open={sheetPlan !== null}
        plan={sheetPlan}
        onGuideViewed={() => track("calendar_guide_viewed")}
        onSaveIos={async () => {
          if (!sheetPlan) return false;
          feedbackPending.current = true;
          const ok = await saveIosFile(sheetPlan);
          if (!ok) feedbackPending.current = false;
          return ok;
        }}
        onPick={(target) => {
          if (!sheetPlan) return undefined;
          feedbackPending.current = true;
          return addCalendar(sheetPlan, target);
        }}
        onClose={() => {
          setSheetPlan(null);
          // 담기를 골랐고 선택창(파일 안내 포함)이 닫혔을 때만 띄운다
          if (feedbackPending.current) {
            feedbackPending.current = false;
            askFeedback(600);
          }
        }}
      />
      {feedbackOpen && (
        <TossFeedback
          context={{ style: resultChips.join(","), leave: result?.leave ?? leave, cardIndex: lastCard.current }}
          onClose={() => setFeedbackOpen(false)}
        />
      )}
      {toast}
    </div>
  );
}
