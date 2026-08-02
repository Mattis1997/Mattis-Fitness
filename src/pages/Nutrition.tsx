import { useState, type FormEvent } from 'react'
import { Trash2 } from 'lucide-react'
import { useDateCollection, useRangeCollection } from '../hooks/useCollection'
import { db } from '../lib/db'
import { currentTime, lastNDays, todayKey } from '../lib/date'
import { caloriesByDay, macroTotals, macrosByDay } from '../lib/aggregate'
import { useChartPalette } from '../lib/chartTheme'
import { MEAL_TYPE_LABELS, type MealType, type NutritionEntry } from '../types'
import { Button, Card, EmptyState, Input, PageHeader, Select, SectionTitle, StatTile } from '../components/ui'
import TrendLine from '../components/charts/TrendLine'
import GroupedBars from '../components/charts/GroupedBars'

const EMPTY_FORM = {
  time: currentTime(),
  mealType: 'fruehstueck' as MealType,
  name: '',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
}

export default function Nutrition() {
  const today = todayKey()
  const palette = useChartPalette()
  const [form, setForm] = useState(EMPTY_FORM)

  const { items: entries } = useDateCollection('nutrition', today)
  const last14 = lastNDays(14, today)
  const { items: rangeEntries } = useRangeCollection('nutrition', last14[0], today)

  const last7 = lastNDays(7, today)
  const calorieData = caloriesByDay(rangeEntries, last14)
  const macroData = macrosByDay(rangeEntries, last7)
  const totals = macroTotals(entries)

  async function addEntry(e: FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.calories) return
    const entry: NutritionEntry = {
      id: db.newId(),
      date: today,
      time: form.time,
      mealType: form.mealType,
      name: form.name.trim(),
      calories: Number(form.calories) || 0,
      protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0,
      fat: Number(form.fat) || 0,
    }
    await db.put('nutrition', entry)
    setForm({ ...EMPTY_FORM, mealType: form.mealType })
  }

  async function deleteEntry(id: string) {
    await db.remove('nutrition', id)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Ernährung" subtitle="Mahlzeiten protokollieren und Trends im Blick behalten" />

      <div className="grid grid-cols-4 gap-3">
        <StatTile label="Kalorien" value={`${totals.calories}`} sub="kcal heute" />
        <StatTile label="Protein" value={`${totals.protein}`} sub="g" />
        <StatTile label="Kohlenhydrate" value={`${totals.carbs}`} sub="g" />
        <StatTile label="Fett" value={`${totals.fat}`} sub="g" />
      </div>

      <Card>
        <SectionTitle>Mahlzeit hinzufügen</SectionTitle>
        <form onSubmit={addEntry} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <Select
              value={form.mealType}
              onChange={(e) => setForm({ ...form, mealType: e.target.value as MealType })}
            >
              {Object.entries(MEAL_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          </div>
          <Input
            placeholder="Was hast du gegessen?"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <div className="grid grid-cols-4 gap-3">
            <Input
              type="number"
              placeholder="kcal"
              value={form.calories}
              onChange={(e) => setForm({ ...form, calories: e.target.value })}
              required
            />
            <Input
              type="number"
              placeholder="Protein g"
              value={form.protein}
              onChange={(e) => setForm({ ...form, protein: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Kohlenh. g"
              value={form.carbs}
              onChange={(e) => setForm({ ...form, carbs: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Fett g"
              value={form.fat}
              onChange={(e) => setForm({ ...form, fat: e.target.value })}
            />
          </div>
          <Button type="submit" className="self-start">
            Eintragen
          </Button>
        </form>
      </Card>

      <Card>
        <SectionTitle>Heute</SectionTitle>
        {entries.length === 0 ? (
          <EmptyState>Noch keine Mahlzeiten heute eingetragen.</EmptyState>
        ) : (
          <ul className="flex flex-col divide-y divide-[var(--color-border)]">
            {[...entries]
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((entry) => (
                <li key={entry.id} className="flex items-center gap-3 py-2">
                  <span className="w-12 shrink-0 text-xs text-[var(--color-text-muted)]">{entry.time}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{entry.name}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {MEAL_TYPE_LABELS[entry.mealType]} · {entry.calories} kcal · P{entry.protein}/K{entry.carbs}/F
                      {entry.fat}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteEntry(entry.id)}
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
        <SectionTitle>Kalorien (14 Tage)</SectionTitle>
        <TrendLine data={calorieData} xKey="label" yKey="calories" color={palette.calories} unit=" kcal" />
      </Card>

      <Card>
        <SectionTitle>Makros (7 Tage)</SectionTitle>
        <GroupedBars
          data={macroData}
          xKey="label"
          unit="g"
          series={[
            { key: 'protein', label: 'Protein', color: palette.protein },
            { key: 'carbs', label: 'Kohlenhydrate', color: palette.carbs },
            { key: 'fat', label: 'Fett', color: palette.fat },
          ]}
        />
      </Card>
    </div>
  )
}
