import { useEffect, useState } from 'react'

export function usePrefersDark(): boolean {
  const [dark, setDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const listener = (e: MediaQueryListEvent) => setDark(e.matches)
    mq.addEventListener('change', listener)
    return () => mq.removeEventListener('change', listener)
  }, [])

  return dark
}

// Kategoriale Palette (erste 3 Slots, all-pairs CVD-sicher) aus der dataviz-Skill-Referenz.
const SERIES = {
  blue: { light: '#2a78d6', dark: '#3987e5' },
  orange: { light: '#eb6834', dark: '#d95926' },
  aqua: { light: '#1baf7a', dark: '#199e70' },
}

export interface ChartPalette {
  weight: string
  bodyFat: string
  calories: string
  workouts: string
  protein: string
  carbs: string
  fat: string
  grid: string
  axis: string
  surface: string
  tooltipBg: string
  tooltipText: string
}

export function useChartPalette(): ChartPalette {
  const dark = usePrefersDark()
  const mode = dark ? 'dark' : 'light'
  return {
    weight: SERIES.blue[mode],
    bodyFat: SERIES.orange[mode],
    calories: SERIES.orange[mode],
    workouts: SERIES.aqua[mode],
    protein: SERIES.blue[mode],
    carbs: SERIES.orange[mode],
    fat: SERIES.aqua[mode],
    grid: dark ? '#2c2c2a' : '#e1e0d9',
    axis: '#898781',
    surface: dark ? '#1a1a19' : '#fcfcfb',
    tooltipBg: dark ? '#1a1a19' : '#fcfcfb',
    tooltipText: dark ? '#ffffff' : '#0b0b0b',
  }
}
