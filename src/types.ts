export type ID = string

export type MealType = 'fruehstueck' | 'mittag' | 'abend' | 'snack'

export interface NutritionEntry {
  id: ID
  date: string // YYYY-MM-DD
  time: string // HH:mm
  mealType: MealType
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface Workout {
  id: ID
  date: string
  time: string
  type: string
  durationMin: number
  calories?: number
  notes?: string
}

export interface BodyMetric {
  id: ID
  date: string
  weightKg?: number
  bodyFatPct?: number
  restingHeartRate?: number
  waistCm?: number
  notes?: string
}

export interface Todo {
  id: ID
  date: string
  title: string
  done: boolean
  order: number
  recurringId?: ID
}

export interface RecurringTodo {
  id: ID
  title: string
  weekdays: number[] // 0 = Sonntag ... 6 = Samstag
  active: boolean
}

export interface PlanItem {
  id: ID
  date: string
  time: string
  title: string
  description?: string
}

export interface Settings {
  id: 'settings'
  reminderEnabled: boolean
  reminderTime: string // HH:mm
  lastReminderShownDate?: string
}

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  fruehstueck: 'Frühstück',
  mittag: 'Mittagessen',
  abend: 'Abendessen',
  snack: 'Snack',
}

export const WEEKDAY_LABELS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']
