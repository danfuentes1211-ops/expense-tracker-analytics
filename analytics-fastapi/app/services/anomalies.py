import pandas as pd


def detect_anomalies(
    df: pd.DataFrame,
    z_threshold: float,
    iqr_factor: float,
) -> list[dict]:
    """Detecta gastos atipicos por categoria usando z-score e IQR."""
    if df.empty:
        return []

    expenses = df[df["type"] == "expense"].copy()
    if expenses.empty:
        return []

    anomalies: list[dict] = []

    for category, group in expenses.groupby("category_name"):
        amounts = group["amount"].astype(float)
        if len(amounts) < 5:
            continue

        mean = float(amounts.mean())
        std = float(amounts.std(ddof=0))
        q1 = float(amounts.quantile(0.25))
        q3 = float(amounts.quantile(0.75))
        iqr = q3 - q1
        upper_bound = q3 + iqr_factor * iqr
        lower_bound = q1 - iqr_factor * iqr

        for _, row in group.iterrows():
            amount = float(row["amount"])
            z_score = (amount - mean) / std if std > 0 else 0.0
            is_z = std > 0 and abs(z_score) >= z_threshold
            is_iqr = iqr > 0 and (amount > upper_bound or amount < lower_bound)

            if not (is_z or is_iqr):
                continue

            methods = []
            if is_z:
                methods.append(f"z-score {z_score:.2f} (umbral {z_threshold})")
            if is_iqr:
                methods.append(
                    f"IQR fuera de [{lower_bound:.2f}, {upper_bound:.2f}]"
                )

            anomalies.append(
                {
                    "transaction_id": int(row["id"]),
                    "category": category,
                    "amount": round(amount, 2),
                    "transaction_date": row["transaction_date"].strftime("%Y-%m-%d"),
                    "description": row["description"],
                    "category_mean": round(mean, 2),
                    "category_std": round(std, 2),
                    "z_score": round(float(z_score), 2),
                    "iqr_lower_bound": round(lower_bound, 2),
                    "iqr_upper_bound": round(upper_bound, 2),
                    "methods": methods,
                }
            )

    anomalies.sort(key=lambda item: item["transaction_date"], reverse=True)
    return anomalies
