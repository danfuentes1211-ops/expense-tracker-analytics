import * as fastapiService from '../services/fastapi.service.js'

function toInt(value, fallback) {
  const number = Number(value)
  return Number.isFinite(number) ? Math.trunc(number) : fallback
}

function toFloat(value, fallback) {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}

function readInput(req) {
  return { ...req.query, ...req.body }
}

export async function anomalies(req, res, next) {
  try {
    const input = readInput(req)
    const data = await fastapiService.fetchAnomalies({
      user_id: req.user.id,
      months_lookback: toInt(input.months_lookback, 6),
      z_threshold: toFloat(input.z_threshold, 2.5),
      iqr_factor: toFloat(input.iqr_factor, 1.5),
    })
    return res.json(data)
  } catch (err) {
    return next(err)
  }
}

export async function forecast(req, res, next) {
  try {
    const input = readInput(req)
    const data = await fastapiService.fetchForecast({
      user_id: req.user.id,
      months_lookback: toInt(input.months_lookback, 6),
      days_ahead: toInt(input.days_ahead, 30),
    })
    return res.json(data)
  } catch (err) {
    return next(err)
  }
}

export async function dashboardSummary(req, res, next) {
  try {
    const input = readInput(req)
    const data = await fastapiService.fetchDashboardSummary({
      user_id: req.user.id,
      months_lookback: toInt(input.months_lookback, 6),
      days_ahead: toInt(input.days_ahead, 30),
      z_threshold: toFloat(input.z_threshold, 2.5),
      iqr_factor: toFloat(input.iqr_factor, 1.5),
    })
    return res.json(data)
  } catch (err) {
    return next(err)
  }
}
