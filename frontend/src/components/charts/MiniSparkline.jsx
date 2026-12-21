import { Area, AreaChart, ResponsiveContainer, Tooltip, YAxis } from 'recharts'

export function MiniSparkline({
  data,
  dataKey,
  color = '#3b82f6',
  domain = [0, 100],
  height = 48,
  valueFormatter,
  gradientId = 'sparkline-grad',
}) {
  if (!data || data.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] text-[10px] text-[var(--text-muted)]"
      >
        Awaiting samples…
      </div>
    )
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.28} />
              <stop offset="100%" stopColor={color} stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <YAxis domain={domain} hide />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const pt = payload[0]
              return (
                <div
                  className="rounded-md border px-2 py-1 text-[10.5px] font-mono tabular-nums shadow-lg"
                  style={{
                    backgroundColor: 'var(--tooltip-bg)',
                    borderColor: 'var(--tooltip-border)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span className="text-[var(--text-muted)] mr-1.5">{pt.payload?.timeLabel}</span>
                  <span style={{ color }}>
                    {valueFormatter ? valueFormatter(pt.value) : pt.value}
                  </span>
                </div>
              )
            }}
          />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={1.8}
            fill={`url(#${gradientId})`}
            isAnimationActive={false}
            dot={data.length === 1 ? { r: 3, fill: color } : false}
            activeDot={{ r: 3, fill: color, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
