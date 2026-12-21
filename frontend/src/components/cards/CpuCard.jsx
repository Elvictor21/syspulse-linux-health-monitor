import { Cpu } from 'lucide-react'
import { MetricCard } from './MetricCard'
import { StatusBadge } from '../common/StatusBadge'
import { MiniSparkline } from '../charts/MiniSparkline'
import { getMetricStatus } from '../../utils/alertRules'
import { formatPercent } from '../../utils/formatters'

const BAR_COLOR = {
  healthy: 'bg-blue-500',
  warning: 'bg-amber-500',
  critical: 'bg-rose-500',
}

const LINE_COLOR = {
  healthy: '#3b82f6',
  warning: '#f59e0b',
  critical: '#f43f5e',
}

export function CpuCard({ cpu = 0, cores, history = [], thresholds, onClick }) {
  const status = getMetricStatus(cpu, thresholds?.cpuWarning ?? 80, thresholds?.cpuCritical ?? 95)
  const label = status === 'critical' ? 'Critical' : status === 'warning' ? 'Elevated' : 'Normal'

  return (
    <MetricCard
      title="CPU Utilization"
      subtitle={cores ? `${cores} logical core${cores > 1 ? 's' : ''}` : 'Compute load'}
      icon={Cpu}
      accentClass="text-blue-500 bg-blue-500/10 border-blue-500/20"
      badge={<StatusBadge variant={status} label={label} size="xs" />}
      value={cpu.toFixed(1)}
      unit="%"
      onClick={onClick}
      footer={
        <div className="flex items-center justify-between gap-2 tabular-nums">
          <span>Warn threshold</span>
          <span className="font-mono text-[var(--text-secondary)]">
            {thresholds?.cpuWarning ?? 80}%
          </span>
        </div>
      }
    >
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--grid-line)]">
        <div
          className={`h-full rounded-full transition-all duration-500 ${BAR_COLOR[status]}`}
          style={{ width: `${Math.max(2, Math.min(100, cpu))}%` }}
        />
      </div>

      <MiniSparkline
        data={history}
        dataKey="cpu"
        color={LINE_COLOR[status]}
        gradientId="cpu-card-spark"
        height={44}
        valueFormatter={(v) => formatPercent(v)}
      />
    </MetricCard>
  )
}
