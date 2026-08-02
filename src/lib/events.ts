export type StoreName = 'nutrition' | 'workouts' | 'metrics' | 'todos' | 'recurringTodos' | 'planItems' | 'settings'

const target = new EventTarget()

export function notifyChange(store: StoreName) {
  target.dispatchEvent(new CustomEvent('change', { detail: store }))
}

export function onChange(store: StoreName, handler: () => void): () => void {
  const listener = (event: Event) => {
    if ((event as CustomEvent).detail === store) handler()
  }
  target.addEventListener('change', listener)
  return () => target.removeEventListener('change', listener)
}
