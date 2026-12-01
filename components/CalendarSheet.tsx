"use client";

import { useEffect } from "react";
import { CALENDAR_OPTIONS, type CalendarTarget } from "@/lib/calendarLinks";
import { Button } from "@/components/ui/button";

interface Props {
  open: boolean;
  onPick: (target: CalendarTarget) => void;
  onClose: () => void;
}

/** "캘린더에 담기"를 누르면 아래에서 올라오는 캘린더 선택창 */
export default function CalendarSheet({ open, onPick, onClose }: Props) {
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
      <div
        role="dialog"
        aria-modal="true"
        aria-label="캘린더 선택"
        className="reveal absolute inset-x-0 bottom-0 mx-auto w-full max-w-[480px] space-y-3 rounded-t-panel bg-white p-4 pb-6"
      >
        <p className="px-1 pb-1 text-base font-bold">어느 캘린더에 담을까요?</p>
        {CALENDAR_OPTIONS.map((o, i) => (
          <Button
            key={o.target}
            type="button"
            variant="line"
            size="cta"
            autoFocus={i === 0}
            onClick={() => {
              onPick(o.target);
              onClose();
            }}
            className="w-full justify-between !py-3.5"
          >
            <span>{o.label}</span>
            <span className="text-xs font-normal text-gray-500">{o.hint}</span>
          </Button>
        ))}
        <Button type="button" variant="ink" size="cta" onClick={onClose} className="w-full !py-3.5">
          닫기
        </Button>
      </div>
    </div>
  );
}
