"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_COMMENT, type Rating, RATINGS, clampComment, markFeedbackDone } from "@/lib/feedback";
import { track } from "@/lib/track";
import { PRIMARY, SECONDARY } from "./theme";

interface Props {
  /** 이벤트에 붙일 맥락: 쉬는 방식, 남은 연차, 결과 카드 번호(요약 카드는 0) */
  context: { style: string; leave: number; cardIndex: number };
  onClose: () => void;
}

const SLIDE_UP = "@keyframes toss-sheet-up{from{transform:translateY(100%)}to{transform:none}}";

/** 캘린더에 담은 뒤 한 번만 뜨는 피드백 시트. 열려 있을 때만 그린다 */
export default function TossFeedback({ context, onClose }: Props) {
  const [rating, setRating] = useState<Rating | null>(null);
  const [comment, setComment] = useState("");
  const [thanks, setThanks] = useState(false);
  const done = useRef(false);

  // Amplitude: 시트가 떴다
  useEffect(() => {
    track("feedback_shown");
  }, []);

  useEffect(() => {
    if (!thanks) return;
    const t = setTimeout(onClose, 1600);
    return () => clearTimeout(t);
  }, [thanks, onClose]);

  /** 평가를 저장한다(글은 보낼 때만). 한 번만 보낸다 */
  const submit = (withComment: boolean) => {
    if (done.current || rating === null) return;
    done.current = true;
    markFeedbackDone();
    track("feedback_submitted", {
      rating,
      comment: withComment ? clampComment(comment) : "",
      style: context.style,
      leave: context.leave,
      card_index: context.cardIndex,
    });
  };

  /** 바깥을 누르거나 Esc: 평가를 골랐으면 평가는 저장하고, 안 골랐으면 닫았다고만 기록한다 */
  const dismiss = () => {
    if (done.current) return onClose();
    if (rating !== null) submit(false);
    else {
      done.current = true;
      markFeedbackDone();
      track("feedback_dismissed");
    }
    onClose();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !thanks && dismiss();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rating, thanks]);

  return (
    <div className="fixed inset-0 z-50">
      <style>{SLIDE_UP}</style>
      <button type="button" aria-label="닫기" onClick={thanks ? onClose : dismiss} className="absolute inset-0 bg-black/40" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="피드백"
        style={{ animation: "toss-sheet-up 260ms ease-out" }}
        className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-[480px] rounded-t-3xl bg-white px-6 pb-6 pt-6 text-yg-text-strong motion-reduce:!animate-none"
      >
        {thanks ? (
          <p role="status" className="py-8 text-center text-lg font-bold">
            고마워요! 다음 업데이트에 반영할게요
          </p>
        ) : (
          <>
            <p className="text-xl font-bold">연차각, 도움이 됐나요?</p>
            <div className="mt-5 grid grid-cols-3 gap-2" role="radiogroup" aria-label="평가">
              {RATINGS.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  role="radio"
                  aria-checked={rating === r.value}
                  onClick={() => setRating(r.value)}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border-[1.5px] py-3.5 text-[14px] font-bold ${rating === r.value ? "border-yg-primary bg-yg-primary-weak text-yg-primary-strong" : "border-yg-line text-yg-text-default"}`}
                >
                  <span aria-hidden className="text-3xl leading-none">
                    {r.emoji}
                  </span>
                  {r.label}
                </button>
              ))}
            </div>
            {rating !== null && (
              <>
                <input
                  type="text"
                  autoFocus
                  value={comment}
                  maxLength={MAX_COMMENT}
                  onChange={(e) => setComment(e.target.value)}
                  aria-label="한 줄 의견"
                  placeholder="헷갈렸던 점이나 바라는 점 한 줄 (선택)"
                  className="mt-4 h-12 w-full rounded-xl bg-yg-surface px-4 text-[15px] outline-none placeholder:text-yg-text-default focus:ring-2 focus:ring-yg-primary"
                />
                <div className="mt-4 space-y-2">
                  <button
                    type="button"
                    className={PRIMARY}
                    onClick={() => {
                      submit(true);
                      setThanks(true);
                    }}
                  >
                    보내기
                  </button>
                  <button
                    type="button"
                    className={SECONDARY}
                    onClick={() => {
                      submit(false);
                      onClose();
                    }}
                  >
                    건너뛰기
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
