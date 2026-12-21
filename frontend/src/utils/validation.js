/**
 * Validates and normalizes the GET /metrics response from the FastAPI backend.
 * Protects UI components from missing, null, or malformed fields.
 */

function toNumber(value, fallback = 0) {
  const num = Number(value)
  return Number.isFinite(num) ? num : fallback
}

function clampPercent(value) {
  return Math.max(0, Math.min(100, toNumber(value, 0)))
}

export function normalizeMetrics(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid metrics payload: expected a JSON object.')
  }

  const memory = raw.memory && typeof raw.memory === 'object' ? raw.memory : {}
  const disk = raw.disk_usage && typeof raw.disk_usage === 'object' ? raw.disk_usage : {}
  const network = raw.network && typeof raw.network === 'object' ? raw.network : {}
  const systemInfo = raw.system_info && typeof raw.system_info === 'object' ? raw.system_info : {}
  const uptime = systemInfo.uptime && typeof systemInfo.uptime === 'object' ? systemInfo.uptime : {}
  const rawProcesses = Array.isArray(raw.top_processes) ? raw.top_processes : []

  const totalMem = Math.max(0, toNumber(memory.total_gb, 0))
  const availableMem = Math.max(0, Math.min(totalMem || Infinity, toNumber(memory.available_gb, 0)))

  const totalDisk = Math.max(0, toNumber(disk.total_gb, 0))
  const freeDisk = Math.max(0, Math.min(totalDisk || Infinity, toNumber(disk.free_gb, 0)))

  return {
    cpu: clampPercent(raw.cpu),
    memory: {
      percent: clampPercent(memory.percent),
      total_gb: totalMem,
      available_gb: availableMem,
    },
    disk_usage: {
      percent: clampPercent(disk.percent),
      total_gb: totalDisk,
      free_gb: freeDisk,
    },
    network: {
      bytes_sent: Math.max(0, Math.floor(toNumber(network.bytes_sent, 0))),
      bytes_received: Math.max(0, Math.floor(toNumber(network.bytes_received, 0))),
      packets_sent: Math.max(0, Math.floor(toNumber(network.packets_sent, 0))),
      packets_received: Math.max(0, Math.floor(toNumber(network.packets_received, 0))),
      download_speed_mbps: Math.max(0, toNumber(network.download_speed_mbps, 0)),
      upload_speed_mbps: Math.max(0, toNumber(network.upload_speed_mbps, 0)),
    },
    top_processes: rawProcesses
      .filter((proc) => proc && typeof proc === 'object')
      .map((proc) => ({
        pid: Math.floor(toNumber(proc.pid, 0)),
        name: typeof proc.name === 'string' && proc.name.trim() ? proc.name : 'unknown',
        memory_percent: clampPercent(proc.memory_percent),
        cpu_percent: Math.max(0, toNumber(proc.cpu_percent, 0)),
      })),
    system_info: {
      hostname:
        typeof systemInfo.hostname === 'string' && systemInfo.hostname.trim()
          ? systemInfo.hostname
          : 'unknown-host',
      operating_system:
        typeof systemInfo.operating_system === 'string' && systemInfo.operating_system.trim()
          ? systemInfo.operating_system
          : 'Unknown OS',
      cpu_cores: Math.max(0, Math.floor(toNumber(systemInfo.cpu_cores, 0))),
      uptime: {
        days: Math.max(0, Math.floor(toNumber(uptime.days, 0))),
        hours: Math.max(0, Math.floor(toNumber(uptime.hours, 0))),
        minutes: Math.max(0, Math.floor(toNumber(uptime.minutes, 0))),
      },
    },
  }
}
