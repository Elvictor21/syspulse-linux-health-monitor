import { useEffect, useState } from 'react'
import {
  Clock,
  Menu,
  Moon,
  RefreshCw,
  Server,
  Sun,
} from 'lucide-react'
import { StatusBadge } from '../common/StatusBadge'
import { formatFullDateTime, formatRelativeTime } from '../../utils/formatters'

const PAGE_TITLES = {
  overview: { title: 'Overview', subtitle: 'Real-time Linux host health & telemetry' },
  performance: { title: 'Performance', subtitle: 'Client-side sampled resource utilization trends' },
  processes: { title: 'Processes', subtitle: 'Top active processes reported by psutil' },
  storage: { title: 'Storage', subtitle: 'Root filesystem capacity & threshold status' },
  network: { title: 'Network', subtitle: 'Interface throughput & cumulative traffic stats' },
  system: { title: 'System Information', subtitle: 'Host identity, platform specs & raw payload' },
  alerts: { title: 'Alerts', subtitle: 'Frontend-evaluated threshold monitoring rules' },
  settings: { title: 'Settings', subtitle: 'API connection, polling interval & alert rules' },
}

export function Topbar({
  activePage,
  hostname,
  connectionStatus,
  lastUpdated,
  isRefreshing,
  onRefresh,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
}) {
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const meta = PAGE_TITLES[activePage] || PAGE_TITLES.overview

  const statusMeta =
    connectionStatus === 'connected'
      ? { variant: 'healthy', label: 'Connected', pulse: true }
      : connectionStatus === 'mock'
        ? { variant: 'mock', label: 'Simulated', pulse: true }
        : connectionStatus === 'error'
          ? { variant: 'critical', label: 'Disconnected', pulse: false }
          : { variant: 'info', label: 'Connecting…', pulse: true }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Mobile toggle + Page heading */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] lg:hidden cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-[16px] font-semibold tracking-tight text-[var(--text-primary)]">
            {meta.title}
          </h1>
          <p className="hidden truncate text-[12px] text-[var(--text-muted)] sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Host pill, status, last updated, refresh, theme */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {hostname && (
          <div className="hidden md:flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-xs">
            <Server className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span className="font-mono text-[11.5px] text-[var(--text-primary)] max-w-[200px] truncate">
              {hostname}
            </span>
          </div>
        )}

        <StatusBadge
          variant={statusMeta.variant}
          label={statusMeta.label}
          pulse={statusMeta.pulse}
        />

        <div
          className="hidden xl:flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11.5px] text-[var(--text-muted)] tabular-nums"
          title={lastUpdated ? `Last updated: ${formatFullDateTime(lastUpdated)}` : 'Waiting for first sample'}
        >
          <Clock className="h-3.5 w-3.5" />
          <span>{formatRelativeTime(lastUpdated, nowMs)}</span>
        </div>

        <div className="h-5 w-px bg-[var(--border-subtle)] hidden sm:block" />

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-60 cursor-pointer"
          title="Refresh metrics now"
          aria-label="Refresh metrics now"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-blue-500' : ''}`} />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>
      </div>
    </header>
  )
}
