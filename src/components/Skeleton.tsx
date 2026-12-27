// Loading placeholders shaped like the content they stand in for
// (DESIGN.md §5 — never a bare "กำลังโหลด…").

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`skeleton ${className}`} />;
}

/** Page title + a stack of rows: the shape every list page loads into. */
export function ListPageSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status" aria-label="กำลังโหลด" className="space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-4 w-56" />
      </div>
      <Skeleton className="h-16 w-full rounded-[var(--r-lg)]" />
      <div className="space-y-3">
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} className="h-[76px] w-full rounded-[var(--r-lg)]" />
        ))}
      </div>
    </div>
  );
}
