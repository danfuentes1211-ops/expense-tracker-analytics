import { moneyShort } from '../../utils/format.js'

export default function LineChart({ points }) {
  if (!points?.length) {
    return <p className="muted">Sin datos para mostrar.</p>
  }

  const width = 640
  const height = 260
  const pad = 40

  const values = points
    .flatMap((point) => [point.actual_cumulative, point.projected_cumulative])
    .filter((value) => value !== null && value !== undefined)

  const max = Math.max(...values, 1) * 1.15
  const count = points.length

  const x = (index) => pad + (index * (width - pad * 2)) / (count - 1 || 1)
  const y = (value) => height - pad - (value / max) * (height - pad * 2)

  const actual = points
    .map((point, index) =>
      point.actual_cumulative !== null ? { x: x(index), y: y(point.actual_cumulative) } : null,
    )
    .filter(Boolean)

  let lastActualIndex = -1
  points.forEach((point, index) => {
    if (point.actual_cumulative !== null) lastActualIndex = index
  })

  const projected = []
  if (lastActualIndex >= 0) {
    projected.push({ x: x(lastActualIndex), y: y(points[lastActualIndex].actual_cumulative) })
  }
  points.forEach((point, index) => {
    if (point.projected_cumulative !== null) {
      projected.push({ x: x(index), y: y(point.projected_cumulative) })
    }
  })

  const toPath = (list) =>
    list.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ')

  const ticks = [0, 0.25, 0.5, 0.75, 1]

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="chart" role="img" aria-label="Gasto real vs proyeccion">
        {ticks.map((tick) => {
          const value = max * tick
          const yy = y(value)
          return (
            <g key={tick}>
              <line x1={pad} x2={width - pad} y1={yy} y2={yy} className="grid" />
              <text x={6} y={yy + 4} className="axis">
                {moneyShort(value)}
              </text>
            </g>
          )
        })}

        {actual.length > 1 && <path d={toPath(actual)} className="line actual" />}
        {projected.length > 1 && <path d={toPath(projected)} className="line projected" />}

        <text x={pad} y={height - 8} className="axis">
          {points[0].date.slice(5)}
        </text>
        <text x={width - pad} y={height - 8} textAnchor="end" className="axis">
          {points[count - 1].date.slice(5)}
        </text>
      </svg>

      <div className="legend">
        <span>
          <i className="dot actual" /> Real acumulado
        </span>
        <span>
          <i className="dot projected" /> Proyeccion
        </span>
      </div>
    </div>
  )
}
