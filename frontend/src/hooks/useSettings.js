import { useCallback, useEffect, useState } from 'react'
import {
  DEFAULT_API_BASE_URL,
  DEFAULT_POLL_INTERVAL_MS,
  DEFAULT_USE_MOCK,
} from '../services/api'
import { DEFAULT_THRESHOLDS } from '../utils/alertRules'

const STORAGE_KEY = 'syspulse-settings-v1'

export const DEFAULT_SETTINGS = {
  apiBaseUrl: DEFAULT_API_BASE_URL,
  useMockData: DEFAULT_USE_MOCK,
  pollIntervalMs: DEFAULT_POLL_INTERVAL_MS,
  historyLimit: 30,
  thresholds: { ...DEFAULT_THRESHOLDS },
}

function loadSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      thresholds: {
        ...DEFAULT_THRESHOLDS,
        ...(parsed.thresholds || {}),
      },
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function useSettings() {
  const [settings, setSettings] = useState(loadSettings)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // ignore storage errors
    }
  }, [settings])

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({
      ...prev,
      ...patch,
      thresholds: patch.thresholds
        ? { ...prev.thresholds, ...patch.thresholds }
        : prev.thresholds,
    }))
  }, [])

  const updateThreshold = useCallback((key, value) => {
    const num = Number(value)
    if (!Number.isFinite(num)) return
    setSettings((prev) => ({
      ...prev,
      thresholds: {
        ...prev.thresholds,
        [key]: Math.max(1, Math.min(100, Math.round(num))),
      },
    }))
  }, [])

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
  }, [])

  return { settings, updateSettings, updateThreshold, resetSettings }
}
