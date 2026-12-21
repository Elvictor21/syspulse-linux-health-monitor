import { AlertCircle, Cpu, MemoryStick, Terminal } from 'lucide-react'
import { ProcessTable } from '../components/tables/ProcessTable'
import { formatPercent } from '../utils/formatters'

export function Processes({ metrics, thresholds }) {
  const processes = metrics?.top_processes ?? []
  const highMemThreshold = thresholds?.processMemoryHighlight ?? 10

  const topMemProc = processes.reduce(
    (best, curr) => (!best || curr.memory_percent > best.memory_percent ? curr : best),
    null
  )
  const highMemCount = processes.filter((p) => p.memory_percent > highMemThreshold).length
  const totalTopMem = processes.reduce((sum, p) => sum + (p.memory_percent || 0), 0)

  return (
    <div className="space-y-6">
      {/* Compact stats row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="surface-card rounded-2xl p-4 flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 border border-blue-500/20">
            <Terminal className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-[11.5px] text-[var(--text-muted)]">Reported Processes</p>
            <p className="font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">
              {processes.length}
            </p>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-4 flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500 border border-violet-500/20">
            <MemoryStick className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11.5px] text-[var(--text-muted)]">Top Memory Consumer</p>
            <p className="font-mono text-sm font-semibold text-[var(--text-primary)] truncate">
              {topMemProc ? `${topMemProc.name} (${formatPercent(topMemProc.memory_percent, 2)})` : '—'}
            </p>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-4 flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500 border border-cyan-500/20">
            <Cpu className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-[11.5px] text-[var(--text-muted)]">Combined Top RAM Share</p>
            <p className="font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">
              {formatPercent(totalTopMem, 1)}
            </p>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-4 flex items-center gap-3.5">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
              highMemCount > 0
                ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
            }`}
          >
            <AlertCircle className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-[11.5px] text-[var(--text-muted)]">Above {highMemThreshold}% Memory</p>
            <p className="font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">
              {highMemCount}
            </p>
          </div>
        </div>
      </div>

      {/* Main process table */}
      <section className="surface-card rounded-2xl p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Active Process Monitor
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Populated from <code className="font-mono">top_processes</code> returned by GET /metrics. Click any column header to sort.
          </p>
        </div>

        <ProcessTable processes={processes} highMemoryThreshold={highMemThreshold} />
      </section>
    </div>
  )
}
