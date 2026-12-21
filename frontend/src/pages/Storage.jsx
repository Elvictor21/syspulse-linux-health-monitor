import { Database, HardDrive, ShieldAlert, CheckCircle2 } from 'lucide-react'
import { StorageGauge } from '../components/charts/StorageGauge'
import { DiskChart } from '../components/charts/DiskChart'
import { StatusBadge } from '../components/common/StatusBadge'
import { SampleNotice } from '../components/common/SampleNotice'
import { getMetricStatus } from '../utils/alertRules'
import { formatGb, formatPercent, getUsedGb } from '../utils/formatters'

export function Storage({ metrics, history, thresholds, historyLimit, useMockData }) {
  const disk = metrics.disk_usage
  const usedGb = getUsedGb(disk.total_gb, disk.free_gb)
  const warnAt = thresholds.diskWarning
  const critAt = thresholds.diskCritical
  const status = getMetricStatus(disk.percent, warnAt, critAt)

  const statusLabel =
    status === 'critical' ? 'Critical' : status === 'warning' ? 'Warning' : 'Healthy'

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Gauge Card */}
        <section className="surface-card rounded-2xl p-6 flex flex-col items-center justify-between gap-4">
          <div className="flex w-full items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Root Filesystem (/)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">Live capacity allocation</p>
            </div>
            <StatusBadge variant={status} label={statusLabel} size="xs" />
          </div>

          <StorageGauge
            percent={disk.percent}
            usedGb={usedGb}
            freeGb={disk.free_gb}
            status={status}
          />

          <div className="w-full space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                <span
                  className={`h-2.5 w-2.5 rounded-sm ${
                    status === 'critical'
                      ? 'bg-rose-500'
                      : status === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-cyan-500'
                  }`}
                />
                Used Space
              </span>
              <span className="font-mono tabular-nums text-[var(--text-primary)]">
                {formatGb(usedGb)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 rounded-sm bg-[var(--grid-line)] border border-[var(--border-strong)]" />
                Free Space
              </span>
              <span className="font-mono tabular-nums text-[var(--text-primary)]">
                {formatGb(disk.free_gb)}
              </span>
            </div>
          </div>
        </section>

        {/* Breakdown + Trend */}
        <div className="space-y-5 xl:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Database className="h-4 w-4 text-cyan-500" />
                Total Capacity
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                {formatGb(disk.total_gb)}
              </p>
            </div>

            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <HardDrive className="h-4 w-4 text-amber-500" />
                Used Storage
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                {formatGb(usedGb)}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                Derived (total − free)
              </p>
            </div>

            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                {status === 'healthy' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                  <ShieldAlert className={`h-4 w-4 ${status === 'critical' ? 'text-rose-500' : 'text-amber-500'}`} />
                )}
                Available Free
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                {formatGb(disk.free_gb)}
              </p>
            </div>
          </div>

          {/* Threshold bar card */}
          <section className="surface-card rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Storage Health Assessment
              </h3>
              <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                {formatPercent(disk.percent)} utilized
              </span>
            </div>

            <div className="relative h-3 w-full overflow-hidden rounded-full bg-[var(--grid-line)]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  status === 'critical'
                    ? 'bg-rose-500'
                    : status === 'warning'
                      ? 'bg-amber-500'
                      : 'bg-cyan-500'
                }`}
                style={{ width: `${Math.max(2, Math.min(100, disk.percent))}%` }}
              />
              <span
                className="absolute top-0 bottom-0 w-0.5 bg-amber-400"
                style={{ left: `${warnAt}%` }}
                title={`Warning threshold: ${warnAt}%`}
              />
              <span
                className="absolute top-0 bottom-0 w-0.5 bg-rose-500"
                style={{ left: `${critAt}%` }}
                title={`Critical threshold: ${critAt}%`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[var(--text-muted)]">
              <span>Healthy: &lt; {warnAt}%</span>
              <span className="text-amber-500">Warning: {warnAt}% – {critAt - 0.1}%</span>
              <span className="text-rose-500">Critical: ≥ {critAt}%</span>
            </div>

            <p className="text-xs leading-relaxed text-[var(--text-secondary)] pt-1">
              {status === 'critical'
                ? 'Root storage is critically saturated. Remove stale logs, caches, or unused container artifacts immediately to prevent service instability.'
                : status === 'warning'
                  ? 'Root disk usage has crossed the warning threshold. Plan cleanup of temporary files or expand virtual disk capacity.'
                  : 'Root filesystem utilization is well within safe operating limits.'}
            </p>
          </section>
        </div>
      </div>

      <SampleNotice
        sampleCount={history.length}
        historyLimit={historyLimit}
        useMockData={useMockData}
      />

      <section className="surface-card rounded-2xl p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Disk Usage Session Trend
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Percentage allocated over frontend-collected samples
          </p>
        </div>
        <DiskChart
          data={history}
          warningThreshold={warnAt}
          criticalThreshold={critAt}
          height={250}
        />
      </section>
    </div>
  )
}
