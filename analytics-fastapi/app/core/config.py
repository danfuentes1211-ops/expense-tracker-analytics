import os
from pathlib import Path
from urllib.parse import quote_plus

from dotenv import load_dotenv

# El .env vive en la raiz del monorepo:
# analytics-fastapi/app/core/config.py -> parents[3] = raiz del proyecto
ENV_PATH = Path(__file__).resolve().parents[3] / ".env"
load_dotenv(ENV_PATH)


class Settings:
    def __init__(self) -> None:
        self.db_host = os.getenv("DB_HOST", "127.0.0.1")
        self.db_port = int(os.getenv("DB_PORT", "3306"))
        self.db_user = os.getenv("DB_USER", "root")
        self.db_password = os.getenv("DB_PASSWORD", "")
        self.db_name = os.getenv("DB_NAME", "expense_tracker")
        self.internal_key = os.getenv("X_INTERNAL_KEY", "")

    @property
    def database_url(self) -> str:
        password = quote_plus(self.db_password)
        return (
            f"mysql+pymysql://{self.db_user}:{password}"
            f"@{self.db_host}:{self.db_port}/{self.db_name}?charset=utf8mb4"
        )


settings = Settings()
