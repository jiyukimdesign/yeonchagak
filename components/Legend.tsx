import { DAY_CLASS } from "./dayStyles";

const ITEMS = [
  { label: "연차", className: DAY_CLASS.leave },
  { label: "공휴일·연휴 속 주말", className: DAY_CLASS.holiday },
  { label: "연휴 밖", className: `${DAY_CLASS.outside} ring-1 ring-inset ring-gray-300` },
];

export default function Legend() {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
      {ITEMS.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          <span className={`inline-block h-3 w-3 rounded-[4px] ${item.className}`} />
          {item.label}
        </span>
      ))}
    </p>
  );
}
