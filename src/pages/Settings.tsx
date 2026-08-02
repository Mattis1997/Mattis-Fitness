import { useState } from 'react'
import { useSettings } from '../hooks/useSettings'
import { db } from '../lib/db'
import { notificationsSupported, requestNotificationPermission, tryRegisterPeriodicSync } from '../lib/notifications'
import { Button, Card, Input, PageHeader, SectionTitle } from '../components/ui'

export default function SettingsPage() {
  const settings = useSettings()
  const [status, setStatus] = useState<string | null>(null)

  if (!settings) return null

  async function enableReminder() {
    if (!notificationsSupported()) {
      setStatus('Push-Benachrichtigungen werden von diesem Browser nicht unterstützt.')
      return
    }
    const permission = await requestNotificationPermission()
    if (permission !== 'granted') {
      setStatus('Berechtigung wurde nicht erteilt. Erinnerungen können nicht angezeigt werden.')
      return
    }
    await db.saveSettings({ ...settings!, reminderEnabled: true })
    const periodicSyncOk = await tryRegisterPeriodicSync()
    setStatus(
      periodicSyncOk
        ? 'Erinnerung aktiviert. Dein Browser unterstützt Hintergrund-Erinnerungen auch bei geschlossener App.'
        : 'Erinnerung aktiviert. Da dein Browser keine Hintergrund-Erinnerungen unterstützt, wird sie angezeigt, sobald du die App öffnest.',
    )
  }

  async function disableReminder() {
    await db.saveSettings({ ...settings!, reminderEnabled: false })
    setStatus(null)
  }

  async function updateTime(time: string) {
    await db.saveSettings({ ...settings!, reminderTime: time })
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Einstellungen" subtitle="Erinnerung an deinen Tagesplan" />

      <Card>
        <SectionTitle>Morgen-Erinnerung</SectionTitle>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Push-Benachrichtigung</p>
              <p className="text-xs text-[var(--color-text-muted)]">
                Zeigt deinen Tagesplan und offene To-Dos jeden Morgen an.
              </p>
            </div>
            {settings.reminderEnabled ? (
              <Button variant="ghost" onClick={disableReminder}>
                Deaktivieren
              </Button>
            ) : (
              <Button onClick={enableReminder}>Aktivieren</Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <label className="text-sm">Uhrzeit</label>
            <Input
              type="time"
              value={settings.reminderTime}
              onChange={(e) => updateTime(e.target.value)}
              className="max-w-32"
            />
          </div>

          {status && <p className="text-xs text-[var(--color-text-muted)]">{status}</p>}

          <p className="text-xs text-[var(--color-text-muted)]">
            Hinweis: Da alle Daten nur lokal auf diesem Gerät gespeichert werden, gibt es keinen Server, der die
            Erinnerung zuverlässig zur exakten Uhrzeit zustellt, während die App geschlossen ist. Auf Chrome/Edge als
            installierte App funktioniert das über periodische Hintergrund-Synchronisation meist zuverlässig, sonst
            wird die Erinnerung angezeigt, sobald du die App das nächste Mal öffnest.
          </p>
        </div>
      </Card>
    </div>
  )
}
