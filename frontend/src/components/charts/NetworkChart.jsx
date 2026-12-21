import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartTooltip } from './ChartTooltip'
import { formatMbps, formatMbpsShort } from '../../utils/formatters'

export function NetworkChart({ data = [], height = 260 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="netDownGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0.01} />
            </linearGradient>
            <linearGradient id="netUpGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.24} />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity={0.01} />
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
            tickFormatter={(v) => formatMbpsShort(v)}
            tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <Tooltip content={<ChartTooltip valueFormatter={(v) => formatMbps(v)} />} />
          <Area
            type="monotone"
            dataKey="downloadMbps"
            name="Download"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#netDownGrad)"
            isAnimationActive={false}
            dot={data.length <= 2 ? { r: 3, fill: '#10b981' } : false}
            activeDot={{ r: 4, fill: '#10b981', stroke: 'var(--bg-surface)', strokeWidth: 2 }}
          />
          <Area
            type="monotone"
            dataKey="uploadMbps"
            name="Upload"
            stroke="#38bdf8"
            strokeWidth={2}
            fill="url(#netUpGrad)"
            isAnimationActive={false}
            dot={data.length <= 2 ? { r: 3, fill: '#38bdf8' } : false}
            activeDot={{ r: 4, fill: '#38bdf8', stroke: 'var(--bg-surface)', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
