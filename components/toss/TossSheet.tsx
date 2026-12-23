"use client";

import { ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { type CalendarTarget, eventTitle } from "@/lib/calendarLinks";
import { icsFileName } from "@/lib/toss";
import { IS_TOSS } from "@/lib/toss";
import type { Plan } from "@/lib/types";
import { PRIMARY, SECONDARY } from "./theme";

interface Props {
  open: boolean;
  /** 담을 연휴. 일정 이름 안내에 쓴다 */
  plan?: Plan | null;
  onPick: (target: CalendarTarget) => string | void;
  /** 토스: 아이폰 캘린더 안내 시트를 열었을 때 */
  onGuideViewed?: () => void;
  /** 토스: 안내 시트의 "파일 저장하기". 저장했으면 true(시트를 닫는다) */
  onSaveIos?: () => Promise<boolean>;
  onClose: () => void;
}

/** 줄 목록. 네이버는 준비 중이라 눌러지지 않는다 */
const ROWS: { target: CalendarTarget; label: string; hint?: string; disabled?: boolean }[] = [
  { target: "apple", label: "애플 캘린더" },
  { target: "google", label: "구글 캘린더" },
  { target: "outlook", label: "아웃룩 캘린더" },
  { target: "naver", label: "네이버 캘린더", hint: "준비 중이에요", disabled: true },
];

/** 토스 빌드: 구글 → 아이폰 → 아웃룩. 네이버는 모바일에서 숨긴다 */
const TOSS_ROWS: typeof ROWS = [
  { target: "google", label: "구글 캘린더" },
  { target: "apple", label: "아이폰 캘린더", hint: "파일로 저장해서 담아요" },
  { target: "outlook", label: "아웃룩 캘린더" },
];

/** 캘린더 선택창(토스 스타일) */
export default function TossSheet({ open, plan, onPick, onGuideViewed, onSaveIos, onClose }: Props) {
  const [notice, setNotice] = useState<string | null>(null);
  // 토스: 아이폰 캘린더를 누르면 같은 시트 안에서 저장 안내로 바뀐다
  const [guide, setGuide] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) {
      setNotice(null);
      setGuide(false);
      setSaving(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const pick = (target: CalendarTarget) => {
    if (IS_TOSS && target === "apple") {
      setGuide(true);
      onGuideViewed?.();
      return;
    }
    const message = onPick(target);
    if (message) setNotice(message);
    else onClose();
  };

  return (
    <div className="fixed inset-0 z-40">
      <button type="button" aria-label="닫기" onClick={onClose} className="absolute inset-0 bg-black/40" />
      <div role="dialog" aria-modal="true" aria-label="캘린더 선택" className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-[480px] rounded-t-3xl bg-white px-6 pb-6 pt-3 text-[#191F28]">
        <div aria-hidden className="mx-auto mb-4 h-1 w-9 rounded-full bg-[#D1D6DB]" />
        {guide ? (
          <div>
            <p className="whitespace-pre-line text-[20px] font-bold leading-[1.35]">
              아이폰 캘린더에는{"\n"}이렇게 담겨요
            </p>
            <ol className="mt-5 space-y-4">
              {[
                ["‘파일에 저장’을 눌러요", "저장 위치는 어디든 괜찮아요"],
                ["파일 앱에서 받은 파일을 열어요", `이름은 ${plan ? icsFileName([plan]) : "yeonchagak.ics"}이에요`],
                ["‘캘린더에 추가’를 눌러요", "담을 캘린더를 고르면 끝이에요"],
              ].map(([title, desc], i) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="flex size-[26px] shrink-0 items-center justify-center rounded-full bg-[#E8F0FE] text-[13px] font-bold text-[#3B6CF6]">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold">{title}</span>
                    <span className="block break-all text-[12px] text-[#8B95A1]">{desc}</span>
                  </span>
                </li>
              ))}
            </ol>
            <button
              type="button"
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                const ok = (await onSaveIos?.()) ?? false;
                setSaving(false);
                if (ok) onClose();
              }}
              className="mt-6 h-[46px] w-full rounded-[12px] bg-[#3B6CF6] text-[15px] font-bold text-white active:bg-[#2F5AD6] disabled:opacity-50"
            >
              {saving ? "저장하는 중…" : "파일 저장하기"}
            </button>
            <button type="button" onClick={() => setGuide(false)} className="mt-1 block w-full py-3 text-center text-[13px] text-[#8B95A1]">
              다른 캘린더 고르기
            </button>
          </div>
        ) : notice ? (
          <div className="space-y-4" role="status">
            <p className="text-lg font-bold">일정 파일을 받았어요</p>
            <p className="text-sm leading-relaxed text-[#6B7684]">{notice}</p>
            <button type="button" autoFocus onClick={onClose} className={PRIMARY}>
              확인
            </button>
          </div>
        ) : (
          <>
            <p className="text-[20px] font-bold">어느 캘린더에 담을까요?</p>
            {plan && <p className="mt-1 text-[13px] text-[#8B95A1]">일정 이름은 &lsquo;{eventTitle(plan)}&rsquo;으로 담겨요</p>}
            <div className="mt-3 divide-y divide-[#F2F4F6]">
              {(IS_TOSS ? TOSS_ROWS : ROWS).map((o, i) => (
                <button
                  key={o.target}
                  type="button"
                  autoFocus={i === 0}
                  disabled={o.disabled}
                  onClick={() => pick(o.target)}
                  className="flex w-full items-center gap-3 py-3 text-left outline-none focus-visible:bg-[#F9FAFB] disabled:opacity-40"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold">{o.label}</span>
                    {o.hint && <span className="block text-[12px] text-[#8B95A1]">{o.hint}</span>}
                  </span>
                  {!o.disabled && <ChevronRight aria-hidden className="size-5 shrink-0 text-[#B0B8C1]" />}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => pick("file")} className="mt-2 block w-full py-3 text-center text-[13px] text-[#4E5968] underline underline-offset-2">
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
