const ITEMS = [
  { label: "연차 블록", className: "tile tile-pink" },
  { label: "공휴일·연휴 속 주말", className: "tile tile-white" },
  { label: "연휴 밖", className: "slot !mb-0 !border-board/50" },
];

export default function Legend() {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
      {ITEMS.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          <span className={`inline-block h-3 w-3 !rounded-[3px] !shadow-[0_2px_0_var(--edge)] ${item.className}`} />
          {item.label}
        </span>
      ))}
    </p>
  );
}
