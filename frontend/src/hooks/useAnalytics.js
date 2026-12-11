import { useEffect, useState } from 'react'
import { getDashboardSummary } from '../api/analytics.api.js'

export function useAnalytics(params = { months_lookback: 6, days_ahead: 30 }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const key = JSON.stringify(params)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    getDashboardSummary(params)
      .then((result) => {
        if (active) setData(result)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return { data, loading, error }
}
