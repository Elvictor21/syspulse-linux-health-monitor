import { AlertTriangle, RefreshCw, Settings } from 'lucide-react'

export function ErrorState({
  title = 'Unable to connect to monitoring API',
  message,
  onRetry,
  onOpenSettings,
  onSwitchToMock,
  apiBaseUrl,
}) {
  return (
    <div className="surface-card rounded-2xl p-8 max-w-2xl mx-auto my-10 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20">
        <AlertTriangle className="h-6 w-6" />
      </div>

      <h2 className="text-lg font-semibold text-[var(--text-primary)]">{title}</h2>
      <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed max-w-lg mx-auto">
        {message || 'The dashboard could not retrieve a valid response from GET /metrics.'}
      </p>

      {apiBaseUrl && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-mono text-[var(--text-secondary)]">
          GET {apiBaseUrl}/metrics
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Retry Connection
          </button>
        )}

        {onSwitchToMock && (
          <button
            type="button"
            onClick={onSwitchToMock}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
          >
            Use Mock Simulation
          </button>
        )}

        {onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
          >
            <Settings className="h-4 w-4" />
            Configure API
          </button>
        )}
      </div>
    </div>
  )
}
