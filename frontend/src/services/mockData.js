/**
 * Realistic mock telemetry generator matching the exact FastAPI GET /metrics schema.
 * Kept strictly separate from the live API service so switching to the real backend
 * requires zero UI changes.
 */

const BASE_PROCESSES = [
  { pid: 9293, name: 'code', memory_percent: 13.29, cpu_percent: 4.8 },
  { pid: 1842, name: 'python3', memory_percent: 9.42, cpu_percent: 11.2 },
  { pid: 4107, name: 'uvicorn', memory_percent: 7.18, cpu_percent: 6.4 },
  { pid: 891, name: 'systemd-journald', memory_percent: 4.36, cpu_percent: 1.1 },
  { pid: 5521, name: 'dockerd', memory_percent: 3.84, cpu_percent: 2.3 },
  { pid: 2219, name: 'containerd', memory_percent: 2.65, cpu_percent: 1.5 },
  { pid: 1120, name: 'sshd', memory_percent: 0.92, cpu_percent: 0.2 },
]

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val))
}

function round(val, decimals = 2) {
  const factor = Math.pow(10, decimals)
  return Math.round(val * factor) / factor
}

function jitter(current, delta, min, max) {
  const step = (Math.random() - 0.5) * 2 * delta
  return clamp(current + step, min, max)
}

function createInitialState() {
  return {
    cpu: 72.9,
    memoryPercent: 72.0,
    totalMemGb: 2.49,
    diskPercent: 82.9,
    totalDiskGb: 29.36,
    bytesSent: 30144678,
    bytesReceived: 245951987,
    packetsSent: 147401,
    packetsReceived: 233884,
    downloadMbps: 0.42,
    uploadMbps: 0.14,
    uptimeMinutesTotal: 15 * 60 + 35,
    processes: BASE_PROCESSES.map((p) => ({ ...p })),
  }
}

let mockState = createInitialState()

export function resetMockState() {
  mockState = createInitialState()
}

export function getNextMockMetrics(stepMinutes = 0) {
  mockState.cpu = round(jitter(mockState.cpu, 6.5, 22, 92), 1)
  mockState.memoryPercent = round(jitter(mockState.memoryPercent, 2.2, 58, 88), 1)
  mockState.diskPercent = round(jitter(mockState.diskPercent, 0.08, 82.5, 83.6), 1)

  const burst = Math.random() > 0.8 ? 1.8 : 0.22
  mockState.downloadMbps = round(jitter(mockState.downloadMbps, burst, 0.04, 4.6), 4)
  mockState.uploadMbps = round(jitter(mockState.uploadMbps, burst * 0.45, 0.02, 1.9), 4)

  const deltaBytesDown = Math.floor(mockState.downloadMbps * 1000000 * 5 * 0.125)
  const deltaBytesUp = Math.floor(mockState.uploadMbps * 1000000 * 5 * 0.125)
  mockState.bytesReceived += Math.max(4096, deltaBytesDown)
  mockState.bytesSent += Math.max(2048, deltaBytesUp)
  mockState.packetsReceived += Math.max(8, Math.floor(deltaBytesDown / 1150))
  mockState.packetsSent += Math.max(5, Math.floor(deltaBytesUp / 880))

  mockState.uptimeMinutesTotal += stepMinutes

  mockState.processes = mockState.processes
    .map((proc) => ({
      ...proc,
      memory_percent: round(jitter(proc.memory_percent, 0.35, 0.5, 22), 2),
      cpu_percent: round(jitter(proc.cpu_percent, proc.name === 'python3' ? 3.5 : 1.8, 0, 42), 1),
    }))
    .sort((a, b) => b.memory_percent - a.memory_percent)

  const availableGb = round(mockState.totalMemGb * (1 - mockState.memoryPercent / 100), 2)
  const freeDiskGb = round(mockState.totalDiskGb * (1 - mockState.diskPercent / 100), 2)

  const days = Math.floor(mockState.uptimeMinutesTotal / 1440)
  const hours = Math.floor((mockState.uptimeMinutesTotal % 1440) / 60)
  const minutes = Math.floor(mockState.uptimeMinutesTotal % 60)

  return {
    cpu: mockState.cpu,
    memory: {
      percent: mockState.memoryPercent,
      total_gb: mockState.totalMemGb,
      available_gb: availableGb,
    },
    disk_usage: {
      percent: mockState.diskPercent,
      total_gb: mockState.totalDiskGb,
      free_gb: freeDiskGb,
    },
    network: {
      bytes_sent: mockState.bytesSent,
      bytes_received: mockState.bytesReceived,
      packets_sent: mockState.packetsSent,
      packets_received: mockState.packetsReceived,
      download_speed_mbps: mockState.downloadMbps,
      upload_speed_mbps: mockState.uploadMbps,
    },
    top_processes: mockState.processes.slice(0, 5),
    system_info: {
      hostname: 'el-VMware-Virtual-Platform',
      operating_system: 'Linux',
      cpu_cores: 2,
      uptime: { days, hours, minutes },
    },
  }
}

/**
 * Generates an initial sequence of simulated frontend samples for development preview.
 * Only used when running in Mock Simulation mode — never fabricated in Live API mode.
 */
export function generateMockSeedHistory(count = 14, intervalMs = 5000) {
  resetMockState()
  const now = Date.now()
  const samples = []

  for (let i = count - 1; i >= 0; i--) {
    const timestamp = new Date(now - i * intervalMs)
    const snapshot = getNextMockMetrics(i === count - 1 ? 0 : 0)
    samples.push({
      id: timestamp.getTime() - i,
      timestamp,
      timeLabel: timestamp.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      cpu: snapshot.cpu,
      memory: snapshot.memory.percent,
      memoryUsedGb: Number((snapshot.memory.total_gb - snapshot.memory.available_gb).toFixed(2)),
      disk: snapshot.disk_usage.percent,
      downloadMbps: snapshot.network.download_speed_mbps,
      uploadMbps: snapshot.network.upload_speed_mbps,
      snapshot,
    })
  }

  return samples
}
