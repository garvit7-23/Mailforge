import os

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://mailforge:mailforge@localhost:5432/mailforge"
)

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
QUEUE_NAME = os.getenv("QUEUE_NAME", "mailforge")

DASHBOARD_SECRET = os.getenv("DASHBOARD_SECRET", "dev_secret_123")
