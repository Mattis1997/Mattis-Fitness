import { db } from './db'
import { todayKey } from './date'
import { buildReminderPayload } from './reminderContent'

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!notificationsSupported()) return 'denied'
  return Notification.requestPermission()
}

async function showNotification(title: string, body: string): Promise<void> {
  if (!notificationsSupported() || Notification.permission !== 'granted') return

  if ('serviceWorker' in navigator) {
    const registration = await navigator.serviceWorker.ready
    await registration.showNotification(title, {
      body,
      icon: '/icon.svg',
      tag: 'morning-reminder',
    })
    return
  }
  new Notification(title, { body, icon: '/icon.svg' })
}

// Versucht, periodische Hintergrund-Synchronisation zu registrieren (nur Chrome/Edge,
// installierte PWA). Ohne Server ist das die einzige Möglichkeit für Erinnerungen,
// während die App geschlossen ist – und selbst dann ohne Garantie auf exakte Uhrzeit.
export async function tryRegisterPeriodicSync(): Promise<boolean> {
  if (!('serviceWorker' in navigator)) return false
  const registration = await navigator.serviceWorker.ready
  const reg = registration as ServiceWorkerRegistration & {
    periodicSync?: { register: (tag: string, opts: { minInterval: number }) => Promise<void> }
  }
  if (!reg.periodicSync) return false
  try {
    await reg.periodicSync.register('morning-reminder', { minInterval: 12 * 60 * 60 * 1000 })
    return true
  } catch {
    return false
  }
}

// Fallback für den Fall, dass die App gerade offen/im Vordergrund ist: prüft beim Start
// und danach regelmäßig, ob die heutige Erinnerung schon gezeigt wurde.
export async function checkAndShowMorningReminderIfDue(): Promise<void> {
  const settings = await db.getSettings()
  if (!settings.reminderEnabled) return

  const today = todayKey()
  if (settings.lastReminderShownDate === today) return

  const now = new Date()
  const [hh, mm] = settings.reminderTime.split(':').map(Number)
  const dueTime = new Date(now)
  dueTime.setHours(hh, mm, 0, 0)
  if (now < dueTime) return

  const payload = await buildReminderPayload(today)
  await showNotification(payload.title, payload.body)
  await db.saveSettings({ ...settings, lastReminderShownDate: today })
}
