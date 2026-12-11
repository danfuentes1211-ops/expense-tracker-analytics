import pandas as pd
from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine

from ..core.config import settings

engine: Engine = create_engine(settings.database_url, pool_pre_ping=True, future=True)

BASE_QUERY = """
SELECT
    t.id,
    t.user_id,
    t.category_id,
    c.name AS category_name,
    c.type AS category_type,
    t.amount,
    t.type,
    t.description,
    t.transaction_date
FROM transactions t
JOIN categories c ON c.id = t.category_id
WHERE t.user_id = :user_id
  AND t.transaction_date >= :start_date
ORDER BY t.transaction_date ASC, t.id ASC
"""


def load_transactions(user_id: int, months_lookback: int) -> pd.DataFrame:
    start_date = (
        pd.Timestamp.today().normalize() - pd.DateOffset(months=months_lookback)
    ).date()

    with engine.connect() as connection:
        df = pd.read_sql(
            text(BASE_QUERY),
            connection,
            params={"user_id": user_id, "start_date": start_date},
        )

    if not df.empty:
        df["transaction_date"] = pd.to_datetime(df["transaction_date"])
        df["amount"] = df["amount"].astype(float)

    return df
