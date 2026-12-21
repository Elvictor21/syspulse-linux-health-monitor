import { Pause, Play, Trash2 } from 'lucide-react'
import { CpuChart } from '../components/charts/CpuChart'
import { MemoryChart } from '../components/charts/MemoryChart'
import { DiskChart } from '../components/charts/DiskChart'
import { NetworkChart } from '../components/charts/NetworkChart'
import { SampleNotice } from '../components/common/SampleNotice'
import { formatGb, formatMbps, formatPercent, getUsedGb } from '../utils/formatters'

export function Performance({
  metrics,
  history,
  thresholds,
  historyLimit,
  useMockData,
  paused,
  onTogglePause,
  onClearHistory,
}) {
  const memUsed = getUsedGb(metrics.memory.total_gb, metrics.memory.available_gb)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SampleNotice
          sampleCount={history.length}
          historyLimit={historyLimit}
          useMockData={useMockData}
          className="flex-1"
        />

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onTogglePause}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            {paused ? <Play className="h-3.5 w-3.5 text-emerald-500" /> : <Pause className="h-3.5 w-3.5 text-amber-500" />}
            {paused ? 'Resume' : 'Pause'}
          </button>

          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            title="Clear buffered frontend samples"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear buffer
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* CPU Chart Card */}
        <section className="surface-card rounded-2xl p-5">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                CPU Utilization
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {metrics.system_info.cpu_cores} logical cores · Warn at {thresholds.cpuWarning}%
              </p>
            </div>
            <span className="font-mono text-xl font-semibold tabular-nums text-blue-500">
              {formatPercent(metrics.cpu)}
            </span>
          </div>
          <CpuChart data={history} warningThreshold={thresholds.cpuWarning} height={260} />
        </section>

        {/* Memory Chart Card */}
        <section className="surface-card rounded-2xl p-5">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Memory Utilization
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {formatGb(memUsed)} used of {formatGb(metrics.memory.total_gb)} · Warn at {thresholds.memoryWarning}%
              </p>
            </div>
            <span className="font-mono text-xl font-semibold tabular-nums text-violet-500">
              {formatPercent(metrics.memory.percent)}
            </span>
          </div>
          <MemoryChart data={history} warningThreshold={thresholds.memoryWarning} height={260} />
        </section>

        {/* Disk Chart Card */}
        <section className="surface-card rounded-2xl p-5">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Disk Utilization
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Root volume (/) · {formatGb(metrics.disk_usage.free_gb)} free
              </p>
            </div>
            <span className="font-mono text-xl font-semibold tabular-nums text-cyan-500">
              {formatPercent(metrics.disk_usage.percent)}
            </span>
          </div>
          <DiskChart
            data={history}
            warningThreshold={thresholds.diskWarning}
            criticalThreshold={thresholds.diskCritical}
            height={260}
          />
        </section>

        {/* Network Throughput Chart Card */}
        <section className="surface-card rounded-2xl p-5">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Network Throughput
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Download (emerald) vs Upload (sky) in Mbps
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              <span className="text-emerald-500">↓ {formatMbps(metrics.network.download_speed_mbps)}</span>
              <span className="text-sky-400">↑ {formatMbps(metrics.network.upload_speed_mbps)}</span>
            </div>
          </div>
          <NetworkChart data={history} height={260} />
        </section>
      </div>
    </div>
  )
}
