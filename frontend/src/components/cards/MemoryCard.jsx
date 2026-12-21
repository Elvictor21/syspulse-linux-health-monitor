import { MemoryStick } from 'lucide-react'
import { MetricCard } from './MetricCard'
import { StatusBadge } from '../common/StatusBadge'
import { MiniSparkline } from '../charts/MiniSparkline'
import { getMetricStatus } from '../../utils/alertRules'
import { formatGb, formatPercent, getUsedGb } from '../../utils/formatters'

const BAR_COLOR = {
  healthy: 'bg-violet-500',
  warning: 'bg-amber-500',
  critical: 'bg-rose-500',
}

const LINE_COLOR = {
  healthy: '#8b5cf6',
  warning: '#f59e0b',
  critical: '#f43f5e',
}

export function MemoryCard({ memory, history = [], thresholds, onClick }) {
  const percent = memory?.percent ?? 0
  const totalGb = memory?.total_gb ?? 0
  const availableGb = memory?.available_gb ?? 0
  const usedGb = getUsedGb(totalGb, availableGb)

  const status = getMetricStatus(
    percent,
    thresholds?.memoryWarning ?? 85,
    thresholds?.memoryCritical ?? 95
  )
  const label = status === 'critical' ? 'Critical' : status === 'warning' ? 'High' : 'Normal'

  return (
    <MetricCard
      title="Memory Usage"
      subtitle={`${formatGb(totalGb)} total RAM`}
      icon={MemoryStick}
      accentClass="text-violet-500 bg-violet-500/10 border-violet-500/20"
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
            Free <strong className="font-mono text-[var(--text-secondary)]">{formatGb(availableGb)}</strong>
          </span>
        </div>
      }
    >
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--grid-line)]">
        <div
          className={`h-full rounded-full transition-all duration-500 ${BAR_COLOR[status]}`}
          style={{ width: `${Math.max(2, Math.min(100, percent))}%` }}
        />
      </div>

      <MiniSparkline
        data={history}
        dataKey="memory"
        color={LINE_COLOR[status]}
        gradientId="mem-card-spark"
        height={44}
        valueFormatter={(v) => formatPercent(v)}
      />
    </MetricCard>
  )
}
