import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Search, Terminal } from 'lucide-react'
import { EmptyState } from '../common/EmptyState'
import { formatPercent } from '../../utils/formatters'

const COLUMNS = [
  { key: 'pid', label: 'PID', align: 'left' },
  { key: 'name', label: 'Process Name', align: 'left' },
  { key: 'cpu_percent', label: 'CPU %', align: 'right' },
  { key: 'memory_percent', label: 'Memory %', align: 'right' },
]

export function ProcessTable({
  processes = [],
  highMemoryThreshold = 10,
  compact = false,
}) {
  const [query, setQuery] = useState('')
  const [sortConfig, setSortConfig] = useState({
    key: 'memory_percent',
    direction: 'desc',
  })

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
      }
      return { key, direction: key === 'name' || key === 'pid' ? 'asc' : 'desc' }
    })
  }

  const filteredAndSorted = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    const filtered = trimmed
      ? processes.filter(
          (proc) =>
            proc.name.toLowerCase().includes(trimmed) ||
            String(proc.pid).includes(trimmed)
        )
      : processes

    return [...filtered].sort((a, b) => {
      const { key, direction } = sortConfig
      const factor = direction === 'asc' ? 1 : -1

      if (key === 'name') {
        return a.name.localeCompare(b.name) * factor
      }
      return ((a[key] ?? 0) - (b[key] ?? 0)) * factor
    })
  }, [processes, query, sortConfig])

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-[var(--text-muted)] opacity-60" />
    }
    return sortConfig.direction === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-500" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-500" />
    )
  }

  return (
    <div className="space-y-4">
      {!compact && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by process name or PID…"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              High memory (&gt; {highMemoryThreshold}%)
            </span>
            <span className="font-mono tabular-nums">
              {filteredAndSorted.length} of {processes.length}
            </span>
          </div>
        </div>
      )}

      {filteredAndSorted.length === 0 ? (
        <EmptyState
          icon={Terminal}
          title={processes.length === 0 ? 'No process data available' : 'No matching processes'}
          description={
            processes.length === 0
              ? 'The backend returned an empty top_processes array.'
              : `No processes matched "${query}". Try searching by a different name or PID.`
          }
          action={
            query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="rounded-lg border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                Clear search
              </button>
            ) : null
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]">
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {compact ? (
                      col.label
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className={`inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors cursor-pointer ${
                          col.align === 'right' ? 'flex-row-reverse' : ''
                        }`}
                      >
                        <span>{col.label}</span>
                        {renderSortIcon(col.key)}
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredAndSorted.map((proc) => {
                const isHighMem = proc.memory_percent > highMemoryThreshold
                const isCritMem = proc.memory_percent > 20
                return (
                  <tr
                    key={`${proc.pid}-${proc.name}`}
                    className={`transition-colors hover:bg-[var(--bg-surface-hover)] ${
                      isCritMem
                        ? 'bg-rose-500/[0.04]'
                        : isHighMem
                          ? 'bg-amber-500/[0.04]'
                          : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                      {proc.pid}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[13px] font-medium text-[var(--text-primary)]">
                          {proc.name}
                        </span>
                        {isHighMem && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium border ${
                              isCritMem
                                ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                                : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                            }`}
                          >
                            High Mem
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[13px] tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
                      {formatPercent(proc.cpu_percent)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-3">
                        <div className="hidden sm:block h-1.5 w-20 overflow-hidden rounded-full bg-[var(--grid-line)]">
                          <div
                            className={`h-full rounded-full ${
                              isCritMem
                                ? 'bg-rose-500'
                                : isHighMem
                                  ? 'bg-amber-500'
                                  : 'bg-violet-500'
                            }`}
                            style={{ width: `${Math.max(3, Math.min(100, proc.memory_percent * 2.5))}%` }}
                          />
                        </div>
                        <span
                          className={`font-mono text-[13px] font-medium tabular-nums min-w-[48px] ${
                            isCritMem
                              ? 'text-rose-500'
                              : isHighMem
                                ? 'text-amber-500'
                                : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {formatPercent(proc.memory_percent, 2)}
                        </span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
