export function DashboardLoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading funding data">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="h-32 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
          >
            <div className="h-3 w-28 rounded bg-slate-200" />
            <div className="mt-4 h-7 w-20 rounded bg-slate-200" />
            <div className="mt-3 h-2.5 w-36 rounded bg-slate-100" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="h-5 w-48 rounded bg-slate-200" />
        <div className="mt-2 h-3 w-80 max-w-full rounded bg-slate-100" />
        <div className="mt-6 space-y-3">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="h-12 rounded-xl bg-slate-100" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ApiErrorNotice({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-200 bg-rose-50/80 p-6 text-sm text-rose-900"
    >
      <h3 className="font-semibold text-rose-950">
        Unable to load Intellizence funding records
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-rose-800">{message}</p>
    </div>
  );
}
