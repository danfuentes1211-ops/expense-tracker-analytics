import { useAnalytics } from '../hooks/useAnalytics.js'
import Stat from '../components/ui/Stat.jsx'
import LineChart from '../components/charts/LineChart.jsx'
import BarChart from '../components/charts/BarChart.jsx'
import { money } from '../utils/format.js'

export default function DashboardPage() {
  const { data, loading, error } = useAnalytics({ months_lookback: 6, days_ahead: 30 })

  if (loading) {
    return <div className="app-loading">Calculando analisis...</div>
  }

  if (error) {
    return <div className="alert error">{error}</div>
  }

  if (!data) return null

  const forecast = data.forecast

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="muted">
            Ultimos {data.months_lookback} meses · {data.transactions_analyzed} movimientos analizados
          </p>
        </div>
      </div>

      <div className="grid stats">
        <Stat label="Gastado este mes" value={money(forecast.spent_so_far)} />
        <Stat label="Proyeccion de cierre" value={money(forecast.projected_month_total)} tone="warn" />
        <Stat label="Promedio diario" value={money(forecast.avg_daily_spend)} />
        <Stat label="Anomalias" value={data.anomalies_count} tone="danger" />
      </div>

      <div className="dashboard-grid">
        <section className="card card--wide">
          <div className="card-header">
            <div>
              <h2 className="card-title">Gasto acumulado vs proyeccion</h2>
              <span className="card-subtitle">Mes en curso · {forecast.month}</span>
            </div>
            <div className="metric-group">
              <div className="metric-value">{money(forecast.projected_month_total)}</div>
              <div className="metric-delta--positive">
                Proximo mes ~ {forecast.next_month_forecast != null ? money(forecast.next_month_forecast) : 'n/d'}
              </div>
            </div>
          </div>
          <LineChart points={forecast.daily} />
        </section>

        <section className="card card--medium">
          <div className="card-header">
            <div>
              <h2 className="card-title">Historial mensual</h2>
              <span className="card-subtitle">Ultimos {forecast.monthly_history.length} meses</span>
            </div>
          </div>
          <BarChart data={forecast.monthly_history} />
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Anomalias detectadas</h2>
            <span className="card-subtitle">Gastos atipicos fuera del patron habitual</span>
          </div>
          <span className="badge danger">{data.anomalies_count}</span>
        </div>

        {data.anomalies.length === 0 ? (
          <p className="muted">Sin anomalias en el periodo.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Categoria</th>
                  <th>Monto</th>
                  <th>Z-score</th>
                  <th>Motivo</th>
                </tr>
              </thead>
              <tbody>
                {data.anomalies.map((anomaly) => (
                  <tr key={anomaly.transaction_id}>
                    <td>{anomaly.transaction_date}</td>
                    <td>{anomaly.category}</td>
                    <td className="amount neg">{money(anomaly.amount)}</td>
                    <td>
                      <span className="badge danger">{anomaly.z_score}</span>
                    </td>
                    <td className="muted small">{anomaly.methods.join(' · ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
