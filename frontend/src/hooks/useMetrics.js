
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  fetchMetrics,
  fetchMetricsHistory,
} from '../services/api'
import { generateMockSeedHistory } from '../services/mockData'
import { formatTime, getUsedGb } from '../utils/formatters'

function buildSample(snapshot, timestamp = new Date()) {
  return {
    id: `${timestamp.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp,
    timeLabel: formatTime(timestamp),
    cpu: snapshot.cpu,
    memory: snapshot.memory.percent,
    memoryUsedGb: getUsedGb(
      snapshot.memory.total_gb,
      snapshot.memory.available_gb
    ),
    disk: snapshot.disk_usage.percent,
    downloadMbps: snapshot.network.download_speed_mbps,
    uploadMbps: snapshot.network.upload_speed_mbps,
  }
}

export function useMetrics({
  apiBaseUrl,
  useMockData,
  pollIntervalMs,
  historyLimit = 30,
  paused = false,
}) {
  const [metrics, setMetrics] = useState(null)
  const [history, setHistory] = useState([])
  const [isHistoryLoading, setIsHistoryLoading] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [status, setStatus] = useState('connecting')

  const abortRef = useRef(null)
  const timerRef = useRef(null)
  const inFlightRef = useRef(false)
  const mountedRef = useRef(true)

  const clearScheduled = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const runFetch = useCallback(
    async ({ manual = false } = {}) => {
      if (inFlightRef.current) return

      inFlightRef.current = true

      if (manual) setIsRefreshing(true)

      const controller = new AbortController()
      abortRef.current = controller

      try {
        const data = await fetchMetrics({
          baseUrl: apiBaseUrl,
          useMock: useMockData,
          signal: controller.signal,
        })

        if (!mountedRef.current) return

        const now = new Date()

        setMetrics(data)
        setLastUpdated(now)
        setError(null)
        setStatus(useMockData ? 'mock' : 'connected')
        setIsLoading(false)

        const sample = buildSample(data, now)

        setHistory((prev) => {
          return [...prev, sample].slice(-historyLimit)
        })
      } catch (err) {
        if (!mountedRef.current || err.name === 'AbortError') return

        setError(
          err.message || 'Failed to fetch metrics from the monitoring API.'
        )
        setStatus('error')
        setIsLoading(false)
      } finally {
        inFlightRef.current = false

        if (mountedRef.current) {
          setIsRefreshing(false)
        }
      }
    },
    [apiBaseUrl, useMockData, historyLimit]
  )

  // Load saved history when using the live API.
  // Mock mode continues to use generated sample history.
  useEffect(() => {
    mountedRef.current = true
    clearScheduled()

    let cancelled = false

    if (abortRef.current) {
      abortRef.current.abort()
    }

    inFlightRef.current = false
    setError(null)

    if (useMockData) {
      const seed = generateMockSeedHistory(
        Math.min(14, historyLimit),
        pollIntervalMs
      )

      const latest = seed[seed.length - 1]

      setHistory(
        seed.map(({ snapshot: _s, ...sample }) => sample)
      )
      setMetrics(latest.snapshot)
      setLastUpdated(latest.timestamp)
      setStatus('mock')
      setIsLoading(false)
      setIsHistoryLoading(false)
    } else {
      setHistory([])
      setMetrics(null)
      setLastUpdated(null)
      setStatus('connecting')
      setIsLoading(true)
      setIsHistoryLoading(true)

      const loadHistory = async () => {
        try {
          const savedHistory = await fetchMetricsHistory({
            baseUrl: apiBaseUrl,
            limit: historyLimit,
          })

          if (!cancelled) {
            setHistory(savedHistory)
          }
        } catch (err) {
          if (!cancelled) {
            console.error('Failed to load saved metric history:', err)
          }
        } finally {
          if (!cancelled) {
            setIsHistoryLoading(false)
            runFetch()
          }
        }
      }

      loadHistory()
    }

    return () => {
      mountedRef.current = false
      cancelled = true
      clearScheduled()

      if (abortRef.current) {
        abortRef.current.abort()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiBaseUrl, useMockData])

  // Trim history when the configured limit is reduced.
  useEffect(() => {
    setHistory((prev) =>
      prev.length > historyLimit
        ? prev.slice(-historyLimit)
        : prev
    )
  }, [historyLimit])

  // Sequential polling loop.
  useEffect(() => {
    if (paused || !pollIntervalMs || pollIntervalMs <= 0) {
      clearScheduled()
      return undefined
    }

    let cancelled = false

    const scheduleNext = () => {
      clearScheduled()

      timerRef.current = setTimeout(async () => {
        if (cancelled) return

        await runFetch()

        if (!cancelled) {
          scheduleNext()
        }
      }, pollIntervalMs)
    }

    scheduleNext()

    return () => {
      cancelled = true
      clearScheduled()
    }
  }, [paused, pollIntervalMs, runFetch, clearScheduled])

  const refresh = useCallback(() => {
    clearScheduled()
    return runFetch({ manual: true })
  }, [clearScheduled, runFetch])

  const clearHistory = useCallback(() => {
    if (metrics && lastUpdated) {
      setHistory([buildSample(metrics, lastUpdated)])
    } else {
      setHistory([])
    }
  }, [metrics, lastUpdated])

  return {
    metrics,
    history,
    isLoading,
    isHistoryLoading,
    isRefreshing,
    error,
    lastUpdated,
    status,
    refresh,
    clearHistory,
  }
}
