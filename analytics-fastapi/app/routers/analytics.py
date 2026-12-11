from fastapi import APIRouter, Depends

from ..core.security import verify_internal_key
from ..db.mysql import load_transactions
from ..schemas.analytics import (
    AnomaliesRequest,
    DashboardRequest,
    ForecastRequest,
)
from ..services.anomalies import detect_anomalies
from ..services.forecast import forecast_expenses

router = APIRouter(
    prefix="/api/v1/analytics",
    tags=["analytics"],
    dependencies=[Depends(verify_internal_key)],
)


@router.post("/anomalies")
def get_anomalies(payload: AnomaliesRequest) -> dict:
    df = load_transactions(payload.user_id, payload.months_lookback)
    anomalies = detect_anomalies(df, payload.z_threshold, payload.iqr_factor)
    return {
        "user_id": payload.user_id,
        "months_lookback": payload.months_lookback,
        "transactions_analyzed": int(len(df)),
        "anomalies_count": len(anomalies),
        "anomalies": anomalies,
    }


@router.post("/forecast")
def get_forecast(payload: ForecastRequest) -> dict:
    df = load_transactions(payload.user_id, payload.months_lookback)
    return {
        "user_id": payload.user_id,
        "months_lookback": payload.months_lookback,
        "forecast": forecast_expenses(df, payload.days_ahead),
    }


@router.post("/dashboard-summary")
def get_dashboard_summary(payload: DashboardRequest) -> dict:
    df = load_transactions(payload.user_id, payload.months_lookback)
    anomalies = detect_anomalies(df, payload.z_threshold, payload.iqr_factor)
    return {
        "user_id": payload.user_id,
        "months_lookback": payload.months_lookback,
        "transactions_analyzed": int(len(df)),
        "anomalies_count": len(anomalies),
        "anomalies": anomalies,
        "forecast": forecast_expenses(df, payload.days_ahead),
    }
