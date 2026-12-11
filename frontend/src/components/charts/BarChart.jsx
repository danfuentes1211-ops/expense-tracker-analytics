import { moneyShort } from '../../utils/format.js'

export default function BarChart({ data }) {
  if (!data?.length) {
    return <p className="muted">Sin datos para mostrar.</p>
  }

  const width = 640
  const height = 260
  const pad = 40
  const max = Math.max(...data.map((item) => item.total), 1) * 1.15
  const slot = (width - pad * 2) / data.length
  const barWidth = slot * 0.55

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="chart" role="img" aria-label="Historial mensual de gastos">
      <defs>
        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <line x1={pad} x2={width - pad} y1={height - pad} y2={height - pad} className="grid" />

      {data.map((item, index) => {
        const barHeight = (item.total / max) * (height - pad * 2)
        const bx = pad + slot * index + (slot - barWidth) / 2
        const by = height - pad - barHeight

        return (
          <g key={item.month}>
            <rect x={bx} y={by} width={barWidth} height={barHeight} rx="6" className="bar" />
            <text x={bx + barWidth / 2} y={by - 8} textAnchor="middle" className="axis">
              {moneyShort(item.total)}
            </text>
            <text x={bx + barWidth / 2} y={height - pad + 18} textAnchor="middle" className="axis">
              {item.month.slice(5)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
