export function ChartTooltip({ active, payload, label, valueFormatter }) {
  if (!active || !payload || payload.length === 0) return null

  return (
    <div
      className="rounded-xl border px-3.5 py-2.5 shadow-xl text-xs backdrop-blur-md"
      style={{
        backgroundColor: 'var(--tooltip-bg)',
        borderColor: 'var(--tooltip-border)',
      }}
    >
      {label && (
        <p className="mb-1.5 font-mono text-[11px] text-[var(--text-muted)] border-b border-[var(--border-subtle)] pb-1">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={`${entry.dataKey}-${idx}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-medium tabular-nums text-[var(--text-primary)]">
              {valueFormatter ? valueFormatter(entry.value, entry.dataKey, entry.payload) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
