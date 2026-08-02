import { useState, type FormEvent } from 'react'
import { Trash2 } from 'lucide-react'
import { useRangeCollection } from '../hooks/useCollection'
import { db } from '../lib/db'
import { formatDateShort, lastNDays, todayKey } from '../lib/date'
import { bodyFatSeries, weightSeries } from '../lib/aggregate'
import { useChartPalette } from '../lib/chartTheme'
import type { BodyMetric } from '../types'
import { Button, Card, EmptyState, Input, PageHeader, SectionTitle, StatTile } from '../components/ui'
import TrendLine from '../components/charts/TrendLine'

const EMPTY_FORM = {
  date: todayKey(),
  weightKg: '',
  bodyFatPct: '',
  restingHeartRate: '',
  waistCm: '',
  notes: '',
}

export default function Metrics() {
  const palette = useChartPalette()
  const [form, setForm] = useState(EMPTY_FORM)

  const last60 = lastNDays(60)
  const { items } = useRangeCollection('metrics', last60[0], todayKey())

  const weightData = weightSeries(items)
  const bodyFatData = bodyFatSeries(items)
  const latest = [...items].sort((a, b) => b.date.localeCompare(a.date))[0]

  async function addMetric(e: FormEvent) {
    e.preventDefault()
    if (!form.weightKg && !form.bodyFatPct && !form.restingHeartRate && !form.waistCm) return
    const metric: BodyMetric = {
      id: db.newId(),
      date: form.date,
      weightKg: form.weightKg ? Number(form.weightKg) : undefined,
      bodyFatPct: form.bodyFatPct ? Number(form.bodyFatPct) : undefined,
      restingHeartRate: form.restingHeartRate ? Number(form.restingHeartRate) : undefined,
      waistCm: form.waistCm ? Number(form.waistCm) : undefined,
      notes: form.notes.trim() || undefined,
    }
    await db.put('metrics', metric)
    setForm(EMPTY_FORM)
  }

  async function deleteMetric(id: string) {
    await db.remove('metrics', id)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Körper" subtitle="Gewicht und Körperkennzahlen im Verlauf" />

      <div className="grid grid-cols-3 gap-3">
        <StatTile label="Gewicht" value={latest?.weightKg ? `${latest.weightKg} kg` : '–'} />
        <StatTile label="Körperfett" value={latest?.bodyFatPct ? `${latest.bodyFatPct}%` : '–'} />
        <StatTile label="Ruhepuls" value={latest?.restingHeartRate ? `${latest.restingHeartRate}` : '–'} sub="bpm" />
      </div>

      <Card>
        <SectionTitle>Messung hinzufügen</SectionTitle>
        <form onSubmit={addMetric} className="flex flex-col gap-3">
          <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input
              type="number"
              step="0.1"
              placeholder="Gewicht (kg)"
              value={form.weightKg}
              onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
            />
            <Input
              type="number"
              step="0.1"
              placeholder="Körperfett (%)"
              value={form.bodyFatPct}
              onChange={(e) => setForm({ ...form, bodyFatPct: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Ruhepuls (bpm)"
              value={form.restingHeartRate}
              onChange={(e) => setForm({ ...form, restingHeartRate: e.target.value })}
            />
            <Input
              type="number"
              step="0.1"
              placeholder="Taille (cm)"
              value={form.waistCm}
              onChange={(e) => setForm({ ...form, waistCm: e.target.value })}
            />
          </div>
          <Input
            placeholder="Notizen (optional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <Button type="submit" className="self-start">
            Speichern
          </Button>
        </form>
      </Card>

      <Card>
        <SectionTitle>Gewicht (60 Tage)</SectionTitle>
        {weightData.length > 0 ? (
          <TrendLine data={weightData} xKey="label" yKey="gewicht" color={palette.weight} unit=" kg" />
        ) : (
          <EmptyState>Noch keine Gewichtsdaten vorhanden.</EmptyState>
        )}
      </Card>

      <Card>
        <SectionTitle>Körperfett (60 Tage)</SectionTitle>
        {bodyFatData.length > 0 ? (
          <TrendLine data={bodyFatData} xKey="label" yKey="koerperfett" color={palette.bodyFat} unit="%" />
        ) : (
          <EmptyState>Noch keine Körperfettdaten vorhanden.</EmptyState>
        )}
      </Card>

      <Card>
        <SectionTitle>Verlauf</SectionTitle>
        {items.length === 0 ? (
          <EmptyState>Noch keine Messungen eingetragen.</EmptyState>
        ) : (
          <ul className="flex flex-col divide-y divide-[var(--color-border)]">
            {[...items]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((m) => (
                <li key={m.id} className="flex items-center gap-3 py-2">
                  <span className="w-16 shrink-0 text-xs text-[var(--color-text-muted)]">
                    {formatDateShort(m.date)}
                  </span>
                  <div className="flex-1 text-sm">
                    {[
                      m.weightKg && `${m.weightKg} kg`,
                      m.bodyFatPct && `${m.bodyFatPct}%`,
                      m.restingHeartRate && `${m.restingHeartRate} bpm`,
                      m.waistCm && `${m.waistCm} cm Taille`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMetric(m.id)}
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
    </div>
  )
}
