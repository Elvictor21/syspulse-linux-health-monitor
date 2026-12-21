import { useMemo, useState } from 'react'
import { AlertTriangle, Bell, CheckCircle2, Info, ShieldAlert } from 'lucide-react'
import { StatusBadge } from '../components/common/StatusBadge'
import { EmptyState } from '../components/common/EmptyState'
import { formatFullDateTime } from '../utils/formatters'

const FILTERS = [
  { id: 'all', label: 'All Alerts' },
  { id: 'critical', label: 'Critical' },
  { id: 'warning', label: 'Warning' },
]

export function Alerts({ alerts = [], checks = [], onOpenSettings }) {
  const [filter, setFilter] = useState('all')

  const criticalCount = checks.filter((c) => c.severity === 'critical').length
  const warningCount = checks.filter((c) => c.severity === 'warning').length
  const healthyCount = checks.filter((c) => c.severity === 'healthy').length

  const visibleAlerts = useMemo(() => {
    if (filter === 'all') return alerts
    return alerts.filter((a) => a.severity === filter)
  }, [alerts, filter])

  return (
    <div className="space-y-6">
      {/* Transparent frontend-rules disclaimer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-500/20 bg-blue-500/[0.06] px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
          <Info className="h-4 w-4 shrink-0 text-blue-500" />
          <span>
            <strong className="font-medium text-[var(--text-primary)]">
              Frontend-generated threshold alerts
            </strong>{' '}
            — Evaluated locally against current <code className="font-mono text-[11px]">GET /metrics</code> readings. These alerts are not persisted by the backend.
          </span>
        </div>
        {onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            className="font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
          >
            Edit thresholds
          </button>
        )}
      </div>

      {/* Summary Counters */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="surface-card rounded-2xl p-5 flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)]">Critical Alerts</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {criticalCount}
            </p>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)]">Warnings</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {warningCount}
            </p>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)]">Healthy Rules</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {healthyCount}
            </p>
          </div>
        </div>
      </div>

      {/* Active Alerts List */}
      <section className="surface-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Active Threshold Alerts
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Triggered whenever live telemetry exceeds configured thresholds
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-1">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  filter === item.id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {visibleAlerts.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={
              filter === 'all'
                ? 'No active threshold alerts'
                : `No ${filter} alerts right now`
            }
            description={
              filter === 'all'
                ? 'All monitored CPU, memory, and disk readings are currently below warning thresholds.'
                : 'Switch filter to view other alert states or inspect the full rules matrix below.'
            }
          />
        ) : (
          <div className="space-y-3">
            {visibleAlerts.map((alert) => {
              const isCritical = alert.severity === 'critical'
              return (
                <div
                  key={alert.id}
                  className={`rounded-xl border p-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between ${
                    isCritical
                      ? 'border-rose-500/25 bg-rose-500/[0.05]'
                      : 'border-amber-500/25 bg-amber-500/[0.05]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                        isCritical
                          ? 'bg-rose-500/15 text-rose-500 border-rose-500/25'
                          : 'bg-amber-500/15 text-amber-500 border-amber-500/25'
                      }`}
                    >
                      {isCritical ? (
                        <ShieldAlert className="h-4.5 w-4.5" />
                      ) : (
                        <AlertTriangle className="h-4.5 w-4.5" />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {alert.metric}
                        </span>
                        <StatusBadge
                          variant={alert.severity}
                          label={isCritical ? 'Critical' : 'Warning'}
                          size="xs"
                        />
                        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                          {alert.formattedValue}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {alert.description}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-left sm:text-right text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                    <p>{formatFullDateTime(alert.timestamp)}</p>
                    <p className="mt-0.5">
                      Rule: {isCritical ? alert.criticalThreshold : alert.warningThreshold}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Evaluated Threshold Matrix */}
      <section className="surface-card rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Evaluated Rule Matrix
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Live status of every client-side threshold rule
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <th className="px-4 py-3 font-semibold">Metric</th>
                <th className="px-4 py-3 font-semibold">Current Value</th>
                <th className="px-4 py-3 font-semibold">Warning Rule</th>
                <th className="px-4 py-3 font-semibold">Critical Rule</th>
                <th className="px-4 py-3 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {checks.map((check) => (
                <tr key={check.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                  <td className="px-4 py-3 font-medium text-[var(--text-primary)] whitespace-nowrap">
                    {check.metric}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[var(--text-primary)] whitespace-nowrap">
                    {check.formattedValue}
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                    {check.warningThreshold}
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                    {check.criticalThreshold}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <StatusBadge
                      variant={check.severity}
                      label={
                        check.severity === 'critical'
                          ? 'Critical'
                          : check.severity === 'warning'
                            ? 'Warning'
                            : 'Pass'
                      }
                      size="xs"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
