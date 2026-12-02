"use client";

import { useEffect, useState } from "react";
import { CALENDAR_OPTIONS, type CalendarTarget } from "@/lib/calendarLinks";
import { PRIMARY, SECONDARY } from "./theme";

interface Props {
  open: boolean;
  onPick: (target: CalendarTarget) => string | void;
  onClose: () => void;
}

/** 캘린더 선택창(토스 스타일) */
export default function TossSheet({ open, onPick, onClose }: Props) {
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
  return (
    <div className="fixed inset-0 z-40">
      <button type="button" aria-label="닫기" onClick={onClose} className="absolute inset-0 bg-black/40" />
      <div role="dialog" aria-modal="true" aria-label="캘린더 선택" className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-[480px] rounded-t-3xl bg-white px-6 pb-6 pt-6 text-[#191F28]">
        {notice ? (
          <div className="space-y-4" role="status">
            <p className="text-lg font-bold">일정 파일을 받았어요</p>
            <p className="text-sm leading-relaxed text-[#6B7684]">{notice}</p>
            <button type="button" autoFocus onClick={onClose} className={PRIMARY}>
              확인
            </button>
          </div>
        ) : (
          <>
            <p className="pb-2 text-lg font-bold">어느 캘린더에 담을까요?</p>
            {CALENDAR_OPTIONS.map((o, i) => (
              <button
                key={o.target}
                type="button"
                autoFocus={i === 0}
                onClick={() => {
                  const message = onPick(o.target);
                  if (message) setNotice(message);
                  else onClose();
                }}
                className="flex w-full items-center justify-between py-3.5 text-left"
              >
                <span className="text-[16px] font-bold">{o.label}</span>
                <span className="text-xs text-[#8B95A1]">{o.hint}</span>
              </button>
            ))}
            <button type="button" onClick={onClose} className={`${SECONDARY} mt-3`}>
              닫기
            </button>
          </>
        )}
      </div>
    </div>
  );
}
