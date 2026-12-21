/**
 * Formatting helpers for telemetry values, bytes, uptime, and timestamps.
 */

export function formatPercent(value, decimals = 1) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—'
  const clamped = Math.max(0, Math.min(100, value))
  return `${clamped.toFixed(decimals)}%`
}

export function formatGb(value, decimals = 2) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—'
  return `${value.toFixed(decimals)} GB`
}

export function formatBytes(bytes, decimals = 2) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) return '—'
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  const base = 1024
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(base)))
  const scaled = bytes / Math.pow(base, index)
  return `${scaled.toFixed(index === 0 ? 0 : decimals)} ${units[index]}`
}

export function formatNumber(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—'
  return new Intl.NumberFormat('en-US').format(Math.round(value))
}

/**
 * Formats network speed values from the backend `*_speed_mbps` fields.
 * Preserves readable precision for very small values such as 0.00003.
 */
export function formatMbps(value) {
  if (typeof value !== 'number' || Number.isNaN(value) || value < 0) return '—'
  if (value === 0) return '0.00 Mbps'
  if (value >= 10) return `${value.toFixed(1)} Mbps`
  if (value >= 1) return `${value.toFixed(2)} Mbps`
  if (value >= 0.01) return `${value.toFixed(3)} Mbps`
  if (value >= 0.001) return `${value.toFixed(4)} Mbps`
  return `${value.toFixed(5)} Mbps`
}

export function formatMbpsShort(value) {
  if (typeof value !== 'number' || Number.isNaN(value) || value < 0) return '0'
  if (value === 0) return '0'
  if (value >= 1) return value.toFixed(2)
  if (value >= 0.01) return value.toFixed(3)
  return value.toFixed(5)
}

export function formatUptime(uptime) {
  if (!uptime || typeof uptime !== 'object') return 'Unavailable'
  const days = Math.max(0, Math.floor(Number(uptime.days) || 0))
  const hours = Math.max(0, Math.floor(Number(uptime.hours) || 0))
  const minutes = Math.max(0, Math.floor(Number(uptime.minutes) || 0))

  const parts = []
  if (days > 0) parts.push(`${days} ${days === 1 ? 'day' : 'days'}`)
  if (hours > 0) parts.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`)
  if (minutes > 0 || parts.length === 0) {
    parts.push(`${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`)
  }
  return parts.join(', ')
}

export function formatUptimeCompact(uptime) {
  if (!uptime || typeof uptime !== 'object') return '—'
  const days = Math.max(0, Math.floor(Number(uptime.days) || 0))
  const hours = Math.max(0, Math.floor(Number(uptime.hours) || 0))
  const minutes = Math.max(0, Math.floor(Number(uptime.minutes) || 0))
  if (days > 0) return `${days}d ${hours}h ${minutes}m`
  return `${hours}h ${minutes}m`
}


export function formatTime(date) {
  if (!date) return '—'

  const d = date instanceof Date ? date : new Date(date)

  if (Number.isNaN(d.getTime())) return '—'

  const now = new Date()

  const isToday =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()

  if (isToday) {
    return d.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  })
}


export function formatFullDateTime(date) {
  if (!date) return '—'
  const d = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function formatRelativeTime(date, nowMs = Date.now()) {
  if (!date) return 'Never'
  const d = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(d.getTime())) return 'Never'
  const diffSec = Math.max(0, Math.floor((nowMs - d.getTime()) / 1000))
  if (diffSec < 3) return 'Just now'
  if (diffSec < 60) return `${diffSec}s ago`
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHours = Math.floor(diffMin / 60)
  return `${diffHours}h ago`
}

export function getUsedGb(totalGb, freeOrAvailableGb) {
  const total = Number(totalGb)
  const remaining = Number(freeOrAvailableGb)
  if (Number.isNaN(total) || Number.isNaN(remaining)) return 0
  return Math.max(0, Number((total - remaining).toFixed(2)))
}
