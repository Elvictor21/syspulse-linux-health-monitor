import { useState } from 'react'
import { Check, Clock, Code2, Copy, Cpu, Monitor, Server } from 'lucide-react'
import { StatusBadge } from '../components/common/StatusBadge'
import { formatFullDateTime, formatUptime } from '../utils/formatters'

export function SystemInfo({ metrics, lastUpdated, useMockData, apiBaseUrl }) {
  const [copied, setCopied] = useState(false)
  const info = metrics.system_info
  const uptimeStr = formatUptime(info.uptime)

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(metrics, null, 2))
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <div className="space-y-6">
      {/* Host Identity Hero */}
      <section className="surface-card rounded-2xl p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 text-blue-500 border border-blue-500/25">
              <Server className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-mono text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                  {info.hostname}
                </h2>
                <StatusBadge
                  variant={useMockData ? 'mock' : 'healthy'}
                  label={useMockData ? 'Mock Host' : 'Online'}
                  pulse
                  size="xs"
                />
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {info.operating_system} host · {info.cpu_cores} logical CPU core{info.cpu_cores > 1 ? 's' : ''} · Up {uptimeStr}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 py-2.5 text-xs">
            <span className="text-[var(--text-muted)] block text-[10.5px] uppercase tracking-wider">
              Last Snapshot
            </span>
            <span className="font-mono tabular-nums text-[var(--text-primary)] mt-0.5 block">
              {formatFullDateTime(lastUpdated)}
            </span>
          </div>
        </div>
      </section>

      {/* Specification Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Server className="h-4 w-4 text-blue-500" />
            Hostname
          </div>
          <p className="mt-3 font-mono text-sm font-semibold break-all text-[var(--text-primary)]">
            {info.hostname}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Monitor className="h-4 w-4 text-cyan-500" />
            Operating System
          </div>
          <p className="mt-3 text-xl font-semibold text-[var(--text-primary)]">
            {info.operating_system}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Cpu className="h-4 w-4 text-violet-500" />
            Logical CPU Cores
          </div>
          <p className="mt-3 font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">
            {info.cpu_cores}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Clock className="h-4 w-4 text-emerald-500" />
            System Uptime
          </div>
          <p className="mt-3 text-base font-semibold text-[var(--text-primary)]">
            {uptimeStr}
          </p>
          <p className="mt-1 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            {info.uptime.days}d · {info.uptime.hours}h · {info.uptime.minutes}m
          </p>
        </div>
      </section>

      {/* Raw GET /metrics Payload Inspector */}
      <section className="surface-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-blue-500" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Latest Telemetry Payload
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Normalized snapshot matching{' '}
              <code className="font-mono text-[var(--text-secondary)]">
                GET {useMockData ? '/metrics (mock)' : `${apiBaseUrl}/metrics`}
              </code>
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy JSON
              </>
            )}
          </button>
        </div>

        <pre className="max-h-96 overflow-auto rounded-xl border border-[var(--border-subtle)] bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200">
          {JSON.stringify(metrics, null, 2)}
        </pre>
      </section>
    </div>
  )
}
