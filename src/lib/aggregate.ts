import { formatDateShort } from './date'
import type { BodyMetric, NutritionEntry, Workout } from '../types'

export function caloriesByDay(entries: NutritionEntry[], days: string[]) {
  const totals = new Map<string, number>()
  for (const entry of entries) {
    totals.set(entry.date, (totals.get(entry.date) ?? 0) + entry.calories)
  }
  return days.map((date) => ({ date, label: formatDateShort(date), calories: totals.get(date) ?? 0 }))
}

export function minutesByDay(workouts: Workout[], days: string[]) {
  const totals = new Map<string, number>()
  for (const workout of workouts) {
    totals.set(workout.date, (totals.get(workout.date) ?? 0) + workout.durationMin)
  }
  return days.map((date) => ({ date, label: formatDateShort(date), minuten: totals.get(date) ?? 0 }))
}

export function weightSeries(metrics: BodyMetric[]) {
  return metrics
    .filter((m) => typeof m.weightKg === 'number')
    .map((m) => ({ date: m.date, label: formatDateShort(m.date), gewicht: m.weightKg }))
}

export function bodyFatSeries(metrics: BodyMetric[]) {
  return metrics
    .filter((m) => typeof m.bodyFatPct === 'number')
    .map((m) => ({ date: m.date, label: formatDateShort(m.date), koerperfett: m.bodyFatPct }))
}

export function macrosByDay(entries: NutritionEntry[], days: string[]) {
  const totals = new Map<string, { protein: number; carbs: number; fat: number }>()
  for (const entry of entries) {
    const current = totals.get(entry.date) ?? { protein: 0, carbs: 0, fat: 0 }
    current.protein += entry.protein
    current.carbs += entry.carbs
    current.fat += entry.fat
    totals.set(entry.date, current)
  }
  return days.map((date) => ({
    date,
    label: formatDateShort(date),
    ...(totals.get(date) ?? { protein: 0, carbs: 0, fat: 0 }),
  }))
}

export function macroTotals(entries: NutritionEntry[]) {
  return entries.reduce(
    (acc, e) => ({
      protein: acc.protein + e.protein,
      carbs: acc.carbs + e.carbs,
      fat: acc.fat + e.fat,
      calories: acc.calories + e.calories,
    }),
    { protein: 0, carbs: 0, fat: 0, calories: 0 },
  )
}
