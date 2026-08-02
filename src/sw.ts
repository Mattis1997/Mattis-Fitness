/// <reference lib="webworker" />
import { precacheAndRoute } from 'workbox-precaching'
import { db } from './lib/db'
import { todayKey } from './lib/date'
import { buildReminderPayload } from './lib/reminderContent'

declare const self: ServiceWorkerGlobalScope

precacheAndRoute(self.__WB_MANIFEST)

self.skipWaiting()

async function showMorningReminderIfDue(): Promise<void> {
  const settings = await db.getSettings()
  if (!settings.reminderEnabled) return

  const today = todayKey()
  if (settings.lastReminderShownDate === today) return

  const now = new Date()
  const [hh, mm] = settings.reminderTime.split(':').map(Number)
  if (now.getHours() < hh || (now.getHours() === hh && now.getMinutes() < mm)) return

  const payload = await buildReminderPayload(today)
  await self.registration.showNotification(payload.title, {
    body: payload.body,
    icon: '/icon.svg',
    tag: 'morning-reminder',
  })
  await db.saveSettings({ ...settings, lastReminderShownDate: today })
}

// Periodic Background Sync: nur Chrome/Edge, nur wenn die App installiert ist, und
// ohne Garantie auf eine exakte Uhrzeit (der Browser bestimmt das Intervall).
self.addEventListener('periodicsync', (event: any) => {
  if (event.tag === 'morning-reminder') {
    event.waitUntil(showMorningReminderIfDue())
  }
})

self.addEventListener('notificationclick', (event: NotificationEvent) => {
  event.notification.close()
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) return client.focus()
      }
      return self.clients.openWindow('/')
    }),
  )
})
