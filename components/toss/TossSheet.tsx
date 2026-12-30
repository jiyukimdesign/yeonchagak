"use client";

import { ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { type CalendarTarget, eventTitle } from "@/lib/calendarLinks";
import type { Plan } from "@/lib/types";
import { PRIMARY, SECONDARY } from "./theme";

interface Props {
  open: boolean;
  /** 담을 연휴. 일정 이름 안내에 쓴다 */
  plan?: Plan | null;
  onPick: (target: CalendarTarget) => string | void;
  onClose: () => void;
}

/** 줄 목록. 네이버는 준비 중이라 눌러지지 않는다 */
const ROWS: { target: CalendarTarget; label: string; hint?: string; disabled?: boolean }[] = [
  { target: "apple", label: "애플 캘린더" },
  { target: "google", label: "구글 캘린더" },
  { target: "outlook", label: "아웃룩 캘린더" },
  { target: "naver", label: "네이버 캘린더", hint: "준비 중이에요", disabled: true },
];

/** 캘린더 선택창(토스 스타일) */
export default function TossSheet({ open, plan, onPick, onClose }: Props) {
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) setNotice(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const pick = (target: CalendarTarget) => {
    const message = onPick(target);
    if (message) setNotice(message);
    else onClose();
  };

  return (
    <div className="fixed inset-0 z-40">
      <button type="button" aria-label="닫기" onClick={onClose} className="absolute inset-0 bg-black/40" />
      <div role="dialog" aria-modal="true" aria-label="캘린더 선택" className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-[480px] rounded-t-3xl bg-white px-6 pb-6 pt-3 text-yg-text-strong">
        <div aria-hidden className="mx-auto mb-4 h-1 w-9 rounded-full bg-yg-text-disabled" />
        {notice ? (
          <div className="space-y-4" role="status">
            <p className="text-lg font-bold">일정 파일을 받았어요</p>
            <p className="text-sm leading-relaxed text-yg-text-weak">{notice}</p>
            <button type="button" autoFocus onClick={onClose} className={PRIMARY}>
              확인
            </button>
          </div>
        ) : (
          <>
            <p className="text-[20px] font-bold">어느 캘린더에 담을까요?</p>
            {plan && <p className="mt-1 text-[13px] text-yg-text-weak">일정 이름은 &lsquo;{eventTitle(plan)}&rsquo;으로 담겨요</p>}
            <div className="mt-3 divide-y divide-yg-surface">
              {ROWS.map((o, i) => (
                <button
                  key={o.target}
                  type="button"
                  autoFocus={i === 0}
                  disabled={o.disabled}
                  onClick={() => pick(o.target)}
                  className="flex w-full items-center gap-3 py-3 text-left outline-none focus-visible:bg-yg-surface disabled:opacity-40"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold">{o.label}</span>
                    {o.hint && <span className="block text-[12px] text-yg-text-weak">{o.hint}</span>}
                  </span>
                  {!o.disabled && <ChevronRight aria-hidden className="size-5 shrink-0 text-yg-text-disabled" />}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => pick("file")} className="mt-2 block w-full py-3 text-center text-[13px] text-yg-text-default underline underline-offset-2">
              다른 캘린더 앱은 파일(.ics)로 받기
            </button>
            <button type="button" onClick={onClose} className={`${SECONDARY} mt-1`}>
              닫기
            </button>
          </>
        )}
      </div>
    </div>
  );
}
