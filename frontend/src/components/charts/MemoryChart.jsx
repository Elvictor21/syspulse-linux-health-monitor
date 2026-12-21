import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartTooltip } from './ChartTooltip'
import { formatGb, formatPercent } from '../../utils/formatters'

export function MemoryChart({ data = [], warningThreshold = 85, height = 260 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="memAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--grid-line)" />
          <XAxis
            dataKey="timeLabel"
            tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
            axisLine={false}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
            axisLine={false}
            tickLine={false}
          />
          <ReferenceLine
            y={warningThreshold}
            stroke="#f59e0b"
            strokeDasharray="4 4"
            strokeOpacity={0.6}
          />
          <Tooltip
            content={
              <ChartTooltip
                valueFormatter={(v, _key, payload) =>
                  `${formatPercent(v)} (${formatGb(payload?.memoryUsedGb)})`
                }
              />
            }
          />
          <Area
            type="monotone"
            dataKey="memory"
            name="Memory Usage"
            stroke="#8b5cf6"
            strokeWidth={2}
            fill="url(#memAreaGrad)"
            isAnimationActive={false}
            dot={data.length <= 2 ? { r: 3.5, fill: '#8b5cf6' } : false}
            activeDot={{ r: 4, fill: '#8b5cf6', stroke: 'var(--bg-surface)', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
