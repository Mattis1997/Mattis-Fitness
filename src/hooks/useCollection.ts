import { useCallback, useEffect, useState } from 'react'
import { db } from '../lib/db'
import { onChange, type StoreName } from '../lib/events'
import type { BodyMetric, NutritionEntry, PlanItem, Todo, Workout } from '../types'

type DateStoreValue = {
  nutrition: NutritionEntry
  workouts: Workout
  metrics: BodyMetric
  todos: Todo
  planItems: PlanItem
}

export function useDateCollection<K extends keyof DateStoreValue>(store: K, date: string) {
  const [items, setItems] = useState<DateStoreValue[K][]>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    db.getAllByDate(store, date).then((rows) => {
      setItems(rows as DateStoreValue[K][])
      setLoading(false)
    })
  }, [store, date])

  useEffect(() => {
    reload()
    return onChange(store as StoreName, reload)
  }, [reload, store])

  return { items, loading, reload }
}

export function useRangeCollection<K extends keyof DateStoreValue>(store: K, fromDate: string, toDate: string) {
  const [items, setItems] = useState<DateStoreValue[K][]>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    db.getRange(store, fromDate, toDate).then((rows) => {
      setItems(rows as DateStoreValue[K][])
      setLoading(false)
    })
  }, [store, fromDate, toDate])

  useEffect(() => {
    reload()
    return onChange(store as StoreName, reload)
  }, [reload, store])

  return { items, loading, reload }
}

export function useAllCollection<K extends StoreName>(store: K) {
  const [items, setItems] = useState<Awaited<ReturnType<typeof db.getAll<K>>>>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    db.getAll(store).then((rows) => {
      setItems(rows)
      setLoading(false)
    })
  }, [store])

  useEffect(() => {
    reload()
    return onChange(store, reload)
  }, [reload, store])

  return { items, loading, reload }
}
