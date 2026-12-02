"use client";

/** 피하고 싶은 달: 4열 12칸 */
export default function TossMonths({ selected, onToggle }: { selected: number[]; onToggle: (m: number) => void }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={selected.includes(m)}
          onClick={() => onToggle(m)}
          className={`h-12 rounded-xl text-[15px] ${selected.includes(m) ? "bg-[#E8F0FE] font-bold text-[#3B6CF6]" : "bg-[#F2F4F6] text-[#4E5968]"}`}
        >
          {m}월
        </button>
      ))}
    </div>
  );
}
