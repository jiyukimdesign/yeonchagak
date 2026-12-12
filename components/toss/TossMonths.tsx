"use client";

interface Props {
  selected: number[];
  onToggle: (m: number) => void;
  /** 열 수. 기본 4열 */
  cols?: 4 | 6;
  /** dark: 고르면 진회색 테두리 + 흰 바탕(피할 때 화면). 기본은 연파랑 */
  tone?: "blue" | "dark";
}

/** 피하고 싶은 달: 12칸 */
export default function TossMonths({ selected, onToggle, cols = 4, tone = "blue" }: Props) {
  const on = tone === "dark" ? "border-2 border-[#333D4B] bg-white font-bold text-[#191F28]" : "bg-[#E8F0FE] font-bold text-[#3B6CF6]";
  const off = tone === "dark" ? "border-2 border-transparent bg-[#F2F4F6] text-[#4E5968]" : "bg-[#F2F4F6] text-[#4E5968]";
  return (
    <div className={`grid gap-2 ${cols === 6 ? "grid-cols-6" : "grid-cols-4"}`}>
      {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={selected.includes(m)}
          onClick={() => onToggle(m)}
          className={`h-12 rounded-xl text-[15px] ${selected.includes(m) ? on : off}`}
        >
          {m}월
        </button>
      ))}
    </div>
  );
}
