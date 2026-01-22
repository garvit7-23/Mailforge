from fastapi import Header, HTTPException
from .config import DASHBOARD_SECRET


def require_dashboard_secret(x_dashboard_secret: str = Header(None)):
    if not x_dashboard_secret or x_dashboard_secret != DASHBOARD_SECRET:
        raise HTTPException(status_code=401, detail="Invalid dashboard secret")
    return True
