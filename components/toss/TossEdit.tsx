"use client";

import { Check, ChevronRight, X } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { CHIP_OPTIONS, MAX_HALF } from "@/lib/api";
import { CONDITION_LABELS } from "@/lib/conditions";
import { MAX_LEAVE } from "@/lib/invite";
import { type ConditionField, FIELD_LABEL, type PlanConditions, avoidSummary, changedFields } from "@/lib/planConditions";
import { track } from "@/lib/track";
import { CHIP_DESC, ChipIcon } from "./StyleChips";
import TossAvoid from "./TossAvoid";
import TossStepper from "./TossStepper";
import { PRIMARY, SCREEN, SUB, TITLE } from "./theme";

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

interface Props {
  /** 지금 결과를 만든 조건 */
  applied: PlanConditions;
  loading: boolean;
  /** 결과로 돌아간다. 바꾼 값은 버린다 */
  onClose: () => void;
  onSubmit: (draft: PlanConditions) => void;
  /** 1단계부터 다시 입력한다 */
  onRestart: () => void;
}

/** 항목 하나를 고치는 바텀시트. 안의 변경은 임시라서 "적용하기"를 눌러야 반영되고, 바깥을 누르면 버린다 */
function FieldSheet({ title, onApply, onClose, children }: { title: string; onApply: () => void; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40">
      <button type="button" aria-label="닫기" onClick={onClose} className="absolute inset-0 bg-black/40" />
      <div role="dialog" aria-modal="true" aria-label={title} className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[90%] w-full max-w-[480px] flex-col rounded-t-3xl bg-white px-6 pb-6 pt-6 text-yg-text-strong">
        <p className="pb-4 text-xl font-bold">{title}</p>
        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]">{children}</div>
        <button type="button" onClick={onApply} className={`${PRIMARY} mt-4`}>
          적용하기
        </button>
      </div>
    </div>
  );
}

const QUICK = "h-12 rounded-xl text-[15px] font-bold";
const quickClass = (on: boolean) => `${QUICK} ${on ? "bg-yg-primary-weak text-yg-primary-strong" : "bg-yg-surface text-yg-text-default"}`;

function CountSheet({ field, value, onApply, onClose }: { field: "leave" | "half"; value: number; onApply: (n: number) => void; onClose: () => void }) {
  const [n, setN] = useState(value);
  const leave = field === "leave";
  const quick = leave ? [5, 10, 15, 20] : [0, 1, 2, 4];
  return (
    <FieldSheet title={FIELD_LABEL[field]} onApply={() => onApply(n)} onClose={onClose}>
      <p className={`${SUB} mb-5`}>{leave ? "2027~2028년 공휴일 기준으로 계산해요" : "반차는 연휴 앞뒤에 붙여서 0.5일씩 더 쉬어요"}</p>
      <TossStepper boxed value={n} onChange={setN} max={leave ? MAX_LEAVE : MAX_HALF} />
      <div className="mt-5 space-y-2">
        <p className="pl-1.5 text-sm text-yg-text-weak">빠르게 고르기</p>
        <div className="grid grid-cols-4 gap-2">
          {quick.map((q) => (
            <button key={q} type="button" aria-pressed={n === q} onClick={() => setN(q)} className={quickClass(n === q)}>
              {leave ? `${q}개` : q === 0 ? "없음" : `${q}개`}
            </button>
          ))}
        </div>
      </div>
    </FieldSheet>
  );
}

function StyleSheet({ style, extras, onApply, onClose }: { style: string[]; extras: string[]; onApply: (style: string[], extras: string[]) => void; onClose: () => void }) {
  const [s, setS] = useState(style);
  const [e, setE] = useState(extras);
  // 시트를 열 때 이미 골라 둔 칸은 움직이지 않고, 직접 고를 때만 움직인다
  const [touched, setTouched] = useState(false);
  return (
    <FieldSheet title={FIELD_LABEL.style} onApply={() => onApply(s, e)} onClose={onClose}>
      <p className={`${SUB} mb-4`}>하나만 골라 주세요</p>
      <div role="radiogroup" aria-label="쉬는 방식" className="space-y-2.5">
        {CHIP_OPTIONS.map((c) => {
          const on = s.includes(c);
          return (
            <button key={c} type="button" role="radio" aria-checked={on} onClick={() => { setTouched(true); setS([c]); }} className={`flex w-full items-center gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-left ${on ? "border-yg-primary bg-yg-primary-weak" : "border-yg-line"}`}>
              <ChipIcon chip={c} on={on} animate={touched} />
              <span className="flex-1">
                <span className="block text-[16px] font-bold">{c}</span>
                <span className="block text-[13px] text-yg-text-weak">{CHIP_DESC[c]}</span>
              </span>
              <span aria-hidden className={`flex size-6 shrink-0 items-center justify-center rounded-full text-white ${on ? "bg-yg-primary" : "bg-yg-line"}`}>
                <Check className="size-4" strokeWidth={3} />
              </span>
            </button>
          );
        })}
      </div>
      <p className="pl-1.5 pt-5 text-sm text-yg-text-weak">여러 개 골라도 돼요</p>
      <div className="flex flex-wrap gap-2 pt-2">
        {CONDITION_LABELS.map((label) => (
          <button key={label} type="button" aria-pressed={e.includes(label)} onClick={() => setE((p) => toggle(p, label))} className={`rounded-full px-3.5 py-2 text-[13px] font-bold ${e.includes(label) ? "bg-yg-primary-weak text-yg-primary-strong" : "bg-yg-surface text-yg-text-default"}`}>
            {label}
          </button>
        ))}
      </div>
    </FieldSheet>
  );
}

function AvoidSheet({ months, ranges, onApply, onClose }: { months: PlanConditions["avoidMonths"]; ranges: PlanConditions["avoidRanges"]; onApply: (months: number[], ranges: PlanConditions["avoidRanges"]) => void; onClose: () => void }) {
  const [m, setM] = useState(months);
  const [r, setR] = useState(ranges);
  return (
    <FieldSheet title={FIELD_LABEL.avoid} onApply={() => onApply(m, r)} onClose={onClose}>
      <p className={`${SUB} mb-5`}>없으면 그냥 넘어가도 돼요</p>
      <TossAvoid months={m} ranges={r} onMonthsChange={setM} onRangesChange={setR} source="edit" monthCols={6} />
    </FieldSheet>
  );
}

/** 결과에서 "조건 바꾸기"를 누르면 오는 화면. 바꾸고 싶은 항목만 골라 고친 뒤 다시 잰다 */
export default function TossEdit({ applied, loading, onClose, onSubmit, onRestart }: Props) {
  const [draft, setDraft] = useState(applied);
  const [open, setOpen] = useState<ConditionField | null>(null);
  const changed = changedFields(applied, draft);

  // Amplitude: 조건 바꾸기 화면을 열었다
  useEffect(() => {
    track("condition_edit_open");
  }, []);

  const rows: { field: ConditionField; value: string; sub?: string }[] = [
    { field: "leave", value: `${draft.leave}개` },
    { field: "half", value: draft.half === 0 ? "없음" : `${draft.half}개` },
    { field: "style", value: draft.style[0] ?? "고르지 않음", sub: draft.extras.length > 0 ? draft.extras.join(", ") : undefined },
    { field: "avoid", value: avoidSummary(draft) },
  ];

  return (
    <div className={SCREEN}>
      <div className="relative flex h-10 items-center">
        <button type="button" aria-label="결과로 돌아가기" onClick={onClose} className="flex size-10 items-center justify-center rounded-full">
          <X aria-hidden className="size-6" />
        </button>
        <p className="pointer-events-none absolute inset-x-0 text-center text-[17px] font-bold" aria-hidden>
          조건 바꾸기
        </p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]">
        <h1 className={`${TITLE} mt-6 pl-1.5`}>바꾸고 싶은 것만{"\n"}눌러 주세요</h1>
        <p className={`${SUB} mt-2 pl-1.5`}>나머지는 그대로 두고 바로 다시 재요</p>
        <ul className="mt-6 divide-y divide-yg-surface">
          {rows.map((row) => (
            <li key={row.field}>
              <button
                type="button"
                onClick={() => {
                  track("condition_field_edit", { field: row.field });
                  setOpen(row.field);
                }}
                className="flex min-h-[72px] w-full items-center gap-3 px-1.5 py-3 text-left"
              >
                <span className="flex-1 text-[16px] font-bold">
                  {FIELD_LABEL[row.field]}
                  {changed.includes(row.field) && <span className="ml-2 rounded-md bg-yg-primary-weak px-1.5 py-0.5 align-middle text-[11px] font-bold text-yg-primary-strong">바뀜</span>}
                </span>
                <span className="min-w-0 text-right">
                  <span className="num block text-[16px] text-yg-text-default">{row.value}</span>
                  {row.sub && <span className="block truncate text-[12px] text-yg-text-weak">{row.sub}</span>}
                </span>
                <ChevronRight aria-hidden className="size-5 shrink-0 text-yg-text-disabled" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-2 pt-3">
        <button type="button" className={PRIMARY} disabled={changed.length === 0 || loading} onClick={() => onSubmit(draft)}>
          {loading ? "재는 중…" : changed.length === 0 ? "바꿀 항목을 눌러 주세요" : "바꾼 조건으로 다시 재기"}
        </button>
        <button type="button" onClick={onRestart} className="h-11 w-full text-[14px] text-yg-text-weak underline underline-offset-4">
          처음부터 다시 입력하기
        </button>
      </div>

      {open === "leave" && <CountSheet field="leave" value={draft.leave} onClose={() => setOpen(null)} onApply={(n) => { setDraft({ ...draft, leave: n }); setOpen(null); }} />}
      {open === "half" && <CountSheet field="half" value={draft.half} onClose={() => setOpen(null)} onApply={(n) => { setDraft({ ...draft, half: n }); setOpen(null); }} />}
      {open === "style" && <StyleSheet style={draft.style} extras={draft.extras} onClose={() => setOpen(null)} onApply={(style, extras) => { setDraft({ ...draft, style, extras }); setOpen(null); }} />}
      {open === "avoid" && <AvoidSheet months={draft.avoidMonths} ranges={draft.avoidRanges} onClose={() => setOpen(null)} onApply={(avoidMonths, avoidRanges) => { setDraft({ ...draft, avoidMonths, avoidRanges }); setOpen(null); }} />}
    </div>
  );
}
