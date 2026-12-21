import {
  Activity,
  Bell,
  Cpu,
  HardDrive,
  LayoutDashboard,
  Network,
  Server,
  Settings,
  Terminal,
  X,
} from 'lucide-react'

export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, section: 'Monitoring' },
  { id: 'performance', label: 'Performance', icon: Activity, section: 'Monitoring' },
  { id: 'processes', label: 'Processes', icon: Terminal, section: 'Monitoring' },
  { id: 'storage', label: 'Storage', icon: HardDrive, section: 'Infrastructure' },
  { id: 'network', label: 'Network', icon: Network, section: 'Infrastructure' },
  { id: 'system', label: 'System Info', icon: Server, section: 'Infrastructure' },
  { id: 'alerts', label: 'Alerts', icon: Bell, section: 'Operations' },
  { id: 'settings', label: 'Settings', icon: Settings, section: 'Operations' },
]

const SECTIONS = ['Monitoring', 'Infrastructure', 'Operations']

export function Sidebar({
  activePage,
  onNavigate,
  alertCount = 0,
  criticalCount = 0,
  useMockData = true,
  isOpen = false,
  onClose,
}) {
  const handleSelect = (id) => {
    onNavigate(id)
    if (onClose) onClose()
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-transform duration-200 ease-out lg:static lg:translate-x-0 lg:shrink-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-5">
          <button
            type="button"
            onClick={() => handleSelect('overview')}
            className="flex items-center gap-3 text-left cursor-pointer group"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/20">
              <Cpu className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                  SysPulse
                </span>
              </div>
              <p className="text-[11px] font-medium text-[var(--text-muted)] leading-none mt-0.5">
                Linux Observability
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] lg:hidden cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Main navigation">
          {SECTIONS.map((section) => {
            const items = NAV_ITEMS.filter((item) => item.section === section)
            return (
              <div key={section}>
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.09em] text-[var(--text-muted)]">
                  {section}
                </p>
                <div className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon
                    const isActive = activePage === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={`group relative flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
                        }`}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        {isActive && (
                          <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-blue-500" />
                        )}
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 transition-colors ${
                              isActive
                                ? 'text-blue-500'
                                : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                            }`}
                          />
                          {item.label}
                        </span>

                        {item.id === 'alerts' && alertCount > 0 && (
                          <span
                            className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-semibold tabular-nums ${
                              criticalCount > 0
                                ? 'bg-rose-500/15 text-rose-500 border border-rose-500/25'
                                : 'bg-amber-500/15 text-amber-500 border border-amber-500/25'
                            }`}
                          >
                            {alertCount}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>

        {/* Data source footer */}
        <div className="border-t border-[var(--border-subtle)] p-3">
          <button
            type="button"
            onClick={() => handleSelect('settings')}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[var(--text-primary)]">
                {useMockData ? 'Mock Data Mode' : 'Live FastAPI Mode'}
              </span>
              <span
                className={`h-2 w-2 rounded-full ${
                  useMockData ? 'bg-violet-500' : 'bg-emerald-500'
                }`}
              />
            </div>
            <p className="mt-1 text-[11px] text-[var(--text-muted)] leading-snug">
              {useMockData
                ? 'Simulated telemetry active. Switch to Live API in Settings.'
                : 'Streaming GET /metrics snapshots from backend.'}
            </p>
          </button>
        </div>
      </aside>
    </>
  )
}
