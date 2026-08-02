import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { BodyMetric, NutritionEntry, PlanItem, RecurringTodo, Settings, Todo, Workout } from '../types'
import { notifyChange, type StoreName } from './events'

interface FitnessDB extends DBSchema {
  nutrition: { key: string; value: NutritionEntry; indexes: { 'by-date': string } }
  workouts: { key: string; value: Workout; indexes: { 'by-date': string } }
  metrics: { key: string; value: BodyMetric; indexes: { 'by-date': string } }
  todos: { key: string; value: Todo; indexes: { 'by-date': string } }
  recurringTodos: { key: string; value: RecurringTodo }
  planItems: { key: string; value: PlanItem; indexes: { 'by-date': string } }
  settings: { key: string; value: Settings }
}

const DB_NAME = 'mattis-fitness'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<FitnessDB>> | null = null

function getDB(): Promise<IDBPDatabase<FitnessDB>> {
  if (!dbPromise) {
    dbPromise = openDB<FitnessDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        db.createObjectStore('nutrition', { keyPath: 'id' }).createIndex('by-date', 'date')
        db.createObjectStore('workouts', { keyPath: 'id' }).createIndex('by-date', 'date')
        db.createObjectStore('metrics', { keyPath: 'id' }).createIndex('by-date', 'date')
        db.createObjectStore('todos', { keyPath: 'id' }).createIndex('by-date', 'date')
        db.createObjectStore('recurringTodos', { keyPath: 'id' })
        db.createObjectStore('planItems', { keyPath: 'id' }).createIndex('by-date', 'date')
        db.createObjectStore('settings', { keyPath: 'id' })
      },
    })
  }
  return dbPromise
}

function newId(): string {
  return crypto.randomUUID()
}

async function getAllByDate<K extends 'nutrition' | 'workouts' | 'metrics' | 'todos' | 'planItems'>(
  store: K,
  date: string,
): Promise<FitnessDB[K]['value'][]> {
  const db = await getDB()
  return db.getAllFromIndex(store, 'by-date', date as never)
}

async function getRange<K extends 'nutrition' | 'workouts' | 'metrics' | 'todos' | 'planItems'>(
  store: K,
  fromDate: string,
  toDate: string,
): Promise<FitnessDB[K]['value'][]> {
  const db = await getDB()
  return db.getAllFromIndex(store, 'by-date', IDBKeyRange.bound(fromDate, toDate) as never)
}

async function put<K extends StoreName>(store: K, value: FitnessDB[K]['value']): Promise<void> {
  const db = await getDB()
  await db.put(store, value)
  notifyChange(store)
}

async function remove(store: StoreName, id: string): Promise<void> {
  const db = await getDB()
  await db.delete(store, id)
  notifyChange(store)
}

async function getAll<K extends StoreName>(store: K): Promise<FitnessDB[K]['value'][]> {
  const db = await getDB()
  return db.getAll(store)
}

async function getSettings(): Promise<Settings> {
  const db = await getDB()
  const existing = await db.get('settings', 'settings')
  if (existing) return existing
  const defaults: Settings = { id: 'settings', reminderEnabled: false, reminderTime: '07:00' }
  return defaults
}

async function saveSettings(settings: Settings): Promise<void> {
  await put('settings', settings)
}

export const db = {
  newId,
  getAllByDate,
  getRange,
  getAll,
  put,
  remove,
  getSettings,
  saveSettings,
}
