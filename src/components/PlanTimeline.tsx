import { Trash2 } from 'lucide-react'
import type { PlanItem } from '../types'
import { EmptyState } from './ui'

interface PlanTimelineProps {
  items: PlanItem[]
  onDelete: (item: PlanItem) => void
}

export default function PlanTimeline({ items, onDelete }: PlanTimelineProps) {
  if (items.length === 0) {
    return <EmptyState>Noch kein Tagesplan für heute hinterlegt.</EmptyState>
  }

  const sorted = [...items].sort((a, b) => a.time.localeCompare(b.time))

  return (
    <ol className="flex flex-col gap-3">
      {sorted.map((item) => (
        <li key={item.id} className="flex gap-3">
          <span className="w-12 shrink-0 pt-0.5 text-xs font-medium text-[var(--color-text-muted)]">
            {item.time}
          </span>
          <div className="h-full w-px shrink-0 bg-[var(--color-border)]" />
          <div className="flex-1 pb-1">
            <p className="text-sm font-medium">{item.title}</p>
            {item.description && <p className="text-xs text-[var(--color-text-muted)]">{item.description}</p>}
          </div>
          <button
            type="button"
            onClick={() => onDelete(item)}
            aria-label="Löschen"
            className="h-fit text-[var(--color-text-muted)] hover:text-red-600"
          >
            <Trash2 size={16} />
          </button>
        </li>
      ))}
    </ol>
  )
}
