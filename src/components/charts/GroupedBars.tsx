import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useChartPalette } from '../../lib/chartTheme'

interface Series {
  key: string
  label: string
  color: string
}

interface GroupedBarsProps {
  data: Array<Record<string, unknown>>
  xKey: string
  series: Series[]
  unit?: string
  formatX?: (value: string) => string
  height?: number
}

export default function GroupedBars({ data, xKey, series, unit = '', formatX, height = 220 }: GroupedBarsProps) {
  const palette = useChartPalette()

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }} barGap={2}>
        <CartesianGrid vertical={false} stroke={palette.grid} strokeWidth={1} />
        <XAxis
          dataKey={xKey}
          tickFormatter={formatX}
          tick={{ fill: palette.axis, fontSize: 11 }}
          axisLine={{ stroke: palette.grid }}
          tickLine={false}
        />
        <YAxis tick={{ fill: palette.axis, fontSize: 11 }} axisLine={false} tickLine={false} width={40} />
        <Tooltip
          contentStyle={{
            background: palette.tooltipBg,
            border: `1px solid ${palette.grid}`,
            borderRadius: 8,
            fontSize: 12,
            color: palette.tooltipText,
          }}
          labelFormatter={(label) => (formatX ? formatX(String(label)) : String(label))}
          formatter={(value, name) => [`${value}${unit}`, name]}
        />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12, color: palette.axis }} />}
        {series.map((s) => (
          <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={24} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}
