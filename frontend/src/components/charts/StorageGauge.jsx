import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatGb, formatPercent } from '../../utils/formatters'

export function StorageGauge({ percent, usedGb, freeGb, status = 'healthy' }) {
  const accentColor =
    status === 'critical'
      ? '#f43f5e'
      : status === 'warning'
        ? '#f59e0b'
        : '#06b6d4'

  const chartData = [
    { name: 'Used Space', value: Math.max(0, usedGb), color: accentColor },
    { name: 'Free Space', value: Math.max(0, freeGb), color: 'var(--grid-line)' },
  ]

  return (
    <div className="relative h-56 w-full max-w-[260px] mx-auto">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            cx="50%"
            cy="50%"
            startAngle={225}
            endAngle={-45}
            innerRadius="72%"
            outerRadius="90%"
            paddingAngle={2}
            stroke="none"
            isAnimationActive={false}
          >
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const item = payload[0]
              return (
                <div
                  className="rounded-lg border px-3 py-1.5 text-xs shadow-lg"
                  style={{
                    backgroundColor: 'var(--tooltip-bg)',
                    borderColor: 'var(--tooltip-border)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span className="text-[var(--text-secondary)] mr-2">{item.name}:</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatGb(item.value)}
                  </span>
                </div>
              )
            }}
          />
        </PieChart>
      </ResponsiveContainer>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
          {formatPercent(percent)}
        </span>
        <span className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
          Allocated
        </span>
      </div>
    </div>
  )
}
