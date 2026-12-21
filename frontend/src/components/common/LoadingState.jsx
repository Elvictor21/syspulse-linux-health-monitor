export function LoadingState({ message = 'Collecting telemetry from host…' }) {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label={message}>
      <div className="h-16 rounded-xl bg-slate-200/70 dark:bg-slate-800/50 border border-[var(--border-subtle)]" />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-44 rounded-xl bg-slate-200/70 dark:bg-slate-800/50 border border-[var(--border-subtle)] p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-20 rounded bg-slate-300/70 dark:bg-slate-700/60" />
              <div className="h-8 w-8 rounded-lg bg-slate-300/70 dark:bg-slate-700/60" />
            </div>
            <div className="h-8 w-24 rounded bg-slate-300/70 dark:bg-slate-700/60" />
            <div className="h-2.5 w-full rounded-full bg-slate-300/70 dark:bg-slate-700/60" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 h-80 rounded-xl bg-slate-200/70 dark:bg-slate-800/50 border border-[var(--border-subtle)]" />
        <div className="h-80 rounded-xl bg-slate-200/70 dark:bg-slate-800/50 border border-[var(--border-subtle)]" />
      </div>

      <p className="text-center text-xs text-[var(--text-muted)]">{message}</p>
    </div>
  )
}
