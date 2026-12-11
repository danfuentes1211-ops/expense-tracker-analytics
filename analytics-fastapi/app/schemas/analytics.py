from pydantic import BaseModel, Field


class AnomaliesRequest(BaseModel):
    user_id: int = Field(..., gt=0)
    months_lookback: int = Field(6, ge=1, le=36)
    z_threshold: float = Field(2.5, gt=1, le=5)
    iqr_factor: float = Field(1.5, gt=0.5, le=5)


class ForecastRequest(BaseModel):
    user_id: int = Field(..., gt=0)
    months_lookback: int = Field(6, ge=1, le=36)
    days_ahead: int = Field(30, ge=1, le=365)


class DashboardRequest(BaseModel):
    user_id: int = Field(..., gt=0)
    months_lookback: int = Field(6, ge=1, le=36)
    days_ahead: int = Field(30, ge=1, le=365)
    z_threshold: float = Field(2.5, gt=1, le=5)
    iqr_factor: float = Field(1.5, gt=0.5, le=5)
