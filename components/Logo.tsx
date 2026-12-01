export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="26" height="18" viewBox="0 0 26 18" aria-hidden>
        <rect x="0" y="9" width="8" height="8" rx="2" className="fill-board" />
        <rect x="9" y="9" width="8" height="8" rx="2" className="fill-board" />
        <rect x="9" y="0" width="8" height="8" rx="2" className="fill-hot" />
        <rect x="18" y="9" width="8" height="8" rx="2" className="fill-pink" />
      </svg>
      <span className="text-xl font-black tracking-tight">연차각</span>
    </span>
  );
}
