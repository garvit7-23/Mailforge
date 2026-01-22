import hashlib
from fastapi import Header, HTTPException, Depends
from sqlalchemy.orm import Session
from .db import SessionLocal
from .models import ApiKey

def hash_key(key: str) -> str:
    return hashlib.sha256(key.encode()).hexdigest()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def require_project_id(
    authorization: str = Header(None),
    db: Session = Depends(get_db),
):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing API key")

    raw_key = authorization.replace("Bearer ", "").strip()
    prefix = raw_key[:8]  # mf_live_ or mf_test_

    key_hash = hash_key(raw_key)

    key = (
        db.query(ApiKey)
        .filter(ApiKey.prefix == prefix, ApiKey.key_hash == key_hash, ApiKey.revoked_at == None)
        .first()
    )

    if not key:
        raise HTTPException(status_code=401, detail="Invalid API key")

    return key.project_id
