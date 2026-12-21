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
import { formatPercent } from '../../utils/formatters'

export function DiskChart({
  data = [],
  warningThreshold = 80,
  criticalThreshold = 90,
  height = 240,
}) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="diskAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.01} />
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
            strokeOpacity={0.65}
          />
          <ReferenceLine
            y={criticalThreshold}
            stroke="#f43f5e"
            strokeDasharray="4 4"
            strokeOpacity={0.65}
          />
          <Tooltip
            content={<ChartTooltip valueFormatter={(v) => formatPercent(v)} />}
          />
          <Area
            type="monotone"
            dataKey="disk"
            name="Disk Usage"
            stroke="#06b6d4"
            strokeWidth={2}
            fill="url(#diskAreaGrad)"
            isAnimationActive={false}
            dot={data.length <= 2 ? { r: 3.5, fill: '#06b6d4' } : false}
            activeDot={{ r: 4, fill: '#06b6d4', stroke: 'var(--bg-surface)', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
