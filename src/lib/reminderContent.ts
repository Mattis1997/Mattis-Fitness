import { db } from './db'
import { formatDateHuman } from './date'
import { materializeRecurringTodos } from './todos'

export interface ReminderPayload {
  title: string
  body: string
}

export async function buildReminderPayload(date: string): Promise<ReminderPayload> {
  await materializeRecurringTodos(date)
  const [todos, planItems] = await Promise.all([db.getAllByDate('todos', date), db.getAllByDate('planItems', date)])

  const openTodos = todos.filter((t) => !t.done)
  const sortedPlan = [...planItems].sort((a, b) => a.time.localeCompare(b.time))

  const lines: string[] = []
  if (sortedPlan.length > 0) {
    const first = sortedPlan[0]
    lines.push(`Erster Termin: ${first.time} ${first.title}`)
  }
  if (openTodos.length > 0) {
    lines.push(`${openTodos.length} To-Do${openTodos.length === 1 ? '' : 's'} offen`)
  }
  if (lines.length === 0) {
    lines.push('Kein Plan und keine To-Dos für heute hinterlegt.')
  }

  return {
    title: `Guten Morgen! Dein Tag: ${formatDateHuman(date)}`,
    body: lines.join(' · '),
  }
}
