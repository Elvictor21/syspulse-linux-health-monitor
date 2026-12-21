import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Server,
  ShieldAlert,
} from 'lucide-react'
import { CpuCard } from '../components/cards/CpuCard'
import { MemoryCard } from '../components/cards/MemoryCard'
import { DiskCard } from '../components/cards/DiskCard'
import { NetworkCard } from '../components/cards/NetworkCard'
import { CpuChart } from '../components/charts/CpuChart'
import { ProcessTable } from '../components/tables/ProcessTable'
import { StatusBadge } from '../components/common/StatusBadge'
import { formatUptime, formatUptimeCompact } from '../utils/formatters'
import { getOverallHealth } from '../utils/alertRules'

export function Overview({
  metrics,
  history,
  alerts,
  thresholds,
  useMockData,
  onNavigate,
}) {
  const health = getOverallHealth(alerts)
  const info = metrics?.system_info

  const healthIcon =
    health.status === 'critical'
      ? ShieldAlert
      : health.status === 'warning'
        ? AlertTriangle
        : CheckCircle2

  const HealthIcon = healthIcon

  const bannerStyles =
    health.status === 'critical'
      ? 'border-rose-500/25 bg-rose-500/[0.06]'
      : health.status === 'warning'
        ? 'border-amber-500/25 bg-amber-500/[0.06]'
        : 'border-emerald-500/25 bg-emerald-500/[0.06]'

  const iconStyles =
    health.status === 'critical'
      ? 'bg-rose-500/15 text-rose-500 border-rose-500/25'
      : health.status === 'warning'
        ? 'bg-amber-500/15 text-amber-500 border-amber-500/25'
        : 'bg-emerald-500/15 text-emerald-500 border-emerald-500/25'

  return (
    <div className="space-y-6">
      {/* System Health Summary Banner */}
      <section className={`surface-card rounded-2xl border p-4 sm:p-5 ${bannerStyles}`}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${iconStyles}`}>
              <HealthIcon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  System Health: {health.label}
                </h2>
                <StatusBadge
                  variant={health.status}
                  label={alerts.length === 0 ? 'All Clear' : `${alerts.length} Active Alert${alerts.length > 1 ? 's' : ''}`}
                  size="xs"
                />
                {useMockData && <StatusBadge variant="mock" label="Mock Data" size="xs" />}
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {health.summary}
                {alerts.length > 0 && ` — ${alerts[0].metric}: ${alerts[0].formattedValue}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <Server className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span className="font-mono text-[var(--text-primary)]">{info?.operating_system}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <Cpu className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span className="tabular-nums">{info?.cpu_cores ?? '—'} vCPU</span>
            </div>
            <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span className="font-mono tabular-nums" title={formatUptime(info?.uptime)}>
                Up {formatUptimeCompact(info?.uptime)}
              </span>
            </div>
            {alerts.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('alerts')}
                className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Inspect alerts
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Primary KPI Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CpuCard
          cpu={metrics.cpu}
          cores={info?.cpu_cores}
          history={history}
          thresholds={thresholds}
          onClick={() => onNavigate('performance')}
        />
        <MemoryCard
          memory={metrics.memory}
          history={history}
          thresholds={thresholds}
          onClick={() => onNavigate('performance')}
        />
        <DiskCard
          disk={metrics.disk_usage}
          thresholds={thresholds}
          onClick={() => onNavigate('storage')}
        />
        <NetworkCard
          network={metrics.network}
          history={history}
          onClick={() => onNavigate('network')}
        />
      </section>

      {/* Secondary Row: Live CPU Trend + Host Summary */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="surface-card rounded-2xl p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-500" />
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  CPU Utilization Trend
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {useMockData
                  ? `Rolling window of ${history.length} simulated frontend samples`
                  : `Rolling window of ${history.length} live frontend-collected samples`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('performance')}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              All charts
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <CpuChart
            data={history}
            warningThreshold={thresholds?.cpuWarning ?? 80}
            height={250}
          />
        </div>

        {/* Host snapshot card */}
        <div className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-5">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-cyan-500" />
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Host Summary
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('system')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Details
              </button>
            </div>

            <dl className="divide-y divide-[var(--border-subtle)] text-xs">
              <div className="flex items-center justify-between py-2.5 gap-3">
                <dt className="text-[var(--text-muted)]">Hostname</dt>
                <dd className="font-mono text-[var(--text-primary)] truncate max-w-[185px]" title={info?.hostname}>
                  {info?.hostname}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5 gap-3">
                <dt className="text-[var(--text-muted)]">Operating System</dt>
                <dd className="font-medium text-[var(--text-primary)]">{info?.operating_system}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5 gap-3">
                <dt className="text-[var(--text-muted)]">Logical CPU Cores</dt>
                <dd className="font-mono tabular-nums text-[var(--text-primary)]">{info?.cpu_cores}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5 gap-3">
                <dt className="text-[var(--text-muted)]">Uptime</dt>
                <dd className="font-medium text-[var(--text-primary)] text-right">
                  {formatUptime(info?.uptime)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3">
            <p className="text-[11px] font-medium text-[var(--text-secondary)]">
              Threshold Alerts (Client-side)
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)] leading-relaxed">
              Evaluated locally against live metrics: CPU &gt;{thresholds?.cpuWarning}%, RAM &gt;{thresholds?.memoryWarning}%, Disk &gt;{thresholds?.diskWarning}%.
            </p>
          </div>
        </div>
      </section>

      {/* Top Processes Preview */}
      <section className="surface-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Top Processes by Memory
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Snapshot of highest-memory processes returned by the backend
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('processes')}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            Full process table
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <ProcessTable
          processes={metrics.top_processes}
          highMemoryThreshold={thresholds?.processMemoryHighlight ?? 10}
          compact
        />
      </section>
    </div>
  )
}
