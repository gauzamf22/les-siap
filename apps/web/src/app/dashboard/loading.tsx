export default function DashboardLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat halaman">
      <div className="h-4 w-32 animate-pulse rounded-full bg-line" />
      <div className="h-10 w-2/3 animate-pulse rounded-xl bg-line" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="card h-24 animate-pulse bg-surface" />
        ))}
      </div>
      <div className="card h-56 animate-pulse bg-surface" />
      <p className="font-mono text-[0.68rem] text-ink-soft">MEMUAT</p>
    </div>
  );
}
