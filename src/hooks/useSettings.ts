import { useCallback, useEffect, useState } from 'react'
import { db } from '../lib/db'
import { onChange } from '../lib/events'
import type { Settings } from '../types'

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null)

  const reload = useCallback(() => {
    db.getSettings().then(setSettings)
  }, [])

  useEffect(() => {
    reload()
    return onChange('settings', reload)
  }, [reload])

  return settings
}
