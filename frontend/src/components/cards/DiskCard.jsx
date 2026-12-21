import { HardDrive } from 'lucide-react'
import { MetricCard } from './MetricCard'
import { StatusBadge } from '../common/StatusBadge'
import { getMetricStatus } from '../../utils/alertRules'
import { formatGb, getUsedGb } from '../../utils/formatters'

const BAR_COLOR = {
  healthy: 'bg-cyan-500',
  warning: 'bg-amber-500',
  critical: 'bg-rose-500',
}

export function DiskCard({ disk, thresholds, onClick }) {
  const percent = disk?.percent ?? 0
  const totalGb = disk?.total_gb ?? 0
  const freeGb = disk?.free_gb ?? 0
  const usedGb = getUsedGb(totalGb, freeGb)

  const warnAt = thresholds?.diskWarning ?? 80
  const critAt = thresholds?.diskCritical ?? 90
  const status = getMetricStatus(percent, warnAt, critAt)
  const label = status === 'critical' ? 'Critical' : status === 'warning' ? 'Warning' : 'Healthy'

  return (
    <MetricCard
      title="Disk Storage"
      subtitle={`Root volume (/) · ${formatGb(totalGb)}`}
      icon={HardDrive}
      accentClass={
        status === 'critical'
          ? 'text-rose-500 bg-rose-500/10 border-rose-500/20'
          : status === 'warning'
            ? 'text-amber-500 bg-amber-500/10 border-amber-500/20'
            : 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20'
      }
      badge={<StatusBadge variant={status} label={label} size="xs" />}
      value={percent.toFixed(1)}
      unit="%"
      onClick={onClick}
      footer={
        <div className="flex items-center justify-between gap-2 tabular-nums">
          <span>
            Used <strong className="font-mono text-[var(--text-primary)]">{formatGb(usedGb)}</strong>
          </span>
          <span>
            Free <strong className="font-mono text-[var(--text-secondary)]">{formatGb(freeGb)}</strong>
          </span>
        </div>
      }
    >
      <div className="space-y-2">
        <div className="relative h-2 w-full overflow-hidden rounded-full bg-[var(--grid-line)]">
          <div
            className={`h-full rounded-full transition-all duration-500 ${BAR_COLOR[status]}`}
            style={{ width: `${Math.max(2, Math.min(100, percent))}%` }}
          />
          <span
            className="absolute top-0 bottom-0 w-px bg-amber-500/80"
            style={{ left: `${warnAt}%` }}
            title={`Warning threshold: ${warnAt}%`}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] tabular-nums">
          <span>0%</span>
          <span className={status === 'warning' || status === 'critical' ? 'text-amber-500 font-medium' : ''}>
            Warn {warnAt}%
          </span>
          <span>100%</span>
        </div>
      </div>

      <p className="text-[11.5px] leading-snug text-[var(--text-secondary)]">
        {status === 'critical'
          ? 'Storage is critically low. Clean up logs or unused images.'
          : status === 'warning'
            ? `Usage is above ${warnAt}%. Monitor free capacity closely.`
            : 'Sufficient disk capacity available on root mount.'}
      </p>
    </MetricCard>
  )
}
