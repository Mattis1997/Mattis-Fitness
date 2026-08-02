import { Trash2 } from 'lucide-react'
import type { Todo } from '../types'
import { EmptyState } from './ui'

interface TodoListProps {
  items: Todo[]
  onToggle: (todo: Todo) => void
  onDelete: (todo: Todo) => void
}

export default function TodoList({ items, onToggle, onDelete }: TodoListProps) {
  if (items.length === 0) {
    return <EmptyState>Keine To-Dos für heute. Genieß den Tag oder leg welche an.</EmptyState>
  }

  const sorted = [...items].sort((a, b) => a.order - b.order)

  return (
    <ul className="flex flex-col divide-y divide-[var(--color-border)]">
      {sorted.map((todo) => (
        <li key={todo.id} className="flex items-center gap-3 py-2">
          <input
            type="checkbox"
            checked={todo.done}
            onChange={() => onToggle(todo)}
            className="h-5 w-5 shrink-0 accent-[var(--color-primary)]"
          />
          <span className={`flex-1 text-sm ${todo.done ? 'text-[var(--color-text-muted)] line-through' : ''}`}>
            {todo.title}
          </span>
          <button
            type="button"
            onClick={() => onDelete(todo)}
            aria-label="Löschen"
            className="text-[var(--color-text-muted)] hover:text-red-600"
          >
            <Trash2 size={16} />
          </button>
        </li>
      ))}
    </ul>
  )
}
