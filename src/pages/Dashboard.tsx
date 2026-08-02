import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDateCollection, useRangeCollection } from '../hooks/useCollection'
import { db } from '../lib/db'
import { materializeRecurringTodos } from '../lib/todos'
import { formatDateHuman, lastNDays, todayKey } from '../lib/date'
import { caloriesByDay, minutesByDay, weightSeries } from '../lib/aggregate'
import { checkAndShowMorningReminderIfDue } from '../lib/notifications'
import { Card, PageHeader, SectionTitle, StatTile } from '../components/ui'
import TodoList from '../components/TodoList'
import PlanTimeline from '../components/PlanTimeline'
import TrendLine from '../components/charts/TrendLine'
import { useChartPalette } from '../lib/chartTheme'

export default function Dashboard() {
  const today = todayKey()
  const palette = useChartPalette()

  useEffect(() => {
    materializeRecurringTodos(today)
    checkAndShowMorningReminderIfDue()
  }, [today])

  const { items: todos } = useDateCollection('todos', today)
  const { items: planItems } = useDateCollection('planItems', today)

  const last7 = lastNDays(7, today)
  const last14 = lastNDays(14, today)
  const { items: nutritionWeek } = useRangeCollection('nutrition', last7[0], today)
  const { items: workoutsWeek } = useRangeCollection('workouts', last7[0], today)
  const { items: metrics } = useRangeCollection('metrics', last14[0], today)

  const calorieData = caloriesByDay(nutritionWeek, last7)
  const minuteData = minutesByDay(workoutsWeek, last7)
  const weightData = weightSeries(metrics)

  const todosDone = todos.filter((t) => t.done).length
  const totalMinutes = workoutsWeek.reduce((sum, w) => sum + w.durationMin, 0)
  const todayCalories = calorieData[calorieData.length - 1]?.calories ?? 0

  async function toggleTodo(todo: (typeof todos)[number]) {
    await db.put('todos', { ...todo, done: !todo.done })
  }
  async function deleteTodo(todo: (typeof todos)[number]) {
    await db.remove('todos', todo.id)
  }
  async function deletePlanItem(item: (typeof planItems)[number]) {
    await db.remove('planItems', item.id)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={formatDateHuman(today)} subtitle="Dein Überblick für heute" />

      <div className="grid grid-cols-3 gap-3">
        <StatTile label="To-Dos erledigt" value={`${todosDone}/${todos.length}`} />
        <StatTile label="Kalorien heute" value={`${todayCalories}`} sub="kcal" />
        <StatTile label="Sport diese Woche" value={`${totalMinutes}`} sub="Minuten" />
      </div>

      <Card>
        <SectionTitle
          action={
            <Link to="/tagesplan" className="text-xs font-medium text-[var(--color-primary)]">
              Bearbeiten
            </Link>
          }
        >
          Tagesplan
        </SectionTitle>
        <PlanTimeline items={planItems} onDelete={deletePlanItem} />
      </Card>

      <Card>
        <SectionTitle
          action={
            <Link to="/tagesplan" className="text-xs font-medium text-[var(--color-primary)]">
              Bearbeiten
            </Link>
          }
        >
          To-Dos
        </SectionTitle>
        <TodoList items={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
      </Card>

      <Card>
        <SectionTitle>Gewicht (14 Tage)</SectionTitle>
        {weightData.length > 0 ? (
          <TrendLine data={weightData} xKey="label" yKey="gewicht" color={palette.weight} unit=" kg" />
        ) : (
          <p className="py-6 text-center text-sm text-[var(--color-text-muted)]">
            Noch keine Gewichtsdaten. Trag sie unter „Körper” ein.
          </p>
        )}
      </Card>

      <Card>
        <SectionTitle>Kalorien (7 Tage)</SectionTitle>
        <TrendLine data={calorieData} xKey="label" yKey="calories" color={palette.calories} unit=" kcal" />
      </Card>

      <Card>
        <SectionTitle>Trainingsminuten (7 Tage)</SectionTitle>
        <TrendLine data={minuteData} xKey="label" yKey="minuten" color={palette.workouts} unit=" min" />
      </Card>
    </div>
  )
}
