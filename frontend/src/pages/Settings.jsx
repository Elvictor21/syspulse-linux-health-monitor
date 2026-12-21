import { useState } from 'react'
import {
  Bell,
  Database,
  Moon,
  RotateCcw,
  Save,
  Server,
  Sun,
} from 'lucide-react'
import { StatusBadge } from '../components/common/StatusBadge'
import { DEFAULT_SETTINGS } from '../hooks/useSettings'

const POLL_OPTIONS = [
  { label: '2s', value: 2000 },
  { label: '5s (default)', value: 5000 },
  { label: '10s', value: 10000 },
  { label: '30s', value: 30000 },
]

const BUFFER_OPTIONS = [15, 30, 60]

export function Settings({
  settings,
  onUpdateSettings,
  onUpdateThreshold,
  onResetSettings,
  theme,
  onSetTheme,
  connectionStatus,
}) {
  const [urlDraft, setUrlDraft] = useState(settings.apiBaseUrl)
  const [savedFlag, setSavedFlag] = useState(false)

  const handleSaveUrl = (e) => {
    e.preventDefault()
    const clean = (urlDraft || '').trim().replace(/\/+$/, '')
    if (!clean) return
    onUpdateSettings({ apiBaseUrl: clean })
    setSavedFlag(true)
    setTimeout(() => setSavedFlag(false), 1800)
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Data Source & Backend API */}
      <section className="surface-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 border border-blue-500/20">
              <Server className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Telemetry Data Source
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Switch between simulated mock data and your live FastAPI backend.
              </p>
            </div>
          </div>
          <StatusBadge
            variant={
              connectionStatus === 'connected'
                ? 'healthy'
                : connectionStatus === 'mock'
                  ? 'mock'
                  : connectionStatus === 'error'
                    ? 'critical'
                    : 'info'
            }
            label={
              connectionStatus === 'connected'
                ? 'Live Connected'
                : connectionStatus === 'mock'
                  ? 'Mock Active'
                  : connectionStatus === 'error'
                    ? 'Error'
                    : 'Connecting'
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onUpdateSettings({ useMockData: true })}
            className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
              settings.useMockData
                ? 'border-violet-500/50 bg-violet-500/[0.08]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                Mock Simulation
              </span>
              {settings.useMockData && <StatusBadge variant="mock" label="Active" size="xs" />}
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
              Generates realistic drifting telemetry matching your exact Pydantic schema. Ideal for UI development and portfolio demos.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ useMockData: false })}
            className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
              !settings.useMockData
                ? 'border-emerald-500/50 bg-emerald-500/[0.08]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                Live FastAPI Backend
              </span>
              {!settings.useMockData && <StatusBadge variant="healthy" label="Selected" size="xs" />}
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
              Polls <code className="font-mono">GET /metrics</code> directly. Requires the FastAPI server running with CORS enabled.
            </p>
          </button>
        </div>

        <form onSubmit={handleSaveUrl} className="space-y-2 pt-1">
          <label
            htmlFor="api-base-url"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            API Base URL (defaults to <code className="font-mono">VITE_API_BASE_URL</code>)
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="api-base-url"
              type="url"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="http://127.0.0.1:8000"
              className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 transition-colors cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {savedFlag ? 'Saved' : 'Save URL'}
            </button>
          </div>
        </form>
      </section>

      {/* Polling & Buffer */}
      <section className="surface-card rounded-2xl p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500 border border-cyan-500/20">
            <Database className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Polling & Session Sample Buffer
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Control how often the frontend requests snapshots and retains points in memory.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
              Polling Interval
            </p>
            <div className="flex flex-wrap gap-2">
              {POLL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ pollIntervalMs: opt.value })}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                    settings.pollIntervalMs === opt.value
                      ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-[var(--text-muted)]">
              Live requests wait sequentially so ~3s psutil sampling never overlaps.
            </p>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
              Chart History Buffer Size
            </p>
            <div className="flex flex-wrap gap-2">
              {BUFFER_OPTIONS.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => onUpdateSettings({ historyLimit: count })}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                    settings.historyLimit === count
                      ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {count} samples
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Alert Thresholds */}
      <section className="surface-card rounded-2xl p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <Bell className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Client-Side Alert Thresholds
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Changes immediately update warning badges and the Alerts page.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { key: 'cpuWarning', label: 'CPU Warning (%)' },
            { key: 'memoryWarning', label: 'Memory Warning (%)' },
            { key: 'diskWarning', label: 'Disk Warning (%)' },
            { key: 'diskCritical', label: 'Disk Critical (%)' },
            { key: 'processMemoryHighlight', label: 'Process High Mem (%)' },
          ].map((field) => (
            <div key={field.key}>
              <label
                htmlFor={field.key}
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                {field.label}
              </label>
              <input
                id={field.key}
                type="number"
                min={1}
                max={100}
                value={settings.thresholds[field.key]}
                onChange={(e) => onUpdateThreshold(field.key, e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-2 font-mono text-xs tabular-nums text-[var(--text-primary)] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Appearance & Reset */}
      <section className="surface-card rounded-2xl p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSetTheme('dark')}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
              theme === 'dark'
                ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]'
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            Dark Mode
          </button>
          <button
            type="button"
            onClick={() => onSetTheme('light')}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
              theme === 'light'
                ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]'
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            Light Mode
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onResetSettings()
            setUrlDraft(DEFAULT_SETTINGS.apiBaseUrl)
          }}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-rose-500/40 hover:text-rose-500 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset defaults
        </button>
      </section>
    </div>
  )
}
