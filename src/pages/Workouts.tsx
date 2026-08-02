import { useState, type FormEvent } from 'react'
import { Trash2 } from 'lucide-react'
import { useDateCollection, useRangeCollection } from '../hooks/useCollection'
import { db } from '../lib/db'
import { currentTime, lastNDays, todayKey } from '../lib/date'
import { minutesByDay } from '../lib/aggregate'
import { useChartPalette } from '../lib/chartTheme'
import type { Workout } from '../types'
import { Button, Card, EmptyState, Input, PageHeader, SectionTitle, StatTile } from '../components/ui'
import TrendLine from '../components/charts/TrendLine'

const WORKOUT_TYPES = ['Laufen', 'Krafttraining', 'Rad', 'Schwimmen', 'Yoga', 'Wandern', 'Fußball', 'Sonstiges']

const EMPTY_FORM = {
  time: currentTime(),
  type: 'Laufen',
  durationMin: '',
  calories: '',
  notes: '',
}

export default function Workouts() {
  const today = todayKey()
  const palette = useChartPalette()
  const [form, setForm] = useState(EMPTY_FORM)

  const { items: todaysWorkouts } = useDateCollection('workouts', today)
  const last7 = lastNDays(7, today)
  const { items: weekWorkouts } = useRangeCollection('workouts', last7[0], today)

  const minuteData = minutesByDay(weekWorkouts, last7)
  const totalMinutesWeek = weekWorkouts.reduce((sum, w) => sum + w.durationMin, 0)
  const sessionsWeek = weekWorkouts.length

  async function addWorkout(e: FormEvent) {
    e.preventDefault()
    if (!form.durationMin) return
    const workout: Workout = {
      id: db.newId(),
      date: today,
      time: form.time,
      type: form.type,
      durationMin: Number(form.durationMin) || 0,
      calories: form.calories ? Number(form.calories) : undefined,
      notes: form.notes.trim() || undefined,
    }
    await db.put('workouts', workout)
    setForm({ ...EMPTY_FORM, type: form.type })
  }

  async function deleteWorkout(id: string) {
    await db.remove('workouts', id)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Sport" subtitle="Trainingseinheiten protokollieren" />

      <div className="grid grid-cols-2 gap-3">
        <StatTile label="Einheiten diese Woche" value={`${sessionsWeek}`} />
        <StatTile label="Minuten diese Woche" value={`${totalMinutesWeek}`} />
      </div>

      <Card>
        <SectionTitle>Training hinzufügen</SectionTitle>
        <form onSubmit={addWorkout} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm outline-none focus:border-[var(--color-primary)]"
            >
              {WORKOUT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              type="number"
              placeholder="Dauer (Min.)"
              value={form.durationMin}
              onChange={(e) => setForm({ ...form, durationMin: e.target.value })}
              required
            />
            <Input
              type="number"
              placeholder="Kalorien (optional)"
              value={form.calories}
              onChange={(e) => setForm({ ...form, calories: e.target.value })}
            />
          </div>
          <Input
            placeholder="Notizen (optional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <Button type="submit" className="self-start">
            Eintragen
          </Button>
        </form>
      </Card>

      <Card>
        <SectionTitle>Heute</SectionTitle>
        {todaysWorkouts.length === 0 ? (
          <EmptyState>Noch kein Training heute eingetragen.</EmptyState>
        ) : (
          <ul className="flex flex-col divide-y divide-[var(--color-border)]">
            {[...todaysWorkouts]
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((workout) => (
                <li key={workout.id} className="flex items-center gap-3 py-2">
                  <span className="w-12 shrink-0 text-xs text-[var(--color-text-muted)]">{workout.time}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{workout.type}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {workout.durationMin} Min.
                      {workout.calories ? ` · ${workout.calories} kcal` : ''}
                      {workout.notes ? ` · ${workout.notes}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteWorkout(workout.id)}
                    aria-label="Löschen"
                    className="text-[var(--color-text-muted)] hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
          </ul>
        )}
      </Card>

      <Card>
        <SectionTitle>Trainingsminuten (7 Tage)</SectionTitle>
        <TrendLine data={minuteData} xKey="label" yKey="minuten" color={palette.workouts} unit=" min" />
      </Card>
    </div>
  )
}
