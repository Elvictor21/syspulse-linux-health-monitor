import { ArrowDownLeft, ArrowUpRight, Network } from 'lucide-react'
import { MetricCard } from './MetricCard'
import { StatusBadge } from '../common/StatusBadge'
import { MiniSparkline } from '../charts/MiniSparkline'
import { formatBytes, formatMbps } from '../../utils/formatters'

export function NetworkCard({ network, history = [], onClick }) {
  const down = network?.download_speed_mbps ?? 0
  const up = network?.upload_speed_mbps ?? 0
  const rxBytes = network?.bytes_received ?? 0
  const txBytes = network?.bytes_sent ?? 0

  return (
    <MetricCard
      title="Network Activity"
      subtitle="Live interface throughput"
      icon={Network}
      accentClass="text-emerald-500 bg-emerald-500/10 border-emerald-500/20"
      badge={<StatusBadge variant="healthy" label="Active" size="xs" />}
      value={formatMbps(down).replace(' Mbps', '')}
      unit="Mbps ↓"
      onClick={onClick}
      footer={
        <div className="flex items-center justify-between gap-2 tabular-nums">
          <span>
            RX <strong className="font-mono text-[var(--text-primary)]">{formatBytes(rxBytes, 1)}</strong>
          </span>
          <span>
            TX <strong className="font-mono text-[var(--text-secondary)]">{formatBytes(txBytes, 1)}</strong>
          </span>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-2 text-[11px] tabular-nums">
        <div className="flex items-center gap-1.5 rounded-lg bg-emerald-500/[0.08] px-2.5 py-1.5 text-emerald-600 dark:text-emerald-400">
          <ArrowDownLeft className="h-3.5 w-3.5 shrink-0" />
          <span className="font-mono truncate">{formatMbps(down)}</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-sky-500/[0.08] px-2.5 py-1.5 text-sky-600 dark:text-sky-400">
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
          <span className="font-mono truncate">{formatMbps(up)}</span>
        </div>
      </div>

      <MiniSparkline
        data={history}
        dataKey="downloadMbps"
        color="#10b981"
        domain={['auto', 'auto']}
        gradientId="net-card-spark"
        height={40}
        valueFormatter={(v) => formatMbps(v)}
      />
    </MetricCard>
  )
}
