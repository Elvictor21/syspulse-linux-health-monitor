import { formatPercent } from './formatters'

export const DEFAULT_THRESHOLDS = {
  cpuWarning: 80,
  cpuCritical: 95,
  memoryWarning: 85,
  memoryCritical: 95,
  diskWarning: 80,
  diskCritical: 90,
  processMemoryHighlight: 10,
}

/**
 * Evaluates frontend-only alert rules against the latest GET /metrics snapshot.
 * NOTE: Alerts are computed client-side and are not stored by the backend.
 */
export function evaluateAlerts(metrics, thresholds = DEFAULT_THRESHOLDS, timestamp = new Date()) {
  if (!metrics) {
    return { alerts: [], checks: [] }
  }

  const t = { ...DEFAULT_THRESHOLDS, ...thresholds }
  const ts = timestamp instanceof Date ? timestamp : new Date(timestamp)
  const checks = []

  // CPU check
  const cpuSeverity =
    metrics.cpu >= t.cpuCritical
      ? 'critical'
      : metrics.cpu >= t.cpuWarning
        ? 'warning'
        : 'healthy'

  checks.push({
    id: 'cpu-utilization',
    metric: 'CPU Utilization',
    category: 'compute',
    severity: cpuSeverity,
    triggered: cpuSeverity !== 'healthy',
    currentValue: metrics.cpu,
    formattedValue: formatPercent(metrics.cpu),
    warningThreshold: `> ${t.cpuWarning}%`,
    criticalThreshold: `> ${t.cpuCritical}%`,
    description:
      cpuSeverity === 'critical'
        ? `CPU load is critically high at ${formatPercent(metrics.cpu)} (threshold ${t.cpuCritical}%). Check active processes for contention.`
        : cpuSeverity === 'warning'
          ? `CPU utilization reached ${formatPercent(metrics.cpu)}, exceeding the ${t.cpuWarning}% warning threshold.`
          : `CPU utilization is within normal limits (${formatPercent(metrics.cpu)}).`,
    timestamp: ts,
    source: 'frontend-rule',
  })

  // Memory check
  const memPct = metrics.memory?.percent ?? 0
  const memSeverity =
    memPct >= t.memoryCritical
      ? 'critical'
      : memPct >= t.memoryWarning
        ? 'warning'
        : 'healthy'

  checks.push({
    id: 'memory-utilization',
    metric: 'Memory Usage',
    category: 'memory',
    severity: memSeverity,
    triggered: memSeverity !== 'healthy',
    currentValue: memPct,
    formattedValue: formatPercent(memPct),
    warningThreshold: `> ${t.memoryWarning}%`,
    criticalThreshold: `> ${t.memoryCritical}%`,
    description:
      memSeverity === 'critical'
        ? `RAM usage is critically high at ${formatPercent(memPct)}. Risk of swapping or OOM termination.`
        : memSeverity === 'warning'
          ? `Memory utilization reached ${formatPercent(memPct)}, exceeding the ${t.memoryWarning}% warning threshold.`
          : `Memory usage is healthy with ${metrics.memory.available_gb.toFixed(2)} GB available.`,
    timestamp: ts,
    source: 'frontend-rule',
  })

  // Disk check
  const diskPct = metrics.disk_usage?.percent ?? 0
  const diskSeverity =
    diskPct >= t.diskCritical
      ? 'critical'
      : diskPct >= t.diskWarning
        ? 'warning'
        : 'healthy'

  checks.push({
    id: 'disk-utilization',
    metric: 'Disk Storage',
    category: 'storage',
    severity: diskSeverity,
    triggered: diskSeverity !== 'healthy',
    currentValue: diskPct,
    formattedValue: formatPercent(diskPct),
    warningThreshold: `> ${t.diskWarning}%`,
    criticalThreshold: `> ${t.diskCritical}%`,
    description:
      diskSeverity === 'critical'
        ? `Root volume usage reached ${formatPercent(diskPct)} (${metrics.disk_usage.free_gb.toFixed(2)} GB free). Immediate cleanup recommended.`
        : diskSeverity === 'warning'
          ? `Root volume usage reached ${formatPercent(diskPct)}, exceeding the ${t.diskWarning}% warning threshold (${metrics.disk_usage.free_gb.toFixed(2)} GB remaining).`
          : `Disk storage capacity is healthy (${metrics.disk_usage.free_gb.toFixed(2)} GB free).`,
    timestamp: ts,
    source: 'frontend-rule',
  })

  const severityRank = { critical: 0, warning: 1, healthy: 2 }
  const alerts = checks
    .filter((c) => c.triggered)
    .sort((a, b) => severityRank[a.severity] - severityRank[b.severity])

  return { alerts, checks }
}

export function getOverallHealth(alerts) {
  const criticalCount = alerts.filter((a) => a.severity === 'critical').length
  const warningCount = alerts.filter((a) => a.severity === 'warning').length

  if (criticalCount > 0) {
    return {
      status: 'critical',
      label: 'Critical',
      summary: `${criticalCount} critical alert${criticalCount > 1 ? 's' : ''} requiring attention`,
    }
  }
  if (warningCount > 0) {
    return {
      status: 'warning',
      label: 'Degraded',
      summary: `${warningCount} warning threshold${warningCount > 1 ? 's' : ''} exceeded`,
    }
  }
  return {
    status: 'healthy',
    label: 'Healthy',
    summary: 'All monitored thresholds are operating within normal range',
  }
}

export function getMetricStatus(value, warningThreshold, criticalThreshold) {
  if (value >= criticalThreshold) return 'critical'
  if (value >= warningThreshold) return 'warning'
  return 'healthy'
}
