from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import analytics

app = FastAPI(
    title="Expense Tracker Analytics API",
    version="1.0.0",
    description=(
        "Motor de analisis de gastos: deteccion de anomalias (z-score/IQR) "
        "y proyecciones de gasto. Consumido internamente por Express."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analytics.router)


@app.get("/health", tags=["health"])
def health() -> dict:
    return {"status": "ok", "service": "analytics-fastapi"}
