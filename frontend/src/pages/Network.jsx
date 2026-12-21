import { ArrowDownLeft, ArrowUpRight, Activity, Package } from 'lucide-react'
import { NetworkChart } from '../components/charts/NetworkChart'
import { SampleNotice } from '../components/common/SampleNotice'
import { formatBytes, formatMbps, formatNumber } from '../utils/formatters'

export function Network({ metrics, history, historyLimit, useMockData }) {
  const net = metrics.network
  const totalBytes = net.bytes_received + net.bytes_sent
  const rxRatio = totalBytes > 0 ? (net.bytes_received / totalBytes) * 100 : 50
  const txRatio = 100 - rxRatio

  const avgRxPacket =
    net.packets_received > 0 ? net.bytes_received / net.packets_received : 0
  const avgTxPacket =
    net.packets_sent > 0 ? net.bytes_sent / net.packets_sent : 0

  return (
    <div className="space-y-6">
      {/* Live Throughput & Cumulative KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Download Speed</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <ArrowDownLeft className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {formatMbps(net.download_speed_mbps).replace(' Mbps', '')}
            <span className="ml-1.5 text-xs font-normal text-[var(--text-muted)]">Mbps</span>
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">Inbound live rate</p>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Upload Speed</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {formatMbps(net.upload_speed_mbps).replace(' Mbps', '')}
            <span className="ml-1.5 text-xs font-normal text-[var(--text-muted)]">Mbps</span>
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">Outbound live rate</p>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Bytes Received</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500 border border-blue-500/20">
              <Activity className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {formatBytes(net.bytes_received)}
          </p>
          <p className="mt-1 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            {formatNumber(net.bytes_received)} B raw
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Bytes Sent</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-500 border border-violet-500/20">
              <Activity className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {formatBytes(net.bytes_sent)}
          </p>
          <p className="mt-1 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            {formatNumber(net.bytes_sent)} B raw
          </p>
        </div>
      </div>

      <SampleNotice
        sampleCount={history.length}
        historyLimit={historyLimit}
        useMockData={useMockData}
      />

      {/* Throughput Chart */}
      <section className="surface-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Network Throughput Activity
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Live sampled download and upload rates reported by <code className="font-mono">GET /metrics</code>
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Download
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
              Upload
            </span>
          </div>
        </div>
        <NetworkChart data={history} height={290} />
      </section>

      {/* Traffic Split & Packet Telemetry */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="surface-card rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Cumulative Traffic Distribution
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Total transferred since boot: <strong className="font-mono text-[var(--text-primary)]">{formatBytes(totalBytes)}</strong>
            </p>
          </div>

          <div className="flex h-3 w-full overflow-hidden rounded-full bg-[var(--grid-line)]">
            <div
              className="h-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${rxRatio}%` }}
            />
            <div
              className="h-full bg-sky-400 transition-all duration-500"
              style={{ width: `${txRatio}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs pt-1">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3.5">
              <span className="text-[var(--text-muted)]">Inbound Share (RX)</span>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-500">
                {rxRatio.toFixed(1)}%
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                {formatBytes(net.bytes_received)}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3.5">
              <span className="text-[var(--text-muted)]">Outbound Share (TX)</span>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-sky-400">
                {txRatio.toFixed(1)}%
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                {formatBytes(net.bytes_sent)}
              </p>
            </div>
          </div>
        </section>

        <section className="surface-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-blue-500" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Packet Statistics
            </h3>
          </div>

          <dl className="divide-y divide-[var(--border-subtle)] text-xs">
            <div className="flex items-center justify-between py-3">
              <dt className="text-[var(--text-secondary)]">Packets Received</dt>
              <dd className="font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                {formatNumber(net.packets_received)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[var(--text-secondary)]">Packets Sent</dt>
              <dd className="font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                {formatNumber(net.packets_sent)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[var(--text-secondary)]">Total Packets</dt>
              <dd className="font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                {formatNumber(net.packets_received + net.packets_sent)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[var(--text-secondary)]">Avg Payload Size (RX / TX)</dt>
              <dd className="font-mono tabular-nums text-[var(--text-primary)]">
                {formatBytes(avgRxPacket, 0)} / {formatBytes(avgTxPacket, 0)}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  )
}
