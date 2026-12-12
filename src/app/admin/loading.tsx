export function AdminWorkspaceSkeleton() {
  return (
    <div className="space-y-6 max-w-6xl animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-border/70">
        <div className="space-y-2">
          <div className="h-3 w-36 bg-gold/25 rounded-xs" />
          <div className="h-8 w-64 bg-forest/15 rounded-xs" />
          <div className="h-3 w-80 max-w-full bg-charcoal/10 rounded-xs" />
        </div>
        <div className="h-9 w-40 bg-forest/15 rounded-sm" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-white border border-border p-5 rounded-sm space-y-3"
          >
            <div className="h-3 w-24 bg-charcoal/10 rounded-xs" />
            <div className="h-8 w-16 bg-forest/15 rounded-xs" />
            <div className="h-3 w-full bg-charcoal/10 rounded-xs" />
          </div>
        ))}
      </div>

      <div className="bg-white border border-border rounded-sm p-4 space-y-3">
        <div className="h-9 w-full bg-ivory rounded-xs" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 w-full bg-ivory/70 rounded-xs" />
        ))}
      </div>
    </div>
  );
}

export default function AdminRootLoading() {
  return (
    <div className="min-h-screen bg-ivory-light flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-forest p-6 border-r border-forest-dark shrink-0">
        <div className="space-y-6 animate-pulse">
          <div className="h-6 w-36 bg-white/15 rounded-xs" />
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-9 w-full bg-white/10 rounded-sm" />
            ))}
          </div>
        </div>
      </aside>
      <main className="flex-1 p-6 md:p-10">
        <AdminWorkspaceSkeleton />
      </main>
    </div>
  );
}
