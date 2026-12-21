import { Info } from 'lucide-react'

export function SampleNotice({ sampleCount, historyLimit, useMockData, className = '' }) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-500/20 bg-blue-500/[0.06] px-4 py-2.5 text-xs ${className}`}
    >
      <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
        <Info className="h-4 w-4 shrink-0 text-blue-500" />
        <span>
          <strong className="font-medium text-[var(--text-primary)]">
            {useMockData ? 'Simulated session samples' : 'Client-side sample history'}
          </strong>{' '}
          — Charts plot rolling snapshots collected in this browser session. The FastAPI{' '}
          <code className="rounded bg-blue-500/10 px-1 py-0.5 font-mono text-[11px] text-blue-600 dark:text-blue-400">
            GET /metrics
          </code>{' '}
          endpoint provides live readings only, not stored history.
        </span>
      </div>
      <span className="font-mono tabular-nums text-[11px] text-[var(--text-muted)] whitespace-nowrap">
        Buffer: {sampleCount} / {historyLimit} samples
      </span>
    </div>
  )
}
