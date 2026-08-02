import { useEffect, useState, type FormEvent } from 'react'
import { useAllCollection, useDateCollection } from '../hooks/useCollection'
import { db } from '../lib/db'
import { formatDateHuman, todayKey } from '../lib/date'
import { materializeRecurringTodos } from '../lib/todos'
import { WEEKDAY_LABELS, type PlanItem, type RecurringTodo, type Todo } from '../types'
import { Button, Card, Input, PageHeader, SectionTitle } from '../components/ui'
import TodoList from '../components/TodoList'
import PlanTimeline from '../components/PlanTimeline'

const EMPTY_PLAN_FORM = { time: '09:00', title: '', description: '' }
const EMPTY_TODO_FORM = { title: '' }
const EMPTY_TEMPLATE_FORM = { title: '', weekdays: [1, 2, 3, 4, 5] as number[] }

export default function Planner() {
  const [date, setDate] = useState(todayKey())
  const [planForm, setPlanForm] = useState(EMPTY_PLAN_FORM)
  const [todoForm, setTodoForm] = useState(EMPTY_TODO_FORM)
  const [templateForm, setTemplateForm] = useState(EMPTY_TEMPLATE_FORM)

  const { items: planItems } = useDateCollection('planItems', date)
  const { items: todos } = useDateCollection('todos', date)
  const { items: templates } = useAllCollection('recurringTodos')

  useEffect(() => {
    materializeRecurringTodos(date)
  }, [date])

  async function addPlanItem(e: FormEvent) {
    e.preventDefault()
    if (!planForm.title.trim()) return
    const item: PlanItem = {
      id: db.newId(),
      date,
      time: planForm.time,
      title: planForm.title.trim(),
      description: planForm.description.trim() || undefined,
    }
    await db.put('planItems', item)
    setPlanForm(EMPTY_PLAN_FORM)
  }
  async function deletePlanItem(item: PlanItem) {
    await db.remove('planItems', item.id)
  }

  async function addTodo(e: FormEvent) {
    e.preventDefault()
    if (!todoForm.title.trim()) return
    const todo: Todo = {
      id: db.newId(),
      date,
      title: todoForm.title.trim(),
      done: false,
      order: todos.length,
    }
    await db.put('todos', todo)
    setTodoForm(EMPTY_TODO_FORM)
  }
  async function toggleTodo(todo: Todo) {
    await db.put('todos', { ...todo, done: !todo.done })
  }
  async function deleteTodo(todo: Todo) {
    await db.remove('todos', todo.id)
  }

  async function addTemplate(e: FormEvent) {
    e.preventDefault()
    if (!templateForm.title.trim() || templateForm.weekdays.length === 0) return
    const template: RecurringTodo = {
      id: db.newId(),
      title: templateForm.title.trim(),
      weekdays: templateForm.weekdays,
      active: true,
    }
    await db.put('recurringTodos', template)
    setTemplateForm(EMPTY_TEMPLATE_FORM)
  }
  async function toggleTemplateActive(template: RecurringTodo) {
    await db.put('recurringTodos', { ...template, active: !template.active })
  }
  async function deleteTemplate(template: RecurringTodo) {
    await db.remove('recurringTodos', template.id)
  }
  function toggleFormWeekday(day: number) {
    setTemplateForm((f) =>
      f.weekdays.includes(day) ? { ...f, weekdays: f.weekdays.filter((d) => d !== day) } : { ...f, weekdays: [...f.weekdays, day] },
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Tagesplan & To-Dos" subtitle="Plane deinen Tag und verwalte wiederkehrende Aufgaben" />

      <Card>
        <SectionTitle>Tag auswählen</SectionTitle>
        <div className="flex items-center gap-3">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="max-w-48" />
          <span className="text-sm text-[var(--color-text-muted)]">{formatDateHuman(date)}</span>
        </div>
      </Card>

      <Card>
        <SectionTitle>Termin/Plan-Punkt hinzufügen</SectionTitle>
        <form onSubmit={addPlanItem} className="flex flex-col gap-3">
          <div className="flex gap-3">
            <Input
              type="time"
              value={planForm.time}
              onChange={(e) => setPlanForm({ ...planForm, time: e.target.value })}
              className="max-w-32"
            />
            <Input
              placeholder="Titel"
              value={planForm.title}
              onChange={(e) => setPlanForm({ ...planForm, title: e.target.value })}
              required
            />
          </div>
          <Input
            placeholder="Beschreibung (optional)"
            value={planForm.description}
            onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
          />
          <Button type="submit" className="self-start">
            Hinzufügen
          </Button>
        </form>
        <div className="mt-4">
          <PlanTimeline items={planItems} onDelete={deletePlanItem} />
        </div>
      </Card>

      <Card>
        <SectionTitle>To-Do hinzufügen</SectionTitle>
        <form onSubmit={addTodo} className="flex gap-3">
          <Input
            placeholder="Was steht an?"
            value={todoForm.title}
            onChange={(e) => setTodoForm({ title: e.target.value })}
            required
          />
          <Button type="submit">Hinzufügen</Button>
        </form>
        <div className="mt-4">
          <TodoList items={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
        </div>
      </Card>

      <Card>
        <SectionTitle>Wiederkehrende To-Dos</SectionTitle>
        <form onSubmit={addTemplate} className="flex flex-col gap-3">
          <Input
            placeholder="z.B. Vitamine nehmen"
            value={templateForm.title}
            onChange={(e) => setTemplateForm({ ...templateForm, title: e.target.value })}
          />
          <div className="flex flex-wrap gap-2">
            {WEEKDAY_LABELS.map((label, day) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleFormWeekday(day)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  templateForm.weekdays.includes(day)
                    ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                    : 'border border-[var(--color-border)] text-[var(--color-text-muted)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <Button type="submit" className="self-start">
            Vorlage anlegen
          </Button>
        </form>

        {templates.length > 0 && (
          <ul className="mt-4 flex flex-col divide-y divide-[var(--color-border)]">
            {templates.map((template) => (
              <li key={template.id} className="flex items-center gap-3 py-2">
                <input
                  type="checkbox"
                  checked={template.active}
                  onChange={() => toggleTemplateActive(template)}
                  className="h-5 w-5 shrink-0 accent-[var(--color-primary)]"
                />
                <div className="flex-1">
                  <p className="text-sm font-medium">{template.title}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {template.weekdays
                      .slice()
                      .sort()
                      .map((d) => WEEKDAY_LABELS[d])
                      .join(', ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteTemplate(template)}
                  className="text-xs text-[var(--color-text-muted)] hover:text-red-600"
                >
                  Löschen
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
