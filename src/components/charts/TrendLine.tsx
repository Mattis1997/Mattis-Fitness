import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useChartPalette } from '../../lib/chartTheme'

interface TrendLineProps {
  data: Array<Record<string, unknown>>
  xKey: string
  yKey: string
  color: string
  unit?: string
  formatX?: (value: string) => string
  height?: number
}

export default function TrendLine({ data, xKey, yKey, color, unit = '', formatX, height = 200 }: TrendLineProps) {
  const palette = useChartPalette()

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
        <defs>
          <linearGradient id={`fill-${yKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.1} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={palette.grid} strokeWidth={1} />
        <XAxis
          dataKey={xKey}
          tickFormatter={formatX}
          tick={{ fill: palette.axis, fontSize: 11 }}
          axisLine={{ stroke: palette.grid }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: palette.axis, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={40}
          domain={['auto', 'auto']}
        />
        <Tooltip
          contentStyle={{
            background: palette.tooltipBg,
            border: `1px solid ${palette.grid}`,
            borderRadius: 8,
            fontSize: 12,
            color: palette.tooltipText,
          }}
          labelFormatter={(label) => (formatX ? formatX(String(label)) : String(label))}
          formatter={(value) => [`${value}${unit}`, undefined]}
        />
        <Area
          type="monotone"
          dataKey={yKey}
          stroke={color}
          strokeWidth={2}
          fill={`url(#fill-${yKey})`}
          dot={{ r: 4, fill: color, stroke: palette.surface, strokeWidth: 2 }}
          activeDot={{ r: 5, fill: color, stroke: palette.surface, strokeWidth: 2 }}
          connectNulls
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
