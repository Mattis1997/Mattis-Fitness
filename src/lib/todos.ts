import { db } from './db'
import { weekdayOf } from './date'
import type { Todo } from '../types'

// Erzeugt für den gegebenen Tag die fälligen Einträge aus den wiederkehrenden Vorlagen,
// falls für diesen Tag noch keine Instanz existiert.
export async function materializeRecurringTodos(date: string): Promise<void> {
  const [templates, existing] = await Promise.all([db.getAll('recurringTodos'), db.getAllByDate('todos', date)])
  const weekday = weekdayOf(date)
  const existingRecurringIds = new Set(existing.map((t) => t.recurringId).filter(Boolean))

  const due = templates.filter((t) => t.active && t.weekdays.includes(weekday) && !existingRecurringIds.has(t.id))
  if (due.length === 0) return

  let order = existing.length
  for (const template of due) {
    const todo: Todo = {
      id: db.newId(),
      date,
      title: template.title,
      done: false,
      order: order++,
      recurringId: template.id,
    }
    await db.put('todos', todo)
  }
}
