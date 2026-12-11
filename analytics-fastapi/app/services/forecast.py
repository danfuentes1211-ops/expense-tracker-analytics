import calendar

import numpy as np
import pandas as pd


def _empty_forecast(days_ahead: int) -> dict:
    return {
        "month": None,
        "days_in_month": 0,
        "days_elapsed": 0,
        "days_remaining": 0,
        "spent_so_far": 0.0,
        "avg_daily_spend": 0.0,
        "projected_month_total": 0.0,
        "projected_remaining": 0.0,
        "next_days_projection": 0.0,
        "days_ahead": days_ahead,
        "monthly_history": [],
        "next_month_forecast": None,
        "trend": {"slope": None, "intercept": None},
        "daily": [],
        "message": "Sin datos de gasto suficientes para proyectar",
    }


def forecast_expenses(df: pd.DataFrame, days_ahead: int) -> dict:
    """Proyecta el cierre del mes actual y la tendencia mensual (regresion lineal)."""
    if df.empty:
        return _empty_forecast(days_ahead)

    expenses = df[df["type"] == "expense"].copy()
    if expenses.empty:
        return _empty_forecast(days_ahead)

    today = pd.Timestamp.today().normalize()
    current_period = today.to_period("M")
    current_month = expenses[
        expenses["transaction_date"].dt.to_period("M") == current_period
    ]

    # Si no hay datos del mes actual, usa el ultimo mes con datos como referencia
    if current_month.empty:
        last_date = expenses["transaction_date"].max()
        if pd.isna(last_date):
            return _empty_forecast(days_ahead)
        today = last_date.normalize()
        current_period = today.to_period("M")
        current_month = expenses[
            expenses["transaction_date"].dt.to_period("M") == current_period
        ]

    monthly = expenses.groupby(
        expenses["transaction_date"].dt.to_period("M")
    )["amount"].sum()
    monthly_history = [
        {"month": str(period), "total": round(float(total), 2)}
        for period, total in monthly.items()
    ]

    spent_so_far = float(current_month["amount"].sum())
    days_in_month = calendar.monthrange(today.year, today.month)[1]
    days_elapsed = today.day
    avg_daily = spent_so_far / days_elapsed if days_elapsed else 0.0
    days_remaining = max(days_in_month - days_elapsed, 0)
    projected_remaining = avg_daily * days_remaining
    projected_total = spent_so_far + projected_remaining

    # Regresion lineal sobre meses completos (excluye el mes en curso)
    full_months = [(p, t) for p, t in monthly.items() if p < current_period]
    next_month_forecast = None
    slope = None
    intercept = None
    if len(full_months) >= 2:
        x = np.arange(len(full_months), dtype=float)
        y = np.array([float(t) for _, t in full_months])
        slope, intercept = np.polyfit(x, y, 1)
        next_month_forecast = round(float(slope * len(full_months) + intercept), 2)

    # Serie diaria: real acumulado hasta hoy + proyeccion lineal hasta fin de mes
    daily: list[dict] = []
    running = 0.0
    for day in range(1, days_elapsed + 1):
        date = today.replace(day=day)
        day_total = float(
            current_month[current_month["transaction_date"].dt.day == day]["amount"].sum()
        )
        running += day_total
        daily.append(
            {
                "date": date.strftime("%Y-%m-%d"),
                "actual_cumulative": round(running, 2),
                "projected_cumulative": None,
            }
        )

    projected_running = spent_so_far
    for day in range(days_elapsed + 1, days_in_month + 1):
        date = today.replace(day=day)
        projected_running += avg_daily
        daily.append(
            {
                "date": date.strftime("%Y-%m-%d"),
                "actual_cumulative": None,
                "projected_cumulative": round(projected_running, 2),
            }
        )

    return {
        "month": str(current_period),
        "days_in_month": days_in_month,
        "days_elapsed": days_elapsed,
        "days_remaining": days_remaining,
        "spent_so_far": round(spent_so_far, 2),
        "avg_daily_spend": round(avg_daily, 2),
        "projected_month_total": round(projected_total, 2),
        "projected_remaining": round(projected_remaining, 2),
        "next_days_projection": round(avg_daily * days_ahead, 2),
        "days_ahead": days_ahead,
        "monthly_history": monthly_history,
        "next_month_forecast": next_month_forecast,
        "trend": {
            "slope": round(float(slope), 2) if slope is not None else None,
            "intercept": round(float(intercept), 2) if intercept is not None else None,
        },
        "daily": daily,
    }
