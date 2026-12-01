export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex items-end gap-0.5" aria-hidden>
        <span className="h-2 w-2 rounded-sm bg-ink" />
        <span className="h-3 w-2 rounded-sm bg-ink" />
        <span className="h-4 w-2 rounded-sm bg-accent" />
      </span>
      <span className="text-xl font-bold">연차각</span>
    </span>
  );
}
