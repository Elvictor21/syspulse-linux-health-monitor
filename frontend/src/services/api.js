import { normalizeMetrics } from '../utils/validation'
import { getNextMockMetrics } from './mockData'
import { formatTime } from '../utils/formatters'

export const DEFAULT_API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')

export const DEFAULT_USE_MOCK =
  String(import.meta.env.VITE_USE_MOCK_DATA ?? 'true').toLowerCase() !== 'false'

export const DEFAULT_POLL_INTERVAL_MS = Math.max(
  1000,
  Number(import.meta.env.VITE_POLL_INTERVAL_MS) || 5000
)

const REQUEST_TIMEOUT_MS = 12000

/**
 * Fetches a single metrics snapshot from GET /metrics.
 * Note: The FastAPI backend samples CPU (1s) and network (2s), so a live request
 * typically takes ~3 seconds to complete.
 */
export async function fetchMetrics({
  baseUrl = DEFAULT_API_BASE_URL,
  useMock = DEFAULT_USE_MOCK,
  signal,
} = {}) {
  if (useMock) {
    // Brief realistic async latency for smooth refresh indicators
    await new Promise((resolve) => setTimeout(resolve, 180))
    if (signal?.aborted) {
      throw new DOMException('Request aborted', 'AbortError')
    }
    return normalizeMetrics(getNextMockMetrics())
  }

  const cleanBase = (baseUrl || DEFAULT_API_BASE_URL).replace(/\/+$/, '')
  const url = `${cleanBase}/metrics`

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort('timeout'), REQUEST_TIMEOUT_MS)

  const handleExternalAbort = () => controller.abort('aborted')
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId)
      throw new DOMException('Request aborted', 'AbortError')
    }
    signal.addEventListener('abort', handleExternalAbort, { once: true })
  }

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(
        `Backend responded with HTTP ${response.status}${response.statusText ? ` (${response.statusText})` : ''}.`
      )
    }

    const contentType = response.headers.get('content-type') || ''
    if (!contentType.includes('application/json')) {
      throw new Error('Unexpected response format: expected application/json from GET /metrics.')
    }

    const payload = await response.json()
    return normalizeMetrics(payload)
  } catch (err) {
    if (err.name === 'AbortError' && controller.signal.reason === 'timeout') {
      throw new Error(
        `Request to ${url} timed out after ${REQUEST_TIMEOUT_MS / 1000}s. Verify the FastAPI server is running.`
      )
    }
    if (err.name === 'AbortError') {
      throw err
    }
    if (err instanceof TypeError) {
      throw new Error(
        `Unable to reach ${url}. Check that the FastAPI server is running and CORS allows this origin.`
      )
    }
    throw err
  } finally {
    clearTimeout(timeoutId)
    if (signal) {
      signal.removeEventListener('abort', handleExternalAbort)
    }
  }
}


export async function fetchMetricsHistory({
  baseUrl = DEFAULT_API_BASE_URL,
  limit = 30,
} = {}) {
  const cleanBase = (baseUrl || DEFAULT_API_BASE_URL).replace(/\/+$/, '')
  const url = `${cleanBase}/metrics/history?limit=${limit}`

  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(
      `Backend responded with HTTP ${response.status}${response.statusText ? ` (${response.statusText})` : ''}.`
    )
  }
  const records = await response.json()

  return records.reverse().map((record) => {
    return {
      id: record.id,
      timeLabel: formatTime(
        new Date(`${record.timestamp.replace(' ', 'T')}Z`)
      ),
      cpu: record.cpu_percent,
      memory: record.memory_percent,
      disk: record.disk_percent,
      downloadMbps: record.download_mbps ?? 0,
      uploadMbps: record.upload_mbps ?? 0,
    }
  })

}
